import { describe, expect, it } from "vitest";
import { arrange, repeatedAcross, type Item } from "./arrange";

const t = (text: string, x: number, y: number, size: number, extra: Partial<Extract<Item, { kind: "text" }>> = {}): Item => ({ kind: "text", box: { x, y, w: 0.3, h: 0.05 }, paras: text.split("\n").map((s) => ({ text: s, level: 0, bullet: false })), size, bold: false, caps: false, ph: null, filled: false, ...extra });
const box = (x: number, y: number, w: number, h: number): Item => ({ kind: "shape", box: { x, y, w, h } });
const go = (items: Item[], number = 2, repeated = new Set<string>()) => arrange(items, { number, count: 10, repeated, titles: [] });

describe("arranging a designed slide", () => {
  it("takes the largest text near the top as the headline, and the small capital label above it as the group", () => {
    const a = go([t("PRIMARY OBJECTIVE", 0.05, 0.05, 11), t("Quality", 0.05, 0.1, 32), t("Deliver safe, reliable outcomes.", 0.05, 0.18, 14)]);
    expect(a.claim).toBe("Quality");
    expect(a.kicker).toBe("Primary objective");
    expect(a.blocks).toEqual([expect.objectContaining({ type: "text", text: "Deliver safe, reliable outcomes." })]);
  });

  it("makes cards of text inside filled boxes", () => {
    const a = go([t("Pressure to Deliver", 0.05, 0.05, 28), box(0.05, 0.3, 0.25, 0.4), t("Rising Expectations", 0.06, 0.32, 14, { bold: true }), t("AI adoption", 0.06, 0.4, 11), box(0.4, 0.3, 0.25, 0.4), t("Expanding Risk", 0.41, 0.32, 14, { bold: true }), t("Security threats", 0.41, 0.4, 11)]);
    expect(a.blocks).toEqual([expect.objectContaining({ type: "cards", cards: [expect.objectContaining({ heading: "Rising Expectations", text: "AI adoption" }), expect.objectContaining({ heading: "Expanding Risk", text: "Security threats" })] })]);
  });

  it("finds a section divider, a quote, and a live poll", () => {
    expect(go([t("01", 0.05, 0.2, 60), t("Are We Living in a Unique Time?", 0.05, 0.35, 36)]).kind).toBe("section");
    const q = go([t("“", 0.05, 0.1, 80), t("Everything is fleeting.", 0.1, 0.3, 30), t("— Ecclesiastes 1:2", 0.1, 0.5, 14)]);
    expect([q.kind, q.blocks[0]]).toEqual(["quote", expect.objectContaining({ type: "quote", text: "Everything is fleeting.", attribution: "Ecclesiastes 1:2" })]);
    const p = go([t("“", 0.05, 0.1, 80), t("What challenge can't you solve?", 0.1, 0.3, 30), t("— Live Poll", 0.1, 0.5, 14)]);
    expect([p.kind, p.blocks[0]]).toEqual(["poll", expect.objectContaining({ type: "poll", poll: "text", question: "What challenge can't you solve?" })]);
  });

  it("turns a number and its caption into a big number", () => {
    const a = go([t("The State of AI", 0.3, 0.2, 40), t("74", 0.05, 0.4, 66), t("AI uses tracked", 0.05, 0.48, 12)], 1);
    expect(a.kind).toBe("title");
    expect(a.blocks).toContainEqual(expect.objectContaining({ type: "stat", value: "74", label: "AI uses tracked" }));
  });

  it("leaves out footers and logos repeated across the deck, page numbers, and small icons", () => {
    const footer = t("Board of Trustees Briefing", 0.05, 0.93, 9);
    const logo: Item = { kind: "pic", box: { x: 0.85, y: 0.03, w: 0.1, h: 0.06 }, key: "media/logo.png", block: { id: "i", type: "image", src: "asset:x", alt: "" } };
    const slides = Array.from({ length: 5 }, () => [footer, logo]);
    const repeated = repeatedAcross(slides);
    const icon: Item = { kind: "pic", box: { x: 0.1, y: 0.4, w: 0.04, h: 0.06 }, key: "media/icon.png", block: { id: "j", type: "image", src: "asset:y", alt: "" } };
    const a = go([t("Headline here", 0.05, 0.1, 30), footer, logo, icon, t("7", 0.95, 0.94, 9)], 3, repeated);
    expect(a.blocks).toEqual([]);
    expect(a.dropped).toEqual({ repeated: 3, icons: 1, backgrounds: 0 });
  });
});
