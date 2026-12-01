import { beforeEach, describe, expect, it } from "vitest";
import { clearFeedCache, feedDate, matchNews, parseFeed, searchFeeds, topicWords, type Feed } from "./newsfeeds";

// Made-up feeds in the shapes the real ones use; the stories are invented.
const NOW = Date.parse("2026-11-29T12:00:00Z");
const cdc: Feed = { id: "cdc", name: "Fictional CDC Newsroom", url: "https://cdc.example.gov/rss", kind: "Official" };
const who: Feed = { id: "who", name: "Fictional WHO news", url: "https://who.example.int/atom", kind: "Official" };
const kff: Feed = { id: "kff", name: "Fictional Health News", url: "https://healthnews.example.org/feed", kind: "Health and science news" };
const slow: Feed = { id: "slow", name: "Slow Feed", url: "https://slow.example.org/feed", kind: "Official" };

const RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Fictional CDC Newsroom</title>
    <item>
      <title>CDC issues guidance on nurse burnout in hospitals</title>
      <link>https://cdc.example.gov/media/2026/burnout.html</link>
      <description><![CDATA[<p>New guidance for <b>health workers</b> &amp; employers.</p>]]></description>
      <pubDate>Fri, 20 Nov 2026 14:00:00 EST</pubDate>
    </item>
    <item>
      <title>Measles cases rise in three states</title>
      <link>https://cdc.example.gov/media/2026/measles.html</link>
      <description>An update on measles.</description>
      <pubDate>Sat, 28 Nov 2026 10:00:00 GMT</pubDate>
    </item>
    <item>
      <title>Burnout survey of nurses from last year</title>
      <link>https://cdc.example.gov/media/2025/old.html</link>
      <description>Old news.</description>
      <pubDate>Mon, 03 Nov 2025 10:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>`;

const ATOM = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Fictional WHO news</title>
  <entry>
    <title type="html">WHO report: nurses worldwide face staffing shortages</title>
    <link rel="alternate" href="https://who.example.int/news/item/staffing"/>
    <summary>Burnout and shortages among nurses in 120 countries.</summary>
    <updated>2026-11-25T08:00:00Z</updated>
  </entry>
</feed>`;

const KFF = `<?xml version="1.0"?><rss version="2.0"><channel><title>Fictional Health News</title>
  <item><title>Nurses push back on mandatory overtime as burnout grows</title><link>https://healthnews.example.org/nurses-overtime</link><description>A story about burnout among hospital nurses.</description><pubDate>Sat, 28 Nov 2026 09:00:00 +0000</pubDate></item>
  <item><title>Hospital prices climb again</title><link>https://healthnews.example.org/prices</link><description>Nothing about the topic.</description><pubDate>Fri, 27 Nov 2026 09:00:00 +0000</pubDate></item>
</channel></rss>`;

describe("latest news from trusted feeds", () => {
  beforeEach(() => clearFeedCache());

  it("keeps the topic's meaningful words, dropping short and common ones", () => {
    expect(topicWords("Burnout among nurses in the ED, and what helps")).toEqual(["burnout", "nurses", "helps"]);
    expect(topicWords("Walking for people with type 2 diabetes")).toEqual(["walking", "diabetes"]);
    expect(topicWords("of the and")).toEqual([]);
  });

  it("reads RSS and Atom items, with plain-text summaries and dates", () => {
    const r = parseFeed(RSS, cdc);
    expect(r).toHaveLength(3);
    expect(r[0]).toMatchObject({ title: "CDC issues guidance on nurse burnout in hospitals", url: "https://cdc.example.gov/media/2026/burnout.html", description: "New guidance for health workers & employers.", date: "2026-11-20" });
    expect(parseFeed(ATOM, who)[0]).toMatchObject({ url: "https://who.example.int/news/item/staffing", date: "2026-11-25" });
    expect(parseFeed("<html><body>Not a feed</body></html>", cdc)).toEqual([]);
    expect(feedDate("Fri, 20 Nov 2026 23:30:00 EST")).toBe("2026-11-21");
  });

  it("keeps the last 30 days that mention the topic; official first, newest first within each kind; labels every item news", () => {
    const items = [...parseFeed(KFF, kff), ...parseFeed(RSS, cdc), ...parseFeed(ATOM, who)];
    const r = matchNews(items, "burnout among nurses", { now: NOW });
    expect(r.map((c) => c.title)).toEqual([
      "WHO report: nurses worldwide face staffing shortages",
      "CDC issues guidance on nurse burnout in hospitals",
      "Nurses push back on mandatory overtime as burnout grows",
    ]);
    expect(r[1]).toMatchObject({ provider: "newsfeeds", kind: "news", access: "link only", venue: "Fictional CDC Newsroom", published: "2026-11-20", year: "2026", badges: ["News, not peer-reviewed", "Official", "Nov 20, 2026"] });
    expect(r[2].badges[1]).toBe("Health and science news");
  });

  it("when there are more matches than room, keeps those that mention the most words", () => {
    const items = [...parseFeed(KFF, kff), ...parseFeed(RSS, cdc), ...parseFeed(ATOM, who)];
    expect(matchNews(items, "nurses burnout measles", { now: NOW, max: 2 }).map((c) => c.venue)).toEqual(["Fictional WHO news", "Fictional Health News"]);
  });

  it("fetches feeds in parallel and skips one that fails, naming it; caches answers for 15 minutes", async () => {
    const asked: string[] = [];
    const get = async (url: string) => {
      asked.push(url);
      if (url === slow.url) throw new Error("took too long");
      return url === cdc.url ? RSS : url === who.url ? ATOM : KFF;
    };
    const r = await searchFeeds("nurse burnout", get, { feeds: [cdc, slow, who, kff], now: NOW });
    expect(r.failed).toEqual(["Slow Feed"]);
    expect(r.results.map((c) => c.venue)).toEqual(["Fictional WHO news", "Fictional CDC Newsroom", "Fictional Health News"]);
    expect(asked).toHaveLength(4);
    await searchFeeds("measles", get, { feeds: [cdc, slow, who, kff], now: NOW + 5 * 60_000 });
    // Only the failed feed is asked again within 15 minutes.
    expect(asked.slice(4)).toEqual([slow.url]);
    await searchFeeds("measles", get, { feeds: [cdc, who, kff], now: NOW + 16 * 60_000 });
    expect(asked).toHaveLength(8);
  });

  it("doesn't wait for a slow feed beyond its own time limit", async () => {
    const get = (url: string) =>
      url === slow.url ? new Promise<string>((_, reject) => setTimeout(() => reject(new Error("timeout")), 30)) : Promise.resolve(KFF);
    const t0 = Date.now();
    const r = await searchFeeds("burnout", get, { feeds: [kff, slow], now: NOW });
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(r.failed).toEqual(["Slow Feed"]);
    expect(r.results).toHaveLength(1);
  });

  it("fails only when every feed fails, and treats a page that isn't a feed as a failure", async () => {
    await expect(searchFeeds("burnout", async () => "<html>Challenge</html>", { feeds: [cdc, kff], now: NOW })).rejects.toThrow(/None of the news feeds answered/);
    expect(await searchFeeds("of the", async () => KFF, { feeds: [kff], now: NOW })).toEqual({ results: [], failed: [] });
  });
});
