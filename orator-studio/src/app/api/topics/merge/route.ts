import { NextResponse } from "next/server";
import { MergeRequest, mergePrompt, MergeSuggestion } from "@/ai/suggestTopics";
import { claudeJson, guard } from "@/ai/server-claude";

export const dynamic = "force-dynamic";

/** Claude spots topics that mean the same thing, to merge. */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = MergeRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "There need to be at least two topics.", code: "invalid_request" }, { status: 400 });
  return claudeJson(mergePrompt(parsed.data), MergeSuggestion, "value", "topics");
}
