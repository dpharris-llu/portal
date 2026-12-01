/**
 * Our data (a tester's suggestion, December 1, 2026): an institution's own
 * figures (Banner, Canvas, Epic, finance, a survey) as evidence. No literature
 * search will find them, but they are where a briefing's numbers come from, so
 * a page resting on them is supported, and the chain still says where each
 * number came from: the system, the report, who owns it and when it was pulled.
 * Aggregate figures only: never anything that could identify a student,
 * patient or employee.
 */
import type { NewFact, NewSource } from "@/knowledge/repo";

export interface OurDataset {
  /** The report or dataset: "Students at Risk report". */
  name: string;
  /** Where the numbers live: "Banner (SQL warehouse), Canvas Data 2". */
  system: string;
  /** Who owns it: "Office of Educational Effectiveness". */
  owner: string;
  /** When the figures were pulled, YYYY-MM-DD (optional). */
  pulled: string;
  /** What to keep in mind: "Fall 2026, Canvas data as of Nov 29". */
  caveat: string;
  organization: string;
}

const day = (iso: string) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");

/** The source record: kind "data", typed by the author, with a citation a reference list can use. */
export function ourDataSource(d: OurDataset): NewSource {
  const name = d.name.trim();
  const system = d.system.trim();
  const owner = d.owner.trim();
  const org = d.organization.trim() || "Loma Linda University";
  const citation = [`${org}. ${name} [institutional data].`, system ? `${system}.` : "", owner ? `${owner};` : "", d.pulled ? `data pulled ${d.pulled}.` : "", "Aggregate figures."].filter(Boolean).join(" ").replace(/;\s*Aggregate/, ". Aggregate");
  return {
    kind: "data",
    origin: "yours",
    access: "typed",
    title: name,
    // "Students at Risk report (Banner), Nov 29, 2026": the first system named, without its details.
    short: [name, system && `(${system.split(",")[0].replace(/\s*\(.*\)/, "").trim()})`, d.pulled && day(d.pulled)].filter(Boolean).join(" ").replace(/\) /, "), "),
    citation,
    year: d.pulled ? d.pulled.slice(0, 4) : null,
    design: system ? `Institutional data: ${system}` : "Institutional data",
    sample: d.caveat.trim() || null,
    ids: { scope: "institutional", ...(system ? { system } : {}), ...(owner ? { owner } : {}), ...(d.pulled ? { pulled: d.pulled } : {}) },
    annotation: [`${org}'s own data${owner ? `, owned by ${owner}` : ""}${d.pulled ? `, pulled ${day(d.pulled)}` : ""}.`, d.caveat.trim()].filter(Boolean).join(" "),
  };
}

/** One figure a line: "277 students flagged Urgent, Fall 2026". Blank lines and bullets are tidied away. */
export function figuresFrom(text: string): NewFact[] {
  return text
    .split(/\n+/)
    .map((l) => l.replace(/^\s*[-•*·]\s*/, "").trim())
    .filter((l) => l.length >= 3)
    .slice(0, 50)
    .map((l) => ({ kind: "finding" as const, text: l, quote: null, checked: false }));
}

/** Is this one of our own datasets? */
export const isOurData = (s: { kind: string; ids?: Record<string, string> }) => s.kind === "data" && s.ids?.scope === "institutional";

/**
 * A plain check for what must not be typed in: things that look like a
 * student, patient or employee identifier (an ID number, an email address, a
 * medical record number, a date of birth). It can't catch everything; the
 * author confirms the figures are aggregate.
 */
export function looksIdentifying(text: string): string | null {
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) return "an email address";
  if (/\b(MRN|medical record|DOB|date of birth|SSN|banner id|student id)\b/i.test(text)) return "a record identifier";
  if (/\b\d{3}-\d{2}-\d{4}\b/.test(text)) return "a social security number";
  if (/\b[A-Z]?\d{7,10}\b/.test(text)) return "an ID number";
  return null;
}

/**
 * The figures already on a page, one a line, to start the Our data box: a big
 * number with its label, cards with a number, bullets and text with a number,
 * table rows. The author removes what isn't from their data.
 */
export function figuresOnPage(blocks: import("@/model/types").Block[]): string[] {
  const has = (s: string) => /\d/.test(s);
  const out: string[] = [];
  const add = (s: string) => {
    const t = s.replace(/\s+/g, " ").trim();
    if (t && has(t) && !out.includes(t)) out.push(t);
  };
  for (const b of blocks) {
    if (b.type === "stat") add(`${b.value} ${b.label}`);
    else if (b.type === "cards") for (const c of b.cards) add([c.value, c.label, c.heading, c.text].filter(Boolean).join(" "));
    else if (b.type === "bullets") b.items.forEach(add);
    else if (b.type === "text") b.text.split(/(?<=[.;])\s+/).forEach(add);
    else if (b.type === "table") for (const r of b.rows) add(`${r[0]}: ${r.slice(1).map((c, i) => (b.header[i + 1] ? `${c} ${b.header[i + 1].toLowerCase()}` : c)).join(", ")}`);
  }
  return out.slice(0, 20);
}
