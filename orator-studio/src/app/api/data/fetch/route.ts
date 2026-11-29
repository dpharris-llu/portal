import { NextResponse } from "next/server";
import { XMLParser } from "fast-xml-parser";
import { z } from "zod";
import { deployed, serverAccess } from "@/lib/serverAccess";
import { serviceClient } from "@/lib/people";
import { supabaseConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

/**
 * Fetch a live data feed (0016) for a page. Only signed-in people, only from
 * hosts an administrator approved, only https, at most 2 MB, within 10
 * seconds; redirects only within the same host. JSON comes back as it is;
 * XML, RSS and CSV are turned into the same kind of data. Each address is
 * fetched at most once a minute, whoever asks: the presenter, the audience
 * screen and the editor share one fetch.
 */
const Body = z.object({ url: z.string().url().max(2000) });
const MAX_BYTES = 2 * 1024 * 1024;
const cache = new Map<string, { at: number; body: { fetchedAt: string; data: unknown } }>();

async function approved(host: string): Promise<boolean> {
  if (!supabaseConfig()) return !deployed(); // local development without a database: any host
  const { data } = await serviceClient().from("data_hosts").select("host").eq("host", host).maybeSingle();
  return Boolean(data);
}

function parse(text: string, type: string): unknown {
  const t = text.trim();
  if (/json/.test(type) || t.startsWith("{") || t.startsWith("[")) return JSON.parse(t);
  if (/xml|rss|atom/.test(type) || t.startsWith("<")) return new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" }).parse(t);
  // CSV: the first row names the columns.
  const rows = t.split(/\r?\n/).filter(Boolean).map((r) => r.split(",").map((c) => c.replace(/^"|"$/g, "").trim()));
  const [head, ...rest] = rows;
  return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

export async function POST(request: Request) {
  const access = await serverAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Give the feed's web address." }, { status: 400 });
  const url = new URL(parsed.data.url);
  // Development only: a stand-in feed on this computer may use plain http.
  const localTest = !deployed() && !supabaseConfig() && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
  if (url.protocol !== "https:" && !localTest) return NextResponse.json({ error: "Feeds must use https." }, { status: 400 });
  if (!(await approved(url.hostname))) return NextResponse.json({ error: `${url.hostname} isn't an approved host. An administrator can approve it in Curate → Live data.` }, { status: 403 });

  const hit = cache.get(url.href);
  if (hit && Date.now() - hit.at < 60_000) return NextResponse.json(hit.body);
  // PubMed: the server adds its NCBI key (more requests a second); the key never reaches the browser.
  const target = new URL(url);
  if (target.hostname === "eutils.ncbi.nlm.nih.gov" && process.env.NCBI_API_KEY && !target.searchParams.has("api_key")) target.searchParams.set("api_key", process.env.NCBI_API_KEY);
  try {
    let res = await fetch(target, { redirect: "manual", signal: AbortSignal.timeout(10_000), headers: { "User-Agent": "OratorStudio (https://orator-studio-dusky.vercel.app)", Accept: "application/geo+json, application/json, application/xml, text/csv;q=0.9, */*;q=0.5" } });
    if (res.status >= 300 && res.status < 400) {
      const next = new URL(res.headers.get("location") ?? "", url);
      if (next.hostname !== url.hostname || (next.protocol !== "https:" && !localTest)) return NextResponse.json({ error: "The feed redirected to another site, which isn't allowed." }, { status: 502 });
      res = await fetch(next, { redirect: "error", signal: AbortSignal.timeout(10_000), headers: { "User-Agent": "OratorStudio (https://orator-studio-dusky.vercel.app)" } });
    }
    if (res.status === 429 || res.status === 403) return NextResponse.json({ error: `${url.hostname} is refusing automated requests (${res.status}). Some sites block feeds to servers; this one may not be usable, or may work later.` }, { status: 502 });
    if (!res.ok) return NextResponse.json({ error: `The feed answered ${res.status}${res.statusText ? ` ${res.statusText}` : ""}.` }, { status: 502 });
    if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) return NextResponse.json({ error: "The feed is larger than 2 MB." }, { status: 502 });
    const text = await res.text();
    if (text.length > MAX_BYTES) return NextResponse.json({ error: "The feed is larger than 2 MB." }, { status: 502 });
    const body = { fetchedAt: new Date().toISOString(), data: parse(text, res.headers.get("content-type") ?? "") };
    cache.set(url.href, { at: Date.now(), body });
    return NextResponse.json(body);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error && e.name === "TimeoutError" ? "The feed didn't answer within 10 seconds." : `The feed couldn't be read (${e instanceof Error ? e.message : String(e)}).` }, { status: 502 });
  }
}
