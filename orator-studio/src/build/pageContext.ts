/**
 * What Find evidence reads of a page (a tester's suggestion, December 2026:
 * "derive the query from the page body and notes, not the title"): its
 * headline, the words on it and its speaker notes.
 */
import type { Slide } from "@/model/types";
import type { PageContext } from "@/ai/search";
import { wordsOf } from "@/ai/planFromDeck";

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function pageContext(page: Pick<Slide, "claim" | "blocks" | "notes">): PageContext {
  return {
    headline: cut(page.claim.trim(), 400),
    text: cut(page.blocks.map(wordsOf).filter(Boolean).join(" · ").replace(/\s+/g, " ").trim(), 3000),
    notes: cut((page.notes ?? "").trim(), 4000),
  };
}
