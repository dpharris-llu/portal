import { NextResponse } from "next/server";
import { OutlineRequest, OutlineSuggestion, outlinePrompt } from "@/ai/suggestOutline";
import { claudeJson, guard } from "@/ai/server-claude";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Claude suggests an outline from the talk's type, purpose, audience and minutes (F-150). Intents only; the author writes the assertions. */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = OutlineRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "The presentation's details are needed to suggest an outline.", code: "invalid_request" }, { status: 400 });
  return claudeJson(outlinePrompt(parsed.data), OutlineSuggestion, "value", "suggest_outline");
}
