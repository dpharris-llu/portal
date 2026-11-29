/**
 * Content forms (F-152): how a page shows what it says. Every page is a
 * headline and one content form; the page type (what the page is for) picks
 * the form it starts in, and the author can change it. On an assertion page
 * the headline is the assertion and its evidence is shown in the form.
 * Title, section, Q&A and thank-you pages, polls and knowledge checks keep
 * their own fixed shape. Switching form redraws the page from the same headline,
 * keeping any block that fits the new form, so a chart filled in once
 * survives a switch away and back.
 *
 * Drafting is by template for now: the author fills in the evidence, and
 * nothing here invents a number. Claude's drafting from linked facts comes
 * when evidence returns to the outline.
 */
import type { Block, BlockType, ChartBlock, Slide } from "@/model/types";
import { newId } from "@/model/ids";
import { eventWhen, parseWhen } from "@/model/timeline";

/** A written date ("2019", "Mar 2026", "2:30 PM") as date parts, else kept as a label. */
const dated = (v?: string) => { const d = parseWhen(v); return d ? { date: d } : v ? { when: v } : {}; };

export type FormId = "evidence" | "cards" | "timeline" | "steps" | "big_number" | "chart" | "comparison" | "image" | "quote" | "text" | "case";

export type Form = { id: FormId; name: string; use: string; blocks: BlockType[] };

export const FORMS: Form[] = [
  { id: "evidence", name: "Key points", use: "A few short points beneath the headline", blocks: ["bullets"] },
  { id: "cards", name: "Cards", use: "Two to six side-by-side pieces, each a heading and a line", blocks: ["cards"] },
  { id: "timeline", name: "Timeline", use: "Events on a line across the page, each date above its marker; evenly spaced or to scale", blocks: ["timeline"] },
  { id: "steps", name: "Steps", use: "Numbered steps in order, joined by arrows", blocks: ["timeline"] },
  { id: "big_number", name: "Big number", use: "One striking number, large, with what it measures", blocks: ["stat"] },
  { id: "chart", name: "Chart", use: "The data, drawn; the headline is the takeaway", blocks: ["chart"] },
  { id: "comparison", name: "Table", use: "Rows and columns: before and after, this option and that", blocks: ["table"] },
  { id: "image", name: "Image", use: "A picture or diagram, with a caption", blocks: ["image"] },
  { id: "quote", name: "Quote", use: "Someone's words that make the point, attributed", blocks: ["quote"] },
  { id: "text", name: "Text", use: "A short paragraph", blocks: ["text"] },
  { id: "case", name: "Text and image", use: "A case or story, with a picture if there is one", blocks: ["text", "image"] },
];
/** On an assertion page, the forms say how the evidence is shown. */
const ASSERTION_NAMES: Partial<Record<FormId, [string, string]>> = {
  evidence: ["Headline with evidence", "The assertion, with the key evidence beneath it as short points"],
  big_number: ["Big number", "One striking number that carries the assertion"],
  chart: ["Chart", "A chart that proves it; the headline is the takeaway"],
  comparison: ["Comparison", "Side by side: before and after, this option and that"],
  case: ["Case or story", "One case or story that makes it real"],
};
export const formsFor = (pageType: string | undefined): Form[] =>
  FORMS.map((f) => (pageType === "assertion" && ASSERTION_NAMES[f.id] ? { ...f, name: ASSERTION_NAMES[f.id]![0], use: ASSERTION_NAMES[f.id]![1] } : f));

/** Page types with their own fixed shape: no content form to choose. */
export const FIXED_SHAPE = new Set(["title", "section", "qa", "acknowledgments", "poll", "knowledge_check"]);

/** The form each page type starts in. */
const START: Record<string, FormId> = {
  assertion: "evidence", objectives: "evidence", summary: "evidence", key_points: "evidence", references: "evidence", disclosures: "evidence", backup: "evidence",
  agenda: "cards", process: "timeline", call_to_action: "cards", activity: "evidence",
  hook: "big_number", story: "case", definition: "quote", image: "image",
};
export const startingForm = (pageType: string): FormId => START[pageType] ?? "evidence";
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
    case "cards":
      return { id, type, cards: [{ heading: "", text: "" }, { heading: "", text: "" }, { heading: "", text: "" }] };
    case "timeline":
      return { id, type, style: form === "steps" ? "steps" : "timeline", events: [{ when: "", heading: "" }, { when: "", heading: "" }, { when: "", heading: "" }] };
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
    const convert = have ? undefined : converted(type, current.filter((b) => !used.has(b.id)), form);
    if (have) {
      used.add(have.id);
      // The same events read as a timeline or as steps.
      out.push(have.type === "timeline" && (form === "timeline" || form === "steps") ? { ...have, style: form } : have);
    } else if (convert) {
      used.add(convert.from);
      out.push(convert.block);
    } else if (!((form === "case" || form === "text") && type === "image")) out.push(freshBlock(type, form));
  }
  return out;
}

/**
 * What's already written, carried into a new form when it can be: points
 * become cards and cards points; a card's number becomes a big number; a
 * paragraph becomes points, one per sentence. The original is set aside, so
 * switching back restores it as it was.
 */
function converted(type: BlockType, pool: Block[], form?: FormId): { from: string; block: Block } | undefined {
  const id = newId("b");
  const line = pool.find((b): b is Extract<Block, { type: "timeline" }> => b.type === "timeline" && b.events.some((e) => e.heading || e.when || e.text));
  const points = pool.find((b): b is Extract<Block, { type: "bullets" }> => b.type === "bullets" && b.items.some((x) => x.trim()));
  const cards = pool.find((b): b is Extract<Block, { type: "cards" }> => b.type === "cards" && b.cards.some((c) => c.heading || c.text || c.value));
  const text = pool.find((b): b is Extract<Block, { type: "text" }> => b.type === "text" && Boolean(b.text.trim()));
  if (type === "cards" && points) return { from: points.id, block: { id, type: "cards", cards: points.items.filter((x) => x.trim()).slice(0, 6).map((x) => { const [h, ...rest] = x.split(/:\s+/); return rest.length && h.length <= 40 ? { heading: h, text: rest.join(": ") } : { heading: x, text: "" }; }) } };
  if (type === "bullets" && cards) return { from: cards.id, block: { id, type: "bullets", items: cards.cards.map((c) => [c.value, c.heading || c.label].filter(Boolean).join(" ") + (c.text ? `: ${c.text}` : "")) } };
  if (type === "bullets" && text) return { from: text.id, block: { id, type: "bullets", items: text.text.split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter(Boolean) } };
  if (type === "stat" && cards?.cards.some((c) => c.value)) {
    const c = cards.cards.find((x) => x.value)!;
    return { from: cards.id, block: { id, type: "stat", value: c.value!, label: [c.label, c.heading, c.text].filter(Boolean).join(": ") } };
  }
  // Cards and points become events (a card's number is the event's date or step), and events cards or points.
  if (type === "timeline" && cards) return { from: cards.id, block: { id, type: "timeline", style: form === "steps" ? "steps" : "timeline", events: cards.cards.map((c) => ({ ...dated(c.value), heading: c.heading || c.label || "", text: c.text })) } };
  if (type === "timeline" && points) return { from: points.id, block: { id, type: "timeline", style: form === "steps" ? "steps" : "timeline", events: points.items.filter((x) => x.trim()).slice(0, 10).map((x) => { const [w, ...rest] = x.split(/:\s+/); return rest.length && w.length <= 20 ? { ...dated(w), heading: rest.join(": ") } : { heading: x }; }) } };
  if (type === "cards" && line) return { from: line.id, block: { id, type: "cards", cards: line.events.map((e) => ({ ...(eventWhen(e, line.unit) ? { value: eventWhen(e, line.unit) } : {}), heading: e.heading, text: e.text ?? "" })) } };
  if (type === "bullets" && line) return { from: line.id, block: { id, type: "bullets", items: line.events.map((e) => [eventWhen(e, line.unit) ? `${eventWhen(e, line.unit)}:` : "", e.heading, e.text ? `(${e.text})` : ""].filter(Boolean).join(" ")) } };
  if (type === "text" && points) return { from: points.id, block: { id, type: "text", text: points.items.filter((x) => x.trim()).join(" ") } };
  return undefined;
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
  if (types.includes("cards")) return "cards";
  const line = page.blocks.find((b) => b.type === "timeline");
  if (line && line.type === "timeline") return line.style === "steps" ? "steps" : "timeline";
  if (types.length === 1 && types[0] === "quote") return "quote";
  if (types.length === 1 && types[0] === "image") return "image";
  if (types.length === 1 && types[0] === "text") return "text";
  if (types.includes("text") && types.includes("image")) return "case";
  return "evidence";
}
