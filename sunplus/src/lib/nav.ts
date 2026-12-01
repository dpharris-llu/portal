import type { Area } from "./rbac";

export interface NavItem {
  href: string;
  key: string; // message key for the label
  area: Area;
}

export interface NavGroup {
  key: string; // message key for the group heading
  module: string; // module id, matched against SiteProfile.modules
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  { key: "nav.g.home", module: "home", items: [
    { href: "/", key: "nav.home", area: "home" },
  ]},
  { key: "nav.g.clinical", module: "clinical", items: [
    { href: "/patients/", key: "nav.patients", area: "patients" },
    { href: "/patients/register/", key: "nav.register", area: "patients" },
    { href: "/opd/", key: "nav.opd", area: "clinical" },
    { href: "/emergency/", key: "nav.emergency", area: "clinical" },
    { href: "/wards/", key: "nav.wards", area: "clinical" },
    { href: "/nursing/", key: "nav.nursing", area: "clinical" },
    { href: "/maternity/", key: "nav.maternity", area: "clinical" },
    { href: "/theatre/", key: "nav.theatre", area: "clinical" },
  ]},
  { key: "nav.g.ancillary", module: "ancillary", items: [
    { href: "/lab/", key: "nav.lab", area: "lab" },
    { href: "/pharmacy/", key: "nav.pharmacy", area: "pharmacy" },
    { href: "/radiology/", key: "nav.radiology", area: "radiology" },
  ]},
  { key: "nav.g.adventist", module: "adventist", items: [
    { href: "/lifestyle/", key: "nav.lifestyle", area: "adventist" },
    { href: "/chaplaincy/", key: "nav.chaplaincy", area: "adventist" },
  ]},
  { key: "nav.g.community", module: "community", items: [
    { href: "/outreach/", key: "nav.outreach", area: "community" },
    { href: "/telemedicine/", key: "nav.telemedicine", area: "community" },
  ]},
  { key: "nav.g.billing", module: "billing", items: [
    { href: "/billing/", key: "nav.billing", area: "billing" },
    { href: "/cashier/", key: "nav.cashier", area: "billing" },
    { href: "/claims/", key: "nav.claims", area: "billing" },
  ]},
  { key: "nav.g.finance", module: "finance", items: [
    { href: "/finance/ledger/", key: "nav.ledger", area: "finance" },
    { href: "/finance/payables/", key: "nav.payables", area: "finance" },
    { href: "/finance/currency/", key: "nav.currency", area: "finance" },
    { href: "/finance/budget/", key: "nav.budget", area: "finance" },
  ]},
  { key: "nav.g.materials", module: "materials", items: [
    { href: "/materials/", key: "nav.materials", area: "materials" },
  ]},
  { key: "nav.g.assets", module: "assets", items: [
    { href: "/assets/", key: "nav.assets", area: "assets" },
  ]},
  { key: "nav.g.hr", module: "hr", items: [
    { href: "/hr/", key: "nav.hr", area: "hr" },
  ]},
  { key: "nav.g.analytics", module: "analytics", items: [
    { href: "/analytics/", key: "nav.analytics", area: "analytics" },
    { href: "/reports/", key: "nav.reports", area: "reports" },
  ]},
  { key: "nav.g.admin", module: "admin", items: [
    { href: "/sync/", key: "nav.sync", area: "home" },
    { href: "/privacy/", key: "nav.privacy", area: "privacy" },
    { href: "/interop/", key: "nav.interop", area: "admin" },
    { href: "/settings/", key: "nav.settings", area: "admin" },
  ]},
];
