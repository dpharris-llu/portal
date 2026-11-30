import { describe, expect, it } from "vitest";
import { mergeRoom, participantView, roomView, type ParticipantView, type Session } from "./model";
import { sessionFromSnapshot } from "./snapshot";

const reveal = { blockId: "k1", question: "Which?", options: ["A", "B"], correct: 1, explanation: "Because." };
const materials = [{ title: "Handout", kind: "file" as const, url: "https://example.org/m/abc" }];
const page = { headline: "Rest lowers burnout", number: 3, total: 12 };

// What live_snapshot returns once 0019 is in: the room's parts stored with the session.
const snap = {
  session: { id: "s1", code: "ABC123", locked: false, ended: false, qa_open: true, active_poll: null, created_at: "2026-11-30T10:00:00Z", page, reveal, materials },
  polls: [],
  responses: [],
  questions: [],
  devices: ["phone-0001"],
};

describe("the room view is kept on the server", () => {
  it("a phone that loads (or reloads, or joins late) gets the page, the reveal and the materials", () => {
    const v = participantView(sessionFromSnapshot(snap), "phone-0001");
    expect(v.page).toEqual(page);
    expect(v.reveal).toEqual(reveal);
    expect(v.materials).toEqual(materials);
  });
  it("an older snapshot without them reads as nothing on show", () => {
    const old = { ...snap, session: { ...snap.session, page: undefined, reveal: undefined, materials: undefined } };
    const v = participantView(sessionFromSnapshot(old), "phone-0001");
    expect([v.page, v.reveal, v.materials]).toEqual([null, null, []]);
  });
  it("the relayed room view carries them, and a phone merges a withdrawal", () => {
    const s = sessionFromSnapshot(snap) as Session;
    const prev = participantView(s, "phone-0001") as ParticipantView;
    const room = roomView({ ...s, materials: [], page: { ...page, number: 4, headline: "Next" } });
    const merged = mergeRoom(prev, room, new Set())!;
    expect(merged.materials).toEqual([]);
    expect(merged.page).toEqual({ headline: "Next", number: 4, total: 12 });
    expect(merged.reveal).toEqual(reveal);
  });
});
