// Fixtures are made up, in the shape the two services answer with.
import { describe, expect, it } from "vitest";
import { matchXkcd, openverseImages, parseXkcdArchive, xkcdImage } from "./images";

describe("Find an image", () => {
  it("searches xkcd's titles and makes a credited comic", () => {
    const html = `<a href="/2001/" title="2018-6-1">Peer Review</a><br/><a href="/882/" title="2011-4-6">Significant</a><br/><a href="/1999/" title="2018-5-28">Peer &amp; Reviewer</a><br/>`;
    const all = parseXkcdArchive(html);
    expect(all.map((e) => e.num)).toEqual([2001, 882, 1999]);
    expect(matchXkcd(all, "peer review").map((e) => e.title)).toEqual(["Peer Review", "Peer & Reviewer"]);
    expect(matchXkcd(all, "peer").map((e) => e.num)).toEqual([2001, 1999]);
    expect(matchXkcd(all, "#882").map((e) => e.title)).toEqual(["Significant"]);
    const c = xkcdImage({ num: 882, safe_title: "Significant", img: "https://imgs.xkcd.com/comics/significant.png", alt: "'So, uh, we did the green study again and got no link.'" });
    expect(c).toMatchObject({ license: "CC BY-NC 2.5", creator: "Randall Munroe", page: "https://xkcd.com/882/" });
    expect(c.credit).toBe("“Significant”, xkcd #882, by Randall Munroe (https://xkcd.com/882/), CC BY-NC 2.5.");
  });

  it("keeps Openverse's licence and attribution, and never mature results", () => {
    const found = openverseImages({
      results: [
        { id: "a1", title: "Tired nurse cartoon", url: "https://live.staticflickr.com/1/a.jpg", thumbnail: "https://api.openverse.org/v1/images/a1/thumb/", foreign_landing_url: "https://www.flickr.com/photos/x/1", creator: "A. Artist", license: "by-sa", license_version: "2.0", license_url: "https://creativecommons.org/licenses/by-sa/2.0/", attribution: "\"Tired nurse cartoon\" by A. Artist is licensed under CC BY-SA 2.0.", mature: false },
        { id: "b2", title: "Something", url: "https://x.org/b.jpg", license: "cc0", mature: true },
        { id: "c3", title: "Old engraving", url: "http://x.org/c.jpg", license: "pdm" },
      ],
    });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ license: "CC BY-SA 2.0", creator: "A. Artist", page: "https://www.flickr.com/photos/x/1" });
    expect(found[0].credit).toBe("\"Tired nurse cartoon\" by A. Artist is licensed under CC BY-SA 2.0.");
  });
});

describe("comics by meaning, and suggestions checked against xkcd", async () => {
  const { explainXkcdNumbers, sameComic, numberForTitle } = await import("./images");
  it("reads comic numbers from the explain xkcd wiki's search", () => {
    expect(explainXkcdNumbers({ query: { search: [{ title: "978: Citogenesis" }], } })).toEqual([978]);
    expect(explainXkcdNumbers({ query: { search: [{ title: "285: Wikipedian Protester" }, { title: "Citation needed" }, { title: "978: Citogenesis" }, { title: "285: Wikipedian Protester" }] } })).toEqual([285, 978]);
  });
  it("keeps a suggestion only when xkcd's comic at that number has that title, and finds a misremembered number", () => {
    expect(sameComic("Citogenesis", "Citogenesis")).toBe(true);
    expect(sameComic("Wikipedian protester", "Wikipedian Protester")).toBe(true);
    expect(sameComic("Significant", "Citogenesis")).toBe(false);
    const archive = [{ num: 978, title: "Citogenesis", date: "2011-11-16" }, { num: 882, title: "Significant", date: "2011-4-6" }];
    expect(numberForTitle(archive, "Citogenesis")).toBe(978);
    expect(numberForTitle(archive, "A comic that doesn't exist")).toBeNull();
  });
});
