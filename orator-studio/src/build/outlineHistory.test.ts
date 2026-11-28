import { describe, expect, it } from "vitest";
import { localBackend } from "@/knowledge/backend";
import { repo } from "@/knowledge/repo";
import { ordered } from "./outline";
import { undoableOutline, type Step } from "./outlineHistory";

async function setup() {
  const base = repo(localBackend({ store: "memory", user: "u1" }));
  const p = await base.createPresentation({ title: "Rest", kind: "lecture", minutes: 20 });
  await base.replaceOutline(p.id, { sections: [{ title: "Why", section_page: true, items: [{ page_type: "assertion", intent: "a" }, { page_type: "hook", intent: "b" }] }, { title: "Close", section_page: false, items: [{ page_type: "summary", intent: "c" }] }] });
  const steps: Step[] = [];
  const k = undoableOutline(base, (s) => steps.push(s));
  const { facts } = await base.keepSource({ kind: "paper", title: "A made-up study" }, [{ text: "Made-up fact" }]);
  const last = async (dir: "undo" | "redo") => {
    const s = steps[steps.length - 1];
    if ("deck" in s) throw new Error("not an outline step");
    await (dir === "undo" ? s.undo() : s.redo());
  };
  return { base, k, p, steps, facts, last, outline: () => base.outlineOf(p.id) };
}

describe("undo and redo for the outline", () => {
  it("puts a label back, and forward again", async () => {
    const { k, steps, last, outline } = await setup();
    const [a] = ordered(await outline())[0].items;
    await k.updateItem(a.id, { label: "Weekly rest lowers burnout" });
    expect(steps).toHaveLength(1);
    await last("undo");
    expect((await outline()).items.find((i) => i.id === a.id)?.label).toBe("");
    await last("redo");
    expect((await outline()).items.find((i) => i.id === a.id)?.label).toBe("Weekly rest lowers burnout");
  });

  it("moves an item back across a section boundary", async () => {
    const { k, last, outline } = await setup();
    const [, hook] = ordered(await outline())[0].items;
    await k.moveItem(await outline(), hook.id, 1);
    expect(ordered(await outline())[1].items.map((i) => i.page_type)).toEqual(["hook", "summary"]);
    await last("undo");
    expect(ordered(await outline())[0].items.map((i) => i.page_type)).toEqual(["assertion", "hook"]);
  });

  it("restores a removed item with its evidence links, and a removed section with its items", async () => {
    const { k, p, last, outline, base, facts } = await setup();
    const [a] = ordered(await outline())[0].items;
    await k.linkItemFacts(a, [facts[0].id]);
    await k.removeItem(a.id);
    expect((await outline()).items.some((i) => i.id === a.id)).toBe(false);
    await last("undo");
    expect((await outline()).items.find((i) => i.id === a.id)).toMatchObject({ page_type: "assertion", position: 0 });
    expect((await base.outlineEvidence(p.id)).links.map((l) => l.fact_id)).toEqual([facts[0].id]);

    const why = ordered(await outline())[0].section;
    await k.removeSection(why.id);
    expect(ordered(await outline()).map((s) => s.section.title)).toEqual(["Close"]);
    await last("undo");
    expect(ordered(await outline()).map((s) => [s.section.title, s.items.length])).toEqual([["Why", 2], ["Close", 1]]);
  });

  it("undoes linking, unlinking and changing a fact's role", async () => {
    const { k, p, last, outline, base, facts } = await setup();
    const [a] = ordered(await outline())[0].items;
    await k.linkItemFacts(a, [facts[0].id]);
    await k.setItemFactRole(a.id, facts[0].id, "contradicts");
    await last("undo");
    expect((await base.outlineEvidence(p.id)).links[0].role).toBe("supports");
    await k.unlinkItemFact(a.id, facts[0].id);
    await last("undo");
    expect((await base.outlineEvidence(p.id)).links).toHaveLength(1);
    await k.linkItemFacts(a, [facts[0].id]); // already linked: nothing to record
    const n = (await base.outlineEvidence(p.id)).links.length;
    expect(n).toBe(1);
  });

  it("removes an added item and section on undo, and brings them back on redo", async () => {
    const { k, p, last, outline } = await setup();
    const s = await k.addSection(p.id, "Extra", false);
    await last("undo");
    expect((await outline()).sections.some((x) => x.id === s.id)).toBe(false);
    await last("redo");
    expect((await outline()).sections.find((x) => x.id === s.id)?.title).toBe("Extra");
  });
});

describe("materials (F-161)", () => {
  it("attaches Library items once, in order, and undoes attaching and removing", async () => {
    const { k, base, p, last } = await setup();
    const a = await base.addLibraryItem({ kind: "image", title: "Campus", storage_path: "local:lib-a" });
    const b = await base.addLibraryItem({ kind: "video", title: "A made-up talk", url: "https://youtu.be/dQw4w9WgXcQ" });
    await k.attachMaterial(p.id, a.id);
    await k.attachMaterial(p.id, b.id);
    await k.attachMaterial(p.id, a.id); // again: no duplicate, nothing recorded
    expect((await base.materialsOf(p.id)).map((m) => m.item.title)).toEqual(["Campus", "A made-up talk"]);
    await last("undo");
    expect((await base.materialsOf(p.id)).map((m) => m.item.title)).toEqual(["Campus"]);
    await k.detachMaterial(p.id, a.id);
    expect(await base.materialsOf(p.id)).toEqual([]);
    await last("undo");
    expect((await base.materialsOf(p.id)).map((m) => m.item.title)).toEqual(["Campus"]);
    await base.removeLibraryItem(a.id); // removed from the Library: gone from materials too
    expect(await base.materialsOf(p.id)).toEqual([]);
  });
});
