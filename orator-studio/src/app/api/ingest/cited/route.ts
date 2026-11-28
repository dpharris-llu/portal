import { NextResponse } from "next/server";
import { worksByIds } from "@/find/server";
import { mayLookUp } from "../auth";
import { lookUp } from "../lookup";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Titles of the works ingested writing cites, for "sources worth exploring" (F-146). */
export async function POST(request: Request) {
  const blocked = await mayLookUp();
  if (blocked) return blocked;
  const body = await request.json().catch(() => null);
  const ids = Array.isArray(body?.ids) ? body.ids.filter((d: unknown): d is string => typeof d === "string").slice(0, 500) : [];
  if (!ids.length) return NextResponse.json({ error: "No cited works to look up." }, { status: 400 });
  return lookUp(async () => ({ works: await worksByIds("openalex", ids) }));
}
