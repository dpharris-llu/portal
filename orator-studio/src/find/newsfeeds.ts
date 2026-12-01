/**
 * Latest news from trusted feeds: a fixed list of official newsrooms and
 * health journalism, read as RSS or Atom and filtered by the topic's words.
 * Unlike a news index (GDELT), nothing is searched remotely: each feed is
 * fetched whole (cached for 15 minutes), so there is no rate limit to hit and
 * no query to refuse. Items from the last 30 days that mention the topic are
 * kept, official sources first, newest first within each kind; every item is
 * labeled news, not peer-reviewed, and offers "Find the original study".
 */
import { XMLParser } from "fast-xml-parser";
import type { Candidate } from "./types";

export type FeedKind = "Official" | "Health and science news" | "Adventist";
export interface Feed {
  id: string;
  /** Shown as the outlet ("venue") of each item. */
  name: string;
  url: string;
  kind: FeedKind;
}

/**
 * The feeds. Adding one: confirm the URL returns RSS or Atom from a server
 * (not only from a browser), then add it here. Left out for now:
 * EurekAlert! (no current feed URL could be confirmed) and Adventist News
 * Network (adventist.news answers servers with a bot challenge, HTTP 429).
 */
export const FEEDS: Feed[] = [
  { id: "cdc", name: "CDC Newsroom", url: "https://tools.cdc.gov/api/v2/resources/media/132608.rss", kind: "Official" },
  { id: "fda", name: "FDA press announcements", url: "https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/press-releases/rss.xml", kind: "Official" },
  { id: "nih", name: "NIH news releases", url: "https://www.nih.gov/news-releases/feed.xml", kind: "Official" },
  { id: "who", name: "WHO news", url: "https://www.who.int/rss-feeds/news-english.xml", kind: "Official" },
  { id: "kff", name: "KFF Health News", url: "https://kffhealthnews.org/feed/", kind: "Health and science news" },
];

const KIND_RANK: Record<FeedKind, number> = { Official: 0, "Health and science news": 1, Adventist: 2 };

/** Words too short or too common to tell one story from another. */
const STOP = new Set(
  ("the and for with from that this these those among about into onto their there they them what when where which while who whom whose how why are was were has have had its our your you not but can may might will would should could does did done than then also more most less such very over under after before between during through within without "
    + "people person patients patient adults adult study studies new news report reports effect effects impact use using used based care health type").split(" "),
);

/** The topic's meaningful words, lowercased, without duplicates: "Walking for people with type 2 diabetes" → ["walking", "diabetes"]. */
export function topicWords(words: string): string[] {
  const out = words
    .toLowerCase()
    .split(/[^\p{L}\p{N}-]+/u)
    .map((w) => w.replace(/^-+|-+$/g, ""))
    .filter((w) => w.length >= 4 && !STOP.has(w) && !/^\d+$/.test(w));
  return [...new Set(out)];
}

/** A word matches its plural and simple endings: "nurse" finds "nurses", "vaccines" finds "vaccine". */
function wordPattern(w: string): RegExp {
  const stem = w.length > 4 && w.endsWith("es") && !w.endsWith("ses") ? w.slice(0, -1) : w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
  const esc = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${esc}(s|es|ed|ing)?(?![\\p{L}\\p{N}])`, "iu");
}

/** How many of the words a text mentions. */
export function matchCount(text: string, words: string[]): number {
  return words.filter((w) => wordPattern(w).test(text)).length;
}

export interface FeedItem {
  feed: Feed;
  title: string;
  url: string;
  description: string;
  /** YYYY-MM-DD, or "" when the feed gives no usable date. */
  date: string;
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", parseTagValue: false, processEntities: true, htmlEntities: true, cdataPropName: false });

const asArray = <T,>(x: T | T[] | undefined): T[] => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);
/** Text of a node that may be a string, a CDATA/attributed object ({"#text": ...}), or missing. */
function text(x: unknown): string {
  if (x === undefined || x === null) return "";
  if (typeof x === "string" || typeof x === "number") return String(x);
  if (Array.isArray(x)) return text(x[0]);
  if (typeof x === "object") return text((x as Record<string, unknown>)["#text"]);
  return "";
}
/** Plain text from a description that may hold HTML. */
export function plain(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}
/** "Fri, 27 Nov 2026 14:00:00 EST" or "2026-11-27T14:00:00Z" → "2026-11-27" (UTC day). */
export function feedDate(s: string): string {
  const t = Date.parse(s.trim().replace(/\s+(EST|EDT|CST|CDT|MST|MDT|PST|PDT)$/, (m) => ` ${({ EST: "-0500", EDT: "-0400", CST: "-0600", CDT: "-0500", MST: "-0700", MDT: "-0600", PST: "-0800", PDT: "-0700" } as Record<string, string>)[m.trim()]}`));
  return Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : "";
}
function atomLink(link: unknown): string {
  const links = asArray(link as Record<string, string> | Record<string, string>[]);
  const alt = links.find((l) => typeof l === "object" && (!l["@rel"] || l["@rel"] === "alternate")) ?? links[0];
  return typeof alt === "string" ? alt : (alt?.["@href"] ?? "");
}

/** Items of an RSS 2.0, RSS 1.0 (RDF) or Atom feed. Anything else gives none. */
export function parseFeed(xml: string, feed: Feed): FeedItem[] {
  let doc: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    doc = parser.parse(xml);
  } catch {
    return [];
  }
  const rss = doc.rss?.channel ? asArray(doc.rss.channel)[0]?.item : undefined;
  const rdf = doc["rdf:RDF"]?.item;
  const raw = rss ?? rdf;
  const items: FeedItem[] = [];
  if (raw !== undefined) {
    for (const i of asArray(raw)) {
      const title = plain(text(i.title));
      const url = text(i.link).trim() || (text(i.guid).startsWith("http") ? text(i.guid).trim() : "");
      if (!title || !/^https?:\/\//.test(url)) continue;
      items.push({ feed, title, url, description: plain(text(i.description) || text(i["content:encoded"])).slice(0, 600), date: feedDate(text(i.pubDate) || text(i["dc:date"])) });
    }
    return items;
  }
  for (const e of asArray(doc.feed?.entry)) {
    const title = plain(text(e.title));
    const url = atomLink(e.link).trim();
    if (!title || !/^https?:\/\//.test(url)) continue;
    items.push({ feed, title, url, description: plain(text(e.summary) || text(e.content)).slice(0, 600), date: feedDate(text(e.published) || text(e.updated)) });
  }
  return items;
}

const shortDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/**
 * Items on the topic: from the last `days` days, mentioning at least one of
 * the topic's words in the title or description. The `max` that mention the
 * most words (newest breaking ties) are kept, then shown official first and
 * newest first within each kind. A story carried by two feeds shows once.
 */
export function matchNews(items: FeedItem[], words: string, o: { now?: number; days?: number; max?: number } = {}): Candidate[] {
  const terms = topicWords(words);
  if (!terms.length) return [];
  const since = new Date((o.now ?? Date.now()) - (o.days ?? 30) * 86_400_000).toISOString().slice(0, 10);
  const seen = new Set<string>();
  const hits: Array<{ item: FeedItem; n: number }> = [];
  for (const item of items) {
    if (!item.date || item.date < since) continue;
    const n = matchCount(`${item.title} ${item.description}`, terms);
    if (!n) continue;
    const key = item.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(key) || seen.has(item.url)) continue;
    seen.add(key);
    seen.add(item.url);
    hits.push({ item, n });
  }
  return hits
    .sort((a, b) => b.n - a.n || b.item.date.localeCompare(a.item.date))
    .slice(0, o.max ?? 12)
    .sort((a, b) => KIND_RANK[a.item.feed.kind] - KIND_RANK[b.item.feed.kind] || b.item.date.localeCompare(a.item.date))
    .map(({ item }) => ({
      provider: "newsfeeds",
      id: `news:${item.url}`,
      kind: "news",
      title: item.title,
      authors: [],
      venue: item.feed.name,
      year: item.date.slice(0, 4),
      abstract: item.description,
      access: "link only",
      url: item.url,
      badges: ["News, not peer-reviewed", item.feed.kind, shortDate(item.date)],
      published: item.date,
    }));
}

/** Each feed's items, kept for 15 minutes. Failures are not kept, so a feed that was down is tried again next time. */
const cache = new Map<string, { at: number; items: FeedItem[] }>();
export const FEED_CACHE_MS = 15 * 60_000;
export function clearFeedCache() {
  cache.clear();
}

/**
 * Latest news on a topic from all the feeds, fetched in parallel. `get`
 * fetches one feed's text (with its own time limit, so one slow feed never
 * holds up the rest); a feed that fails or isn't a feed is skipped and named
 * in `failed`. Throws only when every feed failed.
 */
export async function searchFeeds(words: string, get: (url: string) => Promise<string>, o: { feeds?: Feed[]; now?: number; days?: number; max?: number } = {}): Promise<{ results: Candidate[]; failed: string[] }> {
  if (!topicWords(words).length) return { results: [], failed: [] };
  const feeds = o.feeds ?? FEEDS;
  const now = o.now ?? Date.now();
  const failed: string[] = [];
  const lists = await Promise.all(
    feeds.map(async (f) => {
      const hit = cache.get(f.url);
      if (hit && now - hit.at < FEED_CACHE_MS) return hit.items;
      try {
        const body = await get(f.url);
        const items = parseFeed(body, f);
        if (!items.length && !/<(rss|feed|rdf:RDF)[\s>]/.test(body)) throw new Error("not a feed");
        cache.set(f.url, { at: now, items });
        return items;
      } catch {
        failed.push(f.name);
        return [];
      }
    }),
  );
  if (feeds.length && failed.length === feeds.length) throw new Error(`None of the news feeds answered (${failed.join(", ")}).`);
  return { results: matchNews(lists.flat(), words, { now, days: o.days, max: o.max }), failed: feeds.filter((f) => failed.includes(f.name)).map((f) => f.name) };
}
