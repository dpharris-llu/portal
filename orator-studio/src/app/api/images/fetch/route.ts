import { NextResponse } from "next/server";
import { z } from "zod";
import { FetchRefused, safeFetchImage } from "@/sources/safeFetch";

export const dynamic = "force-dynamic";

/** POST {url}: the image a search found, fetched safely, for the browser to bring to projector quality and keep in the Library. */
export async function POST(request: Request) {
  const parsed = z.object({ url: z.string().url().max(2000) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "No image address." }, { status: 400 });
  try {
    const { bytes, type } = await safeFetchImage(parsed.data.url);
    return new NextResponse(new Uint8Array(bytes), { headers: { "content-type": type, "cache-control": "no-store" } });
  } catch (e) {
    const message = e instanceof FetchRefused ? e.message : "The image couldn't be fetched just now.";
    if (!(e instanceof FetchRefused)) console.error("image fetch:", e);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
