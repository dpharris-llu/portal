import type { Lang } from "./langs";

/**
 * A message catalog for one area of the product. English is required and is
 * the fallback; other languages may be partial while translation is under way.
 * Placeholders use {name} syntax.
 */
export type Catalog = { en: Record<string, string> } & Partial<Record<Exclude<Lang, "en">, Record<string, string>>>;
