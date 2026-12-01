import { describe, expect, it } from "vitest";
import { bestMatch, cleanDoi, titleLikeness } from "./citeMatch";
import { discoverPlanPrompt } from "@/ai/search";
import { pageContext } from "@/build/pageContext";
import type { Candidate } from "./types";

const cand = (title: string, year = "2019"): Candidate => ({ provider: "openalex", id: title, kind: "paper", title, authors: [], abstract: "", access: "abstract", url: "https://example.org", badges: [], year });

describe("matching references a page names (a tester's page, December 2026)", () => {
  it("cleans a DOI however it is written", () => {
    expect(cleanDoi("https://doi.org/10.1111/bjet.12720.")).toBe("10.1111/bjet.12720");
    expect(cleanDoi("doi:10.1186/s12909-019-1531-0")).toBe("10.1186/s12909-019-1531-0");
    expect(cleanDoi("no doi here")).toBe("");
  });
  it("matches a title that is nearly the same words, and the year within one", () => {
    const right = cand("The efficacy of learning analytics interventions in higher education: a systematic review", "2019");
    const wrong = cand("Skin self-examination in melanoma survivors", "2019");
    expect(bestMatch({ title: "The efficacy of learning analytics interventions in higher education", year: "2019" }, [wrong, right])).toBe(right);
    expect(bestMatch({ title: "The efficacy of learning analytics interventions in higher education", year: "2012" }, [right])).toBeNull();
    expect(bestMatch({ title: "Learning analytics" }, [right])).toBeNull();
    expect(titleLikeness("Early alert systems", "Skin self-examination")).toBe(0);
  });
  it("gives Claude the page's words and notes, and tells it the headline is a claim, not a topic", () => {
    const page = pageContext({
      claim: "What the research says: history predicts, early contact works, a person has to act",
      blocks: [{ id: "b", type: "bullets", items: ["Early alerts from learning analytics predict dropout", "Medical students who withdraw show signs in year one"] }],
      notes: "Sonderlund AL, Hughes E, Smith J. The efficacy of learning analytics interventions in higher education. Br J Educ Technol. 2019.",
    });
    const p = discoverPlanPrompt({ topic: page.headline, purpose: "", thesis: "", page });
    expect(p).toContain("not a topic");
    expect(p).toContain("Early alerts from learning analytics predict dropout");
    expect(p).toContain("Sonderlund");
    expect(p).toContain("cited:");
    // Without a page, the prompt is as before.
    expect(discoverPlanPrompt({ topic: "early alerts", purpose: "", thesis: "" })).not.toContain("cited:");
  });
});

import { resolveCited } from "./server";
describe("looking up the works a page cites", () => {
  const work = (id: string, title: string, year: number, doi?: string) => ({ id: `https://openalex.org/${id}`, doi: doi ? `https://doi.org/${doi}` : null, title, publication_year: year, type: "article", authorships: [], primary_location: { source: { display_name: "A journal" } }, open_access: {} });
  const fake = (async (url: string) => {
    const u = decodeURIComponent(String(url).replace(/\+/g, " "));
    const body = u.includes("doi:") ? { results: [work("W1", "Early alert systems in higher education", 2020, "10.1000/early")] }
      : u.includes("learning analytics") ? { results: [work("W2", "Unrelated skin self-examination study", 2019), work("W3", "The efficacy of learning analytics interventions in higher education", 2019)] }
      : { results: [] };
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  }) as unknown as typeof fetch;
  it("finds a DOI exactly, a title only when it nearly matches, and says what it couldn't find", async () => {
    const r = await resolveCited([{ doi: "https://doi.org/10.1000/EARLY" }, { title: "The efficacy of learning analytics interventions in higher education", year: "2019" }, { title: "A paper nobody indexed", authors: "Doe", year: "2021" }], fake);
    expect(r.found.map((f) => [f.how, f.candidate.title])).toEqual([["doi", "Early alert systems in higher education"], ["title", "The efficacy of learning analytics interventions in higher education"]]);
    expect(r.missing).toEqual([{ title: "A paper nobody indexed", authors: "Doe", year: "2021" }]);
  });
});
