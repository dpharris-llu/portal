import { NextResponse } from "next/server";
import { findAuthors } from "@/find/server";
import { mayLookUp } from "../auth";
import { lookUp } from "../lookup";

export const dynamic = "force-dynamic";

/** Authors in OpenAlex by name or ORCID, to find the author's own publications (F-143). */
export async function GET(request: Request) {
  const blocked = await mayLookUp();
  if (blocked) return blocked;
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 3 || q.length > 200) return NextResponse.json({ error: "Type a name (or an ORCID)." }, { status: 400 });
  return lookUp(async () => ({ authors: await findAuthors(q) }));
}
