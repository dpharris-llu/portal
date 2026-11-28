/**
 * Claude suggests an outline (F-150) from the talk itself: its type, purpose,
 * audience, event and minutes. For now it doesn't draw on the Topic Library.
 *
 * Claude writes intents only: what each item is for. It never writes the
 * author's assertions: an assertion item says what the author will assert
 * about, as a subject or question, and the author writes the sentence. It
 * adds no facts or numbers of its own.
 */
import { z } from "zod";
import { PAGE_TYPE_IDS, PAGE_TYPES } from "@/build/pageTypes";
import { paceOf, typeOf, type PresentationKind } from "@/build/presentationTypes";
import type { OutlineDraft } from "@/knowledge/repo";

export const OutlineRequest = z.object({
  kind: z.enum(["lecture", "conference", "briefing", "workshop"]),
  title: z.string().max(300),
  purpose: z.string().max(1000),
  audience: z.string().max(500),
  event: z.string().max(300),
  minutes: z.number().int().min(1).max(480).nullable(),
  pace: z.number().min(0.25).max(30).nullable(),
});
export type OutlineRequest = z.infer<typeof OutlineRequest>;

export const OutlineSuggestion = z.object({
  sections: z.array(
    z.object({
      title: z.string(),
      section_page: z.boolean(),
      items: z.array(z.object({ page_type: z.string(), intent: z.string(), minutes: z.number() })),
    }),
  ),
  note: z.string(),
});
export type OutlineSuggestion = z.infer<typeof OutlineSuggestion>;

export function outlinePrompt(r: OutlineRequest): string {
  const type = typeOf(r.kind);
  const pace = paceOf({ kind: r.kind, pace: r.pace });
  const minutes = r.minutes ?? 20;
  return [
    "Suggest the outline of a presentation: its sections, and in each section its items, in order. Each item will become one page. The author will reshape everything you suggest.",
    "",
    `Type: ${type.name} (${type.blurb}). It usually runs: ${type.shape.join(" → ")}.`,
    `Title: ${r.title || "not given"}`,
    `Purpose (what should change because of the talk): ${r.purpose || "not given"}`,
    `Audience: ${r.audience || "not given"}`,
    ...(r.event ? [`Event: ${r.event}`] : []),
    `Time: ${minutes} minutes${r.minutes ? "" : " (assumed)"}, at about ${pace} minute${pace === 1 ? "" : "s"} a page.`,
    "",
    "Page types (use these ids only):",
    ...PAGE_TYPES.map((t) => `- ${t.id}: ${t.does}`),
    "",
    "Rules:",
    `1. Fit the time: the items' minutes, plus ${pace / 2} for each section that has a section page, should add up to no more than ${minutes}. Give each item its minutes (usually ${pace}; more for an activity, story or discussion, less for a title or agenda).`,
    "2. Follow the type's usual shape, adapted to this purpose and audience. Open with a title page. A lecture states objectives and has a knowledge check after key sections; a board briefing puts the ask first and ends with the decision needed, with few or no section pages; a conference talk ends with references; a workshop alternates short teaching with activities and debriefs.",
    "3. intent: one short line saying what the item is for, written for the author. For framing and engagement items you may suggest an idea, phrased as a suggestion (\"Hook: a brief story of a clinician running on empty?\").",
    "4. ASSERTION ITEMS ARE THE AUTHOR'S. For an item of type assertion, the intent names only what the author will make an assertion about, as a subject or a question, starting with \"Your assertion on\" or \"Your assertion:\" followed by a question (\"Your assertion on how weekly rest affects burnout\"; \"Your assertion: is a pilot worth funding?\"). Never state a claim, a conclusion or a position, even as a suggestion. The author writes every assertion.",
    "5. Add no facts, statistics, studies or quotations of your own anywhere: the author's evidence comes later.",
    "6. Section titles: a few plain words each. section_page: true when a divider helps the audience follow (longer talks), false for short talks and board briefings.",
    "7. note: one sentence to the author on the shape you chose and why.",
  ].join("\n");
}

/** Checked and tidied for saving: known page types, sensible minutes, short lines. */
export function suggestionToDraft(s: OutlineSuggestion): OutlineDraft {
  return {
    sections: s.sections
      .filter((sec) => sec.items.length)
      .slice(0, 20)
      .map((sec) => ({
        title: sec.title.trim().slice(0, 120),
        section_page: sec.section_page,
        items: sec.items.slice(0, 40).map((i) => ({
          page_type: PAGE_TYPE_IDS.includes(i.page_type) ? i.page_type : "key_points",
          intent: i.intent.trim().slice(0, 300),
          minutes: Math.round(Math.min(60, Math.max(0.25, Number(i.minutes) || 1)) * 4) / 4,
        })),
      })),
  };
}

export const requestFor = (p: { kind: PresentationKind; title: string; purpose: string; audience: string; event: string; minutes: number | null; pace: number | null }): OutlineRequest => ({
  kind: p.kind,
  title: p.title,
  purpose: p.purpose,
  audience: p.audience,
  event: p.event,
  minutes: p.minutes,
  pace: p.pace === null ? null : Number(p.pace),
});
