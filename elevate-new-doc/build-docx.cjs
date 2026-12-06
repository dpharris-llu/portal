// Build project-elevate.docx from project-elevate.md, with Word styles defined
// in the file (Normal, Heading 1 and 2, Component title, Persona list, a navy
// table header), the logo and the architecture graphic. Run: node build-docx.cjs
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType,
  ShadingType, AlignmentType, BorderStyle, HeadingLevel, LineRuleType,
} = require("docx");

const dir = __dirname;
const md = fs.readFileSync(path.join(dir, "project-elevate.md"), "utf8").split("\n");
const NAVY = "0B2D55", TEAL = "0E7C86", INK = "1B2430", LINE = "C9D3DE";
const FONT = "Calibri";
const BODY = 22; // half-points: 11 pt
const PAGE_W = 12240, MARGIN = 1440, TEXT_W = PAGE_W - 2 * MARGIN; // US Letter, 1 inch margins

// Inline marks: ***bold italic*** (persona names), **bold**, *italic*.
function runs(text, style) {
  const out = [];
  const re = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), style }));
    const t = m[0];
    if (t.startsWith("***")) out.push(new TextRun({ text: t.slice(3, -3), style: "PersonaName" }));
    else if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, style }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, style }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), style }));
  return out;
}

function image(file, widthIn, alt) {
  const buf = fs.readFileSync(path.join(dir, file));
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20); // PNG header
  const px = widthIn * 96;
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 120, line: 240, lineRule: LineRuleType.AUTO },
    children: [new ImageRun({ type: "png", data: buf, transformation: { width: px, height: Math.round(px * h / w) },
      altText: { title: alt, description: alt, name: file } })],
  });
}

function table(rows) {
  const n = rows[0].length;
  const first = rows[0][0];
  const widths = first === "Team Name" ? [1900, 2500, TEXT_W - 4400]
    : n === 3 ? [1300, 2500, TEXT_W - 3800]
    : n === 2 ? [1300, TEXT_W - 1300]
    : Array(n).fill(Math.floor(TEXT_W / n));
  const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
  const borders = { top: border, bottom: border, left: border, right: border };
  const cell = (text, i, head, keep) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA },
    borders,
    shading: head ? { type: ShadingType.CLEAR, color: "auto", fill: NAVY } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({ style: head ? "TableHeader" : (i === 0 ? "TableFirstColumn" : "TableText"), keepNext: keep, children: runs(text) })],
  });
  return new Table({
    width: { size: TEXT_W, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({ tableHeader: ri === 0, cantSplit: true, children: r.map((c, i) => cell(c, i, ri === 0, rows.length <= 8 && ri < rows.length - 1)) })),
  });
}

const children = [];
for (let i = 0; i < md.length; i++) {
  const l = md[i];
  if (!l.trim()) continue;
  let m;
  if ((m = /^!\[(.*?)\]\((.*?)\)/.exec(l))) {
    children.push(image(m[2], m[2].includes("logo") ? 4.6 : 6.5, m[1]));
  } else if (l.startsWith("### ")) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: runs(l.slice(4)) }));
  } else if (l.startsWith("## ")) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs(l.slice(3)) }));
  } else if (l.startsWith("|")) {
    const rows = [];
    while (i < md.length && md[i].startsWith("|")) {
      const cells = md[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
      i++;
    }
    i--;
    children.push(table(rows));
    children.push(new Paragraph({ spacing: { before: 0, after: 0 }, children: [] }));
  } else if (/^\*\*[^*]+\*\*$/.test(l.trim())) {
    children.push(new Paragraph({ style: "ComponentTitle", children: [new TextRun(l.trim().slice(2, -2))] }));
  } else if (l.startsWith("*First roll-out personas:*")) {
    children.push(new Paragraph({ style: "PersonaList", children: runs(l) }));
  } else {
    children.push(new Paragraph({ style: "Normal", children: runs(l) }));
  }
}

const doc = new Document({
  creator: "Project Elevate",
  title: "Project Elevate",
  styles: {
    default: {
      document: { run: { font: FONT, size: BODY, color: INK }, paragraph: { spacing: { after: 120, line: 276 } } },
      heading1: {
        run: { font: FONT, size: 30, bold: true, color: NAVY },
        paragraph: { spacing: { before: 360, after: 120 }, keepNext: true,
          border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: TEAL, space: 4 } } },
      },
      heading2: {
        run: { font: FONT, size: 25, bold: true, color: NAVY },
        paragraph: { spacing: { before: 240, after: 80 }, keepNext: true },
      },
    },
    paragraphStyles: [
      { id: "ComponentTitle", name: "Component Title", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: BODY, bold: true, color: NAVY }, paragraph: { spacing: { before: 200, after: 40 }, keepNext: true } },
      { id: "PersonaList", name: "Persona List", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: BODY - 4, color: TEAL }, paragraph: { spacing: { before: 40, after: 120 } } },
      { id: "TableHeader", name: "Table Header", basedOn: "Normal", quickFormat: true,
        run: { font: FONT, size: BODY - 2, bold: true, color: "FFFFFF" }, paragraph: { spacing: { before: 0, after: 0 } } },
      { id: "TableText", name: "Table Text", basedOn: "Normal", quickFormat: true,
        run: { font: FONT, size: BODY - 2 }, paragraph: { spacing: { before: 0, after: 0 } } },
      { id: "TableFirstColumn", name: "Table First Column", basedOn: "TableText", quickFormat: true,
        run: { font: FONT, size: BODY - 2, bold: true, color: NAVY }, paragraph: { spacing: { before: 0, after: 0 } } },
    ],
    characterStyles: [
      { id: "PersonaName", name: "Persona Name", basedOn: "DefaultParagraphFont", quickFormat: true,
        run: { font: FONT, size: BODY - 4, bold: true, italics: true, color: NAVY } },
    ],
  },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: 15840 }, margin: { top: 1080, bottom: 1080, left: MARGIN, right: MARGIN } } },
    children,
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(path.join(dir, "project-elevate.docx"), buf);
  console.log("Wrote project-elevate.docx");
});
