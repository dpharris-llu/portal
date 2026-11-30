import { getStore } from "@/audience/store";
import { respondWith } from "@/audience/http";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** A presentation the room may save, with no account: only while the presenter allows it, for a week. */
export async function GET(_request: Request, { params }: Ctx) {
  const { id } = await params;
  return respondWith(() => getStore().savedRoom(id), (room) => ({ room }));
}
