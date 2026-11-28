/**
 * Claude drafts an assertion page from its evidence: it suggests the form
 * that suits the assertion and its facts, says why, and drafts the content
 * (points, a big number, a chart, or which fact to quote), citing the facts
 * it uses. Nothing reaches the page unchecked: every chart value and every
 * number in a point must be printed in the facts it cites. A chart that
 * fails isn't drawn; a point that fails is left out; the author is told.
 */
import { z } from "zod";
import { normalize, numbersInText } from "@/evidence/text";
import type { Block, ChartBlock, ChartKind } from "@/model/types";
import { newId } from "@/model/ids";
import type { FormId } from "@/build/forms";

export const PageDraftRequest = z.object({
  assertion: z.string().max(600),
  audience: z.string().max(500),
  facts: z.array(z.object({ text: z.string().max(1000), quote: z.string().max(1000).optional(), source: z.string().max(300), role: z.enum(["supports", "qualifies", "contradicts"]) })).min(1).max(30),
});
export type PageDraftRequest = z.infer<typeof PageDraftRequest>;

const FORM_IDS = ["evidence", "big_number", "chart", "comparison", "quote", "case"] as const;
const KINDS = ["bar", "hbar", "stacked", "line", "interval", "slope", "pie"] as const;

export const PageDraft = z.object({
  form: z.enum(FORM_IDS),
  why: z.string(),
  points: z.array(z.object({ text: z.string(), facts: z.array(z.number().int()) })),
  number: z.object({ value: z.string(), label: z.string(), fact: z.number().int() }).optional(),
  chart: z
    .object({
      kind: z.enum(KINDS),
      labels: z.array(z.string()),
      series: z.array(z.object({ name: z.string(), values: z.array(z.number()), low: z.array(z.number()).optional(), high: z.array(z.number()).optional() })),
      unit: z.enum(["number", "percent", "currency"]),
      reference: z.number().optional(),
      alt: z.string(),
      facts: z.array(z.number().int()),
    })
    .optional(),
  quote: z.object({ fact: z.number().int() }).optional(),
  comparison: z.object({ header: z.array(z.string()), rows: z.array(z.array(z.string())), facts: z.array(z.number().int()) }).optional(),
});
export type PageDraft = z.infer<typeof PageDraft>;

export function pageDraftPrompt(r: PageDraftRequest): string {
  return [
    "A presenter has made an assertion and linked facts from their sources to it. Suggest how to show it on one presentation page, and draft that page from the facts.",
    `Assertion (the page's headline, written by the presenter; don't change it): ${r.assertion}`,
    `Audience: ${r.audience || "not given"}`,
    "",
    "FACTS (the only content you may use):",
    ...r.facts.map((f, i) => `[${i}] (${f.role}) ${f.text}${f.quote && f.quote !== f.text ? ` | quote: "${f.quote}"` : ""} (${f.source})`),
    "",
    "Forms: evidence (the key facts as short points), big_number (one striking number carries it), chart (several comparable numbers), comparison (a small table: before and after, option against option), quote (a fact's exact words make the point), case (one case or story).",
    "",
    "Rules:",
    "1. form: the one form that best shows this assertion with these facts, for this audience. Choose chart only if the facts give at least two comparable numbers with labels; big_number only if one number carries the assertion.",
    "2. why: one short sentence to the presenter.",
    "3. points: always 2 to 4 short points from the supporting facts, plain wording, each citing the facts it uses (indices). Every number in a point must be printed in the facts it cites.",
    "4. number (for big_number): the number exactly as printed in the fact, with its unit (\"12 points\", \"38%\"); label: a few words on what it measures; fact: its index.",
    "5. chart (for chart): kind (bar; hbar for many items or long labels; line for change over time; interval for estimates with confidence intervals, with low and high; slope for two time points per group; stacked for parts of a total; pie only for parts of one whole); labels; series with values taken exactly from the cited facts (never calculate, estimate or convert); unit; reference (1 for a ratio's no-effect line, 0 for a difference) only for interval charts; alt: one sentence describing what it shows; facts: the indices used.",
    "6. quote (for quote): the index of the fact whose quote to use.",
    "7. comparison (for comparison): a header and 2 to 4 rows, every number taken from the cited facts.",
    "8. Facts marked qualifies or contradicts are for the speaker's notes, not the page: don't use them as support.",
    "9. Use nothing beyond the facts.",
  ].join("\n");
}

/** Every number in the facts, as numbers, so 0.8 matches "0.80" and -12 matches "fell by 12". */
function printedNumbers(texts: string[]): number[] {
  return texts.flatMap((t) => numbersInText(t)).map(Number);
}
const found = (v: number, printed: number[]) => printed.some((n) => Math.abs(n - Math.abs(v)) < 1e-9);

export type BuiltPage = { form: FormId; blocks: Block[]; why: string; problems: string[] };

/**
 * Turn Claude's draft into page blocks, checking every number against the
 * facts it cites. `facts` are the request's facts; `where` names each one's
 * source for citations on the page.
 */
export function buildFromDraft(d: PageDraft, facts: PageDraftRequest["facts"], where: string[]): BuiltPage {
  const problems: string[] = [];
  const valid = (ix: number[]) => ix.filter((i) => i >= 0 && i < facts.length && facts[i].role === "supports");
  const textsOf = (ix: number[]) => ix.flatMap((i) => [facts[i].text, facts[i].quote ?? ""]);

  // Points: each kept only if it cites a supporting fact and its numbers are printed there.
  const points = d.points.flatMap((p) => {
    const ix = valid(p.facts);
    const printed = printedNumbers(textsOf(ix));
    if (!ix.length) {
      problems.push(`Left out a point that cites no supporting fact: “${p.text}”.`);
      return [];
    }
    const bad = numbersInText(p.text).filter((n) => !found(Number(n), printed));
    if (bad.length) {
      problems.push(`Left out a point with ${bad.join(", ")} not printed in its facts: “${p.text}”.`);
      return [];
    }
    return [`${p.text} (${[...new Set(ix.map((i) => where[i]))].join("; ")})`];
  });
  const pointsBlock = (): Block => ({ id: newId("b"), type: "bullets", items: points.length ? points : [""] });

  let form: FormId = d.form;
  let blocks: Block[] = [];
  const fallBack = (why: string) => {
    problems.push(why);
    form = "evidence";
    blocks = [pointsBlock()];
  };

  switch (d.form) {
    case "big_number": {
      const n = d.number;
      const ix = n ? valid([n.fact]) : [];
      const value = n ? numbersInText(n.value).map(Number) : [];
      if (!n || !ix.length || !value.length || !value.every((v) => found(v, printedNumbers(textsOf(ix))))) fallBack("The big number couldn't be matched to a supporting fact, so the page shows the points instead.");
      else blocks = [{ id: newId("b"), type: "stat", value: n.value.trim(), label: n.label.trim(), source: where[ix[0]] }];
      break;
    }
    case "chart": {
      const c = d.chart;
      const ix = c ? valid(c.facts) : [];
      if (!c || !ix.length) {
        fallBack("Claude suggested a chart but cited no supporting fact for it, so the page shows the points instead.");
        break;
      }
      const printed = printedNumbers(textsOf(ix));
      const values = c.series.flatMap((s) => [...s.values, ...(s.low ?? []), ...(s.high ?? [])]);
      const missing = [...new Set(values.filter((v) => !found(v, printed)))];
      if (missing.length) {
        fallBack(`The chart wasn't drawn: ${missing.slice(0, 6).join(", ")} ${missing.length === 1 ? "isn't" : "aren't"} printed in the facts it cites. The page shows the points instead.`);
        break;
      }
      const chart: ChartBlock = {
        id: newId("b"),
        type: "chart",
        chart: c.kind as ChartKind,
        labels: c.labels,
        series: c.series.map((s) => ({ name: s.name, values: s.values, ...(s.low && s.high ? { low: s.low, high: s.high } : {}) })),
        alt: c.alt.trim(),
        unit: c.unit,
        ...(c.kind === "interval" && c.reference !== undefined ? { reference: c.reference } : {}),
        source: [...new Set(ix.map((i) => where[i]))].join("; "),
        shadow: true,
        rounded: true,
      };
      blocks = [chart];
      break;
    }
    case "quote": {
      const ix = d.quote ? valid([d.quote.fact]) : [];
      const f = ix.length ? facts[ix[0]] : undefined;
      if (!f?.quote) fallBack("The quote couldn't be matched to a fact with a quotation, so the page shows the points instead.");
      else blocks = [{ id: newId("b"), type: "quote", text: f.quote, attribution: where[ix[0]] }];
      break;
    }
    case "comparison": {
      const c = d.comparison;
      const ix = c ? valid(c.facts) : [];
      const printed = printedNumbers(textsOf(ix));
      const bad = c ? c.rows.flat().flatMap((cell) => numbersInText(cell)).filter((n) => !found(Number(n), printed)) : [];
      if (!c || !ix.length || bad.length) fallBack(bad.length ? `The comparison wasn't drawn: ${[...new Set(bad)].slice(0, 6).join(", ")} not printed in its facts.` : "The comparison cited no supporting fact, so the page shows the points instead.");
      else blocks = [{ id: newId("b"), type: "table", header: c.header, rows: c.rows, caption: `Source: ${[...new Set(ix.map((i) => where[i]))].join("; ")}` }];
      break;
    }
    case "case": {
      const first = points[0];
      if (!first) fallBack("No supporting point to tell as a case.");
      else blocks = [{ id: newId("b"), type: "text", text: first }];
      break;
    }
    case "evidence":
    default:
      blocks = [pointsBlock()];
  }
  return { form, blocks, why: d.why.trim(), problems };
}
