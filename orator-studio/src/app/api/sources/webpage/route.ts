import { NextResponse } from "next/server";
import { z } from "zod";
import { serverAccess } from "@/lib/serverAccess";
import { FetchRefused, safeFetchPage } from "@/sources/safeFetch";
import { extractArticle } from "@/sources/webpage";

export const dynamic = "force-dynamic";

const Body = z.object({ url: z.string().url().max(2000) });

/** Read a web page's article for the Body of Knowledge (signed-in people only). */
export async function POST(request: Request) {
  const access = await serverAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Paste the page's full web address, starting with https://." }, { status: 400 });
  try {
    const { url, html } = await safeFetchPage(parsed.data.url);
    const article = extractArticle(html, url);
    if (!article) return NextResponse.json({ error: "No article text was found on that page. If it loads its text with scripts or needs a sign-in, save it as a PDF from your browser and upload that instead." }, { status: 422 });
    return NextResponse.json({ article });
  } catch (e) {
    if (e instanceof FetchRefused) return NextResponse.json({ error: e.message }, { status: 422 });
    if (e instanceof Error && e.name === "TimeoutError") return NextResponse.json({ error: "The page didn't answer within 12 seconds." }, { status: 504 });
    return NextResponse.json({ error: `The page couldn't be read (${e instanceof Error ? e.message : String(e)}).` }, { status: 502 });
  }
}
