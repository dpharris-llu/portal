// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { CHART_KINDS, chartDataText, chartProblems, intervalText, parseChartData, pieShares, valueText } from "./spec";
import { plotOptions } from "@/components/Chart";
import { getTheme } from "@/theme/llu";
import type { ChartBlock, ChartKind } from "@/model/types";

const chart = (kind: ChartKind, extra: Partial<ChartBlock> = {}): ChartBlock => ({ id: "c", type: "chart", chart: kind, labels: ["A", "B", "C"], series: [{ name: "Rest", values: [3, 5, 2] }], alt: "Made-up values", ...extra });

describe("chart data (written and read back)", () => {
  it("reads values, and estimates with intervals", () => {
    const d = parseChartData("Study 1, Study 2, Pooled\nRisk ratio: 1.2 (0.9–1.5), 0.8 (0.6 to 1.1), 0.95 [0.8, 1.1]");
    expect(d.labels).toEqual(["Study 1", "Study 2", "Pooled"]);
    expect(d.series[0]).toEqual({ name: "Risk ratio", values: [1.2, 0.8, 0.95], low: [0.9, 0.6, 0.8], high: [1.5, 1.1, 1.1] });
    expect(parseChartData(chartDataText(d))).toEqual(d);
    expect(parseChartData("2024, 2025\nCost: $1,200, 45%").series[0].values).toEqual([1200, 45]);
  });

  it("labels values by unit (percent no longer loops)", () => {
    expect(valueText(45, "percent")).toBe("45%");
    expect(valueText(-1200, "currency")).toBe("-$1,200");
    expect(valueText(0.5)).toBe("0.50");
    expect(intervalText(1.2, 0.9, 1.5)).toBe("1.20 (0.90–1.50)");
  });

  it("says what each kind is missing, without fixing it silently", () => {
    expect(chartProblems(chart("bar"))).toEqual([]);
    expect(chartProblems(chart("pie", { series: [{ name: "a", values: [1, -2, 3] }, { name: "b", values: [1, 2, 3] }] }))).toEqual(expect.arrayContaining([expect.stringMatching(/one series/), expect.stringMatching(/negative/)]));
    expect(chartProblems(chart("slope"))).toContainEqual(expect.stringMatching(/exactly two labels/));
    expect(chartProblems(chart("interval"))).toContainEqual(expect.stringMatching(/interval/));
    expect(chartProblems(chart("bar", { alt: "" }))).toContainEqual(expect.stringMatching(/alt text/));
    expect(chartProblems(chart("bar", { series: [{ name: "x", values: [1] }] }))).toContainEqual(expect.stringMatching(/1 value for 3 labels/));
  });

  it("works out pie shares", () => {
    expect(pieShares(chart("pie", { series: [{ name: "x", values: [50, 30, 20] }] })).map((p) => p.share)).toEqual([0.5, 0.3, 0.2]);
  });
});

describe("drawing (Observable Plot options)", () => {
  const theme = getTheme("llu");
  it("has options for every kind but pie, drawn by d3-shape", () => {
    expect(CHART_KINDS.map((k) => k.id)).toEqual(["bar", "hbar", "stacked", "line", "interval", "slope", "pie"]);
    for (const k of CHART_KINDS.filter((k) => k.id !== "pie")) {
      const o = plotOptions(chart(k.id, k.id === "interval" ? { series: [{ name: "RR", values: [1.2, 0.8, 0.95], low: [0.9, 0.6, 0.8], high: [1.5, 1.1, 1.1] }], reference: 1, highlight: 2 } : k.id === "slope" ? { labels: ["Before", "After"], series: [{ name: "Unit A", values: [40, 28] }] } : {}), theme);
      expect(o.marks?.length).toBeGreaterThan(1);
      expect(o).toMatchObject({ width: 800, height: 440 });
    }
  });

  it("sorts horizontal bars largest first, and groups several series", () => {
    expect(plotOptions(chart("hbar"), theme).y).toMatchObject({ domain: ["B", "A", "C"] });
    expect(plotOptions(chart("bar", { series: [{ name: "x", values: [1, 2, 3] }, { name: "y", values: [3, 2, 1] }] }), theme).fx).toMatchObject({ domain: ["A", "B", "C"] });
  });

  it("includes the reference line in a forest plot's range", () => {
    const o = plotOptions(chart("interval", { series: [{ name: "RR", values: [1.4, 1.6, 1.5], low: [1.1, 1.2, 1.3], high: [1.8, 2.0, 1.7] }], reference: 1 }), theme);
    const [lo] = (o.x as { domain: number[] }).domain;
    expect(lo).toBeLessThan(1);
  });
});

describe("a live poll's results (December 2026, first live talk)", () => {
  const poll: ChartBlock = { id: "p", type: "chart", chart: "bar", keepOrder: true, labels: ["Nothing yet", "Summarize or explain an article", "Draft or polish writing", "Answer a clinical question", "Analyze data or write code", "Find references"], series: [{ name: "Responses", values: [0, 1, 0, 0, 0, 0] }], alt: "" };
  it("turns on its side when the answers are too long to sit under their columns, keeping their order", () => {
    const o = plotOptions(poll, getTheme("llu"));
    expect((o.y as { domain: string[] }).domain).toEqual(poll.labels);
    expect(o.marginLeft).toBeGreaterThan(100);
  });
  it("stays upright with short labels", () => {
    const o = plotOptions({ ...poll, labels: ["Yes", "No", "Unsure"], series: [{ name: "Responses", values: [1, 2, 3] }] }, getTheme("llu"));
    expect((o.x as { domain: string[] }).domain).toEqual(["Yes", "No", "Unsure"]);
  });
  it("writes 19.8%, not 19.80%", () => {
    expect(valueText(19.8, "percent")).toBe("19.8%");
    expect(valueText(45.5, "percent")).toBe("45.5%");
    expect(valueText(80, "percent")).toBe("80%");
  });
});
