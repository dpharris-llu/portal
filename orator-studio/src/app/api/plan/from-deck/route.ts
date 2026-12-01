import { NextResponse } from "next/server";
import { PlanFromDeckRequest, planFromDeckPrompt, PlanProposal } from "@/ai/planFromDeck";
import { claudeJson, guard } from "@/ai/server-claude";

export const dynamic = "force-dynamic";

/** Claude reads a deck and proposes the Plan's details (type, purpose, audience, event, date, length). */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = PlanFromDeckRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "There are no pages to read yet.", code: "invalid_request" }, { status: 400 });
  return claudeJson(planFromDeckPrompt(parsed.data), PlanProposal, "value", "plan_from_deck");
}
