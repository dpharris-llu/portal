import { NextResponse } from "next/server";
import { ComicSuggestions, SuggestComicsRequest, suggestComicsPrompt } from "@/ai/suggestComics";
import { claudeValue, guard } from "@/ai/server-claude";
import { numberForTitle, sameComic } from "@/find/images";
import { xkcdArchive, xkcdComic } from "@/find/xkcd-server";

export const dynamic = "force-dynamic";

/**
 * POST: comics that land a page's point. Claude proposes; each is checked
 * against xkcd: the comic at that number must have that title; a wrong number
 * is corrected from the archive when the title is found there; otherwise the
 * suggestion is dropped.
 */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = SuggestComicsRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Write the point the comic should make.", code: "invalid_request" }, { status: 400 });
  const r = await claudeValue(suggestComicsPrompt(parsed.data), ComicSuggestions, "suggest_comics");
  if ("response" in r) return r.response;
  let archive: Awaited<ReturnType<typeof xkcdArchive>> | null = null;
  const checked = await Promise.all(
    r.value.comics.map(async (s) => {
      let comic = await xkcdComic(s.num);
      if (!comic || !sameComic(s.title, comic.rawTitle)) {
        archive ??= await xkcdArchive().catch(() => []);
        const n = numberForTitle(archive, s.title);
        comic = n ? await xkcdComic(n) : null;
        if (!comic || !sameComic(s.title, comic.rawTitle)) return null;
      }
      const { rawTitle: _, ...image } = comic;
      return { ...image, why: s.why };
    }),
  );
  const results = checked.filter((c): c is NonNullable<typeof c> => Boolean(c)).filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i);
  return NextResponse.json({ results, dropped: r.value.comics.length - results.length });
}
