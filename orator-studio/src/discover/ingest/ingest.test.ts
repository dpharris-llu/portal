// Fixtures are made up: fictional authors, papers and numbers.
import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "fflate";
import { readDocx, readPptx, readXlsx, decode } from "@/documents/office";
import { parseBibtex, parseLibrary, parseRis } from "../library";
import { contextFor, estimateBatch, ingestPrompt, verifyIngest } from "@/ai/ingest";
import { localBackend } from "@/knowledge/backend";
import { repo } from "@/knowledge/repo";
import { openAlexAuthorsUrl, parseAuthors, parseOpenAlex } from "@/find/openalex";

const zip = (files: Record<string, string>) => zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])));

describe("Office files", () => {
  it("reads a Word document into sections at its headings", () => {
    const p = (t: string, style?: string) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}<w:r><w:t>${t}</w:t></w:r></w:p>`;
    const doc = readDocx(zip({ "word/document.xml": `<w:document><w:body>${p("Walking &amp; rest", "Title")}${p("An opening thought about rest.")}${p("Methods", "Heading1")}${p("We asked 40 imaginary pastors.")}<w:p><w:r><w:t xml:space="preserve">Rest </w:t></w:r><w:r><w:t>matters.</w:t></w:r></w:p></w:body></w:document>` }));
    expect(doc.pages).toHaveLength(2);
    expect(doc.labels[1]).toBe("Section 1: Walking & rest");
    expect(doc.labels[2]).toBe("Section 2: Methods");
    expect(doc.pages[1].text).toContain("We asked 40 imaginary pastors.\nRest matters.");
  });

  it("reads slides in the presentation's order, with speaker notes", () => {
    const slide = (t: string) => `<p:sld><a:p><a:r><a:t>${t}</a:t></a:r></a:p></p:sld>`;
    const deck = readPptx(
      zip({
        "ppt/presentation.xml": `<p:presentation><p:sldIdLst><p:sldId id="256" r:id="rId3"/><p:sldId id="257" r:id="rId2"/></p:sldIdLst></p:presentation>`,
        "ppt/_rels/presentation.xml.rels": `<Relationships><Relationship Id="rId2" Target="slides/slide1.xml"/><Relationship Id="rId3" Target="slides/slide2.xml"/></Relationships>`,
        "ppt/slides/slide1.xml": slide("Second in order"),
        "ppt/slides/slide2.xml": slide("Sabbath as resistance"),
        "ppt/slides/_rels/slide2.xml.rels": `<Relationships><Relationship Id="rId1" Target="../notesSlides/notesSlide1.xml"/></Relationships>`,
        "ppt/notesSlides/notesSlide1.xml": `<p:notes><a:p><a:r><a:t>Tell the story of the tired nurse.</a:t></a:r></a:p><a:p><a:r><a:t>1</a:t></a:r></a:p></p:notes>`,
      }),
    );
    expect(deck.labels).toEqual({ 1: "Slide 1", 2: "Slide 2" });
    expect(deck.pages[0].text).toBe("Sabbath as resistance\n\nSpeaker notes:\nTell the story of the tired nurse.");
    expect(deck.pages[1].text).toBe("Second in order");
  });

  it("reads each sheet's rows, with shared strings", () => {
    const book = readXlsx(
      zip({
        "xl/workbook.xml": `<workbook><sheets><sheet name="Results" sheetId="1" r:id="rId1"/></sheets></workbook>`,
        "xl/_rels/workbook.xml.rels": `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>`,
        "xl/sharedStrings.xml": `<sst><si><t>Group</t></si><si><t>HbA1c change</t></si><si><t>Walking</t></si></sst>`,
        "xl/worksheets/sheet1.xml": `<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>-0.4</v></c></row></sheetData></worksheet>`,
      }),
    );
    expect(book.labels[1]).toBe("Sheet: Results");
    expect(book.pages[0].text).toBe("Sheet: Results\nGroup\tHbA1c change\nWalking\t-0.4");
    expect(contextFor("full text", { "1": "Sheet: Results" })).toMatch(/spreadsheet/);
    expect(contextFor("full text", { "1": "Slide 1" })).toMatch(/slide deck/);
  });

  it("explains files it can't open", () => {
    expect(() => readDocx(new Uint8Array([1, 2, 3]))).toThrow(/current format/);
    expect(decode("&#8220;rest&#x201D; &amp; more")).toBe("“rest” & more");
  });
});

describe("reference libraries", () => {
  it("reads RIS from EndNote or Zotero", () => {
    const ris = "TY  - JOUR\nTI  - Coached walking in a made-up town\nAU  - Delgado, Maria\nAU  - Okafor, Ben\nPY  - 2021///\nJO  - Journal of Imaginary Health\nDO  - https://doi.org/10.9999/FICT.2021.7\nER  - \nTY  - BOOK\nTI  - Rest for the weary\nER  - \n";
    expect(parseRis(ris)).toEqual([
      { title: "Coached walking in a made-up town", authors: ["Delgado, Maria", "Okafor, Ben"], year: "2021", doi: "10.9999/FICT.2021.7", venue: "Journal of Imaginary Health" },
      { title: "Rest for the weary", authors: [] },
    ]);
    expect(parseLibrary(ris)).toHaveLength(2);
  });

  it("reads BibTeX with nested braces", () => {
    const bib = `@article{delgado2021,\n  title = {Coached {Walking} in a made-up town},\n  author = {Delgado, Maria and Okafor, Ben},\n  year = 2021,\n  journal = "Journal of Imaginary Health",\n  doi = {10.9999/fict.2021.7}\n}\n@comment{ignored}`;
    expect(parseBibtex(bib)).toEqual([{ title: "Coached Walking in a made-up town", authors: ["Delgado, Maria", "Okafor, Ben"], year: "2021", doi: "10.9999/fict.2021.7", venue: "Journal of Imaginary Health" }]);
  });
});

describe("reading for ingestion", () => {
  const pages = [{ page: 1, text: "Sabbath rest and burnout. We argue that weekly rest protects pastors from burnout across a long ministry." }, { page: 2, text: "Burnout scores fell by 12 points among pastors who kept a weekly day of rest." }];
  const reading = {
    citation: { title: "Sabbath rest and burnout", authors: ["M. Delgado"], year: "2018" },
    design: "cohort",
    sample: "40 pastors",
    findings: [{ text: "Burnout fell by 12 points with weekly rest.", quote: "Burnout scores fell by 12 points among pastors", page: 2 }],
    limitations: [],
    statements: [
      { text: "Weekly rest protects pastors from burnout.", quote: "weekly rest protects pastors from burnout", page: 1 },
      { text: "Rest doubles longevity.", quote: "rest doubles longevity", page: 1 },
    ],
  };

  it("asks for statements only in the author's own writing", () => {
    expect(ingestPrompt("own", "x", "text")).toMatch(/OWN writing[\s\S]*"statements"/);
    expect(ingestPrompt("collected", "x", "text")).not.toMatch(/statements/);
  });

  it("checks each statement's quote against the text", () => {
    const r = verifyIngest("own", reading, pages)!;
    expect(r.claims[0].verified).toBe(true);
    expect(r.statements!.map((s) => s.verified)).toEqual([true, false]);
    expect(verifyIngest("collected", reading, pages)!.statements).toBeUndefined();
    expect(verifyIngest("own", { nonsense: true }, pages)).toBeNull();
  });

  it("estimates at batch prices, keeping public papers apart", () => {
    const e = estimateBatch([{ kind: "own", chars: 36_000, shared: false }, { kind: "collected", chars: 3_600, shared: true }]);
    // (10,000 + 900) x $2 + 4,500 x $10 per million, halved = $0.0334
    expect(e.personal).toBeCloseTo(0.0334, 4);
    expect(e.shared).toBeGreaterThan(0);
    expect(e.shared).toBeLessThan(e.personal);
  });

  it("keeps an item: facts, the source on its topics, and confirmed statements as the author's assertions", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    const topic = await k.createTopic({ name: "Sabbath and burnout" });
    const job = await k.createIngestJob("My work");
    const [item] = await k.addIngestItems(job.id, [{ kind: "own", origin: "upload", title: "sabbath.pdf", pages, status: "read", reading: verifyIngest("own", reading, pages) }]);
    const kept = await k.keepIngested(item, { kind: "own_writing", title: "Sabbath rest and burnout" }, [{ kind: "finding", text: "Burnout fell by 12 points with weekly rest.", quote: "Burnout scores fell by 12 points among pastors", page: 2, checked: true }], {
      statements: [{ text: "Weekly rest protects pastors from burnout.", quote: "weekly rest protects pastors from burnout", page: 1, topicIds: [topic.id] }],
    });
    expect(kept.source.origin).toBe("ingested");
    expect(kept.facts.map((f) => f.kind)).toEqual(["finding", "statement"]);
    expect(kept.assertions[0]).toMatchObject({ origin: "own_writing", own_fact_id: kept.facts[1].id, topic_id: topic.id });
    const view = await k.topicView(topic.id);
    expect(view.sources.map((s) => s.id)).toEqual([kept.source.id]);
    expect((await k.ingestJob(job.id)).items[0]).toMatchObject({ status: "kept", source_id: kept.source.id });
  });

  it("adds sources worth exploring once", async () => {
    const k = repo(localBackend({ store: "memory", user: "u1" }));
    await k.addToExplore([{ title: "A cited work", ids: { openalex: "W1" } }]);
    expect(await k.addToExplore([{ title: "A cited work, again", ids: { openalex: "W1" } }, { title: "Another" }])).toHaveLength(1);
    expect(await k.listToExplore()).toHaveLength(2);
  });
});

describe("OpenAlex authors", () => {
  it("finds by ORCID or name, and keeps what each work cites", () => {
    expect(new URL(openAlexAuthorsUrl("https://api.openalex.org", "orcid 0000-0002-1825-009x")).searchParams.get("filter")).toBe("orcid:0000-0002-1825-009X");
    expect(new URL(openAlexAuthorsUrl("https://api.openalex.org", "Maria Delgado")).searchParams.get("search")).toBe("Maria Delgado");
    expect(parseAuthors({ results: [{ id: "https://openalex.org/A123", display_name: "Maria Delgado", works_count: 12, cited_by_count: 40, last_known_institutions: [{ display_name: "Imaginary University" }], topics: [{ display_name: "Rest" }] }] })).toEqual([
      { id: "A123", name: "Maria Delgado", works: 12, cited: 40, institution: "Imaginary University", topics: ["Rest"] },
    ]);
    const [w] = parseOpenAlex({ results: [{ id: "https://openalex.org/W9", title: "Rest", referenced_works: ["https://openalex.org/W1", "https://openalex.org/W2"] }] });
    expect(w.referenced).toEqual(["W1", "W2"]);
  });
});
