// Synthetic data for materials, fixed assets, HR rosters, KPIs and
// government reports. Deterministic per site; every value is invented.

import type { SiteId, SiteProfile } from "@/lib/sites";
import type { CurrencyCode, Money } from "@/lib/money";
import { DRUGS, localPrice } from "./reference";
import { TODAY, daysAgo, int, pick, rng } from "./rng";

/* ---------------- Materials ---------------- */

export type StoreId = "main" | "pharm" | "ward" | "theatre";

export function stores(site: SiteProfile): StoreId[] {
  return site.size === "clinic" ? ["main", "pharm", "ward"] : ["main", "pharm", "ward", "theatre"];
}

export interface Item { code: string; name: string; unit: string; unitUsd: number; reorder: number; stock: Record<StoreId, number> }

const SUPPLIES: [string, string, string, number][] = [
  ["GLV-M", "Examination gloves, medium", "box/100", 4.2],
  ["SYR-5", "Syringe 5 mL, sterile", "box/100", 3.8],
  ["CAN-20", "IV cannula 20G", "box/50", 9.5],
  ["GAUZE", "Gauze swabs 10×10 cm", "pack/100", 2.1],
  ["SUT-30", "Suture, absorbable 3-0", "box/12", 18],
  ["MASK-N95", "Respirator N95", "box/20", 11],
  ["XR-FILM", "X-ray film 35×43 cm", "box/100", 64],
  ["HTEST", "Haemoglobin test strips", "box/50", 22],
];

export function items(site: SiteProfile): Item[] {
  const r = rng(`items-${site.id}`);
  const scale = site.beds / 100;
  const base = [
    ...DRUGS.slice(0, 10).map((d) => [d.code, d.name, d.form, d.unitUsd * 100] as [string, string, string, number]),
    ...SUPPLIES,
  ];
  return base.map(([code, name, unit, unitUsd]) => {
    const reorder = Math.max(5, Math.round(int(r, 20, 80) * scale));
    const low = r() < 0.22;
    const stock = {
      main: low ? int(r, 0, reorder - 1) : int(r, reorder, reorder * 4),
      pharm: int(r, 0, Math.round(reorder / 2)),
      ward: int(r, 0, Math.round(reorder / 3)),
      theatre: site.size === "clinic" ? 0 : int(r, 0, Math.round(reorder / 4)),
    };
    return { code, name, unit, unitUsd, reorder, stock };
  });
}

export interface Supplier { id: string; name: string; country: string; currency: CurrencyCode; terms: number; rating: number }

export function suppliers(site: SiteProfile): Supplier[] {
  const local = site.baseCurrency;
  const list: Supplier[] = [
    { id: "sup1", name: `${site.city} Medical Supply Co. (fictional)`, country: site.country, currency: local, terms: 30, rating: 4 },
    { id: "sup2", name: "National Pharma Distributors (fictional)", country: site.country, currency: local, terms: 45, rating: 3 },
    { id: "sup3", name: "Mission Medical Aid International (fictional)", country: "Netherlands", currency: "EUR", terms: 60, rating: 5 },
    { id: "sup4", name: "Global Health Equipment Inc. (fictional)", country: "United States", currency: "USD", terms: 30, rating: 4 },
    { id: "sup5", name: "Regional Lab Reagents Ltd (fictional)", country: site.countryCode === "PH" ? "Singapore" : "South Africa", currency: "USD", terms: 30, rating: 3 },
  ];
  return list;
}

export type PoStatus = "draft" | "pending" | "approved" | "ordered" | "received";

export interface PurchaseOrder { id: string; date: string; supplierId: string; total: Money; lines: number; status: PoStatus; requestedBy: string; store: StoreId }

export function purchaseOrders(site: SiteProfile): PurchaseOrder[] {
  const r = rng(`po-${site.id}`);
  const sups = suppliers(site);
  const statuses: PoStatus[] = ["pending", "pending", "approved", "ordered", "ordered", "received", "received", "draft", "received", "approved"];
  return statuses.map((status, i) => {
    const s = sups[i % sups.length];
    const usd = int(r, 300, 9000) * (site.beds / 120 + 0.3);
    return {
      id: `PO-2026-${String(410 + i * 3).padStart(4, "0")}`,
      date: daysAgo(i * 3 + int(r, 0, 2)),
      supplierId: s.id,
      total: { amount: localPrice(usd, s.currency), currency: s.currency },
      lines: int(r, 2, 14),
      status,
      requestedBy: pick(r, ["Pharmacy", "Main store", "Theatre", "Laboratory", "Medical ward"]),
      store: pick(r, ["main", "pharm", "ward"] as StoreId[]),
    };
  });
}

/* ---------------- Fixed assets ---------------- */

export type AssetCat = "building" | "biomed" | "it" | "vehicle" | "furniture";

export interface Asset {
  id: string; tag: string; name: string; cat: AssetCat; location: string;
  cost: Money; acquired: string; lifeYears: number; donated: boolean;
  serial?: string; lastPm?: string; nextPm?: string; pmEveryDays?: number;
}

const ASSET_SPEC: [string, AssetCat, string, number, number][] = [
  ["Ultrasound machine, portable", "biomed", "Radiology", 28000, 7],
  ["Patient monitor (5-parameter)", "biomed", "ICU", 6500, 7],
  ["Anaesthesia machine", "biomed", "Operating theatre", 42000, 10],
  ["Oxygen concentrator 10 L", "biomed", "Medical ward", 1400, 5],
  ["Infant incubator", "biomed", "Maternity", 9800, 8],
  ["Haematology analyser", "biomed", "Laboratory", 18500, 7],
  ["Digital X-ray unit", "biomed", "Radiology", 96000, 10],
  ["Autoclave 150 L", "biomed", "CSSD", 15500, 10],
  ["Defibrillator AED", "biomed", "Emergency", 2300, 6],
  ["Solar power system 30 kW", "building", "Plant room", 52000, 20],
  ["Standby generator 150 kVA", "building", "Plant room", 31000, 15],
  ["Ambulance (4×4)", "vehicle", "Transport", 48000, 6],
  ["Hospital server and UPS", "it", "Server room", 9200, 5],
  ["Nursing station workstations (×12)", "it", "Wards", 7400, 4],
  ["Hospital beds, electric (×20)", "furniture", "Surgical ward", 26000, 10],
];

export function assets(site: SiteProfile): Asset[] {
  const r = rng(`assets-${site.id}`);
  const spec = site.size === "clinic"
    ? ASSET_SPEC.filter(([name, , loc]) => !["Operating theatre", "ICU", "CSSD"].includes(loc) && !/Digital X-ray|Haematology|Ambulance/.test(name))
    : ASSET_SPEC;
  return spec.map(([name, cat, location, usd, life], i) => {
    const imported = cat === "biomed" || cat === "vehicle" || r() < 0.3;
    const donated = cat === "biomed" && r() < 0.35;
    const cur: CurrencyCode = imported ? (r() < 0.6 ? "USD" : "EUR") : site.baseCurrency;
    const scale = site.size === "clinic" ? 0.6 : 1;
    const yearsAgo = int(r, 0, Math.min(life + 1, 9));
    const acquired = daysAgo(yearsAgo * 365 + int(r, 0, 300));
    const isBiomed = cat === "biomed";
    const pmEveryDays = isBiomed ? pick(r, [90, 180, 365]) : undefined;
    const lastPmAgo = isBiomed ? int(r, 10, (pmEveryDays ?? 180) + 60) : 0;
    return {
      id: `fa${i + 1}`,
      tag: `FA-${site.countryCode}-${String(1000 + i * 7).padStart(5, "0")}`,
      name, cat, location,
      cost: { amount: localPrice(usd * scale, cur), currency: cur },
      acquired, lifeYears: life, donated,
      serial: isBiomed ? `SN${int(r, 100000, 999999)}` : undefined,
      lastPm: isBiomed ? daysAgo(lastPmAgo) : undefined,
      nextPm: isBiomed ? daysAgo(lastPmAgo - (pmEveryDays ?? 0)) : undefined,
      pmEveryDays,
    };
  });
}

export function monthsBetween(fromIso: string, toIso: string): number {
  const a = new Date(fromIso), b = new Date(toIso);
  return Math.max(0, (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()));
}

/** Straight-line depreciation to the prototype's "today", nil residual value (IAS 16). */
export function depreciation(a: Asset): { accumulated: number; nbv: number; annual: number } {
  const months = Math.min(monthsBetween(a.acquired, `${TODAY}T00:00:00Z`), a.lifeYears * 12);
  const annual = a.cost.amount / a.lifeYears;
  const accumulated = Math.round((annual / 12) * months * 100) / 100;
  return { accumulated, nbv: Math.round((a.cost.amount - accumulated) * 100) / 100, annual };
}

export interface WorkOrder { id: string; assetId: string; opened: string; fault: string; status: "open" | "parts" | "done"; priority: "urgent" | "routine" }

export function workOrders(site: SiteProfile): WorkOrder[] {
  const r = rng(`wo-${site.id}`);
  const bio = assets(site).filter((a) => a.cat === "biomed" || a.cat === "building");
  const faults = ["Power supply failure", "Error code on start-up", "Probe cable damaged", "Calibration drift", "Battery no longer holds charge", "Leaking door seal"];
  return Array.from({ length: 6 }, (_, i) => ({
    id: `WO-${String(780 + i).padStart(4, "0")}`,
    assetId: bio[int(r, 0, bio.length - 1)].id,
    opened: daysAgo(int(r, 0, 40)),
    fault: faults[i % faults.length],
    status: (["open", "parts", "open", "done", "done", "parts"] as const)[i],
    priority: i % 3 === 0 ? "urgent" : "routine",
  }));
}

/* ---------------- HR ---------------- */

export type Shift = "D" | "E" | "N" | "O";

/** Seven-day roster for clinical staff; deterministic. */
export function roster(siteId: SiteId, staffIds: string[]): Record<string, Shift[]> {
  const r = rng(`roster-${siteId}`);
  const out: Record<string, Shift[]> = {};
  staffIds.forEach((id, i) => {
    const offset = i % 4;
    out[id] = Array.from({ length: 7 }, (_, d) => {
      const k = (d + offset) % 7;
      if (k === 5 || k === 6) return "O";
      if (r() < 0.08) return "O";
      return (["D", "D", "E", "N", "D"] as Shift[])[(k + i) % 5];
    });
  });
  return out;
}

export interface Leave { id: string; staffId: string; type: "annual" | "sick" | "study" | "maternity"; from: string; days: number; status: "pending" | "approved" }

export function leaves(siteId: SiteId, staffIds: string[]): Leave[] {
  const r = rng(`leave-${siteId}`);
  return Array.from({ length: 5 }, (_, i) => ({
    id: `LV-${300 + i}`,
    staffId: staffIds[int(r, 0, staffIds.length - 1)],
    type: (["annual", "sick", "study", "annual", "maternity"] as const)[i],
    from: daysAgo(-int(r, 2, 30)),
    days: i === 4 ? 60 : int(r, 1, 10),
    status: i < 3 ? "pending" : "approved",
  }));
}

/** The body that licenses each profession, by country. Illustrative. */
export function licensingBody(countryCode: string, role: string): string {
  const nurse = /Nurse|Midwife/.test(role);
  if (countryCode === "PH") return "PRC";
  if (countryCode === "KE") return role === "Doctor" ? "KMPDC" : nurse ? "NCK" : role === "Pharmacist" ? "PPB" : role === "Laboratory scientist" ? "KMLTTB" : "—";
  if (countryCode === "CI") return role === "Doctor" ? "Ordre des médecins" : nurse ? "Ordre des infirmiers" : role === "Pharmacist" ? "Ordre des pharmaciens" : "—";
  return "—";
}

/* ---------------- KPIs ---------------- */

export interface MonthKpi {
  month: string; // YYYY-MM
  occupancy: number; alos: number; opd: number; erWaitMin: number; surgeries: number;
  revenueUsd: number; expenseUsd: number; daysAr: number; denialPct: number; cashDays: number;
  turnoverPct: number; deliveries: number; csPct: number; maternalDeaths: number; satisfaction: number;
}

export function monthlyKpis(site: SiteProfile): MonthKpi[] {
  const r = rng(`kpi-${site.id}`);
  const out: MonthKpi[] = [];
  const s = site.beds;
  for (let i = 11; i >= 0; i--) {
    const d = new Date(`${TODAY}T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - i - 1);
    const season = 1 + 0.12 * Math.sin(((d.getUTCMonth() + 2) / 12) * Math.PI * 2);
    const opd = Math.round(s * 14 * season * (0.9 + r() * 0.2));
    const revenueUsd = Math.round(s * 1150 * season * (0.92 + r() * 0.16));
    const deliveries = Math.round(s * 0.55 * (0.85 + r() * 0.3));
    out.push({
      month: d.toISOString().slice(0, 7),
      occupancy: Math.min(98, Math.round((site.size === "clinic" ? 52 : 74) * season + r() * 8)),
      alos: Math.round((site.size === "teaching" ? 4.6 : 3.8) * (0.9 + r() * 0.2) * 10) / 10,
      opd,
      erWaitMin: Math.round(28 + r() * 30),
      surgeries: site.size === "clinic" ? 0 : Math.round(s * 0.9 * season * (0.9 + r() * 0.2)),
      revenueUsd,
      expenseUsd: Math.round(revenueUsd * (0.88 + r() * 0.15)),
      daysAr: Math.round(48 + r() * 30),
      denialPct: Math.round((5 + r() * 9) * 10) / 10,
      cashDays: Math.round(25 + r() * 40),
      turnoverPct: Math.round((0.6 + r() * 1.2) * 10) / 10,
      deliveries,
      csPct: Math.round((site.size === "teaching" ? 31 : 18) + r() * 8),
      maternalDeaths: r() < 0.12 ? 1 : 0,
      satisfaction: Math.round((82 + r() * 12) * 10) / 10,
    });
  }
  return out;
}

/* ---------------- Government reporting ---------------- */

export interface ReportLine { code: string; label: string; icd: string; under5: number; over5: number; prev?: number }

/** Outpatient morbidity summary mapped from ICD-10 to report categories. */
export function morbidityLines(site: SiteProfile): ReportLine[] {
  const r = rng(`morb-${site.id}`);
  const f = site.beds / 90;
  const lines: [string, string, string][] = [
    ["01", "Diarrhoea", "A09"],
    ["02", "Malaria (confirmed)", "B50–B54"],
    ["03", "Pneumonia", "J12–J18"],
    ["04", "Upper respiratory tract infection", "J00–J06"],
    ["05", "Urinary tract infection", "N39.0"],
    ["06", "Hypertension", "I10–I15"],
    ["07", "Diabetes", "E10–E14"],
    ["08", "Tuberculosis (confirmed)", "A15–A19"],
    ["09", "Dengue", "A90–A91"],
    ["10", "Typhoid fever", "A01.0"],
    ["11", "Injuries / road traffic", "V01–Y98"],
    ["12", "All other diseases", "—"],
  ];
  return lines.map(([code, label, icd]) => {
    const malariaZone = site.countryCode !== "PH";
    const boost = (label.startsWith("Malaria") && malariaZone) ? 4 : (label === "Dengue" && !malariaZone) ? 0.1 : label === "Dengue" ? 3 : 1;
    const under5 = Math.round(int(r, 5, 60) * f * boost);
    const over5 = Math.round(int(r, 10, 140) * f * boost);
    return { code, label, icd, under5, over5, prev: Math.round((under5 + over5) * (0.8 + r() * 0.4)) };
  });
}

export interface NotifiableCase { disease: string; icd: string; cases: number; deaths: number; category: "immediate" | "weekly" }

export function pidsrWeek(site: SiteProfile): NotifiableCase[] {
  const r = rng(`pidsr-${site.id}`);
  return [
    { disease: "Dengue", icd: "A90", category: "weekly" as const },
    { disease: "Typhoid and paratyphoid fever", icd: "A01", category: "weekly" as const },
    { disease: "Acute bloody diarrhoea", icd: "A09", category: "weekly" as const },
    { disease: "Leptospirosis", icd: "A27", category: "weekly" as const },
    { disease: "Measles", icd: "B05", category: "immediate" as const },
    { disease: "Acute flaccid paralysis", icd: "G83.9", category: "immediate" as const },
  ].map((d) => ({ ...d, cases: d.category === "immediate" ? (r() < 0.2 ? 1 : 0) : int(r, 0, 18), deaths: 0 }));
}

export function weekNumber(iso: string): number {
  const d = new Date(iso);
  const start = Date.UTC(d.getUTCFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - start) / 86400000 + new Date(start).getUTCDay() + 1) / 7);
}
