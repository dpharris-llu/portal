// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { localBackend } from "@/knowledge/backend";
import { repo } from "@/knowledge/repo";
import { needingEvidence } from "./EvidenceRun";

describe("the evidence run across the outline", () => {
  it("searches only assertions still without supporting evidence (Our data counts as support)", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const p = await k.createPresentation({ title: "Students at risk" });
    const s = await k.addSection(p.id, "Main", true);
    const a = await k.addItem(s, { page_type: "assertion", label: "Early scores predict failure" });
    const b = await k.addItem(s, { page_type: "assertion", label: "Failing is rare at our school" });
    const c = await k.addItem(s, { page_type: "assertion", label: "Only a limitation is linked" });
    await k.addItem(s, { page_type: "objectives", label: "Objectives" });
    const ours = await k.keepSource({ kind: "data", title: "Report", ids: { scope: "institutional" } }, [{ kind: "finding", text: "0.6% end in F, D or U" }]);
    await k.linkItemFacts(b, [ours.facts[0].id]);
    const paper = await k.keepSource({ kind: "paper", title: "A made-up study" }, [{ kind: "limitation", text: "Small sample" }]);
    await k.linkItemFacts(c, [paper.facts[0].id], "qualifies");
    const [o, ev] = await Promise.all([k.outlineOf(p.id), k.outlineEvidence(p.id)]);
    expect(needingEvidence(o.items, ev).map((i) => i.label).sort()).toEqual([a.label, c.label].sort());
  });
});
