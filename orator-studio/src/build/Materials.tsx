"use client";
/**
 * A presentation's materials (F-161): Library items gathered for this talk:
 * images, handouts, links and videos. Add from your Library (or the LLU
 * library), upload, or paste a link; open or remove each. Sharing materials
 * with the audience's phones comes with F-163.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Repo } from "@/knowledge/repo";
import type { LibraryItem, PresentationMaterial } from "@/knowledge/types";
import { fileUrl } from "@/library/files";
import { LibraryPicker } from "@/library/LibraryPicker";
import { Thumb } from "@/library/Thumb";

export function Materials({ k, presentationId, onCount, onPlace, placeOn }: { k: Repo; presentationId: string; onCount?: (n: number) => void; onPlace?: (item: LibraryItem) => void; placeOn?: string }) {
  const [rows, setRows] = useState<Array<{ material: PresentationMaterial; item: LibraryItem }> | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const r = await k.materialsOf(presentationId);
      setRows(r);
      onCount?.(r.length);
    } catch (e) {
      setRows([]);
      setError(e instanceof Error && /presentation_materials/.test(e.message) ? "Materials aren't set up in the database yet: run supabase/migrations/0014_materials.sql in the Supabase SQL Editor." : e instanceof Error ? e.message : String(e));
    }
  }, [k, presentationId, onCount]);
  useEffect(() => {
    void load();
  }, [load]);
  const attached = useMemo(() => new Set((rows ?? []).map((r) => r.item.id)), [rows]);

  async function open(item: LibraryItem) {
    const url = item.storage_path ? await fileUrl(item.storage_path) : item.url;
    if (url) window.open(url, "_blank", "noopener");
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      <p className="small muted" style={{ margin: 0 }}>Images, handouts, links and videos gathered for this talk, from your Library. Put them on pages, or share them with the room: shared materials appear on the audience&apos;s phones during the talk and stay there after it. Their links work for as long as they&apos;re shared: untick to withdraw them, and every copy stops working.</p>
      {error && <p className="small error" role="alert">{error}</p>}
      {rows === null ? (
        <p className="small muted">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="small muted">No materials yet.</p>
      ) : (
        <ul className="mat-list">
          {rows.map(({ material, item }) => (
            <li key={item.id}>
              <span className="mat-thumb"><Thumb item={item} /></span>
              <span className="stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
                <strong className="small">{item.title || "Untitled"}</strong>
                <span className="small muted">
                  {item.kind}
                  {item.scope === "llu" ? " · LLU library" : ""}
                  {item.kind === "image" && !item.alt ? " · needs alt text" : ""}
                </span>
              </span>
              <label className="inline small" title="Shown on the audience's phones, during and after the talk">
                <input type="checkbox" checked={material.shared} onChange={async (e) => { await k.setMaterialShared(presentationId, item.id, e.target.checked); void load(); }} /> Share with the room
              </label>
              <span className="row" style={{ gap: 4 }}>
                {onPlace && item.kind !== "file" && <button className="small" title={placeOn ? `Put it on “${placeOn}”` : undefined} onClick={() => onPlace(item)}>Put on this page</button>}
                <button className="small ghost" onClick={() => void open(item)}>Open</button>
                <button className="small ghost" onClick={async () => { await k.detachMaterial(presentationId, item.id); void load(); }}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <section className="pe-evidence stack" style={{ gap: 8 }}>
          <div className="row" style={{ alignItems: "baseline" }}>
            <strong style={{ flex: 1 }}>Add from the Library</strong>
            <button className="small ghost" onClick={() => setAdding(false)}>Done</button>
          </div>
          <LibraryPicker k={k} exclude={attached} pickLabel="Attach" onPick={async (item) => { await k.attachMaterial(presentationId, item.id); await load(); }} />
        </section>
      ) : (
        <div className="row">
          <button className="small primary" onClick={() => setAdding(true)}>Add materials</button>
          <Link href="/library" className="small" target="_blank">Open the Library</Link>
        </div>
      )}
    </div>
  );
}
