import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveCited } from "@/find/server";
import { serverSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Cite = z.object({ title: z.string().max(400).optional(), doi: z.string().max(200).optional(), authors: z.string().max(300).optional(), year: z.string().max(10).optional() });
const Body = z.object({ cites: z.array(Cite).min(1).max(12) });

/** The references already named on a page, looked up by DOI or exact-enough title (a tester's suggestion). */
export async function POST(request: Request) {
  const supabase = await serverSupabase();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  return NextResponse.json(await resolveCited(parsed.data.cites));
}
