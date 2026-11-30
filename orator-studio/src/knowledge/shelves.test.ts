// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { localBackend } from "./backend";
import { repo } from "./repo";

describe("Archive and Trash (0026): nothing is erased", () => {
  it("moves a presentation between shelves, stops its sharing, and brings it back whole", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const a = await k.createPresentation({ title: "Rest and burnout" });
    const b = await k.createPresentation({ title: "Old duplicate" });
    const item = await k.addLibraryItem({ kind: "file", title: "Handout" });
    await k.attachMaterial(a.id, item.id, true);
    await k.setMaterialShared(a.id, item.id, true);
    await k.addSection(a.id, "Why rest", true);

    await k.archivePresentation(a.id);
    await k.deletePresentation(b.id);
    expect(await k.listPresentations()).toEqual([]);
    expect((await k.listPresentations("archived")).map((p) => p.title)).toEqual(["Rest and burnout"]);
    expect((await k.listPresentations("deleted")).map((p) => p.title)).toEqual(["Old duplicate"]);
    // Archiving stopped the sharing; the outline is untouched.
    expect((await k.materialsOf(a.id))[0].material).toMatchObject({ shared: false, share_token: null });
    expect(await k.db.select("outline_sections", { presentation_id: a.id })).toHaveLength(1);

    await k.restorePresentation(b.id);
    await k.archivePresentation(a.id, false);
    expect((await k.listPresentations()).map((p) => p.title).sort()).toEqual(["Old duplicate", "Rest and burnout"]);
  });

  it("chats: archived and deleted are out of the recent list, and come back", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const [c] = await k.db.insert("chats", [{ title: "What is automation bias?", messages: [], presentation_id: null }]);
    await k.deleteChat(c.id);
    expect(await k.listChats()).toEqual([]);
    expect(await k.listChats("deleted")).toHaveLength(1);
    await k.restoreChat(c.id);
    await k.archiveChat(c.id);
    expect(await k.listChats("archived")).toHaveLength(1);
  });
});
