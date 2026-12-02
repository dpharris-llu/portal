// Reference data: small, realistic subsets for the prototype. Production
// loads the full ICD-10 (WHO edition, with country modifications such as the
// PhilHealth case-rate list) and each hospital's own formulary and price list.

import type { CurrencyCode } from "@/lib/money";
import { USD_RATES } from "@/lib/money";

export interface Icd10 { code: string; en: string; fr?: string; es?: string; pt?: string }

export const ICD10: Icd10[] = [
  { code: "A01.0", en: "Typhoid fever", fr: "Fièvre typhoïde", es: "Fiebre tifoidea", pt: "Febre tifoide" },
  { code: "A09", en: "Infectious gastroenteritis and colitis", fr: "Gastro-entérite infectieuse", es: "Gastroenteritis infecciosa", pt: "Gastroenterite infecciosa" },
  { code: "A15.0", en: "Tuberculosis of lung, confirmed", fr: "Tuberculose pulmonaire confirmée", es: "Tuberculosis pulmonar confirmada", pt: "Tuberculose pulmonar confirmada" },
  { code: "A90", en: "Dengue fever", fr: "Dengue", es: "Dengue", pt: "Dengue" },
  { code: "B50.9", en: "Plasmodium falciparum malaria, unspecified", fr: "Paludisme à P. falciparum", es: "Paludismo por P. falciparum", pt: "Malária por P. falciparum" },
  { code: "B20", en: "HIV disease", fr: "Maladie due au VIH", es: "Enfermedad por VIH", pt: "Doença pelo VIH" },
  { code: "E11.9", en: "Type 2 diabetes mellitus without complications", fr: "Diabète de type 2 sans complication", es: "Diabetes mellitus tipo 2 sin complicaciones", pt: "Diabetes mellitus tipo 2 sem complicações" },
  { code: "E66.0", en: "Obesity due to excess calories", fr: "Obésité due à un excès calorique", es: "Obesidad por exceso de calorías", pt: "Obesidade por excesso de calorias" },
  { code: "E78.5", en: "Hyperlipidaemia, unspecified", fr: "Hyperlipidémie", es: "Hiperlipidemia", pt: "Hiperlipidemia" },
  { code: "I10", en: "Essential (primary) hypertension", fr: "Hypertension essentielle", es: "Hipertensión esencial", pt: "Hipertensão essencial" },
  { code: "I21.9", en: "Acute myocardial infarction", fr: "Infarctus aigu du myocarde", es: "Infarto agudo de miocardio", pt: "Enfarte agudo do miocárdio" },
  { code: "I50.9", en: "Heart failure, unspecified", fr: "Insuffisance cardiaque", es: "Insuficiencia cardíaca", pt: "Insuficiência cardíaca" },
  { code: "I63.9", en: "Cerebral infarction, unspecified", fr: "Infarctus cérébral", es: "Infarto cerebral", pt: "Enfarte cerebral" },
  { code: "J18.9", en: "Pneumonia, unspecified organism", fr: "Pneumopathie", es: "Neumonía", pt: "Pneumonia" },
  { code: "J45.9", en: "Asthma, unspecified", fr: "Asthme", es: "Asma", pt: "Asma" },
  { code: "K35.8", en: "Acute appendicitis, other", fr: "Appendicite aiguë", es: "Apendicitis aguda", pt: "Apendicite aguda" },
  { code: "K80.2", en: "Calculus of gallbladder without cholecystitis", fr: "Lithiase vésiculaire", es: "Colelitiasis", pt: "Litíase vesicular" },
  { code: "N18.5", en: "Chronic kidney disease, stage 5", fr: "Maladie rénale chronique stade 5", es: "Enfermedad renal crónica estadio 5", pt: "Doença renal crónica estádio 5" },
  { code: "N39.0", en: "Urinary tract infection", fr: "Infection urinaire", es: "Infección urinaria", pt: "Infeção urinária" },
  { code: "O80", en: "Single spontaneous delivery", fr: "Accouchement spontané unique", es: "Parto único espontáneo", pt: "Parto único espontâneo" },
  { code: "O82", en: "Single delivery by caesarean section", fr: "Accouchement par césarienne", es: "Parto por cesárea", pt: "Parto por cesariana" },
  { code: "O14.1", en: "Severe pre-eclampsia", fr: "Pré-éclampsie sévère", es: "Preeclampsia grave", pt: "Pré-eclâmpsia grave" },
  { code: "S72.0", en: "Fracture of neck of femur", fr: "Fracture du col du fémur", es: "Fractura del cuello del fémur", pt: "Fratura do colo do fémur" },
  { code: "T14.1", en: "Open wound of unspecified body region", fr: "Plaie ouverte", es: "Herida abierta", pt: "Ferida aberta" },
  { code: "Z00.0", en: "General medical examination", fr: "Examen médical général", es: "Examen médico general", pt: "Exame médico geral" },
  { code: "Z34.9", en: "Supervision of normal pregnancy", fr: "Surveillance de grossesse normale", es: "Control de embarazo normal", pt: "Vigilância de gravidez normal" },
  { code: "Z71.3", en: "Dietary counselling and surveillance", fr: "Conseil diététique", es: "Asesoramiento dietético", pt: "Aconselhamento dietético" },
  { code: "Z72.0", en: "Tobacco use", fr: "Tabagisme", es: "Consumo de tabaco", pt: "Uso de tabaco" },
];

export function icdLabel(code: string, lang: string): string {
  const row = ICD10.find((r) => r.code === code);
  if (!row) return code;
  return (row as unknown as Record<string, string>)[lang] ?? row.en;
}

export interface Drug { code: string; name: string; form: string; unitUsd: number; essential: boolean }

// Names follow the WHO Model List of Essential Medicines (generic names).
export const DRUGS: Drug[] = [
  { code: "AMOX500", name: "Amoxicillin 500 mg", form: "capsule", unitUsd: 0.06, essential: true },
  { code: "AMLO5", name: "Amlodipine 5 mg", form: "tablet", unitUsd: 0.03, essential: true },
  { code: "ART20", name: "Artemether + lumefantrine 20/120 mg", form: "tablet", unitUsd: 0.12, essential: true },
  { code: "CEFT1G", name: "Ceftriaxone 1 g", form: "vial", unitUsd: 1.1, essential: true },
  { code: "MET500", name: "Metformin 500 mg", form: "tablet", unitUsd: 0.02, essential: true },
  { code: "OXY10", name: "Oxytocin 10 IU", form: "ampoule", unitUsd: 0.45, essential: true },
  { code: "PARA500", name: "Paracetamol 500 mg", form: "tablet", unitUsd: 0.01, essential: true },
  { code: "SALB100", name: "Salbutamol 100 mcg inhaler", form: "inhaler", unitUsd: 2.4, essential: true },
  { code: "ORS", name: "Oral rehydration salts", form: "sachet", unitUsd: 0.09, essential: true },
  { code: "MGSO4", name: "Magnesium sulfate 50%", form: "ampoule", unitUsd: 0.6, essential: true },
  { code: "INSR", name: "Insulin, soluble 100 IU/mL", form: "vial", unitUsd: 4.8, essential: true },
  { code: "LOS50", name: "Losartan 50 mg", form: "tablet", unitUsd: 0.04, essential: true },
  { code: "ATOR20", name: "Atorvastatin 20 mg", form: "tablet", unitUsd: 0.05, essential: true },
  { code: "TDF3TC", name: "Tenofovir + lamivudine + dolutegravir", form: "tablet", unitUsd: 0.25, essential: true },
  { code: "RHZE", name: "Rifampicin + isoniazid + pyrazinamide + ethambutol", form: "tablet", unitUsd: 0.18, essential: true },
  { code: "NS1L", name: "Sodium chloride 0.9% 1 L", form: "bag", unitUsd: 0.9, essential: true },
  { code: "KET50", name: "Ketamine 50 mg/mL", form: "vial", unitUsd: 1.9, essential: true },
  { code: "LIDO2", name: "Lidocaine 2%", form: "vial", unitUsd: 0.7, essential: true },
  { code: "FUROS40", name: "Furosemide 40 mg", form: "tablet", unitUsd: 0.03, essential: true },
  { code: "ASA75", name: "Acetylsalicylic acid 75 mg", form: "tablet", unitUsd: 0.01, essential: true },
  { code: "HEP5K", name: "Heparin sodium 5,000 IU/mL", form: "ampoule", unitUsd: 0.9, essential: true },
  { code: "METRO500", name: "Metronidazole 500 mg/100 mL", form: "bag", unitUsd: 0.8, essential: true },
  { code: "NIFED10", name: "Nifedipine 10 mg", form: "tablet", unitUsd: 0.04, essential: true },
  { code: "PRED5", name: "Prednisolone 5 mg", form: "tablet", unitUsd: 0.02, essential: true },
  { code: "FEFOL", name: "Ferrous salt + folic acid", form: "tablet", unitUsd: 0.02, essential: true },
];

export interface LabTest { code: string; name: string; unit?: string; range?: string; usd: number; loinc?: string }

export const LAB_TESTS: LabTest[] = [
  { code: "CBC", name: "Complete blood count", usd: 6, loinc: "58410-2" },
  { code: "HB", name: "Haemoglobin", unit: "g/dL", range: "12–16", usd: 2, loinc: "718-7" },
  { code: "GLU", name: "Fasting blood glucose", unit: "mmol/L", range: "3.9–5.5", usd: 2.5, loinc: "1558-6" },
  { code: "HBA1C", name: "HbA1c", unit: "%", range: "< 5.7", usd: 9, loinc: "4548-4" },
  { code: "CREA", name: "Creatinine", unit: "µmol/L", range: "53–106", usd: 4, loinc: "2160-0" },
  { code: "LIPID", name: "Lipid profile", usd: 11, loinc: "57698-3" },
  { code: "MRDT", name: "Malaria rapid diagnostic test", usd: 1.5, loinc: "70569-9" },
  { code: "DENGNS1", name: "Dengue NS1 antigen", usd: 12, loinc: "75377-6" },
  { code: "GXP", name: "Xpert MTB/RIF", usd: 15, loinc: "88874-9" },
  { code: "UA", name: "Urinalysis", usd: 3, loinc: "24356-8" },
  { code: "BGXM", name: "Blood group and crossmatch", usd: 8, loinc: "882-1" },
  { code: "HIVRDT", name: "HIV rapid test", usd: 2, loinc: "75622-1" },
];

export interface Service { code: string; name: string; usd: number; category: "consult" | "room" | "procedure" | "lab" | "imaging" | "drug" | "supply" }

export const SERVICES: Service[] = [
  { code: "CONS-GP", name: "Consultation, general practice", usd: 9, category: "consult" },
  { code: "CONS-SP", name: "Consultation, specialist", usd: 15, category: "consult" },
  { code: "ER-FEE", name: "Emergency room fee", usd: 18, category: "consult" },
  { code: "ROOM-W", name: "Ward bed, per day", usd: 22, category: "room" },
  { code: "ROOM-P", name: "Private room, per day", usd: 65, category: "room" },
  { code: "ICU", name: "Intensive care, per day", usd: 180, category: "room" },
  { code: "NSD", name: "Normal delivery package", usd: 150, category: "procedure" },
  { code: "CS", name: "Caesarean section package", usd: 520, category: "procedure" },
  { code: "APPY", name: "Appendectomy", usd: 610, category: "procedure" },
  { code: "XR-CH", name: "Chest X-ray", usd: 11, category: "imaging" },
  { code: "US-OB", name: "Obstetric ultrasound", usd: 19, category: "imaging" },
  { code: "CT-HD", name: "CT head, plain", usd: 120, category: "imaging" },
];

/** Convert a USD reference price to a site currency, rounded to a sensible step. */
export function localPrice(usd: number, cur: CurrencyCode): number {
  const raw = usd * USD_RATES[cur];
  const step = cur === "XOF" ? 50 : cur === "USD" || cur === "EUR" ? 0.5 : 5;
  return Math.max(step, Math.round(raw / step) * step);
}
