/**
 * The outline's arithmetic (F-151), kept pure so it is tested: its order,
 * moving items within and across sections, and its time against the budget.
 * A section page counts as a page, at half the pace (a divider is brief).
 */
import type { OutlineItem, OutlineSection, Presentation } from "@/knowledge/types";
import { paceOf } from "./presentationTypes";

export type Outline = { sections: OutlineSection[]; items: OutlineItem[] };

export const ordered = (o: Outline): Array<{ section: OutlineSection; items: OutlineItem[] }> =>
  [...o.sections].sort((a, b) => a.position - b.position).map((section) => ({ section, items: o.items.filter((i) => i.section_id === section.id).sort((a, b) => a.position - b.position) }));

/** An item's minutes: its own, or one page at the pace. */
export const itemMinutes = (i: Pick<OutlineItem, "minutes">, pace: number) => (Number(i.minutes) > 0 ? Number(i.minutes) : pace);

export type Totals = { minutes: number; pages: number; budget: number | null; over: number; sections: Record<string, number> };

export function totals(o: Outline, p: Pick<Presentation, "minutes" | "kind" | "pace">): Totals {
  const pace = paceOf(p);
  const sections: Record<string, number> = {};
  let minutes = 0;
  let pages = 0;
  for (const { section, items } of ordered(o)) {
    let m = section.section_page ? pace / 2 : 0;
    m += items.reduce((n, i) => n + itemMinutes(i, pace), 0);
    sections[section.id] = m;
    minutes += m;
    pages += items.length + (section.section_page ? 1 : 0);
  }
  const budget = p.minutes ?? null;
  return { minutes, pages, budget, over: budget ? Math.max(0, minutes - budget) : 0, sections };
}

/** "17½ of 20 minutes", rounded to the half minute. */
export const halfMinutes = (n: number) => {
  const r = Math.round(n * 2) / 2;
  return Number.isInteger(r) ? String(r) : `${Math.floor(r) || ""}½`;
};

export type Placement = { id: string; section_id: string; position: number };

/**
 * Where every item of the affected sections goes when one item moves up or
 * down: within its section, or past the edge into the neighbouring section
 * (to its end going up, to its start going down). Empty when it can't move.
 */
export function moveItem(o: Outline, itemId: string, dir: -1 | 1): Placement[] {
  const secs = ordered(o);
  const si = secs.findIndex((s) => s.items.some((i) => i.id === itemId));
  if (si < 0) return [];
  const list = secs[si].items;
  const ii = list.findIndex((i) => i.id === itemId);
  const lists = secs.map((s) => s.items.map((i) => i.id));
  const target = ii + dir;
  if (target >= 0 && target < list.length) {
    [lists[si][ii], lists[si][target]] = [lists[si][target], lists[si][ii]];
    return place(secs, lists, [si]);
  }
  const ns = si + dir;
  if (ns < 0 || ns >= secs.length) return [];
  lists[si].splice(ii, 1);
  if (dir < 0) lists[ns].push(itemId);
  else lists[ns].unshift(itemId);
  return place(secs, lists, [si, ns]);
}

function place(secs: ReturnType<typeof ordered>, lists: string[][], touched: number[]): Placement[] {
  return touched.flatMap((s) => lists[s].map((id, position) => ({ id, section_id: secs[s].section.id, position })));
}

/** Section order after moving one up or down: ids with their new positions. Empty when it can't move. */
export function moveSection(o: Outline, sectionId: string, dir: -1 | 1): Array<{ id: string; position: number }> {
  const ids = [...o.sections].sort((a, b) => a.position - b.position).map((s) => s.id);
  const i = ids.indexOf(sectionId);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return [];
  [ids[i], ids[j]] = [ids[j], ids[i]];
  return ids.map((id, position) => ({ id, position }));
}

/** An assertion item the author hasn't written yet. */
export const needsWriting = (i: Pick<OutlineItem, "page_type" | "label">) => i.page_type === "assertion" && !i.label.trim();
