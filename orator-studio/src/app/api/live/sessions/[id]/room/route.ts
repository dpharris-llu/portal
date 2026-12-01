import { NextResponse } from "next/server";
import { z } from "zod";
import { getStore } from "@/audience/store";
import { respondWith } from "@/audience/http";
import { ROOM_COPY_MAX_BYTES, type RoomCopy } from "@/audience/room";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** A page's sources, for the room to tap (see room.ts RoomSource). */
const SOURCE = z.object({
  n: z.number().int().min(1).max(10000),
  citation: z.string().max(2000),
  short: z.string().max(400),
  link: z.string().max(2000).regex(/^https?:\/\//i).nullable(),
  ours: z.boolean().optional(),
  facts: z.array(z.object({ text: z.string().max(4000), quote: z.string().max(4000).nullable(), page: z.number().nullable(), checked: z.boolean(), role: z.enum(["supports", "qualifies", "contradicts"]) })).max(40),
});
const Copy = z.object({
  title: z.string().max(300),
  themeId: z.string().max(80),
  order: z.array(z.string().max(80)).max(500),
  backup: z.array(z.string().max(80)).max(500).optional(),
  allowSave: z.boolean().optional(),
  pages: z.record(z.string().max(80), z.object({ slide: z.object({ id: z.string(), claim: z.string(), blocks: z.array(z.unknown()) }).passthrough(), frame: z.object({}).passthrough(), sources: z.array(SOURCE).max(60).optional() })),
});

/** The presenter sends the room copy of the presentation: pages as the room may see them. */
export async function POST(request: Request, { params }: Ctx) {
  const { id } = await params;
  const raw = await request.text();
  if (raw.length > ROOM_COPY_MAX_BYTES) return NextResponse.json({ error: "The presentation is too large to send to the room (over 4 MB)." }, { status: 413 });
  const body = (() => {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  })();
  const copy = Copy.safeParse(body?.copy);
  if (typeof body?.key !== "string" || !copy.success) return NextResponse.json({ error: "Invalid room copy." }, { status: 400 });
  // Speaker notes never leave the presenter's browser, whatever was sent.
  for (const p of Object.values(copy.data.pages)) (p.slide as { notes?: string }).notes = "";
  return respondWith(() => getStore().setRoomCopy(id, body.key, copy.data as unknown as RoomCopy), () => ({ ok: true }));
}
