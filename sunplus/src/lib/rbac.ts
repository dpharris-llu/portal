// Role-based access control. In production, roles and permissions are data
// (editable per hospital) and are enforced on the hospital server; the client
// check below only shapes the interface.

export type Role =
  | "doctor" | "nurse" | "registrar" | "labtech" | "pharmacist"
  | "radiographer" | "cashier" | "accountant" | "storekeeper"
  | "hr" | "chaplain" | "admin";

export const ROLES: Role[] = [
  "doctor", "nurse", "registrar", "labtech", "pharmacist", "radiographer",
  "cashier", "accountant", "storekeeper", "hr", "chaplain", "admin",
];

/** Permission areas match the navigation groups and a few finer areas. */
export type Area =
  | "home" | "patients" | "clinical" | "lab" | "pharmacy" | "radiology"
  | "adventist" | "community" | "billing" | "finance" | "materials"
  | "assets" | "hr" | "analytics" | "reports" | "admin" | "privacy";

const GRANTS: Record<Role, Area[]> = {
  doctor: ["home", "patients", "clinical", "lab", "pharmacy", "radiology", "adventist", "community", "analytics"],
  nurse: ["home", "patients", "clinical", "adventist", "community"],
  registrar: ["home", "patients", "billing"],
  labtech: ["home", "patients", "lab"],
  pharmacist: ["home", "patients", "pharmacy", "materials"],
  radiographer: ["home", "patients", "radiology"],
  cashier: ["home", "patients", "billing"],
  accountant: ["home", "billing", "finance", "materials", "assets", "analytics", "reports"],
  storekeeper: ["home", "materials", "assets"],
  hr: ["home", "hr", "analytics"],
  chaplain: ["home", "patients", "adventist", "community"],
  admin: ["home", "patients", "clinical", "lab", "pharmacy", "radiology", "adventist", "community", "billing", "finance", "materials", "assets", "hr", "analytics", "reports", "admin", "privacy"],
};

export function can(role: Role, area: Area): boolean {
  return GRANTS[role].includes(area);
}
