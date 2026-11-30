import { NextResponse } from "next/server";
import { z } from "zod";
import { PeopleError, requestAccess, waitingRequests, whoAmI } from "@/lib/people";

export const dynamic = "force-dynamic";

const Request_ = z.object({
  email: z.string().min(3).max(320),
  firstName: z.string().max(80),
  lastName: z.string().max(80),
  note: z.string().max(600).optional(),
  // A field people never see: filled in only by bots.
  website: z.string().max(200).optional(),
  // Where it was sent from (the About page).
  source: z.enum(["about"]).optional(),
});

/** POST: ask for an invitation (open to anyone; see lib/people.ts requestAccess). */
export async function POST(request: Request) {
  const parsed = Request_.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Give your name and email address." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true });
  try {
    await requestAccess({ email: parsed.data.email, firstName: parsed.data.firstName, lastName: parsed.data.lastName, note: parsed.data.note ?? "", source: parsed.data.source });
    return NextResponse.json({ ok: true });
  } catch (e) {
    const err = e instanceof PeopleError ? e : new PeopleError("Something went wrong.", 500);
    if (!(e instanceof PeopleError)) console.error("access request:", e);
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
}

/** GET: for administrators, how many requests are waiting (Home shows the count). Others get 0. */
export async function GET() {
  try {
    const me = await whoAmI();
    if (!me?.admin) return NextResponse.json({ waiting: 0 });
    return NextResponse.json({ waiting: (await waitingRequests()).length });
  } catch {
    return NextResponse.json({ waiting: 0 });
  }
}
