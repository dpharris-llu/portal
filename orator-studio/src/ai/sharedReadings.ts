import "server-only";
/**
 * Shared readings of public papers (migration 0008): Claude's reading of an
 * exact text, kept once on the server and reused by anyone who opens the same
 * text from the public databases. Only the server reads or writes them.
 */
import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/supabase/config";
import { modelFor } from "./models";
import { READING_VERSION } from "./evidence";

let admin: SupabaseClient | null | undefined;
function db(): SupabaseClient | null {
  if (admin !== undefined) return admin;
  const cfg = supabaseConfig();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  admin = cfg && key ? createClient(cfg.url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return admin;
}

/**
 * The reading method: a new model or new instructions mean readings are made
 * afresh. `variant` "own" is the reading of an author's own writing (findings
 * plus the statements they made), shared among its co-authors.
 */
export const readingMethod = (variant = "") => `${modelFor("read_paper").model}/${READING_VERSION}${variant ? `/${variant}` : ""}`;

/** The key for one text read by the current method. */
export const readingKey = (text: string, variant = "") => createHash("sha256").update(readingMethod(variant)).update("\u0000").update(text).digest("hex");

export async function sharedReading(key: string): Promise<{ reading: unknown; at: string } | null> {
  const d = db();
  if (!d) return null;
  const { data } = await d.from("shared_readings").select("reading,created_at,uses").eq("key", key).maybeSingle();
  if (!data) return null;
  await d.from("shared_readings").update({ uses: (data.uses ?? 0) + 1, last_used_at: new Date().toISOString() }).eq("key", key);
  return { reading: data.reading, at: data.created_at as string };
}

export async function storeReading(key: string, reading: unknown, title: string, replacedReason?: string, variant = ""): Promise<void> {
  const d = db();
  if (!d) return;
  const { error } = await d.from("shared_readings").upsert({ key, method: readingMethod(variant), reading, title: title.slice(0, 300), created_at: new Date().toISOString(), ...(replacedReason ? { replaced_reason: replacedReason } : {}) });
  if (error) console.error("[shared readings] not stored:", error.message);
}
