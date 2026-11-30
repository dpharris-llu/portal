"use client";
/**
 * One Library item, edited (F-160): title, tags, alt text and credit for an
 * image, the address of a link. An image can be kept as evidence instead of
 * illustration: then it also enters the Body of Knowledge as a source, with
 * where it's from and what it shows (an unchecked fact in the author's words).
 */
import { useState } from "react";
import Link from "next/link";
import type { Repo } from "@/knowledge/repo";
import type { LibraryItem } from "@/knowledge/types";
import { cleanUrl, fileUrl, looksLikeVideo } from "./files";
import { Thumb } from "./Thumb";

export function ItemEditor({ k, item, canEdit, onChanged, onRemoved }: { k: Repo; item: LibraryItem; canEdit: boolean; onChanged: () => void; onRemoved: () => void }) {
  const [title, setTitle] = useState(item.title);
  const [tags, setTags] = useState(item.tags.join(", "));
  const [alt, setAlt] = useState(item.alt);
  const [credit, setCredit] = useState(item.credit);
  const [url, setUrl] = useState(item.url ?? "");
  const [evidence, setEvidence] = useState<{ from: string; shows: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isLink = item.kind === "link" || item.kind === "video";

  async function save() {
    setBusy(true);
    setError("");
    try {
      const u = isLink ? cleanUrl(url) : null;
      if (isLink && !u) throw new Error("That isn't a web address.");
      await k.updateLibraryItem(item.id, {
        title: title.trim(),
        tags: tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
        alt: alt.trim(),
        credit: credit.trim(),
        ...(isLink ? { url: u, kind: looksLikeVideo(u!) ? "video" : item.kind } : {}),
      });
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function keepAsEvidence() {
    if (!evidence) return;
    setBusy(true);
    setError("");
    try {
      const { source } = await k.keepSource(
        { kind: "document", origin: "yours", title: title.trim() || "Image", citation: evidence.from.trim(), short: evidence.from.trim().slice(0, 60) || title.trim(), url: null, annotation: "An image kept as evidence, in the Library." },
        [{ kind: "figure", text: evidence.shows.trim(), checked: false }],
      );
      await k.updateLibraryItem(item.id, { role: "evidence", source_id: source.id });
      setEvidence(null);
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  /** Archive (or bring back), or move to Trash: never erased, and pages that use it still show it (0026). */
  async function shelve(how: "archive" | "unarchive" | "trash") {
    setBusy(true);
    try {
      if (how === "trash") await k.deleteLibraryItem(item.id);
      else await k.archiveLibraryItem(item.id, how === "archive");
      onRemoved();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="lib-preview"><Thumb item={item} large /></div>
      <div className="row small">
        {item.storage_path && (
          <button className="small" onClick={async () => { const u = await fileUrl(item.storage_path!); if (u) window.open(u, "_blank", "noopener"); }}>Open the file</button>
        )}
        {item.url && <a className="button small" href={item.url} target="_blank" rel="noreferrer">Open the link</a>}
        <span className="muted">{item.scope === "llu" ? "LLU library" : "Your Library"}{item.size_bytes ? ` · ${(item.size_bytes / 1024 / 1024).toFixed(1)} MB` : ""}{item.width ? ` · ${item.width} × ${item.height}` : ""}</span>
      </div>
      <label>
        Title
        <input value={title} disabled={!canEdit} onChange={(e) => setTitle(e.target.value)} />
      </label>
      {isLink && (
        <label>
          Address
          <input value={url} disabled={!canEdit} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
        </label>
      )}
      {item.kind === "image" && (
        <label>
          What it shows (alt text)
          <textarea rows={2} value={alt} disabled={!canEdit} onChange={(e) => setAlt(e.target.value)} placeholder="For people who can't see it: what's in the picture, and why it's there" />
        </label>
      )}
      {(item.kind === "image" || item.kind === "file") && (
        <label>
          Credit
          <input value={credit} disabled={!canEdit} onChange={(e) => setCredit(e.target.value)} placeholder="Who owns it and its licence, or “my own”" />
        </label>
      )}
      <label>
        Tags
        <input value={tags} disabled={!canEdit} onChange={(e) => setTags(e.target.value)} placeholder="rest, nurses, campus" />
      </label>
      {error && <p className="small error" role="alert">{error}</p>}
      {canEdit && (
        <div className="row">
          <button className="primary small" disabled={busy} onClick={save}>Save</button>
          <span className="spacer" />
          {item.archived_at ? (
            <button className="small ghost" disabled={busy} onClick={() => void shelve("unarchive")} title="Back into your Library">Unarchive</button>
          ) : (
            <button className="small ghost" disabled={busy} onClick={() => void shelve("archive")} title="Out of sight in the Library; pages that use it still show it, and it comes back any time">Archive</button>
          )}
          <button className="small ghost danger" disabled={busy} onClick={() => void shelve("trash")} title="Move to Trash: pages that use it still show it, and it can be restored from Trash">Move to Trash</button>
        </div>
      )}

      {item.kind === "image" && canEdit && (
        <section className="pe-evidence stack" style={{ gap: 8 }}>
          {item.role === "evidence" && item.source_id ? (
            <p className="small" style={{ margin: 0 }}>Kept as evidence: <Link href={`/discover/sources/${item.source_id}`}>its source in your Body of Knowledge</Link>.</p>
          ) : evidence ? (
            <>
              <strong className="small">Keep this image as evidence</strong>
              <label className="small">
                Where it&apos;s from
                <input value={evidence.from} onChange={(e) => setEvidence({ ...evidence, from: e.target.value })} placeholder="Figure 2, Delgado et al. (2026), Journal of …; or Unit dashboard, March 2026" />
              </label>
              <label className="small">
                What it shows
                <textarea rows={2} value={evidence.shows} onChange={(e) => setEvidence({ ...evidence, shows: e.target.value })} placeholder="Burnout scores fell after the pilot on every unit" />
              </label>
              <div className="row">
                <button className="small primary" disabled={busy || !evidence.from.trim() || !evidence.shows.trim()} onClick={keepAsEvidence}>Keep as evidence</button>
                <button className="small ghost" onClick={() => setEvidence(null)}>Cancel</button>
              </div>
              <p className="small muted" style={{ margin: 0 }}>It becomes a source in your Body of Knowledge with one fact, in your words, marked unchecked. Link it to assertions like any fact.</p>
            </>
          ) : (
            <div className="row" style={{ alignItems: "center" }}>
              <span className="small muted" style={{ flex: 1 }}>An illustration. If it&apos;s evidence (a figure from a paper, a screenshot of data), keep it as evidence so it carries its source.</span>
              <button className="small" onClick={() => setEvidence({ from: credit, shows: alt })}>It&apos;s evidence</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
