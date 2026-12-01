import { describe, expect, it } from "vitest";
import PptxGenJS from "pptxgenjs";
import { unzipSync, strFromU8 } from "fflate";
import { sampleDeck } from "@/model/sample";
import { getTheme } from "@/theme/llu";
import { assetsOf, buildPptx, contain, fileNameFor, fontFor, pt } from "./pptx";
import type { Deck } from "@/model/types";

async function write(deck: Deck, themeId = "llu") {
  const p = new PptxGenJS();
  const report = buildPptx(p, { deck, theme: getTheme(themeId), images: {} });
  const buf = (await p.write({ outputType: "nodebuffer" })) as Buffer;
  const files = unzipSync(new Uint8Array(buf));
  // A small stand-in for a zip reader: file names, and a file's text.
  const zip = { files: Object.fromEntries(Object.keys(files).map((f) => [f, true])), file: (f: string) => ({ async: async (_: "string") => strFromU8(files[f]) }) };
  return { report, zip };
}

describe("save as PowerPoint", () => {
  it("writes a page for every page of the talk, with its words editable and its notes", async () => {
    const deck = sampleDeck();
    const { report, zip } = await write(deck);
    const slides = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f));
    expect(slides.length).toBe(deck.narrative.length + deck.backup.length);
    expect(report.pages).toBe(slides.length);
    const first = deck.slides[deck.narrative[0]];
    const xml = await zip.file("ppt/slides/slide1.xml")!.async("string");
    expect(xml).toContain(first.claim.split(" ")[0]);
    const withNotes = deck.narrative.findIndex((id) => deck.slides[id].notes.trim());
    if (withNotes >= 0) {
      const notes = Object.keys(zip.files).filter((f) => /notesSlide\d+\.xml$/.test(f));
      expect(notes.length).toBeGreaterThan(0);
    }
  });

  it("charts are native PowerPoint charts, and polls and knowledge checks are explained", async () => {
    const deck = sampleDeck();
    const id = deck.narrative[1];
    deck.slides[id] = { ...deck.slides[id], claim: "Results", blocks: [
      { id: "c1", type: "chart", chart: "bar", labels: ["A", "B"], series: [{ name: "S", values: [10, 20] }], alt: "Two bars", unit: "percent", source: "Test" },
    ] };
    const id2 = deck.narrative[2];
    deck.slides[id2] = { ...deck.slides[id2], claim: "Which is right?", notes: "Ask.", blocks: [
      { id: "p1", type: "poll", poll: "choice", question: "Which is right?", options: ["One", "Two"], check: { correct: 1, explanation: "Because.", cites: [], approved: true } },
    ] };
    const { report, zip } = await write(deck);
    expect(Object.keys(zip.files).some((f) => /ppt\/charts\/chart\d+\.xml$/.test(f))).toBe(true);
    const notes = await Promise.all(Object.keys(zip.files).filter((f) => /notesSlide\d+\.xml$/.test(f)).map((f) => zip.file(f)!.async("string")));
    expect(notes.some((n) => n.includes("Answer: B. Two") && n.includes("Ask."))).toBe(true);
    expect(report.notes.join(" ")).toMatch(/Polls show their question/);
  });

  it("an event's cover and its pattern are drawn on the title page", async () => {
    const deck = sampleDeck();
    deck.slides[deck.narrative[0]] = { ...deck.slides[deck.narrative[0]], pageType: "title", claim: "My talk" };
    const { zip } = await write(deck, "ghla");
    const xml = await zip.file("ppt/slides/slide1.xml")!.async("string");
    expect(xml).toContain("GHLA");
    expect(xml).toContain("My talk");
  });

  it("helpers", () => {
    expect(pt(60)).toBe(36);
    expect(fontFor("'Source Serif 4 Variable', Georgia, serif")).toBe("Georgia");
    expect(fontFor("system-ui, -apple-system, 'Segoe UI', sans-serif")).toBe("Arial");
    expect(contain({ width: 200, height: 100 }, { x: 0, y: 0, w: 4, h: 4 })).toEqual({ x: 0, y: 1, w: 4, h: 2 });
    expect(fileNameFor("A/B: talk?")).toBe("A B talk.pptx");
    const d = sampleDeck();
    expect(assetsOf(d)).toHaveProperty("images");
  });
});

describe("Save as PowerPoint: tables and bars across (a tester's deck)", () => {
  it("gives table columns widths by their text", async () => {
    const { columnWidths } = await import("./pptx");
    const w = columnWidths({ header: ["Reason on the last withdrawal form", "Students", "Share"], rows: [["Left without a word: no withdrawal form", "436", "46%"]] }, 6);
    expect(w.reduce((a, x) => a + x, 0)).toBeCloseTo(6, 1);
    expect(w[0]).toBeGreaterThan(w[1] * 3);
    expect(Math.min(...w)).toBeGreaterThan(0.5);
  });
});

describe("table columns never break a word", () => {
  it("keeps a column at least as wide as its longest word, taking room from the widest", async () => {
    const { columnWidths } = await import("./pptx");
    const w = columnWidths({ header: ["Stage", "Your time", "Your attention", "Your perspective"], rows: [["Communicate", "Write first; reread every edit", "Check every reference and every changed claim", "The claims and voice are yours; AI is never an author"]] }, 5);
    expect(w[0]).toBeGreaterThanOrEqual(11 * 0.11 + 0.15 - 0.01);
    expect(w.reduce((a, x) => a + x, 0)).toBeCloseTo(5, 1);
  });
});
