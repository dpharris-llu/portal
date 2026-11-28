import { NextResponse } from "next/server";
import { ProposedTopics, TopicsRequest, topicsPrompt } from "@/ai/ingest";
import { claudeJson, guard } from "@/ai/server-claude";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Claude proposes topics for a Topic Library from what was read (F-144); the author accepts each. */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = TopicsRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Nothing read yet to propose topics from.", code: "invalid_request" }, { status: 400 });
  return claudeJson(topicsPrompt(parsed.data), ProposedTopics, "value", "propose_topics");
}
