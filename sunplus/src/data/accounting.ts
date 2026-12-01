// Synthetic patient-accounting data: open accounts with charge lines,
// deposits, claims and a cashier shift. Deterministic per site.

import type { SiteId, SiteProfile } from "@/lib/sites";
import { SITES } from "@/lib/sites";
import type { CurrencyCode, Money } from "@/lib/money";
import { convert } from "@/lib/money";
import { patients, type Patient } from "./people";
import { DRUGS, LAB_TESTS, SERVICES, localPrice } from "./reference";
import { daysAgo, int, pick, rng } from "./rng";

export interface ChargeLine {
  id: string;
  date: string;
  code: string;
  description: string;
  category: string;
  qty: number;
  unit: Money;
  /** Many medical services are VAT-exempt; supplies and some items are not. */
  vatExempt: boolean;
}

export interface Deposit {
  id: string;
  date: string;
  receipt: string;
  amount: Money;
  tender: string;
}

export type EncounterType = "OPD" | "IPD" | "ER";

export interface Account {
  id: string;
  patientId: string;
  encounter: string;
  type: EncounterType;
  admitted: string;
  diagnosis: string; // ICD-10
  payer: string;
  /** Secondary payer, e.g. an HMO or employer after the national insurer. */
  secondary?: string;
  lines: ChargeLine[];
  deposits: Deposit[];
}

/** National insurer case rates (fixed amounts per diagnosis), USD reference. */
const CASE_RATE_USD: Record<string, number> = {
  "J18.9": 270, "A90": 280, "O80": 110, "O82": 330, "K35.8": 420, "I10": 160,
  "E11.9": 180, "A09": 105, "N39.0": 95, "B50.9": 90, "I21.9": 640,
};

export function nationalInsurer(site: SiteProfile): string {
  return site.id === "manila" ? "PhilHealth" : site.id === "kisii" ? "SHA (national insurance)" : "CMU (couverture maladie universelle)";
}

export function caseRate(site: SiteProfile, icd: string): Money {
  return { amount: localPrice(CASE_RATE_USD[icd] ?? 80, site.baseCurrency), currency: site.baseCurrency };
}

export function receiptPrefix(site: SiteId): string {
  return site === "manila" ? "OR" : site === "kisii" ? "RCT" : "REC";
}

const DX = ["J18.9", "A90", "O80", "O82", "K35.8", "I10", "E11.9", "A09", "N39.0", "B50.9"];

const accCache = new Map<SiteId, Account[]>();

export function accounts(siteId: SiteId): Account[] {
  const hit = accCache.get(siteId);
  if (hit) return hit;
  const site = SITES[siteId];
  const cur = site.baseCurrency;
  const r = rng(`accounts-${siteId}`);
  const ps = patients(siteId).filter((p) => !p.duplicateOf);
  const out: Account[] = [];
  for (let i = 0; i < 14; i++) {
    const p = ps[(i * 3 + 1) % ps.length];
    const type: EncounterType = i % 3 === 0 ? "OPD" : i % 3 === 1 ? "IPD" : "ER";
    const dx = type === "OPD" ? pick(r, ["I10", "E11.9", "N39.0", "A09"]) : p.sex === "F" && p.age > 17 && p.age < 45 && r() < 0.5 ? pick(r, ["O80", "O82"]) : pick(r, DX.filter((d) => !d.startsWith("O")));
    const stay = type === "IPD" ? int(r, 2, 6) : 0;
    const admitted = daysAgo(stay + int(r, 0, 3), int(r, 7, 18));
    const lines: ChargeLine[] = [];
    let n = 0;
    const add = (code: string, description: string, category: string, qty: number, usd: number, vatExempt: boolean, currency: CurrencyCode = cur) => {
      n += 1;
      lines.push({
        id: `${siteId}-a${i}-l${n}`, date: admitted, code, description, category, qty,
        unit: { amount: currency === cur ? localPrice(usd, cur) : usd, currency }, vatExempt,
      });
    };
    const cons = type === "ER" ? SERVICES.find((s) => s.code === "ER-FEE")! : pick(r, SERVICES.filter((s) => s.category === "consult" && s.code !== "ER-FEE"));
    add(cons.code, cons.name, "consult", 1, cons.usd, true);
    if (type === "IPD") {
      const room = r() < 0.3 ? SERVICES.find((s) => s.code === "ROOM-P")! : SERVICES.find((s) => s.code === "ROOM-W")!;
      add(room.code, room.name, "room", stay, room.usd, true);
      if (dx === "O80") { const s = SERVICES.find((x) => x.code === "NSD")!; add(s.code, s.name, "procedure", 1, s.usd, true); }
      if (dx === "O82") { const s = SERVICES.find((x) => x.code === "CS")!; add(s.code, s.name, "procedure", 1, s.usd, true); }
      if (dx === "K35.8") { const s = SERVICES.find((x) => x.code === "APPY")!; add(s.code, s.name, "procedure", 1, s.usd, true); }
    }
    for (let k = 0; k < int(r, 1, 3); k++) { const l = pick(r, LAB_TESTS); add(l.code, l.name, "lab", 1, l.usd, true); }
    if (r() < 0.5) { const x = SERVICES.find((s) => s.code === "XR-CH")!; add(x.code, x.name, "imaging", 1, x.usd, true); }
    for (let k = 0; k < int(r, 1, 3); k++) { const d = pick(r, DRUGS); add(d.code, d.name, "drug", int(r, 2, 21), d.unitUsd * 3, false); }
    add("SUP-KIT", "Medical supplies kit", "supply", 1, type === "IPD" ? 14 : 4, false);
    // An imported item priced in US dollars, to show multi-currency lines.
    if (dx === "K35.8" || i === 1) add("IMP-USD", "Imported surgical stapler cartridge", "supply", 1, 185, false, "USD");
    const total = lines.reduce((s, l) => s + convert({ amount: l.unit.amount * l.qty, currency: l.unit.currency }, cur).amount, 0);
    const deposits: Deposit[] = type === "IPD" || r() < 0.3
      ? [{ id: `${siteId}-a${i}-d1`, date: admitted, receipt: `${receiptPrefix(siteId)}-${String(700100 + i * 7)}`, amount: { amount: Math.round((total * (0.2 + r() * 0.3)) / 10) * 10, currency: cur }, tender: "cash" }]
      : [];
    const national = nationalInsurer(site);
    const payer = p.payer === "Self-pay" || p.payer === "Charity" ? p.payer : p.payer.includes("HMO") || p.payer === "Private insurer" || p.payer === "Mutuelle" ? national : p.payer === "Corporate" ? national : p.payer;
    const secondary = p.payer.includes("HMO") || p.payer === "Private insurer" || p.payer === "Mutuelle" ? p.payer : p.payer === "Corporate" ? "Corporate" : undefined;
    out.push({
      id: `acc-${siteId}-${i + 1}`,
      patientId: p.id,
      encounter: `${type}-${2026}${String(1100 + i * 13)}`,
      type, admitted, diagnosis: dx, payer, secondary, lines, deposits,
    });
  }
  accCache.set(siteId, out);
  return out;
}

export type ClaimStatus = "draft" | "ready" | "submitted" | "acknowledged" | "paid" | "denied";

export interface Claim {
  id: string;
  number: string;
  patientId: string;
  payer: string;
  icd?: string;
  memberNo?: string;
  amount: Money;
  status: ClaimStatus;
  dischargeDate: string;
  ageDays: number;
  docs: { name: string; attached: boolean }[];
  denial?: string;
}

const DENIALS = ["claim.den.late", "claim.den.eligibility", "claim.den.docs", "claim.den.code", "claim.den.duplicate"];

const claimCache = new Map<SiteId, Claim[]>();

export function claims(siteId: SiteId): Claim[] {
  const hit = claimCache.get(siteId);
  if (hit) return hit;
  const site = SITES[siteId];
  const r = rng(`claims-${siteId}`);
  const ps: Patient[] = patients(siteId).filter((p) => !p.duplicateOf);
  const statuses: ClaimStatus[] = ["draft", "draft", "ready", "ready", "ready", "submitted", "submitted", "acknowledged", "acknowledged", "paid", "paid", "paid", "denied", "denied"];
  const national = nationalInsurer(site);
  const out: Claim[] = [];
  for (let i = 0; i < 22; i++) {
    const p = ps[(i * 5 + 2) % ps.length];
    const status = statuses[i % statuses.length];
    const payer = r() < 0.7 ? national : pick(r, site.payers.filter((x) => x !== national && x !== "Self-pay" && x !== "Charity" && x !== "Corporate"));
    const icd = status === "draft" && i % 2 === 0 ? undefined : pick(r, DX);
    const age = status === "paid" ? int(r, 20, 75) : status === "draft" || status === "ready" ? int(r, 1, 25) : int(r, 5, 130);
    const docNames = site.id === "manila" ? ["CF1", "CF2", "CF4", "SOA"] : site.id === "kisii" ? ["Claim form", "Discharge summary", "Invoice"] : ["Feuille de soins", "Facture"];
    const docs = docNames.map((name, k) => ({ name, attached: !(status === "draft" && k === docNames.length - 1 && i % 3 !== 0) }));
    out.push({
      id: `clm-${siteId}-${i + 1}`,
      number: `${site.countryCode}-${String(26000 + i * 31)}`,
      patientId: p.id,
      payer,
      icd,
      memberNo: status === "draft" && i % 4 === 2 ? undefined : p.memberNo ?? `${int(r, 10, 99)}-${int(r, 100000000, 999999999)}`,
      amount: { amount: localPrice(80 + r() * 600, site.baseCurrency), currency: site.baseCurrency },
      status,
      dischargeDate: daysAgo(age),
      ageDays: age,
      docs,
      denial: status === "denied" ? pick(r, DENIALS) : undefined,
    });
  }
  claimCache.set(siteId, out);
  return out;
}

/** Validation rules a claim must pass before it can be submitted. */
export function claimErrors(c: Claim): string[] {
  const e: string[] = [];
  if (!c.icd) e.push("claim.err.icd");
  if (!c.memberNo) e.push("claim.err.member");
  if (c.docs.some((d) => !d.attached)) e.push("claim.err.docs");
  if (c.ageDays > 60 && (c.status === "draft" || c.status === "ready")) e.push("claim.err.late");
  return e;
}

export interface ShiftPayment {
  id: string;
  receipt: string;
  at: string;
  patientId: string;
  tender: string;
  amount: Money;
}

export function tenders(siteId: SiteId): string[] {
  const mobile = siteId === "manila" ? "GCash" : siteId === "kisii" ? "M-Pesa" : "Orange Money";
  return ["cash", "card", mobile, "bank"];
}

/** Payments already taken earlier in today's shift. */
export function shiftPayments(siteId: SiteId): ShiftPayment[] {
  const site = SITES[siteId];
  const r = rng(`shift-${siteId}`);
  const ps = patients(siteId);
  const tn = tenders(siteId);
  return Array.from({ length: 11 }, (_, i) => {
    const tender = pick(r, tn);
    const foreign = i === 4 || i === 9;
    const currency: CurrencyCode = foreign ? site.currencies[1] : site.baseCurrency;
    const usd = 8 + r() * 140;
    return {
      id: `sp-${siteId}-${i}`,
      receipt: `${receiptPrefix(siteId)}-${String(701200 + i)}`,
      at: daysAgo(0, 7 + Math.floor(i / 2), (i * 17) % 60),
      patientId: ps[(i * 7) % ps.length].id,
      tender,
      amount: { amount: foreign ? Math.round(usd * (currency === "EUR" ? 0.92 : 1)) : localPrice(usd, site.baseCurrency), currency },
    };
  });
}
