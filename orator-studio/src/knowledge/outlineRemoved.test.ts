// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { localBackend } from "./backend";
import { repo } from "./repo";

describe("the Plan's removed items and replaced outlines (0027): nothing is erased", () => {
  it("brings back a removed item with its evidence links, and a removed section with its items", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const p = await k.createPresentation({ title: "Rest and burnout" });
    const s1 = await k.addSection(p.id, "Why rest", true);
    const a = await k.addItem(s1, { page_type: "assertion", label: "Rest lowers burnout" });
    const b = await k.addItem(s1, { page_type: "assertion", label: "Night shifts cost sleep" });
    const src = await k.keepSource({ kind: "paper", title: "A made-up study" }, [{ kind: "finding", text: "Burnout fell 12 points" }]);
    await k.linkItemFacts(a, [src.facts[0].id]);

    const batch = await k.removeItem(a.id);
    expect((await k.outlineOf(p.id)).items.map((i) => i.label)).toEqual(["Night shifts cost sleep"]);
    expect((await k.outlineEvidence(p.id)).links).toEqual([]);
    const removed = await k.removedFromOutline(p.id);
    expect(removed.map((r) => r.items.map((i) => i.label))).toEqual([["Rest lowers burnout"]]);
    await k.restoreRemoved(p.id, batch);
    expect((await k.outlineOf(p.id)).items.map((i) => i.label).sort()).toEqual(["Night shifts cost sleep", "Rest lowers burnout"]);
    expect((await k.outlineEvidence(p.id)).links).toHaveLength(1);

    const sb = await k.removeSection(s1.id);
    expect(await k.outlineOf(p.id)).toEqual({ sections: [], items: [] });
    await k.restoreRemoved(p.id, sb);
    expect((await k.outlineOf(p.id)).items).toHaveLength(2);
    void b;
  });

  it("keeps a replaced outline, and bringing it back keeps the newer one in turn", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const p = await k.createPresentation({ title: "Rest and burnout" });
    const s = await k.addSection(p.id, "Mine", true);
    await k.addItem(s, { page_type: "assertion", label: "My point" });
    const kept = await k.replaceOutline(p.id, { sections: [{ title: "Claude's", section_page: true, items: [{ page_type: "assertion", intent: "Your assertion on rest" }] }] }, "claude");
    expect(kept).toMatch(/^replaced:/);
    expect((await k.outlineOf(p.id)).sections.map((x) => x.title)).toEqual(["Claude's"]);
    await k.restoreRemoved(p.id, kept!);
    expect((await k.outlineOf(p.id)).sections.map((x) => x.title)).toEqual(["Mine"]);
    const removed = await k.removedFromOutline(p.id);
    expect(removed[0]).toMatchObject({ replaced: true });
    expect(removed[0].sections.map((x) => x.title)).toEqual(["Claude's"]);
  });
});
