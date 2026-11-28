"use client";
/** Adding to the Library from anywhere (the Library page, a presentation's materials, a page): files and links. */
import type { Repo } from "@/knowledge/repo";
import type { LibraryItem } from "@/knowledge/types";
import { cleanUrl, kindOfFile, looksLikeVideo, storeFile } from "./files";

export const titleFromName = (name: string) => name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim() || "Untitled";

/** Store files (images at projector quality) and add them to the Library. */
export async function addFiles(k: Repo, files: File[], scope: LibraryItem["scope"] = "personal", onProgress?: (msg: string) => void): Promise<LibraryItem[]> {
  const out: LibraryItem[] = [];
  for (const [i, file] of files.entries()) {
    onProgress?.(`Storing ${file.name} (${i + 1} of ${files.length})…`);
    const where = await storeFile(file, scope);
    out.push(await k.addLibraryItem({ kind: kindOfFile(file), scope, title: titleFromName(file.name), ...where }));
  }
  return out;
}

/** Add a link (a video if it's one) to the Library. */
export async function addLink(k: Repo, address: string, title: string, scope: LibraryItem["scope"] = "personal"): Promise<LibraryItem> {
  const url = cleanUrl(address);
  if (!url) throw new Error("That isn't a web address.");
  return k.addLibraryItem({ kind: looksLikeVideo(url) ? "video" : "link", scope, title: title.trim() || url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 80), url });
}
