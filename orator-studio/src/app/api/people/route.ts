import { NextResponse } from "next/server";
import { z } from "zod";
import { invite, listPeople, PeopleError, requireAdmin, setAdmin, setBlocked, setName, settleRequest, signInLink, waitingRequests, whoAmI } from "@/lib/people";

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
    const [people, requests] = await Promise.all([listPeople(), waitingRequests()]);
    return NextResponse.json({ admin: true, me: me.user.id, people, requests });
  } catch (e) {
    if (e instanceof PeopleError && e.status === 501) return NextResponse.json({ admin: false });
    return fail(e);
  }
}

const Invite = z.object({ email: z.string().min(3).max(320), firstName: z.string().max(80).optional(), lastName: z.string().max(80).optional(), note: z.string().max(300).optional(), linkOnly: z.boolean().optional(), requestId: z.string().uuid().optional() });

/** POST an email: invite that person (with a sign-in link to send them), or, with linkOnly, a new sign-in link for someone already invited. */
export async function POST(request: Request) {
  try {
    const by = await requireAdmin();
    const parsed = Invite.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Give an email address." }, { status: 400 });
    const origin = new URL(request.url).origin;
    if (parsed.data.linkOnly) return NextResponse.json({ link: await signInLink(parsed.data.email, origin) });
    const done = await invite(parsed.data.email, by, { firstName: parsed.data.firstName ?? "", lastName: parsed.data.lastName ?? "" }, parsed.data.note, origin);
    // Invited from a request to join: the request is settled.
    if (parsed.data.requestId) await settleRequest(parsed.data.requestId, "invited", by).catch(() => undefined);
    return NextResponse.json(done);
  } catch (e) {
    return fail(e);
  }
}

const Change = z.object({ userId: z.string().uuid(), blocked: z.boolean().optional(), admin: z.boolean().optional(), firstName: z.string().max(80).optional(), lastName: z.string().max(80).optional() });

/** PATCH: block or restore someone, or make them an administrator. */
export async function PATCH(request: Request) {
  try {
    const by = await requireAdmin();
    const body = await request.json().catch(() => null);
    // Declining a request to join.
    const decline = z.object({ requestId: z.string().uuid(), decline: z.literal(true) }).safeParse(body);
    if (decline.success) {
      await settleRequest(decline.data.requestId, "declined", by);
      return NextResponse.json({ ok: true });
    }
    const parsed = Change.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid change." }, { status: 400 });
    if (parsed.data.blocked !== undefined) await setBlocked(parsed.data.userId, parsed.data.blocked, by);
    if (parsed.data.admin !== undefined) await setAdmin(parsed.data.userId, parsed.data.admin, by);
    if (parsed.data.firstName !== undefined || parsed.data.lastName !== undefined) await setName(parsed.data.userId, { firstName: parsed.data.firstName ?? "", lastName: parsed.data.lastName ?? "" });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
