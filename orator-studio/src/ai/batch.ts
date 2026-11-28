import "server-only";
/**
 * Background reading for the ingestion engine (F-143 to F-147), through
 * Anthropic's Message Batches: half the price of reading one at a time,
 * finished within 24 hours (usually much sooner). The author's page starts a
 * batch and checks on it; results are collected once, checked against each
 * item's text, and saved on the item, so nothing is read twice.
 *
 * Public texts (from OpenAlex) use shared readings: a text someone has read
 * already costs nothing, and a new reading is stored for the next person.
 * Reading public texts isn't charged to the author. Uploads are read
 * privately and count toward the author's monthly limit.
 */
import Anthropic from "@anthropic-ai/sdk";
import type { SupabaseClient } from "@supabase/supabase-js";
import { paperForClaude } from "@/evidence/text";
import type { IngestItem, IngestJob } from "@/knowledge/types";
import { PaperReading } from "./evidence";
import { contextFor, ingestPrompt, OwnReading, verifyIngest } from "./ingest";
import { modelFor } from "./models";
import { atBatchPrice, summarize } from "./pricing";
import { fitToLimits, outputSchema } from "./schema";
import { readingKey, readingMethod, sharedReading, storeReading } from "./sharedReadings";
import { recordUsage } from "./usage";

const variant = (i: IngestItem) => (i.kind === "own" ? "own" : "");
const schemaOf = (i: IngestItem) => (i.kind === "own" ? OwnReading : PaperReading);
const textOf = (i: IngestItem) => paperForClaude(i.pages ?? []).text;
const now = () => new Date().toISOString();

async function load(sb: SupabaseClient, jobId: string): Promise<{ job: IngestJob; items: IngestItem[] }> {
  const { data: job, error } = await sb.from("ingest_jobs").select("*").eq("id", jobId).maybeSingle();
  if (error || !job) throw new Error("This ingestion isn't there, or isn't yours.");
  const { data: items } = await sb.from("ingest_items").select("*").eq("job_id", jobId).order("position");
  return { job: job as IngestJob, items: (items ?? []) as IngestItem[] };
}

async function saveItem(sb: SupabaseClient, id: string, patch: Partial<IngestItem>) {
  const { error } = await sb.from("ingest_items").update({ ...patch, updated_at: now() }).eq("id", id);
  if (error) console.error("[ingest] item not saved:", error.message);
}

/** Items to read: waiting (or failed before) and with text. */
export const toRead = (items: IngestItem[]) => items.filter((i) => (i.status === "waiting" || i.status === "failed") && i.pages?.length);

export async function startIngest(sb: SupabaseClient, jobId: string): Promise<{ sent: number; reused: number; batchId: string | null }> {
  const { job, items } = await load(sb, jobId);
  if (job.status === "reading") throw new Error("This ingestion is already being read.");
  const todo = toRead(items);
  if (!todo.length) throw new Error("Nothing here is waiting to be read.");

  // Shared readings first: a public text read before costs nothing.
  const requests: Anthropic.Messages.Batches.BatchCreateParams.Request[] = [];
  let reused = 0;
  const { model, effort } = modelFor("read_paper");
  for (const item of todo) {
    const text = textOf(item);
    if (item.shared) {
      const hit = await sharedReading(readingKey(text, variant(item)));
      const reading = hit && verifyIngest(item.kind, hit.reading, item.pages ?? []);
      if (reading) {
        await saveItem(sb, item.id, { status: "read", reading, error: null });
        await recordUsage({ task: "ingest_read", status: "reused", shared: true, latencyMs: 0, summary: null });
        reused++;
        continue;
      }
    }
    requests.push({
      custom_id: item.id,
      params: {
        model,
        max_tokens: 32000,
        output_config: { effort, format: { type: "json_schema", schema: outputSchema(schemaOf(item)) } },
        messages: [{ role: "user", content: ingestPrompt(item.kind, item.title, text, contextFor(item.access, item.page_labels)) }],
      },
    });
  }

  let batchId: string | null = null;
  if (requests.length) {
    const batch = await new Anthropic().messages.batches.create({ requests });
    batchId = batch.id;
    for (const r of requests) await saveItem(sb, r.custom_id, { status: "reading", error: null });
  }
  await sb
    .from("ingest_jobs")
    .update({ status: batchId ? "reading" : "review", batch_id: batchId ?? job.batch_id, method: readingMethod(), error: null, updated_at: now() })
    .eq("id", jobId);
  return { sent: requests.length, reused, batchId };
}

export type BatchProgress = { status: IngestJob["status"]; processing?: "in_progress" | "canceling" | "ended"; counts?: { processing: number; succeeded: number; errored: number; canceled: number; expired: number }; collected?: number };

/**
 * How the batch is doing; when it has ended, collect its results once: each
 * reading checked against the item's text and saved, its cost recorded at
 * batch prices, public readings stored to share.
 */
export async function checkIngest(sb: SupabaseClient, jobId: string): Promise<BatchProgress> {
  const { job, items } = await load(sb, jobId);
  const waiting = items.filter((i) => i.status === "reading");
  if (!job.batch_id || !waiting.length) return { status: job.status };
  const client = new Anthropic();
  const batch = await client.messages.batches.retrieve(job.batch_id);
  if (batch.processing_status !== "ended") return { status: "reading", processing: batch.processing_status, counts: batch.request_counts };

  // Only one check collects: the job moves from reading to review first.
  if (job.status === "reading") {
    const { data: claimed } = await sb.from("ingest_jobs").update({ status: "review", updated_at: now() }).eq("id", jobId).eq("status", "reading").select("id");
    if (!claimed?.length) return { status: "review" };
  }

  const byId = new Map(waiting.map((i) => [i.id, i]));
  let collected = 0;
  for await (const r of await client.messages.batches.results(job.batch_id)) {
    const item = byId.get(r.custom_id);
    if (!item) continue;
    byId.delete(r.custom_id);
    collected++;
    if (r.result.type !== "succeeded") {
      const why = r.result.type === "errored" ? `Claude couldn't read it (${r.result.error.error.type}).` : r.result.type === "expired" ? "The batch ran out of time before reaching this one." : "Cancelled.";
      await saveItem(sb, item.id, { status: "failed", error: why });
      await recordUsage({ task: "ingest_read", status: "error", shared: item.shared, latencyMs: 0, error: why });
      continue;
    }
    const msg = r.result.message;
    const summary = atBatchPrice(summarize(msg.model, msg.model, msg.usage));
    const usage = { task: "ingest_read", shared: item.shared, latencyMs: 0, summary };
    if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") {
      await saveItem(sb, item.id, { status: "failed", error: msg.stop_reason === "refusal" ? "Claude declined to read this one." : "The reading ran too long." });
      await recordUsage({ ...usage, status: msg.stop_reason === "refusal" ? "refused" : "too_long" });
      continue;
    }
    const text = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    let json: unknown = null;
    try {
      json = fitToLimits(schemaOf(item), JSON.parse(text));
    } catch {
      json = null;
    }
    const reading = json === null ? null : verifyIngest(item.kind, json, item.pages ?? []);
    if (!reading) {
      await saveItem(sb, item.id, { status: "failed", error: "Claude's reading couldn't be used. Read it again." });
      await recordUsage({ ...usage, status: "unreadable" });
      continue;
    }
    await saveItem(sb, item.id, { status: "read", reading, error: null });
    await recordUsage({ ...usage, status: "ok" });
    if (item.shared) await storeReading(readingKey(textOf(item), variant(item)), json, item.title, undefined, variant(item));
  }
  // Anything the results didn't mention can be read again.
  for (const item of byId.values()) await saveItem(sb, item.id, { status: "failed", error: "No result came back for this one." });
  return { status: "review", processing: "ended", counts: batch.request_counts, collected };
}
