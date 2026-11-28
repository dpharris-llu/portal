/**
 * Presentation types (spec F-148): what kind of talk it is. The type shapes
 * the outline Claude suggests and sets the default pace (minutes per page),
 * which with the minutes gives the time budget. The author can change both.
 * Sermons and Bible studies come later.
 */

export type PresentationKind = "lecture" | "conference" | "briefing" | "workshop";

export type PresentationType = {
  id: PresentationKind;
  name: string;
  /** When to choose it, in a few words. */
  blurb: string;
  /** The typical shape of the talk, in order: the outline's starting point. */
  shape: string[];
  /** Default minutes per page. */
  pace: number;
  /** Examples for the form. */
  purposeHint: string;
  audienceHint: string;
};

export const PRESENTATION_TYPES: PresentationType[] = [
  {
    id: "lecture",
    name: "Lecture",
    blurb: "Teaching a class or a continuing-education session",
    shape: ["Objectives", "Content in sections", "Knowledge checks after key sections", "Summary"],
    pace: 1,
    purposeHint: "Students can explain how weekly rest affects burnout",
    audienceHint: "Second-year nursing students",
  },
  {
    id: "conference",
    name: "Conference talk",
    blurb: "Presenting your work or a review at a meeting",
    shape: ["Hook", "Background", "What we did", "What we found", "So what", "References"],
    pace: 1,
    purposeHint: "Show that protected rest lowered burnout in our unit",
    audienceHint: "Nurse leaders at a regional conference",
  },
  {
    id: "briefing",
    name: "Board briefing",
    blurb: "Bringing a decision to leaders",
    shape: ["The ask, first", "Why it matters", "Options", "Recommendation", "Decision needed"],
    pace: 2,
    purposeHint: "Get approval to fund protected rest for clinicians",
    audienceHint: "Hospital board of trustees",
  },
  {
    id: "workshop",
    name: "Workshop",
    blurb: "Hands-on learning, with activities",
    shape: ["Objectives", "Short teaching", "Activity", "Debrief", "Repeat for each skill"],
    pace: 1.5,
    purposeHint: "Managers leave with a rest plan for their team",
    audienceHint: "Department managers",
  },
];

export const typeOf = (kind: string | null | undefined): PresentationType => PRESENTATION_TYPES.find((t) => t.id === kind) ?? PRESENTATION_TYPES[0];

/** Minutes per page: the author's, or the type's default. */
export const paceOf = (p: { kind?: string | null; pace?: number | string | null }): number => {
  const own = Number(p.pace);
  return own > 0 ? own : typeOf(p.kind).pace;
};

/** "1 minute", "1½ minutes", "2 minutes". */
export function minutesWord(n: number): string {
  const whole = Math.floor(n);
  const half = n - whole >= 0.25 && n - whole < 0.75;
  const shown = half ? `${whole || ""}½` : String(Math.round(n));
  const one = half ? whole === 0 : Math.round(n) === 1;
  return `${shown} minute${one ? "" : "s"}`;
}

/** About how many pages fit: the time budget in pages. Null without minutes. */
export function pageBudget(p: { minutes?: number | null; kind?: string | null; pace?: number | string | null }): number | null {
  if (!p.minutes || p.minutes <= 0) return null;
  return Math.max(1, Math.round(p.minutes / paceOf(p)));
}

/** "20 minutes at about 2 minutes a page: about 10 pages." */
export function describeBudget(p: { minutes?: number | null; kind?: string | null; pace?: number | string | null }): string {
  const pages = pageBudget(p);
  if (pages === null) return `About ${minutesWord(paceOf(p))} a page. Add the minutes to see how many pages fit.`;
  return `${p.minutes} minutes at about ${minutesWord(paceOf(p))} a page: about ${pages} page${pages === 1 ? "" : "s"}.`;
}
