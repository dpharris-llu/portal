"use client";
import { createContext, useContext } from "react";
import type { PollResults } from "@/audience/model";

export interface LiveInfo {
  results: Record<string, PollResults>;
  activePoll: string | null;
  /** Shown on poll slides so late joiners can find the session. */
  join?: { code: string; host: string };
  /** Knowledge checks whose answer the presenter has revealed (block ids). */
  revealed?: string[];
}

export const LiveContext = createContext<LiveInfo>({ results: {}, activePoll: null, revealed: [] });
export const useLive = () => useContext(LiveContext);
