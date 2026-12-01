// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { deckDigest, planFromDeckPrompt, PlanFromDeckRequest, PlanProposal, tidyProposal } from "./planFromDeck";
import type { Deck, Slide } from "@/model/types";

const slide = (id: string, claim: string, notes: string, blocks: Slide["blocks"] = []): Slide => ({ id, claim, intent: "inform", blocks, notes, flags: {} });

describe("pre-filling the Plan from the deck", () => {
  const deck = {
    meta: { title: "Students at Risk" },
    narrative: ["a", "b"],
    backup: [],
    slides: {
      a: slide("a", "Students at Risk", "Purpose: introduce the report and ask the committee whether the flags make sense.", [{ id: "x", type: "bullets", items: ["Introducing an early-warning report", "UAAC · A. Presenter · November 2026"] }]),
      b: slide("b", "Four tiers, and every flag shows its reason", "x".repeat(2000), [{ id: "y", type: "cards", cards: [{ label: "Urgent", value: "277", heading: "", text: "students" }] }]),
    },
  } as unknown as Deck;

  it("reads headlines, words and notes, the first page's notes in full", () => {
    const d = deckDigest(deck, "deck.pptx");
    expect(PlanFromDeckRequest.safeParse(d).success).toBe(true);
    expect(d.slides[0].notes).toMatch(/^Purpose: introduce/);
    expect(d.slides[0].text).toMatch(/UAAC/);
    expect(d.slides[1].text).toMatch(/Urgent 277/);
    expect(d.slides[1].notes.length).toBeLessThanOrEqual(600);
    const prompt = planFromDeckPrompt(d);
    expect(prompt).toMatch(/committee/);
    expect(prompt).toMatch(/Don't invent/);
    expect(prompt).toMatch(/A month alone is not a date/);
  });

  it("keeps only a real date and a stated length", () => {
    const p = PlanProposal.parse({ kind: "briefing", purpose: " Ask whether the flags make sense ", audience: "UAAC", event: "", presented_on: "2026-11", minutes: 0, why: "From slide 1's notes." });
    expect(tidyProposal(p)).toMatchObject({ purpose: "Ask whether the flags make sense", presented_on: "", minutes: 0 });
    expect(tidyProposal({ ...p, presented_on: "2026-11-18" }).presented_on).toBe("2026-11-18");
    expect(PlanProposal.safeParse({ ...p, kind: "sermon" }).success).toBe(false);
  });
});
