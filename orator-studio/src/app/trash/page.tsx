"use client";
/**
 * Trash (0026; product owner, November 30, 2026: "allergic to hard deletes").
 * Everything you've deleted, across presentations, the Library and Ask AI
 * chats, each with Restore. Nothing here is erased by the app; it's kept
 * until an administrator purges it (not yet built).
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import type { Chat, LibraryItem, Presentation } from "@/knowledge/types";

const when = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");

export default function TrashPage() {
  const k = knowledge();
  const [data, setData] = useState<{ presentations: Presentation[]; library: LibraryItem[]; chats: Chat[]; olderChats: Chat[] } | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const [presentations, library, chats, olderChats] = await Promise.all([
        k.listPresentations("deleted"),
        k.listLibrary("deleted").catch(() => []),
        k.listChats("deleted").catch(() => []),
        k.listChats("archived").catch(() => []),
      ]);
      const byDeleted = <T extends { deleted_at?: string | null }>(l: T[]) => [...l].sort((a, b) => (b.deleted_at ?? "").localeCompare(a.deleted_at ?? ""));
      setData({ presentations: byDeleted(presentations), library: byDeleted(library), chats: byDeleted(chats), olderChats });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [k]);
  useEffect(() => {
    void load();
  }, [load]);

  async function act(f: () => Promise<unknown>) {
    setError("");
    try {
      await f();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  const empty = data && !data.presentations.length && !data.library.length && !data.chats.length;
  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 28 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow">Trash</p>
            <h1>Deleted, not erased</h1>
            <p className="lede">What you&apos;ve deleted waits here, whole, until you restore it. Archived presentations and Library items are in their own places: Build → Archived, and the Library&apos;s &ldquo;Show archived&rdquo;.</p>
          </div>
        </header>
        {error && <p className="notice" role="alert">{error}</p>}
        {!data ? (
          <p className="small muted">Loading…</p>
        ) : (
          <>
            {empty && <p className="small muted">Trash is empty.</p>}
            {data.presentations.length > 0 && (
              <section className="stack" style={{ gap: 10 }} aria-labelledby="t-p">
                <h2 id="t-p" className="section-h">Presentations ({data.presentations.length})</h2>
                <div className="list-card">
                  {data.presentations.map((p) => (
                    <div key={p.id} className="list-row" style={{ alignItems: "center" }}>
                      <span className="stack" style={{ gap: 2, flex: "1 1 300px", minWidth: 0 }}>
                        <Link href={`/build/p/${p.id}`} className="title">{p.title}</Link>
                        <span className="meta">deleted {when(p.deleted_at)}{p.archived_at ? " · was archived" : ""}</span>
                      </span>
                      <button className="small primary" onClick={() => void act(() => k.restorePresentation(p.id))}>Restore</button>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {data.library.length > 0 && (
              <section className="stack" style={{ gap: 10 }} aria-labelledby="t-l">
                <h2 id="t-l" className="section-h">Library ({data.library.length})</h2>
                <div className="list-card">
                  {data.library.map((i) => (
                    <div key={i.id} className="list-row" style={{ alignItems: "center" }}>
                      <span className="stack" style={{ gap: 2, flex: "1 1 300px", minWidth: 0 }}>
                        <span className="title">{i.title || "Untitled"}</span>
                        <span className="meta">{i.kind} · deleted {when(i.deleted_at)}{i.scope === "llu" ? " · LLU library" : ""}</span>
                      </span>
                      <button className="small primary" onClick={() => void act(() => k.restoreLibraryItem(i.id))}>Restore</button>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {data.chats.length > 0 && (
              <section className="stack" style={{ gap: 10 }} aria-labelledby="t-c">
                <h2 id="t-c" className="section-h">Ask AI chats ({data.chats.length})</h2>
                <div className="list-card">
                  {data.chats.map((c) => (
                    <div key={c.id} className="list-row" style={{ alignItems: "center" }}>
                      <span className="stack" style={{ gap: 2, flex: "1 1 300px", minWidth: 0 }}>
                        <span className="title">{c.title || "Untitled chat"}</span>
                        <span className="meta">{c.messages.length} messages · deleted {when(c.deleted_at)}</span>
                      </span>
                      <button className="small primary" onClick={() => void act(() => k.restoreChat(c.id))}>Restore</button>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {data.olderChats.length > 0 && (
              <section className="stack" style={{ gap: 10 }} aria-labelledby="t-o">
                <h2 id="t-o" className="section-h">Older Ask AI chats, archived ({data.olderChats.length})</h2>
                <p className="small muted" style={{ margin: 0 }}>Ask AI keeps your last 20 chats at hand; older ones are archived here, not erased.</p>
                <div className="list-card">
                  {data.olderChats.map((c) => (
                    <div key={c.id} className="list-row" style={{ alignItems: "center" }}>
                      <span className="stack" style={{ gap: 2, flex: "1 1 300px", minWidth: 0 }}>
                        <span className="title">{c.title || "Untitled chat"}</span>
                        <span className="meta">{c.messages.length} messages · last {when(c.updated_at)}</span>
                      </span>
                      <button className="small" onClick={() => void act(() => k.archiveChat(c.id, false))}>Bring back</button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}
