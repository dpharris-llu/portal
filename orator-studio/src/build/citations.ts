/**
 * References from the links (product owner, November 30, 2026: "References
 * aren't generated from the links… do it"). One numbering for a whole talk,
 * worked out from the facts linked to each page's outline item: sources are
 * numbered in the order they first appear, page by page through the talk
 * (backup pages after), and within a page in the order its evidence is shown
 * (supporting facts first). The bibliography, the room's "Sources on this
 * page" and the starter's in-text numbers all come from this, so they agree.
 */
import type { Deck } from "@/model/types";
import type { Fact, LinkRole, Source } from "@/knowledge/types";
import { evidenceFor, type OutlineEvidence } from "./fromEvidence";

export interface NumberedSource {
  n: number;
  source: Source;
}

export interface PageSourceFact {
  text: string;
  quote: string | null;
  page: number | null;
  checked: boolean;
  role: LinkRole;
}

/** A source as one page uses it: its number, and the facts from it that the page rests on. */
export interface PageSource {
  n: number;
  sourceId: string;
  facts: PageSourceFact[];
}

export interface Numbering {
  /** The bibliography, in number order. */
  refs: NumberedSource[];
  /** Each page's sources, in the order the page uses them. */
  byPage: Record<string, PageSource[]>;
}

const factOf = (f: Fact, role: LinkRole): PageSourceFact => ({ text: f.text, quote: f.quote, page: f.page, checked: f.checked, role });

export function numberSources(deck: Deck, ev: OutlineEvidence): Numbering {
  const numbers = new Map<string, number>();
  const refs: NumberedSource[] = [];
  const byPage: Record<string, PageSource[]> = {};
  for (const id of [...deck.narrative, ...deck.backup]) {
    const slide = deck.slides[id];
    if (!slide?.itemId) continue;
    const here = new Map<string, PageSource>();
    // Ties in when facts were linked are broken by fact id, so the numbering is the same every time it's worked out.
    const items = evidenceFor(slide.itemId, ev).sort((a, b) => {
      const order = { supports: 0, qualifies: 1, contradicts: 2 } as const;
      return order[a.link.role] - order[b.link.role] || a.link.created_at.localeCompare(b.link.created_at) || a.fact.id.localeCompare(b.fact.id);
    });
    for (const e of items) {
      if (!e.source || e.source.status !== "active") continue;
      let n = numbers.get(e.source.id);
      if (n === undefined) {
        n = refs.length + 1;
        numbers.set(e.source.id, n);
        refs.push({ n, source: e.source });
      }
      const ps = here.get(e.source.id) ?? { n, sourceId: e.source.id, facts: [] };
      ps.facts.push(factOf(e.fact, e.link.role));
      here.set(e.source.id, ps);
    }
    if (here.size) byPage[id] = [...here.values()];
  }
  return { refs, byPage };
}

/** "3. Topaz M, et al. …": one line of the bibliography. */
export const referenceLine = (r: NumberedSource) => `${r.n}. ${(r.source.citation || r.source.title).trim()}`;

/** A page's citation numbers as written in its text: "[1, 4]". */
export const citeMark = (ns: number[]) => `[${[...new Set(ns)].sort((a, b) => a - b).join(", ")}]`;

/**
 * Share the bibliography among a talk's References pages, in order: evenly, so
 * none is crowded and none nearly empty (21 references on 5 pages: 5, 4, 4, 4, 4).
 */
export function splitReferences(lines: string[], pages: number): string[][] {
  const count = Math.max(1, pages);
  const base = Math.floor(lines.length / count);
  const extra = lines.length % count;
  const out: string[][] = [];
  let at = 0;
  for (let i = 0; i < count; i++) {
    const take = base + (i < extra ? 1 : 0);
    out.push(lines.slice(at, at + take));
    at += take;
  }
  return out;
}

/** How a source can be opened: its web address, or its DOI or PubMed record. */
export function sourceLink(s: Pick<Source, "url" | "ids">): string | null {
  // Only a web address is ever offered as a link.
  if (s.url && /^https?:\/\//i.test(s.url)) return s.url;
  if (s.ids?.doi) return `https://doi.org/${s.ids.doi}`;
  if (s.ids?.pmid) return `https://pubmed.ncbi.nlm.nih.gov/${s.ids.pmid}/`;
  return null;
}
