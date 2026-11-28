import { NextResponse } from "next/server";
import { serverAccess } from "@/lib/serverAccess";
import { aiConfigured } from "@/ai/claude";

export const dynamic = "force-dynamic";

/** Whether this server can ask Claude (it needs ANTHROPIC_API_KEY, and the person must be allowed in). */
export async function GET() {
  return NextResponse.json({ available: aiConfigured() && (await serverAccess()).ok });
}
