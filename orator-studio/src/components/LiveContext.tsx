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
  /**
   * Polls whose results the presenter has put on screen (block ids). Results
   * stay hidden until then, so the room answers without following the crowd
   * (product owner, December 2026). Present only while presenting.
   */
  shownResults?: string[];
  /** The join badge in the corner of the page on screen, while the presenter has it switched on. */
  joinBadge?: { code: string; url: string } | null;
  /** The video playing (its block id), started by the presenter. */
  playing?: string | null;
  /** Where this view is: the presenter's own screen, or the audience window. */
  screen?: "presenter" | "audience";
  /** Whether an audience window is open: then videos play there, not twice. */
  audienceOpen?: boolean;
}

/** The presenter's control of videos; absent elsewhere (the editor plays them in place). */
export const VideoControl = createContext<{ play: (blockId: string | null) => void } | null>(null);

export const LiveContext = createContext<LiveInfo>({ results: {}, activePoll: null, revealed: [] });
export const useLive = () => useContext(LiveContext);
