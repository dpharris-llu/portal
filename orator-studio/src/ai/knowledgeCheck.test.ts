// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { checkProblems, checkPrompt } from "./knowledgeCheck";
import { pollSpec } from "@/components/LivePanel";
import type { PollBlock } from "@/model/types";

const facts = [
  { text: "Burnout scores fell by 12 points after six months of protected rest.", source: "Delgado, 2026" },
  { text: "The effect was smaller on night shifts.", source: "Delgado, 2026" },
];

describe("knowledge checks (F-155, F-156)", () => {
  it("asks for one correct answer from the facts alone, citing them", () => {
    const p = checkPrompt({ title: "Protected rest", audience: "Nurse managers", section: "Why", assertions: ["Weekly rest lowers burnout"], facts });
    expect(p).toMatch(/\[0\] Burnout scores fell by 12 points/);
    expect(p).toMatch(/Exactly one is correct/);
    expect(p).toMatch(/no knowledge beyond the facts/);
  });

  it("flags a draft that cites nothing, points past its choices, or uses numbers the facts don't print", () => {
    const good = { question: "How much did burnout scores fall?", options: ["5 points", "12 points", "20 points"], correct: 1, explanation: "They fell by 12 points after six months.", facts: [0] };
    expect(checkProblems(good, facts)).toEqual([]);
    expect(checkProblems({ ...good, facts: [] }, facts)).toContainEqual(expect.stringMatching(/doesn't cite/));
    expect(checkProblems({ ...good, correct: 5 }, facts)).toContainEqual(expect.stringMatching(/isn't one of the choices/));
    expect(checkProblems({ ...good, explanation: "They fell by 15 points." }, facts)).toContainEqual(expect.stringMatching(/15 isn't printed/));
  });

  it("never sends the answer to phones", () => {
    const block: PollBlock = { id: "b", type: "poll", poll: "choice", question: "How much?", options: ["5", "12", "20"], check: { correct: 1, explanation: "12", cites: [], approved: true } };
    const spec = pollSpec(block);
    expect(spec).toEqual({ blockId: "b", kind: "choice", question: "How much?", options: ["5", "12", "20"] });
    expect(JSON.stringify(spec)).not.toMatch(/correct|explanation/);
  });
});
