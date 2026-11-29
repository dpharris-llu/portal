/**
 * Live data, from a feed to a page (spec: live data, November 29, 2026).
 * A connection's mapping says which list in the feed holds the points and
 * which fields give each point's time, label, value and line; the points then
 * fill a timeline, a chart or a big number. Pure: no fetching here.
 */
import type { DataMapping } from "@/knowledge/types";
import type { BulletsBlock, CardsBlock, ChartBlock, StatBlock, TimelineBlock, TimelineDate, TimelineUnit } from "@/model/types";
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
    // A list of plain values reads as a comma-separated list (PubMed's ids for the next step).
    if (Array.isArray(v)) return v.filter((x) => typeof x !== "object").join(",");
    // XML text with attributes (an Atom title) reads as its text.
    if (v && typeof v === "object" && "#text" in (v as object)) return String((v as Record<string, unknown>)["#text"]);
    return v === undefined || v === null || typeof v === "object" ? "" : String(v);
  }).replace(/\s+/g, " ").trim();

/**
 * Some feeds send columns rather than records (Open-Meteo: { time: [...],
 * temperature_2m: [...] }). Columns of equal length become records.
 */
function asRecords(v: unknown): unknown[] | null {
  if (Array.isArray(v)) return v;
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  // Records keyed by id, with a list giving their order (PubMed: { uids: [...], "41234567": {...} }).
  const order = Object.values(o).find((x): x is string[] => Array.isArray(x) && x.length > 0 && x.every((k) => typeof k === "string" && o[k] !== null && typeof o[k] === "object"));
  if (order) return order.map((k) => o[k]);
  const cols = Object.entries(o).filter(([, x]) => Array.isArray(x)) as [string, unknown[]][];
  if (cols.length < 2 || new Set(cols.map(([, x]) => x.length)).size !== 1) return null;
  return cols[0][1].map((_, i) => Object.fromEntries(cols.map(([k, x]) => [k, x[i]])));
}

/** WMO weather codes (Open-Meteo), in words. */
export const WMO: Record<number, string> = {
  0: "Clear", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast", 45: "Fog", 48: "Fog", 51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
  56: "Freezing drizzle", 57: "Freezing drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain", 66: "Freezing rain", 67: "Freezing rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains", 80: "Light showers", 81: "Showers", 82: "Heavy showers",
  85: "Snow showers", 86: "Snow showers", 95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with hail",
};

/** The lists of records in a feed (for choosing which holds the points), with the fields of their first record. */
export function lists(data: unknown, path = "", depth = 0, out: Array<{ path: string; count: number; fields: string[] }> = []) {
  if (depth > 5 || !data || typeof data !== "object") return out;
  if (Array.isArray(data)) {
    if (data.length && data[0] && typeof data[0] === "object" && !Array.isArray(data[0])) out.push({ path, count: data.length, fields: fields(data[0]) });
    return out;
  }
  const cols = asRecords(data);
  if (cols?.length) out.push({ path, count: cols.length, fields: Object.keys(cols[0] as object) });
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
  const list = asRecords(at(data, m.list));
  if (!list) return [];
  const off = m.offset ? Number(at(data, m.offset)) : NaN;
  const zone = Number.isFinite(off) ? `${off < 0 ? "-" : "+"}${String(Math.floor(Math.abs(off) / 3600)).padStart(2, "0")}:${String(Math.floor((Math.abs(off) % 3600) / 60)).padStart(2, "0")}` : "";
  return list.map((record) => {
    const item = m.codes === "wmo" && record && typeof record === "object" ? { ...(record as Record<string, unknown>), weather: WMO[Number((record as Record<string, unknown>).weather_code)] ?? "" } : record;
    let time = m.time ? at(item, m.time) : undefined;
    // GDELT's compact "20261129T143000Z" as ISO.
    if (typeof time === "string" && /^\d{8}T\d{6}Z$/.test(time)) time = `${time.slice(0, 4)}-${time.slice(4, 6)}-${time.slice(6, 8)}T${time.slice(9, 11)}:${time.slice(11, 13)}:${time.slice(13, 15)}Z`;
    // A time written without its offset gets the feed's, so "from now on" is right wherever the viewer is.
    if (zone && typeof time === "string" && /T\d{2}:\d{2}(:\d{2})?$/.test(time)) time = `${time}${time.length === 16 ? ":00" : ""}${zone}`;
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
  const m = /^(\d{4})[-/](\d{2})[-/](\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(t ?? "");
  if (!m) {
    // Other written dates (an RSS feed's "Tue, 25 Nov 2026 14:00:00 GMT"), in the viewer's time.
    const d = t && /[a-z]{3}/i.test(t) ? new Date(t) : null;
    return d && !Number.isNaN(d.getTime()) ? { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() } : null;
  }
  return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]), ...(m[4] ? { hour: Number(m[4]), minute: Number(m[5]) } : {}) };
}

/** The newest points first (publications, recalls), at most `limit`. */
export function latest(points: LivePoint[], limit: number): LivePoint[] {
  const t = (p: LivePoint) => (p.time ? Date.parse(p.time.replace(/\//g, "-").replace(" ", "T")) : NaN);
  return [...points].sort((a, b) => (t(b) || 0) - (t(a) || 0)).slice(0, Math.max(1, limit));
}

/** Points from now on (a forecast's past hours are dropped), at most `limit`. */
export function upcoming(points: LivePoint[], limit: number, now = new Date()): LivePoint[] {
  const future = points.filter((p) => !p.time || Number.isNaN(Date.parse(p.time)) || Date.parse(p.time) + 60 * 60 * 1000 > now.getTime());
  return future.slice(0, Math.max(1, limit));
}

/** Times of day only when the feed has them: dates stamped at midnight (PubMed's) are days. */
const hasTimes = (points: LivePoint[]) => points.some((p) => { const d = timeParts(p.time); return d?.hour !== undefined && (d.hour !== 0 || d.minute !== 0); });

export function toTimeline(b: TimelineBlock, points: LivePoint[]): TimelineBlock {
  const unit: TimelineUnit = b.unit ?? (hasTimes(points) ? "time" : "day");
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
  const unit: TimelineUnit = hasTimes(points) ? "time" : "day";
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

/** "Nov 28, 2026", or the time as the feed wrote it. */
const dayOf = (p: LivePoint) => { const d = timeParts(p.time); return d ? formatDate(d, "day") : p.time ?? ""; };

/** Cards: each point's label as the heading, its line and date beneath (the newest publications). */
export function toCards(b: CardsBlock, points: LivePoint[]): CardsBlock {
  return { ...b, cards: points.map((p) => ({ heading: p.label, text: [p.text, dayOf(p)].filter(Boolean).join(" · ") })) };
}

/** Key points: "Label (line, date)". */
export function toBullets(b: BulletsBlock, points: LivePoint[]): BulletsBlock {
  return { ...b, items: points.map((p) => { const tail = [p.text, dayOf(p)].filter(Boolean).join(", "); return tail ? `${p.label} (${tail})` : p.label; }) };
}
