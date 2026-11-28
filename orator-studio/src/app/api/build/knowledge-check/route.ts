import { NextResponse } from "next/server";
import { CheckDraft, CheckRequest, checkPrompt } from "@/ai/knowledgeCheck";
import { claudeJson, guard } from "@/ai/server-claude";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Claude drafts a knowledge check from linked facts (F-155); the page checks it and the author approves it. */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = CheckRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Link evidence in this section first: a knowledge check is written from its facts.", code: "invalid_request" }, { status: 400 });
  return claudeJson(checkPrompt(parsed.data), CheckDraft, "value", "knowledge_check");
}
