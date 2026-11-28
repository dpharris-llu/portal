/**
 * A presentation from slides: what PowerPoint import (and the demo) make.
 * The slides become the presentation's Pages, and its Plan is read from them:
 *  - section dividers start sections (the divider becomes the section page);
 *  - without dividers, the small label above each headline groups slides
 *    ("Primary objective" on four slides makes one section);
 *  - otherwise one section holds everything after the title slide;
 *  - each slide is an item, its headline the label, its kind the page type.
 */
import type { Slide, Deck } from "@/model/types";
import type { OpBody } from "@/model/ops";
import type { Repo, OutlineDraft, PresentationDetails } from "@/knowledge/repo";
type PageTypeId = string;
import type { Presentation } from "@/knowledge/types";
import { ordered } from "./outline";
import { deckMetaFor, pagesDeckId } from "./pages";

import type { SlideKind } from "@/import/arrange";
export type { SlideKind };

/** The page type an imported slide most likely is. */
export function pageTypeOf(s: Pick<Slide, "claim" | "blocks">, kind: SlideKind, last: boolean): PageTypeId {
  const h = s.claim.trim().toLowerCase();
  if (kind === "title") return "title";
  if (kind === "poll" || s.blocks.some((b) => b.type === "poll" && !b.check)) return "poll";
  if (s.blocks.some((b) => b.type === "poll" && b.check)) return "knowledge_check";
  if (/^(agenda|outline|overview|today)\b/.test(h)) return "agenda";
  if (/^(objectives?|learning objectives|goals?)\b/.test(h)) return "objectives";
  if (/^(takeaways?|key takeaways|summary|in summary|conclusions?)\b/.test(h)) return "summary";
  if (/^(references|sources|bibliography)\b/.test(h)) return "references";
  if (/^(questions\??|q ?& ?a|discussion)\b/.test(h)) return "qa";
  if (last && /^(thank you|thanks|acknowledg)/.test(h)) return "acknowledgments";
  if (/^(exercise|activity|scenario|your turn|try it|discuss|case study)\b/.test(h)) return "activity";
  if (kind === "quote") return "story";
  if (h.endsWith("?")) return "key_points";
  if (s.blocks.length === 1 && s.blocks[0].type === "image") return "image";
  // A headline that says something (several words) is an assertion the evidence can stand behind.
  return h.split(/\s+/).filter(Boolean).length >= 4 ? "assertion" : "key_points";
}

/** The outline the slides imply, and for each slide where it belongs: an item (section, index) or a section's own page. */
export function outlineFromSlides(slides: Slide[], kinds: Record<string, SlideKind>, kickers: Record<string, string>): { draft: OutlineDraft; place: Map<string, { section: number; item?: number }> } {
  const sections: Array<{ title: string; section_page: boolean; slides: Slide[]; page?: Slide }> = [];
  const place = new Map<string, { section: number; item?: number }>();
  const hasDividers = slides.some((s) => kinds[s.id] === "section");
  // Labels group slides only when they repeat: at most one distinct label for every two slides.
  const labelled = slides.filter((s) => kickers[s.id]);
  const distinct = new Set(labelled.map((s) => kickers[s.id])).size;
  const hasKickers = !hasDividers && distinct >= 2 && distinct * 2 <= labelled.length;
  const open = (title: string, page?: Slide) => sections.push({ title, section_page: Boolean(page), slides: [], page });

  slides.forEach((s, i) => {
    const kind = kinds[s.id] ?? "content";
    if (i === 0 || !sections.length) open(kind === "title" || !hasDividers ? (hasKickers && kickers[s.id] && kind !== "title" ? kickers[s.id] : "Opening") : s.claim);
    if (kind === "section" && hasDividers && i > 0) {
      open(s.claim || `Part ${sections.length}`, s);
      place.set(s.id, { section: sections.length - 1 });
      return;
    }
    if (hasKickers && kind !== "title" && kickers[s.id] && kickers[s.id] !== sections[sections.length - 1].title) open(kickers[s.id]);
    const sec = sections[sections.length - 1];
    place.set(s.id, { section: sections.length - 1, item: sec.slides.length });
    sec.slides.push(s);
  });
  // Without dividers or labels, everything after the title slide is one section.
  if (!hasDividers && !hasKickers && sections.length === 1 && sections[0].slides.length > 2) {
    const [first, ...rest] = sections[0].slides;
    if (kinds[first.id] === "title") {
      sections[0].slides = [first];
      sections.push({ title: "Main", section_page: false, slides: rest });
      rest.forEach((s, j) => place.set(s.id, { section: 1, item: j }));
    }
  }
  const lastId = slides[slides.length - 1]?.id;
  return {
    draft: {
      sections: sections
        // A label that didn't make a section is kept as the item's note on what it's for.
        .map((sec) => ({ title: sec.title, section_page: sec.section_page, items: sec.slides.map((s) => ({ page_type: pageTypeOf(s, kinds[s.id] ?? "content", s.id === lastId), intent: !hasKickers && kickers[s.id] ? kickers[s.id] : "", label: s.claim })) }))
    },
    place,
  };
}

/**
 * Make the presentation: its details, its outline from the slides, and its
 * Pages (the slides, each tied to its item or section). Backup slides stay in
 * backup. Returns the presentation and the pages deck with its operations.
 */
export async function presentationFromSlides(
  k: Repo,
  details: Partial<PresentationDetails>,
  narrative: Slide[],
  backup: Slide[],
  kinds: Record<string, SlideKind>,
  kickers: Record<string, string>,
  tenantId: string,
  emptyDeck: (meta: Partial<Deck["meta"]>, tenantId: string) => Deck,
): Promise<{ presentation: Presentation; deck: Deck; bodies: OpBody[] }> {
  const presentation = await k.createPresentation(details);
  const { draft, place } = outlineFromSlides(narrative, kinds, kickers);
  await k.replaceOutline(presentation.id, draft, "author");
  const o = ordered(await k.outlineOf(presentation.id));
  const tied = narrative.map((s): Slide => {
    const at = place.get(s.id);
    const sec = at ? o[at.section] : undefined;
    if (!sec) return s;
    if (at!.item === undefined) return { ...s, claim: sec.section.title, sectionId: sec.section.id, pageType: "section" };
    const item = sec.items[at!.item];
    return item ? { ...s, itemId: item.id, pageType: item.page_type } : s;
  });
  const deck: Deck = { ...emptyDeck(deckMetaFor(presentation), tenantId), id: pagesDeckId(presentation.id) };
  const bodies: OpBody[] = [
    ...tied.map((slide, index) => ({ kind: "slide.insert" as const, slide, section: "narrative" as const, index })),
    ...backup.map((slide, index) => ({ kind: "slide.insert" as const, slide, section: "backup" as const, index })),
  ];
  return { presentation, deck, bodies };
}
