/**
 * Ask Claude (product owner, November 30, 2026): "a front door to query AI…
 * just chat and ask questions." A plain chat, behind the ✦ button on every
 * screen. Inside a presentation it can be given the presentation (title,
 * purpose, audience, outline) so advice fits the talk. Answers are Claude's
 * general knowledge, labelled so; evidence is found and checked elsewhere.
 *
 * Haiku by default (fast and cheap for quick questions; the product owner's
 * choice), changeable with the CHAT_MODEL setting; any answer can be asked
 * again of a stronger model.
 */
import { z } from "zod";

export const ChatRequest = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(12000) }))
    .min(1)
    .max(60)
    .refine((m) => m[m.length - 1].role === "user", "The last message must be the person's."),
  /** The presentation, in words, when the person chose to share it. */
  context: z.string().max(8000).optional(),
  /** Ask a stronger model (Ask again with a stronger model). */
  strong: z.boolean().optional(),
});
export type ChatRequest = z.infer<typeof ChatRequest>;

export function chatSystem(context?: string): string {
  return [
    "You are Claude, inside OratorStudio, an app where faculty at Loma Linda University Health build evidence-based presentations (lectures, conference talks, board briefings, workshops), and later papers and research plans.",
    "Answer the person's questions directly and plainly, like a knowledgeable colleague. Keep answers short unless they ask for depth; use short paragraphs or brief lists.",
    "What you say is general knowledge, not evidence. When a claim would go into a talk, say what kind of study would back it, and suggest they use Find evidence to find and check the source. Never invent citations, authors, journals, numbers or quotes; if you aren't sure of a figure, say so.",
    "Don't ask for or repeat information that could identify a patient, student or employee (names, ID numbers, records); if they share any, remind them this app is for non-sensitive content only. Aggregate figures are fine.",
    "End every answer with exactly three short follow-up questions the person might ask next (each under 90 characters, in their voice, specific to what you just said), after a line that says only FOLLOW-UPS:, one per line, numbered 1. to 3. Nothing after them.",
    "Faith-based questions are welcome (Loma Linda University Health is a Seventh-day Adventist institution); answer respectfully.",
    context ? `\nThe presentation they're working on (use it when it helps; don't repeat it back):\n${context}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Split an answer from its three suggested follow-up questions (after a "FOLLOW-UPS:" line). Works on a partial answer while it streams. */
export function splitFollowUps(text: string): { answer: string; followUps: string[] } {
  const at = text.search(/\n?\s*\**FOLLOW-?UPS:?\**\s*$|\n\s*\**FOLLOW-?UPS:?\**\s*\n/i);
  if (at < 0) {
    // While streaming, hide a marker that has only partly arrived.
    const partial = text.match(/\n\s*F(O(L(L(O(W(-?(U(P(S)?)?)?)?)?)?)?)?)?$/i);
    return { answer: partial ? text.slice(0, partial.index) : text, followUps: [] };
  }
  const followUps = text
    .slice(at)
    .split("\n")
    .slice(1)
    .map((l) => l.replace(/^\s*(\d+[.)]|[-*•])\s*/, "").replace(/\*\*/g, "").trim())
    .filter((l) => l.length > 3 && !/^FOLLOW-?UPS/i.test(l))
    .slice(0, 3);
  return { answer: text.slice(0, at).trimEnd(), followUps };
}

/** A chat's title: the first question, shortened. */
export const chatTitle = (first: string) => {
  const t = first.replace(/\s+/g, " ").trim();
  return t.length > 70 ? `${t.slice(0, 67).replace(/\s+\S*$/, "")}…` : t;
};
