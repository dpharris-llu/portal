/**
 * Latest news from trusted feeds (product owner, November 29, 2026): the RSS
 * or Atom feeds of agencies and outlets an administrator chose (FDA, NIH,
 * WHO, KFF Health News, Adventist outlets…), filtered by the topic. Ordinary
 * feeds, built to be read by servers, unlike GDELT's rate-limited search.
 * Every item is news, not peer-reviewed: context and a lead.
 */
import { XMLParser } from "fast-xml-parser";
import type { Candidate } from "./types";
import { outletKind } from "./gdelt";

export type FeedItem = { title: string; link: string; date: string; summary: string; outlet: string };

const text = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : v && typeof v === "object" && "#text" in (v as object) ? String((v as Record<string, unknown>)["#text"]) : "");
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "’").replace(/\s+/g, " ").trim();
const list = <T,>(v: T | T[] | undefined): T[] => (Array.isArray(v) ? v : v === undefined ? [] : [v]);

/** Items from an RSS 2.0, RSS 1.0 (RDF) or Atom feed: title, link, date (ISO), a plain-text summary. */
export function parseFeed(xml: string, fallbackOutlet = ""): FeedItem[] {
  const doc = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" }).parse(xml) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const rss = doc.rss?.channel ?? doc["rdf:RDF"]?.channel;
  const rssItems = list(doc.rss?.channel?.item ?? doc["rdf:RDF"]?.item);
  const atom = list(doc.feed?.entry);
  const raw = rssItems.length
    ? rssItems.map((i) => ({ title: text(i.title), link: text(i.link) || text(i.guid), date: text(i.pubDate) || text(i["dc:date"]), summary: text(i.description) || text(i["content:encoded"]) }))
    : atom.map((e) => {
        const links = list(e.link) as Array<Record<string, string> | string>;
        const alt = links.find((l) => typeof l === "object" && (!l.rel || l.rel === "alternate"));
        return { title: text(e.title), link: typeof alt === "object" ? alt.href : text(links[0]), date: text(e.published) || text(e.updated), summary: text(e.summary) || text(e.content) };
      });
  void rss;
  return raw
    .filter((i) => i.title && i.link)
    .map((i) => {
      const t = Date.parse(i.date);
      let outlet = fallbackOutlet;
      try {
        outlet = new URL(i.link).hostname.replace(/^www\./, "");
      } catch {}
      return { title: plain(i.title), link: i.link.trim(), date: Number.isNaN(t) ? "" : new Date(t).toISOString(), summary: plain(i.summary).slice(0, 600), outlet };
    });
}

const STOP = new Set(["the", "and", "for", "with", "from", "that", "this", "among", "about", "into", "their", "what", "how", "why", "are", "was", "were", "has", "have", "its", "our", "your", "new", "news"]);
/** The topic's meaningful words, lower case, singular-ish. */
export function topicTerms(words: string): string[] {
  return [...new Set(words.toLowerCase().split(/[^\p{L}\p{N}-]+/u).filter((w) => w.length >= 3 && !STOP.has(w)).map((w) => w.replace(/(ies)$/, "y").replace(/(?<!s)s$/, "")))].slice(0, 8);
}

/** How many of the topic's words an item mentions (in its title or summary). */
export function matches(item: Pick<FeedItem, "title" | "summary">, terms: string[]): number {
  const hay = `${item.title} ${item.summary}`.toLowerCase();
  return terms.filter((t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(hay)).length;
}

/**
 * The items about the topic from the last `days` days: those mentioning at
 * least half the topic's words (at least one), ranked by kind of outlet
 * (official first), then by how much they match, then newest first.
 */
export function newsAbout(items: FeedItem[], words: string, o: { days?: number; now?: Date; max?: number } = {}): Candidate[] {
  const terms = topicTerms(words);
  if (!terms.length) return [];
  const since = (o.now ?? new Date()).getTime() - (o.days ?? 30) * 86_400_000;
  const need = Math.max(1, Math.ceil(terms.length / 2));
  const seen = new Set<string>();
  return items
    .filter((i) => !i.date || Date.parse(i.date) >= since)
    .map((i) => ({ i, score: matches(i, terms), kind: outletKind(i.outlet) }))
    .filter((x) => x.score >= need)
    .sort((a, b) => a.kind.rank - b.kind.rank || b.score - a.score || b.i.date.localeCompare(a.i.date))
    .filter((x) => {
      const k = x.i.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (seen.has(k) || seen.has(x.i.link)) return false;
      seen.add(k);
      seen.add(x.i.link);
      return true;
    })
    .slice(0, o.max ?? 12)
    .map(({ i, kind }) => {
      const day = i.date.slice(0, 10);
      return {
        provider: "newsfeeds" as const,
        id: `news:${i.link}`,
        kind: "news" as const,
        title: i.title,
        authors: [],
        venue: i.outlet,
        year: day.slice(0, 4) || undefined,
        abstract: i.summary,
        access: "link only" as const,
        url: i.link,
        badges: ["News, not peer-reviewed", kind.label, ...(day ? [new Date(`${day}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })] : [])],
        published: day || undefined,
      };
    });
}

/**
 * Suggested feeds for an administrator to check and add: not verified here
 * (addresses change), so each is fetched with "Fetch a sample" before saving.
 */
export const SUGGESTED_FEEDS: Array<{ name: string; url: string; note: string }> = [
  { name: "FDA press announcements", url: "https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/press-releases/rss.xml", note: "U.S. Food and Drug Administration" },
  { name: "NIH news releases", url: "https://www.nih.gov/news-releases/feed.xml", note: "National Institutes of Health" },
  { name: "WHO news", url: "https://www.who.int/rss-feeds/news-english.xml", note: "World Health Organization" },
  { name: "KFF Health News", url: "https://kffhealthnews.org/feed/", note: "Health policy journalism" },
  { name: "STAT", url: "https://www.statnews.com/feed/", note: "Health and medicine journalism" },
  { name: "ScienceDaily: health and medicine", url: "https://www.sciencedaily.com/rss/health_medicine.xml", note: "Research press releases" },
  { name: "Adventist Review", url: "https://adventistreview.org/feed/", note: "Adventist news" },
];
