/**
 * Page types (spec F-152): what a page is for. Assertion pages show one of
 * the author's assertions; framing pages carry the talk (opening, structure,
 * closing); engagement pages involve the audience. A section's own page (the
 * divider) belongs to the section, not to an item. Forms for assertion pages
 * come with page drafting.
 */

export type PageFamily = "assertion" | "framing" | "engagement";

export type PageType = {
  id: string;
  name: string;
  family: PageFamily;
  /** For Claude and the author: what the page does. */
  does: string;
};

export const PAGE_TYPES: PageType[] = [
  { id: "assertion", name: "Assertion", family: "assertion", does: "States one of the author's assertions, with the evidence behind it" },
  { id: "title", name: "Title", family: "framing", does: "The talk's title, the speaker, the event and date" },
  { id: "disclosures", name: "Disclosures", family: "framing", does: "Conflicts of interest and funding, for continuing-education talks" },
  { id: "hook", name: "Hook", family: "framing", does: "A question, story, striking number or image that earns attention" },
  { id: "objectives", name: "Objectives", family: "framing", does: "What the audience will be able to do by the end" },
  { id: "agenda", name: "Agenda", family: "framing", does: "The parts of the talk" },
  { id: "key_points", name: "Key points", family: "framing", does: "A short list" },
  { id: "definition", name: "Definition", family: "framing", does: "A term or concept and what it means" },
  { id: "process", name: "Process or timeline", family: "framing", does: "Steps, stages or history" },
  { id: "image", name: "Image or diagram", family: "framing", does: "A picture, model or framework that explains" },
  { id: "story", name: "Story or case", family: "framing", does: "A narrative or a case that makes it real" },
  { id: "activity", name: "Activity", family: "framing", does: "Something the audience does: discuss, practise, plan" },
  { id: "qa", name: "Q&A", family: "framing", does: "A pause for questions" },
  { id: "summary", name: "Summary", family: "framing", does: "The few things to remember" },
  { id: "call_to_action", name: "Call to action", family: "framing", does: "What the audience should do next, or the decision asked for" },
  { id: "references", name: "References", family: "framing", does: "The sources behind the talk" },
  { id: "acknowledgments", name: "Acknowledgments", family: "framing", does: "Thanks and contact details" },
  { id: "backup", name: "Backup", family: "framing", does: "Detail held in reserve for questions" },
  { id: "poll", name: "Poll", family: "engagement", does: "Asks the audience's opinion or experience; no right answer" },
  { id: "knowledge_check", name: "Knowledge check", family: "engagement", does: "A question with a correct answer, revealed after the audience responds" },
];

export const PAGE_TYPE_IDS = PAGE_TYPES.map((t) => t.id);
export const pageType = (id: string): PageType => PAGE_TYPES.find((t) => t.id === id) ?? PAGE_TYPES.find((t) => t.id === "key_points")!;
export const FAMILY_NAME: Record<PageFamily, string> = { assertion: "Assertion pages", framing: "Framing pages", engagement: "Engagement pages" };
