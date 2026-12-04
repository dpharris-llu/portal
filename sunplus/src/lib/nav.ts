import type { Area } from "./rbac";

export interface NavItem {
  href: string;
  key: string; // message key for the label
  area: Area;
  icon: string;
}

export interface NavGroup {
  key: string; // message key for the group heading
  module: string; // module id, matched against SiteProfile.modules
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  { key: "nav.g.home", module: "home", items: [
    { href: "/", key: "nav.home", area: "home", icon: "home" },
  ]},
  { key: "nav.g.clinical", module: "clinical", items: [
    { href: "/patients/", key: "nav.patients", area: "patients", icon: "search" },
    { href: "/patients/register/", key: "nav.register", area: "patients", icon: "userPlus" },
    { href: "/opd/", key: "nav.opd", area: "clinical", icon: "stethoscope" },
    { href: "/emergency/", key: "nav.emergency", area: "clinical", icon: "siren" },
    { href: "/wards/", key: "nav.wards", area: "clinical", icon: "bed" },
    { href: "/nursing/", key: "nav.nursing", area: "clinical", icon: "pill" },
    { href: "/maternity/", key: "nav.maternity", area: "clinical", icon: "baby" },
    { href: "/theatre/", key: "nav.theatre", area: "clinical", icon: "scalpel" },
  ]},
  { key: "nav.g.ancillary", module: "ancillary", items: [
    { href: "/lab/", key: "nav.lab", area: "lab", icon: "flask" },
    { href: "/pharmacy/", key: "nav.pharmacy", area: "pharmacy", icon: "capsule" },
    { href: "/radiology/", key: "nav.radiology", area: "radiology", icon: "scan" },
  ]},
  { key: "nav.g.adventist", module: "adventist", items: [
    { href: "/lifestyle/", key: "nav.lifestyle", area: "adventist", icon: "leaf" },
    { href: "/chaplaincy/", key: "nav.chaplaincy", area: "adventist", icon: "heartHand" },
  ]},
  { key: "nav.g.community", module: "community", items: [
    { href: "/outreach/", key: "nav.outreach", area: "community", icon: "village" },
    { href: "/telemedicine/", key: "nav.telemedicine", area: "community", icon: "video" },
  ]},
  { key: "nav.g.billing", module: "billing", items: [
    { href: "/billing/", key: "nav.billing", area: "billing", icon: "receipt" },
    { href: "/cashier/", key: "nav.cashier", area: "billing", icon: "cash" },
    { href: "/claims/", key: "nav.claims", area: "billing", icon: "shield" },
  ]},
  { key: "nav.g.finance", module: "finance", items: [
    { href: "/finance/ledger/", key: "nav.ledger", area: "finance", icon: "book" },
    { href: "/finance/payables/", key: "nav.payables", area: "finance", icon: "swap" },
    { href: "/finance/currency/", key: "nav.currency", area: "finance", icon: "coins" },
    { href: "/finance/budget/", key: "nav.budget", area: "finance", icon: "chartPie" },
  ]},
  { key: "nav.g.materials", module: "materials", items: [
    { href: "/materials/", key: "nav.materials", area: "materials", icon: "box" },
  ]},
  { key: "nav.g.assets", module: "assets", items: [
    { href: "/assets/", key: "nav.assets", area: "assets", icon: "wrench" },
  ]},
  { key: "nav.g.hr", module: "hr", items: [
    { href: "/hr/", key: "nav.hr", area: "hr", icon: "people" },
  ]},
  { key: "nav.g.analytics", module: "analytics", items: [
    { href: "/analytics/", key: "nav.analytics", area: "analytics", icon: "chart" },
    { href: "/reports/", key: "nav.reports", area: "reports", icon: "file" },
  ]},
  { key: "nav.g.admin", module: "admin", items: [
    { href: "/sync/", key: "nav.sync", area: "home", icon: "sync" },
    { href: "/privacy/", key: "nav.privacy", area: "privacy", icon: "lock" },
    { href: "/interop/", key: "nav.interop", area: "admin", icon: "plug" },
    { href: "/settings/", key: "nav.settings", area: "admin", icon: "gear" },
    { href: "/settings/billing/", key: "nav.billingRules", area: "finance", icon: "receipt" },
  ]},
];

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
  return NAV.flatMap((g) => g.items);
}
