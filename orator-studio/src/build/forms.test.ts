import { describe, expect, it } from "vitest";
import { blocksForForm, FIXED_SHAPE, FORMS, formsFor, guessForm, pageInForm, startingForm } from "./forms";
import { chooseLayout } from "@/layout/engine";
import type { Slide } from "@/model/types";

const page = (blocks: Slide["blocks"], form?: string): Slide => ({ id: "s1", claim: "Weekly rest lowers burnout", intent: "inform", blocks, notes: "Keep it short.", flags: {}, itemId: "i1", pageType: "assertion", ...(form ? { form } : {}) });

describe("assertion page forms (F-152)", () => {
  it("has the agreed content forms, named for evidence on assertion pages", () => {
    expect(FORMS.map((f) => f.id)).toEqual(["evidence", "cards", "timeline", "steps", "big_number", "chart", "comparison", "image", "quote", "text", "case"]);
    expect(formsFor("assertion")[0].name).toBe("Headline with evidence");
    expect(formsFor("summary")[0].name).toBe("Key points");
    expect([startingForm("agenda"), startingForm("hook"), startingForm("story"), startingForm("definition"), startingForm("summary"), startingForm("process")]).toEqual(["cards", "big_number", "case", "quote", "evidence", "timeline"]);
    expect(FIXED_SHAPE.has("poll") && FIXED_SHAPE.has("title") && !FIXED_SHAPE.has("agenda")).toBe(true);
  });

  it("turns cards into a timeline with real dates, and the same events into steps", () => {
    const start = page([{ id: "c1", type: "cards", cards: [{ value: "2019", heading: "Pilot", text: "" }, { value: "Mar 2026", heading: "Rollout", text: "" }, { value: "Phase C", heading: "Review", text: "" }] }], "cards");
    const line = pageInForm(start, "timeline").blocks[0];
    expect(line).toMatchObject({ type: "timeline", style: "timeline", events: [{ date: { year: 2019 }, heading: "Pilot" }, { date: { year: 2026, month: 3 }, heading: "Rollout" }, { when: "Phase C", heading: "Review" }] });
    expect(pageInForm({ ...start, blocks: [line] }, "steps").blocks[0]).toMatchObject({ type: "timeline", style: "steps", id: line.id });
  });

  it("carries what's written into the new form: points to cards and back, a card's number to a big number", () => {
    const start = page([{ id: "b1", type: "bullets", items: ["Rest: one protected day a week", "Sleep"] }], "evidence");
    const asCards = pageInForm(start, "cards");
    expect(asCards.blocks[0]).toMatchObject({ type: "cards", cards: [{ heading: "Rest", text: "one protected day a week" }, { heading: "Sleep", text: "" }] });
    // Switching back restores the original points, set aside unchanged.
    expect(pageInForm(asCards, "evidence").blocks[0]).toMatchObject({ id: "b1", items: ["Rest: one protected day a week", "Sleep"] });
    const numbered = page([{ id: "c1", type: "cards", cards: [{ value: "38%", heading: "Burnout", text: "after six months" }] }], "cards");
    expect(pageInForm(numbered, "big_number").blocks[0]).toMatchObject({ type: "stat", value: "38%", label: "Burnout: after six months" });
  });

  it("drafts empty blocks: no made-up numbers", () => {
    const [stat] = blocksForForm("big_number");
    expect(stat).toMatchObject({ type: "stat", value: "", label: "" });
    const [chart] = blocksForForm("chart");
    expect(chart).toMatchObject({ type: "chart", series: [{ values: [0, 0] }], shadow: true, rounded: true });
    expect(blocksForForm("case").map((b) => b.type)).toEqual(["text"]);
  });

  it("switches form under the same headline, keeping blocks that fit", () => {
    const chartPage = pageInForm(page([]), "chart");
    const filled: Slide = { ...chartPage, blocks: chartPage.blocks.map((b) => (b.type === "chart" ? { ...b, labels: ["Before", "After"], series: [{ name: "Score", values: [62, 48] }], alt: "Fell" } : b)) };
    const asNumber = pageInForm(filled, "big_number");
    expect(asNumber).toMatchObject({ claim: "Weekly rest lowers burnout", notes: "Keep it short.", itemId: "i1", form: "big_number" });
    expect(asNumber.id).not.toBe(filled.id);
    // Back to chart: the filled-in chart is a new block, but switching from a page that holds it keeps it.
    const both: Slide = { ...asNumber, blocks: [...asNumber.blocks, ...filled.blocks] };
    expect(pageInForm(both, "chart").blocks[0]).toMatchObject({ labels: ["Before", "After"] });
  });

  it("knows an older page's form from its blocks", () => {
    expect(guessForm(page([{ id: "b", type: "stat", value: "12", label: "points" }]))).toBe("big_number");
    expect(guessForm(page([{ id: "b", type: "quote", text: "x" }]))).toBe("quote");
    expect(guessForm(page([], "comparison"))).toBe("comparison");
    expect(guessForm(page([]))).toBe("evidence");
  });

  it("lays a big number out on its own, as the page's visual", () => {
    expect(chooseLayout(blocksForForm("big_number"))).toBe("visual");
  });
});

describe("switching back", () => {
  it("finds what was set aside, as it was", () => {
    const n = pageInForm(page([]), "big_number");
    const filled: Slide = { ...n, blocks: [{ ...n.blocks[0], type: "stat", value: "12 points", label: "drop" } as Slide["blocks"][number]] };
    const away = pageInForm(pageInForm(filled, "chart"), "quote");
    expect(away.blocks.map((b) => b.type)).toEqual(["quote"]);
    expect(away.parked?.map((b) => b.type)).toEqual(["stat"]); // the empty chart isn't kept
    expect(pageInForm(away, "big_number").blocks[0]).toMatchObject({ value: "12 points" });
  });
});
