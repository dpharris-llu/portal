"use client";
/**
 * Orator Build: presentations (F-136), each with a purpose and an audience,
 * made from a series of topics and their assertions; and the slides drafted
 * from them. Importing a PowerPoint deck and the demo deck are here too.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { DeckList, useOpenSample } from "@/components/DeckList";
import { Icon } from "@/components/Icon";
import { knowledge } from "@/knowledge/client";
import type { Presentation } from "@/knowledge/types";
import { detailsOf, draftOf, PresentationForm } from "@/build/PresentationForm";
import { ExploreIdea } from "@/discover/ExploreIdea";
import { describeBudget, typeOf } from "@/build/presentationTypes";

export default function BuildHome() {
  const k = knowledge();
  const router = useRouter();
  const openSample = useOpenSample();
  const [list, setList] = useState<Presentation[] | null>(null);
  const [flags, setFlags] = useState<Record<string, number>>({});
  const [draft, setDraft] = useState(draftOf());
  const [exploring, setExploring] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const l = await k.listPresentations();
      setList(l);
      const f = await k.openFlags("presentation", l.map((p) => p.id));
      setFlags(f.reduce<Record<string, number>>((m, x) => ({ ...m, [x.object_id]: (m[x.object_id] ?? 0) + 1 }), {}));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [k]);
  useEffect(() => {
    load();
  }, [load]);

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
            <h1>What will you say, and to whom?</h1>
            <p className="lede">Start with the talk: what kind it is, what it should change, and who will hear it. Then choose the topics and assertions it draws on, shape the outline, and draft the pages.</p>
          </div>
        </header>

        <details className="add-box explore-box" open={exploring} onToggle={(e) => setExploring((e.target as HTMLDetailsElement).open)}>
          <summary><strong>Not sure what to say yet? Explore an idea</strong> <span className="small muted">Claude helps shape it into questions, what&apos;s known and debated, and searches to run.</span></summary>
          {exploring && (
            <div style={{ marginTop: 12 }}>
              <ExploreIdea searched={new Set()} onSearch={(words) => router.push(`/knowledge?q=${encodeURIComponent(words)}`)} />
            </div>
          )}
        </details>

        <form className="add-box stack" style={{ gap: 10 }} onSubmit={create}>
          <strong>New presentation</strong>
          <PresentationForm value={draft} onChange={setDraft} />
          <div className="row">
            <button className="primary" disabled={busy}>Create presentation</button>
          </div>
        </form>

        <section className="stack" style={{ gap: 12 }}>
          <h2 className="section-h">Your presentations</h2>
          {error && <p className="notice" role="alert">{error}</p>}
          {list === null ? (
            <p className="small muted">Loading…</p>
          ) : list.length === 0 ? (
            <p className="small muted">No presentations yet. Create one above.</p>
          ) : (
            <div className="list-card">
              {list.map((p) => (
                <Link key={p.id} href={`/build/p/${p.id}`} className="list-row">
                  <span className="title">{p.title}</span>
                  <span className="meta">{[typeOf(p.kind).name, p.purpose, p.audience && `for ${p.audience}`, p.event, p.presented_on && new Date(`${p.presented_on}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), p.minutes && describeBudget(p).split(":")[1]?.replace(/\.$/, "").trim()].filter(Boolean).join(" · ")}</span>
                  {flags[p.id] ? <span className="pill warn">{flags[p.id]} to review</span> : null}
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="start-grid">
          <Link href="/import" className="start-card">
            <span className="icon-tile"><Icon name="upload" /></span>
            <strong>Import a PowerPoint deck</strong>
            <span className="small">Text, images, tables and notes convert; anything else is kept as an image, with a report.</span>
          </Link>
          <button className="start-card" onClick={() => openSample((h) => router.push(h))}>
            <span className="icon-tile"><Icon name="build" /></span>
            <strong>Open the demo deck</strong>
            <span className="small">A sample deck to try the editor, checks and presenting.</span>
          </button>
        </div>
        <h2 className="section-h">Your slide decks</h2>
        <DeckList action="edit" allowDelete empty="No decks yet." />
      </main>
    </>
  );
}
