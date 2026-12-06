// Billing rules as data. The engine (engine.ts) is written once; country
// packs (packs.ts) and each hospital's settings supply the steps and numbers.
// See docs/ARCHITECTURE.md §6, "Configuration: country packs and hospital settings".

/** Who may change a rule. Country rules follow the law; hospitals change only their own contracts. */
export type RuleOwner = "country" | "hospital";

/** A statutory discount set by law, e.g. the Philippine 20% senior-citizen and PWD discount. */
export interface StatutoryDiscountRule {
  kind: "statutoryDiscount";
  id: string;
  label: string;
  /** Share of the remaining amount taken off, 0–1. */
  pct: number;
  /** Who qualifies: from this age, and/or anyone with a disability card. */
  minAge?: number;
  disabilityCard?: boolean;
  /** Qualifying patients pay no VAT. */
  vatExempt: boolean;
  legalBasis: string;
}

/** A national insurer paying a fixed amount per diagnosis (case rate / tariff). */
export interface NationalTariffRule {
  kind: "nationalTariff";
  id: string;
  /** Payer name as it appears on the account. */
  payer: string;
  label: string;
  /** Amount paid per ICD-10 code, in the site's base currency. */
  tariffs: Record<string, number>;
  /** Paid for any diagnosis not in the table. */
  defaultAmount: number;
  legalBasis: string;
}

/** A hospital's contract with a private insurer, HMO, mutual or employer. */
export interface ContractRule {
  kind: "contract";
  id: string;
  /** Payer name as it appears on the account. */
  payer: string;
  /** Share of covered charges paid, 0–1. */
  pct: number;
  /** Most the payer pays per encounter, in base currency. */
  limit: number;
  /** Charge categories the contract does not cover (e.g. "supply"). */
  excluded: string[];
}

export type Rule = StatutoryDiscountRule | NationalTariffRule | ContractRule;

/** A country pack: what national law and national insurers require. */
export interface CountryPack {
  country: string;
  countryCode: string;
  version: string;
  maintainer: string;
  /** Order matters: each step works on what the previous steps left. */
  steps: (StatutoryDiscountRule | NationalTariffRule | { kind: "contracts" })[];
  /** Contracts a new hospital in this country starts with. */
  defaultContracts: ContractRule[];
  /** Charge categories a contract may exclude. */
  categories: string[];
}

/** One hospital's own billing settings. Saved as versions; never edits the country pack. */
export interface HospitalBillingConfig {
  siteId: string;
  version: number;
  contracts: ContractRule[];
  /** Write-offs above this need a second approver (base currency). */
  charityApprovalLimit: number;
  changedBy?: string;
  changedAt?: string;
  note?: string;
}

/** What the engine needs to know about one encounter. */
export interface BillInput {
  lines: { amount: number; category: string; vatExempt: boolean }[];
  vatRate: number;
  diagnosis: string;
  primaryPayer: string;
  secondaryPayer?: string;
  patientAge: number;
  disabilityCard: boolean;
}

export interface StepResult {
  id: string;
  label: string;
  owner: RuleOwner;
  amount: number;
  remainingAfter: number;
  applied: boolean;
  /** Why this amount, as a code the screen translates. */
  reason: "caseRate" | "defaultRate" | "notMember" | "pct";
  /** The diagnosis code (caseRate) or the percentage text (pct). */
  detail: string;
}

export interface BillResult {
  gross: number;
  vat: number;
  vatWaived: boolean;
  steps: StepResult[];
  payersTotal: number;
  patientShare: number;
}
