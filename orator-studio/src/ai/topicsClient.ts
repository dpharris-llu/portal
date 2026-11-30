/**
 * Asking Claude about topics from the browser (suggestTopics.ts has the
 * prompts and checks). Both answers are cleaned before they're shown.
 */
import { askClaudeFor, ClaudeError } from "./analysis-client";
import { MergeSuggestion, mergePrompt, suggestTopicsPrompt, tidyGroups, tidySuggestions, TopicSuggestion, type MergeGroup, type MergeRequest, type SuggestTopicsRequest } from "./suggestTopics";

export async function suggestTopics(req: SuggestTopicsRequest): Promise<string[]> {
  try {
    const { value } = await askClaudeFor({
      prompt: suggestTopicsPrompt(req),
      parse: (raw) => {
        const r = TopicSuggestion.safeParse(raw);
        return r.success ? r.data : null;
      },
      route: "/api/topics/suggest",
      payload: req,
      key: "value",
    });
    return tidySuggestions(value.topics, req.has, req.known);
  } catch (e) {
    throw new Error(e instanceof ClaudeError ? e.message : "Claude couldn't suggest topics. Try again.");
  }
}

export async function suggestMerges(req: MergeRequest): Promise<MergeGroup[]> {
  try {
    const { value } = await askClaudeFor({
      prompt: mergePrompt(req),
      parse: (raw) => {
        const r = MergeSuggestion.safeParse(raw);
        return r.success ? r.data : null;
      },
      route: "/api/topics/merge",
      payload: req,
      key: "value",
    });
    return tidyGroups(value.groups, req.topics.map((t) => t.name));
  } catch (e) {
    throw new Error(e instanceof ClaudeError ? e.message : "Claude couldn't look for duplicates. Try again.");
  }
}
