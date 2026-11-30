import { describe, expect, it } from "vitest";
import { cleanUrl, looksLikeVideo, videoInfo } from "./files";
import { localBackend } from "@/knowledge/backend";
import { repo } from "@/knowledge/repo";

describe("the Library (F-160)", () => {
  it("recognizes video links and YouTube's own still", () => {
    expect(videoInfo("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10")).toEqual({ provider: "youtube", id: "dQw4w9WgXcQ", still: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg" });
    expect(videoInfo("https://youtu.be/dQw4w9WgXcQ").id).toBe("dQw4w9WgXcQ");
    expect(videoInfo("https://vimeo.com/76979871")).toEqual({ provider: "vimeo", id: "76979871", still: null });
    expect(looksLikeVideo("https://llu.edu/news")).toBe(false);
    expect(videoInfo("https://llu.hosted.panopto.com/Panopto/Pages/Viewer.aspx?id=0a1b2c3d-4e5f-6789-abcd-ef0123456789")).toEqual({ provider: "panopto", id: "0a1b2c3d-4e5f-6789-abcd-ef0123456789", still: null });
  });

  it("accepts web addresses only", () => {
    expect(cleanUrl("llu.edu/news")).toBe("https://llu.edu/news");
    expect(cleanUrl("http://example.org/a?b=1")).toBe("http://example.org/a?b=1");
    expect(cleanUrl("javascript:alert(1)")).toBeNull();
    expect(cleanUrl("   ")).toBeNull();
  });

  it("keeps items with their details", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const img = await k.addLibraryItem({ kind: "image", title: "Campus at dawn", storage_path: "local:lib-1", mime: "image/jpeg", width: 1600, height: 900 });
    await k.addLibraryItem({ kind: "video", title: "A made-up talk", url: "https://youtu.be/dQw4w9WgXcQ" });
    expect(img).toMatchObject({ scope: "personal", role: "illustration", alt: "", tags: [] });
    await k.updateLibraryItem(img.id, { alt: "The campus at dawn", credit: "My own", tags: ["campus"] });
    expect((await k.listLibrary()).map((i) => i.title)).toEqual(["Campus at dawn", "A made-up talk"]);
    expect((await k.listLibrary())[0]).toMatchObject({ alt: "The campus at dawn", credit: "My own", tags: ["campus"] });
    // Never erased (0026): Trash, then back.
    await k.deleteLibraryItem(img.id);
    expect(await k.listLibrary()).toHaveLength(1);
    expect((await k.listLibrary("deleted")).map((i) => i.title)).toEqual(["Campus at dawn"]);
    await k.restoreLibraryItem(img.id);
    expect(await k.listLibrary()).toHaveLength(2);
    await k.archiveLibraryItem(img.id);
    expect((await k.listLibrary("archived")).map((i) => i.title)).toEqual(["Campus at dawn"]);
    expect(await k.listLibrary()).toHaveLength(1);
  });
});

describe("links and videos on pages (F-162)", async () => {
  const { embedUrl, shortAddress } = await import("./files");
  const { chooseLayout } = await import("@/layout/engine");
  it("plays YouTube, Vimeo and Panopto in the page; other links open in their own tab", () => {
    expect(embedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0");
    expect(embedUrl("https://vimeo.com/76979871")).toBe("https://player.vimeo.com/video/76979871?autoplay=1");
    expect(embedUrl("https://llu.hosted.panopto.com/Panopto/Pages/Viewer.aspx?id=0a1b2c3d-4e5f-6789-abcd-ef0123456789")).toBe("https://llu.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=0a1b2c3d-4e5f-6789-abcd-ef0123456789&autoplay=true");
    expect(embedUrl("https://example.org/clip.mp4")).toBeNull();
  });
  it("writes addresses short enough to read across a room", () => {
    expect(shortAddress("https://www.llu.edu/news/rest/")).toBe("llu.edu/news/rest");
    expect(shortAddress("https://example.org/" + "a".repeat(80)).length).toBeLessThanOrEqual(46);
  });
  it("lays a link or video out as the page's visual", () => {
    expect(chooseLayout([{ id: "v", type: "video", url: "x", title: "y" }])).toBe("visual");
    expect(chooseLayout([{ id: "t", type: "text", text: "Scan to sign up" }, { id: "l", type: "link", url: "x", title: "y" }])).toBe("split");
  });
});

describe("lasting links to shared files", async () => {
  const { newShareToken } = await import("@/knowledge/repo");
  it("issues a new unguessable token on sharing and clears it on unsharing", async () => {
    const t = newShareToken();
    expect(t).toMatch(/^[A-Za-z0-9_-]{24}$/);
    expect(newShareToken()).not.toBe(t);
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const p = await k.createPresentation({ title: "Rest" });
    const item = await k.addLibraryItem({ kind: "file", title: "Handout", storage_path: "u1/handout.pdf" });
    await k.attachMaterial(p.id, item.id);
    const on = await k.setMaterialShared(p.id, item.id, true);
    expect(on.share_token).toMatch(/^[A-Za-z0-9_-]{24}$/);
    expect((await k.setMaterialShared(p.id, item.id, false)).share_token).toBeNull();
    const again = await k.setMaterialShared(p.id, item.id, true);
    expect(again.share_token).not.toBe(on.share_token); // the old link stays withdrawn
  });
});
