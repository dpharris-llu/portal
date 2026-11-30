"use client";
/**
 * Orator Build: your presentations first, most recent at the top, each
 * opening at its Plan or its Pages (product owner: Build "should allow me to
 * see where I've been"). Starting a new one, exploring an idea, importing a
 * from PowerPoint (which makes a presentation) and the demo presentation come first.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { makeDemoPresentation } from "@/build/demo";
import { makeIntegrityInAI } from "@/build/starters/integrityInAI";
import { Icon } from "@/components/Icon";
import { knowledge } from "@/knowledge/client";
import type { Presentation } from "@/knowledge/types";
import { detailsOf, draftOf, PresentationForm } from "@/build/PresentationForm";
import { ExploreIdea } from "@/discover/ExploreIdea";
import { typeOf } from "@/build/presentationTypes";
import { pagesDeckId } from "@/build/pages";
import { getRepo } from "@/lib/repo";

/** "today", "yesterday", or a date. */
function edited(iso: string) {
  const d = new Date(iso);
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86400000);
  if (days <= 0) return `today at ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
  if (days === 1) return "yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(d.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) });
}

export default function BuildHome() {
  const k = knowledge();
  const router = useRouter();
  const [list, setList] = useState<Presentation[] | null>(null);
  const [flags, setFlags] = useState<Record<string, number>>({});
  const [draft, setDraft] = useState(draftOf());
  const [exploring, setExploring] = useState(false);
  const [creating, setCreating] = useState(false);
  const [hasPages, setHasPages] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Archive and Trash (0026): the list shows one shelf at a time.
  const [shelf, setShelf] = useState<"active" | "archived">("active");
  const first = useRef(true);
  const [moved, setMoved] = useState<{ id: string; title: string; how: "archived" | "unarchived" | "deleted" } | null>(null);

  const load = useCallback(async () => {
    try {
      // Last edited: the details, the outline or the pages, whichever changed last.
      const ps = await k.listPresentations(shelf);
      const [items, decks] = await Promise.all([
        ps.length ? k.db.select("outline_items", { presentation_id: ps.map((p) => p.id) }).catch(() => []) : [],
        getRepo().list().catch(() => []),
      ]);
      const deckTime = new Map(decks.map((d) => [d.id, d.updatedAt]));
      setHasPages(new Set(decks.map((d) => d.id)));
      const last = (p: Presentation) => [p.updated_at, deckTime.get(pagesDeckId(p.id)) ?? "", ...items.filter((i) => i.presentation_id === p.id).map((i) => i.updated_at)].reduce((a, b) => (b > a ? b : a));
      const l = ps.map((p) => ({ ...p, updated_at: last(p) })).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
      setList(l);
      // A first visit with nothing yet opens the form; emptying the list by archiving or deleting doesn't.
      if (!l.length && shelf === "active" && first.current) setCreating(true);
      first.current = false;
      const f = await k.openFlags("presentation", l.map((p) => p.id));
      setFlags(f.reduce<Record<string, number>>((m, x) => ({ ...m, [x.object_id]: (m[x.object_id] ?? 0) + 1 }), {}));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [k, shelf]);
  useEffect(() => {
    load();
  }, [load]);

  /** Archive, unarchive or move to Trash, with an Undo. */
  async function shelve(p: Presentation, how: "archived" | "unarchived" | "deleted") {
    setError("");
    try {
      if (how === "deleted") await k.deletePresentation(p.id);
      else await k.archivePresentation(p.id, how === "archived");
      setMoved({ id: p.id, title: p.title, how });
      await load();
    } catch (e) {
      setError(e instanceof Error && /archived_at|deleted_at/.test(e.message) ? "Archive and Trash aren't set up in the database yet: run supabase/migrations/0026_soft_delete.sql." : e instanceof Error ? e.message : String(e));
    }
  }
  async function undoMove() {
    if (!moved) return;
    if (moved.how === "deleted") await k.restorePresentation(moved.id);
    else await k.archivePresentation(moved.id, moved.how === "unarchived");
    setMoved(null);
    await load();
  }

  async function openStarter() {
    setBusy(true);
    setError("");
    try {
      router.push(`/build/p/${await makeIntegrityInAI(k)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  async function openDemo() {
    setBusy(true);
    setError("");
    try {
      router.push(`/build/p/${await makeDemoPresentation(k)}/edit`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const p = await k.createPresentation(detailsOf(draft));
      router.push(`/build/p/${p.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 28 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow">Orator Build</p>
            <h1>Your presentations</h1>
            <p className="lede">Pick up where you left off, or start a new one: plan the talk and its outline, find evidence for each part, and build the pages.</p>
          </div>
        </header>

        <div className="row" style={{ gap: 10 }}>
          <button className="primary" onClick={() => { setCreating(true); setExploring(false); }} disabled={creating}>
            <Icon name="plus" size={16} /> New presentation
          </button>
          <Link href="/import" className="button" title="Text, images, tables and notes convert; anything else is kept as an image, with a report">
            <Icon name="upload" size={16} /> Import from PowerPoint
          </Link>
          <button disabled={busy} onClick={openDemo} title="A short sample presentation: its Plan, Pages, evidence, a poll and a knowledge check">{busy ? "Making it…" : "Open the demo"}</button>
          <button disabled={busy} onClick={openStarter} title="A prepared 40-minute lecture with outline, pages, sources, polls, case studies and knowledge checks, created in your account">
            Starter: Scientific Integrity in the AI Era
          </button>
          <button aria-expanded={exploring} onClick={() => { setExploring(!exploring); setCreating(false); }} title="Not sure what to say yet? Claude helps shape an idea into questions, what's known and debated, and searches to run">
            ✦ Explore an idea
          </button>
        </div>

        {exploring && !creating && (
          <section className="add-box stack" style={{ gap: 10 }} aria-labelledby="explore-h">
            <div className="row" style={{ alignItems: "baseline" }}>
              <strong id="explore-h" style={{ flex: 1 }}>Explore an idea</strong>
              <button type="button" className="small ghost" onClick={() => setExploring(false)}>Close</button>
            </div>
            <p className="small muted" style={{ margin: 0 }}>Not sure what to say yet? Describe the idea; Claude helps shape it into questions, what&apos;s known and debated, and searches to run in Discover.</p>
            <ExploreIdea searched={new Set()} onSearch={(words) => router.push(`/discover?q=${encodeURIComponent(words)}`)} />
          </section>
        )}

        {creating && (
          <section className="stack" style={{ gap: 12 }}>
            <form className="add-box stack" style={{ gap: 10 }} onSubmit={create}>
              <div className="row" style={{ alignItems: "baseline" }}>
                <strong style={{ flex: 1 }}>New presentation: what will you say, and to whom?</strong>
                <button type="button" className="small ghost" onClick={() => setCreating(false)}>Cancel</button>
              </div>
              <PresentationForm value={draft} onChange={setDraft} />
              <div className="row">
                <button className="primary" disabled={busy}>Create presentation</button>
              </div>
            </form>
          </section>
        )}

        {error && <p className="notice" role="alert">{error}</p>}
        {/* While a new presentation is being described, the list stays out of the way (product owner). */}
        {!creating && <section className="stack" style={{ gap: 12 }}>
          <div className="row" style={{ gap: 8 }}>
            <div className="seg" role="tablist" aria-label="Which presentations">
              <button role="tab" aria-selected={shelf === "active"} className={shelf === "active" ? "small primary" : "small"} onClick={() => setShelf("active")}>Active</button>
              <button role="tab" aria-selected={shelf === "archived"} className={shelf === "archived" ? "small primary" : "small"} onClick={() => setShelf("archived")}>Archived</button>
            </div>
            <Link href="/trash" className="small">Trash</Link>
          </div>
          {moved && (
            <p className="notice row" role="status" style={{ margin: 0 }}>
              <span>&ldquo;{moved.title}&rdquo; {moved.how === "deleted" ? "moved to Trash" : moved.how === "archived" ? "archived" : "is back with your active presentations"}.</span>
              <button className="small" onClick={() => void undoMove()}>Undo</button>
              <button className="small ghost" onClick={() => setMoved(null)}>Close</button>
            </p>
          )}
          {list === null ? (
            <p className="small muted">Loading…</p>
          ) : list.length === 0 ? (
            <p className="small muted">{shelf === "archived" ? "Nothing archived. Archive a presentation to put it out of sight without losing it." : "No presentations yet. Start one above."}</p>
          ) : (
            <div className="list-card">
              {list.map((p) => (
                <div key={p.id} className="list-row" style={{ alignItems: "center" }}>
                  <span className="stack" style={{ gap: 2, flex: "1 1 300px", minWidth: 0 }}>
                    <Link href={`/build/p/${p.id}`} className="title" style={{ flex: "none" }}>{p.title}</Link>
                    <span className="meta">{[typeOf(p.kind).name, p.audience && `for ${p.audience}`, p.event, p.presented_on && new Date(`${p.presented_on}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), `edited ${edited(p.updated_at)}`].filter(Boolean).join(" · ")}</span>
                  </span>
                  {flags[p.id] ? <span className="pill warn">{flags[p.id]} to review</span> : null}
                  <span className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                    <Link href={`/build/p/${p.id}`} className="button small">Plan</Link>
                    <Link href={`/build/p/${p.id}/edit`} className="button small">Pages</Link>
                    {hasPages.has(pagesDeckId(p.id)) ? (
                      <Link href={`/decks/${pagesDeckId(p.id)}/present`} className="button small primary" title="Present it; Engage has Present with the room">Present</Link>
                    ) : (
                      <button className="small primary" disabled title="Build its pages first">Present</button>
                    )}
                    {shelf === "active" ? (
                      <button className="small ghost" onClick={() => void shelve(p, "archived")} title="Out of sight, kept whole; it comes back any time from Archived">Archive</button>
                    ) : (
                      <button className="small ghost" onClick={() => void shelve(p, "unarchived")} title="Back with your active presentations">Unarchive</button>
                    )}
                    <button className="small ghost danger" onClick={() => void shelve(p, "deleted")} title="Move to Trash: nothing is erased, and it can be restored from Trash">Delete</button>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>}

      </main>
    </>
  );
}
