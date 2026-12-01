/**
 * Suggest a comic for this page (product owner, December 1, 2026: the image
 * results "aren't very interesting"): Claude reads the page's point and
 * proposes xkcd comics that land it, each with why. Claude may misremember a
 * number, so every suggestion is checked against xkcd itself (the server
 * fetches the comic and compares titles; a wrong number is corrected from the
 * archive, or the suggestion dropped). The same rule as Scripture: Claude
 * proposes, the app verifies.
 */
import { z } from "zod";

export const SuggestComicsRequest = z.object({
  point: z.string().min(3).max(600),
  /** What else is on the page, and the talk, for context. */
  context: z.string().max(2000).default(""),
  talk: z.string().max(300).default(""),
});
export type SuggestComicsRequest = z.infer<typeof SuggestComicsRequest>;

export const ComicSuggestions = z.object({
  comics: z.array(z.object({ num: z.number().int().min(1).max(5000), title: z.string().max(120), why: z.string().max(300) })).max(6),
});

export function suggestComicsPrompt(r: SuggestComicsRequest): string {
  return [
    "Suggest xkcd comics (by Randall Munroe) that would land this point in a talk: funny, apt, and fair to the point, not just on the same topic.",
    `The point: ${r.point}`,
    r.context ? `On the page: ${r.context}` : "",
    r.talk ? `The talk: ${r.talk}` : "",
    "",
    "Suggest 2 to 5 comics you are sure of: the comic's number and its exact title as published on xkcd.com, and in one sentence why it fits this point (what the audience will recognize). If you aren't sure of a comic's number and title, leave it out. If none fits well, return none.",
    'Reply with only JSON: {"comics":[{"num":978,"title":"Citogenesis","why":"..."}]}',
  ]
    .filter((l) => l !== "")
    .join("\n");
}
