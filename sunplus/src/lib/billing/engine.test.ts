import { describe, expect, it } from "vitest";
import { computeBill } from "./engine";
import type { BillInput, CountryPack } from "./types";

const pack: CountryPack = {
  country: "Testland", countryCode: "TL", version: "1", maintainer: "test", categories: ["consult", "supply"],
  steps: [
    { kind: "nationalTariff", id: "nat", payer: "National", label: "National", tariffs: { "J18.9": 300 }, defaultAmount: 50, legalBasis: "" },
    { kind: "statutoryDiscount", id: "senior", label: "Senior", pct: 0.2, minAge: 60, disabilityCard: true, vatExempt: true, legalBasis: "" },
    { kind: "contracts" },
  ],
  defaultContracts: [],
};
const contracts = [{ kind: "contract" as const, id: "hmo", payer: "HMO", pct: 0.8, limit: 1000, excluded: ["supply"] }];

const base: BillInput = {
  lines: [
    { amount: 900, category: "consult", vatExempt: true },
    { amount: 100, category: "supply", vatExempt: false },
  ],
  vatRate: 0.12, diagnosis: "J18.9", primaryPayer: "National", secondaryPayer: "HMO", patientAge: 40, disabilityCard: false,
};

describe("computeBill", () => {
  it("applies VAT, the national tariff, then the contract on covered charges", () => {
    const b = computeBill(base, pack, { contracts });
    expect(b.gross).toBe(1000);
    expect(b.vat).toBe(12); // 12% of the 100 supply line
    expect(b.steps.find((s) => s.id === "nat")!.amount).toBe(300);
    expect(b.steps.find((s) => s.id === "senior")!.applied).toBe(false);
    // Remaining 712; supplies (10% of gross) excluded -> 712 * 0.9 * 0.8
    expect(b.steps.find((s) => s.id === "hmo")!.amount).toBeCloseTo(512.64, 2);
    expect(b.patientShare).toBeCloseTo(199.36, 2);
    expect(b.payersTotal + b.patientShare).toBeCloseTo(b.gross + b.vat, 2);
  });

  it("gives seniors the discount and waives VAT", () => {
    const b = computeBill({ ...base, patientAge: 72 }, pack, { contracts });
    expect(b.vatWaived).toBe(true);
    expect(b.vat).toBe(0);
    expect(b.steps.find((s) => s.id === "senior")!.amount).toBeCloseTo(140, 2); // 20% of 700
  });

  it("caps a contract at its limit", () => {
    const b = computeBill(base, pack, { contracts: [{ ...contracts[0], limit: 100, excluded: [] }] });
    expect(b.steps.find((s) => s.id === "hmo")!.amount).toBe(100);
  });

  it("pays nothing from the national insurer for a self-pay patient", () => {
    const b = computeBill({ ...base, primaryPayer: "Self-pay", secondaryPayer: undefined }, pack, { contracts });
    expect(b.payersTotal).toBe(0);
    expect(b.patientShare).toBe(1012);
  });

  it("never lets payers cover more than the bill", () => {
    const b = computeBill({ ...base, lines: [{ amount: 200, category: "consult", vatExempt: true }] }, pack, { contracts });
    expect(b.patientShare).toBeGreaterThanOrEqual(0);
    expect(b.payersTotal).toBeLessThanOrEqual(200);
  });
});
