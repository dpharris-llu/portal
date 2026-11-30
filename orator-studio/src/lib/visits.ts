import "server-only";
/**
 * Visits to the About page (0025): how many, how many different visitors, and
 * names where they can be known: a signed-in colleague, or a personal link an
 * administrator made for someone. Everyone else is a random browser id, kept
 * only to count different visitors. Administrators' own visits aren't counted.
 */
import { type User } from "@supabase/supabase-js";
import { PeopleError, serviceClient, whoAmI } from "./people";

const PAGE = "about";
const DAY = 24 * 60 * 60 * 1000;

/** A token for a personal link: short, unguessable, safe in a URL. */
export function linkToken(): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = new Uint8Array(10);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => abc[b % abc.length]).join("");
}

/** Record a visit. Repeat visits from the same browser within half an hour count once. */
export async function recordVisit(visitor: string, token: string | null): Promise<void> {
  const db = serviceClient();
  const me = await whoAmI().catch(() => null);
  if (me?.admin) return;
  const link = token ? (await db.from("about_links").select("id").eq("token", token).maybeSingle()).data : null;
  if (visitor) {
    const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const { data: recent } = await db.from("page_visits").select("id").eq("page", PAGE).eq("visitor", visitor).gte("at", since).limit(1);
    if (recent?.length) return;
  }
  const { error } = await db.from("page_visits").insert({ page: PAGE, visitor, user_id: me?.user.id ?? null, link_id: link?.id ?? null });
  if (error) throw new PeopleError(`The visit wasn't recorded (${error.message}).`, 502);
}

export type Named = { name: string; email: string; how: "signed in" | "personal link"; visits: number; last: string };
export type AboutLink = { id: string; name: string; email: string; token: string; createdAt: string; visits: number; last: string | null };
export type AboutStats = { total: number; week: number; visitors: number; visitorsWeek: number; requests: number; named: Named[]; links: AboutLink[] };

const fullName = (u: User | undefined) => `${String(u?.user_metadata?.first_name ?? "")} ${String(u?.user_metadata?.last_name ?? "")}`.trim() || u?.email || "Someone";

export async function aboutStats(): Promise<AboutStats> {
  const db = serviceClient();
  const [{ data: visits, error }, { data: links }, { count: requests }] = await Promise.all([
    db.from("page_visits").select("at,visitor,user_id,link_id").eq("page", PAGE).order("at", { ascending: false }).limit(20000),
    db.from("about_links").select("id,name,email,token,created_at").order("created_at", { ascending: false }),
    db.from("access_requests").select("id", { count: "exact", head: true }).eq("source", "about"),
  ]);
  if (error) throw new PeopleError(/page_visits/.test(error.message) ? "Run supabase/migrations/0025_about_visits.sql to count visits." : error.message, 502);
  const rows = visits ?? [];
  const weekAgo = Date.now() - 7 * DAY;
  const who = (r: { visitor: string; user_id: string | null; link_id: string | null }) => r.user_id ? `u:${r.user_id}` : r.link_id ? `l:${r.link_id}` : `v:${r.visitor}`;
  const thisWeek = rows.filter((r) => new Date(r.at).getTime() >= weekAgo);
  // Names: signed-in colleagues, and personal links.
  const byKey = new Map<string, { visits: number; last: string; user_id: string | null; link_id: string | null }>();
  for (const r of rows) {
    if (!r.user_id && !r.link_id) continue;
    const k = who(r);
    const e = byKey.get(k) ?? { visits: 0, last: r.at, user_id: r.user_id, link_id: r.link_id };
    e.visits++;
    byKey.set(k, e);
  }
  const linkById = new Map((links ?? []).map((l) => [l.id, l]));
  const named: Named[] = [];
  for (const e of byKey.values()) {
    if (e.user_id) {
      const { data } = await db.auth.admin.getUserById(e.user_id);
      named.push({ name: fullName(data.user ?? undefined), email: data.user?.email ?? "", how: "signed in", visits: e.visits, last: e.last });
    } else if (e.link_id && linkById.has(e.link_id)) {
      const l = linkById.get(e.link_id)!;
      named.push({ name: l.name, email: l.email, how: "personal link", visits: e.visits, last: e.last });
    }
  }
  named.sort((a, b) => b.last.localeCompare(a.last));
  return {
    total: rows.length,
    week: thisWeek.length,
    visitors: new Set(rows.map(who)).size,
    visitorsWeek: new Set(thisWeek.map(who)).size,
    requests: requests ?? 0,
    named,
    links: (links ?? []).map((l) => {
      const mine = rows.filter((r) => r.link_id === l.id);
      return { id: l.id, name: l.name, email: l.email, token: l.token, createdAt: l.created_at, visits: mine.length, last: mine[0]?.at ?? null };
    }),
  };
}

/** A personal link to About for a named person. */
export async function makeAboutLink(name: string, email: string, by: User): Promise<{ token: string }> {
  if (!name.trim()) throw new PeopleError("Give their name.");
  const token = linkToken();
  const { error } = await serviceClient().from("about_links").insert({ token, name: name.trim().slice(0, 120), email: email.trim().toLowerCase().slice(0, 320), created_by: by.id });
  if (error) throw new PeopleError(/about_links/.test(error.message) ? "Run supabase/migrations/0025_about_visits.sql first." : error.message, 502);
  return { token };
}
