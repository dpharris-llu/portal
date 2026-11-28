"use client";
/**
 * The materials a presentation shares with the room (F-163), ready for
 * phones: links and videos as they are; files and images through their
 * lasting OratorStudio link (/m/<token>), which works for as long as they're
 * shared and stops when the presenter unshares them. The file itself is never
 * public. In local mode files can't reach phones (they live in this browser),
 * so only links are shared.
 */
import { browserSupabase } from "@/lib/supabase/client";
import { knowledge } from "@/knowledge/client";
import type { SharedMaterial } from "@/audience/model";

export async function sharedMaterialsFor(presentationId: string): Promise<{ materials: SharedMaterial[]; skipped: number }> {
  const k = knowledge();
  const rows = (await k.materialsOf(presentationId)).filter((r) => r.material.shared);
  const online = Boolean(browserSupabase());
  const out: SharedMaterial[] = [];
  let skipped = 0;
  for (const { material, item } of rows) {
    if (item.url) {
      out.push({ title: item.title || item.url, kind: item.kind, url: item.url });
      continue;
    }
    if (!online || !item.storage_path || item.storage_path.startsWith("local:")) {
      skipped++;
      continue;
    }
    // Shared before lasting links existed: give it a token now.
    const token = material.share_token ?? (await k.setMaterialShared(presentationId, item.id, true)).share_token;
    if (token) out.push({ title: item.title || "File", kind: item.kind, url: `${window.location.origin}/m/${token}` });
    else skipped++;
  }
  return { materials: out, skipped };
}
