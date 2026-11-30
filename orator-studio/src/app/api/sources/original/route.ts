import { NextResponse } from "next/server";
import { OriginalStudyPlan, originalStudyPrompt, OriginalStudyRequest } from "@/ai/originalStudy";
import { claudeJson, guard } from "@/ai/server-claude";

export const dynamic = "force-dynamic";

/** Claude reads a news story for clues to the study it reports, and writes a search for that study. */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = OriginalStudyRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request.", code: "invalid_request" }, { status: 400 });
  return claudeJson(originalStudyPrompt(parsed.data), OriginalStudyPlan, "value", "original_study");
}
