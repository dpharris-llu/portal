import { NextResponse } from "next/server";
import { getStore } from "@/audience/store";
import { respondWith } from "@/audience/http";
import { Device } from "@/audience/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ code: string }> };

/** The pages a joined device may see: those the presenter has shown, never those ahead. */
export async function GET(request: Request, { params }: Ctx) {
  const { code } = await params;
  const device = Device.safeParse(new URL(request.url).searchParams.get("device"));
  if (!device.success) return NextResponse.json({ error: "Invalid device." }, { status: 400 });
  return respondWith(() => getStore().roomPages(code, device.data), (pages) => ({ pages }));
}
