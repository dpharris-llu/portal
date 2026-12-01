"use client";
/**
 * Presenter view (spec 7). The audience window only changes on explicit actions;
 * search and voice matches open as a private preview first.
 */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Deck } from "@/model/types";
import { getRepo } from "@/lib/repo";
import { getTheme } from "@/theme/llu";
import { buildIndex, search, LOW_CONFIDENCE } from "@/search/index";
import { initPresenter, presenterReducer, type PresenterAction, type PresenterState } from "@/present/state";
import { audienceChannel, type AudienceMessage } from "@/present/channel";
import { SlideView } from "@/components/SlideView";
import { frameFor } from "@/layout/frame";
import { useLiveDeck } from "@/live/useLiveDeck";
import { CommandBar } from "@/components/CommandBar";
import { TopBar } from "@/components/TopBar";
import { listenOnce, speechAvailable } from "@/lib/speech";
import { useLiveSession } from "@/lib/useLiveSession";
import { LivePanel } from "@/components/LivePanel";
import { LiveContext, VideoControl, type LiveInfo } from "@/components/LiveContext";
import { JoinScreen } from "@/components/JoinScreen";
import { JoinBadge } from "@/components/JoinBadge";
import { DEMO } from "@/lib/demo";

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  return `${m}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
}

export default function PresentPage() {
  const { id } = useParams<{ id: string }>();
  const [deck, setDeck] = useState<Deck | null>(null);
  useEffect(() => {
    getRepo().load(id).then((s) => s && setDeck(s.deck));
  }, [id]);
  if (!deck) return <main className="narrow muted">Loading…</main>;
  return <Presenter deck={deck} />;
}

function Presenter({ deck: base }: { deck: Deck }) {
  const theme = getTheme(base.meta.themeId);
  const index = useMemo(() => buildIndex(base), [base]);
  const [state, dispatch] = useReducer(
    (s: PresenterState, a: PresenterAction) => presenterReducer(base, s, a),
    base,
    (d) => initPresenter(d),
  );
  // Live data on the pages on screen (the room's and the presenter's preview) refreshes as they open.
  const deck = useLiveDeck(base, [state.audience.kind === "slide" ? state.audience.slideId : "", state.preview ?? "", base.narrative[state.index] ?? ""].filter(Boolean));
  const [cmdk, setCmdk] = useState<{ open: boolean; query: string }>({ open: false, query: "" });
  const [listening, setListening] = useState(false);
  const [started] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [detourSec, setDetourSec] = useState(0);
  const channel = useRef<BroadcastChannel | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const on = () => setFullscreen(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const goFullscreen = () => {
    stage.current?.requestFullscreen?.().catch(() => dispatch({ type: "notice", message: "Full screen isn't available here." }));
  };
  const live = useLiveSession(deck.id);
  // "Present with the room" (Engage) arrives with ?live=1: start the audience session once, unless one is running.
  const liveNow = useRef(live);
  liveNow.current = live;
  useEffect(() => {
    if (DEMO || new URLSearchParams(window.location.search).get("live") !== "1") return;
    // A moment first, so a session resumed after a reload is found instead of a second one started.
    const t = setTimeout(() => {
      if (!liveNow.current.creds) void liveNow.current.start();
    }, 400);
    return () => clearTimeout(t);
  }, []);
  // Knowledge-check answers the presenter has revealed: shown on the screen, never sent to phones.
  const [revealed, setRevealed] = useState<string[]>([]);
  // Polls whose results are on screen: hidden until the presenter shows them.
  const [shownResults, setShownResults] = useState<string[]>([]);
  // The join badge over the page on screen, for latecomers; on until switched off.
  const [joinBadge, setJoinBadge] = useState(false);
  // The video playing (F-162): on the audience window when one is open, else on this screen.
  const [playing, setPlaying] = useState<string | null>(null);
  const [audienceOpen, setAudienceOpen] = useState(false);
  const videoControl = useMemo(() => ({ play: setPlaying }), []);
  // Materials shared with the room (F-163): sent to phones once the audience session is live, and on request.
  const [materialsShared, setMaterialsShared] = useState<{ count: number; skipped: number } | null>(null);
  const shareMaterials = useCallback(async () => {
    const pid = deck.meta.presentationId;
    if (!pid) return;
    try {
      const { sharedMaterialsFor } = await import("@/library/share");
      const { materials, skipped } = await sharedMaterialsFor(pid);
      await live.act({ type: "materials", materials });
      setMaterialsShared({ count: materials.length, skipped });
    } catch {
      setMaterialsShared({ count: 0, skipped: 0 });
    }
  }, [deck.meta.presentationId, live]);
  const liveCode = live.creds?.code;
  useEffect(() => {
    if (!liveCode) return;
    void shareMaterials();
    // Materials withdrawn (or added) in Pages reach phones within half a minute, without "Send again".
    const t = setInterval(() => void shareMaterials(), 30000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveCode]);
  // The room copy (step 1 of the room's own screens): the pages as the room may see them, sent once the
  // session is live, and again if the presentation changes. Phones get only the pages shown so far.
  const [roomCopyNote, setRoomCopyNote] = useState("");
  // The presentation's switch (0022): let the room save it with their notes, for a week. Off by default.
  const [allowSave, setAllowSave] = useState(false);
  useEffect(() => {
    const pid = base.meta.presentationId;
    if (!pid) return;
    import("@/knowledge/client")
      .then(({ knowledge }) => knowledge().db.select("presentations", { id: pid }))
      .then(([p]) => setAllowSave(Boolean(p?.room_can_save)))
      .catch(() => undefined);
  }, [base.meta.presentationId]);
  const toggleSave = useCallback(async (on: boolean) => {
    const pid = base.meta.presentationId;
    setAllowSave(on);
    if (!pid) return;
    try {
      const { knowledge } = await import("@/knowledge/client");
      await knowledge().db.update("presentations", { id: pid }, { room_can_save: on });
    } catch {
      setRoomCopyNote("The switch couldn't be saved for next time (run migration 0022); it applies to this session.");
    }
  }, [base.meta.presentationId]);
  useEffect(() => {
    const c = live.creds;
    if (!c) return;
    let stop = false;
    (async () => {
      try {
        const { buildRoomCopy } = await import("@/audience/roomCopy");
        const copy = await buildRoomCopy(base, base.meta.themeId, allowSave);
        if (stop) return;
        const res = await fetch(`/api/live/sessions/${c.id}/room`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: c.hostKey, copy }) });
        const json = await res.json().catch(() => ({}));
        setRoomCopyNote(res.ok ? "" : json.error ?? "The room can't see the pages; the headline still shows on phones.");
      } catch {
        if (!stop) setRoomCopyNote("The room can't see the pages; the headline still shows on phones.");
      }
    })();
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live.creds?.id, base.version, allowSave]);
  // The page on screen, for phones: its headline and where it falls (none while blank or showing the join code).
  const onScreen = state.audience.kind === "slide" ? state.audience.slideId : null;
  const onScreenHeadline = onScreen ? (deck.slides[onScreen]?.claim ?? "") : "";
  useEffect(() => {
    if (!liveCode) return;
    const at = onScreen ? deck.narrative.indexOf(onScreen) : -1;
    void live.act({ type: "page", page: onScreen ? { id: onScreen, headline: onScreenHeadline.slice(0, 300), number: Math.max(1, at + 1), total: Math.max(1, deck.narrative.length) } : null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveCode, onScreen, onScreenHeadline]);
  // Phones show the same results as the screen (0028): the poll on the page on screen whose results are
  // showing (shown, revealed, or short text, whose answers show as they're approved); none otherwise.
  const resultsOnScreen = useMemo(() => {
    const slide = onScreen ? deck.slides[onScreen] : null;
    const polls = (slide?.blocks ?? []).filter((b) => b.type === "poll");
    return polls.find((b) => b.type === "poll" && (b.poll === "text" || shownResults.includes(b.id) || revealed.includes(b.id)))?.id ?? null;
  }, [onScreen, deck.slides, shownResults, revealed]);
  useEffect(() => {
    if (!liveCode) return;
    void live.act({ type: "results", blockId: resultsOnScreen });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveCode, resultsOnScreen]);
  // Moving on stops the video.
  const shownKey = JSON.stringify(state.audience);
  useEffect(() => setPlaying(null), [shownKey]);
  const liveInfo: LiveInfo = useMemo(
    () => ({
      results: live.view?.results ?? {},
      activePoll: live.view?.activePoll ?? null,
      join: live.creds ? { code: live.creds.code, host: window.location.host } : undefined,
      revealed,
      shownResults,
      joinBadge: joinBadge && live.creds ? { code: live.creds.code, url: `${window.location.origin}/j/${live.creds.code}` } : null,
      playing,
      screen: "presenter" as const,
      audienceOpen,
    }),
    [live.view, live.creds, revealed, shownResults, joinBadge, playing, audienceOpen],
  );
  const liveRef = useRef(liveInfo);
  liveRef.current = liveInfo;

  // Timer: total time, and time spent on detours, kept apart (L-08).
  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
      if (state.detour) setDetourSec((d) => d + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [state.detour]);

  // Sync the audience window. It asks for the deck when it opens.
  useEffect(() => {
    const ch = audienceChannel(deck.id);
    channel.current = ch;
    if (!ch) return;
    ch.onmessage = (e) => {
      if (e.data === "hello") setAudienceOpen(true);
      if (e.data === "bye") setAudienceOpen(false);
      if (e.data === "hello") ch.postMessage({ deckId: deck.id, view: stateRef.current.audience, deckJson: JSON.stringify(deck), live: liveRef.current } satisfies AudienceMessage);
    };
    return () => ch.close();
  }, [deck]);
  const stateRef = useRef(state);
  stateRef.current = state;
  useEffect(() => {
    channel.current?.postMessage({ deckId: deck.id, view: state.audience, deckJson: JSON.stringify(deck), live: liveInfo } satisfies AudienceMessage);
  }, [deck, state.audience, liveInfo]);

  const voice = useCallback(() => {
    if (listening) return;
    setListening(true);
    listenOnce(
      (text) => {
        setListening(false);
        const hits = search(index, text);
        if (hits.length === 1 || (hits[0] && hits[0].confidence >= LOW_CONFIDENCE && hits[0].confidence - (hits[1]?.confidence ?? 0) > 0.2)) {
          dispatch({ type: "preview", slideId: hits[0].slideId, via: "voice" });
        } else {
          // Ambiguous or weak: show the top matches and let the presenter choose (L-09).
          setCmdk({ open: true, query: text });
        }
      },
      (reason) => {
        setListening(false);
        dispatch({ type: "notice", message: reason });
      },
    );
  }, [index, listening]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (cmdk.open) return;
      const k = e.key;
      if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === "k") {
        e.preventDefault();
        setCmdk({ open: true, query: "" });
      } else if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      } else if (k === "Enter" && state.preview) {
        e.preventDefault();
        dispatch({ type: "send" });
      } else if (k === "Escape" && state.preview) {
        dispatch({ type: "cancelPreview" });
      } else if (k === "ArrowRight" || k === "PageDown" || k === " ") {
        e.preventDefault();
        dispatch({ type: "next" });
      } else if (k === "ArrowLeft" || k === "PageUp") {
        dispatch({ type: "prev" });
      } else if (k === "Backspace" || k.toLowerCase() === "r") {
        dispatch({ type: "returnToPlace" });
      } else if (k.toLowerCase() === "b" || k === ".") {
        dispatch({ type: "toggleBlank" });
      } else if (k.toLowerCase() === "v") {
        voice();
      } else if (k.toLowerCase() === "f") {
        goFullscreen();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdk.open, state.preview, voice]);

  const liveSlide = state.audience.kind === "slide" ? deck.slides[state.audience.slideId] : null;
  const current = deck.slides[deck.narrative[state.index]];
  const next = deck.slides[deck.narrative[state.index + 1]];
  const preview = state.preview ? deck.slides[state.preview] : null;
  const elapsed = (now - started) / 1000;
  const budget = deck.meta.timeLimitMin * 60;
  const over = elapsed - detourSec > budget;

  return (
    <LiveContext.Provider value={liveInfo}>
     <VideoControl.Provider value={videoControl}>
      <TopBar compact>
        <strong>{deck.meta.title}</strong>
        {!DEMO && (
          <button
            onClick={() => {
              const w = window.open(`/decks/${deck.id}/audience`, `lectern-audience-${deck.id}`, "popup");
              if (!w) dispatch({ type: "notice", message: "The browser blocked the audience window. Allow pop-ups, or use Full screen on one display." });
            }}
          >
            Open audience window
          </button>
        )}
        <button onClick={goFullscreen} title="Show the audience view full screen; keys keep working">Full screen <span className="kbd">F</span></button>
        <button onClick={() => setCmdk({ open: true, query: "" })}>Jump <span className="kbd">Ctrl K</span></button>
        {speechAvailable() && <button onClick={voice} aria-pressed={listening}>{listening ? "Listening…" : "Voice"} <span className="kbd">V</span></button>}
        <Link href={`/decks/${deck.id}`}>Edit</Link>
      </TopBar>
      <div className="presenter">
        <div className="main">
          {state.notice && <div className="notice" role="status">{state.notice}</div>}
          {preview && (
            <>
              <div className="row">
                <span className="preview-tag">PREVIEW · only you see this</span>
                <span className="spacer" />
                <button className="primary" onClick={() => dispatch({ type: "send" })}>
                  {state.confirming ? "Confirm: show confidential slide" : "Show to audience"} <span className="kbd">Enter</span>
                </button>
                <button onClick={() => dispatch({ type: "cancelPreview" })}>Cancel <span className="kbd">Esc</span></button>
              </div>
              <SlideView slide={preview} theme={theme} frame={frameFor(deck, preview.id)} />
            </>
          )}
          {!preview && (
            <div className="row">
              <span className="live-tag">LIVE</span>
              {state.detour && <span className="small">Detour from slide {state.index + 1}</span>}
              <span className="spacer" />
              {state.detour && <button className="primary" onClick={() => dispatch({ type: "returnToPlace" })}>Return to slide {state.index + 1} <span className="kbd">R</span></button>}
            </div>
          )}
          {/* Always mounted, so full screen survives a preview; hidden on the page while previewing. */}
          <div ref={stage} className={fullscreen ? "stage stage-full" : "stage"} hidden={Boolean(preview) && !fullscreen}>
            {state.audience.kind === "join" ? (
              <JoinScreen code={state.audience.code} url={state.audience.url} theme={theme} />
            ) : liveSlide ? (
              <div className="with-join-badge">
                <SlideView slide={liveSlide} theme={theme} frame={frameFor(deck, liveSlide.id)} />
                {liveInfo.joinBadge && <JoinBadge code={liveInfo.joinBadge.code} url={liveInfo.joinBadge.url} />}
              </div>
            ) : (
              <div className="slide" style={{ background: "#000" }} aria-label="Audience screen is blank" />
            )}
          </div>
          <div className="row">
            <button onClick={() => dispatch({ type: "prev" })}>← Previous</button>
            <button onClick={() => dispatch({ type: "next" })}>Next →</button>
            <button onClick={() => dispatch({ type: "toggleBlank" })}>{state.audience.kind === "blank" ? "Unblank" : "Blank"} <span className="kbd">B</span></button>
            <span className="spacer" />
            <span className="small muted">Slide {state.index + 1} of {deck.narrative.length}</span>
          </div>
        </div>
        <aside className="aside">
          <div className="row" style={{ fontSize: 24, fontVariantNumeric: "tabular-nums" }}>
            <span style={{ color: over ? "var(--err)" : undefined }} title="Time on the main narrative">{fmt(elapsed - detourSec)}</span>
            <span className="muted small">of {deck.meta.timeLimitMin}:00</span>
            <span className="spacer" />
            <span className="small muted" title="Time on planned detours">detours {fmt(detourSec)}</span>
          </div>
          {preview && liveSlide && (
            <div>
              <p className="small" style={{ margin: "0 0 4px" }}><span className="live-tag">LIVE</span> Audience still sees:</p>
              <SlideView slide={liveSlide} theme={theme} frame={frameFor(deck, liveSlide.id)} />
            </div>
          )}
          <LivePanel live={live} deck={deck} index={index} liveSlide={liveSlide ?? (state.audience.kind === "join" ? current : null)} dispatch={dispatch} materialsShared={deck.meta.presentationId ? materialsShared : undefined} onShareMaterials={shareMaterials} revealed={revealed} onReveal={(id, show) => setRevealed((r) => (show ? [...new Set([...r, id])] : r.filter((x) => x !== id)))} joinBadge={joinBadge} onJoinBadge={setJoinBadge} shownResults={shownResults} onShowResults={(id, show) => setShownResults((r) => (show ? [...new Set([...r, id])] : r.filter((x) => x !== id)))} />
          {live.creds && base.meta.presentationId && (
            <label className="inline small save-switch" title="Everyone in the room can save the whole presentation (backup pages only if shown) with their own notes, for a week. Speaker notes and unrevealed answers are never included.">
              <input type="checkbox" checked={allowSave} onChange={(e) => void toggleSave(e.target.checked)} />
              Let the room save it with their notes (for a week)
            </label>
          )}
          {roomCopyNote && <p className="small error" role="alert" style={{ margin: "4px 0 0" }}>{roomCopyNote}</p>}
          <div>
            <h2 style={{ fontSize: 14, margin: "0 0 4px" }}>Notes · {current?.claim}</h2>
            <div className="notes">{current?.notes || <span className="muted">No notes.</span>}</div>
          </div>
          {next && (
            <div>
              <h2 style={{ fontSize: 14, margin: "0 0 4px" }}>Next</h2>
              <SlideView slide={next} theme={theme} frame={frameFor(deck, next.id)} />
            </div>
          )}
          <p className="small muted">
            <span className="kbd">→</span> next · <span className="kbd">←</span> back · <span className="kbd">Ctrl K</span> jump · <span className="kbd">R</span> return · <span className="kbd">B</span> blank
          </p>
        </aside>
      </div>
      {cmdk.open && (
        <CommandBar
          deck={deck}
          index={index}
          theme={theme}
          initialQuery={cmdk.query}
          onClose={() => setCmdk({ open: false, query: "" })}
          onPick={(slideId) => {
            setCmdk({ open: false, query: "" });
            dispatch({ type: "preview", slideId, via: "search" });
          }}
        />
      )}
     </VideoControl.Provider>
    </LiveContext.Provider>
  );
}
