import { describe, expect, it } from "vitest";
import type { Slide } from "@/model/types";
import { outlineFromSlides } from "./fromSlides";

const s = (id: string, claim: string): Slide => ({ id, claim, intent: "inform", blocks: [], notes: "", flags: {} });

describe("the Plan read from imported slides", () => {
  it("starts a section at each divider, whose slide becomes the section page", () => {
    const slides = [s("a", "More Mission, Less Margin"), s("b", "Reality Check 2026"), s("c", "Are We Living in a Unique Time?"), s("d", "Exercise: CIO Meets CFO"), s("e", "Takeaways"), s("f", "Thank You")];
    const { draft, place } = outlineFromSlides(slides, { a: "title", b: "content", c: "section", d: "content", e: "content", f: "content" }, {});
    expect(draft.sections.map((x) => [x.title, x.section_page, x.items.map((i) => i.page_type)])).toEqual([
      ["Opening", false, ["title", "key_points"]],
      ["Are We Living in a Unique Time?", true, ["activity", "summary", "acknowledgments"]],
    ]);
    expect(place.get("c")).toEqual({ section: 1 });
    expect(place.get("e")).toEqual({ section: 1, item: 1 });
  });

  it("groups by the labels above headlines when they repeat, and otherwise keeps each as the item's note", () => {
    const slides = [s("a", "The State of AI"), s("b", "Quality"), s("c", "Access"), s("d", "Two bodies, clear authority"), s("e", "One system of record")];
    const grouped = outlineFromSlides(slides, { a: "title" }, { b: "Primary objective", c: "Primary objective", d: "Governance", e: "Governance" });
    expect(grouped.draft.sections.map((x) => [x.title, x.items.length])).toEqual([["Opening", 1], ["Primary objective", 2], ["Governance", 2]]);
    const single = outlineFromSlides(slides, { a: "title" }, { b: "Primary objective", c: "Access", d: "Governance", e: "Records" });
    expect(single.draft.sections.map((x) => x.title)).toEqual(["Opening", "Main"]);
    expect(single.draft.sections[1].items[0]).toMatchObject({ label: "Quality", intent: "Primary objective" });
  });
});
