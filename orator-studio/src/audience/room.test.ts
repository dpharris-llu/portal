import { describe, expect, it } from "vitest";
import type { Slide } from "@/model/types";
import { roomNav, roomSlide, servedPages, withShown, type RoomCopy } from "./room";

const slide = (id: string, extra: Partial<Slide> = {}) => ({ id, claim: id, intent: "inform", blocks: [], notes: "secret notes", flags: {}, ...extra }) as unknown as Slide;

describe("the room copy", () => {
  it("drops speaker notes, import notes, parked blocks and unrevealed answers", () => {
    const s = roomSlide(
      slide("p1", {
        importNotes: ["x"],
        parked: [{ id: "b9", type: "text", text: "set aside" } as never],
        blocks: [{ id: "k1", type: "poll", poll: "choice", question: "Which?", options: ["A", "B"], check: { correct: 1, explanation: "B because", cites: [], approved: true } } as never],
      }),
    );
    expect(s.notes).toBe("");
    expect(s.importNotes).toBeUndefined();
    expect(s.parked).toBeUndefined();
    expect(JSON.stringify(s)).not.toMatch(/correct|B because/);
    expect((s.blocks[0] as { question: string }).question).toBe("Which?");
  });

  const copy: RoomCopy = { title: "Talk", themeId: "llu", order: ["p1", "p2", "p3", "b1"], pages: Object.fromEntries(["p1", "p2", "p3", "b1"].map((id) => [id, { slide: slide(id), frame: { dark: false } }])) };

  it("serves only the pages shown, never those ahead or unshown backup pages", () => {
    const r = servedPages(copy, ["p1", "p2"]);
    expect(Object.keys(r.pages)).toEqual(["p1", "p2"]);
    expect(r.shown).toEqual(["p1", "p2"]);
    expect(servedPages(copy, ["p1", "b1"]).shown).toEqual(["p1", "b1"]); // a backup page, once shown
    expect(servedPages(copy, ["p1", "nope", "p1"]).shown).toEqual(["p1"]);
  });

  it("keeps pages in the order first shown", () => {
    expect(withShown(withShown(withShown(["p1"], "p3"), "p2"), "p3")).toEqual(["p1", "p3", "p2"]);
  });

  it("goes back through shown pages and forward only as far as the presenter", () => {
    const shown = ["p1", "p2", "p3"];
    expect(roomNav(shown, "p3", "p3")).toEqual({ back: "p2", forward: null, atLive: true });
    expect(roomNav(shown, "p1", "p3")).toEqual({ back: null, forward: "p2", atLive: false });
    // The presenter went back to p2: someone on p3 can't go further forward.
    expect(roomNav(shown, "p3", "p2")).toEqual({ back: "p2", forward: null, atLive: false });
  });
});

import { savedPages } from "./room";
describe("what the room may save", () => {
  const base = { title: "Talk", themeId: "llu", order: ["p1", "p2", "p3", "b1", "b2"], backup: ["b1", "b2"], pages: Object.fromEntries(["p1", "p2", "p3", "b1", "b2"].map((id) => [id, { slide: { id, claim: id, blocks: [], notes: "" } as never, frame: { dark: false } }])) };
  it("is the whole presentation, in order, with backup pages only if shown", () => {
    expect(savedPages(base, ["p1"]).map((p) => p.id)).toEqual(["p1", "p2", "p3"]);
    expect(savedPages(base, ["p1", "b2"]).map((p) => p.id)).toEqual(["p1", "p2", "p3", "b2"]);
  });
});
