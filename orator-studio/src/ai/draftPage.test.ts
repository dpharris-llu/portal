// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { buildFromDraft, pageDraftPrompt, type PageDraft, type PageDraftRequest } from "./draftPage";

const facts: PageDraftRequest["facts"] = [
  { text: "Burnout scores were 62 before the pilot, 55 at three months and 50 at six months.", source: "Delgado, 2026", role: "supports" },
  { text: "The pooled risk ratio was 0.80 (95% CI 0.70 to 0.93).", source: "Okafor, 2025", role: "supports" },
  { text: "The effect was smaller on night shifts, at 4 points.", quote: "smaller on night shifts", source: "Delgado, 2026", role: "qualifies" },
  { text: "Nurses said rest gave them their weekends back.", quote: "For the first time in years I had my weekend back", source: "Lee, 2024", role: "supports" },
];
const where = ["Delgado, 2026, p. 4", "Okafor, 2025, p. 2", "Delgado, 2026, p. 6", "Lee, 2024, p. 9"];
const base: PageDraft = { form: "evidence", why: "Three facts make it.", points: [{ text: "Burnout fell from 62 to 50 in six months.", facts: [0] }, { text: "Across studies, risk fell by a fifth.", facts: [1] }] };

describe("Claude's page draft, checked", () => {
  it("asks for the facts only, numbers exactly as printed, never calculated", () => {
    const p = pageDraftPrompt({ assertion: "Weekly rest lowers burnout", audience: "Board", facts });
    expect(p).toMatch(/never calculate, estimate or convert/);
    expect(p).toMatch(/\[2\] \(qualifies\)/);
    expect(p).toMatch(/don't change it/);
  });

  it("keeps points whose numbers are printed in their facts, with sources", () => {
    const b = buildFromDraft(base, facts, where);
    expect(b.form).toBe("evidence");
    expect(b.blocks[0]).toMatchObject({ type: "bullets", items: ["Burnout fell from 62 to 50 in six months. (Delgado, 2026, p. 4)", "Across studies, risk fell by a fifth. (Okafor, 2025, p. 2)"] });
    expect(b.problems).toEqual([]);
  });

  it("drops a point with an invented number, or one resting on a qualifying fact", () => {
    const b = buildFromDraft({ ...base, points: [{ text: "Burnout fell by 30%.", facts: [0] }, { text: "Night shifts gained 4 points.", facts: [2] }, base.points[0]] }, facts, where);
    expect((b.blocks[0] as { items: string[] }).items).toHaveLength(1);
    expect(b.problems.join(" ")).toMatch(/30 not printed/);
    expect(b.problems.join(" ")).toMatch(/cites no supporting fact/);
  });

  it("draws a chart only when every value is printed in its facts (0.8 matches 0.80)", () => {
    const line: PageDraft = { ...base, form: "chart", chart: { kind: "line", labels: ["Before", "3 months", "6 months"], series: [{ name: "Burnout score", values: [62, 55, 50] }], unit: "number", alt: "Burnout fell", facts: [0] } };
    const ok = buildFromDraft(line, facts, where);
    expect(ok.form).toBe("chart");
    expect(ok.blocks[0]).toMatchObject({ type: "chart", chart: "line", series: [{ values: [62, 55, 50] }], source: "Delgado, 2026, p. 4", shadow: true });
    const forest = buildFromDraft({ ...base, form: "chart", chart: { kind: "interval", labels: ["Pooled"], series: [{ name: "Risk ratio", values: [0.8], low: [0.7], high: [0.93] }], unit: "number", reference: 1, alt: "Lower risk", facts: [1] } }, facts, where);
    expect(forest.blocks[0]).toMatchObject({ chart: "interval", reference: 1, series: [{ low: [0.7], high: [0.93] }] });
    const invented = buildFromDraft({ ...line, chart: { ...line.chart!, series: [{ name: "Burnout score", values: [62, 57, 50] }] } }, facts, where);
    expect(invented.form).toBe("evidence");
    expect(invented.problems.join(" ")).toMatch(/57 isn't printed/);
  });

  it("uses a big number and a quote only from supporting facts", () => {
    const big = buildFromDraft({ ...base, form: "big_number", number: { value: "62", label: "burnout score before the pilot", fact: 0 } }, facts, where);
    expect(big.blocks[0]).toMatchObject({ type: "stat", value: "62", source: "Delgado, 2026, p. 4" });
    expect(buildFromDraft({ ...base, form: "big_number", number: { value: "4 points", label: "x", fact: 2 } }, facts, where).form).toBe("evidence");
    expect(buildFromDraft({ ...base, form: "quote", quote: { fact: 3 } }, facts, where).blocks[0]).toMatchObject({ type: "quote", text: "For the first time in years I had my weekend back", attribution: "Lee, 2024, p. 9" });
  });
});
