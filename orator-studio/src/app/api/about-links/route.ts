import { NextResponse } from "next/server";
import { z } from "zod";
import { PeopleError, requireAdmin } from "@/lib/people";
import { makeAboutLink } from "@/lib/visits";

export const dynamic = "force-dynamic";

const Make = z.object({ name: z.string().min(1).max(120), email: z.string().max(320).optional() });

/** POST: an administrator makes a personal link to About for a named person. */
export async function POST(request: Request) {
  try {
    const by = await requireAdmin();
    const parsed = Make.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Give their name." }, { status: 400 });
    return NextResponse.json(await makeAboutLink(parsed.data.name, parsed.data.email ?? "", by));
  } catch (e) {
    const err = e instanceof PeopleError ? e : new PeopleError("Something went wrong.", 500);
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
}
