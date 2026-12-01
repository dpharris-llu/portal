/**
 * One search for evidence, as Find evidence runs it: Claude chooses where to
 * search and writes the searches (when Claude is available), the catalogue
 * sources are searched, and the run is kept so it can be reopened without
 * running again. Used by Find evidence's evidence run across a whole outline.
 */
import type { Candidate, LandscapeSection } from "@/find/types";
import type { Cited } from "@/find/citeMatch";
import { DiscoverPlan, discoverPlanPrompt, type PageContext } from "@/ai/search";
import { askClaudeFor } from "@/ai/analysis-client";
import { cleanSelection, inOrder, LIVE } from "@/find/catalog";
import { knowledge } from "@/knowledge/client";
import { post } from "./candidates";

/** A saved search: what was asked, where, and what came back, so it can be reopened without running again. */
export type SearchRecord = {
  kind: "search";
  topic: string;
  query: string;
  broader?: string;
  words: string;
  note?: string;
  sources: string[];
  by: "claude" | "author";
  at: string;
  counts: { key: string; title: string; n: number }[];
  sections: LandscapeSection[];
};

/** A search plan: what is searched, where, from when, and the works the page already cites (each can be left out). */
export type SearchPlanDraft = { query: string; broader: string; words: string; note: string; sources: string[]; cited: Array<Cited & { use: boolean }>; since?: number; by: SearchRecord["by"] };

/**
 * Claude's plan for a topic, read from its page when there is one (headline,
 * words, speaker notes); without Claude, the topic's own words.
 */
export async function planSearch(topic: string, opts: { claude: boolean; page?: PageContext; scope?: string[]; signal?: AbortSignal }): Promise<SearchPlanDraft & { reasons: Record<string, { use: boolean; why: string }> }> {
  const plain = { query: topic, broader: "", words: topic, note: "", sources: cleanSelection(opts.scope), cited: [], by: "author" as const, reasons: {} };
  if (!opts.claude) return plain;
  try {
    const req = { topic, purpose: "", thesis: "", ...(opts.page && (opts.page.text || opts.page.notes) ? { page: opts.page } : {}) };
    const { value } = await askClaudeFor({
      prompt: discoverPlanPrompt(req),
      parse: (raw) => {
        const r = DiscoverPlan.safeParse(raw);
        return r.success ? r.data : null;
      },
      route: "/api/sources/discover-plan",
      payload: req,
      key: "value",
      signal: opts.signal,
    });
    const live = value.sources.filter((x) => LIVE.some((l) => l.id === x.id));
    return {
      query: value.query || topic,
      broader: value.broader ?? "",
      words: value.words || topic,
      note: value.note,
      sources: opts.scope ? cleanSelection(opts.scope) : inOrder(live.filter((x) => x.use).map((x) => x.id)),
      cited: (value.cited ?? []).filter((c) => c.title || c.doi).map((c) => ({ ...c, use: true })),
      ...(value.since ? { since: value.since } : {}),
      by: "claude",
      reasons: Object.fromEntries(live.map((x) => [x.id, { use: x.use, why: x.why }])),
    };
  } catch (e) {
    if (opts.signal?.aborted) throw e;
    return plain;
  }
}

type CitedLookup = { found: Array<{ cite: Cited; candidate: Candidate; how: "doi" | "title" }>; missing: Cited[] };

/** The works a page already names, as the first section of the results: matched by DOI, or by a title that is nearly the same words. */
export function citedSection(r: CitedLookup | null): LandscapeSection[] {
  if (!r || (!r.found.length && !r.missing.length)) return [];
  return [{
    key: "cited",
    title: "Already cited on this page",
    note: [
      r.found.length ? `Found ${r.found.length} of the ${r.found.length + r.missing.length} works named in this page's words or speaker notes (${r.found.some((f) => f.how === "title") ? "matched by DOI or by title; check each is the one you meant" : "matched by DOI"}).` : "",
      r.missing.length ? `Not found: ${r.missing.map((m) => [m.authors, m.year, m.title].filter(Boolean).join(", ")).join("; ")}. Add it with its DOI (Add your own), or search for it by its title.` : "",
    ].filter(Boolean).join(" "),
    results: r.found.map((f) => ({ ...f.candidate, badges: [f.how === "doi" ? "Matched by DOI" : "Matched by title", ...f.candidate.badges] })),
  }];
}

/** Run a plan: the cited works looked up and the chosen databases searched, together; the run is kept. */
export async function runPlan(topic: string, plan: SearchPlanDraft, opts: { signal?: AbortSignal } = {}): Promise<SearchRecord> {
  const cites: Cited[] = plan.cited.filter((c) => c.use).map((c) => ({ ...(c.title ? { title: c.title } : {}), ...(c.doi ? { doi: c.doi } : {}), ...(c.authors ? { authors: c.authors } : {}), ...(c.year ? { year: c.year } : {}) }));
  const [found, land] = await Promise.all([
    cites.length ? post<CitedLookup>("/api/sources/cited", { cites: cites.slice(0, 12) }).catch(() => null) : Promise.resolve(null),
    plan.sources.length
      ? post<{ sections: LandscapeSection[] }>("/api/sources/landscape", { query: plan.query, words: topic, plain: plan.words, sources: plan.sources, ...(plan.broader ? { broader: plan.broader } : {}), ...(plan.since ? { since: plan.since } : {}) })
      : Promise.resolve({ sections: [] as LandscapeSection[] }),
  ]);
  if (opts.signal?.aborted) throw new DOMException("Stopped", "AbortError");
  const sections = [...citedSection(found), ...land.sections];
  const record: SearchRecord = { kind: "search", topic, query: plan.query, ...(plan.broader ? { broader: plan.broader } : {}), words: plan.words, ...(plan.note ? { note: plan.note } : {}), sources: plan.sources, by: plan.by, at: new Date().toISOString(), counts: sections.map((x) => ({ key: x.key, title: x.title, n: x.results.length })), sections };
  await knowledge().recordSearch(record).catch(() => undefined);
  return record;
}

/** Search for a topic and keep the run: plan, then run, with no stop between. `scope`, when given, is the author's own choice of sources. */
export async function searchTopic(topic: string, opts: { claude: boolean; scope?: string[]; page?: PageContext; signal?: AbortSignal }): Promise<SearchRecord> {
  return runPlan(topic, await planSearch(topic, opts), { signal: opts.signal });
}
