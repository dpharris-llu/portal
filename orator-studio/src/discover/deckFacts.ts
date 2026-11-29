/**
 * Facts from a slide deck, taken straight from the file: no reading by
 * Claude, nothing paraphrased. For a report deck (a quarterly dashboard,
 * a board report) these are its evidence:
 *  - each chart's data, as written on the chart;
 *  - each headline figure with its label and caption ("Total events: 201 (Jul 64, Aug 67, Sep 70)");
 *  - each sentence of the speaker notes, word for word.
 * Every fact keeps the slide it came from, as its page.
 */
import type { ImportResult } from "@/import/pptx";
import type { Block } from "@/model/types";
import type { NewFact, NewSource } from "@/knowledge/repo";

export type DeckFact = NewFact & { from: "chart" | "figure" | "notes"; page: number };

const sentences = (t: string) => t.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=[A-Z0-9(“"])/).map((x) => x.trim()).filter((x) => x.length > 20);
const num = (v: number) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100));

function chartFacts(b: Extract<Block, { type: "chart" }>, headline: string): string[] {
  const title = headline || b.alt || "Chart";
  if (b.series.length === 1 || b.chart === "pie") return [`${title}: ${b.labels.map((l, i) => `${l} ${num(b.series[0].values[i] ?? 0)}`).join(", ")}.`];
  return b.series.map((s) => `${title}, ${s.name}: ${b.labels.map((l, i) => `${l} ${num(s.values[i] ?? 0)}`).join(", ")}.`);
}

function figureFacts(b: Block, headline: string): string[] {
  if (b.type === "stat" && b.value) return [`${b.label ? `${b.label}: ` : `${headline}: `}${b.value}.`];
  // Cards numbered 1, 2, 3… are a list, not figures.
  if (b.type === "cards" && b.cards.every((c, i) => c.value === String(i + 1))) return [];
  if (b.type === "cards") return b.cards.filter((c) => c.value).map((c) => `${c.label || c.heading || headline}: ${c.value}${c.text ? ` (${c.text})` : ""}.`);
  return [];
}

export function factsFromDeck(r: ImportResult, fileName: string): { source: NewSource; facts: DeckFact[] } {
  const facts: DeckFact[] = [];
  const seen = new Set<string>();
  const add = (f: DeckFact) => {
    const key = f.text.toLowerCase();
    if (!seen.has(key)) seen.add(key), facts.push(f);
  };
  // Shown slides are the narrative in order, hidden ones the backup: their numbers come from the report.
  const shown = r.report.slides.filter((x) => !x.hidden).map((x) => x.number);
  const hidden = r.report.slides.filter((x) => x.hidden).map((x) => x.number);
  [...r.narrative.map((s, i) => [s, shown[i]] as const), ...r.backup.map((s, i) => [s, hidden[i]] as const)].forEach(([s, page = 1]) => {
    for (const b of s.blocks) {
      if (b.type === "chart") chartFacts(b, s.claim).forEach((text) => add({ kind: "figure", text, quote: null, page, checked: true, from: "chart" }));
      figureFacts(b, s.claim).forEach((text) => add({ kind: "figure", text, quote: null, page, checked: true, from: "figure" }));
    }
    for (const sentence of sentences(s.notes)) add({ kind: /\d/.test(sentence) ? "finding" : "statement", text: sentence, quote: sentence, page, checked: true, from: "notes" });
  });
  const title = r.docTitle || r.narrative[0]?.claim || fileName.replace(/\.pptx$/i, "");
  const year = /^\d{4}/.exec(r.created)?.[0] ?? null;
  const by = r.author && !/pptxgenjs/i.test(r.author) ? r.author : "";
  return {
    source: {
      kind: "report",
      title,
      short: [by.split(/\s+/).slice(0, 3).join(" "), year].filter(Boolean).join(", ") || title.slice(0, 60),
      citation: [by, `${title} [slide deck]`, year].filter(Boolean).join(". ") + ".",
      year,
      origin: "yours",
      access: "full text",
      page_labels: Object.fromEntries(r.report.slides.map((x) => [String(x.number), `slide ${x.number}`])),
    },
    facts,
  };
}
