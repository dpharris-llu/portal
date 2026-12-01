/**
 * Save as PowerPoint (F-007; spec 10: "Opens cleanly in PowerPoint; editable
 * text and charts"). Each page is laid out by the same rules that draw it on
 * screen (layout/engine.ts), then written as native PowerPoint pieces: text
 * boxes, tables, charts, shapes and speaker notes, so the file can be edited.
 *
 * What PowerPoint can't do is said in the report: polls become their question
 * and choices (the room answers in OratorStudio), a knowledge check's answer
 * goes to the speaker notes, videos become links, and an image that couldn't
 * be fetched is left out with a note on its page.
 *
 * Pure apart from the PptxGenJS instance passed in, so it runs in tests (in
 * Node) as well as in the browser.
 */
import type PptxGenJS from "pptxgenjs";
import type { Block, CardsBlock, ChartBlock, Deck, ImageBlock, MemeCaption, PollBlock, Rect, Slide, TimelineBlock } from "@/model/types";
import type { Theme } from "@/theme/types";
import { layoutSlide, SLIDE_W, SLIDE_H, cardColumns } from "@/layout/engine";
import { frameFor, type Frame } from "@/layout/frame";
import { chartSeriesColors, primary } from "@/theme/rules";
import { eventWhen } from "@/model/timeline";
import { positions } from "@/components/TimelineView";

/** 16:9, the size PowerPoint calls Widescreen. */
export const W = 13.333;
export const H = 7.5;
/** CSS pixels on a 1600-wide page to points on a 13.333-inch page (960 pt). */
export const pt = (px: number) => Math.round(px * (W * 72 / SLIDE_W) * 10) / 10;

/** An image ready to place: its data and its own size, for fitting without stretching. */
export interface ImageData {
  data: string;
  width: number;
  height: number;
}

export interface ExportInput {
  deck: Deck;
  theme: Theme;
  /** Images by their src, fetched beforehand (null: couldn't be fetched). */
  images?: Record<string, ImageData | null>;
  /** QR codes by URL, as data URLs, for link blocks. */
  qr?: Record<string, string>;
}

export interface ExportReport {
  pages: number;
  /** What PowerPoint shows differently, one line per kind. */
  notes: string[];
}

const hex = (c: string) => c.replace("#", "").slice(0, 6).toUpperCase();

/** PowerPoint can't load web fonts: a serif theme uses Georgia, anything else Arial (on every computer). */
export const fontFor = (stack: string) => (/serif/i.test(stack.replace(/sans-serif/gi, "")) ? "Georgia" : "Arial");

const inch = (r: Rect) => ({ x: r.x * W, y: r.y * H, w: r.w * W, h: r.h * H });

type Ctx = {
  /** The page's type (a references page lists without bullets). */
  pageType?: string;
  p: PptxGenJS;
  s: PptxGenJS.Slide;
  theme: Theme;
  dark: boolean;
  ink: string;
  accent: string;
  body: string;
  head: string;
  input: ExportInput;
  notes: Set<string>;
  extraNotes: string[];
};

/** Fit an image of the given size inside a box, centred, without stretching. */
export function contain(img: { width: number; height: number }, box: { x: number; y: number; w: number; h: number }) {
  const r = Math.min(box.w / Math.max(1, img.width), box.h / Math.max(1, img.height));
  const w = img.width * r;
  const h = img.height * r;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

/**
 * Column widths for a table, in inches: in proportion to each column's
 * longest text (capped, so one long cell doesn't starve the rest), never
 * narrower than a short word. Without them PowerPoint can squeeze columns to
 * a word a line.
 */
export function columnWidths(b: { header: string[]; rows: string[][] }, total: number): number[] {
  const n = Math.max(b.header.length, ...b.rows.map((r) => r.length), 1);
  const cells = (i: number) => [b.header[i] ?? "", ...b.rows.map((r) => r[i] ?? "")];
  const need = Array.from({ length: n }, (_, i) => Math.min(40, Math.max(6, ...cells(i).map((t) => t.length))));
  // A column is never narrower than its longest word, so words aren't broken mid-word ("Analyz-e").
  const word = Array.from({ length: n }, (_, i) => Math.max(4, ...cells(i).flatMap((t) => t.split(/\s+/)).map((w) => w.length)));
  const sum = need.reduce((a, x) => a + x, 0);
  const widths = need.map((x) => (total * x) / sum);
  const floor = word.map((w) => Math.min(total * 0.45, w * 0.11 + 0.15));
  // Columns below their longest word take the room from the widest columns.
  let short = 0;
  widths.forEach((w, i) => { if (w < floor[i]) { short += floor[i] - w; widths[i] = floor[i]; } });
  while (short > 0.001) {
    const spare = widths.map((w, i) => w - floor[i]);
    const most = spare.indexOf(Math.max(...spare));
    if (spare[most] <= 0) break;
    const take = Math.min(short, spare[most]);
    widths[most] -= take;
    short -= take;
  }
  return widths.map((x) => Math.round(x * 100) / 100);
}

/** Number format for a chart's value labels. */
const numFmt = (unit: ChartBlock["unit"]) => (unit === "percent" ? '0.#"%"' : unit === "currency" ? "$#,##0" : "#,##0.##");

function chartBlock(c: Ctx, b: ChartBlock, r: ReturnType<typeof inch>, px: number) {
  const P = c.p.ChartType;
  const sourceH = b.source ? 0.35 : 0;
  const box = { ...r, h: Math.max(0.5, r.h - sourceH) };
  const colors = chartSeriesColors(c.theme, Math.max(1, b.chart === "pie" ? b.labels.length : b.series.length)).map((x) => hex(x.color.hex));
  const across = b.chart === "hbar" || (b.chart === "stacked" && Boolean(b.horizontal));
  // Bars across read in the order shown on screen: largest first unless the order is kept.
  const order = b.labels.map((_, i) => i);
  if (b.chart === "hbar" && !b.keepOrder && b.series.length === 1) order.sort((x, y) => (b.series[0].values[y] ?? 0) - (b.series[0].values[x] ?? 0));
  const data = b.series.map((s) => ({ name: s.name, labels: order.map((i) => b.labels[i]), values: order.map((i) => s.values[i]) }));
  const type = b.chart === "pie" ? P.pie : b.chart === "line" || b.chart === "slope" ? P.line : P.bar;
  if (b.chart === "interval") c.notes.add("Estimates with confidence intervals are saved as bars of the estimates; the intervals are listed in the speaker notes.");
  if (b.chart === "interval") c.extraNotes.push(`${b.alt}\n${b.labels.map((l, i) => `${l}: ${b.series[0]?.values[i]} (${b.series[0]?.low?.[i] ?? "?"} to ${b.series[0]?.high?.[i] ?? "?"})`).join("\n")}`);
  const fontSize = Math.max(9, pt(px * 0.55));
  c.s.addChart(type, data, {
    ...box,
    chartColors: colors,
    barDir: across ? "bar" : "col",
    // PowerPoint draws bars across from the bottom up; this puts the first at the top, as on screen.
    ...(across ? { catAxisOrientation: "maxMin" } : {}),
    barGrouping: b.chart === "stacked" ? "stacked" : "clustered",
    showValue: b.chart !== "pie",
    showPercent: b.chart === "pie",
    showLegend: b.series.length > 1 || b.chart === "pie",
    legendPos: "b",
    legendFontSize: fontSize,
    legendColor: c.ink,
    dataLabelFormatCode: numFmt(b.unit),
    dataLabelFontSize: fontSize,
    dataLabelColor: c.ink,
    catAxisLabelFontSize: fontSize,
    catAxisLabelColor: c.ink,
    valAxisHidden: true,
    valGridLine: { style: "none" },
    catGridLine: { style: "none" },
    lineDataSymbolSize: 8,
    altText: b.alt,
  } as PptxGenJS.IChartOpts);
  if (b.source) text(c, `Source: ${b.source}`, { x: r.x, y: r.y + r.h - sourceH, w: r.w, h: sourceH }, px * 0.55, { color: c.dark ? "D0D3E0" : "6B7280" });
}

type TextOpts = Partial<PptxGenJS.TextPropsOptions>;

function text(c: Ctx, t: string | PptxGenJS.TextProps[], r: { x: number; y: number; w: number; h: number }, px: number, o: TextOpts = {}) {
  c.s.addText(t, { ...r, fontFace: c.body, fontSize: Math.max(6, pt(px)), color: c.ink, valign: "top", margin: 0, ...o });
}

const LETTERS = "ABCDEFGHIJKLMNOP";

/** Caption contest: the question, the picture with the author's own caption, and a line saying the room captions it live. */
function captionContest(c: Ctx, b: PollBlock & { image: NonNullable<PollBlock["image"]> }, r: ReturnType<typeof inch>, px: number, repeats: boolean) {
  const qH = b.question && !repeats ? Math.min(r.h * 0.2, (px * 1.5 * H) / SLIDE_H) : 0;
  const noteH = Math.min(0.35, r.h * 0.1);
  if (qH) text(c, b.question, { ...r, h: qH }, px, { bold: true, valign: "middle" });
  imageBlock(c, { id: b.id, type: "image", src: b.image.src, alt: b.image.alt, attribution: b.image.attribution }, { x: r.x, y: r.y + qH, w: r.w, h: r.h - qH - noteH }, px, b.image.meme);
  text(c, "Caption contest: write yours on your phone", { x: r.x, y: r.y + r.h - noteH, w: r.w, h: noteH }, 0, { italic: true, fontSize: Math.max(8, pt(px * 0.6)), color: c.accent, valign: "middle" });
  c.notes.add("Caption contests show the picture with your own caption; the room's captions appear only when you present from OratorStudio.");
}

function pollBlock(c: Ctx, b: PollBlock, r: ReturnType<typeof inch>, px: number, repeats: boolean) {
  if (b.poll === "text" && b.image?.src) return captionContest(c, b as PollBlock & { image: NonNullable<PollBlock["image"]> }, r, px, repeats);
  const runs: PptxGenJS.TextProps[] = [];
  if (!repeats) runs.push({ text: b.question, options: { bold: true, breakLine: true, paraSpaceAfter: 8 } });
  if (b.poll === "choice" && b.multi && !b.check) runs.push({ text: "Choose all that apply", options: { italic: true, breakLine: true, paraSpaceAfter: 4, fontSize: Math.max(8, pt(px * 0.7)) } });
  if (b.poll === "choice" || b.poll === "ranking") b.options.forEach((o, i) => runs.push({ text: `${LETTERS[i] ?? i + 1}.  ${o}`, options: { breakLine: true, paraSpaceAfter: 4 } }));
  else if (b.poll === "rating") runs.push({ text: `Rate from 1 to ${b.scale ?? 5}`, options: { breakLine: true } });
  else runs.push({ text: b.poll === "wordcloud" ? "Answer in a word or two" : "Answer in a sentence", options: { breakLine: true } });
  runs.push({ text: b.check ? "Knowledge check: answer on your phone" : "Live poll: answer on your phone", options: { italic: true, fontSize: Math.max(8, pt(px * 0.6)), color: c.accent } });
  text(c, runs, r, px);
  c.notes.add("Polls show their question and choices; the room answers, and results show, only when you present from OratorStudio.");
  if (b.check && b.check.correct >= 0) {
    c.extraNotes.push(`Answer: ${LETTERS[b.check.correct]}. ${b.options[b.check.correct] ?? ""}\n${b.check.explanation}`);
    c.notes.add("A knowledge check's answer and explanation are in that page's speaker notes.");
  }
}

function cardsBlock(c: Ctx, b: CardsBlock, r: ReturnType<typeof inch>, px: number) {
  const cols = cardColumns(b.cards.length);
  const rows = Math.ceil(b.cards.length / cols);
  const gap = (px * 0.6 * W) / SLIDE_W;
  const cw = (r.w - gap * (cols - 1)) / cols;
  const ch = (r.h - gap * (rows - 1)) / rows;
  const small = px * 0.8;
  b.cards.forEach((card, i) => {
    const x = r.x + (i % cols) * (cw + gap);
    const y = r.y + Math.floor(i / cols) * (ch + gap);
    c.s.addShape(c.p.ShapeType.roundRect, {
      x, y, w: cw, h: ch, rectRadius: 0.08,
      fill: c.dark ? { color: "FFFFFF", transparency: 90 } : { color: "FFFFFF" },
      line: { color: c.dark ? "FFFFFF" : "E3E6EA", width: 0.75, transparency: c.dark ? 80 : 0 },
      shadow: c.dark ? undefined : { type: "outer", blur: 6, offset: 2, angle: 90, color: "101828", opacity: 0.12 },
    });
    const runs: PptxGenJS.TextProps[] = [];
    if (card.label) runs.push({ text: card.label.toUpperCase(), options: { bold: true, color: c.accent, fontSize: pt(small * 0.8), charSpacing: 1, breakLine: true } });
    if (card.value) runs.push({ text: card.value, options: { bold: true, color: c.accent, fontSize: pt(small * 2.2), fontFace: c.head, breakLine: true } });
    if (card.heading) runs.push({ text: card.heading, options: { bold: true, fontSize: pt(small * 1.15), fontFace: c.head, breakLine: true, paraSpaceAfter: 3 } });
    if (card.text) runs.push({ text: card.text, options: { breakLine: true } });
    for (const it of card.items ?? []) runs.push({ text: it, options: { bullet: true, breakLine: true } });
    const pad = (small * 0.75 * W) / SLIDE_W;
    text(c, runs, { x: x + pad, y: y + pad * 0.9, w: cw - pad * 2, h: ch - pad * 1.8 }, small);
  });
}

function timelineBlock(c: Ctx, b: TimelineBlock, r: ReturnType<typeof inch>, px: number) {
  const n = b.events.length;
  if (!n) return;
  const at = b.style === "timeline" ? positions(b).at : b.events.map((_, i) => (n === 1 ? 0.5 : i / (n - 1)));
  const lineY = r.y + r.h * 0.42;
  const slotW = r.w / n;
  const x0 = r.x + slotW / 2;
  const span = r.w - slotW;
  c.s.addShape(c.p.ShapeType.line, { x: x0, y: lineY, w: Math.max(0.01, span), h: 0, line: { color: c.dark ? "FFFFFF" : "9AA1AC", width: 2, endArrowType: b.style === "steps" ? "triangle" : undefined } });
  const small = px * 0.72;
  b.events.forEach((e, i) => {
    const cx = x0 + span * at[i];
    const d = b.style === "steps" ? 0.42 : 0.2;
    const hi = b.highlight === i;
    c.s.addShape(c.p.ShapeType.ellipse, { x: cx - d / 2, y: lineY - d / 2, w: d, h: d, fill: { color: hi || b.style === "steps" ? c.accent : c.dark ? "FFFFFF" : "FFFFFF" }, line: { color: c.accent, width: 2 } });
    if (b.style === "steps") text(c, String(i + 1), { x: cx - d / 2, y: lineY - d / 2, w: d, h: d }, small, { color: "FFFFFF", bold: true, align: "center", valign: "middle", fit: "none" });
    const when = b.style === "steps" ? e.when ?? "" : eventWhen(e, b.unit);
    if (when) text(c, when, { x: cx - slotW / 2, y: lineY - 0.25 - 0.45, w: slotW, h: 0.45 }, small, { bold: true, color: c.accent, align: "center", valign: "bottom" });
    const runs: PptxGenJS.TextProps[] = [{ text: e.heading, options: { bold: true, breakLine: true } }];
    if (e.text) runs.push({ text: e.text, options: {} });
    text(c, runs, { x: cx - slotW / 2 + 0.04, y: lineY + d / 2 + 0.12, w: slotW - 0.08, h: r.y + r.h - (lineY + d / 2 + 0.12) }, small, { align: "center" });
  });
}

/** A meme's caption over the picture: white capitals with a black outline, top and bottom, as editable text. */
function memeLines(c: Ctx, m: MemeCaption | undefined, at: { x: number; y: number; w: number; h: number }) {
  const lines = [["top", m?.top?.trim()], ["bottom", m?.bottom?.trim()]] as const;
  for (const [where, line] of lines) {
    if (!line) continue;
    const size = Math.max(10, Math.round(at.w * 72 * (line.length <= 24 ? 0.09 : line.length <= 48 ? 0.07 : 0.055) * 0.75));
    const h = Math.min(at.h * 0.4, ((size * 1.15 * Math.ceil((line.length * size * 0.55) / (at.w * 0.92 * 72))) / 72) + 0.1);
    text(c, line.toUpperCase(), { x: at.x + at.w * 0.04, y: where === "top" ? at.y + at.h * 0.03 : at.y + at.h * 0.97 - h, w: at.w * 0.92, h }, 0, {
      fontFace: "Impact", fontSize: size, bold: true, color: "FFFFFF", outline: { size: Math.max(0.75, size / 18), color: "000000" }, align: "center", valign: where === "top" ? "top" : "bottom", fit: "shrink",
    });
  }
}

function imageBlock(c: Ctx, b: ImageBlock, r: ReturnType<typeof inch>, px: number, caption: MemeCaption | undefined = b.meme) {
  const img = c.input.images?.[b.src];
  const capH = b.attribution ? 0.3 : 0;
  const box = { ...r, h: Math.max(0.3, r.h - capH) };
  if (img) {
    const at = contain(img, box);
    c.s.addImage({ data: img.data, ...at, altText: b.alt });
    memeLines(c, caption, at);
  } else {
    c.s.addShape(c.p.ShapeType.rect, { ...box, fill: { color: "F3F4F6" }, line: { color: "D1D5DB", width: 0.75, dashType: "dash" } });
    text(c, `Image not included${b.alt ? `: ${b.alt}` : ""}`, box, px * 0.6, { align: "center", valign: "middle", color: "6B7280" });
    c.notes.add("Some images couldn't be fetched and are marked on their pages; add them in PowerPoint.");
  }
  if (b.attribution) text(c, b.attribution, { x: r.x, y: r.y + r.h - capH, w: r.w, h: capH }, px * 0.5, { color: c.dark ? "D0D3E0" : "6B7280" });
}

function block(c: Ctx, b: Block, rect: Rect, px: number, repeats: boolean) {
  const r = inch(rect);
  switch (b.type) {
    case "text":
      return text(c, b.text, r, px);
    case "bullets": {
      const items = b.items.map((t, i) => ({ t, lvl: b.levels?.[i] ?? 0 })).filter((x) => x.t.trim());
      return text(c, items.map((x) => ({ text: x.t, options: { bullet: c.pageType === "references" ? false : { indent: pt(px * 0.9) }, indentLevel: x.lvl, fontSize: Math.max(6, pt(px * (x.lvl ? 0.85 : 1))), breakLine: true, paraSpaceAfter: pt(px * 0.35) } })), r, px);
    }
    case "quote": {
      const bar = (px * 0.25 * W) / SLIDE_W;
      c.s.addShape(c.p.ShapeType.rect, { x: r.x, y: r.y, w: bar, h: r.h, fill: { color: c.dark ? "FFFFFF" : c.accent }, line: { type: "none" } });
      const runs: PptxGenJS.TextProps[] = [{ text: b.text, options: { italic: true, breakLine: true, paraSpaceAfter: pt(px * 0.6) } }];
      if (b.attribution) runs.push({ text: b.attribution, options: { fontSize: pt(px * 1.3 * 0.6) } });
      return text(c, runs, { ...r, x: r.x + bar * 3.2, w: r.w - bar * 3.2 }, px * 1.3, { valign: "middle" });
    }
    case "table": {
      const capH = b.caption ? (px * 1.4 * H) / SLIDE_H : 0;
      if (b.caption) text(c, b.caption, { ...r, h: capH }, px * 0.8, { italic: true });
      // Rows share the space the layout gave the table, and the type fits a row, so it never runs into what follows.
      const rowH = Math.max(0.18, (r.h - capH) / (b.rows.length + 1));
      // Cell margins are in inches: a little top and bottom (3 pt in all), the rest of the row is type at 1.3 line height.
      const size = Math.max(7, Math.min(pt(px * 0.8), Math.floor((rowH * 72 - 3) / 1.3)));
      const rows: PptxGenJS.TableRow[] = [
        b.header.map((h) => ({ text: h, options: { bold: true, color: c.ink, border: [{ type: "none" }, { type: "none" }, { pt: 2, color: c.accent }, { type: "none" }] } })),
        ...b.rows.map((row) => row.map((cell, i) => ({ text: cell, options: { bold: i === 0, border: [{ type: "none" }, { type: "none" }, { pt: 0.5, color: c.dark ? "6B6F99" : "E3E6EA" }, { type: "none" }] } }))),
      ] as PptxGenJS.TableRow[];
      c.s.addTable(rows, { x: r.x, y: r.y + capH, w: r.w, colW: columnWidths(b, r.w), rowH, fontFace: c.body, fontSize: size, color: c.ink, valign: "middle", margin: [0.02, 0.06, 0.02, 0.06], autoPage: false });
      return;
    }
    case "chart":
      return chartBlock(c, b, r, px);
    case "poll":
      return pollBlock(c, b, r, px, repeats);
    case "stat": {
      const runs: PptxGenJS.TextProps[] = [{ text: b.value || "—", options: { bold: true, color: c.accent, fontFace: c.head, fontSize: pt(px * 5.2), breakLine: true } }];
      if (b.label) runs.push({ text: b.label, options: { fontSize: pt(px * 1.25), breakLine: true } });
      if (b.source) runs.push({ text: `Source: ${b.source}`, options: { fontSize: pt(px * 0.75), color: c.dark ? "D0D3E0" : "6B7280" } });
      return text(c, runs, r, px, { align: "center", valign: "middle" });
    }
    case "link": {
      const qr = b.qr !== false ? c.input.qr?.[b.url] : undefined;
      const side = qr ? Math.min(r.h, r.w * 0.4) : 0;
      if (qr) c.s.addImage({ data: qr, x: r.x + r.w - side, y: r.y, w: side, h: side, altText: `QR code for ${b.url}` });
      const addr = b.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      return text(c, [{ text: b.title || addr, options: { bold: true, breakLine: true, paraSpaceAfter: 6 } }, { text: addr, options: { hyperlink: { url: b.url }, color: c.dark ? "FFFFFF" : c.accent, underline: { style: "sng" } } }], { ...r, w: r.w - side - (qr ? 0.2 : 0) }, px, { valign: "middle" });
    }
    case "video":
      c.notes.add("Videos are saved as links: click to play them in the browser.");
      return text(c, [{ text: b.title || "Video", options: { bold: true, breakLine: true, paraSpaceAfter: 6 } }, { text: "▶  Play the video", options: { hyperlink: { url: b.url }, color: c.dark ? "FFFFFF" : c.accent, underline: { style: "sng" } } }], r, px, { valign: "middle" });
    case "cards":
      return cardsBlock(c, b, r, px);
    case "timeline":
      return timelineBlock(c, b, r, px);
    case "image":
      return imageBlock(c, b, r, px);
  }
}

/** The GHLA-style strip of tiles down one side of a page. */
function pattern(c: Ctx, side: "left" | "right") {
  const w = (side === "left" ? 0.158 : 0.055) * W;
  const x = side === "left" ? 0 : W - w;
  const tones = c.theme.colors.slice(0, 4).map((t) => hex(t.hex));
  const n = 9;
  const h = H / n;
  for (let i = 0; i < n; i++) c.s.addShape(c.p.ShapeType.rect, { x, y: i * h, w, h, fill: { color: tones[i % tones.length] }, line: { type: "none" } });
}

function cover(c: Ctx, slide: Slide) {
  const cv = c.theme.cover!;
  if (c.theme.pattern) pattern(c, "left");
  const x = 0.158 * W + 0.4;
  const w = W - x - 0.4;
  const lines = slide.blocks.flatMap((b) => (b.type === "bullets" ? b.items : b.type === "text" ? [b.text] : []));
  let y = 0.75;
  const put = (t: string, px: number, h: number, o: TextOpts) => { text(c, t, { x, y, w, h }, px, { align: "center", valign: "middle", ...o }); y += h; };
  put(cv.brand, 112, 1.25, { bold: true, color: hex(cv.brandColor), fontFace: c.head });
  put(cv.name, 50, 0.6, { bold: true, color: hex(cv.nameColor), fontFace: c.head });
  put(cv.sub.toUpperCase(), 40, 0.55, { color: "1D1D1F" });
  c.s.addShape(c.p.ShapeType.rect, { x: x + w * 0.24, y: y + 0.15, w: w * 0.52, h: 0.05, fill: { color: hex(cv.rule) }, line: { type: "none" } });
  y += 0.35;
  put(slide.claim, 52, 1.2, { bold: true, color: hex(cv.nameColor), fontFace: c.head });
  if (lines.length) put(lines.join("\n"), 24, 0.35 * lines.length + 0.1, { color: "3B3C52" });
  const bw = w * 0.5;
  c.s.addShape(c.p.ShapeType.roundRect, { x: x + (w - bw) / 2, y: y + 0.25, w: bw, h: 0.4 * cv.box.length + 0.2, rectRadius: 0.15, fill: { color: hex(cv.boxColor) }, line: { type: "none" } });
  text(c, cv.box.map((l, i) => ({ text: l.toUpperCase(), options: { italic: i > 0, breakLine: true } })), { x: x + (w - bw) / 2, y: y + 0.25, w: bw, h: 0.4 * cv.box.length + 0.2 }, 28, { bold: true, color: hex(cv.boxText), fontFace: c.head, align: "center", valign: "middle" });
}

function page(p: PptxGenJS, input: ExportInput, slide: Slide, frame: Frame, notes: Set<string>) {
  const { theme } = input;
  const s = p.addSlide();
  const dark = frame.dark;
  const accent = hex(primary(theme).hex);
  const c: Ctx = { pageType: slide.pageType, p, s, theme, dark, ink: dark ? "FFFFFF" : hex(theme.text), accent: dark ? "FFFFFF" : accent, body: fontFor(theme.fonts.body), head: fontFor(theme.fonts.heading), input, notes, extraNotes: [] };
  if (theme.cover && slide.pageType === "title") {
    s.background = { color: hex(theme.background) };
    cover(c, slide);
  } else {
    s.background = { color: dark ? hex(theme.dark ?? primary(theme).hex) : hex(theme.background) };
    if (dark && theme.pattern) pattern(c, "right");
    const l = layoutSlide(slide, theme);
    if (frame.section !== undefined) text(c, String(frame.section).padStart(2, "0"), inch({ x: l.title.rect.x, y: Math.max(0.05, l.title.rect.y - 0.2), w: 0.4, h: 0.2 }), theme.sizes.title * 1.9, { bold: true, color: "FFFFFF", transparency: 65, fontFace: c.head, fit: "none", valign: "bottom" });
    if (frame.kicker && !dark) text(c, frame.kicker.toUpperCase(), inch({ x: l.title.rect.x, y: l.title.rect.y - 0.055, w: l.title.rect.w, h: 0.05 }), theme.sizes.small * 0.85, { bold: true, color: accent, charSpacing: 2, fit: "none" });
    const only = slide.blocks.length === 1 ? slide.blocks[0] : undefined;
    const repeats = Boolean(only && ((only.type === "quote" && only.text.trim() === slide.claim.trim()) || (only.type === "poll" && only.question.trim() === slide.claim.trim())));
    if (slide.claim && !(only?.type === "quote" && repeats)) {
      text(c, slide.claim, inch(l.title.rect), l.title.fontPx, { bold: true, fontFace: c.head, valign: l.name === "statement" || dark ? "middle" : "top" });
    }
    l.boxes.forEach((box, i) => {
      const b = slide.blocks[i];
      if (b) block(c, b, box.rect, theme.sizes.body * box.fontScale, repeats);
    });
    if (slide.freeform) {
      const ff = slide.freeform;
      const each = ff.rect.h / Math.max(1, ff.blocks.length);
      ff.blocks.forEach((b, i) => block(c, b, { ...ff.rect, y: ff.rect.y + i * each, h: each }, theme.sizes.body, false));
    }
    if ((frame.footer || frame.page) && slide.pageType !== "title") {
      const fy = H * (1 - 0.032) - 0.22;
      const fc = dark ? "C9CCDA" : "8A8F98";
      if (frame.footer) text(c, frame.footer, { x: W * 0.06, y: fy, w: W * 0.7, h: 0.22 }, theme.sizes.small * 0.62, { color: fc, fit: "none" });
      if (frame.page) text(c, String(frame.page), { x: W * 0.84, y: fy, w: W * 0.1, h: 0.22 }, theme.sizes.small * 0.62, { color: fc, align: "right", fit: "none" });
    }
  }
  const speaker = [slide.notes, ...c.extraNotes].filter((x) => x && x.trim()).join("\n\n");
  if (speaker) s.addNotes(speaker);
}

/** Write every page (backup pages after the talk, labelled Backup) into the PowerPoint. */
export function buildPptx(p: PptxGenJS, input: ExportInput): ExportReport {
  const { deck } = input;
  p.layout = "LAYOUT_WIDE";
  p.title = deck.meta.title;
  p.company = "Made with OratorStudio";
  const notes = new Set<string>();
  let pages = 0;
  for (const id of deck.narrative) {
    const slide = deck.slides[id];
    if (!slide) continue;
    page(p, input, slide, frameFor(deck, id), notes);
    pages++;
  }
  for (const id of deck.backup) {
    const slide = deck.slides[id];
    if (!slide) continue;
    page(p, input, slide, { dark: false, kicker: "Backup", footer: deck.meta.title }, notes);
    pages++;
  }
  return { pages, notes: [...notes] };
}

/** "Scientific Integrity in the AI Era.pptx": the title, safe as a file name. */
export const fileNameFor = (title: string) => `${(title || "Presentation").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "Presentation"}.pptx`;

/** All the images and links a deck needs fetched before it's written. */
export function assetsOf(deck: Deck): { images: string[]; links: string[] } {
  const images = new Set<string>();
  const links = new Set<string>();
  for (const id of [...deck.narrative, ...deck.backup]) {
    const s = deck.slides[id];
    if (!s) continue;
    for (const b of [...s.blocks, ...(s.freeform?.blocks ?? [])]) {
      if (b.type === "image" && b.src) images.add(b.src);
      if (b.type === "poll" && b.image?.src) images.add(b.image.src);
      if (b.type === "link" && b.qr !== false && b.url) links.add(b.url);
    }
  }
  return { images: [...images], links: [...links] };
}

export { SLIDE_H };
