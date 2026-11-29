import { NextResponse } from "next/server";
import { z } from "zod";
import { invite, listPeople, PeopleError, requireAdmin, setAdmin, setBlocked, setName, signInLink, whoAmI } from "@/lib/people";

export const dynamic = "force-dynamic";

const fail = (e: unknown) => {
  const err = e instanceof PeopleError ? e : new PeopleError("Something went wrong.", 500);
  if (!(e instanceof PeopleError)) console.error("people:", e);
  return NextResponse.json({ error: err.message }, { status: err.status });
};

/** GET: whether you're an administrator; for administrators, everyone with access (F-126). */
export async function GET() {
  try {
    const me = await whoAmI();
    if (!me?.admin) return NextResponse.json({ admin: false });
    return NextResponse.json({ admin: true, me: me.user.id, people: await listPeople() });
  } catch (e) {
    if (e instanceof PeopleError && e.status === 501) return NextResponse.json({ admin: false });
    return fail(e);
  }
}

const Invite = z.object({ email: z.string().min(3).max(320), firstName: z.string().max(80).optional(), lastName: z.string().max(80).optional(), note: z.string().max(300).optional(), linkOnly: z.boolean().optional() });

/** POST an email: invite that person (with a sign-in link to send them), or, with linkOnly, a new sign-in link for someone already invited. */
export async function POST(request: Request) {
  try {
    const by = await requireAdmin();
    const parsed = Invite.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Give an email address." }, { status: 400 });
    const origin = new URL(request.url).origin;
    if (parsed.data.linkOnly) return NextResponse.json({ link: await signInLink(parsed.data.email, origin) });
    return NextResponse.json(await invite(parsed.data.email, by, { firstName: parsed.data.firstName ?? "", lastName: parsed.data.lastName ?? "" }, parsed.data.note, origin));
  } catch (e) {
    return fail(e);
  }
}

const Change = z.object({ userId: z.string().uuid(), blocked: z.boolean().optional(), admin: z.boolean().optional(), firstName: z.string().max(80).optional(), lastName: z.string().max(80).optional() });

/** PATCH: block or restore someone, or make them an administrator. */
export async function PATCH(request: Request) {
  try {
    const by = await requireAdmin();
    const parsed = Change.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid change." }, { status: 400 });
    if (parsed.data.blocked !== undefined) await setBlocked(parsed.data.userId, parsed.data.blocked, by);
    if (parsed.data.admin !== undefined) await setAdmin(parsed.data.userId, parsed.data.admin, by);
    if (parsed.data.firstName !== undefined || parsed.data.lastName !== undefined) await setName(parsed.data.userId, { firstName: parsed.data.firstName ?? "", lastName: parsed.data.lastName ?? "" });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
