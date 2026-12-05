import type { Lang } from "./langs";
import type { Catalog } from "./types";
import core from "./messages/core";
import clinical from "./messages/clinical";
import inpatient from "./messages/inpatient";
import ancillary from "./messages/ancillary";
import accounting from "./messages/accounting";
import operations from "./messages/operations";
import system from "./messages/system";
import community from "./messages/community";
import finance from "./messages/finance";

export const CATALOGS: Record<string, Catalog> = {
  core, clinical, inpatient, ancillary, community, accounting, finance, operations, system,
};

type Flat = Record<string, string>;
const MERGED: Record<Lang, Flat> = { en: {}, fr: {}, es: {}, pt: {}, fil: {}, sw: {}, ar: {} };
for (const cat of Object.values(CATALOGS)) {
  for (const [lang, msgs] of Object.entries(cat)) {
    Object.assign(MERGED[lang as Lang], msgs);
  }
}

export type Vars = Record<string, string | number>;

function fill(s: string, vars?: Vars): string {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** Look up a message. Falls back to English, then to the key itself. */
export function translate(lang: Lang, key: string, vars?: Vars): string {
  const s = MERGED[lang][key] ?? MERGED.en[key] ?? key;
  return fill(s, vars);
}

/** Share of English keys translated into each language (shown in Settings). */
export function coverage(): Record<Lang, { done: number; total: number }> {
  const total = Object.keys(MERGED.en).length;
  const out = {} as Record<Lang, { done: number; total: number }>;
  for (const lang of Object.keys(MERGED) as Lang[]) {
    const done = Object.keys(MERGED.en).filter((k) => k in MERGED[lang]).length;
    out[lang] = { done: lang === "en" ? total : done, total };
  }
  return out;
}
