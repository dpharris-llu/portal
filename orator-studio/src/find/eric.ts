/**
 * ERIC (https://eric.ed.gov): the Education Resources Information Center of
 * the U.S. Department of Education's Institute of Education Sciences. Journal
 * articles, reports, conference papers and professional literature in all of
 * education, with free full text (a PDF) for many reports and some articles.
 *
 * ERIC marks each record peer-reviewed or not. Records that aren't (association
 * magazines such as EDUCAUSE Review, reports, opinion pieces) are kept as
 * professional literature, labeled not peer-reviewed, so a slide never
 * presents them as a research finding.
 */
import type { Candidate } from "./types";

export const ERIC_BASE = "https://api.ies.ed.gov/eric/";
export const ERIC_FILES = "https://files.eric.ed.gov/fulltext";
const FIELDS = "id,title,author,description,publicationdateyear,source,sourceid,e_fulltextauth,peerreviewed,publicationtype,url";

/** An ERIC record id: EJ (journal article) or ED (other documents) and digits. */
export const isEricId = (id: string) => /^E[DJ]\d{5,8}$/.test(id);
export const ericPdfUrl = (base: string, id: string) => `${base}/${id}.pdf`;

/**
 * Plain words, all required (`all`), or any of them, ranked by ERIC's
 * relevance; optionally from a year, peer-reviewed only, or with full text.
 */
export function ericSearchUrl(base: string, words: string, o: { all?: boolean; fromYear?: number; peerReviewedOnly?: boolean; fullTextOnly?: boolean; pageSize?: number } = {}): string {
  const terms = words.replace(/[():"[\]{}^~*?\\/!]/g, " ").split(/\s+/).filter((w) => w && !/^(and|or|not)$/i.test(w));
  const parts = [o.all ? terms.join(" AND ") : terms.join(" ")];
  if (o.fromYear) parts.push(`publicationdateyear:[${o.fromYear} TO 3000]`);
  if (o.peerReviewedOnly) parts.push("peerreviewed:T");
  if (o.fullTextOnly) parts.push("e_fulltextauth:1");
  const search = parts.length > 1 ? parts.map((p, i) => (i === 0 && !o.all ? `(${p})` : p)).join(" AND ") : parts[0];
  const p = new URLSearchParams({ search, format: "json", rows: String(o.pageSize ?? 8), fields: FIELDS });
  return `${base}?${p.toString()}`;
}

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e] ?? m));

type Doc = {
  id?: string;
  title?: string;
  author?: string[];
  description?: string;
  publicationdateyear?: number;
  source?: string;
  sourceid?: string;
  e_fulltextauth?: number;
  peerreviewed?: string;
  publicationtype?: string[];
  url?: string;
};

export function parseEric(json: unknown): Candidate[] {
  const docs = ((json as { response?: { docs?: Doc[] } })?.response?.docs ?? []) as Doc[];
  return docs.flatMap((d): Candidate[] => {
    const id = d.id ?? "";
    const title = decode(d.title ?? "").trim();
    if (!isEricId(id) || !title) return [];
    const peer = d.peerreviewed === "T";
    const types = d.publicationtype ?? [];
    const doi = /doi\.org\/(10\.\S+)$/i.exec(d.url ?? "")?.[1];
    const abstract = decode(d.description ?? "").trim();
    const fullText = d.e_fulltextauth === 1;
    const journal = types.includes("Journal Articles");
    return [
      {
        provider: "eric",
        id: `eric:${id}`,
        kind: peer && journal ? "paper" : "report",
        title,
        authors: (d.author ?? []).map(decode),
        ...(d.source ? { venue: decode(d.source) } : {}),
        ...(d.publicationdateyear ? { year: String(d.publicationdateyear) } : {}),
        ...(doi ? { doi } : {}),
        abstract,
        access: fullText ? "full text" : abstract ? "abstract" : "link only",
        url: `https://eric.ed.gov/?id=${id}`,
        badges: [
          peer ? "Peer-reviewed" : "Not peer-reviewed: professional literature",
          ...types.filter((t) => t !== "Journal Articles" && t !== "Reports - Research").slice(0, 2),
          ...(fullText ? ["Free full text"] : []),
        ],
      },
    ];
  });
}
