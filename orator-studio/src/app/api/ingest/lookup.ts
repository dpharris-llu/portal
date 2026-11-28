import "server-only";
import { NextResponse } from "next/server";
import { SearchError } from "@/find/server";

/** OpenAlex lookups answer the same way: the result, or a plain reason. */
export async function lookUp(run: () => Promise<unknown>): Promise<NextResponse> {
  try {
    return NextResponse.json(await run());
  } catch (e) {
    if (e instanceof SearchError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("[ingest] lookup failed", e);
    return NextResponse.json({ error: "OpenAlex couldn't be reached. Try again in a moment." }, { status: 502 });
  }
}
