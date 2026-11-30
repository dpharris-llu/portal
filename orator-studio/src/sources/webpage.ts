/**
 * A web page as a source (product owner, November 30, 2026: "add articles on
 * URLs such as sciencedaily.com/releases/…"). The page's article is pulled out
 * the way a browser's reader view does it (Mozilla Readability), leaving out
 * menus, ads and related links, with its headline, outlet, author and date.
 * Any DOIs on the page are kept: a press release or news story usually names
 * the study it reports.
 *
 * This file only parses; fetching (with its safety checks) is in
 * src/app/api/sources/webpage/route.ts.
 */
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";

export interface WebArticle {
  url: string;
  title: string;
  site: string;
  byline: string;
  /** YYYY-MM-DD when the page says. */
  published: string;
  /** The article's paragraphs, in order. */
  paragraphs: string[];
  /** DOIs mentioned on the page (the study a story reports, usually). */
  dois: string[];
}

const clean = (t: string | null | undefined) => (t ?? "").replace(/\s+/g, " ").trim();

function day(raw: string): string {
  const t = clean(raw);
  if (!t) return "";
  const iso = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

/** The date the page was published, from its metadata, JSON-LD, or a <time> element. */
function publishedOf(document: Document): string {
  const meta = (sel: string) => document.querySelector(sel)?.getAttribute("content") ?? "";
  for (const v of [
    meta('meta[property="article:published_time"]'),
    meta('meta[name="citation_publication_date"]'),
    meta('meta[name="dc.date"]'),
    meta('meta[name="DC.date.issued"]'),
    meta('meta[name="date"]'),
    meta('meta[itemprop="datePublished"]'),
  ]) {
    const d = day(v);
    if (d) return d;
  }
  for (const s of Array.from(document.querySelectorAll('script[type="application/ld+json"]'))) {
    try {
      const data = JSON.parse(s.textContent ?? "");
      const items = Array.isArray(data) ? data : data["@graph"] ?? [data];
      for (const it of items) {
        const d = day(it?.datePublished ?? "");
        if (d) return d;
      }
    } catch {}
  }
  return day(document.querySelector("time[datetime]")?.getAttribute("datetime") ?? "");
}

export function dois(text: string): string[] {
  const found = text.match(/\b10\.\d{4,9}\/[^\s"'<>[\]]+/g) ?? [];
  const trim = (d: string) => {
    let t = d.replace(/[.,;:]+$/, "");
    // A closing parenthesis belongs to the DOI only if it opened one ("(20)30183-5" in Lancet DOIs).
    while (t.endsWith(")") && (t.match(/\(/g)?.length ?? 0) < (t.match(/\)/g)?.length ?? 0)) t = t.slice(0, -1).replace(/[.,;:]+$/, "");
    return t.toLowerCase();
  };
  return [...new Set(found.map(trim))].slice(0, 5);
}

/** Parts of a page that are never the article: menus, ads, related links, sharing, comments. */
const NOT_ARTICLE = /\b(ad|ads|advert|advertisement|banner|promo|sponsor(ed)?|related|recommended|share|sharing|social|newsletter|subscribe|cookie|comments?|breadcrumbs?|sidebar|footer|nav|menu)\b/i;
function stripChrome(document: Document) {
  for (const el of Array.from(document.querySelectorAll("script, style, noscript, nav, aside, footer, form, iframe, header nav"))) el.remove();
  for (const el of Array.from(document.querySelectorAll("[class], [id]"))) {
    if (el.tagName === "ARTICLE" || el.tagName === "MAIN" || el.tagName === "BODY") continue;
    if (NOT_ARTICLE.test(`${el.getAttribute("class") ?? ""} ${el.getAttribute("id") ?? ""}`.replace(/[-_]/g, " "))) el.remove();
  }
}

export function extractArticle(html: string, url: string): WebArticle | null {
  const { document } = parseHTML(html);
  const meta = (sel: string) => clean(document.querySelector(sel)?.getAttribute("content"));
  const host = new URL(url).hostname.replace(/^www\./, "");
  const site = meta('meta[property="og:site_name"]') || meta('meta[name="application-name"]') || host;
  const published = publishedOf(document as unknown as Document);
  const pageDois = dois(clean(document.body?.textContent ?? ""));
  stripChrome(document as unknown as Document);
  // A page that marks its article (most news and press-release sites) is read from that element;
  // otherwise Readability finds the main text, as a browser's reader view does.
  const marked = document.querySelector('[itemprop="articleBody"], article, main');
  const markedText = clean(marked?.textContent);
  const article = new Readability(document.cloneNode(true) as unknown as Document, { charThreshold: 200 }).parse();
  const content = marked && markedText.length > 400 && marked.querySelectorAll("p").length >= 3 ? marked.innerHTML : article?.content;
  if (!content) return null;
  const { document: body } = parseHTML(`<!doctype html><html><body>${content}</body></html>`);
  const paragraphs = Array.from(body.querySelectorAll("p, li, blockquote, h2, h3"))
    // Leave out list items and quotes that only wrap paragraphs already counted.
    .filter((el) => !el.querySelector("p"))
    .map((el) => clean(el.textContent))
    .filter((t) => t.length > 40);
  if (!paragraphs.length) return null;
  return {
    url,
    title: clean(document.querySelector("h1")?.textContent) || clean(article?.title) || meta('meta[property="og:title"]') || clean(document.querySelector("title")?.textContent) || host,
    site: clean(article?.siteName) || site,
    byline: (clean(article?.byline) || clean(document.querySelector('[rel="author"], .byline, [itemprop="author"]')?.textContent)).replace(/^by\s+/i, ""),
    published,
    paragraphs,
    dois: pageDois,
  };
}
