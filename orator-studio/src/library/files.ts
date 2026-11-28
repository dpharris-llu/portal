"use client";
/**
 * The Library's files (F-160). Online they live in the private "library"
 * bucket of Supabase Storage: a person's under their own folder, the LLU
 * library's under llu/. They're shown through signed links that expire, so a
 * file is never public. In local mode (no sign-in) they're kept in this
 * browser, as imported images always were.
 *
 * Pages refer to a Library image as `library:<item id>`, so the same page
 * shows it on any computer the author signs in from.
 */
import { browserSupabase } from "@/lib/supabase/client";
import { getAsset, putAsset } from "@/lib/assets";
import { knowledge } from "@/knowledge/client";
import type { LibraryItem, LibraryKind } from "@/knowledge/types";

export const BUCKET = "library";
export const MAX_BYTES = 50 * 1024 * 1024;

const safeName = (name: string) => name.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").slice(-80) || "file";

function friendly(message: string): string {
  if (/bucket not found/i.test(message)) return "The Library isn't set up in the database yet: run supabase/migrations/0013_library.sql in the Supabase SQL Editor.";
  if (/exceeded|too large|payload/i.test(message)) return "That file is larger than 50 MB, the most the Library takes.";
  if (/row-level security|unauthorized|not allowed/i.test(message)) return "You can't add files there.";
  return `The file couldn't be stored (${message}).`;
}

/**
 * Store a file; returns where it went. Images are first brought to projector
 * quality (src/library/downsample.ts), so a print-quality original is never
 * stored, and their hidden details (such as GPS location) are removed.
 */
export async function storeFile(input: File, scope: LibraryItem["scope"] = "personal"): Promise<{ storage_path: string; mime: string; size_bytes: number; width?: number; height?: number }> {
  let file = input;
  let size: { width: number; height: number } | null = null;
  if (input.type.startsWith("image/") || /\.hei[cf]$/i.test(input.name)) {
    const { toProjectorQuality } = await import("./downsample");
    const out = await toProjectorQuality(input);
    file = out.file;
    if (out.width) size = { width: out.width, height: out.height };
  }
  if (file.size > MAX_BYTES) throw new Error("That file is larger than 50 MB, the most the Library takes.");
  const id = crypto.randomUUID();
  const sb = browserSupabase();
  if (!sb) {
    await putAsset(`lib-${id}`, file);
    return { storage_path: `local:lib-${id}`, mime: file.type, size_bytes: file.size, ...(size ?? {}) };
  }
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new Error("Sign in to add to your Library.");
  const path = `${scope === "llu" ? "llu" : data.user.id}/${id}-${safeName(file.name)}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
  if (error) throw new Error(friendly(error.message));
  return { storage_path: path, mime: file.type, size_bytes: file.size, ...(size ?? {}) };
}

const urls = new Map<string, { url: string; until: number }>();

/** Something an <img> or a download link can use, for a stored file. Signed links last an hour; they're reused for 50 minutes. */
export async function fileUrl(path: string): Promise<string | null> {
  const hit = urls.get(path);
  if (hit && hit.until > Date.now()) return hit.url;
  if (path.startsWith("local:")) {
    const blob = await getAsset(path.slice(6));
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    urls.set(path, { url, until: Number.POSITIVE_INFINITY });
    return url;
  }
  const sb = browserSupabase();
  if (!sb) return null;
  const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error || !data) return null;
  urls.set(path, { url: data.signedUrl, until: Date.now() + 50 * 60 * 1000 });
  return data.signedUrl;
}

export async function removeFile(path: string | null): Promise<void> {
  if (!path || path.startsWith("local:")) return;
  const sb = browserSupabase();
  if (sb) await sb.storage.from(BUCKET).remove([path]);
}

/** A Library item's address, for a page block that refers to it as `library:<id>`. */
export async function libraryUrl(itemId: string): Promise<string | null> {
  const [item] = await knowledge().db.select("library_items", { id: itemId });
  if (!item) return null;
  return item.storage_path ? fileUrl(item.storage_path) : item.url;
}

/** An image's size in pixels, for laying it out; null if it can't be read. */
export async function imageSize(file: File): Promise<{ width: number; height: number } | null> {
  try {
    const bmp = await createImageBitmap(file);
    const size = { width: bmp.width, height: bmp.height };
    bmp.close();
    return size;
  } catch {
    return null;
  }
}

/** Kind of a file by its type. */
export const kindOfFile = (f: File): LibraryKind => (f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name) ? "image" : "file");

/** A video link (YouTube, Vimeo, or one the author marks as video), with YouTube's own still where there is one. */
export function videoInfo(url: string): { provider: "youtube" | "vimeo" | "panopto" | null; id: string | null; still: string | null } {
  const yt = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  if (yt) return { provider: "youtube", id: yt[1], still: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` };
  const vm = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
  if (vm) return { provider: "vimeo", id: vm[1], still: null };
  // Panopto (LLU's video service): its stills need signing in, so none is shown.
  const pp = /\.panopto\.(?:com|eu)\/Panopto\/Pages\/(?:Viewer|Embed)\.aspx\?(?:.*&)?id=([0-9a-f-]{36})/i.exec(url);
  if (pp) return { provider: "panopto", id: pp[1], still: null };
  return { provider: null, id: null, still: null };
}
export const looksLikeVideo = (url: string) => videoInfo(url).provider !== null;

/** The address that plays a video inside the page, or null when it can only be opened in its own tab. */
export function embedUrl(url: string): string | null {
  const v = videoInfo(url);
  if (v.provider === "youtube") return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`;
  if (v.provider === "vimeo") return `https://player.vimeo.com/video/${v.id}?autoplay=1`;
  if (v.provider === "panopto") return `${url.replace(/\/Viewer\.aspx/i, "/Embed.aspx").replace(/#.*$/, "")}&autoplay=true`;
  return null;
}

/** "llu.edu/news/rest": short enough to read from the back of a room. */
export function shortAddress(url: string): string {
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/$/, "");
    const s = `${u.host.replace(/^www\./, "")}${path}`;
    return s.length > 48 ? `${s.slice(0, 45)}…` : s;
  } catch {
    return url;
  }
}

/** A link the author typed, checked: web addresses only. */
export function cleanUrl(input: string): string | null {
  const t = input.trim();
  if (!t) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
