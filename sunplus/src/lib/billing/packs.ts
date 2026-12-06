// Country packs: national insurer tariffs, statutory discounts and starting
// contracts. Maintained centrally with a country champion; hospitals cannot
// edit them. All figures are synthetic placeholders for the prototype, not
// real PhilHealth, SHA or CMU rates.

import { localPrice } from "@/data/reference";
import type { CurrencyCode } from "@/lib/money";
import type { CountryPack } from "./types";

/** Reference case rates in USD, converted to each country's currency. Synthetic. */
const CASE_RATE_USD: Record<string, number> = {
  "J18.9": 270, "A90": 280, "O80": 110, "O82": 330, "K35.8": 420, "I10": 160,
  "E11.9": 180, "A09": 105, "N39.0": 95, "B50.9": 90, "I21.9": 640,
};

function tariffs(cur: CurrencyCode, scale = 1): Record<string, number> {
  return Object.fromEntries(Object.entries(CASE_RATE_USD).map(([k, v]) => [k, localPrice(v * scale, cur)]));
}

const CATEGORIES = ["consult", "room", "procedure", "lab", "imaging", "drug", "supply"];

export const COUNTRY_PACKS: Record<string, CountryPack> = {
  PH: {
    country: "Philippines",
    countryCode: "PH",
    version: "2026.2",
    maintainer: "SSD Division IT (example)",
    categories: CATEGORIES,
    steps: [
      {
        kind: "nationalTariff", id: "ph-philhealth", payer: "PhilHealth", label: "PhilHealth case rate",
        tariffs: tariffs("PHP"), defaultAmount: localPrice(80, "PHP"),
        legalBasis: "PhilHealth case-rate circulars (synthetic figures)",
      },
      {
        kind: "statutoryDiscount", id: "ph-senior-pwd", label: "Senior citizen / PWD discount",
        pct: 0.2, minAge: 60, disabilityCard: true, vatExempt: true,
        legalBasis: "RA 9994 (seniors) and RA 10754 (PWD): 20% discount and VAT exemption",
      },
      { kind: "contracts" },
    ],
    defaultContracts: [
      { kind: "contract", id: "ph-maxicare", payer: "Maxicare HMO (fictional)", pct: 0.8, limit: localPrice(1000, "PHP"), excluded: [] },
      { kind: "contract", id: "ph-intellicare", payer: "Intellicare HMO (fictional)", pct: 0.8, limit: localPrice(1000, "PHP"), excluded: ["supply"] },
      { kind: "contract", id: "ph-corporate", payer: "Corporate", pct: 1, limit: localPrice(1500, "PHP"), excluded: [] },
    ],
  },
  KE: {
    country: "Kenya",
    countryCode: "KE",
    version: "2026.1",
    maintainer: "ECD Division IT (example)",
    categories: CATEGORIES,
    steps: [
      {
        kind: "nationalTariff", id: "ke-sha", payer: "SHA (national insurance)", label: "SHA tariff",
        tariffs: tariffs("KES", 0.8), defaultAmount: localPrice(60, "KES"),
        legalBasis: "Social Health Authority tariffs (synthetic figures)",
      },
      { kind: "contracts" },
    ],
    defaultContracts: [
      { kind: "contract", id: "ke-private", payer: "Private insurer", pct: 0.8, limit: localPrice(1000, "KES"), excluded: [] },
      { kind: "contract", id: "ke-corporate", payer: "Corporate", pct: 1, limit: localPrice(1500, "KES"), excluded: [] },
    ],
  },
  CI: {
    country: "Côte d'Ivoire",
    countryCode: "CI",
    version: "2026.1",
    maintainer: "WAD Division IT (example)",
    categories: CATEGORIES,
    steps: [
      {
        kind: "nationalTariff", id: "ci-cmu", payer: "CMU (couverture maladie universelle)", label: "CMU (forfait)",
        tariffs: tariffs("XOF", 0.7), defaultAmount: localPrice(50, "XOF"),
        legalBasis: "Couverture maladie universelle, tarifs conventionnels (synthetic figures)",
      },
      { kind: "contracts" },
    ],
    defaultContracts: [
      { kind: "contract", id: "ci-mutuelle", payer: "Mutuelle", pct: 0.8, limit: localPrice(800, "XOF"), excluded: [] },
    ],
  },
};

export function countryPack(countryCode: string): CountryPack {
  return COUNTRY_PACKS[countryCode] ?? COUNTRY_PACKS.PH;
}
