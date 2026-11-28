import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { readingKey, readingMethod } from "./sharedReadings";

describe("shared reading keys", () => {
  it("depend on the exact text and the reading method", () => {
    expect(readingKey("An abstract.")).toBe(readingKey("An abstract."));
    expect(readingKey("An abstract.")).not.toBe(readingKey("An abstract, revised."));
    expect(readingMethod()).toMatch(/^claude-[a-z0-9-]+\/\d{4}-\d{2}-\d{2}$/);
  });
});
