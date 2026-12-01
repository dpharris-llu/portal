/**
 * Arranging a page by hand (direct editing, step 2): pure geometry, in
 * slide-relative units (0..1 on each axis), so it is tested without a browser.
 *
 *  - freeze: the page as it looks now, as boxes the author can move;
 *  - snap: while dragging or resizing, edges and centres within a small
 *    distance of the page's edges, margins and centre, or of another box's
 *    edges and centre, jump to them, and the lines they meet are shown;
 *  - clamp: a box stays on the page and keeps a usable size.
 */
import type { Arrangement, Rect, Slide } from "@/model/types";
import type { Theme } from "@/theme/types";
import { layoutSlide } from "./engine";

/** The page as it looks now, as an arrangement to edit. */
export function freeze(slide: Slide, theme: Theme): Arrangement {
  const l = layoutSlide({ ...slide, arranged: undefined }, theme);
  return { title: { ...l.title.rect }, boxes: Object.fromEntries(l.boxes.map((b) => [b.blockId, { ...b.rect }])) };
}

/** Smallest box, as a share of the page. */
export const MIN_W = 0.04;
export const MIN_H = 0.04;
/** How close an edge must come to a line to snap to it. */
export const SNAP = 0.008;

const r4 = (n: number) => Math.round(n * 10000) / 10000;
const tidy = (r: Rect): Rect => ({ x: r4(r.x), y: r4(r.y), w: r4(r.w), h: r4(r.h) });

/** Keep a box on the page, at least the smallest size. */
export function clamp(r: Rect): Rect {
  const w = Math.min(1, Math.max(MIN_W, r.w));
  const h = Math.min(1, Math.max(MIN_H, r.h));
  return tidy({ x: Math.min(1 - w, Math.max(0, r.x)), y: Math.min(1 - h, Math.max(0, r.y)), w, h });
}

/** Lines a box can snap to: the page's edges, margins and centre, and the other boxes' edges and centres. */
export function snapLines(others: Rect[], margin: number): { xs: number[]; ys: number[] } {
  const my = margin * (16 / 9);
  const xs = [0, margin, 0.5, 1 - margin, 1];
  const ys = [0, my, 0.5, 1 - my, 1];
  for (const o of others) {
    xs.push(o.x, o.x + o.w / 2, o.x + o.w);
    ys.push(o.y, o.y + o.h / 2, o.y + o.h);
  }
  return { xs, ys };
}

export interface Guides {
  x: number[];
  y: number[];
}

function nearest(values: number[], lines: number[]): { delta: number; line: number } | null {
  let best: { delta: number; line: number } | null = null;
  for (const v of values)
    for (const l of lines) {
      const d = l - v;
      if (Math.abs(d) <= SNAP && (!best || Math.abs(d) < Math.abs(best.delta))) best = { delta: d, line: l };
    }
  return best;
}

/** A moved box: its left, centre or right (top, middle or bottom) snaps to the nearest line in reach. */
export function snapMove(r: Rect, others: Rect[], margin: number, off = false): { rect: Rect; guides: Guides } {
  const box = clamp(r);
  if (off) return { rect: box, guides: { x: [], y: [] } };
  const { xs, ys } = snapLines(others, margin);
  const sx = nearest([box.x, box.x + box.w / 2, box.x + box.w], xs);
  const sy = nearest([box.y, box.y + box.h / 2, box.y + box.h], ys);
  const out = clamp({ ...box, x: box.x + (sx?.delta ?? 0), y: box.y + (sy?.delta ?? 0) });
  return { rect: out, guides: { x: sx ? [sx.line] : [], y: sy ? [sy.line] : [] } };
}

/** Which edges a resize handle moves: n, s, e, w and the corners. */
export type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
export const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

/** A box resized from one handle by (dx, dy): only that handle's edges move, and they snap. */
export function resize(start: Rect, handle: Handle, dx: number, dy: number, others: Rect[], margin: number, off = false): { rect: Rect; guides: Guides } {
  let { x, y, w, h } = start;
  const right = x + w;
  const bottom = y + h;
  const { xs, ys } = snapLines(others, margin);
  const guides: Guides = { x: [], y: [] };
  const snapTo = (v: number, lines: number[], g: number[]) => {
    if (off) return v;
    const s = nearest([v], lines);
    if (!s) return v;
    g.push(s.line);
    return v + s.delta;
  };
  if (handle.includes("w")) x = Math.min(snapTo(Math.max(0, start.x + dx), xs, guides.x), right - MIN_W);
  if (handle.includes("e")) w = Math.max(MIN_W, Math.min(1, snapTo(right + dx, xs, guides.x)) - x);
  if (handle.includes("w")) w = right - x;
  if (handle.includes("n")) y = Math.min(snapTo(Math.max(0, start.y + dy), ys, guides.y), bottom - MIN_H);
  if (handle.includes("s")) h = Math.max(MIN_H, Math.min(1, snapTo(bottom + dy, ys, guides.y)) - y);
  if (handle.includes("n")) h = bottom - y;
  return { rect: clamp({ x, y, w, h }), guides };
}
