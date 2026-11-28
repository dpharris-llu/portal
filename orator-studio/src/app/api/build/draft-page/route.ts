import { NextResponse } from "next/server";
import { PageDraft, PageDraftRequest, pageDraftPrompt } from "@/ai/draftPage";
import { claudeJson, guard } from "@/ai/server-claude";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Claude suggests a form for an assertion page and drafts it from the linked facts; the page checks every number before using it. */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = PageDraftRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Link evidence to this assertion first: the page is drafted from its facts.", code: "invalid_request" }, { status: 400 });
  return claudeJson(pageDraftPrompt(parsed.data), PageDraft, "value", "draft_page");
}
