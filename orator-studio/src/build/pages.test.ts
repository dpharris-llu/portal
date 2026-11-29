import { describe, expect, it } from "vitest";
import { applyOp } from "@/model/ops";
import { emptyDeck } from "@/model/factory";
import type { Deck } from "@/model/types";
import { localBackend } from "@/knowledge/backend";
import { repo } from "@/knowledge/repo";
import { ordered } from "./outline";
import { desiredNarrative, draftItemPage, draftSectionPage, headlineFor, pagesByOutline, syncOps } from "./pages";

async function setup() {
  const k = repo(localBackend({ store: "memory", user: "u1" }));
  const p = await k.createPresentation({ title: "Protected rest", kind: "briefing", minutes: 20, event: "Board retreat", presented_on: "2026-12-03", audience: "Hospital board" });
  await k.replaceOutline(p.id, {
    sections: [
      { title: "The ask", section_page: false, items: [{ page_type: "title", intent: "Title" }, { page_type: "agenda", intent: "The parts" }] },
      { title: "Why", section_page: true, items: [{ page_type: "assertion", intent: "Your assertion on rest and burnout" }, { page_type: "poll", intent: "How rested do you feel?" }] },
    ],
  });
  return { k, p, o: await k.outlineOf(p.id) };
}
const run = (deck: Deck, ops: ReturnType<typeof syncOps>) => ops.reduce((d, op) => applyOp(d, op), deck);

describe("pages from the outline (F-152 to F-154)", () => {
  it("drafts a page from each item's type", async () => {
    const { p, o } = await setup();
    const [ask, why] = ordered(o);
    const title = draftItemPage(ask.items[0], p, o);
    expect(title).toMatchObject({ claim: "Protected rest", itemId: ask.items[0].id, pageType: "title" });
    expect(title.blocks[0]).toMatchObject({ type: "bullets", items: ["Board retreat · December 3, 2026", "For Hospital board"] });
    expect(draftItemPage(ask.items[1], p, o)).toMatchObject({ form: "cards", blocks: [{ type: "cards", cards: [{ value: "1", heading: "The ask" }, { value: "2", heading: "Why" }] }] });
    const assertion = draftItemPage(why.items[0], p, o);
    expect(assertion.claim).toBe(""); // the author writes it
    expect(assertion.notes).toBe("Intent: Your assertion on rest and burnout");
    expect(draftItemPage(why.items[1], p, o).blocks[0]).toMatchObject({ type: "poll" });
    expect(headlineFor({ page_type: "qa", label: "" }, p)).toBe("Questions");
    expect(draftSectionPage(why.section)).toMatchObject({ claim: "Why", sectionId: why.section.id });
  });

  it("keeps pages in the outline's order, moves orphans to backup, syncs headlines, and settles", async () => {
    const { k, p, o } = await setup();
    const [ask, why] = ordered(o);
    let deck = emptyDeck();
    // Drafted out of order: the poll, the title, the section page.
    for (const s of [draftItemPage(why.items[1], p, o), draftItemPage(ask.items[0], p, o), draftSectionPage(why.section)]) deck = applyOp(deck, { kind: "slide.insert", slide: s, section: "narrative", index: deck.narrative.length });
    deck = run(deck, syncOps(deck, o, p));
    expect(deck.narrative.map((id) => deck.slides[id].pageType)).toEqual(["title", "section", "poll"]);
    expect(syncOps(deck, o, p)).toEqual([]); // settled: no loop

    // The author writes the assertion in the outline; its page's headline follows.
    const a = draftItemPage(why.items[0], p, o);
    deck = applyOp(deck, { kind: "slide.insert", slide: a, section: "narrative", index: deck.narrative.length });
    await k.updateItem(why.items[0].id, { label: "Protected rest is worth a pilot." });
    let o2 = await k.outlineOf(p.id);
    deck = run(deck, syncOps(deck, o2, p));
    expect(deck.narrative.map((id) => deck.slides[id].claim)).toEqual(["Protected rest", "Why", "Protected rest is worth a pilot.", ""]);
    expect(desiredNarrative(deck, o2)).toEqual(deck.narrative);

    // The poll leaves the outline, and the section page is turned off: both go to backup, not deleted.
    await k.removeItem(why.items[1].id);
    await k.updateSection(why.section.id, { section_page: false });
    o2 = await k.outlineOf(p.id);
    deck = run(deck, syncOps(deck, o2, p));
    expect(deck.narrative.map((id) => deck.slides[id].pageType)).toEqual(["title", "assertion"]);
    expect(deck.backup.map((id) => deck.slides[id].pageType).sort()).toEqual(["poll", "section"]);
    expect(syncOps(deck, o2, p)).toEqual([]);
    expect(pagesByOutline(deck).items.has(why.items[1].id)).toBe(false);
  });
});
