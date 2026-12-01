import { NextResponse } from "next/server";
import { z } from "zod";
import { matchXkcd, openverseImages, type FoundImage } from "@/find/images";
import { UA, xkcdAbout, xkcdArchive, xkcdComic } from "@/find/xkcd-server";

export const dynamic = "force-dynamic";

const Search = z.object({ source: z.enum(["xkcd", "openverse"]), q: z.string().min(1).max(200), kind: z.enum(["illustrations", "all"]).default("illustrations") });

/**
 * POST: find images you're allowed to use. xkcd: by what a comic is about (the
 * explain xkcd wiki's search of transcripts and explanations), then by title,
 * or a comic's number. Openverse: openly licensed illustrations and artwork,
 * or every kind of image (photos too).
 */
export async function POST(request: Request) {
  const parsed = Search.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Type what you're looking for." }, { status: 400 });
  const { source, q, kind } = parsed.data;
  try {
    let results: FoundImage[] = [];
    if (source === "xkcd") {
      const [about, archive] = await Promise.all([xkcdAbout(q).catch(() => [] as number[]), xkcdArchive().catch(() => [])]);
      const byTitle = matchXkcd(archive, q).map((e) => e.num);
      // A number or an exact title first, then what the comics are about, then other title matches.
      const exact = byTitle.filter((n) => archive.find((e) => e.num === n)?.title.toLowerCase() === q.trim().toLowerCase() || String(n) === q.trim().replace("#", ""));
      const order = [...new Set([...exact, ...about, ...byTitle])].slice(0, 12);
      if (!order.length && !archive.length) throw new Error("xkcd didn't answer");
      results = (await Promise.all(order.map(xkcdComic))).filter((c): c is NonNullable<typeof c> => Boolean(c)).map(({ rawTitle: _, ...c }) => c);
    } else {
      const category = kind === "illustrations" ? "&category=illustration,digitized_artwork" : "";
      const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=20&mature=false${category}`;
      const res = await fetch(url, { headers: { ...UA, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(12_000) });
      if (res.status === 429) return NextResponse.json({ error: "Openverse is busy (too many searches just now). Try again in a minute." }, { status: 429 });
      if (!res.ok) throw new Error(`Openverse answered ${res.status}`);
      results = openverseImages(await res.json());
    }
    return NextResponse.json({ results });
  } catch (e) {
    console.error("image search:", e);
    return NextResponse.json({ error: `The search didn't work just now (${e instanceof Error ? e.message : "no answer"}). Try again.` }, { status: 502 });
  }
}
