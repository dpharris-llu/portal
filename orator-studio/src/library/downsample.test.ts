import { describe, expect, it } from "vitest";
import { keptAsIs, MAX_EDGE, outputType, projectorSize } from "./downsample";

describe("projector quality", () => {
  it("brings the long side to 1920 pixels, keeping the shape", () => {
    expect(MAX_EDGE).toBe(1920);
    expect(projectorSize(6000, 4000)).toEqual({ width: 1920, height: 1280, scaled: true });
    expect(projectorSize(3000, 6000)).toEqual({ width: 960, height: 1920, scaled: true });
    expect(projectorSize(1600, 900)).toEqual({ width: 1600, height: 900, scaled: false });
  });

  it("keeps transparency as PNG; photos become JPEG; SVG and GIF stay as they are", () => {
    expect(outputType("image/png", true)).toBe("image/png");
    expect(outputType("image/png", false)).toBe("image/png"); // screenshots and diagrams stay crisp
    expect(outputType("image/jpeg", false)).toBe("image/jpeg");
    expect(outputType("image/webp", true)).toBe("image/png");
    expect(keptAsIs("image/svg+xml")).toBe(true);
    expect(keptAsIs("image/gif")).toBe(true);
    expect(keptAsIs("image/jpeg")).toBe(false);
  });
});
