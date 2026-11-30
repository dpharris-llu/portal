import { NextResponse } from "next/server";
import { z } from "zod";
import { PeopleError, requireAdmin } from "@/lib/people";
import { aboutStats, recordVisit } from "@/lib/visits";

export const dynamic = "force-dynamic";

const Visit = z.object({ visitor: z.string().regex(/^[\w-]{0,64}$/), for: z.string().regex(/^[A-Za-z0-9]{6,20}$/).optional() });

/** POST: a visit to About (open to anyone; see lib/visits.ts). Never fails loudly: counting mustn't get in a visitor's way. */
export async function POST(request: Request) {
  const parsed = Visit.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    await recordVisit(parsed.data.visitor, parsed.data.for ?? null);
  } catch (e) {
    if (!(e instanceof PeopleError && e.status === 501)) console.error("visit:", e);
  }
  return NextResponse.json({ ok: true });
}

/** GET: for administrators, the About page's visits. */
export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json(await aboutStats());
  } catch (e) {
    const err = e instanceof PeopleError ? e : new PeopleError("Something went wrong.", 500);
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
}
