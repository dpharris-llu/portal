import { NextResponse } from "next/server";
import { worksByIds } from "@/find/server";
import { mayLookUp } from "../auth";
import { lookUp } from "../lookup";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** A reference library's DOIs looked up in OpenAlex (abstracts, open full text, what each cites). */
export async function POST(request: Request) {
  const blocked = await mayLookUp();
  if (blocked) return blocked;
  const body = await request.json().catch(() => null);
  const dois = Array.isArray(body?.dois) ? body.dois.filter((d: unknown): d is string => typeof d === "string").slice(0, 1000) : [];
  if (!dois.length) return NextResponse.json({ error: "No DOIs to look up." }, { status: 400 });
  return lookUp(async () => ({ works: await worksByIds("doi", dois, undefined, true) }));
}
