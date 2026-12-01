"use client";
/**
 * Presenter controls for audience response (spec 8): session, polls, and the
 * moderation queues. Each question shows the best-matching slide (A-05), which
 * opens as a private preview, never straight on the audience screen.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Drawer } from "./Drawer";
import type { Deck, PollBlock, Slide } from "@/model/types";
import type { PollSpec } from "@/audience/model";
import { search, LOW_CONFIDENCE, type SearchIndex } from "@/search/index";
import type { PresenterAction } from "@/present/state";
import type { useLiveSession } from "@/lib/useLiveSession";
import { DEMO } from "@/lib/demo";

type Live = ReturnType<typeof useLiveSession>;

export function pollSpec(b: PollBlock): PollSpec {
  return {
    blockId: b.id,
    kind: b.poll,
    question: b.question,
    options: b.options.map((o) => o.trim()).filter(Boolean),
    ...(b.poll === "rating" ? { scale: b.scale ?? 5 } : {}),
    ...(b.poll === "text" && b.image?.src ? { caption: true } : {}),
    ...(b.poll === "choice" && b.multi && !b.check ? { multi: true } : {}),
  };
}

export function LivePanel({
  live,
  deck,
  index,
  liveSlide,
  dispatch,
  revealed = [],
  onReveal,
  shownResults = [],
  onShowResults,
  joinBadge = false,
  onJoinBadge,
  materialsShared,
  onShareMaterials,
}: {
  live: Live;
  deck: Deck;
  index: SearchIndex;
  liveSlide: Slide | null;
  dispatch: (a: PresenterAction) => void;
  /** Knowledge checks whose answer is shown on screen; toggled by the presenter. */
  revealed?: string[];
  onReveal?: (blockId: string, show: boolean) => void;
  /** Polls whose results are on screen; toggled by the presenter (hidden until then). */
  shownResults?: string[];
  onShowResults?: (blockId: string, show: boolean) => void;
  /** The join badge over the page on screen, for latecomers. */
  joinBadge?: boolean;
  onJoinBadge?: (on: boolean) => void;
  /** Materials sent to the phones (F-163); undefined when the deck isn't a presentation's pages. */
  materialsShared?: { count: number; skipped: number } | null;
  onShareMaterials?: () => Promise<void>;
}) {
  const { creds, view, status, error, start, end, act } = live;
  const polls = (liveSlide?.blocks ?? []).filter((b): b is PollBlock => b.type === "poll");
  const readyPoll = (p: PollBlock) =>
    Boolean(p.question.trim() && !(p.check && (!p.check.approved || p.check.correct < 0)) && (!(p.poll === "choice" || p.poll === "ranking") || p.options.filter((o) => o.trim()).length >= 2));

  // A poll opens when its page comes up and closes a few seconds after you move on, so
  // someone still answering isn't cut off (product owner, December 2026: "Each poll must be
  // opened up individually. Is that by design?"). Your choice is kept in this browser.
  const [autoOpen, setAutoOpen] = useState(true);
  useEffect(() => {
    try {
      setAutoOpen(localStorage.getItem("orator-poll-auto") !== "off");
    } catch {}
  }, []);
  const activePoll = view?.activePoll ?? null;
  const activeRef = useRef(activePoll);
  activeRef.current = activePoll;
  const pageKey = liveSlide?.id ?? null;
  useEffect(() => {
    if (!autoOpen || !creds) return;
    const first = polls.find(readyPoll);
    if (first) {
      if (activeRef.current !== first.id) void act({ type: "openPoll", spec: pollSpec(first) });
      return;
    }
    // No poll on this page: close the one left open on the page before, after a grace period.
    if (!activeRef.current) return;
    const leaving = activeRef.current;
    const t = setTimeout(() => {
      if (activeRef.current === leaving) void act({ type: "closePoll" });
    }, 10000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey, autoOpen, creds?.id]);

  const questions = view?.questions ?? [];
  const pending = questions.filter((q) => q.status === "pending");
  const approved = questions.filter((q) => q.status === "approved").sort((a, b) => b.votes - a.votes || a.at - b.at);
  const answered = questions.filter((q) => q.status === "answered");
  // A flag on the presenter's screen when a question arrives (product owner); opening the questions drawer clears it.
  const [drawer, setDrawer] = useState(false);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const fresh = pending.filter((q) => !seen.has(q.id));
  const freshCount = fresh.length;
  const lastFresh = useRef(0);
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    if (freshCount > lastFresh.current) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 4000);
      lastFresh.current = freshCount;
      return () => clearTimeout(t);
    }
    lastFresh.current = freshCount;
  }, [freshCount]);
  // While the drawer is open, whatever arrives is seen there.
  const ids = questions.map((q) => q.id).join(",");
  useEffect(() => {
    if (drawer) setSeen(new Set(ids.split(",")));
  }, [drawer, ids]);
  const openDrawer = () => {
    setSeen(new Set(questions.map((q) => q.id)));
    setDrawer(true);
  };
  const pageLabel = (q: { page?: { number: number; headline: string } | null }) => (q.page ? `p. ${q.page.number}` : "");
  const showPage = (q: { id: string; page?: { id: string } | null }) => {
    if (q.page && deck.slides[q.page.id]) {
      dispatch({ type: "preview", slideId: q.page.id, via: "question" });
      setDrawer(false);
    }
  };

  // A-05: best slide for each visible question, from the same local search as the command bar.
  const matches = useMemo(() => {
    const out: Record<string, { slideId: string; claim: string; confidence: number } | null> = {};
    for (const q of [...pending, ...approved]) {
      const hit = search(index, q.text, { limit: 1 })[0];
      out[q.id] = hit ? { slideId: hit.slideId, claim: deck.slides[hit.slideId]?.claim ?? "", confidence: hit.confidence } : null;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, deck, view]);

  if (!creds && DEMO) {
    return (
      <section className="live-panel" aria-label="Audience response">
        <h2>Audience response</h2>
        <p className="small muted">
          In the full app, the room joins from their phones by QR code for live polls and moderated Q&amp;A, and each question links to the slide that answers it. Phones need a server to connect to, so this is off in the demo. Poll slides still show their questions.
        </p>
      </section>
    );
  }

  if (!creds) {
    return (
      <section className="live-panel" aria-label="Audience response">
        <h2>Audience response</h2>
        <p className="small muted">Let the room join from their phones for polls and questions. Slides keep working if this fails.</p>
        <button onClick={start}>Start audience session</button>
        {error && <p className="small error" role="alert">{error}</p>}
      </section>
    );
  }

  const url = `${window.location.origin}/j/${creds.code}`;
  const matchButton = (qid: string) => {
    const m = matches[qid];
    if (!m) return <span className="small muted">No matching slide</span>;
    return (
      <button className="small" onClick={() => dispatch({ type: "preview", slideId: m.slideId, via: "question" })} title="Preview privately">
        {m.confidence < LOW_CONFIDENCE ? "Maybe: " : "Slide: "}
        {m.claim}
      </button>
    );
  };

  return (
    <section className="live-panel" aria-label="Audience response">
      <div className="row">
        <h2>
          <span className={`live-dot ${status}`} aria-hidden="true" />
          Code <span style={{ fontFamily: "ui-monospace, monospace", letterSpacing: "0.05em" }}>{creds.code}</span>
        </h2>
        <span className="spacer" />
        <span className="small" role="status">
          {status === "live" ? `${view?.participants ?? 0} joined` : status === "reconnecting" ? "Reconnecting…" : status}
        </span>
      </div>
      {error && <p className="small error" role="alert">{error}</p>}
      <div className="row">
        <button onClick={() => dispatch({ type: "showJoin", code: creds.code, url })}>Show join screen</button>
        {onJoinBadge && (
          <button aria-pressed={joinBadge} title="A small QR code and the join code in the corner, over the page, so latecomers can join" onClick={() => onJoinBadge(!joinBadge)}>
            {joinBadge ? "Hide join badge" : "Join badge"}
          </button>
        )}
        <button onClick={() => act({ type: "setLocked", locked: !view?.locked })} aria-pressed={Boolean(view?.locked)}>{view?.locked ? "Unlock room" : "Lock room"}</button>
        <button onClick={() => act({ type: "setQa", open: !view?.qaOpen })} aria-pressed={!view?.qaOpen}>{view?.qaOpen ? "Close questions" : "Open questions"}</button>
        <button className="danger" onClick={() => confirm("End the audience session? Phones will be disconnected.") && end()}>End</button>
      </div>

      {materialsShared !== undefined && onShareMaterials && (
        <div className="row small">
          <span style={{ flex: 1 }}>
            <strong>Materials on phones: </strong>
            {materialsShared === null ? "sending…" : materialsShared.count ? `${materialsShared.count} shared` : "none shared (mark them in Build → Materials)"}
            {materialsShared?.skipped ? <span className="muted"> · {materialsShared.skipped} file{materialsShared.skipped === 1 ? "" : "s"} kept in this browser only can&apos;t be shared</span> : null}
          </span>
          <button className="small" onClick={() => void onShareMaterials()}>Send again</button>
        </div>
      )}
      {(polls.length > 0 || view?.activePoll) && (
        <div className="stack" style={{ gap: 6 }}>
          <div className="row small" style={{ alignItems: "center" }}>
            <strong style={{ flex: 1 }}>Polls</strong>
            <label className="inline small muted" title="A poll opens when its page comes up, and closes ten seconds after you move on">
              <input type="checkbox" checked={autoOpen} onChange={(e) => { setAutoOpen(e.target.checked); try { localStorage.setItem("orator-poll-auto", e.target.checked ? "on" : "off"); } catch {} }} /> Open with their page
            </label>
          </div>
          {polls.map((p) => {
            const isOpen = view?.activePoll === p.id;
            const unapproved = Boolean(p.check && (!p.check.approved || p.check.correct < 0));
            const ready = readyPoll(p);
            const shown = revealed.includes(p.id);
            const resultsShown = shownResults.includes(p.id) || shown;
            // Short-text answers appear as you approve them: approving is showing.
            const gated = p.poll !== "text";
            const count = view?.results[p.id]?.total ?? 0;
            return (
              <div key={p.id} className="row small">
                <span style={{ flex: 1 }}>
                  {p.check ? <strong>Knowledge check: </strong> : null}
                  {p.question || "Untitled poll"}
                  {unapproved && <span className="muted"> (not approved in Build yet)</span>}
                </span>
                {gated && onShowResults && (isOpen || count > 0) && (
                  <button aria-pressed={resultsShown} disabled={shown} onClick={() => onShowResults(p.id, !resultsShown)}>
                    {resultsShown ? "Hide results" : `Show results${count ? ` (${count})` : ""}`}
                  </button>
                )}
                {isOpen ? (
                  <button onClick={() => { void act({ type: "closePoll" }); if (gated) onShowResults?.(p.id, true); }}>Close poll</button>
                ) : (
                  <button className="primary" disabled={!ready} onClick={() => act({ type: "openPoll", spec: pollSpec(p) })}>Open poll</button>
                )}
                {p.check && !unapproved && onReveal && (
                  <button
                    aria-pressed={shown}
                    onClick={() => {
                      onReveal(p.id, !shown);
                      if (!shown) onShowResults?.(p.id, true);
                      // Phones learn the answer only now, to tell each person whether they were right.
                      const spec = pollSpec(p);
                      const correct = p.options.slice(0, p.check!.correct).filter((o) => o.trim()).length;
                      void act({ type: "reveal", reveal: shown ? null : { blockId: p.id, question: spec.question, options: spec.options, correct, explanation: p.check!.explanation } });
                    }}
                  >
                    {shown ? "Hide answer" : "Reveal answer"}
                  </button>
                )}
              </div>
            );
          })}
          {view?.activePoll && !polls.some((p) => p.id === view.activePoll) && (
            <div className="row small">
              <span style={{ flex: 1 }}>A poll on another slide is open.</span>
              <button onClick={() => act({ type: "closePoll" })}>Close it</button>
            </div>
          )}
          {view && view.pendingTexts.length > 0 && view.activePoll && (
            <div className="stack" style={{ gap: 6 }}>
              <div className="row small">
                <strong>{view.pendingTexts.length} answers to review</strong>
                <span className="spacer" />
                <button onClick={() => act({ type: "approveUnflagged", blockId: view.activePoll! })}>Approve all unflagged</button>
              </div>
              <ul className="queue">
                {view.pendingTexts.slice(0, 20).map((t) => (
                  <li key={t.device}>
                    <span>{t.flagged && <span className="flag">FLAGGED</span>} {t.text}</span>
                    <div className="row">
                      <button className="small" onClick={() => act({ type: "moderateText", blockId: view.activePoll!, device: t.device, status: "approved" })}>Approve</button>
                      <button className="small danger" onClick={() => act({ type: "moderateText", blockId: view.activePoll!, device: t.device, status: "rejected" })}>Reject</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="row" style={{ alignItems: "center" }}>
        {freshCount > 0 ? (
          <button className={`q-flag${pulse ? " pulse" : ""}`} onClick={openDrawer} aria-live="polite">
            ⚑ {freshCount} new question{freshCount === 1 ? "" : "s"}
          </button>
        ) : (
          <button className="small" onClick={openDrawer}>Questions</button>
        )}
        <span className="small muted">{pending.length} to review · {approved.length} approved · {answered.length} answered</span>
      </div>
      {drawer && (
        <Drawer title="Questions from the room" onClose={() => setDrawer(false)}>
          <section className="stack" style={{ gap: 8 }} aria-labelledby="q-review">
            <h3 id="q-review" className="section-h" style={{ margin: 0 }}>To review ({pending.length})</h3>
            {pending.length === 0 && <p className="small muted" style={{ margin: 0 }}>Nothing waiting. The room sees a question only after you approve it.</p>}
            <ul className="queue q-list">
              {pending.map((q) => (
                <li key={q.id}>
                  <span className="q-text">
                    {q.flagged && <span className="flag">FLAGGED</span>} {q.page && <span className="pill navy" title={q.page.headline}>{pageLabel(q)}</span>} {q.text}
                  </span>
                  {q.page && <span className="small muted">About: {q.page.headline}</span>}
                  <div className="row">
                    <button className="small primary" onClick={() => act({ type: "moderateQuestion", questionId: q.id, status: "approved" })}>Approve</button>
                    <button className="small danger" onClick={() => act({ type: "moderateQuestion", questionId: q.id, status: "dismissed" })}>Dismiss</button>
                    {q.page && deck.slides[q.page.id] ? <button className="small" onClick={() => showPage(q)} title="Preview it privately; the room keeps seeing the current page">Show page {q.page.number} to me</button> : matchButton(q.id)}
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className="stack" style={{ gap: 8 }} aria-labelledby="q-approved">
            <h3 id="q-approved" className="section-h" style={{ margin: 0 }}>Approved, by votes ({approved.length})</h3>
            {approved.length === 0 && <p className="small muted" style={{ margin: 0 }}>None yet.</p>}
            <ul className="queue q-list">
              {approved.map((q) => (
                <li key={q.id}>
                  <span className="q-text">
                    <span className="votes">▲ {q.votes}</span> {q.page && <span className="pill navy" title={q.page.headline}>{pageLabel(q)}</span>} {q.text}
                  </span>
                  <div className="row">
                    <button className="small primary" onClick={() => act({ type: "moderateQuestion", questionId: q.id, status: "answered" })}>Answered</button>
                    {q.page && deck.slides[q.page.id] ? <button className="small" onClick={() => showPage(q)}>Show page {q.page.number} to me</button> : matchButton(q.id)}
                    <button className="small ghost danger" onClick={() => act({ type: "moderateQuestion", questionId: q.id, status: "dismissed" })}>Dismiss</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          {answered.length > 0 && (
            <details>
              <summary className="small">Answered ({answered.length})</summary>
              <ul className="queue q-list">
                {answered.map((q) => (
                  <li key={q.id}>
                    <span className="q-text muted">{q.page && <span className="pill">{pageLabel(q)}</span>} {q.text}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </Drawer>
      )}
    </section>
  );
}
