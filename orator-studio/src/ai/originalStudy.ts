/**
 * "Find the original study" (product owner, November 30, 2026: it "searched
 * based on topic, not title"). Claude reads the news story (headline,
 * summary, outlet, date) for clues to the study it reports (journal,
 * authors, institution, the finding, when it was published) and writes a
 * search for that study, not for the topic.
 */
import { z } from "zod";

export const OriginalStudyRequest = z.object({
  title: z.string().min(3).max(400),
  summary: z.string().max(3000).default(""),
  outlet: z.string().max(200).default(""),
  published: z.string().max(40).default(""),
});
export type OriginalStudyRequest = z.infer<typeof OriginalStudyRequest>;

export const OriginalStudyPlan = z.object({
  /** A PubMed search for the study itself. */
  query: z.string().min(2).max(600),
  /** Plain words for the other databases. */
  words: z.string().min(2).max(300),
  /** What the search looks for, in a sentence ("A 2026 JAMA cohort study from Kaiser on …"). */
  clues: z.string().max(400),
});

export function originalStudyPrompt(r: OriginalStudyRequest): string {
  return [
    "A news story reports on a study. Write a search that finds that specific study in research databases (PubMed, OpenAlex, Europe PMC), not studies on the general topic.",
    `Headline: ${r.title}`,
    r.outlet ? `Outlet: ${r.outlet}` : "",
    r.published ? `Published: ${r.published}` : "",
    r.summary ? `Summary: ${r.summary}` : "",
    "",
    "Use the clues the story gives: the journal, authors, institution, study design, population, the specific exposure and outcome, and the year (the study usually appeared shortly before the story). Leave out words that describe the news, not the study (\"new\", \"report\", \"links\", \"experts say\").",
    "query: a PubMed search using the most specific clues, with field tags where you're confident ([ta] for journal, [au] for an author, [dp] for the year), and the key exposure and outcome terms. Keep it narrow enough to surface the study in the first few results, but don't guess names the story doesn't give.",
    "words: the same study in 4 to 10 plain words, for databases without PubMed syntax.",
    "clues: one sentence saying what you're looking for.",
    'Reply with only JSON: {"query":"...","words":"...","clues":"..."}',
  ]
    .filter((l) => l !== "")
    .join("\n");
}
