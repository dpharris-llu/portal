import { NextResponse } from "next/server";
import { explain } from "@/ai/server-claude";
import { aiConfigured } from "@/ai/claude";
import { checkIngest } from "@/ai/batch";
import { signedIn } from "../auth";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** How the background reading is going; once it has finished, its results are collected and saved. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.jobId !== "string") return NextResponse.json({ error: "Which ingestion?" }, { status: 400 });
  if (!aiConfigured()) return NextResponse.json({ error: "Claude isn't connected to this server.", code: "not_configured" }, { status: 501 });
  const who = await signedIn();
  if ("response" in who) return who.response;
  try {
    return NextResponse.json(await checkIngest(who.sb, body.jobId));
  } catch (e) {
    console.error("[ingest] check failed", e);
    return NextResponse.json({ error: e instanceof Error && !("status" in e) ? e.message : explain(e) }, { status: 502 });
  }
}
