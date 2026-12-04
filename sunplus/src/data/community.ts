// Synthetic data for whole-person care (lifestyle medicine, chaplaincy) and
// community health (outreach camps, telemedicine). Deterministic per site.

import type { SiteId } from "@/lib/sites";
import { patients, staff, type Patient } from "./people";
import { daysAgo, daysAhead, int, pick, rng } from "./rng";

export type Programme = "diabetes" | "hypertension" | "weight" | "smoking";

export const NEWSTART = ["N", "E", "W", "S", "T", "A", "R", "T2"] as const;
export type Principle = (typeof NEWSTART)[number];

export interface Enrolment {
  patientId: string;
  programme: Programme;
  started: string;
  week: number; // current week of a 12-week plan
  /** Adherence 0–100 per NEWSTART principle, latest check-in. */
  adherence: Record<Principle, number>;
  weight: number[]; // kg, weekly
  systolic: number[]; // mmHg, weekly
  hba1c: number[]; // %, monthly
}

function programmeFor(p: Patient): Programme | null {
  if (p.problems.includes("E11.9")) return "diabetes";
  if (p.problems.includes("I10")) return "hypertension";
  if (p.problems.includes("E66.0") || p.problems.includes("E78.5")) return "weight";
  if (p.problems.includes("Z72.0")) return "smoking";
  return null;
}

export function enrolments(site: SiteId): Enrolment[] {
  const r = rng(`life-${site}`);
  return patients(site)
    .filter((p) => !p.duplicateOf && p.age >= 18)
    .map((p) => ({ p, prog: programmeFor(p) }))
    .filter((x): x is { p: Patient; prog: Programme } => x.prog !== null)
    .slice(0, 10)
    .map(({ p, prog }) => {
      const week = int(r, 2, 12);
      let w = int(r, 68, 102);
      let s = int(r, 140, 168);
      const weight: number[] = [];
      const systolic: number[] = [];
      for (let i = 0; i < week; i++) {
        weight.push(Math.round(w * 10) / 10);
        systolic.push(s);
        w -= r() * 0.9;
        s -= int(r, -1, 4);
      }
      const h0 = prog === "diabetes" ? 7.5 + r() * 2 : 5.6 + r() * 0.6;
      const hba1c = Array.from({ length: Math.max(2, Math.ceil(week / 4)) }, (_, i) => Math.round((h0 - i * (prog === "diabetes" ? 0.45 : 0.1)) * 10) / 10);
      const adherence = Object.fromEntries(NEWSTART.map((k) => [k, int(r, 35, 100)])) as Record<Principle, number>;
      return { patientId: p.id, programme: prog, started: daysAgo(week * 7), week, adherence, weight, systolic, hba1c };
    });
}

export interface CourseSession {
  id: string;
  titleKey: string;
  when: string;
  facilitator: string;
  enrolled: number;
  capacity: number;
}

export function courseSessions(site: SiteId): CourseSession[] {
  const r = rng(`course-${site}`);
  const people = staff(site);
  const fac = (role: string) => people.find((s) => s.role === role)?.name ?? people[0].name;
  const spec: [string, number, number, string][] = [
    ["life.class.cooking", 1, 16, "Doctor"],
    ["life.class.course", 2, 18, "Doctor"],
    ["life.class.walk", 3, 6, "Nurse"],
    ["life.class.stress", 4, 17, "Chaplain"],
    ["life.class.course", 9, 18, "Doctor"],
  ];
  return spec.map(([titleKey, d, h, role], i) => {
    const capacity = int(r, 15, 30);
    return { id: `cs${i}`, titleKey, when: daysAhead(d, h), facilitator: fac(role), enrolled: int(r, 6, capacity), capacity };
  });
}

export type VisitType = "prayer" | "counselling" | "endOfLife" | "family" | "bibleStudy";

export interface ChapVisit {
  id: string;
  patientId: string;
  type: VisitType;
  at: string;
  chaplain: string;
  note: string;
  ward: string;
}

export interface ChapReferral {
  id: string;
  patientId: string;
  from: string;
  reason: string;
  ward: string;
  at: string;
  urgent: boolean;
}

const WARDS = ["Medical", "Surgical", "Maternity", "Pediatric", "ICU"];

export function chaplaincy(site: SiteId): { referrals: ChapReferral[]; visits: ChapVisit[] } {
  const r = rng(`chap-${site}`);
  const people = staff(site);
  const chaplain = people.find((s) => s.role === "Chaplain")?.name ?? "Chaplain";
  const nurses = people.filter((s) => s.role === "Nurse" || s.role === "Doctor");
  const consenting = patients(site).filter((p) => p.consent.spiritualCare && !p.duplicateOf);
  const reasons = ["chap.reason.anxiety", "chap.reason.diagnosis", "chap.reason.family", "chap.reason.request", "chap.reason.palliative"];
  const referrals = consenting.slice(0, 6).map((p, i) => ({
    id: `cr${i}`,
    patientId: p.id,
    from: pick(r, nurses).name,
    reason: pick(r, reasons),
    ward: pick(r, WARDS),
    at: daysAgo(0, int(r, 7, 11), int(r, 0, 59)),
    urgent: r() < 0.25,
  }));
  const types: VisitType[] = ["prayer", "counselling", "endOfLife", "family", "bibleStudy"];
  const visits = consenting.slice(6, 14).map((p, i) => ({
    id: `cv${i}`,
    patientId: p.id,
    type: pick(r, types),
    at: daysAgo(int(r, 0, 6), int(r, 8, 17)),
    chaplain,
    note: pick(r, ["chap.note.1", "chap.note.2", "chap.note.3"]),
    ward: pick(r, WARDS),
  }));
  return { referrals, visits };
}

export interface Camp {
  id: string;
  village: string;
  when: string;
  team: string[];
  services: string[]; // message keys
  expected: number;
}

const VILLAGES: Record<SiteId, string[]> = {
  manila: ["Barangay San Isidro, Rodriguez", "Sitio Malinis, Tanay", "Barangay Bagong Silang, Caloocan", "Isla Puting Bato, Tondo"],
  kisii: ["Nyakoe village", "Ibeno market center", "Bomorenda church grounds", "Gesusu primary school"],
  kisumu: ["Kadibo village", "Kajulu hills", "Nyang'oma market", "Seme church grounds"],
  cebu: ["Barangay Pung-ol, Sibonga", "Sitio Kalunasan, Cebu City", "Barangay Tabunok, Talisay", "Olango Island"],
  bouake: ["Village de Kongodékro", "Quartier Sokoura", "Village de Lokapli", "Marché de Djébonoua"],
};

export function camps(site: SiteId): Camp[] {
  const r = rng(`camps-${site}`);
  const people = staff(site);
  return VILLAGES[site].map((village, i) => ({
    id: `camp${i}`,
    village,
    when: daysAhead(2 + i * 6, 8),
    team: [pick(r, people.filter((s) => s.role === "Doctor")).name, pick(r, people.filter((s) => s.role === "Nurse")).name, pick(r, people.filter((s) => s.role !== "Doctor" && s.role !== "Nurse")).name],
    services: ["out.svc.bp", "out.svc.glucose", "out.svc.nutrition", ...(i % 2 ? ["out.svc.anc"] : ["out.svc.health"])],
    expected: int(r, 60, 240),
  }));
}

export type TeleStatus = "scheduled" | "live" | "completed";

export interface TeleSession {
  id: string;
  patientId: string;
  specialty: string; // message key
  consultant: string;
  at: string;
  status: TeleStatus;
  mode: "video" | "audio" | "storeForward";
  question: string; // message key
}

export function teleSessions(site: SiteId): TeleSession[] {
  const r = rng(`tele-${site}`);
  const ps = patients(site).filter((p) => !p.duplicateOf);
  const specs: [string, string][] = [
    ["tele.spec.cardio", "tele.q.cardio"],
    ["tele.spec.derm", "tele.q.derm"],
    ["tele.spec.onco", "tele.q.onco"],
    ["tele.spec.neuro", "tele.q.neuro"],
    ["tele.spec.paeds", "tele.q.paeds"],
    ["tele.spec.radio", "tele.q.radio"],
  ];
  const consultants = ["Dr. A. Whitfield", "Dr. M. Okafor", "Dr. L. Chen", "Dr. R. Silva", "Dr. S. Patel", "Dr. H. Moreau"];
  const statuses: TeleStatus[] = ["live", "scheduled", "scheduled", "completed", "completed", "scheduled"];
  return specs.map(([specialty, question], i) => ({
    id: `tm${i}`,
    patientId: ps[(i * 7 + 2) % ps.length].id,
    specialty,
    consultant: consultants[i],
    at: statuses[i] === "completed" ? daysAgo(int(r, 1, 6), int(r, 9, 15)) : statuses[i] === "live" ? daysAgo(0, 10) : daysAhead(int(r, 0, 5), int(r, 9, 15)),
    status: statuses[i],
    mode: i === 1 ? "storeForward" : i === 4 ? "audio" : "video",
    question,
  }));
}
