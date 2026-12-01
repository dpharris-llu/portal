"use client";
/**
 * Build the room copy of a presentation in the presenter's browser (see
 * room.ts). Images become links the room can open without signing in, for a
 * week: a Library image gets a week-long signed link; an image kept only in
 * this browser (an imported deck's) is uploaded to your Library storage first.
 * Without a database (local mode) images travel inside the copy.
 */
import type { Deck, Slide } from "@/model/types";
import { frameFor } from "@/layout/frame";
import { roomSlide, ROOM_COPY_DAYS, type RoomCopy } from "./room";
import { browserSupabase } from "@/lib/supabase/client";
import { getAsset } from "@/lib/assets";
import { knowledge } from "@/knowledge/client";
import { numberSources, sourceLink } from "@/build/citations";
import { isOurData } from "@/discover/ourData";
import type { RoomSource } from "./room";

/** Each page's sources, numbered as in the talk's references (build/citations.ts). None when the deck has no presentation. */
async function pageSources(deck: Deck): Promise<Record<string, RoomSource[]>> {
  const pid = deck.meta.presentationId;
  if (!pid) return {};
  const ev = await knowledge().outlineEvidence(pid);
  const { byPage } = numberSources(deck, ev);
  const sources = new Map(ev.sources.map((s) => [s.id, s]));
  const out: Record<string, RoomSource[]> = {};
  for (const [id, list] of Object.entries(byPage)) {
    out[id] = list.map((ps) => {
      const s = sources.get(ps.sourceId)!;
      return { n: ps.n, citation: (s.citation || s.title).trim(), short: s.short || s.title, link: sourceLink(s), ...(isOurData(s) ? { ours: true } : {}), facts: ps.facts };
    });
  }
  return out;
}

const WEEK_SECONDS = ROOM_COPY_DAYS * 24 * 60 * 60;
const BUCKET = "library";

async function blobToDataUrl(b: Blob): Promise<string> {
  return await new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });
}

/** A link the room can open for an image, or "" if it can't be shared. */
async function roomImage(src: string, uid: string | null): Promise<string> {
  if (!src.startsWith("library:") && !src.startsWith("asset:")) return src; // already a web address
  const sb = browserSupabase();
  if (src.startsWith("library:")) {
    const [item] = await knowledge().db.select("library_items", { id: src.slice(8) });
    if (!item) return "";
    if (!item.storage_path) return item.url ?? "";
    if (item.storage_path.startsWith("local:") || !sb) {
      const blob = await getAsset(item.storage_path.replace(/^local:/, ""));
      return blob ? blobToDataUrl(blob) : "";
    }
    const { data } = await sb.storage.from(BUCKET).createSignedUrl(item.storage_path, WEEK_SECONDS);
    return data?.signedUrl ?? "";
  }
  // asset:<id>: only in this browser. Upload it (once) to your own Library folder, then sign it for a week.
  const blob = await getAsset(src.slice(6));
  if (!blob) return "";
  if (!sb || !uid) return blobToDataUrl(blob);
  const path = `${uid}/room/${src.slice(6).replace(/[^\w.-]/g, "-")}`;
  const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || "image/png", upsert: true });
  if (up.error && !/exists/i.test(up.error.message)) return "";
  const { data } = await sb.storage.from(BUCKET).createSignedUrl(path, WEEK_SECONDS);
  return data?.signedUrl ?? "";
}

export async function buildRoomCopy(deck: Deck, themeId: string, allowSave = false): Promise<RoomCopy> {
  const sb = browserSupabase();
  const uid = sb ? ((await sb.auth.getUser()).data.user?.id ?? null) : null;
  const order = [...deck.narrative, ...deck.backup].filter((id) => deck.slides[id]);
  const links = new Map<string, Promise<string>>();
  const link = (src: string) => {
    if (!links.has(src)) links.set(src, roomImage(src, uid).catch(() => ""));
    return links.get(src)!;
  };
  const pages: RoomCopy["pages"] = {};
  // The room can tap a citation: each page carries its sources and the passages it rests on.
  const cited = await pageSources(deck).catch((e) => { console.error("[room] sources for the room couldn't be gathered:", e); return {} as Record<string, RoomSource[]>; });
  for (const id of order) {
    const s: Slide = roomSlide(deck.slides[id]);
    const blocks = await Promise.all(
      s.blocks.map(async (b) =>
        b.type === "image" ? { ...b, src: await link(b.src) } : b.type === "poll" && b.image?.src ? { ...b, image: { ...b.image, src: await link(b.image.src) } } : b,
      ),
    );
    pages[id] = { slide: { ...s, blocks }, frame: frameFor(deck, id), ...(cited[id]?.length ? { sources: cited[id] } : {}) };
  }
  return { title: deck.meta.title, themeId, order, backup: deck.backup.filter((id) => deck.slides[id]), pages, allowSave };
}
