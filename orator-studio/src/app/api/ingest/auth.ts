import "server-only";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { serverSupabase } from "@/lib/supabase/server";

/** The signed-in person's database client, or the response to send. Ingestion runs on the server's database. */
export async function signedIn(): Promise<{ sb: SupabaseClient } | { response: NextResponse }> {
  const sb = await serverSupabase();
  if (!sb) return { response: NextResponse.json({ error: "Ingestion needs sign-in: it reads in the background on the server.", code: "no_database" }, { status: 501 }) };
  const { data } = await sb.auth.getUser();
  if (!data.user) return { response: NextResponse.json({ error: "Sign in first." }, { status: 401 }) };
  return { sb };
}

/** Signed in, or sign-in not set up (local use): enough for looking things up in OpenAlex. */
export async function mayLookUp(): Promise<NextResponse | null> {
  const sb = await serverSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ? null : NextResponse.json({ error: "Sign in first." }, { status: 401 });
}
