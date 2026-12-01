import "server-only";
/** Fetching from xkcd and the explain xkcd wiki, for Find an image (parsing is in images.ts). */
import { explainXkcdNumbers, parseXkcdArchive, xkcdImage, type FoundImage, type XkcdEntry } from "./images";

// A generic name: nothing about the person searching is sent.
export const UA = { "User-Agent": "OratorStudio image search (+https://orator-studio-dusky.vercel.app/about)" };

/** Every comic's number and title (changes a few times a week: kept for a day). */
export async function xkcdArchive(): Promise<XkcdEntry[]> {
  const res = await fetch("https://xkcd.com/archive/", { headers: UA, next: { revalidate: 86400 }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`xkcd answered ${res.status}`);
  return parseXkcdArchive(await res.text());
}

/** One comic, or null (a comic never changes: kept for a week). */
export async function xkcdComic(num: number): Promise<(FoundImage & { rawTitle: string }) | null> {
  const r = await fetch(`https://xkcd.com/${num}/info.0.json`, { headers: UA, next: { revalidate: 604800 }, signal: AbortSignal.timeout(8_000) }).catch(() => null);
  if (!r?.ok) return null;
  const j = await r.json().catch(() => null);
  return j ? { ...xkcdImage(j), rawTitle: String(j.safe_title || j.title || "") } : null;
}

/** Comics about the words asked for: the explain xkcd wiki searches transcripts and explanations, best first. */
export async function xkcdAbout(q: string): Promise<number[]> {
  const url = `https://www.explainxkcd.com/wiki/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=20&srnamespace=0&format=json`;
  const r = await fetch(url, { headers: { ...UA, Accept: "application/json" }, next: { revalidate: 86400 }, signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`explain xkcd answered ${r.status}`);
  return explainXkcdNumbers(await r.json());
}
