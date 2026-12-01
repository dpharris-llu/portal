/**
 * Claude writes the database search (F-119) from the author's words and the
 * argument's purpose. The author sees and can edit the search before it runs.
 */
import { z } from "zod";
import type { Provider } from "@/find/types";
import { LIVE, CATALOG } from "@/find/catalog";

// PubMed accepts long queries; a query cut short would be wrong, so the limit is generous.
export const SearchPlan = z.object({ query: z.string().max(4000), broader: z.string().max(4000).optional(), note: z.string().max(600) });
export type SearchPlan = z.infer<typeof SearchPlan>;

export function searchPlanPrompt(o: { provider: Provider; want: string; purpose: string; thesis: string }): string {
  const syntax =
    o.provider === "europepmc"
      ? "PubMed query syntax: each concept in parentheses with its synonyms joined by OR, concepts joined by AND; use [tiab] for title/abstract words and [MeSH Terms] where a MeSH heading clearly fits; quoted phrases are fine. Do NOT add publication-type, date or language filters; the app adds those. Prefer a precise query that returns tens to hundreds of results, not thousands."
      : o.provider === "openalex"
        ? "OpenAlex search: plain keywords for the main concepts (3 to 8 words), no field tags or brackets; quoted phrases are fine."
        : "ClinicalTrials.gov term search: a few plain keywords for the condition and intervention, no boolean operators.";
  return [
    "Write one database search for an author building an evidence-based argument.",
    `Database: ${o.provider === "europepmc" ? "PubMed" : o.provider === "openalex" ? "OpenAlex (scholarly works in every field)" : "ClinicalTrials.gov"}`,
    syntax,
    `The argument's purpose: ${o.purpose || "not stated"}`,
    `Thesis so far: ${o.thesis || "none yet"}`,
    `What the author is looking for: ${o.want}`,
    "",
    o.provider === "europepmc"
      ? "Also give broader: the same search without its narrowest concept (for example without the population or setting), for when the exact topic has no reviews. Leave it out if the search has only one concept."
      : "",
    o.provider === "europepmc"
      ? 'Reply with only JSON: {"query":"...","broader":"...","note":"one sentence on what the search targets"}'
      : 'Reply with only JSON: {"query":"...","note":"one sentence on what the search targets"}',
  ].join("\n");
}

/**
 * Discover's plan (F-020, F-121, F-122): the searches, and which catalog
 * sources fit the topic, each with a reason. The author sees the choice and
 * can change it before or after the search runs.
 */
export const DiscoverPlan = z.object({
  query: z.string().max(4000),
  broader: z.string().max(4000).optional(),
  words: z.string().max(300),
  note: z.string().max(600),
  sources: z.array(z.object({ id: z.string().max(40), use: z.boolean(), why: z.string().max(300) })).max(20),
  /** References the page already names (in its words or speaker notes), to look up before searching. */
  cited: z.array(z.object({ title: z.string().max(400).optional(), doi: z.string().max(200).optional(), authors: z.string().max(300).optional(), year: z.string().max(10).optional() })).max(12).optional(),
  /** Search from this year on, when the topic calls for recent work only; absent: the usual windows. */
  since: z.number().int().min(1900).max(2100).optional(),
});
export type DiscoverPlan = z.infer<typeof DiscoverPlan>;

/** The page the evidence is for: its headline, its words and its speaker notes. */
export const PageContext = z.object({ headline: z.string().max(400), text: z.string().max(3000), notes: z.string().max(4000) });
export type PageContext = z.infer<typeof PageContext>;

export function discoverPlanPrompt(o: { topic: string; purpose: string; thesis: string; page?: PageContext }): string {
  const live = LIVE.map((s) => `- ${s.id}: ${s.name} (${s.owner}). Covers: ${s.covers}.`).join("\n");
  const planned = CATALOG.filter((s) => s.status === "planned").map((s) => s.name).join(", ");
  return [
    "Plan the discovery searches for an author building an evidence-based presentation.",
    `Topic: ${o.topic}`,
    // A page's headline is usually a claim ("history predicts, early contact works"), not a topic; the subject is in its words and notes (a tester's search, December 2026).
    ...(o.page && (o.page.text || o.page.notes)
      ? [
          "",
          "The page this evidence is for. Its headline is the author's claim, not a topic: search for the page's SUBJECT (the population, setting, intervention and outcome its words and notes are about), never for the wording of the claim.",
          `Headline: ${o.page.headline}`,
          o.page.text ? `On the page: ${o.page.text}` : "",
          o.page.notes ? `Speaker notes: ${o.page.notes}` : "",
        ].filter(Boolean)
      : []),
    `Purpose: ${o.purpose || "not stated"}`,
    `Message so far: ${o.thesis || "none yet"}`,
    "",
    "Sources that can be searched:",
    live,
    `(Not yet available: ${planned}. Don't choose these.)`,
    "",
    "1. For each source above, decide whether it fits this topic: use true or false, with a short reason the author will read (under 20 words). List the sources in the order the author should read them, the best fit for the SUBJECT first. Choose by subject, not by setting: a health-sciences university's talk about teaching is an education topic.",
    "   - Education, teaching, learning, assessment, curriculum, student success, retention, attrition, academic advising, health professions education: ERIC first, then OpenAlex; PubMed after them, and only when the students are in medicine, nursing, dentistry or another health profession, or the outcome is a health outcome.",
    "   - Clinical, public health and biomedical questions: PubMed first; OpenAlex when the topic reaches beyond biomedicine; ClinicalTrials.gov and NCBI Bookshelf only for clinical or health topics.",
    "   - Social science, business, policy, ethics, religion, engineering: OpenAlex first.",
    "2. query: the PubMed search. Each concept in parentheses with its synonyms joined by OR, concepts joined by AND; use [tiab] for title/abstract words and [MeSH Terms] where a MeSH heading clearly fits. No publication-type, date or language filters. Aim for tens to hundreds of results.",
    "3. broader: the same PubMed search without its narrowest concept (population or setting), for when the exact topic has no reviews. Leave it out if the search has only one concept.",
    "4. words: plain keywords for OpenAlex, ERIC and ClinicalTrials.gov (3 to 8 words, no brackets or field tags), naming the subject (for example \"early warning system higher education student retention\").",
    "5. note: one sentence on what the searches target.",
    `6. since: a year to search from, only when the subject is recent by nature (AI tools, a new policy, a technology younger than the usual windows) or the page asks for recent evidence; otherwise leave it out and the usual windows apply (reviews from any year, studies from the last five years, other fields from the last ten). It is now ${new Date().getFullYear()}.`,
    o.page
      ? "7. cited: every published work the page's words or speaker notes already name (a reference, \"Smith et al. 2021\", a title, a DOI), up to 12: its title as written or as you are sure it is, its DOI only if the page gives it, the authors and year as given. Don't invent a title or DOI you can't see or aren't certain of; leave the field out instead. An empty list if none."
      : "",
    `Reply with only JSON: {"query":"...","broader":"...","words":"...","note":"...","sources":[{"id":"pubmed","use":true,"why":"..."}],"since":2019${o.page ? ',"cited":[{"title":"...","doi":"","authors":"...","year":"..."}]' : ""}}`,
  ].join("\n");
}
