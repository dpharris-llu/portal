// Synthetic financial-accounting data. Amounts are defined in USD at the
// scale of a 320-bed teaching hospital, then scaled to the site's size and
// converted to its base (functional) currency. All names are fictional.

import type { SiteProfile } from "@/lib/sites";
import { CURRENCY_DECIMALS, USD_RATES, type CurrencyCode, type Money } from "@/lib/money";
import { int, rng, daysAgo } from "./rng";

export function scale(site: SiteProfile): number {
  return site.size === "teaching" ? 1 : site.size === "district" ? 0.18 : 0.015;
}

function round(n: number, cur: CurrencyCode): number {
  const d = CURRENCY_DECIMALS[cur];
  return Math.round(n * 10 ** d) / 10 ** d;
}

/** A USD reference amount, scaled to the site, in the given currency. */
export function amt(site: SiteProfile, usd: number, cur: CurrencyCode = site.baseCurrency): Money {
  return { amount: round(usd * scale(site) * USD_RATES[cur], cur), currency: cur };
}

export type AccountClass = "asset" | "liability" | "equity" | "revenue" | "expense";

export interface Account {
  code: string;
  cls: AccountClass;
  /** Restricted funds are tracked separately under IFRS-based fund reporting. */
  restricted?: boolean;
  usd: number; // closing balance, natural sign, teaching-hospital scale
}

// Names are translated via "gl.acc.<code>".
export const ACCOUNTS: Account[] = [
  { code: "1010", cls: "asset", usd: 42_000 },
  { code: "1020", cls: "asset", usd: 610_000 },
  { code: "1030", cls: "asset", usd: 185_000 },
  { code: "1100", cls: "asset", usd: 1_420_000 },
  { code: "1110", cls: "asset", usd: -96_000 },
  { code: "1200", cls: "asset", usd: 388_000 },
  { code: "1500", cls: "asset", usd: 9_800_000 },
  { code: "1510", cls: "asset", usd: -3_150_000 },
  { code: "2010", cls: "liability", usd: 512_000 },
  { code: "2050", cls: "liability", usd: 74_000 },
  { code: "2100", cls: "liability", usd: 133_000 },
  { code: "2200", cls: "liability", usd: 58_000 },
  { code: "2500", cls: "liability", usd: 1_200_000 },
  { code: "3100", cls: "equity", restricted: true, usd: 640_000 },
  { code: "3200", cls: "equity", restricted: true, usd: 290_000 },
  { code: "3900", cls: "equity", usd: 0 }, // accumulated fund: balancing figure
  { code: "4010", cls: "revenue", usd: 6_900_000 },
  { code: "4020", cls: "revenue", usd: 4_250_000 },
  { code: "4030", cls: "revenue", usd: 1_480_000 },
  { code: "4040", cls: "revenue", usd: 1_950_000 },
  { code: "4090", cls: "revenue", usd: -410_000 },
  { code: "4500", cls: "revenue", usd: 360_000 },
  { code: "5010", cls: "expense", usd: 6_700_000 },
  { code: "5100", cls: "expense", usd: 2_850_000 },
  { code: "5200", cls: "expense", usd: 720_000 },
  { code: "5300", cls: "expense", usd: 640_000 },
  { code: "5400", cls: "expense", usd: 520_000 },
  { code: "5500", cls: "expense", usd: 2_180_000 },
];

/** Debit-normal classes. */
export function debitNormal(cls: AccountClass): boolean {
  return cls === "asset" || cls === "expense";
}

export interface Balance { code: string; cls: AccountClass; restricted?: boolean; balance: number }

/** Closing balances in base currency; the accumulated fund balances the books. */
export function balances(site: SiteProfile): Balance[] {
  const cur = site.baseCurrency;
  const r = rng(`gl-${site.id}`);
  const rows = ACCOUNTS.map((a) => ({ ...a, balance: a.code === "3900" ? 0 : amt(site, a.usd * (0.9 + r() * 0.2), cur).amount }));
  const dr = rows.filter((a) => debitNormal(a.cls)).reduce((s, a) => s + a.balance, 0);
  const cr = rows.filter((a) => !debitNormal(a.cls)).reduce((s, a) => s + a.balance, 0);
  const plug = rows.find((a) => a.code === "3900")!;
  plug.balance = round(dr - cr, cur);
  return rows.map(({ code, cls, restricted, balance }) => ({ code, cls, restricted, balance }));
}

export type JournalSource = "billing" | "cashier" | "inventory" | "assets" | "manual";

export interface JournalLine { acct: string; dr: number; cr: number }
export interface Journal {
  id: string;
  ref: string;
  date: string;
  source: JournalSource;
  memoKey: string;
  lines: JournalLine[];
  status: "posted" | "draft";
}

export function journals(site: SiteProfile): Journal[] {
  const cur = site.baseCurrency;
  const r = rng(`jnl-${site.id}`);
  const v = (usd: number) => amt(site, usd * (0.85 + r() * 0.3), cur).amount;
  const out: Journal[] = [];
  const specs: [JournalSource, string, string, string, number][] = [
    ["billing", "gl.memo.billingDaily", "1100", "4010", 21_000],
    ["billing", "gl.memo.billingOp", "1100", "4020", 14_000],
    ["cashier", "gl.memo.cashierDeposit", "1020", "1010", 9_500],
    ["cashier", "gl.memo.insurerReceipt", "1020", "1100", 38_000],
    ["inventory", "gl.memo.drugIssue", "5100", "1200", 7_800],
    ["inventory", "gl.memo.goodsReceipt", "1200", "2010", 26_000],
    ["assets", "gl.memo.depreciation", "5400", "1510", 43_000],
    ["manual", "gl.memo.charity", "4090", "1100", 3_400],
    ["manual", "gl.memo.donation", "1020", "3200", 12_000],
    ["billing", "gl.memo.billingDaily", "1100", "4010", 19_500],
  ];
  specs.forEach(([source, memoKey, d, c, usd], i) => {
    const x = v(usd);
    out.push({
      id: `j${i + 1}`,
      ref: `JV-2026-${String(1180 - i * 3).padStart(5, "0")}`,
      date: daysAgo(Math.floor(i / 2), 18, int(r, 0, 59)),
      source,
      memoKey,
      lines: [{ acct: d, dr: x, cr: 0 }, { acct: c, dr: 0, cr: x }],
      status: "posted",
    });
  });
  return out;
}

export interface Period { month: number; status: "closed" | "closing" | "open" }

/** Fiscal year = calendar 2026; the prototype's today is 1 Dec 2026. */
export const PERIODS: Period[] = Array.from({ length: 12 }, (_, i) => ({
  month: i,
  status: i < 10 ? "closed" : i === 10 ? "closing" : "open",
}));

// ---------- Payables, receivables, bank ----------

const SUPPLIERS = [
  "Pacific Meds Distribution", "Unity Surgical Supplies", "BlueRiver Diagnostics", "Evergreen Linen Services",
  "Medilab Reagents Co.", "Sunpower Utilities", "Kestrel Oxygen & Gases", "Harbor Imaging Imports",
];

export type MatchStatus = "matched" | "qty" | "price" | "noReceipt";

export interface SupplierInvoice {
  id: string;
  supplier: string;
  invoiceNo: string;
  po: string;
  date: string;
  due: string;
  money: Money;
  vat: number; // in invoice currency
  match: MatchStatus;
  status: "approved" | "held" | "paid";
}

export function supplierInvoices(site: SiteProfile): SupplierInvoice[] {
  const r = rng(`ap-${site.id}`);
  return Array.from({ length: 10 }, (_, i) => {
    const foreign = i === 2 || i === 7;
    const cur: CurrencyCode = foreign ? (site.currencies.includes("EUR") ? "EUR" : "USD") : site.baseCurrency;
    const net = amt(site, int(r, 800, 24_000), cur).amount;
    const match: MatchStatus = i === 3 ? "qty" : i === 6 ? "price" : i === 8 ? "noReceipt" : "matched";
    const daysOld = int(r, 2, 70);
    return {
      id: `ap${i + 1}`,
      supplier: SUPPLIERS[i % SUPPLIERS.length],
      invoiceNo: `INV-${int(r, 10000, 99999)}`,
      po: `PO-2026-${String(400 + i * 7).padStart(4, "0")}`,
      date: daysAgo(daysOld),
      due: daysAgo(daysOld - 30),
      money: { amount: net, currency: cur },
      vat: round(net * site.vat.rate, cur),
      match,
      status: match !== "matched" ? "held" : i % 4 === 0 ? "paid" : "approved",
    };
  });
}

export interface ArRow { payer: string; b30: number; b60: number; b90: number; b90p: number }

export function receivables(site: SiteProfile): ArRow[] {
  const r = rng(`ar-${site.id}`);
  const cur = site.baseCurrency;
  return site.payers.filter((p) => p !== "Charity").map((payer, i) => {
    const big = i === 0 ? 3 : 1;
    const m = (usd: number) => amt(site, usd * big * (0.6 + r() * 0.8), cur).amount;
    return { payer, b30: m(160_000), b60: m(70_000), b90: m(35_000), b90p: m(payer.includes("Self") ? 45_000 : 20_000) };
  });
}

export interface BankAccount { id: string; name: string; bank: string; number: string; book: Money; statement: Money }

export function bankAccounts(site: SiteProfile): BankAccount[] {
  const accts: BankAccount[] = [
    { id: "b1", name: "gl.bank.operating", bank: "First Coastal Bank", number: "****4471", book: amt(site, 520_000), statement: amt(site, 532_400) },
    { id: "b2", name: "gl.bank.restricted", bank: "First Coastal Bank", number: "****9012", book: amt(site, 290_000), statement: amt(site, 290_000) },
  ];
  for (const c of site.currencies.filter((c) => c !== site.baseCurrency)) {
    accts.push({ id: `b-${c}`, name: "gl.bank.fx", bank: "Meridian International Bank", number: `****${c === "USD" ? "3308" : "5521"}`, book: amt(site, c === "USD" ? 185_000 : 60_000, c), statement: amt(site, c === "USD" ? 185_000 : 60_000, c) });
  }
  return accts;
}

export interface StatementLine { id: string; date: string; descKey: string; ref: string; amount: number; matched: boolean }

/** Statement lines for the operating account. Unmatched lines explain the book/bank difference. */
export function statementLines(site: SiteProfile): StatementLine[] {
  const cur = site.baseCurrency;
  const m = (usd: number) => amt(site, usd, cur).amount;
  return [
    { id: "s1", date: daysAgo(6), descKey: "gl.st.insurer", ref: "EFT 88120", amount: m(38_000), matched: true },
    { id: "s2", date: daysAgo(5), descKey: "gl.st.cashDeposit", ref: "DEP 2231", amount: m(9_500), matched: true },
    { id: "s3", date: daysAgo(4), descKey: "gl.st.supplier", ref: "CHQ 10442", amount: -m(26_000), matched: true },
    { id: "s4", date: daysAgo(3), descKey: "gl.st.mobileMoney", ref: "MM 77410", amount: m(13_100), matched: false },
    { id: "s5", date: daysAgo(2), descKey: "gl.st.bankCharges", ref: "SC NOV", amount: -m(700), matched: false },
    { id: "s6", date: daysAgo(1), descKey: "gl.st.hmo", ref: "EFT 88177", amount: m(17_200), matched: true },
  ];
}

// ---------- Exchange rates ----------

export interface RateRow { date: string; from: CurrencyCode; to: CurrencyCode; rate: number; source: string }

const MONTH_ENDS = ["2026-06-30", "2026-07-31", "2026-08-31", "2026-09-30", "2026-10-31", "2026-11-30", "2026-12-01"];

/** Units of base currency per 1 unit of foreign currency, with a gentle synthetic drift. */
export function rateHistory(site: SiteProfile): RateRow[] {
  const base = site.baseCurrency;
  const out: RateRow[] = [];
  for (const f of site.currencies.filter((c) => c !== base)) {
    const today = USD_RATES[base] / USD_RATES[f];
    const r = rng(`fx-${site.id}-${f}`);
    MONTH_ENDS.forEach((d, i) => {
      const drift = 1 - (MONTH_ENDS.length - 1 - i) * 0.006 + (r() - 0.5) * 0.008;
      out.push({ date: d, from: f, to: base, rate: i === MONTH_ENDS.length - 1 ? today : Number((today * drift).toFixed(4)), source: base === "XOF" && f === "EUR" ? "BCEAO (fixed parity)" : base === "PHP" ? "BSP reference rate" : base === "KES" ? "CBK indicative rate" : "BCEAO" });
    });
  }
  // EUR/XOF is a fixed parity: no drift.
  return out.map((x) => (x.from === "EUR" && x.to === "XOF" ? { ...x, rate: 655.957 } : x));
}

export interface FxItem { key: string; money: Money; bookedRate: number }

/** Foreign-currency monetary items at month end, with the rate they were last carried at. */
export function fxItems(site: SiteProfile): FxItem[] {
  const out: FxItem[] = [];
  const hist = rateHistory(site);
  for (const f of site.currencies.filter((c) => c !== site.baseCurrency)) {
    const oct = hist.find((h) => h.from === f && h.date === "2026-10-31")!.rate;
    out.push({ key: "fx.item.bank", money: amt(site, f === "USD" ? 185_000 : 60_000, f), bookedRate: oct });
    out.push({ key: "fx.item.payable", money: { ...amt(site, f === "USD" ? 42_000 : 18_000, f), amount: -amt(site, f === "USD" ? 42_000 : 18_000, f).amount }, bookedRate: oct });
    out.push({ key: "fx.item.receivable", money: amt(site, f === "USD" ? 27_500 : 9_000, f), bookedRate: oct });
  }
  return out;
}

// ---------- Budget ----------

export interface BudgetLine { key: string; kind: "revenue" | "expense"; budget: number; actual: number }

/** Annual budget and actual year-to-date (11 of 12 months elapsed). */
export function budgetByDept(site: SiteProfile): BudgetLine[] {
  const r = rng(`bud-${site.id}`);
  const depts: [string, "revenue" | "expense", number][] = [
    ["bud.d.inpatient", "revenue", 7_400_000], ["bud.d.outpatient", "revenue", 4_600_000],
    ["bud.d.lab", "revenue", 1_600_000], ["bud.d.pharmacy", "revenue", 2_100_000],
    ["bud.d.nursing", "expense", 3_900_000], ["bud.d.medical", "expense", 2_600_000],
    ["bud.d.lab", "expense", 700_000], ["bud.d.pharmacy", "expense", 2_900_000],
    ["bud.d.facilities", "expense", 1_350_000], ["bud.d.admin", "expense", 1_150_000],
    ["bud.d.chaplaincy", "expense", 140_000], ["bud.d.outreach", "expense", 210_000],
  ];
  const cur = site.baseCurrency;
  return depts.map(([key, kind, usd]) => {
    const budget = amt(site, usd, cur).amount;
    const pace = 11 / 12;
    return { key, kind, budget, actual: round(budget * pace * (0.86 + r() * 0.26), cur) };
  });
}

export interface CapitalLine { key: string; budget: number; committed: number; status: "approved" | "pending" | "deferred" }

export function capitalBudget(site: SiteProfile): CapitalLine[] {
  const cur = site.baseCurrency;
  const lines: [string, number, number, CapitalLine["status"]][] = [
    ["bud.cap.ultrasound", 85_000, 81_200, "approved"],
    ["bud.cap.solar", 140_000, 62_000, "approved"],
    ["bud.cap.ambulance", 58_000, 0, "pending"],
    ["bud.cap.servers", 36_000, 29_500, "approved"],
    ["bud.cap.wardReno", 210_000, 0, "deferred"],
  ];
  return lines.map(([key, b, c, status]) => ({ key, budget: amt(site, b, cur).amount, committed: amt(site, c, cur).amount, status }));
}

