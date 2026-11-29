/**
 * Pages built from evidence: once facts are linked to an outline item, its
 * page can be drafted from them in its form. Only what the facts say is used:
 * a big number is a number printed in a linked fact, a quote is a fact's
 * exact quote, points are facts' own wording, each with its source. Facts
 * that qualify or contradict go to the speaker notes, so the author has them
 * at hand. Charts and comparisons need the author's arrangement of the
 * numbers; their sources are filled in.
 */
import type { Fact, OutlineItemFact, Source } from "@/knowledge/types";
import type { Block, ChartBlock, Slide } from "@/model/types";
import { newId } from "@/model/ids";
import { blocksForForm, type FormId } from "./forms";

export type Evidence = { link: OutlineItemFact; fact: Fact; source: Source | undefined };
export type OutlineEvidence = { links: OutlineItemFact[]; facts: Fact[]; sources: Source[] };

/** An item's linked facts, supporting first, in the order they were linked. */
export function evidenceFor(itemId: string, ev: OutlineEvidence): Evidence[] {
  const facts = new Map(ev.facts.map((f) => [f.id, f]));
  const sources = new Map(ev.sources.map((s) => [s.id, s]));
  const order = { supports: 0, qualifies: 1, contradicts: 2 } as const;
  return ev.links
    .filter((l) => l.item_id === itemId && facts.has(l.fact_id) && facts.get(l.fact_id)!.status === "active")
    .sort((a, b) => order[a.role] - order[b.role] || a.created_at.localeCompare(b.created_at))
    .map((link) => {
      const fact = facts.get(link.fact_id)!;
      return { link, fact, source: sources.get(fact.source_id) };
    });
}

export const whereOf = (e: Evidence) => where(e);
const where = (e: Evidence) => {
  const label = e.fact.page !== null && e.fact.page !== undefined ? e.source?.page_labels?.[String(e.fact.page)] ?? `p. ${e.fact.page}` : "";
  return [e.source?.short || e.source?.title, label].filter(Boolean).join(", ");
};

/** "3 facts from 2 sources", or "Unsupported". */
export function evidenceLine(items: Evidence[]): string {
  if (!items.length) return "Unsupported";
  const sources = new Set(items.map((e) => e.fact.source_id)).size;
  const against = items.filter((e) => e.link.role !== "supports").length;
  return `${items.length} fact${items.length === 1 ? "" : "s"} from ${sources} source${sources === 1 ? "" : "s"}${against ? ` (${against} qualif${against === 1 ? "ies" : "y"} or contradict${against === 1 ? "s" : ""})` : ""}`;
}

/** The first number in a fact with its unit, as printed: "12 points", "38%", "$1.2 million", "0.82". */
export function numberIn(text: string): string | null {
  const m = /(?:\$\s?)?-?\d[\d,]*(?:\.\d+)?(?:\s?(?:%|percent(?:age points)?|points?|times|-fold|fold|million|billion|thousand|years?|months?|weeks?|days?|hours?|minutes?))?/i.exec(text);
  return m ? m[0].trim() : null;
}

/** Linked facts that carry a number: candidates for a big number. */
export const withNumbers = (items: Evidence[]) => items.filter((e) => e.link.role === "supports" && numberIn(e.fact.text));

/** Speaker notes listing what qualifies or contradicts, kept with the author's own notes. */
export function notesWith(notes: string, items: Evidence[]): string {
  const other = items.filter((e) => e.link.role !== "supports").map((e) => `${e.link.role === "qualifies" ? "Qualifies" : "Contradicts"}: ${e.fact.text} (${where(e)})`);
  const kept = notes.split("\n").filter((l) => !/^(Qualifies|Contradicts): /.test(l));
  return [...kept, ...other].join("\n").trim();
}

/**
 * The page's blocks drafted from its evidence, in its form. Returns null when
 * the form can't be drafted from facts alone (charts, comparisons need the
 * author to arrange the numbers); their source fields are filled.
 */
export function draftFromEvidence(form: FormId, page: Slide, items: Evidence[], pick?: string): { blocks: Block[]; notes: string; note?: string } | null {
  const supports = items.filter((e) => e.link.role === "supports");
  const notes = notesWith(page.notes, items);
  const sourcesLine = [...new Set(items.map(where).map((w) => w.split(",")[0]))].join("; ");
  const others = page.blocks;
  const keep = (type: Block["type"]) => others.find((b) => b.type === type);
  switch (form) {
    case "evidence": {
      if (!supports.length) return null;
      return { blocks: [{ id: keep("bullets")?.id ?? newId("b"), type: "bullets", items: supports.map((e) => `${e.fact.text} (${where(e)})`) }], notes };
    }
    case "big_number": {
      const options = withNumbers(items);
      const e = options.find((x) => x.fact.id === pick) ?? options[0];
      if (!e) return null;
      return { blocks: [{ id: keep("stat")?.id ?? newId("b"), type: "stat", value: numberIn(e.fact.text)!, label: e.fact.text, source: where(e) }], notes, note: options.length > 1 ? `${options.length} linked facts carry a number; choose another below.` : undefined };
    }
    case "quote": {
      const e = supports.find((x) => x.fact.quote) ?? items.find((x) => x.fact.quote);
      if (!e) return null;
      return { blocks: [{ id: keep("quote")?.id ?? newId("b"), type: "quote", text: e.fact.quote!, attribution: where(e) }], notes };
    }
    case "case": {
      const e = supports[0];
      if (!e) return null;
      return { blocks: [{ id: keep("text")?.id ?? newId("b"), type: "text", text: `${e.fact.text} (${where(e)})` }, ...others.filter((b) => b.type === "image")], notes };
    }
    case "chart": {
      const chart = (keep("chart") as ChartBlock | undefined) ?? (blocksForForm("chart")[0] as ChartBlock);
      return { blocks: [{ ...chart, source: chart.source || sourcesLine }], notes, note: "Arrange the numbers from the evidence below into the chart; its source is filled in." };
    }
    case "comparison":
      return { blocks: others.length ? others : blocksForForm("comparison"), notes, note: "Fill the comparison from the evidence below." };
    case "cards": {
      if (!supports.length) return null;
      return { blocks: [{ id: keep("cards")?.id ?? newId("b"), type: "cards", cards: supports.slice(0, 6).map((e) => ({ heading: "", text: `${e.fact.text} (${where(e)})` })) }], notes };
    }
    default:
      return null;
  }
}

/** The references page: every source linked anywhere in the outline, once, in citation order. */
export function referencesFrom(ev: OutlineEvidence): string[] {
  const used = new Set(ev.links.map((l) => ev.facts.find((f) => f.id === l.fact_id)?.source_id).filter(Boolean));
  return ev.sources
    .filter((s) => used.has(s.id))
    .map((s) => s.citation || s.title)
    .sort((a, b) => a.localeCompare(b));
}
