// Synthetic worklists for laboratory, pharmacy and radiology.
// Deterministic per site; no real data.

import { ARCHETYPES, SITES, sizeScale, type SiteId } from "@/lib/sites";
import { patients } from "./people";
import { DRUGS, LAB_TESTS } from "./reference";
import { daysAgo, daysAhead, int, pick, rng } from "./rng";

export type LabStatus = "ordered" | "collected" | "analysis" | "resulted" | "verified";
export const LAB_STATUSES: LabStatus[] = ["ordered", "collected", "analysis", "resulted", "verified"];

export interface LabOrder {
  id: string;
  specimen: string;
  patientId: string;
  test: string; // LAB_TESTS code
  priority: "routine" | "urgent";
  source: "opd" | "ward" | "er";
  orderedAt: string;
  status: LabStatus;
  value?: number;
}

/** Numeric tests the result panel can flag (range lo–hi, critical lo/hi). */
export const LAB_LIMITS: Record<string, { lo: number; hi: number; critLo?: number; critHi?: number }> = {
  HB: { lo: 12, hi: 16, critLo: 7, critHi: 20 },
  GLU: { lo: 3.9, hi: 5.5, critLo: 2.5, critHi: 25 },
  HBA1C: { lo: 4, hi: 5.7 },
  CREA: { lo: 53, hi: 106, critHi: 600 },
};

export function labFlag(test: string, v: number | undefined): "" | "L" | "H" | "LL" | "HH" {
  const lim = LAB_LIMITS[test];
  if (!lim || v === undefined || Number.isNaN(v)) return "";
  if (lim.critLo !== undefined && v <= lim.critLo) return "LL";
  if (lim.critHi !== undefined && v >= lim.critHi) return "HH";
  if (v < lim.lo) return "L";
  if (v > lim.hi) return "H";
  return "";
}

export function labOrders(site: SiteId): LabOrder[] {
  const r = rng(`lab-${site}`);
  const ps = patients(site);
  const tests = SITES[site].archetype === "A" ? LAB_TESTS.filter((t) => !["GXP", "DENGNS1", "LIPID"].includes(t.code)) : LAB_TESTS;
  return Array.from({ length: 18 }, (_, i) => {
    const test = pick(r, tests).code;
    const status = LAB_STATUSES[i % 5];
    const lim = LAB_LIMITS[test];
    const value = lim && (status === "resulted" || status === "verified")
      ? Math.round((lim.lo + (lim.hi - lim.lo) * (r() * 1.6 - 0.3)) * 10) / 10
      : undefined;
    return {
      id: `L${i + 1}`,
      specimen: `${site.slice(0, 2).toUpperCase()}${int(r, 10, 99)}-${String(int(r, 100000, 999999))}`,
      patientId: ps[int(r, 0, ps.length - 1)].id,
      test,
      priority: r() < 0.25 ? "urgent" : "routine",
      source: pick(r, ["opd", "ward", "er"] as const),
      orderedAt: daysAgo(0, int(r, 7, 14), int(r, 0, 59)),
      status,
      value,
    };
  });
}

export interface Prescription {
  id: string;
  patientId: string;
  drug: string; // DRUGS code
  dose: string;
  qty: number;
  source: "opd" | "ward" | "er";
  prescriber: string;
  at: string;
}

export function prescriptions(site: SiteId): Prescription[] {
  const r = rng(`rx-${site}`);
  const ps = patients(site);
  const out: Prescription[] = [];
  const doses = ["1 tab TID × 7 d", "1 tab OD × 30 d", "1 g IV OD × 5 d", "1 cap TID × 7 d", "2 puffs PRN", "1 tab BID × 30 d"];
  for (let i = 0; i < 10; i++) {
    out.push({
      id: `RX${1000 + i}`,
      patientId: ps[int(r, 0, ps.length - 1)].id,
      drug: pick(r, DRUGS).code,
      dose: pick(r, doses),
      qty: pick(r, [7, 14, 21, 30, 60, 5, 1]),
      source: pick(r, ["opd", "ward", "er"] as const),
      prescriber: `Dr. ${pick(r, ["Reyes", "Onchiri", "Koné", "Santos", "Mogaka", "Traoré"])}`,
      at: daysAgo(0, int(r, 7, 13), int(r, 0, 59)),
    });
  }
  // Deliberate allergy conflict for the hard-stop demo: a penicillin-allergic
  // patient prescribed amoxicillin.
  const allergic = ps.find((p) => p.allergies.includes("Penicillin")) ?? ps[0];
  out.unshift({ id: "RX0999", patientId: allergic.id, drug: "AMOX500", dose: "1 cap TID × 7 d", qty: 21, source: "opd", prescriber: "Dr. Villanueva", at: daysAgo(0, 8, 12) });
  return out;
}

export interface StockLot {
  drug: string;
  batch: string;
  onHand: number;
  reorder: number;
  expiry: string;
}

export function stock(site: SiteId): StockLot[] {
  const r = rng(`stock-${site}`);
  const scale = Math.max(0.1, sizeScale(SITES[site]));
  return DRUGS.flatMap((d) => {
    const lots = r() < 0.4 ? 2 : 1;
    return Array.from({ length: lots }, (_, k) => ({
      drug: d.code,
      batch: `B${int(r, 1000, 9999)}${String.fromCharCode(65 + k)}`,
      onHand: Math.round(int(r, 0, 4000) * scale),
      reorder: Math.round(800 * scale),
      expiry: daysAhead(k === 0 ? int(r, 20, 400) : int(r, 300, 800)),
    }));
  });
}

export interface StockMove {
  at: string;
  drug: string;
  kind: "receipt" | "dispense" | "transfer" | "adjust" | "expired";
  qty: number;
  ref: string;
}

export function stockMoves(site: SiteId): StockMove[] {
  const r = rng(`moves-${site}`);
  return Array.from({ length: 14 }, (_, i) => {
    const kind = pick(r, ["receipt", "dispense", "dispense", "dispense", "transfer", "adjust", "expired"] as const);
    const qty = kind === "receipt" ? int(r, 200, 2000) : kind === "dispense" ? -int(r, 5, 60) : kind === "transfer" ? -int(r, 50, 300) : -int(r, 1, 40);
    return {
      at: daysAgo(Math.floor(i / 3), int(r, 8, 17), int(r, 0, 59)),
      drug: pick(r, DRUGS).code,
      kind,
      qty,
      ref: kind === "receipt" ? `GRN-${int(r, 1000, 9999)}` : kind === "dispense" ? `RX${int(r, 900, 1999)}` : kind === "transfer" ? `TRF-${int(r, 100, 999)}` : `ADJ-${int(r, 10, 99)}`,
    };
  });
}

export type Modality = "XR" | "US" | "CT";
export type RadStatus = "scheduled" | "arrived" | "acquired" | "reported";

export interface RadOrder {
  id: string;
  accession: string;
  patientId: string;
  modality: Modality;
  exam: string;
  priority: "routine" | "urgent";
  status: RadStatus;
  at: string;
  indication: string;
}

const EXAMS: Record<Modality, string[]> = {
  XR: ["Chest PA", "Left wrist AP/lateral", "Pelvis AP", "Abdomen erect"],
  US: ["Obstetric, 2nd trimester", "Abdomen, complete", "Pelvis, transabdominal", "Renal"],
  CT: ["Head, plain", "Abdomen with contrast", "Chest, HRCT"],
};

export function radOrders(site: SiteId): RadOrder[] {
  const r = rng(`rad-${site}`);
  const ps = patients(site);
  const mods: Modality[] = ARCHETYPES[SITES[site].archetype].ct ? ["XR", "US", "CT"] : ["XR", "US", "XR"];
  const statuses: RadStatus[] = ["scheduled", "arrived", "acquired", "acquired", "reported"];
  return Array.from({ length: 12 }, (_, i) => {
    const modality = pick(r, mods);
    return {
      id: `R${i + 1}`,
      accession: `ACC${int(r, 100000, 999999)}`,
      patientId: ps[int(r, 0, ps.length - 1)].id,
      modality,
      exam: pick(r, EXAMS[modality]),
      priority: r() < 0.25 ? "urgent" : "routine",
      status: statuses[i % statuses.length],
      at: daysAgo(0, int(r, 7, 15), int(r, 0, 59)),
      indication: pick(r, ["Cough > 2 weeks", "Fall, wrist pain", "Abdominal pain RLQ", "Dating scan", "Headache after trauma", "Haematuria"]),
    };
  });
}
