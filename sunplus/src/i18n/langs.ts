export type Lang = "en" | "fr" | "es" | "pt" | "fil" | "sw" | "ar";

export interface LangInfo {
  code: Lang;
  /** Name in its own language. */
  native: string;
  dir: "ltr" | "rtl";
  /** Shown as a preview only; right-to-left support is not yet confirmed as a requirement. */
  preview?: boolean;
}

export const LANGS: LangInfo[] = [
  { code: "en", native: "English", dir: "ltr" },
  { code: "fr", native: "Français", dir: "ltr" },
  { code: "es", native: "Español", dir: "ltr" },
  { code: "pt", native: "Português", dir: "ltr" },
  { code: "fil", native: "Filipino", dir: "ltr" },
  { code: "sw", native: "Kiswahili", dir: "ltr" },
  { code: "ar", native: "العربية", dir: "rtl", preview: true },
];

export function langInfo(code: Lang): LangInfo {
  return LANGS.find((l) => l.code === code) ?? LANGS[0];
}
