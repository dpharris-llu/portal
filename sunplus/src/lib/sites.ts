// Demo installation profiles. In production each hospital is its own
// installation with its own database; there is no cross-site data. The
// prototype has one demo site per institutional archetype (A-E), showing how
// one product scales from a rural clinic to an academic medical center.
// All names are fictional.

import type { CurrencyCode } from "./money";
import type { Lang } from "@/i18n/langs";

export type SiteId = "manila" | "kisii" | "bouake" | "kisumu" | "cebu";

/** The country data a demo site reuses (insurers, phone formats, names). */
export type SiteTemplate = "manila" | "kisii" | "bouake";

/**
 * Institutional archetypes. Each sets which modules a site starts with and
 * which capabilities it has. See docs/MODULE-CATALOG.md and decision D13.
 */
export type Archetype = "A" | "B" | "C" | "D" | "E";

/** Internet and power reliability: drives deployment and support, not modules. */
export type Connectivity = "good" | "intermittent" | "rare";

/** Local technical support: drives deployment and support, not modules. */
export type ItCapacity = "team" | "technician" | "none";

export interface ArchetypeProfile {
  /** Module groups switched on (matched against NavGroup.module). */
  modules: string[];
  /** Individual screens switched off even though their group is on. */
  hiddenRoutes: string[];
  /** Capabilities that change the synthetic data and some screens. */
  ct: boolean;
  operatingRooms: number;
  laborBeds: number;
  /**
   * Features switched on by default (the fifth level of the product
   * hierarchy: family > product area > module > capability > feature).
   * e.g. "mar.barcode": barcode verification in medication administration.
   */
  features: string[];
}

const ALL = [
  "home", "clinical", "ancillary", "adventist", "community",
  "billing", "finance", "materials", "assets", "hr", "analytics", "admin",
];

export const ARCHETYPES: Record<Archetype, ArchetypeProfile> = {
  // Rural clinic: primary care, basic diagnostics, dispensing, maternal health, outreach.
  A: {
    modules: ["home", "clinical", "ancillary", "adventist", "community", "billing", "finance", "materials", "hr", "analytics", "admin"],
    hiddenRoutes: ["/theatre/", "/radiology/", "/finance/payables/", "/finance/currency/", "/finance/budget/"],
    ct: false, operatingRooms: 0, laborBeds: 2, features: [],
  },
  // Small mission hospital: ambulatory, basic inpatient, maternity, emergency, lab, pharmacy, basic surgery.
  B: { modules: ALL, hiddenRoutes: [], ct: false, operatingRooms: 2, laborBeds: 4, features: [] },
  // Regional hospital: several specialties, surgery, advanced diagnostics, full business operations.
  C: { modules: ALL, hiddenRoutes: [], ct: true, operatingRooms: 3, laborBeds: 5, features: [] },
  // Urban tertiary hospital: complex and specialized care, intensive care, sophisticated revenue cycle.
  D: { modules: ALL, hiddenRoutes: [], ct: true, operatingRooms: 4, laborBeds: 5, features: ["mar.barcode"] },
  // Academic medical center: tertiary care plus education, research and advanced analytics.
  E: { modules: ALL, hiddenRoutes: [], ct: true, operatingRooms: 6, laborBeds: 6, features: ["mar.barcode"] },
};

export type GovReporting = "doh-philhealth" | "dhis2";

export interface SiteProfile {
  id: SiteId;
  archetype: Archetype;
  template: SiteTemplate;
  connectivity: Connectivity;
  itCapacity: ItCapacity;
  /** Prefixes for record and receipt numbers. */
  mrnPrefix: string;
  receiptPrefix: string;
  name: string;
  shortName: string;
  city: string;
  country: string;
  countryCode: string;
  beds: number;
  /** Broad size class used to scale synthetic data; derived from the archetype. */
  size: "teaching" | "district" | "clinic";
  baseCurrency: CurrencyCode;
  /** Currencies this site transacts in (base first). */
  currencies: CurrencyCode[];
  defaultLang: Lang;
  /** Languages switched on for this site (staff choose among them). */
  langs: Lang[];
  timeZone: string;
  vat: { name: string; rate: number };
  gov: GovReporting;
  /** Modules switched on: from the archetype (a hospital may adjust in settings). */
  modules: string[];
  payers: string[];
}


export const SITES: Record<SiteId, SiteProfile> = {
  // A: rural clinic, Côte d'Ivoire.
  bouake: {
    id: "bouake", archetype: "A", size: "clinic", template: "bouake", connectivity: "rare", itCapacity: "none",
    mrnPrefix: "CSA", receiptPrefix: "REC",
    name: "Centre de Santé Adventiste Bel-Air",
    shortName: "CSA Bel-Air",
    city: "Bouaké",
    country: "Côte d'Ivoire",
    countryCode: "CI",
    beds: 12,
    baseCurrency: "XOF",
    currencies: ["XOF", "EUR", "USD"],
    defaultLang: "fr",
    langs: ["fr", "en", "pt", "es", "sw", "fil", "ar"],
    timeZone: "Africa/Abidjan",
    vat: { name: "TVA", rate: 0.18 },
    gov: "dhis2",
    modules: ARCHETYPES.A.modules,
    payers: ["CMU (couverture maladie universelle)", "Mutuelle", "Self-pay", "Charity"],
  },
  // B: small mission hospital, Kenya.
  kisii: {
    id: "kisii", archetype: "B", size: "district", template: "kisii", connectivity: "intermittent", itCapacity: "technician",
    mrnPrefix: "HVAH", receiptPrefix: "RCT",
    name: "Hope Valley Adventist Hospital",
    shortName: "Hope Valley",
    city: "Kisii",
    country: "Kenya",
    countryCode: "KE",
    beds: 90,
    baseCurrency: "KES",
    currencies: ["KES", "USD"],
    defaultLang: "en",
    langs: ["en", "sw", "fr", "pt", "es", "fil", "ar"],
    timeZone: "Africa/Nairobi",
    vat: { name: "VAT", rate: 0.16 },
    gov: "dhis2",
    modules: ARCHETYPES.B.modules,
    payers: ["SHA (national insurance)", "Private insurer", "Corporate", "Self-pay", "Charity"],
  },
  // C: regional hospital, Kenya.
  kisumu: {
    id: "kisumu", archetype: "C", size: "district", template: "kisii", connectivity: "intermittent", itCapacity: "technician",
    mrnPrefix: "LARH", receiptPrefix: "RCT",
    name: "Lakeside Adventist Regional Hospital",
    shortName: "Lakeside Regional",
    city: "Kisumu",
    country: "Kenya",
    countryCode: "KE",
    beds: 200,
    baseCurrency: "KES",
    currencies: ["KES", "USD"],
    defaultLang: "en",
    langs: ["en", "sw", "fr", "pt", "es", "fil", "ar"],
    timeZone: "Africa/Nairobi",
    vat: { name: "VAT", rate: 0.16 },
    gov: "dhis2",
    modules: ARCHETYPES.C.modules,
    payers: ["SHA (national insurance)", "Private insurer", "Corporate", "Self-pay", "Charity"],
  },
  // D: urban tertiary hospital, Philippines (the pilot's profile).
  manila: {
    id: "manila", archetype: "D", size: "teaching", template: "manila", connectivity: "good", itCapacity: "team",
    mrnPrefix: "SAMC", receiptPrefix: "OR",
    name: "Sunrise Adventist Medical Center",
    shortName: "SAMC Manila",
    city: "Manila",
    country: "Philippines",
    countryCode: "PH",
    beds: 320,
    baseCurrency: "PHP",
    currencies: ["PHP", "USD"],
    defaultLang: "en",
    langs: ["en", "fil", "es", "fr", "pt", "sw", "ar"],
    timeZone: "Asia/Manila",
    vat: { name: "VAT", rate: 0.12 },
    gov: "doh-philhealth",
    modules: ARCHETYPES.D.modules,
    payers: ["PhilHealth", "Maxicare HMO (fictional)", "Intellicare HMO (fictional)", "Corporate", "Self-pay", "Charity"],
  },
  // E: academic medical center, Philippines.
  cebu: {
    id: "cebu", archetype: "E", size: "teaching", template: "manila", connectivity: "good", itCapacity: "team",
    mrnPrefix: "LAMC", receiptPrefix: "OR",
    name: "Lighthouse Adventist Academic Medical Center",
    shortName: "Lighthouse AMC",
    city: "Cebu",
    country: "Philippines",
    countryCode: "PH",
    beds: 600,
    baseCurrency: "PHP",
    currencies: ["PHP", "USD"],
    defaultLang: "en",
    langs: ["en", "fil", "es", "fr", "pt", "sw", "ar"],
    timeZone: "Asia/Manila",
    vat: { name: "VAT", rate: 0.12 },
    gov: "doh-philhealth",
    modules: ARCHETYPES.E.modules,
    payers: ["PhilHealth", "Maxicare HMO (fictional)", "Intellicare HMO (fictional)", "Corporate", "Self-pay", "Charity"],
  },
};

/** Demo sites in archetype order, A to E. */
export const SITE_LIST = Object.values(SITES).sort((x, y) => x.archetype.localeCompare(y.archetype));

/** Is this screen switched on for the site? (module group on, and not hidden by the archetype). */
export function routeEnabled(site: SiteProfile, module: string, href: string): boolean {
  return site.modules.includes(module) && !ARCHETYPES[site.archetype].hiddenRoutes.includes(href);
}

/** Relative size against the 320-bed Manila profile, for scaling synthetic volumes. */
export function sizeScale(site: SiteProfile): number {
  return site.beds / 320;
}
