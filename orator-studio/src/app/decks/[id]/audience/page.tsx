"use client";
/** The audience screen. It only mirrors what the presenter sends, over a local channel. */
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Deck } from "@/model/types";
import type { AudienceView } from "@/present/state";
import { audienceChannel, type AudienceMessage } from "@/present/channel";
import { getTheme } from "@/theme/llu";
import { SlideView } from "@/components/SlideView";
import { frameFor } from "@/layout/frame";
import { JoinScreen } from "@/components/JoinScreen";
import { JoinBadge } from "@/components/JoinBadge";
import { LiveContext, type LiveInfo } from "@/components/LiveContext";

export default function AudiencePage() {
  const { id } = useParams<{ id: string }>();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [view, setView] = useState<AudienceView>({ kind: "blank" });
  const [live, setLive] = useState<LiveInfo>({ results: {}, activePoll: null });

  useEffect(() => {
    const ch = audienceChannel(id);
    if (!ch) return;
    ch.onmessage = (e: MessageEvent<AudienceMessage | string>) => {
      if (typeof e.data === "string") return;
      if (e.data.deckJson) setDeck(JSON.parse(e.data.deckJson));
      setView(e.data.view);
      if (e.data.live) setLive({ ...e.data.live, screen: "audience" });
    };
    ch.postMessage("hello");
    // Tell the presenter when this window closes, so videos play on the presenter's screen again.
    const bye = () => ch.postMessage("bye");
    window.addEventListener("pagehide", bye);
    return () => {
      window.removeEventListener("pagehide", bye);
      ch.close();
    };
  }, [id]);

  const slide = deck && view.kind === "slide" ? deck.slides[view.slideId] : null;
  const theme = getTheme(deck?.meta.themeId ?? "llu");
  return (
    <LiveContext.Provider value={live}>
      <main className="audience" onDoubleClick={() => document.documentElement.requestFullscreen?.()}>
        {view.kind === "join" ? (
          <JoinScreen code={view.code} url={view.url} theme={theme} />
        ) : slide ? (
          <div className="with-join-badge">
            <SlideView slide={slide} theme={theme} frame={deck ? frameFor(deck, slide.id) : undefined} />
            {live.joinBadge && <JoinBadge code={live.joinBadge.code} url={live.joinBadge.url} />}
          </div>
        ) : (
          <span className="sr-only">Waiting for the presenter</span>
        )}
      </main>
    </LiveContext.Provider>
  );
}
