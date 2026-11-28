import { describe, expect, it } from "vitest";
import { describeBudget, minutesWord, pageBudget, paceOf, PRESENTATION_TYPES, typeOf } from "./presentationTypes";
import { detailsOf, draftOf } from "./PresentationForm";
import { localBackend } from "@/knowledge/backend";
import { repo } from "@/knowledge/repo";

describe("presentation types (F-148)", () => {
  it("has the four agreed types, each with a shape and a pace", () => {
    expect(PRESENTATION_TYPES.map((t) => t.id)).toEqual(["lecture", "conference", "briefing", "workshop"]);
    for (const t of PRESENTATION_TYPES) expect(t.shape.length).toBeGreaterThan(2);
    expect(typeOf("nonsense").id).toBe("lecture");
  });

  it("uses the author's pace, or the type's", () => {
    expect(paceOf({ kind: "briefing" })).toBe(2);
    expect(paceOf({ kind: "briefing", pace: 3 })).toBe(3);
    expect(paceOf({ kind: "workshop", pace: "1.25" })).toBe(1.25);
    expect(paceOf({ kind: "lecture", pace: 0 })).toBe(1);
  });

  it("works out the budget in pages", () => {
    expect(pageBudget({ kind: "briefing", minutes: 20 })).toBe(10);
    expect(pageBudget({ kind: "lecture", minutes: 50 })).toBe(50);
    expect(pageBudget({ kind: "workshop", minutes: 90 })).toBe(60);
    expect(pageBudget({ kind: "lecture" })).toBeNull();
    expect(describeBudget({ kind: "briefing", minutes: 20 })).toBe("20 minutes at about 2 minutes a page: about 10 pages.");
    expect(describeBudget({ kind: "lecture" })).toMatch(/Add the minutes/);
    expect([minutesWord(1), minutesWord(1.5), minutesWord(0.5), minutesWord(2)]).toEqual(["1 minute", "1½ minutes", "½ minute", "2 minutes"]);
  });

  it("turns the form into details, within limits", () => {
    const d = detailsOf({ ...draftOf(), title: "  ", kind: "briefing", minutes: "900", pace: "", presented_on: "2026-12-03", event: " Board retreat " });
    expect(d).toMatchObject({ title: "Untitled presentation", kind: "briefing", minutes: 480, pace: null, presented_on: "2026-12-03", event: "Board retreat" });
    expect(draftOf({ kind: "workshop", minutes: 90, pace: 1.5 })).toMatchObject({ kind: "workshop", minutes: "90", pace: "1.5" });
  });

  it("saves the details on a presentation", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const p = await k.createPresentation({ title: "Rest", kind: "conference", event: "Grand Rounds", presented_on: "2026-12-03", minutes: 15 });
    expect(p).toMatchObject({ kind: "conference", event: "Grand Rounds", pace: null });
    expect(await k.updatePresentation(p.id, { kind: "briefing", pace: 2.5 })).toMatchObject({ kind: "briefing", pace: 2.5 });
  });
});
