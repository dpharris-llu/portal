import { NextResponse } from "next/server";
import { SuggestTopicsRequest, suggestTopicsPrompt, TopicSuggestion } from "@/ai/suggestTopics";
import { claudeJson, guard } from "@/ai/server-claude";

export const dynamic = "force-dynamic";

/** Claude suggests topics for an assertion or a source, reusing topics in use. */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = SuggestTopicsRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Write the assertion first, then ask for topics.", code: "invalid_request" }, { status: 400 });
  return claudeJson(suggestTopicsPrompt(parsed.data), TopicSuggestion, "value", "topics");
}
