// Synthetic clinical data: outpatient queue, emergency board, encounters,
// results, vitals and medications. Deterministic per site and patient.

import { SITES, type SiteId } from "@/lib/sites";
import { daysAgo, int, pick, rng } from "./rng";
import { doctors, patients, type Patient } from "./people";
import { DRUGS, LAB_TESTS } from "./reference";

export type Clinic = "gen" | "ped" | "obg" | "med" | "life";
export const CLINICS: Clinic[] = ["gen", "ped", "obg", "med", "life"];

export type QueueStatus = "waiting" | "triaged" | "consult" | "done";

export interface QueueEntry {
  id: string;
  patientId: string;
  clinic: Clinic;
  ticket: string;
  arrived: string; // ISO
  waitMin: number;
  status: QueueStatus;
  doctor: string;
  complaint: string;
}

const COMPLAINTS = ["Fever", "Cough", "Headache", "Follow-up: hypertension", "Follow-up: diabetes", "Prenatal check", "Abdominal pain", "Rash", "Joint pain", "Well-child visit", "Lifestyle program review"];

export function opdQueue(site: SiteId): QueueEntry[] {
  const r = rng(`opd-${site}`);
  const ps = patients(site);
  const docs = doctors(site);
  const statuses: QueueStatus[] = ["done", "done", "done", "consult", "consult", "triaged", "triaged", "triaged", "waiting", "waiting", "waiting", "waiting"];
  return Array.from({ length: 22 }, (_, i) => {
    const p = ps[(i * 7) % 48];
    let clinic: Clinic = pick(r, CLINICS);
    if (p.age < 13) clinic = "ped";
    if (clinic === "obg" && p.sex === "M") clinic = "gen";
    const status = statuses[i % statuses.length];
    const hour = 7 + Math.floor(i / 3);
    const minute = (i * 13) % 60;
    return {
      id: `q${i + 1}`,
      patientId: p.id,
      clinic,
      ticket: `${clinic.toUpperCase().slice(0, 1)}-${String(i + 1).padStart(3, "0")}`,
      arrived: daysAgo(0, hour, minute),
      waitMin: status === "done" ? int(r, 10, 40) : int(r, 5, 95),
      status,
      doctor: docs[i % docs.length].name,
      complaint: clinic === "obg" ? "Prenatal check" : clinic === "ped" ? pick(r, ["Fever", "Cough", "Well-child visit", "Rash"]) : clinic === "life" ? "Lifestyle program review" : pick(r, COMPLAINTS),
    };
  });
}

/** Emergency triage colours (South African Triage Scale). */
export type Triage = "red" | "orange" | "yellow" | "green" | "blue";
export const TRIAGE: Triage[] = ["red", "orange", "yellow", "green", "blue"];
export const TRIAGE_COLOR: Record<Triage, string> = {
  red: "#c62828", orange: "#ef6c00", yellow: "#f9a825", green: "#2e7d32", blue: "#1f5aa6",
};
/** Target time to be seen, in minutes. */
export const TRIAGE_TARGET: Record<Triage, number> = { red: 0, orange: 10, yellow: 60, green: 240, blue: 0 };

export type ErStatus = "triage" | "resus" | "assess" | "obs" | "dispo";
export type Disposition = "" | "admit" | "discharge" | "transfer" | "theatre";

export interface ErEntry {
  id: string;
  patientId?: string;
  label?: string; // for unknown patients
  triage: Triage;
  complaint: string;
  arrived: string;
  minutes: number;
  status: ErStatus;
  bay: string;
  disposition: Disposition;
}

const ER_COMPLAINTS: Record<Triage, string[]> = {
  red: ["Chest pain, diaphoretic", "Road traffic accident, GCS 9", "Eclamptic seizure"],
  orange: ["Shortness of breath", "High fever, child, lethargic", "Severe abdominal pain"],
  yellow: ["Laceration, forearm", "Dengue warning signs", "Suspected fracture, wrist"],
  green: ["Sprained ankle", "Mild fever", "Minor burn"],
  blue: ["Dead on arrival"],
};

export function erBoard(site: SiteId): ErEntry[] {
  const r = rng(`er-${site}`);
  const ps = patients(site);
  const tri: Triage[] = ["red", "orange", "orange", "yellow", "yellow", "yellow", "green", "green", "green", "orange", "yellow"];
  const st: ErStatus[] = ["resus", "assess", "obs", "assess", "triage", "obs", "dispo", "triage", "assess", "triage", "dispo"];
  const dispo: Disposition[] = ["theatre", "", "admit", "", "", "", "discharge", "", "", "", "admit"];
  return tri.map((triage, i) => {
    const minutes = int(r, 4, 210);
    return {
      id: `er${i + 1}`,
      patientId: i === 2 ? undefined : ps[(i * 5 + 3) % 48].id,
      label: i === 2 ? "Unknown male, ~30 y" : undefined,
      triage,
      complaint: pick(r, ER_COMPLAINTS[triage]),
      arrived: daysAgo(0, 13 - Math.floor(minutes / 60), 60 - (minutes % 60) === 60 ? 0 : 60 - (minutes % 60)),
      minutes,
      status: st[i],
      bay: triage === "red" ? "Resus 1" : `Bay ${i + 1}`,
      disposition: dispo[i],
    };
  });
}

export interface Encounter {
  id: string;
  at: string;
  type: "opd" | "er" | "ipd" | "tele" | "outreach";
  clinician: string;
  dept: string;
  diagnosis: string; // ICD-10
  note: string;
}

export interface Vitals { at: string; sys: number; dia: number; pulse: number; temp: number; spo2: number; weight: number }
export interface Result { at: string; test: string; value: string; unit?: string; range?: string; flag: "" | "H" | "L" }
export interface Med { code: string; name: string; dose: string; since: string }

export interface ChartData { encounters: Encounter[]; vitals: Vitals[]; results: Result[]; meds: Med[] }

const SAMPLE_NOTES = [
  "Stable. Continue current management. Counselled on diet and exercise.",
  "Improving. Review results at next visit.",
  "Presented with fever for 3 days. No danger signs. Treated as outpatient.",
  "Routine follow-up. Adherence good.",
];

export function chartData(site: SiteId, p: Patient): ChartData {
  const r = rng(`chart-${site}-${p.id}`);
  const docs = doctors(site);
  const n = int(r, 3, 7);
  const dx = p.problems.length ? p.problems : ["Z00.0"];
  const encounters: Encounter[] = Array.from({ length: n }, (_, i) => ({
    id: `e${i}`,
    at: daysAgo(i * int(r, 20, 70) + int(r, 0, 5)),
    type: i === 2 ? "er" : i === 4 ? "ipd" : i === 3 && SITES[site].archetype !== "A" ? "tele" : "opd",
    clinician: pick(r, docs).name,
    dept: pick(r, ["Outpatient", "Internal medicine", "Family medicine"]),
    diagnosis: dx[i % dx.length],
    note: pick(r, SAMPLE_NOTES),
  }));
  const hypertensive = p.problems.includes("I10");
  const vitals: Vitals[] = Array.from({ length: 8 }, (_, i) => ({
    at: daysAgo((7 - i) * 30),
    sys: (hypertensive ? 162 - i * 3 : 118) + int(r, -6, 6),
    dia: (hypertensive ? 98 - i * 2 : 76) + int(r, -4, 4),
    pulse: int(r, 64, 92),
    temp: 36.4 + int(r, 0, 8) / 10,
    spo2: int(r, 95, 99),
    weight: Math.max(8, (p.age < 13 ? 10 + p.age * 3 : 62) + int(r, -2, 2) - (p.problems.includes("E66.0") ? -18 + i : 0)),
  }));
  const tests = ["HB", "GLU", "CREA", p.problems.includes("E11.9") ? "HBA1C" : "UA", "LIPID"];
  const results: Result[] = tests.flatMap((code, i) => {
    const t = LAB_TESTS.find((x) => x.code === code)!;
    let value = "Normal";
    let flag: Result["flag"] = "";
    if (code === "HB") { const v = int(r, 95, 150) / 10; value = v.toFixed(1); if (v < 12) flag = "L"; }
    if (code === "GLU") { const v = (p.problems.includes("E11.9") ? int(r, 70, 120) : int(r, 42, 58)) / 10; value = v.toFixed(1); if (v > 5.5) flag = "H"; }
    if (code === "HBA1C") { const v = int(r, 62, 92) / 10; value = v.toFixed(1); if (v >= 5.7) flag = "H"; }
    if (code === "CREA") { const v = p.problems.includes("N18.5") ? int(r, 480, 720) : int(r, 60, 105); value = String(v); if (v > 106) flag = "H"; }
    return [{ at: daysAgo(i * 9 + 2), test: t.name, value, unit: t.unit, range: t.range, flag }];
  });
  const meds: Med[] = [];
  // Chronic medicines started months to years ago; time-limited courses (TB: 6 months) recently.
  const add = (code: string, dose: string, sinceDays: [number, number] = [60, 700]) => {
    const d = DRUGS.find((x) => x.code === code)!;
    if (p.allergies.some((a) => (code === "AMOX500" && /penicillin/i.test(a)) || (code === "ASA75" && /aspirin/i.test(a)))) return;
    meds.push({ code, name: d.name, dose, since: daysAgo(int(r, sinceDays[0], sinceDays[1])) });
  };
  if (p.problems.includes("I10")) add("AMLO5", "1 tab once daily");
  if (p.problems.includes("E11.9")) add("MET500", "1 tab twice daily");
  if (p.problems.includes("E78.5")) add("ATOR20", "1 tab at night");
  if (p.problems.includes("J45.9")) add("SALB100", "2 puffs as needed");
  if (p.problems.includes("B20")) add("TDF3TC", "1 tab once daily");
  if (p.problems.includes("A15.0")) add("RHZE", "4 tabs once daily (intensive phase)", [10, 55]);
  return { encounters, vitals, results, meds };
}
