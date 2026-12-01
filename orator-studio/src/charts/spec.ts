/**
 * Charts on pages: the kinds, how their data is written and read back as
 * text, how values are labeled, and what each kind needs. Pure, so it is
 * tested; src/components/Chart.tsx draws them (Observable Plot, and d3-shape
 * for pie charts, which Plot doesn't draw).
 *
 * A chart is stored as data, never as a picture, so it can be redrawn,
 * restyled with the theme and, later, exported to PowerPoint as a native
 * chart. Numbers come from the author or from confirmed figures; nothing here
 * invents one (guardrail 2).
 */
import type { ChartBlock, ChartKind } from "@/model/types";

export type ChartKindInfo = { id: ChartKind; name: string; use: string; data: string };

export const CHART_KINDS: ChartKindInfo[] = [
  { id: "bar", name: "Bar (side by side)", use: "Compare a few values; with several series, their bars stand side by side for each label", data: "Labels, then one line per series: Name: 12, 15, 9" },
  { id: "hbar", name: "Horizontal bar", use: "Rank many items, or long labels; sorted largest first", data: "Labels, then one line per series: Name: 12, 15, 9" },
  { id: "stacked", name: "Stacked bar", use: "Parts that add up to a total, for each label", data: "Labels, then one line per part: Part: 12, 15, 9" },
  { id: "line", name: "Line", use: "Change over time; highlight the point that matters", data: "Labels (times), then one line per series: Name: 12, 15, 9" },
  { id: "interval", name: "Estimates with intervals (forest plot)", use: "Effects with confidence intervals; with a reference line it reads as a forest plot", data: "Labels (studies or groups), then: Name: 1.2 (0.9–1.5), 0.8 (0.6–1.1)" },
  { id: "slope", name: "Before and after", use: "Change between two points, for each group", data: "Two labels (Before, After), then one line per group: Name: 40, 28" },
  { id: "pie", name: "Pie", use: "Parts of one whole, with few parts (five or fewer reads best)", data: "Labels (the parts), then one line: Name: 45, 30, 25" },
];
export const chartKind = (id: string) => CHART_KINDS.find((k) => k.id === id) ?? CHART_KINDS[0];

/** Thousands separators; decimals only when the value has them. */
export function fmt(v: number): string {
  return v.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(v) ? 0 : 2 });
}

/** A value as it is labeled on the chart. */
export function valueText(v: number, unit?: ChartBlock["unit"]): string {
  if (unit === "currency") return `${v < 0 ? "-$" : "$"}${fmt(Math.abs(v))}`;
  // 19.8%, not 19.80%: a percentage keeps only the decimals it has.
  if (unit === "percent") return `${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}%`;
  return fmt(v);
}

/** "1.20 (0.90–1.50)" for an estimate with its interval. */
export const intervalText = (v: number, low: number | undefined, high: number | undefined, unit?: ChartBlock["unit"]) =>
  low === undefined || high === undefined ? valueText(v, unit) : `${valueText(v, unit)} (${valueText(low, unit)}–${valueText(high, unit)})`;

/** The data as the author edits it: first line the labels, then one line per series. */
export function chartDataText(b: Pick<ChartBlock, "labels" | "series">): string {
  return [
    b.labels.join(", "),
    ...b.series.map((s) => `${s.name}: ${s.values.map((v, i) => (s.low?.[i] !== undefined && s.high?.[i] !== undefined ? `${v} (${s.low[i]}–${s.high[i]})` : String(v))).join(", ")}`),
  ].join("\n");
}

const num = (x: string) => {
  const n = Number(x.trim().replace(/[$,%]/g, "").replace(/^−/, "-"));
  return Number.isFinite(n) ? n : 0;
};

/** Read the author's text back: "Name: 1.2 (0.9–1.5), 3" gives values, with lows and highs where written. */
export function parseChartData(text: string): Pick<ChartBlock, "labels" | "series"> {
  const [first = "", ...rest] = text.split("\n");
  const labels = first.split(",").map((x) => x.trim());
  const series = rest
    .filter((l) => l.trim())
    .map((line) => {
      const at = line.indexOf(":");
      const name = (at < 0 ? "" : line.slice(0, at)).trim();
      const body = at < 0 ? line : line.slice(at + 1);
      // Split on commas outside parentheses. When values are written ", " apart,
      // a comma with no space after it is a thousands separator ("$1,200, 45%").
      const spaced = /,\s/.test(body.replace(/[([][^)\]]*[)\]]/g, ""));
      const parts: string[] = [];
      let depth = 0;
      let cur = "";
      for (const [j, ch] of [...body].entries()) {
        if (ch === "(" || ch === "[") depth++;
        if (ch === ")" || ch === "]") depth--;
        if (ch === "," && depth === 0 && (!spaced || /\s/.test(body[j + 1] ?? " "))) {
          parts.push(cur);
          cur = "";
        } else cur += ch;
      }
      if (cur.trim()) parts.push(cur);
      const values: number[] = [];
      const low: number[] = [];
      const high: number[] = [];
      let intervals = false;
      for (const part of parts) {
        const m = /^\s*([^([]+?)\s*[([]\s*(-?[\d.,$%]+)\s*(?:–|—|-|to|,)\s*(-?[\d.,$%]+)\s*[)\]]\s*$/.exec(part);
        if (m) {
          intervals = true;
          values.push(num(m[1]));
          low.push(num(m[2]));
          high.push(num(m[3]));
        } else {
          values.push(num(part));
          low.push(NaN);
          high.push(NaN);
        }
      }
      return intervals ? { name, values, low: low.map((x, i) => (Number.isNaN(x) ? values[i] : x)), high: high.map((x, i) => (Number.isNaN(x) ? values[i] : x)) } : { name, values };
    });
  return { labels, series };
}

/** What's missing or doesn't fit the kind: shown to the author, never silently fixed. */
export function chartProblems(b: ChartBlock): string[] {
  const p: string[] = [];
  if (!b.series.length) p.push("Add a line of values.");
  for (const s of b.series) if (s.values.length !== b.labels.length) p.push(`“${s.name || "A series"}” has ${s.values.length} value${s.values.length === 1 ? "" : "s"} for ${b.labels.length} label${b.labels.length === 1 ? "" : "s"}.`);
  if (b.chart === "pie") {
    if (b.series.length > 1) p.push("A pie shows one series: only the first is drawn.");
    if (b.series[0]?.values.some((v) => v < 0)) p.push("A pie can't show negative values.");
    if (b.labels.length > 6) p.push("A pie with more than five or six parts is hard to read: consider a horizontal bar.");
  }
  if (b.chart === "slope" && b.labels.length !== 2) p.push("Before and after needs exactly two labels.");
  if (b.chart === "interval" && b.series.some((s) => !s.low || !s.high)) p.push("Write each estimate with its interval: 1.2 (0.9–1.5).");
  if (b.chart === "stacked" && b.series.some((s) => s.values.some((v) => v < 0))) p.push("Stacked bars can't show negative parts.");
  if (!b.alt.trim()) p.push("Describe what the chart shows (alt text), for people who can't see it.");
  return p;
}

/** One row per value, for drawing. */
export type ChartRow = { label: string; series: string; value: number; low?: number; high?: number; i: number; s: number };
export function rowsOf(b: Pick<ChartBlock, "labels" | "series">): ChartRow[] {
  return b.series.flatMap((s, si) => b.labels.map((label, i) => ({ label, series: s.name, value: s.values[i] ?? 0, ...(s.low ? { low: s.low[i], high: s.high?.[i] } : {}), i, s: si })));
}

/** Pie slices: each part's share, with angles, largest first kept in the author's order. */
export function pieShares(b: Pick<ChartBlock, "labels" | "series">): Array<{ label: string; value: number; share: number }> {
  const values = (b.series[0]?.values ?? []).map((v) => Math.max(0, v));
  const total = values.reduce((n, v) => n + v, 0);
  return b.labels.map((label, i) => ({ label, value: values[i] ?? 0, share: total ? (values[i] ?? 0) / total : 0 }));
}
