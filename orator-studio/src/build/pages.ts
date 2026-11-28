/**
 * Pages from the outline (F-152, F-153, F-154). A presentation's pages are one
 * deck, whose id comes from the presentation's, so it is found without a
 * search. Each page records the outline item it came from (or the section,
 * for a section page) and its page type.
 *
 * Drafting here is by template, from the item's type and the author's words;
 * Claude's drafting of evidence and forms comes later. The outline leads:
 * pages follow its order, a page whose item is gone moves to backup, and the
 * outline label and the page headline are kept the same.
 */
import type { Block, Deck, Slide } from "@/model/types";
import type { OpBody } from "@/model/ops";
import { newId } from "@/model/ids";
import type { OutlineItem, OutlineSection, Presentation } from "@/knowledge/types";
import { ordered, type Outline } from "./outline";
import { pageType } from "./pageTypes";
import { blocksForForm, DEFAULT_FORM } from "./forms";

export const pagesDeckId = (presentationId: string) => `pages-${presentationId}`;

type NewBlock = Block extends infer T ? (T extends Block ? Omit<T, "id"> : never) : never;
const b = (x: NewBlock): Block => ({ id: newId("b"), ...x }) as Block;
const slide = (claim: string, blocks: Block[], extra: Partial<Slide>): Slide => ({ id: newId("s"), claim, intent: "inform", blocks, notes: "", flags: {}, ...extra });

export const dateLine = (p: Pick<Presentation, "event" | "presented_on">) =>
  [p.event, p.presented_on ? new Date(`${p.presented_on}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : ""].filter(Boolean).join(" · ");

/** The page's headline: the author's words, or for a few types a fixed one. Empty until written. */
export function headlineFor(item: Pick<OutlineItem, "page_type" | "label">, p: Pick<Presentation, "title">): string {
  if (item.label.trim()) return item.label.trim();
  if (item.page_type === "title") return p.title;
  const fixed: Record<string, string> = { objectives: "Objectives", agenda: "Agenda", summary: "Summary", references: "References", qa: "Questions", acknowledgments: "Thank you", disclosures: "Disclosures" };
  return fixed[item.page_type] ?? "";
}

/** A first draft of an item's page, from its type: a starting point the author fills in. */
export function draftItemPage(item: OutlineItem, p: Presentation, o: Outline): Slide {
  const claim = headlineFor(item, p);
  const extra: Partial<Slide> = { itemId: item.id, pageType: item.page_type, notes: item.intent ? `Intent: ${item.intent}` : "" };
  switch (item.page_type) {
    case "title": {
      const line = dateLine(p);
      return slide(claim, line || p.audience ? [b({ type: "bullets", items: [...(line ? [line] : []), ...(p.audience ? [`For ${p.audience}`] : [])] })] : [], extra);
    }
    case "agenda":
      return slide(claim, [b({ type: "bullets", items: ordered(o).map((s) => s.section.title).filter(Boolean) })], extra);
    case "objectives":
      return slide(claim, [b({ type: "bullets", items: ["By the end, you will be able to…", ""] })], extra);
    case "key_points":
    case "summary":
    case "process":
    case "backup":
      return slide(claim, [b({ type: "bullets", items: [""] })], extra);
    case "references":
      return slide(claim, [b({ type: "bullets", items: ["Sources will be listed here as evidence is linked."] })], extra);
    case "image":
      return slide(claim, [b({ type: "image", src: "", alt: "" })], extra);
    case "poll":
      return slide(claim, [b({ type: "poll", poll: "choice", question: claim, options: ["", ""] })], extra);
    case "knowledge_check":
      return slide(claim || "Check your understanding", [b({ type: "poll", poll: "choice", question: "", options: ["", "", ""], check: { correct: -1, explanation: "", cites: [], approved: false } })], extra);
    case "assertion":
      return slide(claim, blocksForForm(DEFAULT_FORM), { ...extra, form: DEFAULT_FORM });
    case "qa":
    case "acknowledgments":
    case "hook":
    case "story":
    case "call_to_action":
    case "definition":
    case "activity":
    case "disclosures":
    default:
      return slide(claim, [], extra);
  }
}

export const draftSectionPage = (section: OutlineSection): Slide => slide(section.title, [], { sectionId: section.id, pageType: "section" });

/** The narrative the outline calls for: each section's page (when it has one and it's drafted), then its items' pages. */
export function desiredNarrative(deck: Deck, o: Outline): string[] {
  const byItem = new Map<string, string[]>();
  const bySection = new Map<string, string>();
  for (const s of Object.values(deck.slides)) {
    if (s.itemId) byItem.set(s.itemId, [...(byItem.get(s.itemId) ?? []), s.id]);
    if (s.sectionId) bySection.set(s.sectionId, s.id);
  }
  // An item's pages keep their current relative order.
  const at = (id: string) => [...deck.narrative, ...deck.backup].indexOf(id);
  const out: string[] = [];
  for (const { section, items } of ordered(o)) {
    const sp = bySection.get(section.id);
    if (section.section_page && sp) out.push(sp);
    for (const i of items) out.push(...(byItem.get(i.id) ?? []).sort((a, c) => at(a) - at(c)));
  }
  return out;
}

/**
 * Operations that bring the pages in line with the outline: drafted pages in
 * the outline's order, pages whose item or section page is gone moved to
 * backup (never deleted), and headlines matching outline labels and section
 * titles. Empty when everything already matches.
 */
export function syncOps(deck: Deck, o: Outline, p: Pick<Presentation, "title">): OpBody[] {
  const ops: OpBody[] = [];
  const want = desiredNarrative(deck, o);
  const keep = new Set(want);
  let narrative = [...deck.narrative];
  let backupLen = deck.backup.length;
  for (const id of deck.narrative) {
    const s = deck.slides[id];
    if (!keep.has(id) && (s.itemId || s.sectionId)) {
      ops.push({ kind: "slide.move", slideId: id, section: "backup", index: backupLen++ });
      narrative = narrative.filter((x) => x !== id);
    }
  }
  want.forEach((id, index) => {
    if (narrative[index] === id) return;
    ops.push({ kind: "slide.move", slideId: id, section: "narrative", index });
    narrative = narrative.filter((x) => x !== id);
    narrative.splice(index, 0, id);
  });
  const items = new Map(o.items.map((i) => [i.id, i]));
  const sections = new Map(o.sections.map((s) => [s.id, s]));
  for (const id of want) {
    const s = deck.slides[id];
    const item = s.itemId ? items.get(s.itemId) : undefined;
    // Only the item's first page carries its label as the headline.
    const first = item && want.find((x) => deck.slides[x].itemId === item.id) === id;
    const claim = item ? (first ? headlineFor(item, p) : s.claim) : s.sectionId ? sections.get(s.sectionId)?.title ?? s.claim : s.claim;
    // The outline leads: headlines follow labels (and section titles), including back to empty on undo.
    if (claim !== s.claim) ops.push({ kind: "slide.update", slideId: id, patch: { claim } });
  }
  return ops;
}

/** Each outline item's pages, and each section's page, by id. */
export function pagesByOutline(deck: Deck | null): { items: Map<string, string[]>; sections: Map<string, string> } {
  const items = new Map<string, string[]>();
  const sections = new Map<string, string>();
  if (!deck) return { items, sections };
  for (const id of [...deck.narrative, ...deck.backup]) {
    const s = deck.slides[id];
    if (s.itemId && deck.narrative.includes(id)) items.set(s.itemId, [...(items.get(s.itemId) ?? []), id]);
    if (s.sectionId && deck.narrative.includes(id)) sections.set(s.sectionId, id);
  }
  return { items, sections };
}

export const pageTypeName = (s: Slide) => (s.pageType === "section" ? "Section page" : s.pageType ? pageType(s.pageType).name : "Page");
export const deckMetaFor = (p: Presentation) => ({ title: p.title, goal: p.purpose, audience: p.audience, timeLimitMin: p.minutes ?? 20, takeaway: "", presentationId: p.id });
