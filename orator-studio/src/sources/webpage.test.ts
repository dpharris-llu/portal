import { describe, expect, it } from "vitest";
import { dois, extractArticle } from "./webpage";

// A made-up press release shaped like ScienceDaily's pages: menus, the story, a journal reference, related links.
const PAGE = `<!doctype html><html><head>
<title>Weekly rest days linked to less burnout in nurses | ExampleDaily</title>
<meta property="og:site_name" content="ExampleDaily">
<meta property="article:published_time" content="2022-02-10T15:41:59-05:00">
</head><body>
<nav><ul><li><a href="/">Home</a></li><li><a href="/health">Health News</a></li><li><a href="/tech">Tech</a></li></ul></nav>
<div class="ad">Advertisement: buy shoes now, limited time offer for everyone today only.</div>
<article>
<h1>Weekly rest days linked to less burnout in nurses</h1>
<p class="byline">By A. Writer</p>
<p>Nurses who took a full rest day every week reported markedly less burnout over a year, according to a new study from a made-up university hospital.</p>
<p>The researchers followed 412 nurses across four hospitals and measured burnout every three months using a standard questionnaire.</p>
<p>Burnout scores fell by 12 percent among nurses with a full weekly rest day, while scores rose slightly among those without one.</p>
<p>The effect was smaller in night-shift staff, the authors note, and the study was observational, so it cannot prove cause and effect.</p>
<h3>Journal Reference</h3>
<p>Cruz A, et al. Weekly rest and burnout in nurses: a cohort study. Journal of Example Nursing, 2022; 41 (2): 101. DOI: 10.1234/jen.2022.0101</p>
</article>
<aside><h4>Related Stories</h4><ul><li><a href="/x">Coffee and sleep</a></li></ul></aside>
<footer>Copyright ExampleDaily. All rights reserved. Terms of use and privacy policy apply here.</footer>
</body></html>`;

describe("reading a web page's article", () => {
  const a = extractArticle(PAGE, "https://www.exampledaily.com/releases/2022/02/220210154159.htm")!;
  it("finds the headline, outlet and date", () => {
    expect(a.title).toBe("Weekly rest days linked to less burnout in nurses");
    expect(a.site).toBe("ExampleDaily");
    expect(a.published).toBe("2022-02-10");
  });
  it("keeps the article's paragraphs and leaves out menus, ads and related links", () => {
    expect(a.paragraphs.some((p) => p.startsWith("Burnout scores fell by 12 percent"))).toBe(true);
    expect(a.paragraphs.join(" ")).not.toMatch(/buy shoes|Related Stories|All rights reserved|Coffee and sleep/);
  });
  it("keeps the DOI of the study it reports", () => {
    expect(a.dois).toEqual(["10.1234/jen.2022.0101"]);
  });
  it("finds DOIs without trailing punctuation", () => {
    expect(dois("See doi:10.1016/S0140-6736(20)30183-5 and 10.1001/jama.2021.1234.")).toEqual(["10.1016/s0140-6736(20)30183-5", "10.1001/jama.2021.1234"]);
  });
  it("gives nothing for a page with no article text", () => {
    expect(extractArticle("<html><body><nav>Home</nav></body></html>", "https://example.org/")).toBeNull();
  });
});
