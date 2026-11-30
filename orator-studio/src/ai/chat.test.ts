import { describe, expect, it } from "vitest";
import { splitFollowUps } from "./chat";

describe("follow-up questions after an answer", () => {
  it("splits them off the answer", () => {
    const r = splitFollowUps("Sleep matters for memory.\n\nFOLLOW-UPS:\n1. How much sleep do students need?\n2. **Does napping help?**\n3. What about caffeine?");
    expect(r.answer).toBe("Sleep matters for memory.");
    expect(r.followUps).toEqual(["How much sleep do students need?", "Does napping help?", "What about caffeine?"]);
  });
  it("hides a marker still arriving while the answer streams", () => {
    expect(splitFollowUps("Sleep matters.\nFOLL").answer).toBe("Sleep matters.");
    expect(splitFollowUps("Sleep matters.\nFOLLOW-UPS:\n1. How").answer).toBe("Sleep matters.");
  });
  it("leaves an answer without follow-ups as it is", () => {
    expect(splitFollowUps("Just an answer.")).toEqual({ answer: "Just an answer.", followUps: [] });
  });
});
