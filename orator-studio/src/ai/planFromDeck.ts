/**
 * Pre-fill the Plan from the deck (a tester's suggestion, December 1, 2026:
 * "Most of that is inferable from the deck itself… pre-fill talk type,
 * purpose and audience from the deck and let me confirm"). Claude reads the
 * pages' headlines, text and speaker notes and proposes the talk's type,
 * purpose, audience, where and when it's given, and its length only if the
 * deck says so. The proposal is filled in and shown for the author to
 * confirm or edit; nothing is invented that the deck doesn't support.
 */
import { z } from "zod";
import type { Block, Deck } from "@/model/types";
import { PRESENTATION_TYPES, type PresentationKind } from "@/build/presentationTypes";

const KINDS = PRESENTATION_TYPES.map((t) => t.id) as [PresentationKind, ...PresentationKind[]];

export const PlanFromDeckRequest = z.object({
  title: z.string().max(300),
  fileName: z.string().max(300).default(""),
  slides: z
    .array(z.object({ n: z.number().int().min(1).max(500), headline: z.string().max(400), text: z.string().max(800), notes: z.string().max(2500) }))
    .min(1)
    .max(80),
});
export type PlanFromDeckRequest = z.infer<typeof PlanFromDeckRequest>;

export const PlanProposal = z.object({
  kind: z.enum(KINDS),
  purpose: z.string().max(400),
  audience: z.string().max(300),
  event: z.string().max(200).default(""),
  /** YYYY-MM-DD, or "" when the deck doesn't give a full date. */
  presented_on: z.string().max(10).default(""),
  /** Only when the deck states the length; 0 otherwise. */
  minutes: z.number().min(0).max(600).default(0),
  /** Where each came from, in a sentence or two: which slide or speaker note. */
  why: z.string().max(600),
});
export type PlanProposal = z.infer<typeof PlanProposal>;

/** The words of a block, for reading: what a slide says, not how it looks. */
export function wordsOf(b: Block): string {
  switch (b.type) {
    case "text":
      return b.text;
    case "bullets":
      return b.items.join("; ");
    case "quote":
      return b.text;
    case "cards":
      return b.cards.map((c) => [c.label, c.value, c.heading, c.text].filter(Boolean).join(" ")).join("; ");
    case "stat":
      return `${b.value} ${b.label}`;
    case "table":
      return [b.caption, b.header.join(" | ")].filter(Boolean).join(": ");
    case "chart":
      return b.alt || b.labels.join(", ");
    case "poll":
      return b.question;
    case "timeline":
      return b.events.map((e) => [e.when, e.heading].filter(Boolean).join(" ")).join("; ");
    default:
      return "";
  }
}

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** What Claude reads: each page's headline, its words and its notes (the first page's notes in full). */
export function deckDigest(deck: Deck, fileName = ""): PlanFromDeckRequest {
  const ids = deck.narrative.filter((id) => deck.slides[id]).slice(0, 80);
  return {
    title: cut(deck.meta.title || "", 300),
    fileName: cut(fileName, 300),
    slides: ids.map((id, i) => {
      const s = deck.slides[id];
      return { n: i + 1, headline: cut(s.claim, 400), text: cut(s.blocks.map(wordsOf).filter(Boolean).join(" · "), 800), notes: cut(s.notes ?? "", i === 0 ? 2500 : 600) };
    }),
  };
}

export function planFromDeckPrompt(r: PlanFromDeckRequest): string {
  const types = PRESENTATION_TYPES.map((t) => `- ${t.id}: ${t.name}, ${t.blurb.toLowerCase()}`).join("\n");
  return [
    "Read this presentation and fill in its details, as its author would. Use only what the deck itself says or plainly implies: its title slide, its headlines, and above all its speaker notes. Don't invent a purpose, audience, event or date the deck doesn't support.",
    `Title: ${r.title}${r.fileName ? ` (file: ${r.fileName})` : ""}`,
    "",
    ...r.slides.map((s) => [`Slide ${s.n}: ${s.headline}`, s.text ? `  On the slide: ${s.text}` : "", s.notes ? `  Speaker notes: ${s.notes}` : ""].filter(Boolean).join("\n")),
    "",
    "Fill in:",
    `- kind, one of:\n${types}\n  A talk to leaders that brings them a decision, a recommendation or a report (a committee, a council, a board, a "briefing") is "briefing", even without the word board.`,
    "- purpose: one sentence, what the audience will be able to do or decide afterwards (for a briefing, the decision or action asked of them), in the author's own terms where the notes give them. Under 30 words.",
    "- audience: who it is for, as specifically as the deck says (a named committee, a role, a programme). Under 15 words.",
    '- event: where it is given if the deck names it (a meeting, a committee, a conference); otherwise "".',
    '- presented_on: the date it is given, as YYYY-MM-DD, only if the deck gives a full date; otherwise "". A month alone is not a date.',
    "- minutes: its length only if the deck states it (\"a 15-minute update\"); otherwise 0.",
    "- why: one or two sentences saying where each came from (for example, \"Purpose from slide 1's speaker notes; audience and event from the title slide's footer\").",
    'Reply with only JSON: {"kind":"lecture","purpose":"...","audience":"...","event":"","presented_on":"","minutes":0,"why":"..."}',
  ].join("\n");
}

/** The proposal, cleaned: a date only if it's a real one, whitespace trimmed. */
export function tidyProposal(p: PlanProposal): PlanProposal {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(p.presented_on) && !Number.isNaN(Date.parse(`${p.presented_on}T12:00:00`)) ? p.presented_on : "";
  return { ...p, purpose: p.purpose.trim(), audience: p.audience.trim(), event: p.event.trim(), presented_on: date, minutes: Math.round(p.minutes) || 0, why: p.why.trim() };
}
