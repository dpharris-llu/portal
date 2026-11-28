// Knowledge-check answers reach phones only after the presenter reveals them (F-156).
import { describe, expect, it } from "vitest";
import { join, mergeRoom, newSession, openPoll, participantView, respond, roomView, type Reveal } from "./model";
import { HostAction } from "./api";
import { memoryStore } from "./store-memory";

const reveal: Reveal = { blockId: "b1", question: "How much did burnout fall?", options: ["3 points", "12 points", "None"], correct: 1, explanation: "It fell by 12 points." };

describe("revealing a knowledge check", () => {
  it("sends nothing about the answer until it's revealed, then sends it to every phone", () => {
    const s = newSession("s1", "ABC234", "key", 0);
    join(s, "device-0001", 0);
    openPoll(s, { blockId: "b1", kind: "choice", question: reveal.question, options: reveal.options });
    respond(s, "device-0001", "b1", { kind: "choice", option: 0 }, 10_000);
    expect(roomView(s).reveal).toBeNull();
    expect(JSON.stringify(participantView(s, "device-0001"))).not.toMatch(/explanation|correct/);
    s.reveal = reveal;
    expect(roomView(s).reveal).toEqual(reveal);
    expect(participantView(s, "device-0001").reveal).toEqual(reveal);
  });

  it("carries the reveal through the online relay's merge", () => {
    const s = newSession("s1", "ABC234", "key", 0);
    join(s, "device-0001", 0);
    const before = participantView(s, "device-0001");
    s.reveal = reveal;
    expect(mergeRoom(before, roomView(s), new Set())?.reveal).toEqual(reveal);
    s.reveal = null;
    expect(mergeRoom(before, roomView(s), new Set())?.reveal).toBeNull();
  });

  it("accepts a reveal from the presenter and stores it (local mode)", async () => {
    expect(HostAction.safeParse({ type: "reveal", reveal }).success).toBe(true);
    expect(HostAction.safeParse({ type: "reveal", reveal: null }).success).toBe(true);
    expect(HostAction.safeParse({ type: "reveal", reveal: { ...reveal, correct: 40 } }).success).toBe(false);
    const created = await memoryStore.create(null);
    if (!created.ok) throw new Error(created.error);
    const { id, hostKey, code } = created.value as { id: string; hostKey: string; code: string };
    expect((await memoryStore.host(id, hostKey, { type: "reveal", reveal })).ok).toBe(true);
    const v = await memoryStore.participantView(code, "device-0002");
    expect(v.ok && v.value.reveal).toEqual(reveal);
  });
});

describe("materials on phones (F-163)", () => {
  const materials = [{ title: "Sign up for the pilot", kind: "link" as const, url: "https://example.org/signup" }];
  it("reaches every phone, survives the online relay's merge, and takes only web addresses", async () => {
    const s = newSession("s1", "ABC234", "key", 0);
    join(s, "device-0001", 0);
    const before = participantView(s, "device-0001");
    expect(before.materials).toEqual([]);
    s.materials = materials;
    expect(participantView(s, "device-0001").materials).toEqual(materials);
    expect(mergeRoom(before, roomView(s), new Set())?.materials).toEqual(materials);
    expect(HostAction.safeParse({ type: "materials", materials }).success).toBe(true);
    expect(HostAction.safeParse({ type: "materials", materials: [{ ...materials[0], url: "javascript:alert(1)" }] }).success).toBe(false);
  });
});
