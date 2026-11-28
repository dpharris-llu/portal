import { NextResponse } from "next/server";
import { PaperReading, ReadRequest, readPaperPrompt } from "@/ai/evidence";
import { claudeValue, guard } from "@/ai/server-claude";
import { readingKey, sharedReading, storeReading } from "@/ai/sharedReadings";
import { recordUsage } from "@/ai/usage";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Claude reads one paper's text (extracted in the browser) and returns quoted
 * findings. A text from the public databases is read once for everyone: the
 * shared reading is reused at no cost, and a new reading is stored for the
 * next person. Public papers are an institutional cost, not counted toward a
 * person's monthly limit. Uploads are read privately, as before.
 */
export async function POST(request: Request) {
  const parsed = ReadRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request.", code: "invalid_request" }, { status: 400 });
  const { fileName, text, shared, fresh, freshReason } = parsed.data;
  const blocked = await guard({ shared });
  if (blocked) return blocked;

  const key = shared ? readingKey(text) : null;
  if (key && !fresh) {
    const hit = await sharedReading(key);
    const ok = hit && PaperReading.safeParse(hit.reading);
    if (hit && ok && ok.success) {
      await recordUsage({ task: "read_paper", status: "reused", latencyMs: 0, shared: true, summary: null });
      return NextResponse.json({ value: ok.data, shared: { reused: true, at: hit.at } });
    }
  }
  const r = await claudeValue(readPaperPrompt(fileName, text), PaperReading, "read_paper", { shared });
  if (!("value" in r)) return r.response;
  if (key) await storeReading(key, r.value, r.value.citation?.title || fileName, fresh ? freshReason || "Read again" : undefined);
  return NextResponse.json({ value: r.value, ...(key ? { shared: { reused: false } } : {}) });
}
