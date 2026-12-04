// The billing rules engine: one pure function, no country or hospital logic
// inside. Everything specific comes in as data (CountryPack + hospital config).

import type { BillInput, BillResult, ContractRule, CountryPack, HospitalBillingConfig, StepResult, StatutoryDiscountRule } from "./types";

const round2 = (n: number) => Math.round(n * 100) / 100;

function qualifies(rule: StatutoryDiscountRule, input: BillInput): boolean {
  return (rule.minAge !== undefined && input.patientAge >= rule.minAge) || (!!rule.disabilityCard && input.disabilityCard);
}

export function computeBill(input: BillInput, pack: CountryPack, config: Pick<HospitalBillingConfig, "contracts">): BillResult {
  const gross = input.lines.reduce((s, l) => s + l.amount, 0);
  const vatable = input.lines.filter((l) => !l.vatExempt).reduce((s, l) => s + l.amount, 0);

  // VAT is waived when a statutory discount with a VAT exemption applies.
  const vatWaived = pack.steps.some((s) => s.kind === "statutoryDiscount" && s.vatExempt && qualifies(s, input));
  const vat = vatWaived ? 0 : round2(vatable * input.vatRate);

  let remaining = gross + vat;
  const steps: StepResult[] = [];
  const push = (r: Omit<StepResult, "remainingAfter">) => {
    remaining = round2(remaining - r.amount);
    steps.push({ ...r, amount: round2(r.amount), remainingAfter: remaining });
  };

  for (const step of pack.steps) {
    if (step.kind === "statutoryDiscount") {
      const ok = qualifies(step, input);
      push({ id: step.id, label: step.label, owner: "country", amount: ok ? remaining * step.pct : 0, applied: ok, reason: "pct", detail: `${Math.round(step.pct * 100)}%` });
    } else if (step.kind === "nationalTariff") {
      const covered = input.primaryPayer === step.payer;
      const tariff = step.tariffs[input.diagnosis] ?? step.defaultAmount;
      push({
        id: step.id, label: step.label, owner: "country", applied: covered,
        amount: covered ? Math.min(tariff, remaining) : 0,
        reason: !covered ? "notMember" : input.diagnosis in step.tariffs ? "caseRate" : "defaultRate",
        detail: input.diagnosis,
      });
    } else {
      const c: ContractRule | undefined = config.contracts.find((x) => x.payer === input.secondaryPayer);
      if (!c) continue;
      // Excluded categories are not covered: the contract applies only to the
      // covered share of what remains.
      const excluded = input.lines.filter((l) => c.excluded.includes(l.category)).reduce((s, l) => s + l.amount, 0);
      const coveredShare = gross > 0 ? (gross - excluded) / gross : 0;
      const amount = Math.min(remaining * coveredShare * c.pct, c.limit, remaining);
      push({ id: c.id, label: c.payer, owner: "hospital", amount: Math.max(0, amount), applied: true, reason: "pct", detail: `${Math.round(c.pct * 100)}%` });
    }
  }

  const payersTotal = round2(steps.reduce((s, x) => s + x.amount, 0));
  return { gross: round2(gross), vat, vatWaived, steps, payersTotal, patientShare: Math.max(0, remaining) };
}

/** Compare two configurations for the same bill: what changes for the patient. */
export function diffBills(before: BillResult, after: BillResult): number {
  return round2(after.patientShare - before.patientShare);
}
