/**
 * Rule-based layout (spec 5, "Layout"). Picks an arrangement from the slide's
 * blocks and the theme; never stores positions. All rects are slide-relative (0..1).
 * Pure and synchronous so it can run on every keystroke and be reused by export.
 */
import type { Block, Rect, Slide } from "@/model/types";
import type { Theme } from "@/theme/types";

export const SLIDE_W = 1600;
export const SLIDE_H = 900;

export type LayoutName = "statement" | "quote" | "visual" | "split" | "stack" | "grid";
export const LAYOUT_NAMES: LayoutName[] = ["statement", "quote", "visual", "split", "stack", "grid"];

export interface LayoutBox {
  blockId: string;
  rect: Rect;
  /** Multiplier on the theme's body size, after shrink-to-fit. */
  fontScale: number;
}

export interface SlideLayout {
  name: LayoutName;
  title: { rect: Rect; fontPx: number };
  boxes: LayoutBox[];
  freeform?: Rect;
  /** Content that could not fit even at the minimum font scale. */
  warnings: string[];
}

const MIN_SCALE = 0.6;
const VISUAL: Block["type"][] = ["image", "chart", "table", "poll", "stat", "link", "video", "cards", "timeline"];

export function isVisual(b: Block): boolean {
  return VISUAL.includes(b.type);
}

/** Approximate characters of text a block needs to show. */
export function textLength(b: Block): { chars: number; lines: number } {
  switch (b.type) {
    case "text":
      return { chars: b.text.length, lines: 1 };
    case "bullets":
      return { chars: b.items.join(" ").length, lines: b.items.length };
    case "quote":
      return { chars: b.text.length + (b.attribution?.length ?? 0), lines: 2 };
    default:
      return { chars: 0, lines: 0 };
  }
}

/** Largest font scale (<= 1) at which the content fits the rect, by a simple line-wrap estimate. */
/** Cards are laid out like their renderer: four in two columns, otherwise up to three across. */
export const cardColumns = (n: number) => (n === 4 ? 2 : Math.min(3, Math.max(1, n)));

export function fitScale(b: Block, rect: Rect, bodyPx: number): { scale: number; fits: boolean } {
  if (b.type === "timeline") {
    // Each event gets an equal share of the width; its words wrap in that share.
    const n = Math.max(1, b.events.length);
    const slots = b.style === "timeline" && n > 6 ? Math.ceil(n / 2) : n;
    const slotW = (rect.w * SLIDE_W) / slots;
    for (let scale = 1; scale >= 0.45 - 1e-9; scale -= 0.05) {
      const px = bodyPx * scale;
      const lpx = px * 0.72;
      const perLine = Math.max(1, Math.floor((slotW * 0.92) / (lpx * 0.52)));
      const lines = Math.max(...b.events.map((e) => Math.ceil((e.heading?.length ?? 0) / (perLine / 1.15)) * 1.15 + Math.ceil((e.text?.length ?? 0) / perLine)));
      const need = b.style === "steps" ? px * 2.2 + lines * lpx * 1.3 + px * 0.6 : 2 * (lines * lpx * 1.25 + px * 1.3);
      if (need <= rect.h * SLIDE_H) return { scale: Math.round(scale * 100) / 100, fits: true };
    }
    return { scale: 0.45, fits: false };
  }
  if (b.type === "stat") {
    // The number is 5.2 times the body size, its label 1.25 times, over one or two lines.
    const lines = b.label ? Math.min(3, Math.ceil(b.label.length / Math.max(1, Math.floor((rect.w * SLIDE_W) / (bodyPx * 1.25 * 0.52))))) : 0;
    const scale = (rect.h * SLIDE_H) / (bodyPx * (5.2 + lines * 1.25 * 1.3 + 0.6));
    return { scale: Math.max(0.3, Math.min(1, Math.floor(scale * 100) / 100)), fits: scale >= 0.3 };
  }
  if (b.type === "cards") {
    const cols = cardColumns(b.cards.length);
    const rows = Math.ceil(b.cards.length / cols);
    const cellW = (rect.w * SLIDE_W) / cols;
    const cellH = (rect.h * SLIDE_H) / rows;
    for (let scale = 1; scale >= 0.45 - 1e-9; scale -= 0.05) {
      const px = bodyPx * 0.8 * scale;
      const perLine = Math.max(1, Math.floor((cellW - px * 2) / (px * 0.52)));
      const need = Math.max(
        ...b.cards.map((c) => {
          const lines = (c.label ? 1 : 0) + (c.value ? 2.2 : 0) + Math.ceil((c.heading.length || 0) / (perLine / 1.15)) * 1.15 + Math.ceil(c.text.length / perLine) + (c.items ?? []).reduce((n, x) => n + Math.ceil((x.length + 2) / perLine), 0);
          return lines * px * 1.3 + px * 1.6;
        }),
      );
      if (need <= cellH) return { scale: Math.round(scale * 100) / 100, fits: true };
    }
    return { scale: 0.45, fits: false };
  }
  if (b.type === "table") {
    // Each row is about 2.5 lines of table text (0.8em) with its padding, line height and rule (measured on a
    // tester's deck: 1.95 was too few, and tables were clipped); the caption adds one more. A long table may
    // go smaller than other text (0.4), as tables do on designed slides, rather than be cut off.
    const rows = b.rows.length + 1 + (b.caption ? 1 : 0);
    const heightPx = rect.h * SLIDE_H;
    const scale = heightPx / (rows * bodyPx * 0.8 * 2.5);
    if (scale >= 1) return { scale: 1, fits: true };
    return scale >= 0.4 ? { scale: Math.floor(scale * 100) / 100, fits: true } : { scale: 0.4, fits: false };
  }
  if (isVisual(b)) return { scale: 1, fits: true };
  const { chars, lines: minLines } = textLength(b);
  const widthPx = rect.w * SLIDE_W;
  const heightPx = rect.h * SLIDE_H;
  for (let scale = 1; scale >= MIN_SCALE - 1e-9; scale -= 0.05) {
    const px = bodyPx * scale * (b.type === "quote" ? 1.3 : 1);
    const perLine = Math.max(1, Math.floor(widthPx / (px * 0.52)));
    const lines = Math.max(minLines, Math.ceil(chars / perLine) + (b.type === "bullets" ? minLines * 0.3 : 0));
    if (lines * px * 1.35 <= heightPx) return { scale: Math.round(scale * 100) / 100, fits: true };
  }
  return { scale: MIN_SCALE, fits: false };
}

/** Choose a layout from the blocks alone (overridable per slide). */
export function chooseLayout(blocks: Block[]): LayoutName {
  if (blocks.length === 0) return "statement";
  const visuals = blocks.filter(isVisual);
  const texts = blocks.filter((b) => !isVisual(b));
  if (blocks.length === 1 && blocks[0].type === "quote") return "quote";
  // Cards run the full width, under any lead-in text.
  if (blocks.some((b) => b.type === "cards" || b.type === "timeline")) return "stack";
  if (visuals.length === 1 && texts.length === 0) return "visual";
  if (visuals.length === 1 && texts.length <= 2) return "split";
  if (visuals.length === 0 && texts.length <= 3) return "stack";
  return "grid";
}

/** The part of the body area left over once a freeform region is placed: the largest strip beside it. */
export function areaAround(body: Rect, ff: Rect): Rect {
  const strips: Rect[] = [
    { x: body.x, y: body.y, w: Math.max(0, ff.x - body.x), h: body.h },
    { x: ff.x + ff.w, y: body.y, w: Math.max(0, body.x + body.w - (ff.x + ff.w)), h: body.h },
    { x: body.x, y: body.y, w: body.w, h: Math.max(0, ff.y - body.y) },
    { x: body.x, y: ff.y + ff.h, w: body.w, h: Math.max(0, body.y + body.h - (ff.y + ff.h)) },
  ];
  return strips.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a));
}

function splitVertical(area: Rect, weights: number[], gap: number): Rect[] {
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const usable = area.h - gap * (weights.length - 1);
  let y = area.y;
  return weights.map((w) => {
    const h = (usable * w) / total;
    const r = { x: area.x, y, w: area.w, h };
    y += h + gap;
    return r;
  });
}

function weightOf(b: Block): number {
  if (b.type === "cards") return 4 + Math.ceil(b.cards.length / cardColumns(b.cards.length));
  if (b.type === "timeline") return 5;
  // A table needs room by its rows: eleven rows can't share the space of three.
  if (b.type === "table") return Math.max(2, (b.rows.length + 1 + (b.caption ? 1 : 0)) * 0.75);
  if (isVisual(b)) return 3;
  const { chars, lines } = textLength(b);
  return Math.max(1, Math.min(4, chars / 120 + lines * 0.4));
}

export function layoutSlide(slide: Slide, theme: Theme): SlideLayout {
  const auto = automaticLayout(slide, theme);
  return slide.arranged ? arrangedLayout(slide, theme, auto) : auto;
}

/**
 * A page arranged by hand: the author's boxes, with text fitted to each as the
 * automatic layout fits it; blocks added since keep their automatic place.
 */
function arrangedLayout(slide: Slide, theme: Theme, auto: SlideLayout): SlideLayout {
  const a = slide.arranged!;
  const warnings: string[] = [];
  const boxes = slide.blocks.map((b, i) => {
    const rect = a.boxes[b.id] ?? auto.boxes[i].rect;
    const fit = fitScale(b, rect, theme.sizes.body);
    if (!fit.fits) warnings.push(`Block ${i + 1} (${b.type}) may overflow its box; make the box larger or the words fewer.`);
    return { blockId: b.id, rect, fontScale: fit.scale };
  });
  return { ...auto, title: { rect: a.title, fontPx: titleFontFor(slide.claim, a.title, auto.title.fontPx) }, boxes, warnings };
}

/** The headline's size in a box the author drew: as large as the automatic size, smaller if it wouldn't fit. */
export function titleFontFor(claim: string, rect: Rect, basePx: number): number {
  const chars = Math.max(1, claim.length);
  for (let px = basePx; px >= basePx * 0.4; px -= 1) {
    const perLine = Math.max(1, Math.floor((rect.w * SLIDE_W) / (px * 0.5)));
    const lines = Math.ceil(chars / perLine);
    if (lines * px * 1.15 <= rect.h * SLIDE_H) return Math.round(px);
  }
  return Math.round(basePx * 0.4);
}

function automaticLayout(slide: Slide, theme: Theme): SlideLayout {
  const m = theme.spacing.margin;
  const gapX = theme.spacing.gap;
  const gapY = gapX * (SLIDE_W / SLIDE_H);
  const mY = m * (SLIDE_W / SLIDE_H);

  const override = LAYOUT_NAMES.find((n) => n === slide.layoutOverride);
  const name = override ?? chooseLayout(slide.blocks);

  // Title, section and closing pages: a large headline on the left, anything else beneath it.
  const pt = slide.pageType ?? "";
  if (["title", "section", "qa", "acknowledgments"].includes(pt) && !override) {
    const big = theme.sizes.title * (pt === "title" ? 1.35 : 1.25);
    const tRect: Rect = pt === "title" ? { x: m, y: 0.2, w: 1 - 2 * m, h: 0.36 } : { x: m, y: 0.38, w: 1 - 2 * m, h: 0.26 };
    const below: Rect = { x: m, y: tRect.y + tRect.h + gapY, w: (1 - 2 * m) * 0.8, h: Math.max(0.05, 1 - (tRect.y + tRect.h + gapY) - mY * 1.4) };
    const rs = splitVertical(below, slide.blocks.map(weightOf), gapY);
    const warnings: string[] = [];
    const boxes = slide.blocks.map((b, i) => {
      const fit = fitScale(b, rs[i], theme.sizes.body * 0.8);
      return { blockId: b.id, rect: rs[i], fontScale: fit.scale * 0.8 };
    });
    const fit = Math.min(1, (tRect.w * SLIDE_W) / (Math.max(1, slide.claim.length) * big * 0.5) * 2);
    return { name: "statement", title: { rect: tRect, fontPx: Math.round(big * Math.max(0.6, fit)) }, boxes, freeform: slide.freeform?.rect, warnings };
  }

  const titleFont = name === "statement" ? theme.sizes.title * 1.3 : theme.sizes.title;
  const titleH = name === "statement" ? 0.5 : 0.2;
  const titleRect: Rect =
    name === "statement"
      ? { x: m, y: 0.25, w: 1 - 2 * m, h: titleH }
      : { x: m, y: mY, w: 1 - 2 * m, h: titleH };

  let body: Rect = { x: m, y: mY + titleH + gapY * 0.5, w: 1 - 2 * m, h: 1 - (mY + titleH + gapY * 0.5) - mY };
  if (slide.freeform) body = areaAround(body, slide.freeform.rect);

  const blocks = slide.blocks;
  let rects: Rect[] = [];
  switch (name) {
    case "statement":
      rects = splitVertical({ ...body, y: 0.78, h: Math.max(0.05, 1 - 0.78 - mY) }, blocks.map(() => 1), gapY);
      break;
    case "quote":
    case "visual":
    case "stack": {
      // With cards: one picture, chart or number goes in a column on the right; the rest runs down the left.
      // With cards: up to two pictures, charts or numbers go in a column on the right; the rest runs down the left.
      // A table never goes in the side column: a third of the width turns its cells into one word a line (a tester's deck, December 1, 2026).
      const side = blocks.some((b) => b.type === "cards" || b.type === "timeline") ? blocks.filter((b) => isVisual(b) && b.type !== "cards" && b.type !== "timeline" && b.type !== "table") : [];
      if (side.length >= 1 && side.length <= 2) {
        const sideW = body.w * (side.some((b) => b.type === "chart") ? 0.42 : 0.32);
        const main = blocks.filter((b) => !side.includes(b));
        const mainRects = splitVertical({ ...body, w: body.w - sideW - gapX }, main.map(weightOf), gapY);
        const sideRects = splitVertical({ x: body.x + body.w - sideW, y: body.y, w: sideW, h: body.h }, side.map(weightOf), gapY);
        rects = blocks.map((b) => (side.includes(b) ? sideRects[side.indexOf(b)] : mainRects[main.indexOf(b)]));
      } else rects = splitVertical(body, blocks.map(weightOf), gapY);
      break;
    }
    case "split": {
      const visualFirst = isVisual(blocks[0]);
      const textW = body.w * 0.42;
      const visW = body.w - textW - gapX;
      const textArea: Rect = { x: visualFirst ? body.x + visW + gapX : body.x, y: body.y, w: textW, h: body.h };
      const visArea: Rect = { x: visualFirst ? body.x : body.x + textW + gapX, y: body.y, w: visW, h: body.h };
      const texts = blocks.filter((b) => !isVisual(b));
      const textRects = splitVertical(textArea, texts.map(weightOf), gapY);
      let t = 0;
      rects = blocks.map((b) => (isVisual(b) ? visArea : textRects[t++]));
      break;
    }
    case "grid": {
      const cols = 2;
      const rows = Math.ceil(blocks.length / cols);
      const cellW = (body.w - gapX * (cols - 1)) / cols;
      const cellH = (body.h - gapY * (rows - 1)) / rows;
      rects = blocks.map((_, i) => ({
        x: body.x + (i % cols) * (cellW + gapX),
        y: body.y + Math.floor(i / cols) * (cellH + gapY),
        w: cellW,
        h: cellH,
      }));
      break;
    }
  }

  const warnings: string[] = [];
  const boxes = blocks.map((b, i) => {
    const fit = fitScale(b, rects[i], theme.sizes.body);
    if (!fit.fits) warnings.push(`Block ${i + 1} (${b.type}) may overflow; consider splitting the slide.`);
    return { blockId: b.id, rect: rects[i], fontScale: fit.scale };
  });

  const titleFit = Math.min(1, (titleRect.w * SLIDE_W) / (Math.max(1, slide.claim.length) * titleFont * 0.5) * (name === "statement" ? 3 : 2));
  return {
    name,
    title: { rect: titleRect, fontPx: Math.round(titleFont * Math.max(0.6, titleFit)) },
    boxes,
    freeform: slide.freeform?.rect,
    warnings,
  };
}
