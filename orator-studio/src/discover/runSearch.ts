/**
 * One search for evidence, as Find evidence runs it: Claude chooses where to
 * search and writes the searches (when Claude is available), the catalogue
 * sources are searched, and the run is kept so it can be reopened without
 * running again. Used by Find evidence's evidence run across a whole outline.
 */
import type { LandscapeSection } from "@/find/types";
import { DiscoverPlan, discoverPlanPrompt } from "@/ai/search";
import { askClaudeFor } from "@/ai/analysis-client";
import { cleanSelection, LIVE } from "@/find/catalog";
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

/** Search for a topic and keep the run. `scope`, when given, is the author's own choice of sources; otherwise Claude's. */
export async function searchTopic(topic: string, opts: { claude: boolean; scope?: string[]; signal?: AbortSignal }): Promise<SearchRecord> {
  let q = topic;
  let wide = "";
  let plain = topic;
  let note = "";
  let sources = cleanSelection(opts.scope);
  let by: SearchRecord["by"] = "author";
  if (opts.claude) {
    try {
      const req = { topic, purpose: "", thesis: "" };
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
      q = value.query || topic;
      wide = value.broader ?? "";
      plain = value.words || topic;
      note = value.note;
      by = "claude";
      if (!opts.scope) sources = cleanSelection(value.sources.filter((x) => x.use && LIVE.some((l) => l.id === x.id)).map((x) => x.id));
    } catch (e) {
      if (opts.signal?.aborted) throw e;
      // Without a plan, the topic's own words are searched.
    }
  }
  const { sections } = await post<{ sections: LandscapeSection[] }>("/api/sources/landscape", { query: q, words: topic, plain, sources, ...(wide ? { broader: wide } : {}) });
  const record: SearchRecord = { kind: "search", topic, query: q, ...(wide ? { broader: wide } : {}), words: plain, ...(note ? { note } : {}), sources, by, at: new Date().toISOString(), counts: sections.map((x) => ({ key: x.key, title: x.title, n: x.results.length })), sections };
  await knowledge().recordSearch(record).catch(() => undefined);
  return record;
}
