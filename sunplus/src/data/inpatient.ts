// Synthetic inpatient data: wards and beds, medication schedules, labour
// ward and theatre lists. Deterministic per site. Changes made on screens
// (admissions, transfers, discharges) are stored as ADT events and replayed
// over this baseline by useBeds().

import { useMemo } from "react";
import { useApp } from "@/lib/store";
import type { SiteId } from "@/lib/sites";
import { ARCHETYPES, SITES } from "@/lib/sites";
import { DRUGS } from "./reference";
import { doctors, patients, type Patient } from "./people";
import { daysAgo, int, pick, rng } from "./rng";

export type WardKind = "medical" | "surgical" | "paediatric" | "maternity" | "icu" | "private" | "general";

export interface Ward { id: string; kind: WardKind; beds: number }

export type BedStatus = "occupied" | "free" | "clean" | "blocked";

export interface Bed {
  id: string;
  wardId: string;
  label: string;
  status: BedStatus;
  patientId?: string;
  admittedAt?: string;
  dx?: string; // ICD-10
  doctor?: string;
}

const SPLIT: Record<string, [WardKind, number][]> = {
  teaching: [["medical", 0.28], ["surgical", 0.22], ["paediatric", 0.14], ["maternity", 0.14], ["icu", 0.06], ["private", 0.16]],
  district: [["medical", 0.34], ["surgical", 0.22], ["paediatric", 0.22], ["maternity", 0.22]],
  clinic: [["general", 1]],
};

const DX: Record<WardKind, string[]> = {
  medical: ["J18.9", "I10", "E11.9", "A90", "I50.9", "A15.0", "N39.0", "B50.9", "I63.9"],
  surgical: ["K35.8", "K80.2", "S72.0", "T14.1"],
  paediatric: ["A09", "J18.9", "B50.9", "A90", "J45.9"],
  maternity: ["O80", "O82", "O14.1", "Z34.9"],
  icu: ["I21.9", "I63.9", "J18.9", "O14.1"],
  private: ["I10", "K80.2", "E11.9", "J18.9"],
  general: ["B50.9", "A09", "O80", "J18.9", "N39.0"],
};

export function wards(site: SiteId): Ward[] {
  const s = SITES[site];
  const split = SPLIT[s.size];
  return split.map(([kind, share]) => ({ id: `w-${kind}`, kind, beds: Math.max(4, Math.round(s.beds * share)) }));
}

const bedCache = new Map<SiteId, Bed[]>();

export function baseBeds(site: SiteId): Bed[] {
  const hit = bedCache.get(site);
  if (hit) return hit;
  const r = rng(`beds-${site}`);
  const pts = patients(site).filter((p) => !p.duplicateOf);
  const docs = doctors(site);
  const fit = (k: WardKind) => (p: Patient) =>
    k === "maternity" ? p.sex === "F" && p.age >= 16 && p.age <= 45 : k === "paediatric" ? p.age <= 12 : p.age > 12;
  const used = new Set<string>();
  const out: Bed[] = [];
  for (const w of wards(site)) {
    const pool = pts.filter(fit(w.kind));
    let pi = 0;
    for (let i = 0; i < w.beds; i++) {
      const label = `${w.kind.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(2, "0")}`;
      const roll = r();
      let status: BedStatus = roll < 0.78 ? "occupied" : roll < 0.9 ? "free" : roll < 0.96 ? "clean" : "blocked";
      let patientId: string | undefined;
      if (status === "occupied") {
        // Each patient occupies at most one bed; when the pool runs out the bed stays free.
        while (pi < pool.length && used.has(pool[pi].id)) pi++;
        if (pi < pool.length) { patientId = pool[pi].id; used.add(patientId); pi++; } else status = "free";
      }
      out.push({
        id: `${site}-${w.id}-${i + 1}`,
        wardId: w.id,
        label,
        status,
        patientId,
        admittedAt: patientId ? daysAgo(int(r, 0, 9), int(r, 7, 20)) : undefined,
        dx: patientId ? pick(r, DX[w.kind]) : undefined,
        doctor: patientId ? pick(r, docs).name : undefined,
      });
    }
  }
  bedCache.set(site, out);
  return out;
}

export interface AdtEvent {
  id?: string;
  siteId: SiteId;
  action: "admit" | "transfer" | "discharge" | "cleaned";
  bedId: string;
  toBedId?: string;
  patientId?: string;
  dx?: string;
  doctor?: string;
  at: string;
}

/** Baseline beds with this device's ADT events replayed on top. */
export function useBeds(): Bed[] {
  const app = useApp();
  const events = app.list<AdtEvent>("adt");
  return useMemo(() => {
    const beds = new Map(baseBeds(app.siteId).map((b) => [b.id, { ...b }]));
    for (const e of events.filter((x) => x.siteId === app.siteId).slice().reverse()) {
      const b = beds.get(e.bedId);
      if (!b) continue;
      if (e.action === "admit") Object.assign(b, { status: "occupied", patientId: e.patientId, admittedAt: e.at, dx: e.dx, doctor: e.doctor });
      if (e.action === "discharge") Object.assign(b, { status: "clean", patientId: undefined, admittedAt: undefined, dx: undefined, doctor: undefined });
      if (e.action === "cleaned") b.status = "free";
      if (e.action === "transfer" && e.toBedId) {
        const to = beds.get(e.toBedId);
        if (to) Object.assign(to, { status: "occupied", patientId: b.patientId, admittedAt: b.admittedAt, dx: b.dx, doctor: b.doctor });
        Object.assign(b, { status: "clean", patientId: undefined, admittedAt: undefined, dx: undefined, doctor: undefined });
      }
    }
    return [...beds.values()];
  }, [events, app.siteId]);
}

// ---------- Medications (MAR) ----------

export interface MarLine {
  code: string;
  drug: string;
  dose: string;
  route: string;
  times: string[];
  /** Needs an independent second check before it is given (insulin, heparin, MgSO4, oxytocin, opioids). */
  highRisk: boolean;
  /** Set if the drug conflicts with a recorded allergy: a hard stop on the MAR. */
  allergyClash?: string;
}

/** Drugs that need a second nurse's independent check before administration. */
export const HIGH_RISK = new Set(["INSR", "HEP5K", "MGSO4", "OXY10", "KET50"]);

const ONCE = ["08:00"];
const BD = ["08:00", "20:00"];
const TDS = ["06:00", "14:00", "22:00"];
const QID = ["00:00", "06:00", "12:00", "18:00"];

/** Which allergy (if any) a drug conflicts with. Cross-reactivity rules are simplified. */
export function allergyConflict(code: string, allergies: string[]): string | undefined {
  const has = (a: string) => allergies.some((x) => x.toLowerCase().includes(a));
  if (code === "AMOX500" && has("penicillin")) return "Penicillin";
  if (code === "ASA75" && has("aspirin")) return "Aspirin";
  return undefined;
}

/**
 * Ward medication schedule for an inpatient, driven by the admitting diagnosis,
 * the patient's chronic problems, age and allergies. Ketamine and lidocaine
 * belong to theatre and never appear on a ward chart.
 */
export function medsFor(p: { id: string; age: number; allergies: string[]; problems: string[] }, dx?: string): MarLine[] {
  const r = rng(`mar-${p.id}-${dx ?? ""}`);
  const child = p.age < 12;
  const penicillin = p.allergies.some((a) => /penicillin/i.test(a));
  const out: MarLine[] = [];
  const add = (code: string, dose: string, route: string, times: string[]) => {
    if (out.some((l) => l.code === code)) return;
    const d = DRUGS.find((x) => x.code === code);
    if (!d) return;
    const clash = allergyConflict(code, p.allergies);
    if (clash) return; // never prescribe into a known allergy
    out.push({ code, drug: d.name, dose, route, times, highRisk: HIGH_RISK.has(code) });
  };
  const paracetamol = () => add("PARA500", child ? "15 mg/kg" : "1 g (2 tabs)", "PO", QID);
  const ceftriaxone = (times = ONCE) => add("CEFT1G", child ? "50 mg/kg" : "1 g", "IV", times);

  switch (dx) {
    case "J18.9": // pneumonia
      if (child && !penicillin) add("AMOX500", "40 mg/kg/day in 3 doses", "PO", TDS);
      else ceftriaxone();
      paracetamol();
      break;
    case "A90": // dengue: fluids and paracetamol, no NSAIDs or aspirin
      add("NS1L", child ? "per weight, 8-hourly review" : "1 L over 8 h", "IV", TDS);
      paracetamol();
      break;
    case "B50.9": // falciparum malaria
      add("ART20", child ? "per weight band" : "4 tabs", "PO", BD);
      paracetamol();
      break;
    case "A15.0":
      add("RHZE", "4 tabs (weight band 55–70 kg)", "PO", ONCE);
      break;
    case "N39.0":
      if (!penicillin && r() < 0.4) add("AMOX500", "500 mg", "PO", TDS);
      else ceftriaxone();
      paracetamol();
      break;
    case "I50.9":
      add("FUROS40", "40 mg", "PO", ["08:00", "14:00"]);
      add("LOS50", "50 mg", "PO", ONCE);
      break;
    case "I63.9":
    case "I21.9":
      add("ASA75", "75 mg", "PO", ONCE);
      add("ATOR20", "40 mg (2 tabs)", "PO", ["22:00"]);
      add("HEP5K", "5,000 IU", "SC", BD);
      break;
    case "E11.9":
      add("MET500", "500 mg", "PO", BD);
      if (r() < 0.5) add("INSR", "6 units with meals (sliding scale)", "SC", ["07:00", "12:00", "18:00"]);
      break;
    case "I10":
      add("AMLO5", "5 mg", "PO", ONCE);
      add("LOS50", "50 mg", "PO", ONCE);
      break;
    case "K35.8": // appendicectomy
      ceftriaxone();
      add("METRO500", "500 mg", "IV", TDS);
      paracetamol();
      break;
    case "K80.2":
      ceftriaxone();
      paracetamol();
      break;
    case "S72.0":
      paracetamol();
      add("HEP5K", "5,000 IU", "SC", BD);
      break;
    case "T14.1":
      if (penicillin) ceftriaxone();
      else add("AMOX500", "500 mg", "PO", TDS);
      paracetamol();
      break;
    case "A09":
      add("ORS", child ? "10 mL/kg after each loose stool" : "200 mL after each loose stool", "PO", ["08:00", "12:00", "16:00", "20:00"]);
      break;
    case "J45.9":
      add("SALB100", "2 puffs via spacer", "INH", QID);
      add("PRED5", child ? "1 mg/kg" : "40 mg (8 tabs)", "PO", ONCE);
      break;
    case "O80":
      add("OXY10", "10 IU", "IM", ["06:00"]);
      add("FEFOL", "1 tab", "PO", ONCE);
      paracetamol();
      break;
    case "O82":
      ceftriaxone(["06:00"]);
      add("OXY10", "10 IU", "IV", ["06:00"]);
      add("HEP5K", "5,000 IU", "SC", ["20:00"]);
      paracetamol();
      break;
    case "O14.1": // Pritchard regimen maintenance
      add("MGSO4", "5 g (50%)", "IM", ["02:00", "06:00", "10:00", "14:00", "18:00", "22:00"]);
      add("NIFED10", "10 mg", "PO", TDS);
      break;
    case "Z34.9":
      add("FEFOL", "1 tab", "PO", ONCE);
      break;
    default:
      paracetamol();
  }

  // Chronic medicines continue in hospital.
  if (p.problems.includes("B20")) add("TDF3TC", "1 tab", "PO", ONCE);
  if (p.problems.includes("A15.0")) add("RHZE", "4 tabs (weight band 55–70 kg)", "PO", ONCE);
  if (p.problems.includes("I10") && !child) add("AMLO5", "5 mg", "PO", ONCE);
  if (p.problems.includes("E11.9") && !child) add("MET500", "500 mg", "PO", BD);
  if (p.problems.includes("E78.5") && !child) add("ATOR20", "20 mg", "PO", ["22:00"]);

  return out;
}

/** The prototype's fixed ward clock: 14:30 on TODAY. */
export const WARD_NOW = "14:30";

// ---------- Early warning score (NEWS2, scale 1) ----------

export interface Vitals { rr: number; spo2: number; o2: boolean; sbp: number; hr: number; avpu: "A" | "C" | "V" | "P" | "U"; temp: number }

export function news2(v: Vitals): { score: number; anyThree: boolean; parts: Record<string, number> } {
  const rr = v.rr <= 8 ? 3 : v.rr <= 11 ? 1 : v.rr <= 20 ? 0 : v.rr <= 24 ? 2 : 3;
  const spo2 = v.spo2 <= 91 ? 3 : v.spo2 <= 93 ? 2 : v.spo2 <= 95 ? 1 : 0;
  const o2 = v.o2 ? 2 : 0;
  const sbp = v.sbp <= 90 ? 3 : v.sbp <= 100 ? 2 : v.sbp <= 110 ? 1 : v.sbp <= 219 ? 0 : 3;
  const hr = v.hr <= 40 ? 3 : v.hr <= 50 ? 1 : v.hr <= 90 ? 0 : v.hr <= 110 ? 1 : v.hr <= 130 ? 2 : 3;
  const cns = v.avpu === "A" ? 0 : 3;
  const temp = v.temp <= 35 ? 3 : v.temp <= 36 ? 1 : v.temp <= 38 ? 0 : v.temp <= 39 ? 1 : 2;
  const parts = { rr, spo2, o2, sbp, hr, cns, temp };
  const vals = Object.values(parts);
  return { score: vals.reduce((a, b) => a + b, 0), anyThree: vals.some((x) => x === 3), parts };
}

export function baselineVitals(patientId: string): Vitals[] {
  const r = rng(`vitals-${patientId}`);
  // Realistic mix for a general ward: most patients stable, about one in
  // eight unwell (medium score), and only a few deteriorating (high score).
  const roll = r();
  const level = roll < 0.04 ? 2 : roll < 0.16 ? 1 : 0;
  return Array.from({ length: 6 }, () => ({
    rr: int(r, [14, 18, 21][level], [20, 22, 26][level]),
    spo2: int(r, [95, 94, 90][level], [99, 97, 94][level]),
    o2: level === 2 && r() < 0.6,
    sbp: int(r, [110, 104, 92][level], [145, 130, 112][level]),
    hr: int(r, [64, 84, 96][level], [92, 104, 122][level]),
    avpu: "A" as const,
    temp: Math.round(([36.3, 37.2, 37.8][level] + r() * [1.0, 1.2, 1.4][level]) * 10) / 10,
  }));
}

// ---------- Labour ward ----------

export interface Labour {
  id: string;
  patientId: string;
  gravida: number;
  para: number;
  gestation: number; // weeks
  admittedAt: string;
  /** Hours since active phase began and cervical dilatation (cm). */
  cervix: { h: number; cm: number }[];
  fhr: number;
  contractions: number; // per 10 minutes
  membranes: "intact" | "ruptured";
  risk?: string;
}

export function labourBoard(site: SiteId): Labour[] {
  const r = rng(`labour-${site}`);
  const women = patients(site).filter((p) => p.sex === "F" && p.age >= 17 && p.age <= 42 && !p.duplicateOf);
  const n = ARCHETYPES[SITES[site].archetype].laborBeds;
  return women.slice(0, n).map((p, i) => {
    const slow = i === 1; // one labour crosses the action line, for the demo
    const start = int(r, 4, 5);
    const pts: { h: number; cm: number }[] = [{ h: 0, cm: start }];
    const steps = slow ? 4 : int(r, 2, 4);
    for (let k = 1; k <= steps; k++) {
      const prev = pts[pts.length - 1];
      pts.push({ h: k * 2, cm: Math.min(10, prev.cm + (slow ? (k === 1 ? 1 : 0) : int(r, 2, 3))) });
    }
    if (slow) pts.push({ h: steps * 2 + 2, cm: pts[pts.length - 1].cm + 1 });
    return {
      id: `lab-${site}-${i + 1}`,
      patientId: p.id,
      gravida: int(r, 1, 5),
      para: 0,
      gestation: int(r, 37, 41),
      admittedAt: daysAgo(0, int(r, 2, 10), int(r, 0, 59)),
      cervix: pts,
      fhr: slow ? 168 : int(r, 120, 152),
      contractions: int(r, 2, 5),
      membranes: (r() < 0.6 ? "ruptured" : "intact") as Labour["membranes"],
      risk: i === 3 ? "O14.1" : undefined,
    };
  }).map((l) => ({ ...l, para: Math.max(0, l.gravida - 1) }));
}

/** Does any reading lie to the right of the action line (alert line + 4 h)? */
export function crossedLine(l: Labour, offsetH: number): boolean {
  const s = l.cervix[0];
  return l.cervix.some((pt) => pt.cm < 10 && pt.h > offsetH + (pt.cm - s.cm));
}

// ---------- Theatre ----------

export type CaseStatus = "scheduled" | "intheatre" | "recovery" | "done" | "cancelled";

export interface OtCase {
  id: string;
  day: number; // 0 = today
  room: string;
  start: string;
  minutes: number;
  patientId: string;
  procedure: string;
  surgeon: string;
  anaesthesia: "GA" | "spinal" | "regional" | "local";
  status: CaseStatus;
  side?: "L" | "R";
}

const PROCS: { name: string; anaes: OtCase["anaesthesia"][]; min: number; side?: boolean }[] = [
  { name: "Cesarean section", anaes: ["spinal"], min: 60 },
  { name: "Appendectomy", anaes: ["GA"], min: 75 },
  { name: "Laparoscopic cholecystectomy", anaes: ["GA"], min: 90 },
  { name: "Open reduction internal fixation, femur", anaes: ["spinal", "GA"], min: 120, side: true },
  { name: "Inguinal hernia repair", anaes: ["spinal", "local"], min: 60, side: true },
  { name: "Cataract extraction with IOL", anaes: ["local"], min: 30, side: true },
  { name: "Wound debridement", anaes: ["regional", "GA"], min: 40 },
  { name: "Thyroidectomy", anaes: ["GA"], min: 120 },
  { name: "Dilatation and curettage", anaes: ["GA", "local"], min: 30 },
];

export function theatreRooms(site: SiteId): string[] {
  const n = ARCHETYPES[SITES[site].archetype].operatingRooms;
  return n ? Array.from({ length: n }, (_, i) => `OR ${i + 1}`) : ["Minor room"];
}

export function theatreCases(site: SiteId): OtCase[] {
  const r = rng(`ot-${site}`);
  const pts = patients(site).filter((p) => p.age > 14 && !p.duplicateOf);
  const docs = doctors(site);
  const rooms = theatreRooms(site);
  const out: OtCase[] = [];
  let pi = 0;
  for (let day = 0; day < 3; day++) {
    for (const room of rooms) {
      let t = 8 * 60;
      const n = SITES[site].archetype === "A" ? 2 : int(r, 2, 4);
      for (let k = 0; k < n; k++) {
        let proc = pick(r, room === "Minor room" ? PROCS.filter((x) => x.min <= 40) : PROCS);
        const p = pts[pi++ % pts.length];
        if (proc.name.startsWith("Cesarean") && p.sex === "M") proc = PROCS[1];
        const status: CaseStatus =
          day > 0 ? "scheduled" : t < 10 * 60 ? "done" : t < 12 * 60 ? (k % 2 ? "recovery" : "intheatre") : r() < 0.1 ? "cancelled" : "scheduled";
        out.push({
          id: `ot-${site}-${day}-${room.replace(/\s/g, "")}-${k}`,
          day, room,
          start: `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`,
          minutes: proc.min,
          patientId: p.id,
          procedure: proc.name,
          surgeon: pick(r, docs).name,
          anaesthesia: pick(r, proc.anaes),
          status,
          side: proc.side ? (r() < 0.5 ? "L" : "R") : undefined,
        });
        t += proc.min + 30;
      }
    }
  }
  return out;
}

/** WHO Surgical Safety Checklist (2009), abridged item keys. */
export const WHO_CHECKLIST: Record<"signin" | "timeout" | "signout", string[]> = {
  signin: ["identity", "site", "consent", "marked", "machine", "oximeter", "allergy", "airway", "bloodloss"],
  timeout: ["team", "confirm", "antibiotic", "critical", "anaesConcerns", "sterility", "imaging"],
  signout: ["procName", "counts", "specimen", "equipment", "recovery"],
};
