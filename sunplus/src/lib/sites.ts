// Demo installation profiles. In production each hospital is its own
// installation with its own database; there is no cross-site data. The
// prototype lets you switch profile to show how one product scales from a
// rural clinic to a teaching hospital. All names are fictional.

import type { CurrencyCode } from "./money";
import type { Lang } from "@/i18n/langs";

export type SiteId = "manila" | "kisii" | "bouake";

export type GovReporting = "doh-philhealth" | "dhis2";

export interface SiteProfile {
  id: SiteId;
  name: string;
  shortName: string;
  city: string;
  country: string;
  countryCode: string;
  size: "teaching" | "district" | "clinic";
  beds: number;
  baseCurrency: CurrencyCode;
  /** Currencies this site transacts in (base first). */
  currencies: CurrencyCode[];
  defaultLang: Lang;
  /** Languages switched on for this site (staff choose among them). */
  langs: Lang[];
  timeZone: string;
  vat: { name: string; rate: number };
  gov: GovReporting;
  /** Modules switched on. Small sites turn off what they do not run. */
  modules: string[];
  payers: string[];
}

const ALL = [
  "home", "clinical", "ancillary", "adventist", "community",
  "billing", "finance", "materials", "assets", "hr", "analytics", "admin",
];

export const SITES: Record<SiteId, SiteProfile> = {
  manila: {
    id: "manila",
    name: "Sunrise Adventist Medical Center",
    shortName: "SAMC Manila",
    city: "Manila",
    country: "Philippines",
    countryCode: "PH",
    size: "teaching",
    beds: 320,
    baseCurrency: "PHP",
    currencies: ["PHP", "USD"],
    defaultLang: "en",
    langs: ["en", "fil", "es", "fr", "pt", "sw", "ar"],
    timeZone: "Asia/Manila",
    vat: { name: "VAT", rate: 0.12 },
    gov: "doh-philhealth",
    modules: ALL,
    payers: ["PhilHealth", "Maxicare HMO (fictional)", "Intellicare HMO (fictional)", "Corporate", "Self-pay", "Charity"],
  },
  kisii: {
    id: "kisii",
    name: "Hope Valley Adventist Hospital",
    shortName: "Hope Valley",
    city: "Kisii",
    country: "Kenya",
    countryCode: "KE",
    size: "district",
    beds: 90,
    baseCurrency: "KES",
    currencies: ["KES", "USD"],
    defaultLang: "en",
    langs: ["en", "sw", "fr", "pt", "es", "fil", "ar"],
    timeZone: "Africa/Nairobi",
    vat: { name: "VAT", rate: 0.16 },
    gov: "dhis2",
    modules: ALL,
    payers: ["SHA (national insurance)", "Private insurer", "Corporate", "Self-pay", "Charity"],
  },
  bouake: {
    id: "bouake",
    name: "Centre de Santé Adventiste Bel-Air",
    shortName: "CSA Bel-Air",
    city: "Bouaké",
    country: "Côte d'Ivoire",
    countryCode: "CI",
    size: "clinic",
    beds: 12,
    baseCurrency: "XOF",
    currencies: ["XOF", "EUR", "USD"],
    defaultLang: "fr",
    langs: ["fr", "en", "pt", "es", "sw", "fil", "ar"],
    timeZone: "Africa/Abidjan",
    vat: { name: "TVA", rate: 0.18 },
    gov: "dhis2",
    // A 12-bed clinic does not run a theatre, a radiology department,
    // or a full general ledger team. The same product, fewer modules.
    modules: ["home", "clinical", "ancillary", "adventist", "community", "billing", "finance", "materials", "hr", "analytics", "admin"],
    payers: ["CMU (couverture maladie universelle)", "Mutuelle", "Self-pay", "Charity"],
  },
};

export const SITE_LIST = Object.values(SITES);
