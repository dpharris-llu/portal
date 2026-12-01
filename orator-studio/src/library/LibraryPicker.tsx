"use client";
/**
 * Choose an item from the Library (yours or LLU's), or add one on the spot:
 * upload files or add a link, which go into your Library and are chosen.
 */
import { useEffect, useMemo, useState } from "react";
import type { Repo } from "@/knowledge/repo";
import type { LibraryItem, LibraryKind } from "@/knowledge/types";
import { addFiles, addLink } from "./add";
import { Thumb } from "./Thumb";
import { Working } from "@/components/Working";
import { FindImage } from "./FindImage";

export function LibraryPicker({ k, onPick, kinds, exclude, pickLabel = "Add" }: { k: Repo; onPick: (item: LibraryItem) => void | Promise<void>; kinds?: LibraryKind[]; exclude?: Set<string>; pickLabel?: string }) {
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [scope, setScope] = useState<LibraryItem["scope"]>("personal");
  const [q, setQ] = useState("");
  const [link, setLink] = useState({ url: "", title: "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [finding, setFinding] = useState(false);
  const load = () => k.listLibrary().then(setItems).catch((e) => { setItems([]); setError(e instanceof Error ? e.message : String(e)); });
  useEffect(() => {
    void load();
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return (items ?? [])
      .filter((i) => i.scope === scope && (!kinds || kinds.includes(i.kind)) && !exclude?.has(i.id))
      .filter((i) => words.every((w) => `${i.title} ${i.tags.join(" ")} ${i.alt}`.toLowerCase().includes(w)));
  }, [items, scope, q, kinds, exclude]);
  const takesFiles = !kinds || kinds.includes("image") || kinds.includes("file");
  const takesLinks = !kinds || kinds.includes("link") || kinds.includes("video");

  async function run(label: string, f: () => Promise<LibraryItem[]>) {
    setBusy(label);
    setError("");
    try {
      const added = await f();
      for (const item of added) await onPick(item);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="row" style={{ gap: 6 }}>
        <button className={scope === "personal" ? "small primary" : "small"} onClick={() => setScope("personal")}>Your Library</button>
        <button className={scope === "llu" ? "small primary" : "small"} onClick={() => setScope("llu")}>LLU library</button>
        <input aria-label="Search the Library" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 160px" }} />
      </div>
      {scope === "personal" && (takesFiles || takesLinks) && (
        <div className="row small" style={{ alignItems: "flex-end" }}>
          {takesFiles && (
            <label className="button small" style={{ cursor: "pointer" }}>
              Upload
              <input type="file" multiple hidden accept={kinds && !kinds.includes("file") ? "image/*" : undefined} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) void run("Storing…", () => addFiles(k, files, "personal", setBusy)); }} />
            </label>
          )}
          {takesLinks && (
            <form className="row" style={{ flex: "1 1 300px", gap: 6 }} onSubmit={(e) => { e.preventDefault(); void run("Adding…", async () => [await addLink(k, link.url, link.title)]).then(() => setLink({ url: "", title: "" })); }}>
              <input aria-label="Link" placeholder="Paste a link (Panopto, YouTube, a web page)" value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} style={{ flex: "2 1 180px" }} />
              <input aria-label="Title" placeholder="Title" value={link.title} onChange={(e) => setLink({ ...link, title: e.target.value })} style={{ flex: "1 1 100px" }} />
              <button className="small" disabled={!link.url.trim()}>Add link</button>
            </form>
          )}
        </div>
      )}
      {scope === "personal" && takesFiles && (
        <div className="stack" style={{ gap: 8 }}>
          <button className="small" style={{ alignSelf: "flex-start" }} aria-expanded={finding} onClick={() => setFinding(!finding)}>{finding ? "Close Find an image" : "Find an image: comics and openly licensed"}</button>
          {finding && <FindImage k={k} onAdded={async (item) => { await onPick(item); await load(); }} />}
        </div>
      )}
      {busy && <Working>{busy}</Working>}
      {error && <p className="small error" role="alert">{error}</p>}
      {items === null ? (
        <p className="small muted">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="small muted">{scope === "llu" ? "Nothing here from the LLU library." : "Nothing to choose yet: upload something or add a link above."}</p>
      ) : (
        <ul className="lib-grid small-grid">
          {shown.map((i) => (
            <li key={i.id}>
              <button className="lib-card" disabled={Boolean(busy)} onClick={() => void run("Adding…", async () => { await onPick(i); return []; })} title={`${pickLabel}: ${i.title}`}>
                <Thumb item={i} />
                <span className="lib-title">{i.title || "Untitled"}</span>
                <span className="lib-meta">{i.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
