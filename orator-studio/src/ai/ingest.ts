/**
 * The ingestion engine's reading (F-143 to F-147), shared by the page and the
 * server: what Claude is asked for each item, how its answer is checked, and
 * what a batch is estimated to cost before the author starts it.
 *
 * Others' papers are read exactly as in Discover (readPaperPrompt), so a
 * shared reading of a public paper serves both. The author's own writing is
 * read for findings too, plus the statements the author made in it: their
 * positions and conclusions, quoted, which they may confirm as their
 * assertions ("If you wrote it, we can include it").
 */
import { z } from "zod";
import { PaperReading, readPaperPrompt, verifyReading, type CheckedClaim, type CheckedReading } from "./evidence";
import type { PaperPage } from "@/evidence/text";

const Quoted = z.object({ text: z.string(), quote: z.string(), page: z.number().int() });

export const OwnReading = PaperReading.extend({ statements: z.array(Quoted) });
export type OwnReading = z.infer<typeof OwnReading>;

/** A checked reading of an ingested item; `statements` only for the author's own writing. */
export type IngestReading = CheckedReading & { statements?: CheckedClaim[] };

export const OWN_CONTEXT =
  "This is the presenter's OWN writing. Besides findings and limitations, extract statements: up to 8 positions the author takes in their own voice (conclusions, arguments, recommendations, interpretations), most central first. For each statement: text, one plain sentence saying what the author holds, in the author's terms; quote, the author's words copied EXACTLY from the cited page (8 to 40 words); page. Report what the author wrote; do not judge whether it is right.";

export function ingestPrompt(kind: "own" | "collected", name: string, text: string, context?: string): string {
  const extra = kind === "own" ? [OWN_CONTEXT, ...(context ? [context] : [])].join("\n") : context;
  const prompt = readPaperPrompt(name, text, extra);
  if (kind !== "own") return prompt;
  return prompt.replace('"limitations":[{"text":"...","quote":"...","page":9}]}', '"limitations":[{"text":"...","quote":"...","page":9}],"statements":[{"text":"...","quote":"...","page":5}]}');
}

/** What the item's text is, told to Claude, as Discover does for abstracts; slides and sheets are recognized by their labels. */
export function contextFor(access: string | null | undefined, labels: Record<string, string> = {}): string | undefined {
  if (access === "abstract") return "Only the abstract is available. Extract findings from the abstract alone and note that the full paper was not read.";
  const first = Object.values(labels)[0] ?? "";
  if (first.startsWith("Slide ")) return "This is a slide deck with speaker notes; each [[Page N]] is slide N. Quote the slide's words or the notes exactly.";
  if (first.startsWith("Sheet: ")) return "This is a spreadsheet; each [[Page N]] is one sheet, one row per line, cells separated by tabs. Findings are what the cells show, with their labels; quote a row's cells exactly. Do not compute new figures.";
  return undefined;
}

/** Check a reading's quotes and numbers against the item's own text. */
export function verifyIngest(kind: "own" | "collected", raw: unknown, pages: PaperPage[]): IngestReading | null {
  const own = kind === "own" ? OwnReading.safeParse(raw) : null;
  const base = PaperReading.safeParse(raw);
  if (!base.success) return null;
  const reading: IngestReading = verifyReading(base.data, pages);
  if (own?.success) {
    const checked = verifyReading({ ...own.data, findings: own.data.statements, limitations: [] }, pages);
    reading.statements = checked.claims.map((c) => ({ ...c, kind: "finding" as const }));
  }
  return reading;
}

// ---- Estimating a batch ----

/** Sonnet 5.5 list prices per million tokens, halved for batch processing. */
export const BATCH_DISCOUNT = 0.5;
const SONNET_IN = 2;
const SONNET_OUT = 10;
/** Instructions, plus thinking and the answer, per item (measured interactive reads: $0.02 to $0.07). */
const PROMPT_TOKENS = 900;
const OUTPUT_TOKENS = { own: 4500, collected: 3500 };
export const tokensOf = (chars: number) => Math.ceil(chars / 3.6);

export type EstimateItem = { kind: "own" | "collected"; chars: number; shared: boolean };

/**
 * An estimate in dollars at batch prices: shared items (public texts) are
 * counted separately, since they aren't charged to the author, and may cost
 * nothing at all when someone has read them already.
 */
export function estimateBatch(items: EstimateItem[]): { personal: number; shared: number; items: number } {
  let personal = 0;
  let shared = 0;
  for (const i of items) {
    const usd = ((tokensOf(Math.min(i.chars, 150_000)) + PROMPT_TOKENS) * SONNET_IN + OUTPUT_TOKENS[i.kind] * SONNET_OUT) / 1_000_000 * BATCH_DISCOUNT;
    if (i.shared) shared += usd;
    else personal += usd;
  }
  return { personal, shared, items: items.length };
}

// ---- Proposing topics ----

export const ProposedTopics = z.object({
  topics: z.array(z.object({ name: z.string(), keywords: z.array(z.string()), description: z.string(), items: z.array(z.number().int()) })),
});

export const TopicsRequest = z.object({
  items: z.array(z.object({ n: z.number().int(), title: z.string().max(400), own: z.boolean(), points: z.array(z.string().max(400)).max(12) })).min(1).max(300),
  existing: z.array(z.string().max(200)).max(500),
});
export type TopicsRequest = z.infer<typeof TopicsRequest>;

export function topicsPrompt(req: TopicsRequest): string {
  return [
    "A scholar's writing and collected papers have been read into their Body of Knowledge. Propose the topics of a Topic Library to organize it: the subjects they write and speak about, each a few words (for example \"Walking and type 2 diabetes\", \"Sabbath rest and burnout\").",
    "- Between 3 and 12 topics, broad enough that each draws on two or more items where possible; no subtopics (topics are flat; related ideas go in keywords).",
    "- If an existing topic fits, use its exact name instead of a new one.",
    "- keywords: 3 to 8 single words or short phrases.",
    "- description: one sentence on what the topic covers in these items. Describe; don't argue.",
    "- items: the n of every item that belongs, from the list below.",
    "",
    `Existing topics: ${req.existing.length ? req.existing.join("; ") : "none"}`,
    "",
    "ITEMS:",
    ...req.items.map((i) => `[${i.n}] ${i.own ? "(their own writing) " : ""}${i.title}${i.points.length ? `\n  - ${i.points.join("\n  - ")}` : ""}`),
  ].join("\n");
}
