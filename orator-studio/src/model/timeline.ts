/**
 * Dates on a timeline: built from parts (year; month, day, hour and minute
 * optional), shown only as precisely as given, and placed to scale.
 */
import type { TimelineBlock, TimelineDate, TimelineUnit } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
type Event = TimelineBlock["events"][number];

/** The moment a date stands for (its start), in milliseconds, for spacing to scale. A time alone sits on one shared day. */
export const dateValue = (d: TimelineDate) => Date.UTC(d.year ?? 2000, (d.month ?? 1) - 1, d.day ?? 1, d.hour ?? 0, d.minute ?? 0);

const time = (d: TimelineDate) => {
  if (d.hour === undefined) return "";
  const h = d.hour % 12 === 0 ? 12 : d.hour % 12;
  return `${h}:${String(d.minute ?? 0).padStart(2, "0")} ${d.hour < 12 ? "AM" : "PM"}`;
};

/** The date as the timeline's points are: "2019", "Mar 2026", "Mar 15" or "Mar 15, 2026", "2:30 PM", "Mar 15, 2:30 PM". */
export function formatDate(d: TimelineDate, unit?: TimelineUnit): string {
  const u = unit ?? unitOf(d);
  const day = d.month ? `${MONTHS[d.month - 1]}${d.day ? ` ${d.day}` : ""}` : "";
  switch (u) {
    case "time":
      return time(d);
    case "year":
      return d.year ? String(d.year) : "";
    case "month":
      return [d.month ? MONTHS[d.month - 1] : "", d.year ?? ""].filter(Boolean).join(" ");
    case "day":
      return d.year ? `${day}, ${d.year}` : day;
    case "datetime":
      return [d.year ? `${day}, ${d.year}` : day, time(d)].filter(Boolean).join(", ");
  }
}

/** The finest part a date has. */
export const unitOf = (d: TimelineDate): TimelineUnit => (d.hour !== undefined ? (d.day ? "datetime" : "time") : d.day ? "day" : d.month ? "month" : "year");

/** A written date read into parts: 2019, Q3 2026, Mar 2026, March 15, 2026, 2026-03-15, 2026-03-15 14:30. Null when it isn't a date. */
export function parseWhen(s: string | undefined): TimelineDate | null {
  const t = (s ?? "").trim();
  if (!t) return null;
  let m = /^(\d{4})$/.exec(t);
  if (m) return { year: Number(m[1]) };
  m = /^q([1-4])\s*[-/ ]?\s*(\d{4})$/i.exec(t);
  if (m) return { year: Number(m[2]), month: (Number(m[1]) - 1) * 3 + 1 };
  m = /^(\d{1,2}):(\d{2})\s*([ap])?\.?m?\.?$/i.exec(t);
  if (m) {
    const h = Number(m[1]);
    return { hour: m[3] ? (h % 12) + (/p/i.test(m[3]) ? 12 : 0) : h, minute: Number(m[2]) };
  }
  m = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?(?:[ T](\d{1,2}):(\d{2}))?$/.exec(t);
  if (m) return { year: Number(m[1]), month: Number(m[2]), ...(m[3] ? { day: Number(m[3]) } : {}), ...(m[4] ? { hour: Number(m[4]), minute: Number(m[5]) } : {}) };
  m = /^([A-Za-z]{3})[A-Za-z]*\.?\s+(\d{1,2})$/.exec(t);
  const md = m ? MONTHS.findIndex((x) => x.toLowerCase() === m![1].toLowerCase()) : -1;
  if (m && md >= 0) return { month: md + 1, day: Number(m[2]) };
  m = /^([A-Za-z]{3})[A-Za-z]*\.?\s+(?:(\d{1,2}),?\s+)?(\d{4})$/.exec(t);
  const month = m ? MONTHS.findIndex((x) => x.toLowerCase() === m![1].toLowerCase()) : -1;
  if (m && month >= 0) return { year: Number(m[3]), month: month + 1, ...(m[2] ? { day: Number(m[2]) } : {}) };
  return null;
}

/** An event's date, given in parts or written in its label. */
export const eventDate = (e: Event): TimelineDate | null => e.date ?? parseWhen(e.when);

/** What shows above an event's marker: its date as the timeline's points are, else its written label. */
export function eventWhen(e: Event, unit?: TimelineUnit): string {
  return e.date ? formatDate(e.date, unit) || e.when || "" : e.when ?? "";
}
