// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { localBackend } from "@/knowledge/backend";
import { repo } from "@/knowledge/repo";
import { ordered } from "./outline";
import { draftFromEvidence, evidenceFor, evidenceLine, numberIn, referencesFrom } from "./fromEvidence";
import { queryFor } from "./EvidencePanel";
import type { Slide } from "@/model/types";

async function setup() {
  const k = repo(localBackend({ store: "memory", user: "u1" }));
  const p = await k.createPresentation({ title: "Protected rest", kind: "briefing", minutes: 20 });
  await k.replaceOutline(p.id, { sections: [{ title: "Why rest matters", section_page: true, items: [{ page_type: "assertion", intent: "Your assertion on rest and burnout", label: "Weekly rest lowers burnout" }, { page_type: "assertion", intent: "Your assertion: what does it cost?" }] }] });
  const o = await k.outlineOf(p.id);
  const { source, facts } = await k.keepSource({ kind: "paper", title: "A made-up pilot", short: "Delgado, 2026", citation: "Delgado M (2026). A made-up pilot. Journal of Imaginary Nursing." }, [
    { text: "Burnout scores fell by 12 points after six months of protected rest.", quote: "burnout scores fell by 12 points", page: 4, checked: true },
    { text: "The effect was smaller on night shifts.", quote: "smaller on night shifts", page: 6, checked: true },
  ]);
  return { k, p, o, source, facts };
}
const page = (notes = ""): Slide => ({ id: "s", claim: "Weekly rest lowers burnout", intent: "inform", blocks: [], notes, flags: {}, pageType: "assertion" });

describe("evidence for the outline", () => {
  it("links facts to an item once, with roles, and summarizes them", async () => {
    const { k, p, o, facts } = await setup();
    const [first] = ordered(o)[0].items;
    await k.linkItemFacts(first, [facts[0].id, facts[1].id]);
    await k.linkItemFacts(first, [facts[0].id]); // again: no duplicate
    await k.setItemFactRole(first.id, facts[1].id, "qualifies");
    const ev = await k.outlineEvidence(p.id);
    const items = evidenceFor(first.id, ev);
    expect(items.map((e) => e.link.role)).toEqual(["supports", "qualifies"]);
    expect(evidenceLine(items)).toBe("2 facts from 1 source (1 qualifies or contradicts)");
    expect(evidenceLine([])).toBe("Unsupported");
    expect(referencesFrom(ev)).toEqual(["Delgado M (2026). A made-up pilot. Journal of Imaginary Nursing."]);
  });

  it("drafts each form from what the facts say, and nothing more", async () => {
    const { k, p, o, facts } = await setup();
    const [first] = ordered(o)[0].items;
    await k.linkItemFacts(first, [facts[0].id]);
    await k.linkItemFacts(first, [facts[1].id], "qualifies");
    const items = evidenceFor(first.id, await k.outlineEvidence(p.id));
    const ev = draftFromEvidence("evidence", page("My own note"), items)!;
    expect(ev.blocks[0]).toMatchObject({ type: "bullets", items: ["Burnout scores fell by 12 points after six months of protected rest. (Delgado, 2026, p. 4)"] });
    expect(ev.notes).toBe("My own note\\nQualifies: The effect was smaller on night shifts. (Delgado, 2026, p. 6)".replace("\\n", "\n"));
    expect(draftFromEvidence("big_number", page(), items)!.blocks[0]).toMatchObject({ type: "stat", value: "12 points", source: "Delgado, 2026, p. 4" });
    expect(draftFromEvidence("quote", page(), items)!.blocks[0]).toMatchObject({ type: "quote", text: "burnout scores fell by 12 points", attribution: "Delgado, 2026, p. 4" });
    expect(draftFromEvidence("chart", page(), items)!.blocks[0]).toMatchObject({ type: "chart", source: "Delgado" });
    expect(draftFromEvidence("evidence", page(), [])).toBeNull();
    expect([numberIn("rose to 38% overall"), numberIn("cost $1.2 million"), numberIn("no numbers")]).toEqual(["38%", "$1.2 million", null]);
  });

  it("searches for the author's assertion, or the item's intent", () => {
    expect(queryFor({ label: "Weekly rest lowers burnout among nurses", intent: "" }, "Why")).toBe("Weekly rest lowers burnout among nurses");
    expect(queryFor({ label: "", intent: "Your assertion on rest and burnout" }, "Why rest matters")).toBe("rest and burnout");
    expect(queryFor({ label: "", intent: "Your assertion: cost?" }, "Why rest matters")).toBe("cost Why rest matters");
  });
});

describe("Save to Topic Library", () => {
  it("files the section as a topic, written assertions with their facts, and updates on saving again", async () => {
    const { k, p, o, facts } = await setup();
    const { section, items } = ordered(o)[0];
    await k.linkItemFacts(items[0], [facts[0].id]);
    await k.linkItemFacts(items[0], [facts[1].id], "qualifies");
    let ev = await k.outlineEvidence(p.id);
    const r = await k.saveSectionToLibrary(section, o.items, ev.links);
    expect(r).toMatchObject({ created: 1, updated: 0, unwritten: 1 });
    expect(r.topic.name).toBe("Why rest matters");
    let view = await k.topicView(r.topic.id);
    expect(view.assertions.map((a) => a.text)).toEqual(["Weekly rest lowers burnout"]);
    expect(view.assertionFacts.map((l) => l.role).sort()).toEqual(["qualifies", "supports"]);

    // Write the second assertion, reword the first, save again: no duplicates.
    const o2 = await k.outlineOf(p.id);
    const [a1, a2] = ordered(o2)[0].items;
    await k.updateItem(a1.id, { label: "Protected weekly rest lowers burnout" });
    await k.updateItem(a2.id, { label: "Burnout costs more than rest" });
    const o3 = await k.outlineOf(p.id);
    ev = await k.outlineEvidence(p.id);
    const again = await k.saveSectionToLibrary(ordered(o3)[0].section, o3.items, ev.links);
    expect(again).toMatchObject({ created: 1, updated: 1, unwritten: 0 });
    expect(again.topic.id).toBe(r.topic.id);
    view = await k.topicView(r.topic.id);
    expect(view.assertions.map((a) => a.text).sort()).toEqual(["Burnout costs more than rest", "Protected weekly rest lowers burnout"]);
  });
});
