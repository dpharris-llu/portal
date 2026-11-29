/**
 * The frame around a page, in the style of well-made generated decks (and the
 * PowerPoint skill's design rules): title, section and closing pages are dark;
 * content pages are light, with the section's name as a small label above the
 * headline; a quiet footer carries the talk's title and the page number.
 */
import type { Deck, Slide } from "@/model/types";

export type Frame = {
  /** Dark: title, section and closing pages. */
  dark: boolean;
  /** The small capital label above a content page's headline: its section's name. */
  kicker?: string;
  /** A section page's number (1, 2, 3…), shown large above its title. */
  section?: number;
  /** Page number in the talk, and the talk's title, for the footer. */
  page?: number;
  footer?: string;
};

const DARK = new Set(["title", "section", "qa", "acknowledgments"]);
export const isDarkPage = (s: Pick<Slide, "pageType">) => DARK.has(s.pageType ?? "");

/** The frame for a page from where it sits in the deck: its section, its number. */
export function frameFor(deck: Deck, slideId: string): Frame {
  const slide = deck.slides[slideId];
  const base: Frame = { dark: slide ? isDarkPage(slide) : false, footer: deck.meta.title };
  const at = deck.narrative.indexOf(slideId);
  if (at < 0 || !slide) return base;
  let kicker = "";
  let section = 0;
  for (const id of deck.narrative.slice(0, at + 1)) {
    const s = deck.slides[id];
    if (s.pageType === "section") {
      section++;
      kicker = s.claim;
    }
  }
  return { ...base, page: at + 1, ...(slide.pageType === "section" ? { section } : kicker && !base.dark ? { kicker } : {}) };
}
