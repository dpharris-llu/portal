import { describe, expect, it } from "vitest";
import { accounts } from "@/data/accounting";
import { patient } from "@/data/people";
import { convert } from "@/lib/money";
import { SITES, type SiteId } from "@/lib/sites";
import { computeBill } from "./engine";
import { countryPack } from "./packs";

describe.each(Object.keys(SITES) as SiteId[])("country pack for %s", (siteId) => {
  const site = SITES[siteId];
  const pack = countryPack(site.countryCode);

  it("has a national insurer tariff and default contracts", () => {
    expect(pack.countryCode).toBe(site.countryCode);
    expect(pack.steps.some((s) => s.kind === "nationalTariff")).toBe(true);
    expect(pack.steps.filter((s) => s.kind === "contracts")).toHaveLength(1);
  });

  it("splits every synthetic account so the money adds up", () => {
    for (const acc of accounts(siteId)) {
      const lines = acc.lines.map((l) => ({ amount: convert({ amount: l.unit.amount * l.qty, currency: l.unit.currency }, site.baseCurrency).amount, category: l.category, vatExempt: l.vatExempt }));
      const b = computeBill(
        { lines, vatRate: site.vat.rate, diagnosis: acc.diagnosis, primaryPayer: acc.payer, secondaryPayer: acc.secondary, patientAge: patient(siteId, acc.patientId)?.age ?? 0, disabilityCard: false },
        pack,
        { contracts: pack.defaultContracts },
      );
      expect(b.patientShare).toBeGreaterThanOrEqual(0);
      for (const st of b.steps) expect(st.amount).toBeGreaterThanOrEqual(0);
      expect(b.payersTotal + b.patientShare).toBeCloseTo(b.gross + b.vat, 1);
      // A member of the national insurer always gets something from it.
      const tariff = pack.steps.find((x) => x.kind === "nationalTariff" && x.payer === acc.payer);
      if (tariff && tariff.kind === "nationalTariff") expect(b.steps.find((st) => st.id === tariff.id)!.amount).toBeGreaterThan(0);
    }
  });
});
