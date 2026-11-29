"use client";
/** Fetching a connection's points through the server, and refreshing a block with them. */
import type { DataConnection } from "@/knowledge/types";
import type { Block } from "@/model/types";
import { at, pointsFrom, toChart, toStat, toTimeline, upcoming, type LivePoint } from "./mapping";

export async function fetchFeed(url: string): Promise<{ fetchedAt: string; data: unknown }> {
  const res = await fetch("/api/data/fetch", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error ?? `The feed couldn't be fetched (${res.status}).`);
  return j;
}

/** The connection's data: fetched, and followed once when its mapping says where the real feed is. */
export async function fetchConnection(c: Pick<DataConnection, "url" | "mapping">): Promise<{ fetchedAt: string; data: unknown }> {
  const first = await fetchFeed(c.url);
  if (!c.mapping.follow) return first;
  const next = at(first.data, c.mapping.follow);
  if (typeof next !== "string" || !/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(next)) throw new Error(`The feed has no address at “${c.mapping.follow}”.`);
  return fetchFeed(next);
}

export async function loadPoints(c: DataConnection): Promise<{ fetchedAt: string; points: LivePoint[] }> {
  const { fetchedAt, data } = await fetchConnection(c);
  return { fetchedAt, points: pointsFrom(data, c.mapping) };
}

export const isLive = (b: Block): b is Extract<Block, { type: "timeline" | "chart" | "stat" }> => (b.type === "timeline" || b.type === "chart" || b.type === "stat") && Boolean(b.live);

/** The block with fresh points from its connection; on failure, the last data kept and the reason noted. */
export async function refreshed(b: Block, c: DataConnection): Promise<Block> {
  if (!isLive(b)) return b;
  const live = b.live!;
  try {
    const { fetchedAt, points } = await loadPoints(c);
    const pts = upcoming(points, live.points);
    if (!pts.length) throw new Error("The feed has no points right now.");
    const next = { ...live, name: c.name, fetchedAt, error: undefined };
    if (b.type === "timeline") return { ...toTimeline(b, pts), live: next };
    if (b.type === "chart") return { ...toChart(b, pts, c.name), live: next };
    return { ...toStat(b, pts, c.name), live: next };
  } catch (e) {
    return { ...b, live: { ...live, error: e instanceof Error ? e.message : String(e) } } as Block;
  }
}
