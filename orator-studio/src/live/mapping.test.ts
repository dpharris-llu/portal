import { describe, expect, it } from "vitest";
import { fill, lists, pointsFrom, timeParts, toChart, toStat, toTimeline, upcoming } from "./mapping";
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
