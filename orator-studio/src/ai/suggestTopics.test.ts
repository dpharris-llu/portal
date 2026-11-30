import { describe, expect, it } from "vitest";
import { mergePrompt, obviousDuplicates, suggestTopicsPrompt, tidyGroups, tidySuggestions } from "./suggestTopics";

describe("topic suggestions", () => {
  it("reuses existing spellings and drops what it already has", () => {
    expect(tidySuggestions(["workplace violence", "Nurses", "Rest ", "nurses", "", "Safety"], ["rest"], ["Workplace violence"])).toEqual(["Workplace violence", "Nurses", "Safety"]);
  });
  it("caps at four", () => {
    expect(tidySuggestions(["a", "b", "c", "d", "e"], [], [])).toHaveLength(4);
  });
  it("asks Claude to reuse topics in use and not repeat those given", () => {
    const p = suggestTopicsPrompt({ kind: "assertion", text: "Weekly rest lowers burnout", context: "Rest for nurses", facts: ["Burnout fell 12%"], has: ["Rest"], known: ["Rest", "Burnout"] });
    expect(p).toContain("Assertion: Weekly rest lowers burnout");
    expect(p).toContain("It already has: Rest");
    expect(p).toContain("Topics already in use (reuse one");
    expect(p).toContain("1. Burnout fell 12%");
  });
});

describe("near-duplicates", () => {
  it("finds spelling variants without Claude", () => {
    const g = obviousDuplicates(["Nurse", "nurses", "Case study", "case studies", "Q&A", "Q and A", "Self-care", "self care", "Burnout"]);
    expect(g.map((x) => [x.keep, ...x.merge])).toEqual([
      ["Nurse", "nurses"],
      ["Case study", "case studies"],
      ["Q&A", "Q and A"],
      ["Self-care", "self care"],
    ]);
  });
  it("keeps only real names, each in one group", () => {
    const names = ["WPV", "Workplace violence", "Burnout", "Nurse burnout"];
    expect(
      tidyGroups(
        [
          { keep: "Workplace violence", merge: ["wpv", "Made up"], why: "Acronym" },
          { keep: "WPV", merge: ["Burnout"], why: "reused" },
          { keep: "Burnout", merge: ["Burnout"], why: "self" },
          { keep: "Nobody", merge: ["Burnout"], why: "x" },
        ],
        names,
      ),
    ).toEqual([{ keep: "Workplace violence", merge: ["WPV"], why: "Acronym" }]);
  });
  it("lists topics with their uses for Claude", () => {
    expect(mergePrompt({ topics: [{ name: "WPV", uses: 3 }, { name: "Workplace violence", uses: 1 }] })).toContain("- WPV (3)");
  });
});
