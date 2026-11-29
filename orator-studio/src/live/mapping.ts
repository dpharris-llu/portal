/**
 * Live data, from a feed to a page (spec: live data, November 29, 2026).
 * A connection's mapping says which list in the feed holds the points and
 * which fields give each point's time, label, value and line; the points then
 * fill a timeline, a chart or a big number. Pure: no fetching here.
 */
import type { DataMapping } from "@/knowledge/types";
import type { ChartBlock, StatBlock, TimelineBlock, TimelineDate, TimelineUnit } from "@/model/types";
import { formatDate } from "@/model/timeline";

export type LivePoint = { time?: string; label: string; value?: number; text?: string };

/** A value at a dotted path ("properties.periods.0.startTime"); "" is the whole thing. */
export function at(obj: unknown, path: string | undefined): unknown {
  if (!path) return obj;
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}

/** A template's fields filled in: "{temperature}°{temperatureUnit}" → "72°F". */
export const fill = (template: string, item: unknown) =>
  template.replace(/\{([^{}]+)\}/g, (_, p: string) => {
    const v = at(item, p.trim());
    return v === undefined || v === null || typeof v === "object" ? "" : String(v);
  }).replace(/\s+/g, " ").trim();

/** The lists of records in a feed (for choosing which holds the points), with the fields of their first record. */
export function lists(data: unknown, path = "", depth = 0, out: Array<{ path: string; count: number; fields: string[] }> = []) {
  if (depth > 5 || !data || typeof data !== "object") return out;
  if (Array.isArray(data)) {
    if (data.length && data[0] && typeof data[0] === "object" && !Array.isArray(data[0])) out.push({ path, count: data.length, fields: fields(data[0]) });
    return out;
  }
  for (const [k, v] of Object.entries(data as Record<string, unknown>)) lists(v, path ? `${path}.${k}` : k, depth + 1, out);
  return out;
}

/** A record's fields, nested ones dotted, two levels down. */
export function fields(rec: unknown, prefix = "", depth = 0): string[] {
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return [];
  return Object.entries(rec as Record<string, unknown>).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v) && depth < 1 ? fields(v, `${prefix}${k}.`, depth + 1) : Array.isArray(v) ? [] : [`${prefix}${k}`],
  );
}

/** The points a feed holds, by its mapping. */
export function pointsFrom(data: unknown, m: DataMapping): LivePoint[] {
  const list = at(data, m.list);
  if (!Array.isArray(list)) return [];
  return list.map((item) => {
    const time = m.time ? at(item, m.time) : undefined;
    const raw = m.value ? at(item, m.value) : undefined;
    const value = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" && !Number.isNaN(Number(raw)) ? Number(raw) : undefined;
    return {
      ...(typeof time === "string" || typeof time === "number" ? { time: String(time) } : {}),
      label: m.label ? fill(m.label, item) : "",
      ...(value !== undefined ? { value } : {}),
      ...(m.text ? { text: fill(m.text, item) } : {}),
    };
  });
}

/**
 * A feed's time as date parts, read as written: "2026-11-29T14:00:00-08:00"
 * is 2:00 PM where the feed is (Loma Linda's time for its forecast), not
 * converted to the viewer's time zone.
 */
export function timeParts(t: string | undefined): TimelineDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(t ?? "");
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]), ...(m[4] ? { hour: Number(m[4]), minute: Number(m[5]) } : {}) };
}

/** Points from now on (a forecast's past hours are dropped), at most `limit`. */
export function upcoming(points: LivePoint[], limit: number, now = new Date()): LivePoint[] {
  const future = points.filter((p) => !p.time || Number.isNaN(Date.parse(p.time)) || Date.parse(p.time) + 60 * 60 * 1000 > now.getTime());
  return future.slice(0, Math.max(1, limit));
}

export function toTimeline(b: TimelineBlock, points: LivePoint[]): TimelineBlock {
  const unit: TimelineUnit = b.unit ?? (points.some((p) => timeParts(p.time)?.hour !== undefined) ? "time" : "day");
  return {
    ...b,
    unit,
    events: points.map((p) => {
      const d = timeParts(p.time);
      return { ...(d ? { date: d } : p.time ? { when: p.time } : {}), heading: p.label, ...(p.text ? { text: p.text } : {}) };
    }),
  };
}

export function toChart(b: ChartBlock, points: LivePoint[], name: string): ChartBlock {
  const unit: TimelineUnit = points.some((p) => timeParts(p.time)?.hour !== undefined) ? "time" : "day";
  const withValues = points.filter((p) => p.value !== undefined);
  return {
    ...b,
    chart: b.chart === "pie" ? "line" : b.chart,
    labels: withValues.map((p) => { const d = timeParts(p.time); return d ? formatDate(d, unit).replace(":00 ", " ") : p.label; }),
    series: [{ name: b.series[0]?.name || name, values: withValues.map((p) => p.value!) }],
    source: name,
  };
}

export function toStat(b: StatBlock, points: LivePoint[], name: string): StatBlock {
  const p = points.find((x) => x.value !== undefined || x.label) ?? points[0];
  if (!p) return b;
  return { ...b, value: p.label || String(p.value ?? ""), label: p.text || b.label, source: name };
}
