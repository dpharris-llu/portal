import { describe, expect, it } from "vitest";
import { fill, latest, lists, pointsFrom, timeParts, toBullets, toCards, toChart, toStat, toTimeline, upcoming } from "./mapping";
import type { ChartBlock, StatBlock, TimelineBlock } from "@/model/types";

// The shape of a National Weather Service hourly forecast; the values are made up.
const forecast = {
  properties: {
    updated: "2026-11-29T13:50:00+00:00",
    periods: [
      { number: 1, startTime: "2026-11-29T13:00:00-08:00", temperature: 70, temperatureUnit: "F", shortForecast: "Sunny", probabilityOfPrecipitation: { value: 0 } },
      { number: 2, startTime: "2026-11-29T14:00:00-08:00", temperature: 72, temperatureUnit: "F", shortForecast: "Sunny", probabilityOfPrecipitation: { value: 0 } },
      { number: 3, startTime: "2026-11-29T15:00:00-08:00", temperature: 71, temperatureUnit: "F", shortForecast: "Mostly Sunny", probabilityOfPrecipitation: { value: 5 } },
    ],
  },
};
const mapping = { list: "properties.periods", time: "startTime", label: "{temperature}°{temperatureUnit} {shortForecast}", value: "temperature", text: "{probabilityOfPrecipitation.value}% rain" };

describe("live data, from a feed to a page", () => {
  it("finds the lists in a feed and their fields, for choosing the mapping", () => {
    expect(lists(forecast)).toEqual([{ path: "properties.periods", count: 3, fields: ["number", "startTime", "temperature", "temperatureUnit", "shortForecast", "probabilityOfPrecipitation.value"] }]);
    expect(fill("{temperature}°{temperatureUnit} {missing} {shortForecast}", forecast.properties.periods[0])).toBe("70°F Sunny");
  });

  it("reads points by the mapping, with times as the feed wrote them", () => {
    const pts = pointsFrom(forecast, mapping);
    expect(pts[1]).toEqual({ time: "2026-11-29T14:00:00-08:00", label: "72°F Sunny", value: 72, text: "0% rain" });
    expect(timeParts(pts[1].time)).toEqual({ year: 2026, month: 11, day: 29, hour: 14, minute: 0 });
  });

  it("keeps the points from now on, and fills a timeline, a chart and a big number", () => {
    const now = new Date("2026-11-29T22:30:00Z"); // 2:30 PM in Loma Linda
    const pts = upcoming(pointsFrom(forecast, mapping), 12, now);
    expect(pts.map((p) => p.label)).toEqual(["72°F Sunny", "71°F Mostly Sunny"]);
    const tl = toTimeline({ id: "t", type: "timeline", style: "timeline", events: [] } as TimelineBlock, pts);
    expect(tl).toMatchObject({ unit: "time", events: [{ date: { hour: 14, minute: 0 }, heading: "72°F Sunny", text: "0% rain" }, { date: { hour: 15 }, heading: "71°F Mostly Sunny" }] });
    const chart = toChart({ id: "c", type: "chart", chart: "bar", labels: [], series: [], alt: "" } as ChartBlock, pts, "Loma Linda forecast");
    expect(chart).toMatchObject({ labels: ["2 PM", "3 PM"], series: [{ name: "Loma Linda forecast", values: [72, 71] }], source: "Loma Linda forecast" });
    expect(toStat({ id: "s", type: "stat", value: "", label: "" } as StatBlock, pts, "Loma Linda forecast")).toMatchObject({ value: "72°F Sunny", label: "0% rain" });
  });
});

describe("a worldwide forecast (Open-Meteo's shape: columns, weather codes, a time-zone offset)", () => {
  // Made-up values for Silang, Philippines (UTC+8).
  const feed = { utc_offset_seconds: 28800, hourly_units: { temperature_2m: "°C" }, hourly: { time: ["2026-12-01T13:00", "2026-12-01T14:00", "2026-12-01T15:00"], temperature_2m: [31.2, 31.8, 30.9], precipitation_probability: [10, 20, 55], weather_code: [1, 2, 80] } };
  const m = { list: "hourly", time: "time", label: "{temperature_2m}°C {weather}", value: "temperature_2m", text: "{precipitation_probability}% chance of rain", offset: "utc_offset_seconds", codes: "wmo" as const };

  it("turns columns into points, codes into words, and gives times their offset", () => {
    expect(lists(feed)).toContainEqual({ path: "hourly", count: 3, fields: ["time", "temperature_2m", "precipitation_probability", "weather_code"] });
    const pts = pointsFrom(feed, m);
    expect(pts[2]).toEqual({ time: "2026-12-01T15:00:00+08:00", label: "30.9°C Light showers", value: 30.9, text: "55% chance of rain" });
    // 2:30 PM in Silang is 6:30 AM UTC: the 1 PM hour has passed.
    expect(upcoming(pts, 6, new Date("2026-12-01T06:30:00Z")).map((p) => p.label)).toEqual(["31.8°C Partly cloudy", "30.9°C Light showers"]);
    expect(timeParts(pts[1].time)).toMatchObject({ hour: 14 });
  });
});

describe("the newest publications (PubMed's shape: ids, then details keyed by id)", () => {
  // Made-up articles.
  const search = { esearchresult: { count: "3", idlist: ["41000003", "41000001", "41000002"] } };
  const details = {
    result: {
      uids: ["41000003", "41000001", "41000002"],
      "41000001": { uid: "41000001", title: "Rest and burnout among nurses.", source: "J Nurs Manag", authors: [{ name: "Rivera A" }], sortpubdate: "2026/10/02 00:00" },
      "41000002": { uid: "41000002", title: "Walking after meals.", source: "Diabetes Care", authors: [{ name: "Chen L" }], sortpubdate: "2026/09/15 00:00" },
      "41000003": { uid: "41000003", title: "Sabbath keeping and wellbeing.", source: "J Relig Health", authors: [{ name: "Okafor N" }], sortpubdate: "2026/11/20 00:00" },
    },
  };
  const m = { list: "result", time: "sortpubdate", label: "{title}", text: "{authors.0.name} et al., {source}", recent: true };

  it("fills the second address with the first answer's ids, and reads the details in the search's order", () => {
    expect(fill("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id={esearchresult.idlist}", search)).toBe("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=41000003,41000001,41000002");
    expect(pointsFrom(details, m).map((p) => p.label)).toEqual(["Sabbath keeping and wellbeing.", "Rest and burnout among nurses.", "Walking after meals."]);
  });

  it("keeps the newest, past ones included, as dates (not midnight times), on cards or key points", () => {
    const pts = latest(pointsFrom(details, m), 2);
    expect(pts.map((p) => p.text)).toEqual(["Okafor N et al., J Relig Health", "Rivera A et al., J Nurs Manag"]);
    expect(toCards({ id: "c", type: "cards", cards: [] }, pts).cards[0]).toEqual({ heading: "Sabbath keeping and wellbeing.", text: "Okafor N et al., J Relig Health · Nov 20, 2026" });
    expect(toBullets({ id: "b", type: "bullets", items: [] }, pts).items[1]).toBe("Rest and burnout among nurses. (Rivera A et al., J Nurs Manag, Oct 2, 2026)");
    expect(toTimeline({ id: "t", type: "timeline", style: "timeline", events: [] } as TimelineBlock, pts).unit).toBe("day");
  });
});

describe("news as live data (GDELT's compact dates)", () => {
  it("reads 20261128T091500Z as a time, newest first", () => {
    const pts = latest(pointsFrom({ articles: [{ title: "Older", seendate: "20261120T140000Z", domain: "cdc.gov" }, { title: "Newer", seendate: "20261128T091500Z", domain: "statnews.com" }] }, { list: "articles", time: "seendate", label: "{title}", text: "{domain}", recent: true }), 5);
    expect(pts.map((p) => [p.label, p.time])).toEqual([["Newer", "2026-11-28T09:15:00Z"], ["Older", "2026-11-20T14:00:00Z"]]);
  });

  it("reads an RSS feed's pubDate as its day, newest first", () => {
    const rss = { rss: { channel: { item: [{ title: "Older", pubDate: "Fri, 20 Nov 2026 14:00:00 GMT" }, { title: "Newer", pubDate: "Sat, 28 Nov 2026 09:15:00 -0500" }] } } };
    const pts = latest(pointsFrom(rss, { list: "rss.channel.item", time: "pubDate", label: "{title}", text: "Fictional newsroom", recent: true }), 5);
    expect(pts.map((p) => [p.label, p.time, p.text])).toEqual([["Newer", "2026-11-28", "Fictional newsroom"], ["Older", "2026-11-20", "Fictional newsroom"]]);
  });
});
