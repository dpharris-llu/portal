import { describe, expect, it } from "vitest";
import { halfMinutes, moveItem, moveSection, needsWriting, ordered, totals } from "./outline";
import { outlinePrompt, suggestionToDraft } from "@/ai/suggestOutline";
import { localBackend } from "@/knowledge/backend";
import { repo } from "@/knowledge/repo";

const k0 = () => repo(localBackend({ store: "memory", user: "u1" }));

async function sample() {
  const k = k0();
  const p = await k.createPresentation({ title: "Protected rest", kind: "briefing", minutes: 20 });
  await k.replaceOutline(p.id, {
    sections: [
      { title: "The ask", section_page: false, items: [{ page_type: "title", intent: "Title", minutes: 0.5 }, { page_type: "call_to_action", intent: "The decision asked for" }] },
      { title: "Why", section_page: true, items: [{ page_type: "assertion", intent: "Your assertion on how weekly rest affects burnout" }, { page_type: "story", intent: "A clinician's story?", minutes: 3 }] },
    ],
  }, "claude");
  return { k, p, o: await k.outlineOf(p.id) };
}

describe("the outline (F-150, F-151)", () => {
  it("saves a suggestion in order, and adds up its time against the budget", async () => {
    const { p, o } = await sample();
    const g = ordered(o);
    expect(g.map((s) => s.section.title)).toEqual(["The ask", "Why"]);
    expect(g[1].items.map((i) => i.page_type)).toEqual(["assertion", "story"]);
    expect(o.items.every((i) => i.suggested_by === "claude" && i.label === "")).toBe(true);
    // briefing pace 2: 0.5 + 2, then a section page (1) + 2 + 3
    const t = totals(o, p);
    expect(t).toMatchObject({ minutes: 8.5, pages: 5, budget: 20, over: 0 });
    expect(totals(o, { ...p, minutes: 6 }).over).toBe(2.5);
    expect(halfMinutes(8.5)).toBe("8½");
    expect(halfMinutes(0.5)).toBe("½");
  });

  it("marks assertions the author hasn't written", async () => {
    const { o } = await sample();
    expect(o.items.filter(needsWriting).map((i) => i.intent)).toEqual(["Your assertion on how weekly rest affects burnout"]);
  });

  it("moves items within and across sections, and sections", async () => {
    const { k, p, o } = await sample();
    const story = o.items.find((i) => i.page_type === "story")!;
    const cta = o.items.find((i) => i.page_type === "call_to_action")!;
    expect(moveItem(o, ordered(o)[0].items[0].id, -1)).toEqual([]);
    await k.moveItem(o, cta.id, 1); // past the end of "The ask": to the start of "Why"
    let now = ordered(await k.outlineOf(p.id));
    expect(now.map((s) => s.items.map((i) => i.page_type))).toEqual([["title"], ["call_to_action", "assertion", "story"]]);
    await k.moveItem(await k.outlineOf(p.id), story.id, -1);
    now = ordered(await k.outlineOf(p.id));
    expect(now[1].items.map((i) => i.page_type)).toEqual(["call_to_action", "story", "assertion"]);
    const o2 = await k.outlineOf(p.id);
    expect(moveSection(o2, now[0].section.id, -1)).toEqual([]);
    await k.moveSection(o2, now[1].section.id, -1);
    expect(ordered(await k.outlineOf(p.id)).map((s) => s.section.title)).toEqual(["Why", "The ask"]);
  });

  it("adds, edits and removes, and a deleted presentation keeps its outline (0026: nothing is erased)", async () => {
    const { k, p } = await sample();
    const s = await k.addSection(p.id, "Close", false);
    const item = await k.addItem(s, { page_type: "assertion" });
    await k.updateItem(item.id, { label: "Protected rest is worth a pilot." });
    expect(needsWriting((await k.outlineOf(p.id)).items.find((i) => i.id === item.id)!)).toBe(false);
    await k.removeSection(s.id);
    expect((await k.outlineOf(p.id)).items.some((i) => i.id === item.id)).toBe(false);
    const before = await k.outlineOf(p.id);
    await k.deletePresentation(p.id);
    expect(await k.outlineOf(p.id)).toEqual(before);
    expect((await k.listPresentations("deleted")).map((x) => x.id)).toEqual([p.id]);
  });
});

describe("Claude's suggestion", () => {
  it("asks for intents only, never the author's assertions, and no facts of its own", () => {
    const prompt = outlinePrompt({ kind: "briefing", title: "Protected rest", purpose: "Approve a pilot", audience: "Hospital board", event: "", minutes: 20, pace: null });
    expect(prompt).toMatch(/ASSERTION ITEMS ARE THE AUTHOR'S/);
    expect(prompt).toMatch(/Never state a claim/);
    expect(prompt).toMatch(/Add no facts, statistics/);
    expect(prompt).toMatch(/Board briefing/);
    expect(prompt).toMatch(/no more than 20/);
  });

  it("is tidied before saving: known page types, sensible minutes, no empty sections", () => {
    const d = suggestionToDraft({
      note: "",
      sections: [
        { title: " Why ", section_page: true, items: [{ page_type: "made_up", intent: "x", minutes: 999 }, { page_type: "poll", intent: "y", minutes: 0 }] },
        { title: "Empty", section_page: false, items: [] },
      ],
    });
    expect(d.sections).toHaveLength(1);
    expect(d.sections[0]).toMatchObject({ title: "Why", items: [{ page_type: "key_points", minutes: 60 }, { page_type: "poll", minutes: 1 }] });
  });
});
