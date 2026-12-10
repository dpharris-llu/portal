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

describe("large pictures (a tester's deck, December 1, 2026)", () => {
  const pic = (box: { x: number; y: number; w: number; h: number }): Item => ({ kind: "pic", box, key: "media/shot.png", block: { id: "p", type: "image", src: "asset:s", alt: "" } });
  const title = (y: number): Item => ({ kind: "text", box: { x: 0.05, y, w: 0.9, h: 0.1 }, paras: [{ text: "Appendix: Report Accuracy page", level: 0 } as never], size: 30, bold: true, caps: false, ph: "title", filled: false });
  it("keeps a large screenshot under the headline, and drops a background behind the words", () => {
    const shot = arrange([title(0.03), pic({ x: 0.1, y: 0.18, w: 0.8, h: 0.78 })], { number: 21, count: 22, repeated: new Set(), titles: ["Appendix: Report Accuracy page"] });
    expect(shot.blocks.map((b) => b.type)).toContain("image");
    expect(shot.dropped.backgrounds).toBe(0);
    const behind = arrange([pic({ x: 0.2, y: 0.2, w: 0.75, h: 0.7 }), title(0.4)], { number: 3, count: 9, repeated: new Set(), titles: ["Over a photo"] });
    expect(behind.dropped.backgrounds).toBe(1);
    const fullBleed = arrange([pic({ x: 0, y: 0, w: 1, h: 1 })], { number: 4, count: 9, repeated: new Set(), titles: ["Full bleed"] });
    expect(fullBleed.dropped.backgrounds).toBe(1);
  });
});

describe("a keynote's polls and hand-drawn table (December 2026)", () => {
  const letterCard = (letter: string, option: string, x: number, y: number): Item[] => [box(x, y, 0.4, 0.12), t(letter, x + 0.01, y + 0.01, 18, { caps: true }), t(option, x + 0.01, y + 0.06, 14)];
  const pollPage = (label: string) => [
    t(label, 0.07, 0.12, 12, { caps: true }),
    t("What will you commit to?", 0.07, 0.18, 30),
    ...letterCard("A", "Put AI rules in every syllabus", 0.07, 0.4),
    ...letterCard("B", "Give people one front door", 0.5, 0.4),
    ...letterCard("C", "Decide what stays human", 0.07, 0.6),
  ];
  it("makes a page labelled Poll, with lettered choices, a live poll asking its headline", () => {
    const a = go(pollPage("POLL 1"));
    expect(a.kind).toBe("poll");
    expect(a.blocks).toEqual([expect.objectContaining({ type: "poll", poll: "choice", question: "What will you commit to?", options: ["Put AI rules in every syllabus", "Give people one front door", "Decide what stays human"] })]);
    expect((a.blocks[0] as { multi?: boolean }).multi).toBeUndefined();
  });
  it("makes 'choose all that apply' a choose-all poll", () => {
    expect(go(pollPage("POLL 3 · CHOOSE ALL THAT APPLY")).blocks[0]).toEqual(expect.objectContaining({ type: "poll", multi: true }));
  });
  it("leaves lettered cards alone on a page that isn't a poll", () => {
    expect(go(pollPage("THREE OPTIONS")).blocks.some((b) => b.type === "poll")).toBe(false);
  });
  it("reads rows of aligned text as a table, with the label above as the headline", () => {
    const rows = [["AI helps us answer", "Humans must answer"], ["What is known?", "What matters?"], ["What is possible?", "What is desirable?"], ["What is probable?", "What is right?"], ["How can we do it?", "Why are we doing it?"]];
    const items: Item[] = [t("PERHAPS THE SIMPLEST DISTINCTION", 0.07, 0.12, 14, { caps: true }), ...rows.flatMap((r, i) => [t(r[0], 0.07, 0.18 + i * 0.1, 30), t(r[1], 0.51, 0.18 + i * 0.1, 30)])];
    const a = go(items);
    expect(a.claim).toBe("Perhaps the simplest distinction");
    expect(a.blocks).toEqual([expect.objectContaining({ type: "table", header: rows[0], rows: rows.slice(1) })]);
  });
});

describe("every kind of poll from its label (an agenda's polls, December 9)", () => {
  const lc = (letter: string, option: string, x: number, y: number): Item[] => [box(x, y, 0.4, 0.12), t(letter, x + 0.01, y + 0.01, 18, { caps: true }), t(option, x + 0.01, y + 0.06, 14)];
  const page = (label: string, q: string, withChoices = true) => [
    t(label, 0.07, 0.12, 12, { caps: true }),
    t(q, 0.07, 0.18, 30),
    ...(withChoices ? [...lc("A", "AI showcase", 0.07, 0.4), ...lc("B", "AI training", 0.5, 0.4), ...lc("C", "AI literacy", 0.07, 0.6)] : []),
  ];
  it("ranks", () => expect(go(page("POLL · RANK", "Rank these for 2027")).blocks[0]).toEqual(expect.objectContaining({ type: "poll", poll: "ranking", options: ["AI showcase", "AI training", "AI literacy"] })));
  it("rates on the scale given", () => expect(go(page("POLL · RATE 1 TO 5", "How full is your plate?", false)).blocks[0]).toEqual(expect.objectContaining({ type: "poll", poll: "rating", scale: 5, question: "How full is your plate?" })));
  it("makes a word cloud", () => expect(go(page("POLL · WORD CLOUD", "One word for IS", false)).blocks[0]).toEqual(expect.objectContaining({ poll: "wordcloud" })));
  it("collects short answers", () => expect(go(page("POLL · SHORT TEXT", "What must be on the agenda?", false)).blocks[0]).toEqual(expect.objectContaining({ poll: "text" })));
  it("makes a knowledge check, waiting for its answer and approval", () => expect(go(page("KNOWLEDGE CHECK", "Which is phishing?")).blocks[0]).toEqual(expect.objectContaining({ poll: "choice", check: { correct: -1, explanation: "", cites: [], approved: false } })));
});

describe("a quiz deck (December 10)", () => {
  it("keeps the choice letters even when every page has them, while a real footer still goes", () => {
    const page = () => [t("A", 0.08, 0.4, 18, { caps: true }), t("B", 0.53, 0.4, 18, { caps: true }), t("Name That Tune", 0.07, 0.92, 10)];
    const rep = repeatedAcross(Array.from({ length: 30 }, page));
    expect(rep.has("text:a")).toBe(false);
    expect(rep.has("text:name that tune")).toBe(true);
  });
});
