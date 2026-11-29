import { describe, expect, it } from "vitest";
import type { ImportResult } from "@/import/pptx";
import type { Slide } from "@/model/types";
import { factsFromDeck } from "./deckFacts";

const slide = (claim: string, blocks: Slide["blocks"], notes = ""): Slide => ({ id: claim, claim, intent: "inform", blocks, notes, flags: {} });
const deck = (narrative: Slide[], backup: Slide[] = []) =>
  ({ title: "Q3 Report", docTitle: "Q3 Safety Report", author: "Environmental Health and Safety", created: "2026-11-02T00:00:00Z", narrative, backup, kinds: {}, kickers: {}, assets: [], report: { slides: [...narrative.map((s, i) => ({ number: i + 1, claim: s.claim, hidden: false })), ...backup.map((s, i) => ({ number: narrative.length + i + 1, claim: s.claim, hidden: true }))] } }) as unknown as ImportResult;

describe("facts from a slide deck", () => {
  it("takes chart data, figures with their labels, and notes sentences, each with its slide", () => {
    const r = deck([
      slide("Top locations", [{ id: "c", type: "chart", chart: "hbar", labels: ["Emergency", "ICU"], series: [{ name: "Events", values: [20, 9] }], alt: "" }], "Emergency was the top location with 20 events. Location name variants were combined."),
      slide("Summary", [{ id: "k", type: "cards", cards: [{ label: "Total events", value: "201", heading: "", text: "Jul 64, Aug 67, Sep 70" }] }]),
      slide("Goals", [{ id: "g", type: "cards", cards: [{ value: "1", heading: "", text: "Raise awareness" }, { value: "2", heading: "", text: "Train staff" }] }]),
    ]);
    const { source, facts } = factsFromDeck(r, "q3.pptx");
    expect(source).toMatchObject({ kind: "report", title: "Q3 Safety Report", year: "2026", citation: "Environmental Health and Safety. Q3 Safety Report [slide deck]. 2026." });
    expect(facts.map((f) => [f.page, f.from, f.text])).toEqual([
      [1, "chart", "Top locations: Emergency 20, ICU 9."],
      [1, "notes", "Emergency was the top location with 20 events."],
      [1, "notes", "Location name variants were combined."],
      [2, "figure", "Total events: 201 (Jul 64, Aug 67, Sep 70)."],
    ]);
    expect(facts.every((f) => f.checked)).toBe(true);
  });
});
