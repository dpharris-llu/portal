import { NextResponse } from "next/server";
import { z } from "zod";
import { matchXkcd, openverseImages, parseXkcdArchive, xkcdImage, type FoundImage } from "@/find/images";

export const dynamic = "force-dynamic";

const Search = z.object({ source: z.enum(["xkcd", "openverse"]), q: z.string().min(1).max(200) });
// A generic name: nothing about the person searching is sent.
const UA = { "User-Agent": "OratorStudio image search (+https://orator-studio-dusky.vercel.app/about)" };

/** POST: find images you're allowed to use: comics from xkcd (by title or number), openly licensed images from Openverse. */
export async function POST(request: Request) {
  const parsed = Search.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Type what you're looking for." }, { status: 400 });
  const { source, q } = parsed.data;
  try {
    let results: FoundImage[] = [];
    if (source === "xkcd") {
      // The archive (every comic's number and title) changes a few times a week: kept for a day.
      const res = await fetch("https://xkcd.com/archive/", { headers: UA, next: { revalidate: 86400 }, signal: AbortSignal.timeout(10_000) });
      if (!res.ok) throw new Error(`xkcd answered ${res.status}`);
      const hits = matchXkcd(parseXkcdArchive(await res.text()), q);
      const comics = await Promise.all(
        hits.map((h) =>
          fetch(`https://xkcd.com/${h.num}/info.0.json`, { headers: UA, next: { revalidate: 604800 }, signal: AbortSignal.timeout(8_000) })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ),
      );
      results = comics.filter(Boolean).map(xkcdImage);
    } else {
      const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=20&mature=false`;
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
