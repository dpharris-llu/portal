import type { Area } from "./rbac";
import { routeEnabled, type SiteProfile } from "./sites";

// Navigation follows the product structure in docs/MODULE-CATALOG.md:
// six families, 21 product areas, and the screens built so far.

export interface NavItem {
  href: string;
  key: string; // message key for the label
  area: Area; // permission area (rbac.ts)
  icon: string;
  module: string; // module id, matched against SiteProfile.modules
}

export type Family = "clinical" | "business" | "people" | "quality" | "data" | "platform";

export interface NavGroup {
  key: string; // message key for the product area name
  family: Family;
  /** Catalog number (1-21). */
  n: number;
  items: NavItem[];
}

export const FAMILIES: { id: Family; key: string }[] = [
  { id: "clinical", key: "nav.f.clinical" },
  { id: "business", key: "nav.f.business" },
  { id: "people", key: "nav.f.people" },
  { id: "quality", key: "nav.f.quality" },
  { id: "data", key: "nav.f.data" },
  { id: "platform", key: "nav.f.platform" },
];

/** The dashboard sits above the product areas. */
export const HOME: NavItem = { href: "/", key: "nav.home", area: "home", icon: "home", module: "home" };

const i = (href: string, key: string, area: Area, icon: string, module: string): NavItem => ({ href, key, area, icon, module });

export const NAV: NavGroup[] = [
  // Clinical
  { n: 1, key: "nav.a.access", family: "clinical", items: [
    i("/patients/", "nav.patients", "patients", "search", "clinical"),
    i("/patients/register/", "nav.register", "patients", "userPlus", "clinical"),
  ]},
  { n: 2, key: "nav.a.record", family: "clinical", items: [
    i("/patients/chart/", "nav.chart", "patients", "file", "clinical"),
  ]},
  { n: 3, key: "nav.a.ambulatory", family: "clinical", items: [
    i("/opd/", "nav.opd", "clinical", "stethoscope", "clinical"),
    i("/telemedicine/", "nav.telemedicine", "community", "video", "community"),
  ]},
  { n: 4, key: "nav.a.emergency", family: "clinical", items: [
    i("/emergency/", "nav.emergency", "clinical", "siren", "clinical"),
  ]},
  { n: 5, key: "nav.a.inpatient", family: "clinical", items: [
    i("/wards/", "nav.wards", "clinical", "bed", "clinical"),
    i("/nursing/", "nav.nursing", "clinical", "pill", "clinical"),
  ]},
  { n: 6, key: "nav.a.periop", family: "clinical", items: [
    i("/theatre/", "nav.theatre", "clinical", "scalpel", "clinical"),
  ]},
  { n: 7, key: "nav.a.mch", family: "clinical", items: [
    i("/maternity/", "nav.maternity", "clinical", "baby", "clinical"),
  ]},
  { n: 8, key: "nav.a.diagnostics", family: "clinical", items: [
    i("/lab/", "nav.lab", "lab", "flask", "ancillary"),
    i("/radiology/", "nav.radiology", "radiology", "scan", "ancillary"),
  ]},
  { n: 9, key: "nav.a.pharmacy", family: "clinical", items: [
    i("/pharmacy/", "nav.pharmacy", "pharmacy", "capsule", "ancillary"),
  ]},
  { n: 10, key: "nav.a.wholeperson", family: "clinical", items: [
    i("/lifestyle/", "nav.lifestyle", "adventist", "leaf", "adventist"),
    i("/chaplaincy/", "nav.chaplaincy", "adventist", "heartHand", "adventist"),
    i("/outreach/", "nav.outreach", "community", "village", "community"),
  ]},
  // Business
  { n: 11, key: "nav.a.revenue", family: "business", items: [
    i("/billing/", "nav.billing", "billing", "receipt", "billing"),
    i("/cashier/", "nav.cashier", "billing", "cash", "billing"),
    i("/claims/", "nav.claims", "billing", "shield", "billing"),
    i("/settings/billing/", "nav.billingRules", "finance", "gear", "billing"),
  ]},
  { n: 12, key: "nav.a.finance", family: "business", items: [
    i("/finance/ledger/", "nav.ledger", "finance", "book", "finance"),
    i("/finance/payables/", "nav.payables", "finance", "swap", "finance"),
    i("/finance/currency/", "nav.currency", "finance", "coins", "finance"),
    i("/finance/budget/", "nav.budget", "finance", "chartPie", "finance"),
  ]},
  { n: 13, key: "nav.a.supply", family: "business", items: [
    i("/materials/", "nav.materials", "materials", "box", "materials"),
  ]},
  { n: 14, key: "nav.a.facilities", family: "business", items: [
    i("/assets/", "nav.assets", "assets", "wrench", "assets"),
  ]},
  // People and learning
  { n: 15, key: "nav.a.hr", family: "people", items: [
    i("/hr/", "nav.hr", "hr", "people", "hr"),
  ]},
  { n: 16, key: "nav.a.education", family: "people", items: [] },
  { n: 17, key: "nav.a.research", family: "people", items: [] },
  // Quality and governance
  { n: 18, key: "nav.a.quality", family: "quality", items: [] },
  { n: 19, key: "nav.a.governance", family: "quality", items: [
    i("/privacy/", "nav.privacy", "privacy", "lock", "admin"),
  ]},
  // Data
  { n: 20, key: "nav.a.analytics", family: "data", items: [
    i("/analytics/", "nav.analytics", "analytics", "chart", "analytics"),
    i("/reports/", "nav.reports", "reports", "file", "analytics"),
  ]},
  // Platform
  { n: 21, key: "nav.a.platform", family: "platform", items: [
    i("/sync/", "nav.sync", "home", "sync", "admin"),
    i("/interop/", "nav.interop", "admin", "plug", "admin"),
    i("/settings/", "nav.settings", "admin", "gear", "admin"),
  ]},
];

/** Screens switched on at this site (by module and archetype), before role checks. */
export function siteItems(site: SiteProfile, items: NavItem[]): NavItem[] {
  return items.filter((it) => routeEnabled(site, it.module, it.href));
}

/**
 * Each role's everyday screens, most used first. They lead the role's
 * workspace and fill the phone's bottom bar.
 */
export const ROLE_FAVOURITES: Record<string, string[]> = {
  doctor: ["/opd/", "/patients/", "/wards/", "/lab/"],
  nurse: ["/nursing/", "/wards/", "/patients/", "/maternity/"],
  registrar: ["/patients/register/", "/patients/", "/billing/"],
  labtech: ["/lab/", "/patients/"],
  pharmacist: ["/pharmacy/", "/materials/", "/patients/"],
  radiographer: ["/radiology/", "/patients/"],
  cashier: ["/cashier/", "/billing/", "/claims/"],
  accountant: ["/finance/ledger/", "/finance/payables/", "/settings/billing/", "/claims/"],
  storekeeper: ["/materials/", "/assets/"],
  hr: ["/hr/", "/analytics/"],
  chaplain: ["/chaplaincy/", "/lifestyle/", "/patients/"],
  admin: ["/", "/analytics/", "/patients/", "/settings/"],
};

export function allItems(): NavItem[] {
  return [HOME, ...NAV.flatMap((g) => g.items)];
}
