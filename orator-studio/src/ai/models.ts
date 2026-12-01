/**
 * Which Claude model does which job. One table, so cost and quality are
 * decided in one place and the usage page shows the result by task.
 *
 * Sonnet is the standard: careful work where a mistake reaches the author's
 * argument (reading papers, quotes and page numbers, comparing studies,
 * answering questions about the evidence, proposing the message and points).
 * Haiku does low-stakes work whose result the author sees at once and can
 * simply redo (a search query).
 */

export const SONNET = "claude-sonnet-5-5";
export const HAIKU = "claude-haiku-5-5";

export type Effort = "low" | "medium" | "high";
export type TaskModel = { model: string; effort: Effort };

export const TASK_MODELS: Record<string, TaskModel> = {
  search_plan: { model: HAIKU, effort: "medium" },
  read_paper: { model: SONNET, effort: "high" },
  synthesize: { model: SONNET, effort: "high" },
  analyze_figures: { model: SONNET, effort: "high" },
  probe: { model: SONNET, effort: "high" },
  propose: { model: SONNET, effort: "high" },
  messages: { model: SONNET, effort: "high" },
  outline: { model: SONNET, effort: "medium" },
  // Proposes references only; the app fetches and checks every one.
  bible_passages: { model: SONNET, effort: "medium" },
  // Shapes an idea into questions, topics and searches; labeled general knowledge, never evidence.
  explore: { model: SONNET, effort: "medium" },
  // A few sentences from facts already kept and checked: low stakes, edited by the author.
  annotate: { model: HAIKU, effort: "medium" },
  // Observations on a topic's facts: careful reading, checked citations.
  observe: { model: SONNET, effort: "high" },
  // The ingestion engine: reading in the background, at batch prices, the same way as read_paper.
  ingest_read: { model: SONNET, effort: "high" },
  // Organizing what was read into proposed topics; the author accepts each.
  propose_topics: { model: SONNET, effort: "medium" },
  // The structure of a talk from its details: intents only, the author reshapes it.
  suggest_outline: { model: SONNET, effort: "medium" },
  // A question and its answer from linked facts; checked by the app, approved by the author.
  knowledge_check: { model: SONNET, effort: "medium" },
  // An assertion page's form and content from its facts; every number checked by the app.
  draft_page: { model: SONNET, effort: "medium" },
  // The Plan's details from a deck's words and notes: a short reading, confirmed by the author.
  plan_from_deck: { model: SONNET, effort: "medium" },
  // Comics that land a page's point: proposals only, every one checked against xkcd by the app.
  suggest_comics: { model: SONNET, effort: "medium" },
};

export function modelFor(task: string): TaskModel {
  return TASK_MODELS[task] ?? { model: SONNET, effort: "high" };
}

/**
 * Server-side fallback: when a model declines a request on policy grounds,
 * the API retries on another model in the same call. Sonnet has it; Haiku
 * doesn't (a declined Haiku request returns as a refusal).
 */
export function fallbackParams(model: string): { betas: ["server-side-fallback-2026-07-01"]; fallbacks: "default" } | Record<string, never> {
  return model === HAIKU ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };
}
