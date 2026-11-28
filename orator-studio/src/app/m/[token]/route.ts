import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

const BUCKET = "library";
/** Long enough to start a download; the lasting link itself is this route. */
const HANDOFF_SECONDS = 120;

function gone(message: string, status = 404) {
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OratorStudio</title><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem;color:#1d2433"><p style="font-weight:700;color:#002255">OratorStudio</p><p>${message}</p></body>`;
  return new NextResponse(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

/**
 * A lasting link to a shared material (F-163): it works for as long as the
 * presenter shares it. Each time it's opened, the material is checked to be
 * still shared, and a file is handed over through a fresh private link that
 * lasts two minutes, so the file itself never becomes public. Unsharing (or
 * removing the item) stops every copy of the link.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return gone("This link isn't valid.");
  const cfg = supabaseConfig();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!cfg || !key) return gone("Shared files aren't available on this server.", 501);
  const db = createClient(cfg.url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: material } = await db.from("presentation_materials").select("item_id, shared").eq("share_token", token).maybeSingle();
  if (!material?.shared) return gone("This material is no longer shared. Ask the presenter for it.");
  const { data: item } = await db.from("library_items").select("title, kind, url, storage_path").eq("id", material.item_id).maybeSingle();
  if (!item) return gone("This material has been removed.");
  if (item.url) return NextResponse.redirect(item.url, { status: 302, headers: { "cache-control": "no-store" } });
  if (!item.storage_path || String(item.storage_path).startsWith("local:")) return gone("This file isn't available online.");
  const { data: signed } = await db.storage.from(BUCKET).createSignedUrl(item.storage_path, HANDOFF_SECONDS, item.kind === "file" ? { download: item.title || true } : undefined);
  if (!signed?.signedUrl) return gone("The file couldn't be opened just now. Try again in a moment.", 502);
  return NextResponse.redirect(signed.signedUrl, { status: 302, headers: { "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}
