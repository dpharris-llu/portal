import { describe, expect, it } from "vitest";
import { matches, newsAbout, parseFeed, topicTerms } from "./newsfeeds";

// Made-up feeds in the usual formats.
const rss = `<?xml version="1.0"?><rss version="2.0"><channel><title>FDA</title>
<item><title>FDA warns of burnout-related staffing shortfalls in device makers</title><link>https://www.fda.gov/news/a</link><pubDate>Tue, 25 Nov 2026 14:00:00 GMT</pubDate><description>&lt;p&gt;Agency notes &lt;b&gt;nurse&lt;/b&gt; staffing.&lt;/p&gt;</description></item>
<item><title>FDA approves new asthma inhaler</title><link>https://www.fda.gov/news/b</link><pubDate>Mon, 24 Nov 2026 10:00:00 GMT</pubDate><description>Inhaler approval.</description></item>
<item><title>Old item about nurse burnout</title><link>https://www.fda.gov/news/c</link><pubDate>Mon, 01 Sep 2026 10:00:00 GMT</pubDate></item>
</channel></rss>`;
const atom = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Health news</title>
<entry><title type="html">Nurses report less burnout with protected rest days</title><link rel="alternate" href="https://www.statnews.com/x"/><published>2026-11-27T09:00:00Z</published><summary>A survey of nurses.</summary></entry>
<entry><title>Hospital nurse burnout rises, union says</title><link href="https://blog.example.com/y"/><updated>2026-11-28T09:00:00Z</updated></entry>
</feed>`;

describe("trusted news feeds", () => {
  it("reads RSS and Atom: title, link, date, plain-text summary, outlet", () => {
    const r = parseFeed(rss);
    expect(r[0]).toEqual({ title: "FDA warns of burnout-related staffing shortfalls in device makers", link: "https://www.fda.gov/news/a", date: "2026-11-25T14:00:00.000Z", summary: "Agency notes nurse staffing.", outlet: "fda.gov" });
    const a = parseFeed(atom);
    expect(a.map((x) => [x.title, x.link, x.outlet])).toEqual([["Nurses report less burnout with protected rest days", "https://www.statnews.com/x", "statnews.com"], ["Hospital nurse burnout rises, union says", "https://blog.example.com/y", "blog.example.com"]]);
  });

  it("matches the topic's meaningful words, plural or not", () => {
    expect(topicTerms("Burnout among the nurses and NEW news")).toEqual(["burnout", "nurse"]);
    expect(matches({ title: "Nurses report less burnout", summary: "" }, ["burnout", "nurse"])).toBe(2);
  });

  it("keeps the last 30 days about the topic, official sources first, labeled news", () => {
    const items = [...parseFeed(rss), ...parseFeed(atom)];
    const r = newsAbout(items, "nurse burnout", { now: new Date("2026-11-29T12:00:00Z") });
    expect(r.map((c) => c.venue)).toEqual(["fda.gov", "statnews.com", "blog.example.com"]);
    expect(r[0]).toMatchObject({ provider: "newsfeeds", kind: "news", published: "2026-11-25", badges: ["News, not peer-reviewed", "Official", "Nov 25, 2026"] });
    expect(r.some((c) => c.title.includes("asthma") || c.title.startsWith("Old"))).toBe(false);
  });

  it("gathers the configured feeds on the server; a feed that fails is named, the rest still count", async () => {
    process.env.NEWS_FEEDS = "FDA|https://feeds.example/fda.xml,Health news|https://feeds.example/atom.xml,Broken|https://feeds.example/broken.xml";
    const { searchTrustedNews } = await import("./server");
    const fake = (async (url: string) => (url.includes("broken") ? new Response("down", { status: 503 }) : new Response(url.includes("fda") ? rss : atom))) as unknown as typeof fetch;
    const r = await searchTrustedNews("nurse burnout", fake);
    expect([r.feeds, r.failed]).toEqual([3, ["Broken"]]);
    expect(r.results.map((c) => c.venue)).toContain("statnews.com");
    delete process.env.NEWS_FEEDS;
  });
});
