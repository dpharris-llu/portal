import { describe, expect, it } from "vitest";
import { dateValue, formatDate, parseWhen } from "./timeline";
import { fit, positions } from "@/components/TimelineView";

describe("timeline dates", () => {
  it("shows a date only as precisely as its timeline's points", () => {
    expect(formatDate({ year: 2019 }, "year")).toBe("2019");
    expect(formatDate({ year: 2026, month: 3 }, "month")).toBe("Mar 2026");
    expect(formatDate({ month: 3, day: 15 }, "day")).toBe("Mar 15");
    expect(formatDate({ year: 2026, month: 3, day: 15 }, "day")).toBe("Mar 15, 2026");
    expect(formatDate({ hour: 14, minute: 5 }, "time")).toBe("2:05 PM");
    expect(formatDate({ hour: 0, minute: 30 }, "time")).toBe("12:30 AM");
    expect(formatDate({ month: 3, day: 15, hour: 9, minute: 0 }, "datetime")).toBe("Mar 15, 9:00 AM");
  });

  it("reads written dates and times into parts", () => {
    expect(parseWhen("2019")).toEqual({ year: 2019 });
    expect(parseWhen("Q3 2026")).toEqual({ year: 2026, month: 7 });
    expect(parseWhen("March 15, 2026")).toEqual({ year: 2026, month: 3, day: 15 });
    expect(parseWhen("Mar 15")).toEqual({ month: 3, day: 15 });
    expect(parseWhen("2:30 PM")).toEqual({ hour: 14, minute: 30 });
    expect(parseWhen("14:30")).toEqual({ hour: 14, minute: 30 });
    expect(parseWhen("Week 2")).toBeNull();
  });

  it("spaces events to scale by their dates or times, and evenly when any is missing", () => {
    const times = { spacing: "scale" as const, events: [{ date: { hour: 14, minute: 0 }, heading: "Code called" }, { date: { hour: 14, minute: 5 }, heading: "Team arrives" }, { date: { hour: 14, minute: 20 }, heading: "Stable" }] };
    expect(positions(times)).toEqual({ at: [0, 0.25, 1], scaled: true });
    expect(dateValue({ year: 2020 })).toBeLessThan(dateValue({ year: 2020, month: 2 }));
    expect(positions({ spacing: "scale", events: [...times.events, { heading: "Debrief" }] }).scaled).toBe(false);
  });

  it("keeps labels from overlapping: wide when there's room, alternating sides when points crowd", () => {
    expect(fit([0.07, 0.5, 0.93])).toEqual({ alternate: false, width: 0.24 });
    const crowded = fit([0.07, 0.285, 0.93]);
    expect(crowded.alternate || crowded.width <= 0.2).toBe(true);
    expect(fit([0.07, 0.3, 0.86, 0.93]).alternate).toBe(true);
  });
});
