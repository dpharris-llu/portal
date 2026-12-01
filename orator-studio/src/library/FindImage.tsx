"use client";
/**
 * Find an image (find/images.ts): comics from xkcd and openly licensed
 * images from Openverse, only ones you may use. Adding one keeps it in your
 * Library at projector quality, with its credit and licence filled in, so the
 * credit can show under it on the page.
 */
import { useState } from "react";
import type { Repo } from "@/knowledge/repo";
import type { LibraryItem } from "@/knowledge/types";
import type { FoundImage, ImageSource } from "@/find/images";
import { storeFile } from "./files";
import { Working } from "@/components/Working";

const ABOUT: Record<ImageSource, { tab: string; placeholder: string; note: string }> = {
  xkcd: {
    tab: "Comics (xkcd)",
    placeholder: "A word from a comic's title, or its number: significant, peer review, 882",
    note: "xkcd is free for non-commercial use with credit (CC BY-NC 2.5): fine for teaching and talks. The credit is added for you. Searches comic titles.",
  },
  openverse: {
    tab: "Openly licensed images",
    placeholder: "cartoon nurse, tired doctor, microscope illustration",
    note: "From Openverse: openly licensed images, each kept with its licence and credit. NC means non-commercial use only; ND means show it unchanged.",
  },
};

const extOf = (type: string) => (type.includes("png") ? "png" : type.includes("gif") ? "gif" : type.includes("webp") ? "webp" : type.includes("svg") ? "svg" : "jpg");

export function FindImage({ k, onAdded, scope = "personal" }: { k: Repo; onAdded: (item: LibraryItem) => void | Promise<void>; scope?: LibraryItem["scope"] }) {
  const [source, setSource] = useState<ImageSource>("xkcd");
  const [q, setQ] = useState("");
  const [results, setResults] = useState<FoundImage[] | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [added, setAdded] = useState<Set<string>>(new Set());

  async function search(e?: React.FormEvent) {
    e?.preventDefault();
    if (!q.trim()) return;
    setBusy(source === "xkcd" ? "Searching xkcd…" : "Searching Openverse…");
    setError("");
    setResults(null);
    try {
      const res = await fetch("/api/images/search", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ source, q }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "The search didn't work. Try again.");
      setResults(j.results ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy("");
    }
  }

  async function add(img: FoundImage) {
    setBusy(`Adding “${img.title}” to your Library…`);
    setError("");
    try {
      const res = await fetch("/api/images/fetch", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: img.image }) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "The image couldn't be fetched.");
      const blob = await res.blob();
      const name = `${img.title.replace(/[^\w -]+/g, "").trim().slice(0, 60) || img.id}.${extOf(blob.type)}`;
      const where = await storeFile(new File([blob], name, { type: blob.type }), scope);
      const item = await k.addLibraryItem({ kind: "image", scope, title: img.title, alt: img.alt, credit: img.credit, tags: [img.source === "xkcd" ? "comic" : "openly licensed"], ...where });
      setAdded((a) => new Set(a).add(img.id));
      await onAdded(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="row" style={{ gap: 6 }} role="tablist" aria-label="Where to look">
        {(Object.keys(ABOUT) as ImageSource[]).map((s) => (
          <button key={s} role="tab" aria-selected={source === s} className={source === s ? "small primary" : "small"} onClick={() => { setSource(s); setResults(null); }}>{ABOUT[s].tab}</button>
        ))}
      </div>
      <p className="small muted" style={{ margin: 0 }}>{ABOUT[source].note}</p>
      <form className="row" onSubmit={search}>
        <input aria-label="Look for" placeholder={ABOUT[source].placeholder} value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 260px" }} />
        <button className="primary small" disabled={!q.trim() || Boolean(busy)}>Search</button>
      </form>
      {busy && <Working>{busy}</Working>}
      {error && <p className="small error" role="alert" style={{ margin: 0 }}>{error}</p>}
      {results && results.length === 0 && <p className="small muted" style={{ margin: 0 }}>Nothing found. Try other words{source === "xkcd" ? " (xkcd is searched by title), or Openly licensed images" : ""}.</p>}
      {results && results.length > 0 && (
        <ul className="find-grid">
          {results.map((img) => (
            <li key={img.id}>
              <span className="find-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" />
              </span>
              <strong className="small">{img.title}</strong>
              <span className="small muted">{[img.creator, img.license].filter(Boolean).join(" · ")}</span>
              <span className="row" style={{ gap: 6 }}>
                <button className="small primary" disabled={Boolean(busy) || added.has(img.id)} onClick={() => void add(img)}>{added.has(img.id) ? "In your Library" : "Add"}</button>
                <a className="small" href={img.page} target="_blank" rel="noopener noreferrer">Where it&apos;s from ↗</a>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
