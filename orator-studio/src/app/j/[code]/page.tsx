"use client";
/** The participant's phone page (A-01, A-02, A-04): answer the open poll, ask and upvote questions. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { mergeRoom, type Answer, type ParticipantView, type Reveal, type RoomResults, type RoomView, type SharedMaterial } from "@/audience/model";
import { LiveContext, type LiveInfo } from "@/components/LiveContext";
import { browserSupabase } from "@/lib/supabase/client";
import { Wordmark } from "@/components/Wordmark";
import { SlideView } from "@/components/SlideView";
import { getTheme } from "@/theme/llu";
import { roomNav, type RoomPages, type RoomSource } from "@/audience/room";

function deviceId(): string {
  try {
    let id = localStorage.getItem("lectern-device");
    if (!id) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      id = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("lectern-device", id);
    }
    return id;
  } catch {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  }
}

const mineKey = (code: string) => `lectern-mine-${code.toUpperCase()}`;
/** The talk's shared materials, kept on this phone so they're still here after the session ends (F-163). */
const materialsKey = (code: string) => `orator-materials-${code.toUpperCase()}`;
function readMaterials(code: string): SharedMaterial[] {
  try {
    return JSON.parse(localStorage.getItem(materialsKey(code)) ?? "[]");
  } catch {
    return [];
  }
}

/** This phone's own choices, by poll, so it can say after a knowledge check's reveal whether they were right. */
const answersKey = (code: string) => `orator-answers-${code.toUpperCase()}`;
function readAnswers(code: string): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(answersKey(code)) ?? "{}");
  } catch {
    return {};
  }
}

/**
 * Private notes, one per page, kept only in this browser (product owner,
 * November 30, 2026: "device only"). Never sent to the server, so neither the
 * presenter nor anyone else can read them.
 */
interface PageNote { text: string; number: number; headline: string; at: string }
const notesKey = (code: string) => `orator-notes-${code.toUpperCase()}`;
function readNotes(code: string): Record<string, PageNote> {
  try {
    return JSON.parse(localStorage.getItem(notesKey(code)) ?? "{}");
  } catch {
    return {};
  }
}
function writeNote(code: string, pageId: string, note: PageNote | null) {
  try {
    const all = readNotes(code);
    if (note && note.text.trim()) all[pageId] = note;
    else delete all[pageId];
    localStorage.setItem(notesKey(code), JSON.stringify(all));
  } catch {}
}

function loadMine(code: string): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(mineKey(code)) ?? "[]"));
  } catch {
    return new Set();
  }
}

export default function ParticipantPage() {
  const { code } = useParams<{ code: string }>();
  const [device, setDevice] = useState<string | null>(null);
  const [view, setView] = useState<ParticipantView | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [tab, setTab] = useState<"poll" | "qa" | "notes" | "materials">("poll");
  const [msg, setMsg] = useState<string | null>(null);
  const mine = useRef<Set<string>>(new Set());
  const viewRef = useRef<ParticipantView | null>(null);
  viewRef.current = view;
  const refetch = useRef<(delayMs?: number) => void>(() => {});
  // The room copy: the pages shown so far. null = not loaded; viewing null = following the presenter.
  const [room, setRoom] = useState<RoomPages | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);

  useEffect(() => {
    setDevice(deviceId());
    mine.current = loadMine(code);
  }, [code]);

  useEffect(() => {
    if (!device) return;
    let stopped = false;
    let es: EventSource | null = null;
    let cleanupRealtime = () => {};
    let timer: ReturnType<typeof setTimeout> | null = null;

    const load = async (): Promise<"sse" | "realtime" | null> => {
      const res = await fetch(`/api/live/join/${code}?device=${device}`, { cache: "no-store" }).catch(() => null);
      if (stopped) return null;
      if (!res) {
        setProblem("Could not reach the presentation.");
        return null;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProblem(json.error ?? "Could not join.");
        return null;
      }
      setView(json.view);
      setProblem(null);
      return json.transport;
    };

    // Spread refetches out so a room of phones does not hit the server at once.
    refetch.current = (delayMs = 0) => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        void load();
      }, delayMs + Math.random() * 1200);
    };

    (async () => {
      const transport = await load();
      if (!transport || stopped) return;
      if (transport === "sse") {
        es = new EventSource(`/api/live/join/${code}/stream?device=${device}`);
        es.addEventListener("view", (e) => setView(JSON.parse((e as MessageEvent).data)));
        es.addEventListener("gone", () => {
          es?.close();
          setProblem("This session has ended.");
        });
        es.onerror = () => {
          if (es?.readyState === EventSource.CLOSED) setProblem("Lost the connection. Reload to try again.");
        };
        return;
      }
      const sb = browserSupabase();
      if (!sb) return;
      await sb.realtime.setAuth();
      const ch = sb
        .channel(`live-room:${code.toUpperCase()}`, { config: { private: true } })
        .on("broadcast", { event: "room" }, ({ payload }) => {
          const prev = viewRef.current;
          if (!prev) return;
          const merged = mergeRoom(prev, payload as RoomView, mine.current);
          if (merged) setView(merged);
          else refetch.current();
        })
        .subscribe((status) => {
          if (status === "SUBSCRIBED") refetch.current(); // catch up on anything missed while connecting
        });
      // Safety net for missed broadcasts.
      const slow = setInterval(() => refetch.current(), 20000);
      cleanupRealtime = () => {
        clearInterval(slow);
        void sb.removeChannel(ch);
      };
    })();

    return () => {
      stopped = true;
      es?.close();
      cleanupRealtime();
      if (timer) clearTimeout(timer);
    };
  }, [code, device]);

  async function send(action: { type: string; [k: string]: unknown }): Promise<boolean> {
    const res = await fetch(`/api/live/join/${code}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ device, action }),
    }).catch(() => null);
    if (!res) {
      setMsg("Could not reach the presentation.");
      return false;
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(json.error ?? "That did not work.");
      return false;
    }
    setMsg(null);
    // Show our own change at once; broadcasts carry everyone else's.
    if (action.type === "respond") {
      setView((v) => (v && v.poll ? { ...v, poll: { ...v.poll, responded: true } } : v));
      const a = action.answer as Answer;
      if (a?.kind === "choice") {
        try { localStorage.setItem(answersKey(code), JSON.stringify({ ...readAnswers(code), [String(action.blockId)]: a.option })); } catch {}
      }
    }
    if (action.type === "vote") {
      setView((v) =>
        v && {
          ...v,
          questions: v.questions.map((q) => (q.id === action.questionId ? { ...q, voted: !q.voted, votes: q.votes + (q.voted ? -1 : 1) } : q)),
        },
      );
    }
    if (action.type === "ask" && json.id) {
      mine.current.add(json.id);
      try { localStorage.setItem(mineKey(code), JSON.stringify([...mine.current])); } catch {}
      setView((v) => v && { ...v, myPending: v.myPending + 1 });
    }
    return true;
  }

  // Load the room's pages when the presenter shows one this device doesn't have yet.
  const currentId = view?.page?.id ?? null;
  // Fetched again at each new page (it brings that page), and every 15 seconds, so the save link
  // appears soon after the presenter allows saving, even if they stay on one page.
  useEffect(() => {
    if (!device || !currentId) return;
    let live = true;
    const get = () =>
      fetch(`/api/live/join/${code}/pages?device=${device}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => live && j?.pages && setRoom(j.pages as RoomPages))
        .catch(() => undefined);
    void get();
    const t = setInterval(get, 15000);
    return () => {
      live = false;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [device, code, currentId]);
  // Keep the save link on this device, so it still works after the session ends (for a week).
  const saveId = room?.saveId ?? (typeof window === "undefined" ? null : localStorage.getItem(`orator-save-${code.toUpperCase()}`));
  useEffect(() => {
    if (room?.saveId) try { localStorage.setItem(`orator-save-${code.toUpperCase()}`, room.saveId); } catch {}
  }, [room?.saveId, code]);

  // Keep the latest shared materials on this phone, including an emptied list
  // (the presenter withdrew them). The session's own list (kept on the server,
  // 0019) is the truth while it exists; the saved copy serves only once the
  // session is gone.
  const sharedJson = view ? JSON.stringify(view.materials ?? []) : null;
  useEffect(() => {
    if (sharedJson === null) return;
    try { localStorage.setItem(materialsKey(code), sharedJson); } catch {}
  }, [sharedJson, code]);
  const materials: SharedMaterial[] = view ? (view.materials ?? []) : typeof window === "undefined" ? [] : readMaterials(code);

  // A revealed answer brings the poll tab forward, so nobody misses it.
  const revealId = view?.reveal?.blockId ?? null;
  useEffect(() => {
    if (revealId) setTab("poll");
  }, [revealId]);

  if (problem) {
    return (
      <main className="phone">
        <Wordmark size={22} />
        <p role="alert">{problem}</p>
        {materials.length > 0 && <MaterialsCard materials={materials} after />}
        <Link href="/join">Enter a different code</Link>
      </main>
    );
  }
  if (!view) return <main className="phone"><p role="status">Joining…</p></main>;
  if (view.ended)
    return (
      <main className="phone">
        <Wordmark size={22} />
        <p>This session has ended. Thank you.</p>
        {saveId && <Link className="button primary" href={`/r/${saveId}`} target="_blank">Save the presentation with my notes</Link>}
        {materials.length > 0 && <MaterialsCard materials={materials} after />}
      </main>
    );

  // The page to show: the one the person went back to, else the presenter's.
  const shownId = viewing && room?.pages[viewing] ? viewing : currentId && room?.pages[currentId] ? currentId : null;
  const page = shownId ? room!.pages[shownId] : null;
  const nav = room && shownId ? roomNav(room.shown, shownId, currentId) : null;
  // The page in view, for asking about it and for notes.
  const about = page && shownId ? { id: shownId, number: page.frame.page ?? (room!.shown.indexOf(shownId) + 1), headline: page.slide.claim.slice(0, 300) } : null;
  // A poll open on the page in view is answered right under it.
  const pollHere = Boolean(view.poll && page?.slide.blocks.some((b) => b.id === view.poll!.blockId));

  return (
    <main className={`phone${page ? " room" : ""}`}>
      <div className="row room-head">
        <Wordmark size={20} />
        <span className="spacer" />
        {room?.saveId && <Link className="button small" href={`/r/${room.saveId}`} target="_blank" title="The whole presentation with your notes, to save as a PDF">Save with my notes</Link>}
        <span className="small muted">Code {view.code}</span>
      </div>
      {page && room && nav ? (
        <section className="room-stage" aria-label="The presentation">
          {/* The page shows the same results as the screen, once the presenter shows them. */}
          <LiveContext.Provider value={phoneLive(view)}>
            <SlideView slide={page.slide} theme={getTheme(room.themeId)} frame={page.frame} />
          </LiveContext.Provider>
          <div className="row room-nav">
            <button className="small" disabled={!nav.back} onClick={() => nav.back && setViewing(nav.back)} aria-label="Previous page shown">← Back</button>
            <button className="small" disabled={!nav.forward} onClick={() => nav.forward && setViewing(nav.forward === currentId ? null : nav.forward)} aria-label="Next page shown">Forward →</button>
            <span className="spacer" />
            {nav.atLive ? (
              <span className="small room-live" aria-live="polite">● Following live{view.page ? ` · page ${view.page.number} of ${view.page.total}` : ""}</span>
            ) : (
              <button className="small primary" onClick={() => setViewing(null)}>Back to live →</button>
            )}
          </div>
          {pollHere && nav.atLive && (
            <div className="room-poll">
              {view.reveal && view.reveal.blockId === view.poll?.blockId ? <RevealCard reveal={view.reveal} mine={readAnswers(view.code)[view.reveal.blockId]} /> : <PollCard view={view} send={send} />}
            </div>
          )}
          {view.results && nav.atLive && page.slide.blocks.some((b) => b.id === view.results!.blockId) && <ResultsCard shown={view.results} />}
          {page.sources?.length ? <PageSources key={shownId} sources={page.sources} /> : null}
        </section>
      ) : (
        view.page && (
          <p className="phone-onscreen" aria-live="polite">
            <span className="small muted">On screen · page {view.page.number} of {view.page.total}</span>
            <strong>{view.page.headline}</strong>
          </p>
        )
      )}
      <div className="room-side">
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "poll"} onClick={() => setTab("poll")}>Poll{view.poll && !view.poll.responded ? " •" : ""}</button>
        <button role="tab" aria-selected={tab === "qa"} onClick={() => setTab("qa")}>Questions ({view.questions.length})</button>
        {about && <button role="tab" aria-selected={tab === "notes"} onClick={() => setTab("notes")}>My notes</button>}
        {materials.length > 0 && <button role="tab" aria-selected={tab === "materials"} onClick={() => setTab("materials")}>Materials ({materials.length})</button>}
      </div>
      {msg && <p role="alert" className="error">{msg}</p>}
      {tab === "poll" ? (
        pollHere && nav?.atLive ? (
          <p className="small muted" style={{ margin: 0 }}>Answer it with the page.</p>
        ) : (
          <>
            {view.reveal && <RevealCard reveal={view.reveal} mine={readAnswers(view.code)[view.reveal.blockId]} />}
            {!(view.reveal && view.poll?.blockId === view.reveal.blockId) && <PollCard view={view} send={send} />}
            {view.results && !page && <ResultsCard shown={view.results} />}
          </>
        )
      ) : tab === "materials" ? (
        <MaterialsCard materials={materials} />
      ) : tab === "notes" && about ? (
        <NotesCard key={about.id} code={view.code} about={about} />
      ) : (
        <QaCard view={view} send={send} about={about} />
      )}
      </div>
    </main>
  );
}

/** The talk's shared materials: links, videos, and files to download (F-163). */
function MaterialsCard({ materials, after }: { materials: SharedMaterial[]; after?: boolean }) {
  const label = { link: "Link", video: "Video", file: "Download", image: "Image" } as const;
  return (
    <section className="card">
      <p className="b-poll-q">{after ? "Materials from this talk" : "Materials"}</p>
      <ul className="phone-materials">
        {materials.map((m, i) => (
          <li key={i}>
            <a href={m.url} target="_blank" rel="noreferrer">
              <strong>{m.title}</strong>
              <span className="small muted">{label[m.kind]}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="small muted">They stay on this phone after the talk, for as long as the presenter shares them.</p>
    </section>
  );
}

/** After a knowledge check's reveal: was this person right, and why (F-156). */
function RevealCard({ reveal, mine }: { reveal: Reveal; mine: number | undefined }) {
  const letter = (i: number) => String.fromCharCode(65 + i);
  const right = mine === reveal.correct;
  const answer = `${letter(reveal.correct)}. ${reveal.options[reveal.correct] ?? ""}`;
  return (
    <section className={`card reveal ${mine === undefined ? "" : right ? "right" : "wrong"}`} aria-live="polite">
      <p className="b-poll-q">{reveal.question}</p>
      {mine === undefined ? (
        <p><strong>The answer: {answer}</strong></p>
      ) : right ? (
        <p><strong>✓ Correct.</strong> You answered {answer}</p>
      ) : (
        <p><strong>Not quite.</strong> You answered {letter(mine)}. {reveal.options[mine] ?? ""}. The answer is <strong>{answer}</strong></p>
      )}
      {reveal.explanation && <p className="small">{reveal.explanation}</p>}
    </section>
  );
}

function PollCard({ view, send }: { view: ParticipantView; send: (a: { type: string; [k: string]: unknown }) => Promise<boolean> }) {
  const poll = view.poll;
  const [choice, setChoice] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [text, setText] = useState("");
  const [order, setOrder] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setChoice(null);
    setPicked([]);
    setText("");
    setOrder(poll ? poll.options.map((_, i) => i) : []);
  }, [poll?.blockId, poll?.kind, poll?.options.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!poll) return <section className="card"><p>No poll is open right now. Keep this page open; the next poll appears here.</p></section>;
  if (poll.responded) return <section className="card"><p className="b-poll-q">{poll.question}</p><p role="status">Response recorded. Thank you.</p></section>;

  async function submit(answer: Answer) {
    setBusy(true);
    await send({ type: "respond", blockId: poll!.blockId, answer });
    setBusy(false);
  }

  return (
    <section className="card" aria-labelledby="poll-q">
      <p id="poll-q" className="b-poll-q">{poll.question}</p>
      {poll.kind === "choice" && poll.multi && (
        <>
          <p className="small muted" style={{ margin: 0 }}>Choose all that apply.</p>
          <div className="choices" role="group" aria-labelledby="poll-q">
            {poll.options.map((o, i) => (
              <button key={i} role="checkbox" aria-checked={picked.includes(i)} aria-pressed={picked.includes(i)} onClick={() => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}>
                {picked.includes(i) ? "✓ " : ""}{o}
              </button>
            ))}
          </div>
          <button className="primary" disabled={!picked.length || busy} onClick={() => submit({ kind: "choices", options: picked })}>Submit{picked.length > 1 ? ` ${picked.length} choices` : ""}</button>
        </>
      )}
      {poll.kind === "choice" && !poll.multi && (
        <>
          <div className="choices" role="radiogroup" aria-labelledby="poll-q">
            {poll.options.map((o, i) => (
              <button key={i} role="radio" aria-checked={choice === i} aria-pressed={choice === i} onClick={() => setChoice(i)}>{o}</button>
            ))}
          </div>
          <button className="primary" disabled={choice === null || busy} onClick={() => submit({ kind: "choice", option: choice! })}>Submit</button>
        </>
      )}
      {poll.kind === "rating" && (
        <>
          <div className="scale" role="radiogroup" aria-labelledby="poll-q">
            {Array.from({ length: poll.scale ?? 5 }, (_, i) => i + 1).map((v) => (
              <button key={v} role="radio" aria-checked={choice === v} aria-pressed={choice === v} onClick={() => setChoice(v)}>{v}</button>
            ))}
          </div>
          <p className="small muted">1 is lowest, {poll.scale ?? 5} is highest.</p>
          <button className="primary" disabled={choice === null || busy} onClick={() => submit({ kind: "rating", value: choice! })}>Submit</button>
        </>
      )}
      {poll.kind === "ranking" && (
        <>
          <ol className="queue" aria-label="Your ranking, top first">
            {order.map((opt, place) => (
              <li key={opt} className="row">
                <span style={{ flex: 1 }}>{place + 1}. {poll.options[opt]}</span>
                <button aria-label={`Move ${poll.options[opt]} up`} disabled={place === 0} onClick={() => setOrder((o) => { const n = [...o]; [n[place - 1], n[place]] = [n[place], n[place - 1]]; return n; })}>↑</button>
                <button aria-label={`Move ${poll.options[opt]} down`} disabled={place === order.length - 1} onClick={() => setOrder((o) => { const n = [...o]; [n[place + 1], n[place]] = [n[place], n[place + 1]]; return n; })}>↓</button>
              </li>
            ))}
          </ol>
          <button className="primary" disabled={busy} onClick={() => submit({ kind: "ranking", order })}>Submit ranking</button>
        </>
      )}
      {(poll.kind === "text" || poll.kind === "wordcloud") && (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (text.trim()) submit({ kind: "text", text }); }}>
          <label>
            {poll.kind === "wordcloud" ? "One word or short phrase" : poll.caption ? "Your caption for the picture" : "Your answer"}
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={poll.kind === "wordcloud" ? 40 : poll.caption ? 120 : 280} />
          </label>
          <button className="primary" disabled={!text.trim() || busy}>Submit</button>
          <p className="small muted">{poll.caption ? "Short and funny works best. The presenter reviews captions before they appear on the picture." : "The presenter reviews answers before they appear on screen."}</p>
        </form>
      )}
    </section>
  );
}

/** My notes on the page in view: saved as you type, on this device only. */
/**
 * Tap a citation (product owner, November 30, 2026): the sources this page
 * rests on, numbered as in the talk's references. Tapping one shows the full
 * reference, what the page takes from it (the passage, its page), whether the
 * presenter has checked it against the source, and a link to open it.
 */
function PageSources({ sources }: { sources: RoomSource[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="room-sources" aria-label="Sources on this page">
      <h3>Sources on this page</h3>
      <ul>
        {sources.map((s) => (
          <li key={s.n}>
            <button className="room-source" aria-expanded={open === s.n} onClick={() => setOpen(open === s.n ? null : s.n)}>
              <span className="room-source-n">{s.n}</span>
              <span className="room-source-short">{s.short}</span>
              <span aria-hidden="true">{open === s.n ? "−" : "+"}</span>
            </button>
            {open === s.n && (
              <div className="room-source-detail">
                <p className="small" style={{ margin: 0 }}>{s.citation}</p>
                {s.facts.map((f, i) => (
                  <figure key={i}>
                    <p style={{ margin: 0 }}>{f.text}</p>
                    {f.quote && f.quote.trim() !== f.text.trim() && <blockquote>“{f.quote}”</blockquote>}
                    <figcaption className="small muted">
                      {[f.page ? `p. ${f.page}` : "", f.role === "qualifies" ? "Qualifies this point" : f.role === "contradicts" ? "Cuts against this point" : "", s.ours ? "The institution's own data, as reported by the presenter" : f.checked ? "✓ Checked against the source" : "Not yet checked by the presenter"].filter(Boolean).join(" · ")}
                    </figcaption>
                  </figure>
                ))}
                {s.link && <a href={s.link} target="_blank" rel="noopener noreferrer">Open the source ↗</a>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function NotesCard({ code, about }: { code: string; about: { id: string; number: number; headline: string } }) {
  const [text, setText] = useState(() => (typeof window === "undefined" ? "" : readNotes(code)[about.id]?.text ?? ""));
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    if (saved) return;
    const t = setTimeout(() => {
      writeNote(code, about.id, { text, number: about.number, headline: about.headline, at: new Date().toISOString() });
      setSaved(true);
    }, 500);
    return () => clearTimeout(t);
  }, [text, saved, code, about]);
  const count = typeof window === "undefined" ? 0 : Object.keys(readNotes(code)).length;
  return (
    <section className="card" aria-label="My notes">
      <label>
        <span className="small muted">Page {about.number} · {about.headline}</span>
        <textarea rows={8} value={text} onChange={(e) => { setText(e.target.value); setSaved(false); }} placeholder="Your own notes on this page" aria-describedby="notes-private" />
      </label>
      <p id="notes-private" className="small muted" style={{ margin: 0 }}>
        {saved ? "Saved" : "Saving…"} on this device only: nobody else, not even the presenter, can see them.{count > 0 ? ` Notes on ${count} page${count === 1 ? "" : "s"}.` : ""}
      </p>
    </section>
  );
}

function QaCard({ view, send, about }: { view: ParticipantView; send: (a: { type: string; [k: string]: unknown }) => Promise<boolean>; about?: { id: string; number: number; headline: string } | null }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [onPage, setOnPage] = useState(true);
  return (
    <>
      {view.qaOpen ? (
        <form
          className="card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await send({ type: "ask", text, page: about && onPage ? about : null })) {
              setText("");
              setSent(true);
            }
          }}
        >
          <label>
            Ask a question
            <textarea value={text} onChange={(e) => { setText(e.target.value); setSent(false); }} maxLength={280} rows={3} />
          </label>
          {about && (
            <label className="inline small">
              <input type="checkbox" checked={onPage} onChange={(e) => setOnPage(e.target.checked)} />
              About page {about.number}: {about.headline}
            </label>
          )}
          <button className="primary" disabled={text.trim().length < 3}>Send</button>
          {(sent || view.myPending > 0) && (
            <p className="small" role="status">
              {view.myPending > 0 ? `${view.myPending} of your questions ${view.myPending === 1 ? "is" : "are"} waiting for the presenter to approve.` : "Sent."}
            </p>
          )}
        </form>
      ) : (
        <p className="card">Questions are closed right now.</p>
      )}
      <section className="card" aria-label="Questions from the room">
        {view.questions.length === 0 && <p className="muted">No questions yet.</p>}
        <ul className="queue">
          {view.questions.map((q) => (
            <li key={q.id} className="row">
              <span style={{ flex: 1 }}>
                {q.page && <span className="pill" title={q.page.headline}>p. {q.page.number}</span>} {q.text}
                {q.mine && <span className="muted small"> (yours)</span>}
                {q.answered && <span className="muted small"> · answered</span>}
              </span>
              <button
                aria-pressed={q.voted}
                disabled={q.mine || q.answered}
                onClick={() => send({ type: "vote", questionId: q.id })}
                aria-label={`${q.voted ? "Remove vote from" : "Upvote"}: ${q.text}. ${q.votes} votes.`}
              >
                ▲ {q.votes}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** What the page on a phone knows of the live session: the results on show, as on the screen. */
function phoneLive(view: ParticipantView): LiveInfo {
  const r = view.results;
  return { results: r ? { [r.blockId]: r.results } : {}, activePoll: view.poll?.blockId ?? null, revealed: view.reveal ? [view.reveal.blockId] : [], shownResults: r ? [r.blockId] : [] };
}

/**
 * A poll's results on the phone (product owner, December 2026): shown once the
 * presenter puts them on the screen, and updating as answers come in. Written
 * out as well as drawn, so they read on a small screen.
 */
function ResultsCard({ shown }: { shown: RoomResults }) {
  const r = shown.results;
  const rows: Array<{ label: string; n: number }> =
    r.kind === "counts" ? r.labels.map((label, i) => ({ label, n: r.counts[i] ?? 0 }))
    : r.kind === "ranking" ? r.labels.map((label, i) => ({ label, n: r.scores[i] ?? 0 })).sort((a, b) => b.n - a.n)
    : r.kind === "words" ? r.words.slice(0, 12).map((w) => ({ label: w.word, n: w.count }))
    : [];
  const max = Math.max(1, ...rows.map((x) => x.n));
  return (
    <section className="card room-results" aria-live="polite" aria-label="Results">
      <p className="small muted" style={{ margin: 0 }}>Results · {r.total} {r.total === 1 ? "response" : "responses"}{r.kind === "ranking" ? " · ranking points" : ""}{r.kind === "counts" && r.average !== undefined && r.total > 0 && r.labels.every((l) => /^\d+$/.test(l)) ? ` · average ${r.average}` : ""}</p>
      <p className="b-poll-q" style={{ margin: 0 }}>{shown.question}</p>
      {r.kind === "texts" ? (
        r.items.length ? <ul className="room-texts">{r.items.slice(-12).reverse().map((t, i) => <li key={i}>{t}</li>)}</ul> : <p className="small muted" style={{ margin: 0 }}>Answers appear here as the presenter approves them.</p>
      ) : (
        <ul className="room-bars">
          {rows.map((x, i) => (
            <li key={i}>
              <span className="room-bar-label">{x.label}</span>
              <span className="room-bar"><span style={{ width: `${(x.n / max) * 100}%` }} /></span>
              <span className="room-bar-n">{x.n}{r.kind === "counts" && r.total ? ` · ${Math.round((x.n / r.total) * 100)}%` : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
