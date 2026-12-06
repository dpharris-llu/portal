"use client";

// A hospital's billing settings, stored as numbered versions. Saving never
// overwrites: it adds a new version (offline outbox + audit trail), so any
// earlier version can be restored and every change shows who made it.

import { useCallback, useMemo } from "react";
import { useApp } from "@/lib/store";
import { localPrice } from "@/data/reference";
import { countryPack } from "./packs";
import type { CountryPack, HospitalBillingConfig } from "./types";

const COLLECTION = "billingConfig";

export function defaultConfig(siteId: string, pack: CountryPack, baseCurrency: Parameters<typeof localPrice>[1]): HospitalBillingConfig {
  return {
    siteId,
    version: 0,
    contracts: pack.defaultContracts.map((c) => ({ ...c, excluded: [...c.excluded] })),
    charityApprovalLimit: localPrice(200, baseCurrency),
    note: `Defaults from the ${pack.country} country pack ${pack.version}`,
  };
}

export function useBillingConfig() {
  const app = useApp();
  const pack = countryPack(app.site.countryCode);
  const saved = app.list<HospitalBillingConfig>(COLLECTION);
  const history = useMemo(() => {
    const own = saved.filter((c) => c.siteId === app.siteId).sort((a, b) => b.version - a.version);
    return [...own, defaultConfig(app.siteId, pack, app.site.baseCurrency)];
  }, [saved, app.siteId, pack, app.site.baseCurrency]);
  const current = history[0];

  const { save: saveRecord } = app;
  const save = useCallback(
    (next: Omit<HospitalBillingConfig, "siteId" | "version">, summary: string) => {
      const rec: HospitalBillingConfig = {
        ...next,
        siteId: app.siteId,
        version: current.version + 1,
        changedBy: app.userName,
        changedAt: new Date().toISOString(),
      };
      saveRecord(COLLECTION, rec, { kind: "Billing rules", summary: `v${rec.version}: ${summary}` });
    },
    [app.siteId, app.userName, current.version, saveRecord],
  );

  return { pack, current, history, save };
}
