import { describe, expect, it } from "vitest";
import { landscape } from "./server";

// Every database answers with one record, so the order and the sections show.
const fake = (async (url: string) => {
  const u = String(url);
  const json = u.includes("ies.ed.gov")
    ? { response: { docs: [{ id: "EJ1234567", title: "Early alert systems and first-year retention", author: ["Doe, J."], description: "A study.", publicationdateyear: 2022, source: "Journal of College Student Retention", peerreviewed: "T", publicationtype: ["Journal Articles"] }] } }
    : u.includes("openalex") ? { results: [{ id: "https://openalex.org/W1", title: "Learning analytics and retention", publication_year: 2021, type: "article" }] }
    : u.includes("esearch") ? { esearchresult: { idlist: [] } }
    : {};
  return new Response(JSON.stringify(json), { status: 200, headers: { "content-type": "application/json" } });
}) as unknown as typeof fetch;

describe("databases chosen by subject (a tester's suggestion, December 2026)", () => {
  it("searches ERIC and puts the sections in the plan's order, education first", async () => {
    const secs = await landscape('"early alert" AND retention', "early alert retention", fake, undefined, ["pubmed", "openalex", "eric"], "early warning system higher education student retention", 2019, ["eric", "openalex", "pubmed"]);
    expect(secs.map((s) => s.key)).toEqual(["education", "allfields", "strongest", "newest"]);
    const eric = secs[0];
    expect(eric.note).toContain("since 2019");
    expect(eric.results[0]).toEqual(expect.objectContaining({ provider: "eric", title: "Early alert systems and first-year retention" }));
    expect(eric.results[0].badges).toContain("Peer-reviewed");
  });
  it("keeps the usual order when the plan gives none", async () => {
    const secs = await landscape("q", "words", fake, undefined, ["pubmed", "eric"]);
    expect(secs.map((s) => s.key)).toEqual(["strongest", "newest", "education"]);
  });
});
