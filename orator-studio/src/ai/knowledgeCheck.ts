/**
 * Knowledge checks (F-155): Claude drafts a question with one correct answer
 * from the facts linked in the presentation, cites the facts the answer rests
 * on, and explains it. The app checks the draft: the answer must cite at
 * least one given fact, and every number in the question, the correct answer
 * and the explanation must be printed in the cited facts. The author edits
 * and approves each check before it can be shown.
 */
import { z } from "zod";
import { numbersNotOn } from "@/evidence/text";

export const CheckRequest = z.object({
  title: z.string().max(300),
  audience: z.string().max(500),
  section: z.string().max(300),
  /** The author's assertions the check follows, for what it should test. */
  assertions: z.array(z.string().max(600)).max(20),
  facts: z.array(z.object({ text: z.string().max(1000), source: z.string().max(300) })).min(1).max(40),
});
export type CheckRequest = z.infer<typeof CheckRequest>;

export const CheckDraft = z.object({
  question: z.string(),
  options: z.array(z.string()),
  correct: z.number().int(),
  explanation: z.string(),
  facts: z.array(z.number().int()),
});
export type CheckDraft = z.infer<typeof CheckDraft>;

export function checkPrompt(r: CheckRequest): string {
  return [
    "Write one knowledge check (a multiple-choice question with one correct answer) for a live presentation. The audience answers on their phones; the presenter then reveals the answer and the explanation.",
    `Presentation: ${r.title || "untitled"}`,
    `Audience: ${r.audience || "not given"}`,
    `Section: ${r.section || "not given"}`,
    ...(r.assertions.length ? ["The presenter's assertions in this part of the talk (what the check should help the audience remember):", ...r.assertions.map((a) => `- ${a}`)] : []),
    "",
    "FACTS (the only basis for the question and its answer):",
    ...r.facts.map((f, i) => `[${i}] ${f.text} (${f.source})`),
    "",
    "Rules:",
    "1. Test understanding of what matters in these facts, not trivia or wording. Write for this audience.",
    "2. options: 3 or 4 short choices. Exactly one is correct according to the facts. The others are plausible but clearly wrong according to the facts; never partly true, never 'all of the above' or 'none of the above'.",
    "3. correct: the index (from 0) of the correct choice in options. Vary its position.",
    "4. facts: the indices of the facts above that establish the correct answer (at least one).",
    "5. explanation: one or two sentences saying why the answer is right, from the cited facts.",
    "6. Use no knowledge beyond the facts given. Any number in the question, the correct choice or the explanation must be printed in the cited facts.",
  ].join("\n");
}

/** Problems with a draft, for the author to see (never silently fixed). Empty when it passes. */
export function checkProblems(d: CheckDraft, facts: CheckRequest["facts"]): string[] {
  const p: string[] = [];
  if (d.options.length < 2) p.push("A knowledge check needs at least two choices.");
  if (d.correct < 0 || d.correct >= d.options.length) p.push("The correct choice isn't one of the choices.");
  const cited = d.facts.filter((i) => i >= 0 && i < facts.length);
  if (!cited.length) p.push("The answer doesn't cite any of the linked facts.");
  const texts = cited.map((i) => facts[i].text);
  const said = [d.question, d.options[d.correct] ?? "", d.explanation].join(" ");
  const missing = texts.length ? numbersNotOn(said, [texts.join(" ")]) : [];
  if (missing.length) p.push(`${missing.join(", ")} ${missing.length === 1 ? "isn't" : "aren't"} printed in the cited facts: check ${missing.length === 1 ? "it" : "them"}.`);
  return p;
}
