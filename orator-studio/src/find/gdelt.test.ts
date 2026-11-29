import { describe, expect, it } from "vitest";
import { gdeltTerms, gdeltUrl, outletKind, parseGdelt } from "./gdelt";

// GDELT's response shape; the stories are made up.
const feed = {
  articles: [
    { url: "https://www.localnews.example.com/a", title: "Hospital nurses say burnout is rising", seendate: "20261128T091500Z", domain: "localnews.example.com", language: "English" },
    { url: "https://www.cdc.gov/niosh/x", title: "NIOSH releases guidance on health worker burnout", seendate: "20261120T140000Z", domain: "cdc.gov", language: "English" },
    { url: "https://www.statnews.com/b", title: "Study links protected rest days to lower nurse burnout", seendate: "20261125T120000Z", domain: "statnews.com", language: "English" },
    { url: "https://other.example.org/c", title: "Hospital Nurses Say Burnout Is Rising", seendate: "20261127T080000Z", domain: "other.example.org", language: "English" },
    { url: "https://apnews.com/d", title: "Health systems try four-day weeks for nurses", seendate: "20261126T100000Z", domain: "apnews.com", language: "English" },
  ],
};

describe("latest news through GDELT", () => {
  it("searches plain words and phrases, leaving out short and common words, in English, newest first", () => {
    expect(gdeltTerms('burnout among "acute care" nurses and the ED')).toBe('"acute care" burnout nurses');
    expect(gdeltUrl("https://api.gdeltproject.org/api/v2/doc/doc", "nurse burnout", { days: 7 })).toBe("https://api.gdeltproject.org/api/v2/doc/doc?query=nurse%20burnout%20sourcelang%3Aenglish&mode=ArtList&format=json&sort=DateDesc&timespan=7d&maxrecords=50");
  });

  it("ranks official sources, then health news, then major outlets; drops syndicated copies; labels every story news", () => {
    const r = parseGdelt(feed);
    expect(r.map((c) => c.venue)).toEqual(["cdc.gov", "statnews.com", "apnews.com", "localnews.example.com"]);
    expect(r[0]).toMatchObject({ kind: "news", access: "link only", published: "2026-11-20", badges: ["News, not peer-reviewed", "Official", "Nov 20, 2026"] });
    expect(outletKind("www.kffhealthnews.org").label).toBe("Health and science news");
    expect(outletKind("adventist.news").label).toBe("Adventist");
  });
});
