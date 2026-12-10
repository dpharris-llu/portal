/**
 * Arranging a designed slide (one built from free text boxes, cards and
 * icons rather than PowerPoint's title and body layouts) from where its
 * pieces sit and how large their text is. Pure: works on extracted items, so
 * it is tested without a PowerPoint file.
 *
 * What it decides:
 *  - the headline: the largest text near the top, skipping small capital
 *    labels above it ("PRIMARY OBJECTIVE"), section numbers ("01") and
 *    decorative quote marks;
 *  - what kind of slide it is: title, section divider, quote, poll, or content;
 *  - cards: text that sits inside a filled box, or headings each followed by a
 *    short text, become one cards block instead of loose fragments;
 *  - numbers with their captions ("74 AI uses tracked") become big numbers;
 *  - what to leave out: footers, page numbers and logos repeated across slides,
 *    full-slide background pictures, and small icons.
 */
import type { Block, CardsBlock } from "@/model/types";
import { newId } from "@/model/ids";

export interface Rect { x: number; y: number; w: number; h: number }
export interface Para { text: string; level: number; bullet: boolean }
export type Item =
  | { kind: "text"; box: Rect; paras: Para[]; size: number; bold: boolean; caps: boolean; ph: string | null; filled: boolean }
  | { kind: "pic"; box: Rect; block: Block; key: string }
  | { kind: "shape"; box: Rect }
  | { kind: "block"; box: Rect; block: Block };
type TextItem = Extract<Item, { kind: "text" }>;

export type SlideKind = "title" | "section" | "quote" | "poll" | "content";
export interface Arranged {
  claim: string;
  claimSource: "title" | "inferred" | "none";
  kind: SlideKind;
  /** The small label above the headline, which often names a group of slides. */
  kicker: string;
  blocks: Block[];
  dropped: { repeated: number; icons: number; backgrounds: number };
}

export const textOf = (t: TextItem) => t.paras.map((p) => p.text).join("\n");
const area = (r: Rect) => r.w * r.h;
/** A picture behind the slide: nearly full-bleed, or large with text set on top of it. */
function isBackground(box: Rect, items: Item[]): boolean {
  if (area(box) > 0.8) return true;
  if (area(box) <= 0.45) return false;
  return items.some((o) => o.kind === "text" && inside(o.box, box));
}
const cx = (r: Rect) => r.x + r.w / 2;
const cy = (r: Rect) => r.y + r.h / 2;
const inside = (inner: Rect, outer: Rect) => cx(inner) >= outer.x && cx(inner) <= outer.x + outer.w && cy(inner) >= outer.y && cy(inner) <= outer.y + outer.h;
const NUMBER = /^([$€£]?\s?\d[\d,.]*\s?(%|\+|[kKmMbB]|points?|pts?)?|\d[\d,.]*\s?(of|\/)\s?\d[\d,.]*)$/;
const SECTION_NO = /^(0?[1-9]|1\d)\.?$/;
const QUOTE_MARK = /^[“”"'‘’«»„❝❞]+$/;
const LONG_QUOTE = /^[“"«„][\s\S]{60,}[”"»]$/;
const sentenceCase = (s: string) => (s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s);
const isLabel = (t: TextItem, biggest: number) => {
  const s = textOf(t);
  return s.length <= 48 && /[A-Za-z]/.test(s) && (t.caps || s === s.toUpperCase()) && t.size < biggest * 0.8;
};
/** Reading order: top to bottom, left to right within a row. */
const reading = <T extends { box: Rect }>(xs: T[]) => [...xs].sort((a, b) => (Math.abs(a.box.y - b.box.y) < 0.03 ? a.box.x - b.box.x : a.box.y - b.box.y));

/** Keys of text and pictures that repeat across a deck (footers, page numbers, logos): drop them. */
export function repeatedAcross(slides: Item[][]): Set<string> {
  const seen = new Map<string, number>();
  for (const items of slides) {
    const keys = new Set<string>();
    for (const it of items) {
      const k = keyOf(it);
      if (k) keys.add(k);
    }
    for (const k of keys) seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  const min = Math.max(3, Math.ceil(slides.length * 0.3));
  return new Set([...seen].filter(([, n]) => n >= min).map(([k]) => k));
}
function keyOf(it: Item): string | null {
  if (it.kind === "pic") return `pic:${it.key}`;
  if (it.kind === "text" && !it.ph) {
    const t = textOf(it).replace(/\s+/g, " ").trim();
    // A choice's letter (A, B, C…) repeats on every page of a quiz, but it's content, not a footer (a 30-song quiz, December 10).
    if (/^[A-L][.)]?$/.test(t)) return null;
    return `text:${t.toLowerCase()}`;
  }
  return null;
}

export function arrange(items: Item[], o: { number: number; count: number; repeated: Set<string>; titles: string[] }): Arranged {
  const dropped = { repeated: 0, icons: 0, backgrounds: 0 };
  // Leave out repeats, page numbers, backgrounds and icons.
  const kept = items.filter((it) => {
    const k = keyOf(it);
    if (k && o.repeated.has(k)) return void dropped.repeated++, false;
    if (it.kind === "text" && it.box.y > 0.85 && /^\d{1,3}$/.test(textOf(it).trim())) return void dropped.repeated++, false;
    // A background fills the slide, or lies under its words; a large screenshot beside or below the headline is content (a tester's appendix screenshots, December 1, 2026).
    if (it.kind === "pic" && isBackground(it.box, items)) return void dropped.backgrounds++, false;
    if (it.kind === "pic" && area(it.box) < 0.012) return void dropped.icons++, false;
    return true;
  });
  let texts = kept.filter((i): i is TextItem => i.kind === "text");
  const biggest = Math.max(0, ...texts.map((t) => t.size));
  // A table drawn with loose text boxes (rows of aligned cells, no boxes around them): read it as a table first,
  // so its header row isn't taken for the headline.
  const shapeBoxes = kept.filter((i) => i.kind === "shape").map((s) => s.box);
  const grid = o.number > 1 ? findGrid(texts.filter((t) => !isLabel(t, biggest)), shapeBoxes) : null;
  if (grid) texts = texts.filter((t) => !grid.items.includes(t));

  // The headline: a title placeholder if there is one; otherwise the largest text in the upper part.
  let claim = o.titles.join(" ").trim();
  let claimSource: Arranged["claimSource"] = claim ? "title" : "none";
  let head: TextItem | undefined;
  if (!claim) {
    const candidates = texts.filter((t) => {
      const s = textOf(t).trim();
      return cy(t.box) < 0.62 && s.length >= 2 && s.length <= 160 && !SECTION_NO.test(s) && !QUOTE_MARK.test(s) && !NUMBER.test(s) && !isLabel(t, biggest);
    });
    // A single word in capitals (a place or brand: "AUCKLAND") yields to a real title on the title slide.
    const shout = (t: TextItem) => o.number === 1 && /^[A-Z0-9 .&-]{2,14}$/.test(textOf(t).trim()) && !/\s/.test(textOf(t).trim());
    head = candidates.sort((a, b) => Number(shout(a)) - Number(shout(b)) || b.size - a.size || a.box.y - b.box.y)[0];
    // A long quotation is the page's content, not its headline.
    if (head && LONG_QUOTE.test(textOf(head).trim())) head = undefined;
    if (head) {
      // A headline box with a subtitle under it: the first line is the headline, the rest stays as text.
      const [first, ...more] = head.paras;
      const split = more.length > 0 && first.text.length <= 120;
      claim = (split ? first.text : textOf(head)).replace(/\s*\n\s*/g, " ").trim();
      if (split) texts = [...texts, { ...head, paras: more, box: { ...head.box, y: head.box.y + head.box.h / 2, h: head.box.h / 2 } }];
      claimSource = "inferred";
      texts = texts.filter((t) => t !== head);
    }
  }
  // A table with only a small label above it: the label is the headline.
  if (!claim && grid) {
    const lab = texts.filter((t) => isLabel(t, biggest) && t.box.y < grid.top).sort((a, b) => b.box.y - a.box.y)[0];
    if (lab) {
      claim = sentenceCase(textOf(lab).trim());
      claimSource = "inferred";
      texts = texts.filter((t) => t !== lab);
    }
  }
  // The small capital label just above the headline ("PRIMARY OBJECTIVE"): the slide's group, not its content.
  let kicker = "";
  const label = head && texts.find((t) => isLabel(t, biggest) && t.box.y < head.box.y && head.box.y - (t.box.y + t.box.h) < 0.08);
  if (label) {
    kicker = sentenceCase(textOf(label).trim());
    texts = texts.filter((t) => t !== label);
  }
  // A quoted passage (in quotation marks, long): a quote page, attributed to the text just below it.
  const passage = texts.find((t) => LONG_QUOTE.test(textOf(t).trim()));
  if (passage && !texts.some((t) => QUOTE_MARK.test(textOf(t).trim()))) {
    const below = reading(texts.filter((t) => t !== passage && t.box.y >= passage.box.y + passage.box.h * 0.5 && t.box.y < passage.box.y + passage.box.h + 0.12));
    const label = texts.find((t) => isLabel(t, biggest) && t.box.y < passage.box.y);
    if (!claim && (label || kicker)) {
      claim = label ? sentenceCase(textOf(label).trim()) : kicker;
      claimSource = "inferred";
    }
    const blocks: Block[] = [{ id: newId("b"), type: "quote", text: textOf(passage).replace(/\s*\n\s*/g, " ").trim(), attribution: below[0] ? textOf(below[0]).trim() : "" }];
    const after = texts.filter((t) => t !== passage && t !== below[0] && t !== label && t.box.y > passage.box.y + passage.box.h);
    for (const t of reading(after)) blocks.push({ id: newId("b"), type: "text", text: textOf(t).trim() });
    return { claim, claimSource, kind: "quote", kicker: "", blocks, dropped };
  }

  const all = texts.map(textOf).map((s) => s.trim());
  const quoteMark = texts.find((t) => QUOTE_MARK.test(textOf(t).trim()));
  const sectionNo = texts.find((t) => SECTION_NO.test(textOf(t).trim()) && t.size >= biggest * 0.6);
  const blocks: Block[] = [];
  const used = new Set<TextItem>();
  const use = (t: TextItem) => (used.add(t), textOf(t).trim());

  // A quote slide: a decorative quote mark, the words, and "— who". "— Live Poll" makes it a poll.
  if (quoteMark) {
    used.add(quoteMark);
    const attribution = texts.find((t) => /^[—–-]\s*\S/.test(textOf(t).trim()));
    const words = head ? claim : "";
    if (attribution && /live poll|poll/i.test(textOf(attribution))) {
      used.add(attribution);
      blocks.push({ id: newId("b"), type: "poll", poll: "text", question: words, options: [] });
      return finish("poll");
    }
    if (words) {
      if (attribution) used.add(attribution);
      blocks.push({ id: newId("b"), type: "quote", text: words, attribution: attribution ? textOf(attribution).replace(/^[—–-]\s*/, "").trim() : "" });
      return finish("quote");
    }
  }
  // A section divider: a large "01" with little else beside the headline.
  const others = texts.filter((t) => t !== sectionNo && !isLabel(t, biggest));
  const isSection = Boolean(o.number > 1 && sectionNo && others.length <= 3 && others.map(textOf).join(" ").length < 400 && !kept.some((i) => i.kind === "block"));
  if (isSection) used.add(sectionNo!);

  // Every block keeps where its source sat, so the page reads top to bottom as the slide did.
  const placed: Array<{ y: number; block: Block }> = [];
  const place = (y: number, block: Block) => placed.push({ y, block });
  const top = (ts: { box: Rect }[]) => Math.min(...ts.map((t) => t.box.y));
  const bounds = (ts: TextItem[]): Rect => {
    const x = Math.min(...ts.map((t) => t.box.x)), y = top(ts);
    return { x, y, w: Math.max(...ts.map((t) => t.box.x + t.box.w)) - x, h: Math.max(...ts.map((t) => t.box.y + t.box.h)) - y };
  };
  const rest = () => reading(texts.filter((t) => !used.has(t)));
  if (grid) {
    const cells = grid.rows.map((r) => r.map((t) => textOf(t).replace(/\s*\n\s*/g, " ").trim()));
    place(grid.top, { id: newId("b"), type: "table", header: cells[0], rows: cells.slice(1) });
  }
  const belowHead = (t: TextItem) => !head || t.box.y > head.box.y + head.box.h + 0.07;

  // Cards: filled boxes holding text (and text boxes that are themselves filled).
  // A band behind the headline (a header bar) is not a card.
  const boxes = kept.filter((i) => i.kind === "shape").map((s) => s.box).filter((b) => area(b) < 0.4 && area(b) > 0.004 && !(head && (inside(head.box, b) || b.y + b.h <= head.box.y + head.box.h + 0.12)));
  const groups = new Map<Rect, TextItem[]>();
  for (const t of texts) {
    if (used.has(t)) continue;
    const box = boxes.filter((b) => inside(t.box, b)).sort((a, b) => area(a) - area(b))[0] ?? (t.filled && area(t.box) < 0.4 ? t.box : undefined);
    if (box) groups.set(box, [...(groups.get(box) ?? []), t]);
  }
  let cardGroups = [...groups];
  if (cardGroups.length >= 2) {
    // A column of text beside the cards (a feature card drawn with only a rule) joins them as one more card.
    const free = rest().filter((t) => belowHead(t) && !cardGroups.some(([, ts]) => ts.includes(t)));
    const cols: TextItem[][] = [];
    for (const t of [...free].sort((x, y) => x.box.x - y.box.x)) {
      const c = cols.find((c) => Math.abs(c[0].box.x - t.box.x) < 0.04);
      if (c) c.push(t);
      else cols.push([t]);
    }
    const lo = Math.min(...cardGroups.map(([b]) => b.y)), hi = Math.max(...cardGroups.map(([b]) => b.y + b.h));
    for (const c of cols) if (c.length >= 3 && top(c) < hi && bounds(c).y + bounds(c).h > lo) cardGroups.push([bounds(c), c]);
    const ordered = reading(cardGroups.map(([box, ts]) => ({ box, ts })));
    const cards = ordered.map(({ ts }) => card(ts, use));
    // Boxes in one row, numbered 1, 2, 3… (or 01, 02, 03…), are steps in order.
    const oneRow = ordered.every((g) => Math.abs(g.box.y - ordered[0].box.y) < 0.05);
    const numbered = cards.length >= 3 && cards.every((c, i) => c.value !== undefined && Number(c.value) === i + 1);
    place(
      top(ordered.map((g) => g)),
      oneRow && numbered
        ? { id: newId("b"), type: "timeline", style: "steps", events: cards.map((c) => ({ when: c.value, heading: c.heading || c.label || "", text: c.text })) }
        : { id: newId("b"), type: "cards", cards },
    );
  } else cardGroups = [];

  // Numbers with what they measure: a big number, or several as cards.
  // Numbers, each read with its label (the small text just above it) and its caption (just below, or beside it).
  const isNumber = (t: TextItem) => NUMBER.test(textOf(t).trim()) && t.size >= 20;
  const overlapX = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w;
  const labelAbove = (n: TextItem) => rest().filter((t) => t !== n && !isNumber(t) && t.size < n.size && overlapX(t.box, n.box) && t.box.y < n.box.y && n.box.y - (t.box.y + t.box.h) < 0.05).sort((a, b) => b.box.y - a.box.y)[0];
  const figures = rest().filter(isNumber);
  const figureSize = Math.min(...figures.map((t) => t.size));
  // A short word set as large as the figures beside them ("MC Emergency" under "Top location") reads as one of them.
  const wordFigures = figures.length ? rest().filter((t) => !isNumber(t) && textOf(t).trim().length <= 30 && t.size >= Math.max(18, figureSize * 0.6) && labelAbove(t)) : [];
  const numbers = reading([...figures, ...wordFigures]);
  if (numbers.length) {
    for (const n of numbers) used.add(n);
    const stats = numbers.map((n) => {
      const label = labelAbove(n);
      if (label) used.add(label);
      const caption =
        rest().filter((t) => t.size < n.size && overlapX(t.box, n.box) && t.box.y >= n.box.y + n.box.h * 0.6 && t.box.y - (n.box.y + n.box.h) < 0.06).sort((a, b) => a.box.y - b.box.y)[0] ??
        rest().find((t) => near_(n.box, t.box));
      if (caption) used.add(caption);
      const one = (t?: TextItem) => (t ? textOf(t).replace(/\s*\n\s*/g, " ").trim() : "");
      return { value: textOf(n).trim(), label: one(label), heading: "", text: one(caption) };
    });
    const y = top(numbers);
    if (stats.length === 1) place(y, { id: newId("b"), type: "stat", value: stats[0].value, label: [stats[0].label, stats[0].text].filter(Boolean).join(": ") });
    else place(y, { id: newId("b"), type: "cards", cards: stats.map((c) => (c.label ? c : { value: c.value, heading: "", text: c.text })) });
  }

  // Headings each followed by a short text (icon lists, steps): cards.
  if (!cardGroups.length) {
    const r = rest();
    const pairs: Array<[TextItem, TextItem]> = [];
    for (const h of r) {
      if (pairs.some(([a, b]) => a === h || b === h)) continue;
      const body = r.find((t) => t !== h && !pairs.some(([a, b]) => a === t || b === t) && t.box.y >= h.box.y + h.box.h * 0.5 && t.box.y - (h.box.y + h.box.h) < 0.06 && Math.abs(t.box.x - h.box.x) < 0.03 && t.size < h.size);
      if (body && textOf(h).length <= 70) pairs.push([h, body]);
    }
    if (pairs.length >= 3) {
      place(top(pairs.map(([h]) => h)), { id: newId("b"), type: "cards", cards: pairs.map(([h, b]) => card([h, b], use)) });
      cardGroups = pairs.map(([h, b]) => [h.box, [h, b]] as [Rect, TextItem[]]);
    }
  }

  // Side-by-side columns of text (two to four, each a few lines): one card per column.
  const lower = rest().filter(belowHead);
  const columns: TextItem[][] = [];
  for (const t of [...lower].sort((a, b) => a.box.x - b.box.x)) {
    const col = columns.find((c) => Math.abs(c[0].box.x - t.box.x) < 0.04);
    if (col) col.push(t);
    else columns.push([t]);
  }
  const real = columns.filter((c) => c.length >= 2);
  const sideBySide = real.length >= 2 && real.length <= 4 && real.every((c) => c[0].box.y < Math.max(...real.map((d) => d[d.length - 1].box.y + d[d.length - 1].box.h)));
  if (!cardGroups.length && sideBySide && real.flat().length >= lower.length - 1) {
    place(Math.min(...real.map(top)), { id: newId("b"), type: "cards", cards: real.map((c) => card(c, use)) });
    cardGroups = real.map((c) => [c[0].box, c] as [Rect, TextItem[]]);
  }

  // Whatever text is left, where it sat: a lead-in under the headline, notes under the content.
  for (const t of rest()) {
    used.add(t);
    const s = textOf(t).trim();
    if (!s) continue;
    if (t.paras.length > 1 && (t.paras.some((p) => p.bullet) || t.ph === "body")) {
      const levels = t.paras.map((p) => p.level);
      place(t.box.y, { id: newId("b"), type: "bullets", items: t.paras.map((p) => p.text), ...(levels.some((l) => l > 0) ? { levels } : {}) });
    } else place(t.box.y, { id: newId("b"), type: "text", text: s });
  }
  for (const it of kept) if (it.kind === "pic" || it.kind === "block") place(it.box.y, it.block);

  // In order down the slide; neighbouring short texts read as one.
  for (const { block } of placed.sort((a, b) => a.y - b.y)) {
    const last = blocks[blocks.length - 1];
    if (block.type === "text" && last?.type === "text" && last.text.length + block.text.length < 400) last.text += `\n${block.text}`;
    else blocks.push(block);
  }

  if (o.number > 1 && asPoll()) return finish("poll");
  const kind: SlideKind = o.number === 1 ? "title" : isSection ? "section" : "content";
  return finish(kind);

  /**
   * A poll page: labelled "Poll" (above the headline or on the page) becomes a
   * live poll asking its headline, so the room answers on their phones (a
   * keynote's three polls, December 2026). The label says which kind (an
   * agenda's polls, December 9):
   *  - choices lettered A, B, C…: one choice; "choose all that apply": several;
   *  - "Poll · Rank" with lettered choices: a ranking;
   *  - "Poll · Rate 1 to 5": a rating on that scale;
   *  - "Poll · Word cloud": a word or two each;
   *  - "Poll · Short text" (or "Brainstorm", "Open question"): a sentence each, approved before it shows;
   *  - "Knowledge check" with lettered choices: a check, its answer taken from the speaker notes ("Answer: B").
   */
  function asPoll(): boolean {
    const isPollLabel = (s: string) => /^(poll|knowledge check|brainstorm)\b/i.test(s.trim());
    const labelBlock = blocks.find((b) => b.type === "text" && isPollLabel(b.text.split("\n")[0]));
    if (!isPollLabel(kicker) && !labelBlock) return false;
    if (!claim) return false;
    const said = [kicker, labelBlock?.type === "text" ? labelBlock.text.split("\n")[0] : ""].join(" ");
    const lettered = blocks.findIndex((b) => b.type === "cards" && b.cards.length >= 2 && b.cards.length <= 12 && b.cards.every((c, n) => (c.label ?? c.value ?? "").trim().toUpperCase() === String.fromCharCode(65 + n)));
    const options = lettered >= 0 ? (blocks[lettered] as CardsBlock).cards.map((c) => [c.heading, c.text].filter(Boolean).join(": ").trim()) : [];
    const base = { id: newId("b"), type: "poll" as const, question: claim };
    let poll: Block | null = null;
    if (/knowledge check/i.test(said) && options.length >= 2) poll = { ...base, poll: "choice", options, check: { correct: -1, explanation: "", cites: [], approved: false } };
    else if (/\brank/i.test(said) && options.length >= 2) poll = { ...base, poll: "ranking", options };
    else if (/\brat(e|ing)\b/i.test(said)) {
      const scale = Number(said.match(/\b(?:1|one)\s*(?:to|-|–)\s*(\d{1,2})\b/i)?.[1] ?? 5);
      poll = { ...base, poll: "rating", options: [], scale: Math.max(2, Math.min(10, scale)) };
    } else if (/word ?cloud/i.test(said)) poll = { ...base, poll: "wordcloud", options: [] };
    else if (/short text|open question|brainstorm|free text/i.test(said)) poll = { ...base, poll: "text", options: [] };
    else if (options.length >= 2) poll = { ...base, poll: "choice", options, ...(/all that apply|select all|more than one|choose (any|several)/i.test(said) ? { multi: true } : {}) };
    if (!poll) return false;
    // The poll takes the lettered choices' place, or comes first; any words on the page stay below it.
    if (lettered >= 0) blocks[lettered] = poll;
    else blocks.unshift(poll);
    if (labelBlock?.type === "text") {
      const rest = labelBlock.text.split("\n").slice(1).join("\n").trim();
      if (rest) labelBlock.text = rest;
      else blocks.splice(blocks.indexOf(labelBlock), 1);
    }
    if (isPollLabel(kicker)) kicker = "";
    return true;
  }

  function finish(k: SlideKind): Arranged {
    return { claim, claimSource, kind: k, kicker, blocks, dropped };
  }
}

function near_(n: Rect, t: Rect) {
  const right = t.x >= n.x + n.w * 0.5 && t.x - (n.x + n.w) < 0.12 && t.y < n.y + n.h + 0.02 && t.y + t.h > n.y - 0.02;
  const below = t.y >= n.y + n.h * 0.6 && t.y - (n.y + n.h) < 0.08 && t.x < n.x + n.w + 0.05 && t.x + t.w > n.x - 0.02;
  return right || below;
}

function card(ts: TextItem[], use: (t: TextItem) => string): CardsBlock["cards"][number] {
  const order = reading(ts);
  const maxSize = Math.max(...order.map((t) => t.size));
  const c: CardsBlock["cards"][number] = { heading: "", text: "" };
  const body: string[] = [];
  for (const t of order) {
    const s = use(t);
    if (!c.value && NUMBER.test(s)) c.value = s;
    else if (!c.label && !c.heading && s.length <= 30 && /[A-Za-z]/.test(s) && (t.caps || s === s.toUpperCase()) && order.length > 1) c.label = s;
    else if (!c.heading && (t.size >= maxSize || t.bold) && s.length <= 90 && t.paras.length === 1) c.heading = s;
    else if (t.paras.length > 1 && t.paras.some((p) => p.bullet)) c.items = [...(c.items ?? []), ...t.paras.map((p) => p.text)];
    else body.push(s.replace(/\s*\n\s*/g, " "));
  }
  if (!c.heading && body.length > 1) c.heading = body.shift()!;
  c.text = body.join(" ");
  if (c.items && c.items.every((x) => /,$/.test(x))) c.items = c.items.map((x) => x.replace(/,$/, ""));
  return c;
}

/**
 * Rows of short text boxes aligned in two to four columns, all one size, with
 * no box drawn around them: a table laid out by hand ("AI helps us answer /
 * Humans must answer", then a row per pair). At least four rows, the first
 * being the header. Null when the slide has no such grid.
 */
export function findGrid(ts: TextItem[], shapes: Rect[]): { items: TextItem[]; rows: TextItem[][]; top: number } | null {
  const cand = ts.filter((t) => t.paras.length === 1 && textOf(t).trim().length > 0 && textOf(t).trim().length <= 80 && !shapes.some((b) => area(b) < 0.4 && inside(t.box, b)));
  const rows: TextItem[][] = [];
  for (const t of [...cand].sort((a, b) => a.box.y - b.box.y)) {
    const r = rows.find((r) => Math.abs(r[0].box.y - t.box.y) < 0.02);
    if (r) r.push(t);
    else rows.push([t]);
  }
  const wide = rows.filter((r) => r.length >= 2 && r.length <= 4).map((r) => [...r].sort((a, b) => a.box.x - b.box.x));
  if (wide.length < 4) return null;
  const first = wide[0];
  const run: TextItem[][] = [first];
  for (const r of wide.slice(1)) {
    const prev = run[run.length - 1];
    const aligned = r.length === first.length && r.every((t, i) => Math.abs(t.box.x - first[i].box.x) < 0.03);
    const sameSize = r.every((t) => Math.abs(t.size - first[0].size) <= first[0].size * 0.15);
    const close = r[0].box.y - (prev[0].box.y + prev[0].box.h) < 0.12;
    if (!(aligned && sameSize && close)) break;
    run.push(r);
  }
  if (run.length < 4) return null;
  return { items: run.flat(), rows: run, top: Math.min(...first.map((t) => t.box.y)) };
}
