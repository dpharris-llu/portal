"use client";
/**
 * A presentation saved from the room, with the person's own notes (product
 * owner, November 30, 2026): every page of the talk, each followed by their
 * notes from this device, ready for the browser's "Save as PDF". Available
 * only when the presenter allows it, for a week after the session. The notes
 * never leave this device; they're added to the page here.
 */
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { SlideView } from "@/components/SlideView";
import { getTheme } from "@/theme/llu";
import { Wordmark } from "@/components/Wordmark";
import type { SavedRoom } from "@/audience/room";

type Note = { text: string; number: number; headline: string; at: string };

function readNotes(code: string): Record<string, Note> {
  try {
    return JSON.parse(localStorage.getItem(`orator-notes-${code.toUpperCase()}`) ?? "{}");
  } catch {
    return {};
  }
}

export default function SavedPresentation() {
  const { id } = useParams<{ id: string }>();
  const [room, setRoom] = useState<SavedRoom | null>(null);
  const [problem, setProblem] = useState("");
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const [withEmpty, setWithEmpty] = useState(false);

  useEffect(() => {
    fetch(`/api/rooms/${id}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error ?? "This saved presentation isn't available.");
        setRoom(j.room);
        setNotes(readNotes(j.room.code));
      })
      .catch((e) => setProblem(e instanceof Error ? e.message : String(e)));
  }, [id]);

  if (problem)
    return (
      <main className="phone">
        <Wordmark size={22} />
        <p role="alert">{problem}</p>
      </main>
    );
  if (!room) return <main className="phone"><p role="status">Loading…</p></main>;
  const theme = getTheme(room.themeId);
  const noted = room.pages.filter((p) => notes[p.id]?.text.trim()).length;
  const until = new Date(room.expiresAt).toLocaleDateString("en-US", { month: "long", day: "numeric" });

  return (
    <main className="saved">
      <header className="saved-head no-print">
        <Wordmark size={20} />
        <div className="stack" style={{ gap: 6 }}>
          <h1 style={{ margin: 0 }}>{room.title}</h1>
          <p className="small muted" style={{ margin: 0 }}>
            {room.pages.length} pages · your notes on {noted} of them, from this device · available until {until}
          </p>
        </div>
        <div className="row">
          <button className="primary" onClick={() => window.print()}>Save as PDF or print</button>
          <label className="inline small">
            <input type="checkbox" checked={withEmpty} onChange={(e) => setWithEmpty(e.target.checked)} /> Leave room for notes under every page
          </label>
        </div>
        <p className="small muted" style={{ margin: 0 }}>In the print window, choose &ldquo;Save as PDF&rdquo; as the destination. Your notes were never sent anywhere; they&apos;re added here from this device.</p>
      </header>
      <h1 className="print-only">{room.title}</h1>
      <ol className="saved-pages">
        {room.pages.map((p, i) => {
          const note = notes[p.id]?.text.trim();
          return (
            <li key={p.id} className="saved-page">
              <SlideView slide={p.slide} theme={theme} frame={p.frame} label={`Page ${i + 1}: ${p.slide.claim}`} />
              {p.sources?.length ? (
                // The chain to the evidence, kept in the saved copy: each source with what this page takes from it.
                <ul className="saved-sources small">
                  {p.sources.map((src) => (
                    <li key={src.n}>
                      <strong>{src.n}.</strong> {src.citation}
                      {src.facts.filter((f) => f.quote).slice(0, 2).map((f, j) => (
                        <span key={j} className="saved-quote"> “{f.quote}”{f.page ? ` (p. ${f.page})` : ""}{f.checked || src.ours ? "" : " (not yet checked by the presenter)"}</span>
                      ))}
                      {src.link && <> <a href={src.link} target="_blank" rel="noopener noreferrer">Open</a></>}
                    </li>
                  ))}
                </ul>
              ) : null}
              {note ? (
                <div className="saved-note">
                  <strong className="small">My notes</strong>
                  <p>{note}</p>
                </div>
              ) : withEmpty ? (
                <div className="saved-note empty" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
