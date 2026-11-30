import "server-only";
/**
 * Invitations and administrators (F-126). Everything here runs on the server
 * with the service key, after checking that the caller is an administrator.
 * Supabase sign-ups are off, so an invitation is the only way in: it creates
 * the person's account (and, through the database trigger, their own private
 * space); they then sign in with an emailed sign-in link like anyone else.
 */
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/supabase/config";
import { serverSupabase } from "@/lib/supabase/server";

export class PeopleError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

let admin: SupabaseClient | null | undefined;
export function serviceClient(): SupabaseClient {
  if (admin === undefined) {
    const cfg = supabaseConfig();
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    admin = cfg && key ? createClient(cfg.url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  }
  if (!admin) throw new PeopleError("Sign-in isn't set up on this server (Supabase variables).", 501);
  return admin;
}

/** The signed-in person, and whether they are an administrator. */
export async function whoAmI(): Promise<{ user: User; admin: boolean } | null> {
  const sb = await serverSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await serviceClient().from("app_admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  return { user: data.user, admin: Boolean(row) };
}

export async function requireAdmin(): Promise<User> {
  const me = await whoAmI();
  if (!me) throw new PeopleError("Sign in first.", 401);
  if (!me.admin) throw new PeopleError("Only administrators can manage people.", 403);
  return me.user;
}

export const normalEmail = (e: string) => e.trim().toLowerCase();
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function allUsers(db: SupabaseClient): Promise<User[]> {
  const out: User[] = [];
  for (let page = 1; page < 50; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new PeopleError(`Couldn't list people (${error.message}).`, 502);
    out.push(...data.users);
    if (data.users.length < 200) break;
  }
  return out;
}

export type Person = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  admin: boolean;
  invitedAt: string | null;
  invitedBy: string | null;
  lastSignIn: string | null;
  blocked: boolean;
  claudeThisMonth: number;
};

export async function listPeople(): Promise<Person[]> {
  const db = serviceClient();
  const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)).toISOString();
  const [users, admins, invites, usage] = await Promise.all([
    allUsers(db),
    db.from("app_admins").select("user_id"),
    db.from("invitations").select("email,user_id,invited_by,created_at").order("created_at", { ascending: false }),
    db.from("ai_usage").select("user_id,cost_usd").eq("shared", false).gte("created_at", monthStart),
  ]);
  const adminIds = new Set((admins.data ?? []).map((r) => r.user_id as string));
  const emailOf = new Map(users.map((u) => [u.id, u.email ?? ""]));
  const cost = new Map<string, number>();
  for (const r of usage.data ?? []) if (r.user_id) cost.set(r.user_id as string, (cost.get(r.user_id as string) ?? 0) + Number(r.cost_usd ?? 0));
  return users
    .map((u) => {
      const inv = (invites.data ?? []).find((i) => i.user_id === u.id || normalEmail(String(i.email)) === normalEmail(u.email ?? ""));
      return {
        id: u.id,
        email: u.email ?? "",
        firstName: String(u.user_metadata?.first_name ?? ""),
        lastName: String(u.user_metadata?.last_name ?? ""),
        admin: adminIds.has(u.id),
        invitedAt: (inv?.created_at as string) ?? null,
        invitedBy: inv?.invited_by ? (emailOf.get(inv.invited_by as string) ?? null) : null,
        lastSignIn: u.last_sign_in_at ?? null,
        blocked: Boolean(u.banned_until && new Date(u.banned_until).getTime() > Date.now()),
        claudeThisMonth: cost.get(u.id) ?? 0,
      };
    })
    .sort((a, b) => (b.invitedAt ?? b.lastSignIn ?? "").localeCompare(a.invitedAt ?? a.lastSignIn ?? ""));
}

/** Invite someone: create their account (their own space comes with it) and record who invited them. */
export type Name = { firstName: string; lastName: string };
const cleanName = (n: Name) => ({ first_name: n.firstName.trim().slice(0, 80), last_name: n.lastName.trim().slice(0, 80) });

/** Set someone's first and last name (kept with their account). */
export async function setName(userId: string, name: Name): Promise<void> {
  const db = serviceClient();
  const { data } = await db.auth.admin.getUserById(userId);
  const { error } = await db.auth.admin.updateUserById(userId, { user_metadata: { ...(data.user?.user_metadata ?? {}), ...cleanName(name) } });
  if (error) throw new PeopleError(`Couldn't save the name (${error.message}).`, 502);
}

export async function invite(emailIn: string, by: User, name: Name, note?: string, origin?: string): Promise<{ email: string; firstName: string; existing: boolean; link: string | null }> {
  const email = normalEmail(emailIn);
  if (!validEmail(email)) throw new PeopleError("That isn't a valid email address.");
  if (!name.firstName.trim() || !name.lastName.trim()) throw new PeopleError("Give their first and last name.");
  const db = serviceClient();
  const existing = (await allUsers(db)).find((u) => normalEmail(u.email ?? "") === email);
  let userId = existing?.id;
  if (existing) await setName(existing.id, name);
  else {
    const { data, error } = await db.auth.admin.createUser({ email, email_confirm: true, user_metadata: cleanName(name) });
    if (error || !data.user) throw new PeopleError(`Couldn't create the account (${error?.message ?? "unknown error"}).`, 502);
    userId = data.user.id;
  }
  const { error } = await db.from("invitations").insert({ email, user_id: userId, invited_by: by.id, ...(note ? { note: note.slice(0, 300) } : {}) });
  if (error) throw new PeopleError(`The account exists, but the invitation wasn't recorded (${error.message}). Run supabase/migrations/0005_invites.sql.`, 502);
  return { email, firstName: name.firstName.trim(), existing: Boolean(existing), link: origin ? await signInLink(email, origin).catch(() => null) : null };
}

/**
 * A one-time sign-in link for someone with an account, for an administrator to
 * send from their own email (while Supabase can't send sign-in emails to
 * them). It opens /auth/confirm, where the person clicks to sign in: email
 * scanners that open links in advance don't use it up. It works once, until
 * Supabase's "Email OTP Expiration" passes (an hour by default; up to a day).
 */
export async function signInLink(emailIn: string, origin: string): Promise<string> {
  const email = normalEmail(emailIn);
  const { data, error } = await serviceClient().auth.admin.generateLink({ type: "magiclink", email });
  const token = data?.properties?.hashed_token;
  if (error || !token) throw new PeopleError(`Couldn't make a sign-in link (${error?.message ?? "no token"}).`, 502);
  return `${origin}/auth/confirm?token_hash=${encodeURIComponent(token)}&type=email`;
}

/** Block or restore someone's access. Their presentations stay; blocking is reversible. */
export async function setBlocked(userId: string, blocked: boolean, by: User): Promise<void> {
  if (userId === by.id) throw new PeopleError("You can't block yourself.");
  const { error } = await serviceClient().auth.admin.updateUserById(userId, { ban_duration: blocked ? "876000h" : "none" });
  if (error) throw new PeopleError(`Couldn't change access (${error.message}).`, 502);
}

export async function setAdmin(userId: string, makeAdmin: boolean, by: User): Promise<void> {
  const db = serviceClient();
  if (!makeAdmin && userId === by.id) throw new PeopleError("You can't remove yourself as an administrator. Ask another administrator.");
  const { error } = makeAdmin ? await db.from("app_admins").upsert({ user_id: userId, added_by: by.id }) : await db.from("app_admins").delete().eq("user_id", userId);
  if (error) throw new PeopleError(`Couldn't change the administrator list (${error.message}).`, 502);
}

// ---------- Requests to join (0024) ----------

export type AccessRequest = { id: string; email: string; firstName: string; lastName: string; note: string; createdAt: string; source: string };

/**
 * Someone asks for an invitation (no sign-in needed). One open request per
 * address: asking again replaces the details. Says nothing about whether the
 * address already has an account, so the form can't be used to find out.
 */
export async function requestAccess(input: { email: string; firstName: string; lastName: string; note: string; source?: string }): Promise<void> {
  const email = normalEmail(input.email);
  if (!validEmail(email)) throw new PeopleError("That isn't a valid email address.");
  if (!input.firstName.trim() || !input.lastName.trim()) throw new PeopleError("Give your first and last name.");
  const db = serviceClient();
  const row = { email, first_name: input.firstName.trim().slice(0, 80), last_name: input.lastName.trim().slice(0, 80), note: input.note.trim().slice(0, 600), ...(input.source ? { source: input.source.slice(0, 40) } : {}) };
  const { data: open } = await db.from("access_requests").select("id").eq("status", "waiting").eq("email", email).maybeSingle();
  const save = (r: Record<string, string>) => (open ? db.from("access_requests").update({ ...r, created_at: new Date().toISOString() }).eq("id", open.id) : db.from("access_requests").insert(r));
  let { error } = await save(row);
  // Before 0025 there's no source column: keep the request without it.
  if (error && /source/.test(error.message) && "source" in row) {
    const { source: _, ...rest } = row as Record<string, string>;
    void _;
    ({ error } = await save(rest));
  }
  if (error) throw new PeopleError(/access_requests/.test(error.message) ? "Requests can't be taken yet: run supabase/migrations/0024_access_requests.sql." : `Your request couldn't be saved (${error.message}).`, 502);
}

/** Requests waiting for an administrator, newest first. Empty when the table isn't there yet. */
export async function waitingRequests(): Promise<AccessRequest[]> {
  const { data, error } = await serviceClient().from("access_requests").select("*").eq("status", "waiting").order("created_at", { ascending: false }).limit(200);
  if (error) return [];
  return (data ?? []).map((r) => ({ id: r.id, email: r.email, firstName: r.first_name, lastName: r.last_name, note: r.note, createdAt: r.created_at, source: r.source ?? "" }));
}

/** Mark a request invited or declined. */
export async function settleRequest(id: string, status: "invited" | "declined", by: User): Promise<void> {
  const { error } = await serviceClient().from("access_requests").update({ status, handled_at: new Date().toISOString(), handled_by: by.id }).eq("id", id).eq("status", "waiting");
  if (error) throw new PeopleError(`Couldn't update the request (${error.message}).`, 502);
}
