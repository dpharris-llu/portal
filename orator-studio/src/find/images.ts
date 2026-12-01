/**
 * Find an image (product owner, December 1, 2026: "add memes or comics…
 * search for"): comics from xkcd, and openly licensed images from Openverse.
 * Only images you're allowed to use are found, and each carries its credit
 * and licence, which go into the Library with it. Parsing only: the server
 * routes do the fetching.
 */

export type ImageSource = "xkcd" | "openverse";

export interface FoundImage {
  source: ImageSource;
  id: string;
  title: string;
  /** A small version for the results. */
  thumb: string;
  /** The image itself. */
  image: string;
  /** Where it lives on the web (the comic's page, the original upload). */
  page: string;
  creator: string;
  /** "CC BY-NC 2.5", "CC0", "Public domain". */
  license: string;
  licenseUrl: string;
  /** The credit to show under the image, as its licence asks. */
  credit: string;
  /** A starting description for people who can't see it (to be checked). */
  alt: string;
  width?: number;
  height?: number;
}

// ---------- xkcd (Randall Munroe; CC BY-NC 2.5: free for non-commercial use, with credit) ----------

export const XKCD_LICENSE = "CC BY-NC 2.5";
export const XKCD_LICENSE_URL = "https://creativecommons.org/licenses/by-nc/2.5/";

export interface XkcdEntry {
  num: number;
  title: string;
  date: string;
}

/** The archive page's list of comics: number, title, date. */
export function parseXkcdArchive(html: string): XkcdEntry[] {
  const out: XkcdEntry[] = [];
  for (const m of html.matchAll(/<a href="\/(\d+)\/" title="(\d{4}-\d{1,2}-\d{1,2})">([^<]+)<\/a>/g)) out.push({ num: Number(m[1]), date: m[2], title: decode(m[3]).trim() });
  return out;
}

/** Comics whose titles hold every word asked for, newest first; a number asks for that comic. */
export function matchXkcd(entries: XkcdEntry[], q: string, max = 12): XkcdEntry[] {
  const query = q.trim().toLowerCase();
  if (/^#?\d{1,5}$/.test(query)) return entries.filter((e) => e.num === Number(query.replace("#", ""))).slice(0, 1);
  const words = query.split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  return entries.filter((e) => words.every((w) => e.title.toLowerCase().includes(w))).sort((a, b) => b.num - a.num).slice(0, max);
}

/** One comic's details (https://xkcd.com/<n>/info.0.json) as a found image. */
export function xkcdImage(j: { num: number; title?: string; safe_title?: string; img: string; alt?: string; transcript?: string }): FoundImage {
  const title = (j.safe_title || j.title || `xkcd ${j.num}`).trim();
  const page = `https://xkcd.com/${j.num}/`;
  return {
    source: "xkcd",
    id: `xkcd-${j.num}`,
    title,
    thumb: j.img,
    image: j.img,
    page,
    creator: "Randall Munroe",
    license: XKCD_LICENSE,
    licenseUrl: XKCD_LICENSE_URL,
    credit: `“${title}”, xkcd #${j.num}, by Randall Munroe (${page}), ${XKCD_LICENSE}.`,
    alt: `xkcd comic “${title}”.${j.transcript ? "" : " Describe what it shows."}`,
  };
}

// ---------- Openverse (openly licensed images; each with its licence and attribution) ----------

type OpenverseResult = {
  id: string;
  title?: string | null;
  url: string;
  thumbnail?: string | null;
  foreign_landing_url?: string | null;
  creator?: string | null;
  license: string;
  license_version?: string | null;
  license_url?: string | null;
  attribution?: string | null;
  mature?: boolean;
  width?: number | null;
  height?: number | null;
};

const licenseName = (l: string, v?: string | null) => (l === "cc0" ? "CC0" : l === "pdm" ? "Public domain" : `CC ${l.toUpperCase()}${v ? ` ${v}` : ""}`);

/** Openverse's results as found images: never mature ones, and only with an address to fetch. */
export function openverseImages(j: { results?: OpenverseResult[] }): FoundImage[] {
  return (j.results ?? [])
    .filter((r) => !r.mature && /^https:\/\//.test(r.url))
    .map((r) => {
      const title = (r.title || "Untitled").trim();
      const license = licenseName(r.license, r.license_version);
      const page = r.foreign_landing_url || r.url;
      return {
        source: "openverse" as const,
        id: `openverse-${r.id}`,
        title,
        thumb: r.thumbnail || r.url,
        image: r.url,
        page,
        creator: (r.creator || "").trim(),
        license,
        licenseUrl: r.license_url || "",
        credit: (r.attribution || `“${title}”${r.creator ? ` by ${r.creator}` : ""} (${page}), ${license}.`).replace(/\s+/g, " ").trim(),
        alt: `${title}. Describe what it shows.`,
        ...(r.width ? { width: r.width } : {}),
        ...(r.height ? { height: r.height } : {}),
      };
    });
}

function decode(s: string): string {
  return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&#039;/g, "'");
}

// ---------- xkcd by what a comic is about (the explain xkcd wiki's search: transcripts and explanations) ----------

/** Comic numbers from the explain xkcd wiki's search, best first ("978: Citogenesis" → 978). */
export function explainXkcdNumbers(j: { query?: { search?: Array<{ title: string }> } }, max = 12): number[] {
  const out: number[] = [];
  for (const r of j.query?.search ?? []) {
    const m = /^(\d{1,5}):\s/.exec(r.title);
    if (m && !out.includes(Number(m[1]))) out.push(Number(m[1]));
  }
  return out.slice(0, max);
}

// ---------- Comics suggested for a page (Claude proposes; the app checks each against xkcd) ----------

export interface ComicSuggestion {
  num: number;
  title: string;
  why: string;
}

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean);

/** Is the comic at that number the one Claude named? Titles must match (allowing punctuation and case). */
export function sameComic(named: string, actual: string): boolean {
  const a = words(named).join(" ");
  const b = words(actual).join(" ");
  return Boolean(a) && (a === b || (a.length > 4 && (b.includes(a) || a.includes(b))));
}

/** A number for a misremembered comic: the archive entry whose title matches the name. */
export function numberForTitle(entries: XkcdEntry[], named: string): number | null {
  const hit = entries.find((e) => sameComic(named, e.title));
  return hit ? hit.num : null;
}
