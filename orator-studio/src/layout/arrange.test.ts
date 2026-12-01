import { describe, expect, it } from "vitest";
import { clamp, freeze, resize, snapMove, MIN_W } from "./arrange";
import { layoutSlide, titleFontFor } from "./engine";
import { getTheme } from "@/theme/llu";
import type { Slide } from "@/model/types";

const theme = getTheme("llu");
const slide: Slide = {
  id: "s1", claim: "Rest lowers burnout", intent: "inform", notes: "", flags: {},
  blocks: [{ id: "t", type: "text", text: "Three studies agree." }, { id: "c", type: "chart", chart: "bar", labels: ["A", "B"], series: [{ name: "S", values: [1, 2] }], alt: "" }],
};

describe("arranging a page by hand", () => {
  it("freezes the page exactly as the automatic layout drew it", () => {
    const a = freeze(slide, theme);
    const auto = layoutSlide(slide, theme);
    const l = layoutSlide({ ...slide, arranged: a }, theme);
    expect(l.title.rect).toEqual(auto.title.rect);
    expect(l.boxes.map((b) => b.rect)).toEqual(auto.boxes.map((b) => b.rect));
  });

  it("uses the author's boxes, fits words to them, and places a block added since where the layout would", () => {
    const a = freeze(slide, theme);
    a.boxes.c = { x: 0.6, y: 0.6, w: 0.3, h: 0.3 };
    const withNew: Slide = { ...slide, blocks: [...slide.blocks, { id: "n", type: "text", text: "New" }], arranged: a };
    const l = layoutSlide(withNew, theme);
    expect(l.boxes.find((b) => b.blockId === "c")!.rect).toEqual({ x: 0.6, y: 0.6, w: 0.3, h: 0.3 });
    expect(l.boxes.find((b) => b.blockId === "n")!.rect).toEqual(layoutSlide({ ...withNew, arranged: undefined }, theme).boxes[2].rect);
    // A box too small for its words is flagged, as an overfull page is.
    a.boxes.t = { x: 0, y: 0, w: 0.04, h: 0.04 };
    expect(layoutSlide({ ...slide, blocks: [{ id: "t", type: "text", text: "A long paragraph ".repeat(30) }], arranged: a }, theme).warnings.length).toBe(1);
  });

  it("shrinks the headline to fit a narrow box, never above its usual size", () => {
    expect(titleFontFor("Short", { x: 0, y: 0, w: 0.9, h: 0.2 }, 64)).toBe(64);
    expect(titleFontFor("A much longer headline that has to wrap a few times", { x: 0, y: 0, w: 0.2, h: 0.15 }, 64)).toBeLessThan(64);
  });

  it("keeps boxes on the page and usable", () => {
    expect(clamp({ x: -0.2, y: 0.95, w: 0.01, h: 0.3 })).toEqual({ x: 0, y: 0.7, w: MIN_W, h: 0.3 });
  });

  it("snaps a moved box's edge or centre to the page and to other boxes, and shows the line", () => {
    const other = { x: 0.5, y: 0.2, w: 0.3, h: 0.3 };
    const m = snapMove({ x: 0.504, y: 0.6, w: 0.2, h: 0.2 }, [other], 0.05);
    expect(m.rect.x).toBe(0.5);
    expect(m.guides.x).toEqual([0.5]);
    // Its centre lands on the page's centre.
    expect(snapMove({ x: 0.396, y: 0.31, w: 0.2, h: 0.2 }, [], 0.05).rect.x).toBe(0.4);
    // Alt: no snapping.
    expect(snapMove({ x: 0.504, y: 0.6, w: 0.2, h: 0.2 }, [other], 0.05, true).rect.x).toBe(0.504);
  });

  it("resizes from a handle, moving only that handle's edges", () => {
    const start = { x: 0.2, y: 0.2, w: 0.3, h: 0.3 };
    const se = resize(start, "se", 0.1, 0.05, [], 0.05, true).rect;
    expect(se).toEqual({ x: 0.2, y: 0.2, w: 0.4, h: 0.35 });
    const nw = resize(start, "nw", 0.05, 0.05, [], 0.05, true).rect;
    expect(nw).toEqual({ x: 0.25, y: 0.25, w: 0.25, h: 0.25 });
    // Never smaller than the smallest box.
    expect(resize(start, "e", -0.5, 0, [], 0.05, true).rect.w).toBe(MIN_W);
  });
});
