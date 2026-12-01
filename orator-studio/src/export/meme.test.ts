import { describe, expect, it } from "vitest";
import PptxGenJS from "pptxgenjs";
import { unzipSync, strFromU8 } from "fflate";
import { sampleDeck } from "@/model/sample";
import { getTheme } from "@/theme/llu";
import { assetsOf, buildPptx } from "./pptx";
import { cleanSpec } from "@/audience/model";
import { PollSpecSchema } from "@/audience/api";
import { pollSpec } from "@/components/LivePanel";
import { memeSize, hasMeme } from "@/components/Meme";
import { deckChecks } from "@/checks/checks";
import type { Deck, PollBlock } from "@/model/types";

// A 1×1 PNG.
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function withPage(blocks: Deck["slides"][string]["blocks"]): Deck {
  const deck = sampleDeck();
  const id = deck.narrative[1];
  deck.slides[id] = { ...deck.slides[id], blocks };
  return deck;
}

async function slidesXml(deck: Deck): Promise<string> {
  const p = new PptxGenJS();
  buildPptx(p, { deck, theme: getTheme("llu"), images: { "https://example.org/cat.png": { data: PNG, width: 400, height: 300 } } });
  const files = unzipSync(new Uint8Array((await p.write({ outputType: "nodebuffer" })) as Buffer));
  return Object.keys(files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).map((f) => strFromU8(files[f])).join("\n");
}

const contest: PollBlock = {
  id: "b-contest", type: "poll", poll: "text", question: "Caption this", options: [],
  image: { src: "https://example.org/cat.png", alt: "A cat at a keyboard", attribution: "Photo: the presenter", meme: { top: "When the p-value is 0.051" } },
};

describe("meme maker", () => {
  it("sizes long captions smaller and knows an empty caption", () => {
    expect(memeSize("Short")).toBeGreaterThan(memeSize("A much longer caption that keeps going and going on"));
    expect(hasMeme({ top: " ", bottom: "" })).toBe(false);
    expect(hasMeme({ bottom: "Yes" })).toBe(true);
  });

  it("puts the author's caption on the picture in PowerPoint, as outlined capitals", async () => {
    const xml = await slidesXml(withPage([{ id: "b1", type: "image", src: "https://example.org/cat.png", alt: "A cat", meme: { top: "Reviewer 2", bottom: "One more analysis" } }]));
    expect(xml).toContain("REVIEWER 2");
    expect(xml).toContain("ONE MORE ANALYSIS");
    expect(xml).toMatch(/Impact/);
  });
});

describe("caption contest", () => {
  it("tells the phones it's a caption, and keeps that through the server's checks", () => {
    const spec = pollSpec(contest);
    expect(spec.caption).toBe(true);
    expect(PollSpecSchema.parse(spec).caption).toBe(true);
    expect(cleanSpec(spec).caption).toBe(true);
    // Only short-text polls with a picture are caption contests.
    expect(cleanSpec({ ...spec, kind: "wordcloud" }).caption).toBeUndefined();
    expect(pollSpec({ ...contest, image: undefined }).caption).toBeUndefined();
  });

  it("is saved to PowerPoint with its picture, the author's line and a prompt", async () => {
    const deck = withPage([contest]);
    expect(assetsOf(deck).images).toContain("https://example.org/cat.png");
    const xml = await slidesXml(deck);
    expect(xml).toContain("WHEN THE P-VALUE IS 0.051");
    expect(xml).toContain("Caption contest: write yours on your phone");
    expect(xml).toContain("A cat at a keyboard");
  });

  it("asks for the picture's alt text", () => {
    const deck = withPage([{ ...contest, image: { ...contest.image!, alt: "" } }]);
    expect(deckChecks(deck, getTheme("llu")).some((i) => /caption contest's picture has no alt/.test(i.message))).toBe(true);
  });
});
