import { NextResponse } from "next/server";
import { guard, explain } from "@/ai/server-claude";
import { startIngest } from "@/ai/batch";
import { signedIn } from "../auth";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Send an ingestion's waiting items to be read in the background (batch, half price). */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.jobId !== "string") return NextResponse.json({ error: "Which ingestion?" }, { status: 400 });
  const who = await signedIn();
  if ("response" in who) return who.response;
  // Public texts don't count toward the monthly limit; anything uploaded does.
  const { data: personal } = await who.sb.from("ingest_items").select("id").eq("job_id", body.jobId).eq("shared", false).in("status", ["waiting", "failed"]).limit(1);
  const blocked = await guard({ shared: !personal?.length });
  if (blocked) return blocked;
  try {
    return NextResponse.json(await startIngest(who.sb, body.jobId));
  } catch (e) {
    console.error("[ingest] start failed", e);
    return NextResponse.json({ error: e instanceof Error && !("status" in e) ? e.message : explain(e) }, { status: 502 });
  }
}
