/**
 * Forms of an assertion page (F-152): how the page shows the author's
 * assertion. The headline is always the assertion; the form decides what
 * stands beneath it. Switching form redraws the page from the same headline,
 * keeping any block that fits the new form, so a chart filled in once
 * survives a switch away and back.
 *
 * Drafting is by template for now: the author fills in the evidence, and
 * nothing here invents a number. Claude's drafting from linked facts comes
 * when evidence returns to the outline.
 */
import type { Block, BlockType, ChartBlock, Slide } from "@/model/types";
import { newId } from "@/model/ids";

export type FormId = "evidence" | "big_number" | "chart" | "comparison" | "quote" | "case";

export type Form = { id: FormId; name: string; use: string; blocks: BlockType[] };

export const FORMS: Form[] = [
  { id: "evidence", name: "Headline with evidence", use: "The assertion, with the key evidence beneath it as short points", blocks: ["bullets"] },
  { id: "big_number", name: "Big number", use: "One striking number that carries the assertion", blocks: ["stat"] },
  { id: "chart", name: "Chart", use: "A chart that proves it; the headline is the takeaway", blocks: ["chart"] },
  { id: "comparison", name: "Comparison", use: "Side by side: before and after, this option and that", blocks: ["table"] },
  { id: "quote", name: "Quote", use: "Someone else's words that make the point, attributed", blocks: ["quote"] },
  { id: "case", name: "Case or story", use: "One case or story that makes it real", blocks: ["text", "image"] },
];
export const DEFAULT_FORM: FormId = "evidence";
export const formOf = (id: string | undefined): Form => FORMS.find((f) => f.id === id) ?? FORMS[0];

/** A fresh block of each type a form needs: empty, never made-up numbers. */
function freshBlock(type: BlockType, form: FormId): Block {
  const id = newId("b");
  switch (type) {
    case "bullets":
      return { id, type, items: [""] };
    case "stat":
      return { id, type, value: "", label: "" };
    case "chart":
      return { id, type, chart: "bar", labels: ["", ""], series: [{ name: "", values: [0, 0] }], alt: "", shadow: true, rounded: true } satisfies ChartBlock;
    case "table":
      return { id, type, header: ["", "Before", "After"], rows: [["", "", ""], ["", "", ""]] };
    case "quote":
      return { id, type, text: "", attribution: "" };
    case "image":
      return { id, type, src: "", alt: "" };
    case "text":
    default:
      return { id, type: "text", text: form === "case" ? "" : "" };
  }
}

/**
 * The blocks for a form: for each block the form needs, the page's existing
 * block of that type if it has one (its content kept), else a fresh one.
 * For a case, the image is added only if the page already had one.
 */
export function blocksForForm(form: FormId, current: Block[] = []): Block[] {
  const f = formOf(form);
  const used = new Set<string>();
  const out: Block[] = [];
  for (const type of f.blocks) {
    const have = current.find((b) => b.type === type && !used.has(b.id));
    if (have) {
      used.add(have.id);
      out.push(have);
    } else if (!(form === "case" && type === "image")) out.push(freshBlock(type, form));
  }
  return out;
}

/** Whether a block holds anything the author wrote. */
const hasContent = (b: Block) => JSON.stringify({ ...b, id: "" }) !== JSON.stringify({ ...freshBlock(b.type, "evidence"), id: "" });

/**
 * The page redrawn in a form: same headline, notes and outline links; a new
 * id so the switch is one undoable step. Blocks the new form doesn't use are
 * set aside (if they hold anything), and a later switch takes them back.
 */
export function pageInForm(page: Slide, form: FormId): Slide {
  const pool = [...page.blocks, ...(page.parked ?? [])];
  const blocks = blocksForForm(form, pool);
  const used = new Set(blocks.map((b) => b.id));
  const parked = pool.filter((b) => !used.has(b.id) && hasContent(b));
  const { parked: _old, ...rest } = page;
  void _old;
  return { ...rest, id: newId("s"), form, blocks, ...(parked.length ? { parked } : {}) };
}

/**
 * Which form suits a page, from what it holds: for an older page with no form
 * recorded, so the switcher shows the right one selected.
 */
export function guessForm(page: Pick<Slide, "form" | "blocks">): FormId {
  if (page.form) return formOf(page.form).id;
  const types = page.blocks.map((b) => b.type);
  if (types.includes("stat")) return "big_number";
  if (types.includes("chart")) return "chart";
  if (types.includes("table")) return "comparison";
  if (types.length === 1 && types[0] === "quote") return "quote";
  return "evidence";
}
