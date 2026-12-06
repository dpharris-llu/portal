// Build project-elevate.docx from project-elevate.md, with Word styles defined
// in the file (Normal, Heading 1 and 2, Component title, Persona list, a navy
// table header), the logo and the architecture graphic. Run: node build-docx.cjs
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType,
  ShadingType, AlignmentType, BorderStyle, HeadingLevel, LineRuleType, LevelFormat, PageBreak,
} = require("docx");

const dir = __dirname;
const SRC = process.argv[2] || "project-elevate.md";
const OUT = process.argv[3] || SRC.replace(/\.md$/, ".docx");
const md = fs.readFileSync(path.join(dir, SRC), "utf8").split("\n");
const NAVY = "0B2D55", TEAL = "0E7C86", INK = "1B2430", LINE = "C9D3DE";
const FONT = "Calibri";
const BODY = 22; // half-points: 11 pt
const PAGE_W = 12240, MARGIN = 1080, TEXT_W = PAGE_W - 2 * MARGIN; // US Letter, 0.75 inch margins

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
    : first === "Document" ? [2000, TEXT_W - 5200, 1600, 1600]
    : first === "Dimension" && n === 3 ? [3600, 1000, TEXT_W - 4600]
    : first === "Dimension" ? [2600, TEXT_W - 2600]
    : first === "Role" && n === 5 ? [2700, 1800, 2100, 1300, TEXT_W - 7900]
    : first === "Role" ? [3300, 2400, 2400, TEXT_W - 8100]
    : first === "Phase" ? [2600, 3800, TEXT_W - 6400]
    : first === "Capability" ? [2200, TEXT_W - 4600, 2400]
    : first === "Component" ? [4680, 1800, 1800, 1800]
    : first === "Persona" ? [3200, TEXT_W - 4800, 1600]
    : first === "Group" ? [TEXT_W - 3600, 1800, 1800]
    : first === "Date" ? [2400, TEXT_W - 5000, 2600]
    : first === "Month" ? [2600, TEXT_W - 2600]
    : first === "Due" ? [2000, TEXT_W - 2000]
    : first === "Risk" && n === 3 ? [3200, TEXT_W - 5000, 1800]
    : first === "Measure" ? [2000, TEXT_W - 5200, 3200]
    : first === "Risk" ? [4400, TEXT_W - 4400]
    : first === "Team" && n === 4 ? [1700, 2300, 2000, TEXT_W - 6000]
    : first === "Forum" ? [2300, 2000, TEXT_W - 6300, 2000]
    : first === "Class" ? [1500, 4300, TEXT_W - 5800]
    : first === "Decision" ? [4000, 2200, TEXT_W - 6200]
    : first === "Level" ? [2200, 2800, TEXT_W - 5000]
    : first === "Participant" ? [3400, TEXT_W - 3400]
    : first === "Aspect" ? [4200, TEXT_W - 4200]
    : first === "Elevate product governance" ? [5040, 5040]
    : first === "#" ? [600, 3000, TEXT_W - 3600]
    : first === "Commitment" ? [2600, TEXT_W - 2600]
    : first === "Area" && n === 2 ? [3000, TEXT_W - 3000]
    : first === "Area" ? [2600, 900, TEXT_W - 3500]
    : first === "Table" ? [3600, 2600, TEXT_W - 6200]
    : first === "Based" && n === 3 ? [3600, 2400, TEXT_W - 6000]
    : first === "Based" ? [3000, 2000, 2540, 2540]
    : first === "By team" ? [3000, 2000, 2540, 2540]
    : first === "Product team" ? [2700, 3000, TEXT_W - 5700]
    : first === "Option" ? [2400, 2700, 2700, TEXT_W - 7800]
    : first === "Field" ? [2600, TEXT_W - 2600]
    : first === "Measure" && n === 2 ? [5400, TEXT_W - 5400]
    : first === "Question" ? [3900, 2060, 2060, TEXT_W - 8020]
    : first === "Artifact" ? [2500, 3700, TEXT_W - 6200]
    : first === "Part" ? [3000, TEXT_W - 3000]
    : first === "Library" ? [2600, TEXT_W - 2600]
    : first === "Deliverable" ? [3400, 2000, TEXT_W - 5400]
    : first === "Layer" ? [2800, TEXT_W - 2800]
    : first === "Tier" ? [1100, 2300, TEXT_W - 3400]
    : first === "Severity" ? [1100, TEXT_W - 4600, 1600, 1900]
    : first === "Element" ? [2100, TEXT_W - 5700, 1700, 1900]
    : first === "Situation" ? [3400, TEXT_W - 3400]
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

// Each team: [dark for primary work, light for preparation and ramp-up]
const TEAM = { "Mission": [NAVY, "C9D5E6"], "Technical": [TEAL, "B9DDE0"], "Quality and Safety": ["D9901F", "F6DDB4"], "Product": ["3F6FAE", "C9D8EE"], "Implementation": ["4E8B3A", "CFE3C6"], "Go/No-Go gates": ["5A2A82", "E2D6EC"] };
function gantt(rows) {
  const n = rows[0].length;
  const monthW = 560, firstW = 3160, lastW = TEXT_W - firstW - monthW * (n - 2);
  const widths = [firstW, ...Array(n - 2).fill(monthW), lastW];
  const thin = { style: BorderStyle.SINGLE, size: 2, color: LINE };
  const borders = { top: thin, bottom: thin, left: thin, right: thin };
  let color = NAVY, light = "C9D5E6";
  const out = rows.map((r, ri) => {
    const head = ri === 0;
    const teamRow = !head && /^\*\*.+\*\*$/.test(r[0]);
    if (teamRow) [color, light] = TEAM[r[0].slice(2, -2)] || [NAVY, "C9D5E6"];
    return new TableRow({ tableHeader: head, cantSplit: true, children: r.map((c, i) => {
      const dark = c === "=" || c.startsWith("= ") || c.startsWith("◆");
      const lite = c === "-" || c.startsWith("- ");
      const fill = head ? NAVY : teamRow ? "EEF2F6" : dark && i > 0 ? color : lite && i > 0 ? light : undefined;
      const txt = (c === "=" || c === "-") ? "" : (c.startsWith("= ") || c.startsWith("- ")) ? c.slice(2) : (c.startsWith("◆") && i < n - 1 ? "◆" : c);
      const style = head ? "TableHeader" : teamRow ? "TableFirstColumn" : "TableText";
      const runColor = (fill === color && !head && !teamRow) ? "FFFFFF" : undefined;
      return new TableCell({
        width: { size: widths[i], type: WidthType.DXA }, borders,
        shading: fill ? { type: ShadingType.CLEAR, color: "auto", fill } : undefined,
        margins: { top: 40, bottom: 40, left: 80, right: 80 },
        verticalAlign: "center",
        children: [new Paragraph({ style, keepNext: head || teamRow, alignment: (i > 0 && i < n - 1) ? AlignmentType.CENTER : AlignmentType.LEFT,
          children: txt.startsWith("**") ? [new TextRun({ text: txt.slice(2, -2), bold: true, color: teamRow ? color : undefined })]
            : [new TextRun({ text: txt, color: runColor, size: 18 })] })],
      });
    }) });
  });
  return new Table({ width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: widths, rows: out });
}
const children = [];
const bullet = (text) => new Paragraph({ numbering: { reference: "bullets", level: 0 }, style: "Normal", spacing: { after: 60 }, children: runs(text) });
for (let i = 0; i < md.length; i++) {
  const l = md[i];
  if (!l.trim()) continue;
  let m;
  if ((m = /^!\[(.*?)\]\((.*?)\)/.exec(l))) {
    children.push(image(m[2], m[2].includes("logo") ? 4.6 : 7.0, m[1]));
  } else if (l.startsWith("# ")) {
    children.push(new Paragraph({ heading: HeadingLevel.TITLE, children: runs(l.slice(2)) }));
  } else if (l.startsWith("#### ")) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: runs(l.slice(5)) }));
  } else if (l.startsWith("### ")) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: runs(l.slice(4)) }));
  } else if (l.startsWith("## ")) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs(l.slice(3)) }));
  } else if (l.trim() === "<!-- page break -->") {
    children.push(new Paragraph({ children: [new PageBreak()] }));
  } else if (l.trim() === "<!-- gantt -->") {
    const rows = [];
    i++;
    while (i < md.length && md[i].startsWith("|")) {
      const cells = md[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
      i++;
    }
    i--;
    children.push(gantt(rows));
    children.push(new Paragraph({ spacing: { before: 0, after: 0 }, children: [] }));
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
  } else if (/^<!--.*-->$/.test(l.trim())) {
    // other comments are markers for generated content; skip them
  } else if (l.startsWith("- ")) {
    children.push(bullet(l.slice(2)));
  } else if (/^\*\*[^*]+\*\*$/.test(l.trim())) {
    children.push(new Paragraph({ style: "ComponentTitle", children: [new TextRun(l.trim().slice(2, -2))] }));
  } else if (l.startsWith("*First roll-out personas:*")) {
    children.push(new Paragraph({ style: "PersonaList", children: runs(l) }));
  } else {
    const nextLine = md.slice(i + 1).find(x => x.trim() !== "" && !/^<!--.*-->$/.test(x.trim())) || "";
    children.push(new Paragraph({ style: "Normal", keepNext: nextLine.startsWith("|") || /^\*\*[^*]+\*\*$/.test(nextLine.trim()), children: runs(l) }));
  }
}

const doc = new Document({
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 360, hanging: 260 } } } }] }] },
  creator: "Project Elevate",
  title: (md.find((l) => l.startsWith("# ")) || "# Project Elevate").slice(2),
  styles: {
    default: {
      document: { run: { font: FONT, size: BODY, color: INK }, paragraph: { spacing: { after: 120, line: 276 } } },
      heading1: {
        run: { font: FONT, size: 30, bold: true, color: NAVY },
        paragraph: { spacing: { before: 360, after: 120 }, keepNext: true,
          border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: TEAL, space: 4 } } },
      },
      title: {
        run: { font: FONT, size: 40, bold: true, color: NAVY },
        paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 120, after: 240 }, keepNext: true },
      },
      heading3: {
        run: { font: FONT, size: BODY, bold: true, color: TEAL },
        paragraph: { spacing: { before: 200, after: 60 }, keepNext: true },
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
  fs.writeFileSync(path.join(dir, OUT), buf);
  console.log("Wrote " + OUT);
});
