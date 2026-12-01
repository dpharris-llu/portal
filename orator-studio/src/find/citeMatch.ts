/**
 * Matching a reference named on a page (in its words or speaker notes) to a
 * record (a tester's suggestion, December 2026: "the notes contain the
 * citations themselves, which is better than a query"). A DOI is exact. A
 * title is matched only when the record's title is nearly the same words, and
 * the year, when given, agrees within one; anything weaker is left unmatched
 * rather than guessed.
 */
import type { Candidate } from "./types";

export interface Cited {
  title?: string;
  doi?: string;
  authors?: string;
  year?: string;
}

const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);

/** How alike two titles are, 0 to 1: shared words over all words (subtitles dropped first if one has none). */
export function titleLikeness(a: string, b: string): number {
  const cut = (s: string, other: string) => (/:/.test(s) && !/:/.test(other) ? s.split(":")[0] : s);
  const A = new Set(words(cut(a, b)));
  const B = new Set(words(cut(b, a)));
  if (!A.size || !B.size) return 0;
  let both = 0;
  for (const w of A) if (B.has(w)) both++;
  return both / (A.size + B.size - both);
}

/** A DOI as written anywhere ("https://doi.org/10…", "doi:10…"), or "". */
export function cleanDoi(s: string | undefined): string {
  const m = (s ?? "").match(/10\.\d{4,9}\/[^\s"<>]+/);
  return m ? m[0].replace(/[.,;)\]]+$/, "").toLowerCase() : "";
}

export const TITLE_MATCH = 0.8;

/** The record that is this reference, or null: the closest title at or above the bar, its year within one of the one given. */
export function bestMatch(cite: Cited, candidates: Candidate[]): Candidate | null {
  if (!cite.title) return null;
  const year = Number(cite.year);
  const scored = candidates
    .filter((c) => !year || !c.year || Math.abs(Number(c.year) - year) <= 1)
    .map((c) => ({ c, s: titleLikeness(cite.title!, c.title) }))
    .filter((x) => x.s >= TITLE_MATCH)
    .sort((a, b) => b.s - a.s);
  return scored[0]?.c ?? null;
}
