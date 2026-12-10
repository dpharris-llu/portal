/**
 * Basic PPTX import (F-006, spec 10). Converts text, bullets, tables, images,
 * bar and line charts, and speaker notes into the deck model. Anything else is
 * listed in the import report and on the slide, so nothing is lost silently.
 * Hidden slides become backup slides. Runs in the browser or in Node.
 */
import { unzipSync, strFromU8 } from "fflate";
import type { ChartBlock, Slide } from "@/model/types";
import { newId } from "@/model/ids";
import { child, descendants, kids, parseXml, path, type El } from "./xml";
import { arrange, repeatedAcross, type Item, type Para, type Rect, type SlideKind } from "./arrange";
export type { SlideKind } from "./arrange";

export interface ImportedAsset {
  id: string;
  mime: string;
  bytes: Uint8Array;
  name: string;
}

export interface SlideReport {
  number: number;
  claim: string;
  claimSource: "title" | "inferred" | "none";
  hidden: boolean;
  converted: number;
  unconverted: string[];
  kind: SlideKind;
}

export interface ImportReport {
  fileName: string;
  slideCount: number;
  hiddenCount: number;
  /** 0 to 100: share of content converted, with penalties for missing titles. */
  score: number;
  /** Slides with nothing left to review. */
  cleanSlides: number;
  converted: Record<string, number>;
  unconverted: { slide: number; what: string }[];
  imagesMissingAlt: number;
  animationsDropped: number;
  decorativeDropped: number;
  /** Footers, page numbers and logos repeated across slides; small icons; full-slide background pictures. */
  repeatsDropped: number;
  iconsDropped: number;
  backgroundsDropped: number;
  slides: SlideReport[];
}

export interface ImportResult {
  title: string;
  /** The file's own title (File > Properties), when it is a real one: often the event. */
  docTitle: string;
  /** Who made it and when, from the file's properties (empty when not recorded). */
  author: string;
  created: string;
  narrative: Slide[];
  backup: Slide[];
  /** What each slide is (by slide id): title, section divider, quote, poll or content. */
  kinds: Record<string, SlideKind>;
  /** The small label above each slide's headline, when it has one (by slide id). */
  kickers: Record<string, string>;
  assets: ImportedAsset[];
  report: ImportReport;
}

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  svg: "image/svg+xml",
  webp: "image/webp",
  bmp: "image/bmp",
};

class Package {
  private files: Record<string, Uint8Array>;
  constructor(bytes: Uint8Array) {
    try {
      this.files = unzipSync(bytes);
    } catch {
      throw new Error("This file is not a valid PPTX (it could not be unzipped).");
    }
  }
  has(p: string) {
    return p in this.files;
  }
  bytes(p: string): Uint8Array | undefined {
    return this.files[p];
  }
  xml(p: string): El | undefined {
    const b = this.files[p];
    return b ? parseXml(strFromU8(b)) : undefined;
  }
  /** Relationships of a part, resolved to package paths. */
  rels(part: string): Map<string, { type: string; target: string; external: boolean }> {
    const dir = part.slice(0, part.lastIndexOf("/"));
    const relPath = `${dir}/_rels/${part.slice(part.lastIndexOf("/") + 1)}.rels`;
    const out = new Map<string, { type: string; target: string; external: boolean }>();
    for (const r of kids(this.xml(relPath), "Relationship")) {
      const external = r.attrs.TargetMode === "External";
      out.set(r.attrs.Id, {
        type: r.attrs.Type.slice(r.attrs.Type.lastIndexOf("/") + 1),
        target: external ? r.attrs.Target : resolve(dir, r.attrs.Target),
        external,
      });
    }
    return out;
  }
}

export function resolve(dir: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const parts = dir ? dir.split("/") : [];
  for (const seg of target.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== ".") parts.push(seg);
  }
  return parts.join("/");
}

function paragraphs(txBody: El | undefined): Para[] {
  return kids(txBody, "a:p")
    .map((p) => {
      const pPr = child(p, "a:pPr");
      const text = p.children
        .map((c) => (c.name === "a:r" || c.name === "a:fld" ? child(c, "a:t")?.text ?? "" : c.name === "a:br" ? "\n" : ""))
        .join("");
      return {
        text: text.replace(/\u000b/g, "\n").trim(),
        level: Number(pPr?.attrs.lvl ?? 0),
        bullet: Boolean(child(pPr, "a:buChar") || child(pPr, "a:buAutoNum")),
      };
    })
    .filter((p) => p.text.length > 0);
}

/** The text's look: its largest size in points, and whether it is bold or set in capitals. */
function textLook(txBody: El | undefined): { size: number; bold: boolean; caps: boolean } {
  const runs = descendants(txBody, "a:rPr").filter((r) => r.attrs.sz);
  const defs = descendants(txBody, "a:defRPr").filter((r) => r.attrs.sz);
  const sizes = [...runs, ...defs].map((r) => Number(r.attrs.sz) / 100).filter((n) => n > 0);
  const all = descendants(txBody, "a:rPr");
  return { size: sizes.length ? Math.max(...sizes) : 0, bold: all.length > 0 && all.every((r) => r.attrs.b === "1"), caps: all.some((r) => r.attrs.cap === "all") };
}

/** Whether a shape is painted (a card or panel), from its own fill or its style's. */
function filled(sp: El): boolean {
  const spPr = child(sp, "p:spPr");
  if (child(spPr, "a:noFill")) return false;
  if (child(spPr, "a:solidFill") || child(spPr, "a:gradFill") || child(spPr, "a:pattFill") || child(spPr, "a:blipFill")) return true;
  const ref = path(sp, "p:style", "a:fillRef");
  return Boolean(ref && Number(ref.attrs.idx ?? 0) > 0) && path(sp, "p:nvSpPr", "p:cNvSpPr")?.attrs.txBox !== "1";
}

/** Maps a shape's position (in EMUs, inside any groups) onto the slide, 0 to 1 on each axis. */
type Place = (x: number, y: number, w: number, h: number) => Rect;
function xfrmRect(xfrm: El | undefined, place: Place): Rect | null {
  const off = child(xfrm, "a:off");
  const ext = child(xfrm, "a:ext");
  if (!off || !ext) return null;
  return place(Number(off.attrs.x), Number(off.attrs.y), Number(ext.attrs.cx), Number(ext.attrs.cy));
}
function groupPlace(grp: El, place: Place): Place {
  const x = path(grp, "p:grpSpPr", "a:xfrm");
  const off = child(x, "a:off"), ext = child(x, "a:ext"), chOff = child(x, "a:chOff"), chExt = child(x, "a:chExt");
  if (!off || !ext || !chOff || !chExt) return place;
  const sx = Number(ext.attrs.cx) / (Number(chExt.attrs.cx) || 1);
  const sy = Number(ext.attrs.cy) / (Number(chExt.attrs.cy) || 1);
  return (cx, cy, w, h) => place(Number(off.attrs.x) + (cx - Number(chOff.attrs.x)) * sx, Number(off.attrs.y) + (cy - Number(chOff.attrs.y)) * sy, w * sx, h * sy);
}
const PH_RECT: Record<string, Rect> = { title: { x: 0.05, y: 0.04, w: 0.9, h: 0.16 }, ctrTitle: { x: 0.1, y: 0.3, w: 0.8, h: 0.2 }, subTitle: { x: 0.1, y: 0.52, w: 0.8, h: 0.15 } };

function placeholderType(shape: El): string | null {
  const nvPr = child(child(shape, "p:nvSpPr"), "p:nvPr");
  const ph = child(nvPr, "p:ph");
  if (!ph) return null;
  return ph.attrs.type ?? "body";
}

function chartFrom(pkg: Package, chartPath: string, fileName: string): ChartBlock | string {
  const space = pkg.xml(chartPath);
  const plot = path(space, "c:chart", "c:plotArea");
  const kinds = (plot?.children ?? []).filter((c) => c.name.endsWith("Chart")).map((c) => c.name);
  const bar = child(plot, "c:barChart") ?? child(plot, "c:bar3DChart");
  const line = child(plot, "c:lineChart") ?? child(plot, "c:areaChart");
  // Pies and doughnuts become pies (OratorStudio draws no doughnuts).
  const pie = child(plot, "c:pieChart") ?? child(plot, "c:doughnutChart") ?? child(plot, "c:pie3DChart");
  const chart = bar ?? line ?? pie;
  if (!chart || kinds.length !== 1) {
    const kind = (kinds[0] ?? "unknown").replace(/^c:/, "").replace(/Chart$/, "").replace(/3D$/, " 3D");
    return `${kinds.length > 1 ? "combination" : kind} chart`;
  }
  const cache = (el: El | undefined) =>
    descendants(el, "c:pt")
      .sort((a, b) => Number(a.attrs.idx) - Number(b.attrs.idx))
      .map((pt) => child(pt, "c:v")?.text ?? "");
  const series = kids(chart, "c:ser").map((ser, i) => ({
    name: cache(child(ser, "c:tx"))[0] || `Series ${i + 1}`,
    values: cache(child(ser, "c:val")).map((v) => Number(v) || 0),
  }));
  const labels = cache(child(kids(chart, "c:ser")[0], "c:cat"));
  const stacked = /stacked/i.test(child(bar, "c:grouping")?.attrs.val ?? "");
  const across = child(bar, "c:barDir")?.attrs.val === "bar";
  const kind = pie ? "pie" : bar ? (stacked && kids(bar, "c:ser").length > 1 ? "stacked" : across ? "hbar" : "bar") : "line";
  // PowerPoint draws bars across from the bottom up unless the category axis is reversed ("maxMin"): with
  // its default, the last category is at the top. Keep the order as it was seen, top to bottom.
  const orientation = child(child(plot, "c:catAx"), "c:scaling");
  const bottomUp = across && child(orientation, "c:orientation")?.attrs.val !== "maxMin";
  if (bottomUp) {
    labels.reverse();
    for (const s of series) s.values.reverse();
  }
  return {
    id: newId("b"),
    type: "chart",
    chart: kind,
    labels: labels.length ? labels : (series[0]?.values ?? []).map((_, i) => String(i + 1)),
    series: pie ? series.slice(0, 1) : series,
    // Horizontal stacked bars stay horizontal; horizontal bars keep the deck's order.
    ...(kind === "stacked" && across ? { horizontal: true } : {}),
    ...(kind === "hbar" ? { keepOrder: true } : {}),
    alt: "",
    // Where it came from, shown under the chart; that its spreadsheet isn't linked is a note for the author (the import report), not for the room.
    source: `Imported from ${fileName}`,
  };
}

interface Ctx {
  pkg: Package;
  rels: ReturnType<Package["rels"]>;
  fileName: string;
  assets: Map<string, ImportedAsset>;
  titles: string[];
  items: Item[];
  unconverted: string[];
  converted: Record<string, number>;
  decorative: number;
  missingAlt: number;
}

function count(ctx: Ctx, kind: string) {
  ctx.converted[kind] = (ctx.converted[kind] ?? 0) + 1;
}

function imageAsset(ctx: Ctx, rId: string | undefined): { id: string } | string {
  const rel = rId ? ctx.rels.get(rId) : undefined;
  if (!rel) return "image with a missing file";
  if (rel.external) return "linked image (not embedded in the file)";
  const ext = rel.target.slice(rel.target.lastIndexOf(".") + 1).toLowerCase();
  const mime = MIME[ext];
  if (!mime) return `${ext.toUpperCase()} image (format not supported in browsers)`;
  const existing = ctx.assets.get(rel.target);
  if (existing) return { id: existing.id };
  const bytes = ctx.pkg.bytes(rel.target);
  if (!bytes) return "image with a missing file";
  const asset = { id: newId("a"), mime, bytes, name: rel.target.slice(rel.target.lastIndexOf("/") + 1) };
  ctx.assets.set(rel.target, asset);
  return { id: asset.id };
}

function walk(ctx: Ctx, el: El, place: Place) {
  switch (el.name) {
    case "p:grpSp": {
      const inner = groupPlace(el, place);
      for (const c of el.children) walk(ctx, c, inner);
      return;
    }
    case "mc:AlternateContent": {
      // Prefer the fallback when it is a picture (e.g. an embedded object's preview image).
      const fb = child(el, "mc:Fallback");
      const choice = child(el, "mc:Choice");
      const use = fb && descendants(fb, "p:pic").length ? fb : choice ?? fb;
      for (const c of use?.children ?? []) walk(ctx, c, place);
      return;
    }
    case "p:sp": {
      const ph = placeholderType(el);
      const txBody = child(el, "p:txBody");
      const paras = paragraphs(txBody);
      const box = xfrmRect(path(el, "p:spPr", "a:xfrm"), place) ?? PH_RECT[ph ?? ""] ?? { x: 0.05, y: 0.25, w: 0.9, h: 0.6 };
      if (paras.length === 0) {
        if (filled(el)) ctx.items.push({ kind: "shape", box });
        else if (!ph) ctx.decorative++;
        return;
      }
      if (ph === "title" || ph === "ctrTitle") {
        ctx.titles.push(paras.map((p) => p.text).join(" "));
        return;
      }
      if (["dt", "ftr", "sldNum", "hdr"].includes(ph ?? "")) return;
      const look = textLook(txBody);
      ctx.items.push({ kind: "text", box, paras, size: look.size || (ph === "subTitle" ? 24 : 18), bold: look.bold, caps: look.caps, ph, filled: filled(el) });
      if (filled(el)) ctx.items.push({ kind: "shape", box });
      return;
    }
    case "p:pic": {
      const cNvPr = path(el, "p:nvPicPr", "p:cNvPr");
      const blip = descendants(child(el, "p:blipFill"), "a:blip")[0];
      const rId = blip?.attrs["r:embed"];
      const res = imageAsset(ctx, rId);
      if (typeof res === "string") {
        ctx.unconverted.push(res);
        return;
      }
      const alt = (cNvPr?.attrs.descr ?? "").trim();
      const box = xfrmRect(path(el, "p:spPr", "a:xfrm"), place) ?? { x: 0.3, y: 0.3, w: 0.4, h: 0.4 };
      ctx.items.push({ kind: "pic", box, key: ctx.rels.get(rId ?? "")?.target ?? res.id, block: { id: newId("b"), type: "image", src: `asset:${res.id}`, alt } });
      return;
    }
    case "p:graphicFrame": {
      const data = path(el, "a:graphic", "a:graphicData");
      const uri = data?.attrs.uri ?? "";
      const box = xfrmRect(child(el, "p:xfrm"), place) ?? { x: 0.1, y: 0.25, w: 0.8, h: 0.6 };
      if (uri.endsWith("/table")) {
        const rows = kids(child(data, "a:tbl"), "a:tr").map((tr) =>
          kids(tr, "a:tc").map((tc) => paragraphs(child(tc, "a:txBody")).map((p) => p.text).join(" ")),
        );
        if (!rows.length) return;
        ctx.items.push({ kind: "block", box, block: { id: newId("b"), type: "table", header: rows[0], rows: rows.slice(1) } });
      } else if (uri.endsWith("/chart")) {
        const rel = ctx.rels.get(child(data, "c:chart")?.attrs["r:id"] ?? "");
        const res = rel ? chartFrom(ctx.pkg, rel.target, ctx.fileName) : "chart with a missing part";
        if (typeof res === "string") ctx.unconverted.push(res);
        else {
          // Keep the chart's alt text from PowerPoint (Format > Alt Text).
          res.alt = (path(el, "p:nvGraphicFramePr", "p:cNvPr")?.attrs.descr ?? "").trim();
          ctx.items.push({ kind: "block", box, block: res });
        }
      } else if (uri.endsWith("/diagram")) {
        ctx.unconverted.push("SmartArt diagram");
      } else if (uri.endsWith("/ole")) {
        ctx.unconverted.push("embedded object");
      } else {
        ctx.unconverted.push("unsupported graphic");
      }
      return;
    }
    case "p:cxnSp":
      ctx.decorative++;
      return;
    case "p:contentPart":
      ctx.unconverted.push("ink drawing");
      return;
    default:
      return;
  }
}

function notesText(pkg: Package, rels: ReturnType<Package["rels"]>): string {
  const rel = [...rels.values()].find((r) => r.type === "notesSlide");
  if (!rel) return "";
  const tree = path(pkg.xml(rel.target), "p:cSld", "p:spTree");
  const body = kids(tree, "p:sp").find((sp) => placeholderType(sp) === "body");
  return paragraphs(child(body, "p:txBody"))
    .map((p) => p.text)
    .join("\n");
}

export function importPptx(bytes: Uint8Array, fileName = "presentation.pptx"): ImportResult {
  const pkg = new Package(bytes);
  if (!pkg.has("ppt/presentation.xml")) throw new Error("This file is not a PowerPoint presentation.");
  const presXml = pkg.xml("ppt/presentation.xml");
  const presRels = pkg.rels("ppt/presentation.xml");
  const ids = kids(path(presXml, "p:sldIdLst"), "p:sldId");
  const slidePaths = ids.map((s) => presRels.get(s.attrs["r:id"])?.target).filter((p): p is string => Boolean(p && pkg.has(p)));
  const size = child(presXml, "p:sldSz");
  const W = Number(size?.attrs.cx) || 12192000;
  const H = Number(size?.attrs.cy) || 6858000;
  const onSlide: Place = (x, y, w, h) => ({ x: x / W, y: y / H, w: w / W, h: h / H });

  const assets = new Map<string, ImportedAsset>();
  const converted: Record<string, number> = {};

  // First, every slide's pieces; then what repeats across the deck; then each slide's arrangement.
  const read = slidePaths.map((sp) => {
    const sld = pkg.xml(sp)!;
    const ctx: Ctx = { pkg, rels: pkg.rels(sp), fileName, assets, titles: [], items: [], unconverted: [], converted, decorative: 0, missingAlt: 0 };
    for (const el of path(sld, "p:cSld", "p:spTree")?.children ?? []) walk(ctx, el, onSlide);
    return { sld, ctx };
  });
  const repeated = repeatedAcross(read.map((r) => r.ctx.items));

  const narrative: Slide[] = [];
  const backup: Slide[] = [];
  const reports: SlideReport[] = [];
  const unconvertedAll: { slide: number; what: string }[] = [];
  const kinds: Record<string, SlideKind> = {};
  const kickers: Record<string, string> = {};
  const dropped = { repeated: 0, icons: 0, backgrounds: 0 };
  let missingAlt = 0;
  let animations = 0;
  let decorative = 0;
  let scoreSum = 0;

  read.forEach(({ sld, ctx }, i) => {
    const number = i + 1;
    const hidden = sld.attrs.show === "0";
    if (child(sld, "p:timing") && descendants(child(sld, "p:timing"), "p:par").length) animations++;
    const a = arrange(ctx.items, { number, count: read.length, repeated, titles: ctx.titles });
    for (const k of Object.keys(dropped) as (keyof typeof dropped)[]) dropped[k] += a.dropped[k];
    for (const b of a.blocks) {
      converted[b.type] = (converted[b.type] ?? 0) + 1;
      if (b.type === "image" && !b.alt) ctx.missingAlt++;
    }

    const notes: string[] = ctx.unconverted.map((u) => `Not converted: ${u}. Recreate it or add an image of it.`);
    if (a.claimSource === "inferred") notes.unshift("No title box in the original; the headline was taken from the largest text near the top. Confirm it.");
    if (a.claimSource === "none") notes.unshift("No headline found in the original. Write one for this page.");

    // A knowledge check takes its answer from the speaker notes ("Answer: B. Why…"). The author wrote that answer
    // in their own deck, so it comes in approved (product owner, December 10: a 30-song quiz meant 30 ticks);
    // a check whose notes give no answer still waits for one to be marked and approved in Pages.
    const notesNow = notesText(pkg, ctx.rels);
    for (const b of a.blocks) {
      if (b.type !== "poll" || !b.check) continue;
      const m = notesNow.match(/\banswer\s*[:\-]\s*([A-L])\b[.):]?\s*([^\n]*)\n?([\s\S]*)/i);
      const at = m ? m[1].toUpperCase().charCodeAt(0) - 65 : -1;
      if (at >= 0 && at < b.options.length) b.check = { ...b.check, correct: at, explanation: (m![3] || m![2] || "").trim().split(/\n\s*\n/)[0].slice(0, 600), approved: true };
    }
    const slide: Slide = {
      id: newId("s"),
      claim: a.claim,
      intent: a.kind === "poll" ? "decide" : "inform",
      blocks: a.blocks,
      notes: notesText(pkg, ctx.rels),
      flags: {},
      ...(notes.length ? { importNotes: notes } : {}),
    };
    kinds[slide.id] = a.kind;
    if (a.kicker) kickers[slide.id] = a.kicker;
    (hidden ? backup : narrative).push(slide);

    const total = a.blocks.length + ctx.unconverted.length;
    const share = total === 0 ? 1 : a.blocks.length / total;
    scoreSum += Math.max(0, share - (a.claimSource === "none" ? 0.25 : 0));
    missingAlt += ctx.missingAlt;
    decorative += ctx.decorative;
    ctx.unconverted.forEach((what) => unconvertedAll.push({ slide: number, what }));
    reports.push({ number, claim: a.claim, claimSource: a.claimSource, hidden, converted: a.blocks.length, unconverted: ctx.unconverted, kind: a.kind });
  });

  // Keep only the pictures still used (logos and icons that were left out are not stored).
  const usedAssets = new Set([...narrative, ...backup].flatMap((s) => s.blocks.flatMap((b) => (b.type === "image" ? [b.src.replace(/^asset:/, "")] : []))));
  const firstSlide = narrative[0]?.claim;
  const coreTitle = path(pkg.xml("docProps/core.xml"), "dc:title")?.text.trim();
  const baseName = fileName.replace(/\.pptx$/i, "");
  const fileLike = (t?: string) => !t || t === baseName || /_/.test(t) || /^presentation\d*$/i.test(t);
  return {
    title: (!fileLike(coreTitle) ? coreTitle : "") || firstSlide || baseName,
    docTitle: !fileLike(coreTitle) ? coreTitle ?? "" : "",
    author: path(pkg.xml("docProps/core.xml"), "dc:creator")?.text.trim() ?? "",
    created: (path(pkg.xml("docProps/core.xml"), "dcterms:modified") ?? path(pkg.xml("docProps/core.xml"), "dcterms:created"))?.text.trim() ?? "",
    narrative,
    backup,
    kinds,
    kickers,
    assets: [...assets.values()].filter((x) => usedAssets.has(x.id)),
    report: {
      fileName,
      slideCount: reports.length,
      hiddenCount: backup.length,
      score: reports.length ? Math.round((scoreSum / reports.length) * 100) : 0,
      cleanSlides: [...narrative, ...backup].filter((s) => !s.importNotes).length,
      converted,
      unconverted: unconvertedAll,
      imagesMissingAlt: missingAlt,
      animationsDropped: animations,
      decorativeDropped: decorative,
      repeatsDropped: dropped.repeated,
      iconsDropped: dropped.icons,
      backgroundsDropped: dropped.backgrounds,
      slides: reports,
    },
  };
}
