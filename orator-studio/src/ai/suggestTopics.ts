/**
 * Claude keeps topics tidy (product owner, November 28, 2026), step 2:
 * it suggests topics for an assertion or a source, preferring topics already
 * in use, and spots near-duplicate topics to merge. Nothing is applied until
 * the author accepts it.
 */
import { z } from "zod";
import { cleanTopic, topicKey } from "@/knowledge/topicLabels";

// ---------- Suggest topics for one thing ----------

export const SuggestTopicsRequest = z.object({
  kind: z.enum(["assertion", "source"]),
  /** The assertion in the author's words, or the source's citation. */
  text: z.string().min(2).max(1500),
  /** The presentation (for an assertion) or the annotation (for a source). */
  context: z.string().max(1500).default(""),
  facts: z.array(z.string().max(600)).max(25).default([]),
  /** Topics it already has. */
  has: z.array(z.string().max(60)).max(30).default([]),
  /** Every topic in use, so Claude reuses them. */
  known: z.array(z.string().max(60)).max(300).default([]),
});
export type SuggestTopicsRequest = z.infer<typeof SuggestTopicsRequest>;

export const TopicSuggestion = z.object({ topics: z.array(z.string().max(80)).max(8) });

export function suggestTopicsPrompt(r: SuggestTopicsRequest): string {
  return [
    `Suggest topics (labels) for ${r.kind === "assertion" ? "an assertion in a presentation" : "a source in a body of knowledge"}. A topic is a short label for what something is about, used to find related assertions and sources later.`,
    r.kind === "assertion" ? `Assertion: ${r.text}` : `Source: ${r.text}`,
    r.context ? (r.kind === "assertion" ? `Presentation: ${r.context}` : `Annotation: ${r.context}`) : "",
    r.facts.length ? "Facts linked to it:" : "",
    ...r.facts.map((f, i) => `${i + 1}. ${f}`),
    r.has.length ? `It already has: ${r.has.join(", ")}. Don't repeat these.` : "",
    r.known.length ? `Topics already in use (reuse one, spelled exactly as here, whenever it fits): ${r.known.join("; ")}` : "No topics are in use yet.",
    "",
    "Suggest 1 to 4 topics. Prefer topics already in use; propose a new one only when none fits. Each is a subject, not a claim or an opinion: 1 to 3 words, a noun phrase in sentence case (\"Workplace violence\", \"Nurse burnout\"), keeping accepted acronyms (\"WPV\") only if the author already uses them. No near-duplicates of each other or of topics in use.",
    'Reply with only JSON: {"topics":["..."]}',
  ]
    .filter((l) => l !== "")
    .join("\n");
}

/** Claude's suggestions, cleaned: existing spellings reused, what it already has and repeats dropped. */
export function tidySuggestions(raw: string[], has: string[], known: string[]): string[] {
  const out: string[] = [];
  for (const t of raw) {
    const clean = cleanTopic(t);
    if (!clean) continue;
    const key = topicKey(clean);
    if (has.some((h) => topicKey(h) === key) || out.some((o) => topicKey(o) === key)) continue;
    out.push(known.find((k) => topicKey(k) === key) ?? clean);
  }
  return out.slice(0, 4);
}

// ---------- Near-duplicates ----------

export interface MergeGroup {
  /** The name to keep. */
  keep: string;
  /** Names to merge into it. */
  merge: string[];
  why: string;
}

/** Spellings that differ only in plural, punctuation, "&"/"and" or hyphens: found without Claude. */
export function obviousDuplicates(names: string[]): MergeGroup[] {
  const stem = (n: string) =>
    topicKey(n)
      .replace(/&/g, " and ")
      .replace(/[-_/.,'’"]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => (w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + "y" : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w))
      .join(" ");
  const groups = new Map<string, string[]>();
  for (const n of names) groups.set(stem(n), [...(groups.get(stem(n)) ?? []), n]);
  return [...groups.values()]
    .filter((g) => g.length > 1)
    .map((g) => ({ keep: g[0], merge: g.slice(1), why: "Same words, spelled differently." }));
}

export const MergeRequest = z.object({
  topics: z.array(z.object({ name: z.string().max(60), uses: z.number().int().min(0) })).min(2).max(300),
});
export type MergeRequest = z.infer<typeof MergeRequest>;

export const MergeSuggestion = z.object({
  groups: z.array(z.object({ keep: z.string().max(80), merge: z.array(z.string().max(80)).max(10), why: z.string().max(300) })).max(30),
});

export function mergePrompt(r: MergeRequest): string {
  return [
    "These are the topics (labels) one author uses for their assertions and sources, with how many things carry each:",
    ...r.topics.map((t) => `- ${t.name} (${t.uses})`),
    "",
    "Find topics that mean the same thing and should be one topic: synonyms, an acronym and its expansion (\"WPV\" and \"Workplace violence\"), singular and plural, different spellings. Don't group topics that are merely related (\"Nurse burnout\" and \"Nurse staffing\" stay apart) or where one is narrower than the other.",
    "For each group, keep the clearest name, usually the one used most; give a one-sentence reason. Use the names exactly as listed. If none should merge, return no groups.",
    'Reply with only JSON: {"groups":[{"keep":"...","merge":["..."],"why":"..."}]}',
  ].join("\n");
}

/** Keep only groups whose names are real topics, each name in one group at most. */
export function tidyGroups(groups: MergeGroup[], names: string[]): MergeGroup[] {
  const real = (n: string) => names.find((x) => topicKey(x) === topicKey(n));
  const used = new Set<string>();
  const out: MergeGroup[] = [];
  for (const g of groups) {
    const keep = real(g.keep);
    if (!keep || used.has(topicKey(keep))) continue;
    const merge = [...new Set(g.merge.map(real).filter((x): x is string => Boolean(x)))].filter((m) => topicKey(m) !== topicKey(keep) && !used.has(topicKey(m)));
    if (!merge.length) continue;
    [keep, ...merge].forEach((n) => used.add(topicKey(n)));
    out.push({ keep, merge, why: g.why });
  }
  return out;
}
