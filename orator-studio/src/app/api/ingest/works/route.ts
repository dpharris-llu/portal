import { NextResponse } from "next/server";
import { worksByAuthor } from "@/find/server";
import { mayLookUp } from "../auth";
import { lookUp } from "../lookup";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** An author's works in OpenAlex, newest first, with the works each cites. */
export async function GET(request: Request) {
  const blocked = await mayLookUp();
  if (blocked) return blocked;
  const author = new URL(request.url).searchParams.get("author") ?? "";
  if (!/^A\d{1,15}$/.test(author)) return NextResponse.json({ error: "Not an OpenAlex author." }, { status: 400 });
  return lookUp(async () => ({ works: await worksByAuthor(author) }));
}
