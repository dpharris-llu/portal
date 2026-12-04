// Synthetic patients and staff. Every name, number and record is invented.
// Each site has its own name pool so the demo looks plausible in each
// country; there is no shared patient index across hospitals.

import { SITES, type SiteId } from "@/lib/sites";
import { daysAgo, int, pick, rng } from "./rng";

const NAMES: Record<SiteId, { f: string[]; m: string[]; last: string[]; places: string[] }> = {
  manila: {
    f: ["Maria", "Angelica", "Rosalinda", "Jasmine", "Kristine", "Lourdes", "Teresita", "Mylene", "Joy", "Camille", "Divina", "Aileen"],
    m: ["Jose", "Ramon", "Antonio", "Mark", "Jerome", "Rodel", "Eduardo", "Paolo", "Rogelio", "Carlo", "Benjie", "Arnel"],
    last: ["Santos", "Reyes", "Cruz", "Bautista", "Garcia", "Mendoza", "Dela Cruz", "Villanueva", "Ramos", "Aquino", "Navarro", "Castillo", "Lim", "Tan", "Fernandez"],
    places: ["Sampaloc, Manila", "Tondo, Manila", "Pasay City", "Quezon City", "Caloocan", "Malate, Manila", "Antipolo, Rizal", "Bacoor, Cavite"],
  },
  kisii: {
    f: ["Mary", "Grace", "Faith", "Mercy", "Esther", "Joyce", "Beatrice", "Nyaboke", "Kerubo", "Moraa", "Winnie", "Lilian"],
    m: ["John", "Peter", "Samuel", "Dennis", "Brian", "Ongeri", "Nyamweya", "Kevin", "Joseph", "Evans", "Moses", "Hezron"],
    last: ["Onchiri", "Nyakundi", "Mogaka", "Ombati", "Momanyi", "Otieno", "Kemunto", "Ondieki", "Masese", "Nyabuto", "Kiprono", "Wanjiru"],
    places: ["Kisii town", "Nyamache", "Ogembo", "Keroka", "Suneka", "Marani", "Nyamira", "Masimba"],
  },
  kisumu: {
    f: ["Achieng", "Akinyi", "Atieno", "Awino", "Adhiambo", "Anyango", "Grace", "Mercy", "Janet", "Lucy"],
    m: ["Otieno", "Odhiambo", "Ochieng", "Onyango", "Omondi", "Owino", "George", "Collins", "Victor", "Kevin"],
    last: ["Otieno", "Odhiambo", "Ouma", "Okoth", "Oduor", "Ogola", "Owuor", "Omolo", "Wekesa", "Barasa", "Wanyama", "Akoth"],
    places: ["Kisumu city", "Ahero", "Maseno", "Kombewa", "Muhoroni", "Kondele", "Nyalenda", "Bondo"],
  },
  cebu: {
    f: ["Maricel", "Rhea", "Jennifer", "Lovely", "Cristina", "Rowena", "Angeline", "Mae", "Jocelyn", "Princess"],
    m: ["Junrey", "Ramil", "Jessie", "Romeo", "Christian", "Dante", "Jerson", "Rolando", "Bryan", "Ariel"],
    last: ["Cabahug", "Uy", "Villamor", "Abellana", "Sanchez", "Ybañez", "Gonzales", "Labra", "Cuizon", "Pepito", "Alcoseba", "Rosales"],
    places: ["Cebu City", "Talisay", "Mandaue", "Lapu-Lapu", "Minglanilla", "Consolacion", "Liloan", "Naga"],
  },
  bouake: {
    f: ["Aya", "Adjoua", "Mariam", "Fatou", "Akissi", "Affoué", "Clarisse", "Bintou", "Estelle", "Amenan"],
    m: ["Kouassi", "Konan", "Yao", "Moussa", "Koffi", "Ibrahim", "Serge", "Drissa", "Arsène", "N'Guessan"],
    last: ["Kouamé", "Koné", "Traoré", "Yao", "Kouadio", "Ouattara", "Bamba", "Diabaté", "N'Dri", "Coulibaly"],
    places: ["Bel-Air, Bouaké", "Koko, Bouaké", "Air France, Bouaké", "Dar-es-Salam, Bouaké", "Sakassou", "Béoumi"],
  },
};

export interface Patient {
  id: string;
  mrn: string;
  given: string;
  family: string;
  sex: "F" | "M";
  birthDate: string;
  age: number;
  phone: string;
  address: string;
  nationalId?: string;
  payer: string;
  memberNo?: string;
  allergies: string[];
  problems: string[]; // ICD-10 codes
  bloodGroup: string;
  lastVisit: string;
  religion?: string;
  consent: { treatment: boolean; research: boolean; sms: boolean; spiritualCare: boolean };
  /** Possible duplicate in the master patient index. */
  duplicateOf?: string;
}

const ALLERGIES = ["Penicillin", "Sulfa drugs", "Aspirin", "Peanuts", "Latex", "Iodinated contrast"];
const PROBLEMS = ["I10", "E11.9", "J45.9", "E78.5", "B20", "N18.5", "E66.0", "Z72.0", "Z34.9", "A15.0"];
const BLOOD = ["O+", "O+", "A+", "B+", "AB+", "O-", "A-", "B-"];

const cache = new Map<SiteId, Patient[]>();

export function patients(site: SiteId): Patient[] {
  const hit = cache.get(site);
  if (hit) return hit;
  const pool = NAMES[site];
  const r = rng(`patients-${site}`);
  const prefix = SITES[site].mrnPrefix;
  const tpl = SITES[site].template;
  const out: Patient[] = [];
  // Enough synthetic people to fill a realistic share of the site's beds.
  const count = Math.max(48, Math.round(SITES[site].beds * 1.1));
  for (let i = 0; i < count; i++) {
    const sex: "F" | "M" = r() < 0.55 ? "F" : "M";
    const age = i % 9 === 0 ? int(r, 0, 12) : int(r, 16, 84);
    const birthYear = 2026 - age;
    const given = pick(r, sex === "F" ? pool.f : pool.m);
    const family = pick(r, pool.last);
    const payer =
      tpl === "manila" ? pick(r, ["PhilHealth", "PhilHealth", "PhilHealth", "Maxicare HMO (fictional)", "Intellicare HMO (fictional)", "Self-pay", "Corporate"])
      : tpl === "kisii" ? pick(r, ["SHA (national insurance)", "SHA (national insurance)", "Private insurer", "Self-pay", "Self-pay", "Corporate"])
      : pick(r, ["CMU (couverture maladie universelle)", "Mutuelle", "Self-pay", "Self-pay"]);
    const nProblems = age > 40 ? int(r, 1, 3) : int(r, 0, 1);
    const problems = Array.from(new Set(Array.from({ length: nProblems }, () => pick(r, PROBLEMS))));
    if (sex === "M") { const z = problems.indexOf("Z34.9"); if (z >= 0) problems.splice(z, 1); }
    out.push({
      id: `p${i + 1}`,
      mrn: `${prefix}-${(240000 + i * 137 + int(r, 0, 99)).toString()}`,
      given,
      family,
      sex,
      birthDate: `${birthYear}-${String(int(r, 1, 12)).padStart(2, "0")}-${String(int(r, 1, 28)).padStart(2, "0")}`,
      age,
      phone: tpl === "manila" ? `+63 9${int(r, 10, 99)} ${int(r, 100, 999)} ${int(r, 1000, 9999)}` : tpl === "kisii" ? `+254 7${int(r, 10, 99)} ${int(r, 100, 999)} ${int(r, 100, 999)}` : `+225 07 ${int(r, 10, 99)} ${int(r, 10, 99)} ${int(r, 10, 99)}`,
      address: pick(r, pool.places),
      nationalId: r() < 0.7 ? `${int(r, 1000, 9999)}-${int(r, 1000, 9999)}-${int(r, 1000, 9999)}` : undefined,
      payer,
      memberNo: payer === "Self-pay" ? undefined : `${int(r, 10, 99)}-${int(r, 100000000, 999999999)}-${int(r, 0, 9)}`,
      allergies: r() < 0.25 ? [pick(r, ALLERGIES)] : [],
      problems,
      bloodGroup: pick(r, BLOOD),
      lastVisit: daysAgo(int(r, 0, 200)),
      religion: r() < 0.3 ? "Seventh-day Adventist" : undefined,
      consent: { treatment: true, research: r() < 0.4, sms: r() < 0.8, spiritualCare: r() < 0.7 },
    });
  }
  // Two deliberate near-duplicates for the master patient index demo.
  const a = out[3];
  out.push({ ...a, id: `p${out.length + 1}`, mrn: `${prefix}-${Number(a.mrn.split("-")[1]) + 50001}`, given: a.given, family: a.family, birthDate: a.birthDate, phone: a.phone.replace(/\d$/, "0"), duplicateOf: a.id, lastVisit: daysAgo(2) });
  const b = out[10];
  out.push({ ...b, id: `p${out.length + 1}`, mrn: `${prefix}-${Number(b.mrn.split("-")[1]) + 50002}`, given: b.given.slice(0, -1) + (b.given.endsWith("a") ? "e" : "a"), duplicateOf: b.id, lastVisit: daysAgo(5) });
  cache.set(site, out);
  return out;
}

export function patient(site: SiteId, id: string): Patient | undefined {
  return patients(site).find((p) => p.id === id);
}

export function fullName(p: { given: string; family: string }): string {
  return `${p.given} ${p.family}`;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  dept: string;
  licence: string;
  licenceExpires: string;
  bls: string; // basic life support certificate expiry
}

const STAFF_SPEC: [string, string][] = [
  ["Doctor", "Internal medicine"], ["Doctor", "Surgery"], ["Doctor", "Obstetrics & gynecology"],
  ["Doctor", "Pediatrics"], ["Doctor", "Emergency"], ["Doctor", "Family & lifestyle medicine"],
  ["Nurse", "Medical ward"], ["Nurse", "Medical ward"], ["Nurse", "Surgical ward"], ["Nurse", "Maternity"],
  ["Nurse", "Maternity"], ["Nurse", "Emergency"], ["Nurse", "Pediatric ward"], ["Nurse", "Operating room"],
  ["Midwife", "Maternity"], ["Laboratory scientist", "Laboratory"], ["Laboratory scientist", "Laboratory"],
  ["Pharmacist", "Pharmacy"], ["Radiographer", "Radiology"], ["Chaplain", "Chaplaincy"],
  ["Cashier", "Finance"], ["Accountant", "Finance"], ["Storekeeper", "Materials"], ["Biomedical technician", "Engineering"],
];

const staffCache = new Map<SiteId, Staff[]>();

export function staff(site: SiteId): Staff[] {
  const hit = staffCache.get(site);
  if (hit) return hit;
  const pool = NAMES[site];
  const r = rng(`staff-${site}`);
  const out = STAFF_SPEC.map(([role, dept], i) => {
    const f = r() < 0.6;
    const title = role === "Doctor" ? "Dr. " : role === "Chaplain" ? "Ptr. " : "";
    const expiryDays = int(r, -20, 700);
    return {
      id: `s${i + 1}`,
      name: `${title}${pick(r, f ? pool.f : pool.m)} ${pick(r, pool.last)}`,
      role,
      dept,
      licence: `${role.slice(0, 2).toUpperCase()}-${int(r, 10000, 99999)}`,
      licenceExpires: daysAgo(-expiryDays),
      bls: daysAgo(-int(r, -10, 400)),
    };
  });
  staffCache.set(site, out);
  return out;
}

export function doctors(site: SiteId): Staff[] {
  return staff(site).filter((s) => s.role === "Doctor");
}
