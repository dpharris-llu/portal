"use client";
/**
 * Engage (product owner, November 28, 2026): presenting and involving the
 * room are one step, named for its purpose. Present a talk, or present it
 * with the room (the audience session starts as it opens): polls, knowledge
 * checks, questions and shared materials, all from the presenter's screen.
 * After the talk, each session's results will gather here (F-158).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { ModeBanner } from "@/components/ModeBanner";
import { DeckList } from "@/components/DeckList";
import { DEMO } from "@/lib/demo";
import { knowledge } from "@/knowledge/client";
import type { Presentation } from "@/knowledge/types";
import { getRepo } from "@/lib/repo";
import { pagesDeckId } from "@/build/pages";
import { typeOf } from "@/build/presentationTypes";

export default function EngageHome() {
  const [list, setList] = useState<Presentation[] | null>(null);
  const [decks, setDecks] = useState<Set<string>>(new Set());
  useEffect(() => {
    knowledge().listPresentations().then(setList).catch(() => setList([]));
    getRepo().list().then((d) => setDecks(new Set(d.map((x) => x.id)))).catch(() => undefined);
  }, []);

  return (
    <>
      <TopBar />
      <ModeBanner />
      <main className="wide stack" style={{ gap: 28 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow">Engage</p>
            <h1>Engage the room</h1>
            <p className="lede">Present your talk with the audience taking part: they join from their phones, with no account, for polls, knowledge checks, questions and the materials you share. Nothing a phone sends shows to the room until you approve it, and your pages keep working if the connection drops.</p>
          </div>
        </header>
        {DEMO && <p className="notice small">Phones need a server to connect to, so live sessions are off in this demo. Poll pages still show their questions.</p>}

        <section className="stack" style={{ gap: 12 }} aria-labelledby="ready-h">
          <h2 id="ready-h" className="section-h">Your presentations</h2>
          {list === null ? (
            <p className="small muted">Loading…</p>
          ) : list.length === 0 ? (
            <p className="small muted">No presentations yet. <Link href="/build">Start one in Build.</Link></p>
          ) : (
            <div className="list-card">
              {list.map((p) => {
                const deck = pagesDeckId(p.id);
                const ready = decks.has(deck);
                return (
                  <div key={p.id} className="list-row" style={{ alignItems: "center" }}>
                    <span className="title">{p.title}</span>
                    <span className="meta">{[typeOf(p.kind).name, p.audience && `for ${p.audience}`, p.event, p.presented_on && new Date(`${p.presented_on}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })].filter(Boolean).join(" · ")}</span>
                    {ready ? (
                      <span className="row" style={{ gap: 6 }}>
                        <Link className="button small" href={`/decks/${deck}/present`}>Present</Link>
                        {!DEMO && <Link className="button small primary" href={`/decks/${deck}/present?live=1`} title="Opens the presenter and starts the audience session">Present with the room</Link>}
                      </span>
                    ) : (
                      <Link className="button small" href={`/build/p/${p.id}/edit`}>Draft its pages first</Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="start-grid">
          <div className="start-card" style={{ cursor: "default" }}>
            <strong>What engages a room</strong>
            <span className="small">A poll early on, to hear where people are. A knowledge check after each key section. Questions open throughout, each linked to the page that answers it. Materials shared, so people leave with them.</span>
          </div>
          <Link href="/join" className="start-card">
            <strong>Join a session</strong>
            <span className="small">For audience members: enter the code shown on screen, or scan its QR code.</span>
          </Link>
          <div className="start-card" style={{ cursor: "default" }}>
            <strong>While you present</strong>
            <span className="small">Your screen shows notes, the next page and a timer; the room sees only the page. Ctrl+K (Cmd+K on a Mac) searches every page, backups included, during questions. Once opened, a talk presents with no network.</span>
          </div>
        </div>

        <section className="stack" style={{ gap: 12 }}>
          <h2 className="section-h">Other slide decks</h2>
          <p className="small muted" style={{ margin: 0 }}>Imported PowerPoint decks, and decks drafted before the page editor.</p>
          <DeckList action="present" otherDecks empty={<span className="small muted">None.</span>} />
        </section>
      </main>
    </>
  );
}
