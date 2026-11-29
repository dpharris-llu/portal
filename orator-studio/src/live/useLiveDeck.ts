"use client";
/**
 * While presenting: a page's live data refreshes when the page comes on
 * screen, and keeps refreshing (at its connection's interval) only where the
 * author turned that on. The refreshed data goes to the audience screen with
 * the page; nothing is saved to the presentation. If a refresh fails, the
 * page keeps the data it had, marked with its time.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { knowledge } from "@/knowledge/client";
import type { DataConnection } from "@/knowledge/types";
import type { Block, Deck } from "@/model/types";
import { isLive, refreshed } from "./client";

export function useLiveDeck(base: Deck, onScreen: string[]): Deck {
  const anyLive = useMemo(() => Object.values(base.slides).some((s) => s.blocks.some(isLive)), [base]);
  const [conns, setConns] = useState<DataConnection[]>([]);
  const [fresh, setFresh] = useState<Record<string, Block>>({});
  const freshRef = useRef(fresh);
  freshRef.current = fresh;
  useEffect(() => {
    if (anyLive) knowledge().listDataConnections().then(setConns).catch(() => setConns([]));
  }, [anyLive]);

  const key = onScreen.join(",");
  useEffect(() => {
    if (!conns.length) return;
    const blocks = onScreen.flatMap((id) => base.slides[id]?.blocks.filter(isLive) ?? []);
    const timers: ReturnType<typeof setInterval>[] = [];
    let gone = false;
    for (const b of blocks) {
      const c = conns.find((x) => x.id === b.live?.connectionId);
      if (!c) continue;
      const run = async () => {
        const next = await refreshed(freshRef.current[b.id] ?? b, c);
        if (!gone) setFresh((f) => ({ ...f, [b.id]: next }));
      };
      void run();
      if (b.live?.auto) timers.push(setInterval(run, Math.max(1, c.refresh_minutes) * 60_000));
    }
    return () => {
      gone = true;
      timers.forEach(clearInterval);
    };
  }, [key, conns, base]); // eslint-disable-line react-hooks/exhaustive-deps

  return useMemo(() => {
    if (!Object.keys(fresh).length) return base;
    const slides = Object.fromEntries(Object.entries(base.slides).map(([id, s]) => [id, s.blocks.some((b) => fresh[b.id]) ? { ...s, blocks: s.blocks.map((b) => fresh[b.id] ?? b) } : s]));
    return { ...base, slides };
  }, [base, fresh]);
}
