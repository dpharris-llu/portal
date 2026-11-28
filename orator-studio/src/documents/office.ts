/**
 * Text from Word, PowerPoint and Excel files (.docx, .pptx, .xlsx) for
 * reading into the Body of Knowledge (F-143). Each is a zip of XML parts; the
 * text is taken as written and split into numbered parts with labels, so a
 * quote can be cited and checked like a page of a PDF:
 *  - Word: sections at each heading (or every few thousand characters), "Section 3: Methods"
 *  - PowerPoint: one part per slide, with its speaker notes, "Slide 7"
 *  - Excel: one part per sheet, rows as tab-separated lines, "Sheet: Results"
 * The older binary formats (.doc, .ppt, .xls) aren't read: save them in the
 * newer format first.
 */
import { strFromU8, unzipSync } from "fflate";
import type { PaperPage } from "@/evidence/text";

export type OfficeDoc = { pages: PaperPage[]; labels: Record<number, string>; kind: "docx" | "pptx" | "xlsx"; context?: string };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
export const decode = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITIES[e] ?? m));

/** Text runs of one XML element kind (w:t, a:t, t), joined. */
const runs = (xml: string, tag: string) => [...xml.matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)</${tag}>`, "g"))].map((m) => decode(m[1])).join("");
const blocks = (xml: string, tag: string) => [...xml.matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>[\\s\\S]*?</${tag}>`, "g"))].map((m) => m[0]);
const tidy = (s: string) => s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();

type Files = Record<string, Uint8Array>;
function open(bytes: Uint8Array): Files {
  try {
    return unzipSync(bytes);
  } catch {
    throw new Error("This file couldn't be opened. Word, PowerPoint and Excel files need to be in the current format (.docx, .pptx, .xlsx); save older files in that format first.");
  }
}
const text = (f: Files, path: string) => (f[path] ? strFromU8(f[path]) : "");
const num = (p: string) => Number(/(\d+)\.xml$/.exec(p)?.[1] ?? 0);

/** Word: paragraphs in order, split into sections at headings, or every ~4,000 characters. */
export function readDocx(bytes: Uint8Array): OfficeDoc {
  const f = open(bytes);
  const xml = text(f, "word/document.xml");
  if (!xml) throw new Error("This isn't a Word document (.docx).");
  const pages: PaperPage[] = [];
  const labels: Record<number, string> = {};
  let cur: string[] = [];
  let heading = "";
  const flush = () => {
    const body = tidy(cur.join("\n"));
    if (body) {
      const n = pages.length + 1;
      labels[n] = heading ? `Section ${n}: ${heading.slice(0, 60)}` : `Section ${n}`;
      pages.push({ page: n, text: heading ? `${labels[n]}\n${body}` : body });
    }
    cur = [];
  };
  for (const p of blocks(xml, "w:p")) {
    const t = tidy(runs(p.replace(/<w:tab\/>/g, "<w:t> </w:t>").replace(/<w:br\/>/g, "<w:t>\n</w:t>"), "w:t"));
    if (!t) continue;
    const isHeading = /<w:pStyle w:val="(Heading|Title)\w*"/i.test(p);
    if (isHeading || cur.join("\n").length > 4000) {
      flush();
      heading = isHeading ? t : heading;
      if (isHeading) continue;
    }
    cur.push(t);
  }
  flush();
  if (!pages.length) throw new Error("No text was found in this Word document.");
  // The heading line starts each section's text, as section pages from PubMed Central do.
  return { pages, labels, kind: "docx" };
}

/** PowerPoint: one part per slide, in order, with the speaker notes after the slide's text. */
export function readPptx(bytes: Uint8Array): OfficeDoc {
  const f = open(bytes);
  const slides = Object.keys(f).filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p)).sort((a, b) => num(a) - num(b));
  if (!slides.length) throw new Error("This isn't a PowerPoint file (.pptx).");
  // Slide order comes from the presentation's list when it's there.
  const pres = text(f, "ppt/presentation.xml");
  const rels = text(f, "ppt/_rels/presentation.xml.rels");
  const target = new Map([...rels.matchAll(/<Relationship [^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g)].map((m) => [m[1], `ppt/${m[2].replace(/^\.?\//, "")}`]));
  const ordered = [...pres.matchAll(/<p:sldId [^>]*r:id="([^"]+)"/g)].map((m) => target.get(m[1])).filter((p): p is string => Boolean(p && f[p]));
  const list = ordered.length ? ordered : slides;
  const pages: PaperPage[] = [];
  const labels: Record<number, string> = {};
  list.forEach((path, i) => {
    const n = i + 1;
    const body = blocks(text(f, path), "a:p").map((p) => tidy(runs(p, "a:t"))).filter(Boolean).join("\n");
    const relXml = text(f, path.replace(/slides\/(slide\d+\.xml)$/, "slides/_rels/$1.rels"));
    const notesPath = /Target="\.\.\/notesSlides\/(notesSlide\d+\.xml)"/.exec(relXml)?.[1];
    const notes = notesPath
      ? blocks(text(f, `ppt/notesSlides/${notesPath}`), "a:p").map((p) => tidy(runs(p, "a:t"))).filter((t) => t && !/^\d+$/.test(t)).join("\n")
      : "";
    const all = [body, notes ? `Speaker notes:\n${notes}` : ""].filter(Boolean).join("\n\n");
    if (!all) return;
    labels[n] = `Slide ${n}`;
    pages.push({ page: n, text: all });
  });
  if (!pages.length) throw new Error("No text was found on these slides.");
  return { pages, labels, kind: "pptx", context: "This is a slide deck with speaker notes; each [[Page N]] is slide N. Quote the slide's words or the notes exactly." };
}

/** Excel: one part per sheet, each row a line of tab-separated cells (up to 2,000 rows a sheet). */
export function readXlsx(bytes: Uint8Array): OfficeDoc {
  const f = open(bytes);
  const wb = text(f, "xl/workbook.xml");
  if (!wb) throw new Error("This isn't an Excel workbook (.xlsx).");
  const shared = blocks(text(f, "xl/sharedStrings.xml"), "si").map((si) => runs(si, "t"));
  const rels = text(f, "xl/_rels/workbook.xml.rels");
  const target = new Map([...rels.matchAll(/<Relationship [^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g)].map((m) => [m[1], m[2].startsWith("/") ? m[2].slice(1) : `xl/${m[2]}`]));
  const sheets = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)].map((m) => ({ name: decode(m[1]), path: target.get(m[2]) ?? "" }));
  const pages: PaperPage[] = [];
  const labels: Record<number, string> = {};
  for (const s of sheets) {
    const xml = text(f, s.path);
    const rows = blocks(xml, "row").slice(0, 2000).map((row) =>
      blocks(row, "c")
        .map((c) => {
          const t = /\st="(\w+)"/.exec(c.slice(0, c.indexOf(">")))?.[1];
          const v = /<v>([^<]*)<\/v>/.exec(c)?.[1];
          if (t === "s" && v !== undefined) return shared[Number(v)] ?? "";
          if (t === "inlineStr") return runs(c, "t");
          return v !== undefined ? decode(v) : "";
        })
        .join("\t")
        .replace(/\t+$/, ""),
    );
    const body = rows.filter((r) => r.trim()).join("\n");
    if (!body) continue;
    const n = pages.length + 1;
    labels[n] = `Sheet: ${s.name}`;
    pages.push({ page: n, text: `${labels[n]}\n${body}` });
  }
  if (!pages.length) throw new Error("No cells with values were found in this workbook.");
  return { pages, labels, kind: "xlsx", context: "This is a spreadsheet; each [[Page N]] is one sheet, one row per line, cells separated by tabs. Findings are what the cells show, with their labels; quote a row's cells exactly. Do not compute new figures." };
}

export const OFFICE_ACCEPT = ".docx,.pptx,.xlsx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Any supported file by its name: PDF pages, or an Office file's parts. */
export async function readAnyDocument(file: File): Promise<{ pages: PaperPage[]; labels: Record<number, string>; context?: string }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = /\.(\w+)$/.exec(file.name.toLowerCase())?.[1] ?? "";
  if (ext === "docx") return readDocx(bytes);
  if (ext === "pptx") return readPptx(bytes);
  if (ext === "xlsx") return readXlsx(bytes);
  if (ext === "doc" || ext === "ppt" || ext === "xls") throw new Error(`.${ext} is an older format: save it as .${ext}x first.`);
  const { readPdf } = await import("./pdf");
  const { paperPages } = await import("@/evidence/text");
  return { pages: paperPages(await readPdf(bytes)), labels: {} };
}
