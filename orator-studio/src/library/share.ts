"use client";
/**
 * The materials a presentation shares with the room (F-163), ready for
 * phones: links and videos as they are; files and images as private links
 * that last 7 days, so a handout can be downloaded after the talk without
 * making the file public. In local mode files can't reach phones (they live
 * in this browser), so only links are shared.
 */
import { browserSupabase } from "@/lib/supabase/client";
import { knowledge } from "@/knowledge/client";
import type { SharedMaterial } from "@/audience/model";
import { BUCKET } from "./files";

export const SHARE_DAYS = 7;

export async function sharedMaterialsFor(presentationId: string): Promise<{ materials: SharedMaterial[]; skipped: number }> {
  const rows = (await knowledge().materialsOf(presentationId)).filter((r) => r.material.shared);
  const sb = browserSupabase();
  const out: SharedMaterial[] = [];
  let skipped = 0;
  for (const { item } of rows) {
    if (item.url) {
      out.push({ title: item.title || item.url, kind: item.kind, url: item.url });
      continue;
    }
    if (!item.storage_path || item.storage_path.startsWith("local:") || !sb) {
      skipped++;
      continue;
    }
    const { data } = await sb.storage.from(BUCKET).createSignedUrl(item.storage_path, SHARE_DAYS * 24 * 3600, { download: item.kind === "file" ? item.title || true : false });
    if (data?.signedUrl) out.push({ title: item.title || "File", kind: item.kind, url: data.signedUrl });
    else skipped++;
  }
  return { materials: out, skipped };
}
