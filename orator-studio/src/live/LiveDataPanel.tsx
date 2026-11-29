"use client";
/**
 * In the page editor, on a timeline, chart or big number: fill it from a
 * live data connection, refresh it now, and choose whether it keeps updating
 * while the page is on screen (otherwise it refreshes when the page opens).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { knowledge } from "@/knowledge/client";
import type { DataConnection } from "@/knowledge/types";
import type { Block, LiveBinding } from "@/model/types";
import { refreshed } from "./client";

const when = (iso?: string) => (iso ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "");

export function LiveDataPanel({ block, onChange }: { block: Extract<Block, { type: "timeline" | "chart" | "stat" }>; onChange: (b: Block) => void }) {
  const [conns, setConns] = useState<DataConnection[] | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    knowledge().listDataConnections().then(setConns).catch(() => setConns([]));
  }, []);
  const live = block.live;
  const conn = conns?.find((c) => c.id === live?.connectionId);

  async function refresh(b: Block, c: DataConnection) {
    setBusy(true);
    try {
      onChange(await refreshed(b, c));
    } finally {
      setBusy(false);
    }
  }
  function bind(id: string) {
    if (!id) {
      const { live: _gone, ...rest } = block;
      void _gone;
      onChange(rest as Block);
      return;
    }
    const c = conns!.find((x) => x.id === id)!;
    const next = { ...block, live: { connectionId: c.id, name: c.name, points: live?.points ?? (block.type === "stat" ? 1 : block.type === "chart" ? 12 : 6) } as LiveBinding } as Block;
    onChange(next);
    void refresh(next, c);
  }

  if (conns === null) return null;
  return (
    <div className="stack" style={{ gap: 6, borderTop: "1px solid var(--line)", paddingTop: 8 }}>
      <div className="row small" style={{ gap: 8, alignItems: "center" }}>
        <strong>Live data</strong>
        {conns.length === 0 ? (
          <span className="muted">No connections yet. <Link href="/curate/live" target="_blank">Live data in Curate</Link> (set up by an administrator).</span>
        ) : (
          <select aria-label="Live data connection" value={live?.connectionId ?? ""} onChange={(e) => bind(e.target.value)} style={{ width: "auto" }}>
            <option value="">None (I&apos;ll enter it)</option>
            {conns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
        {live && block.type !== "stat" && (
          <label className="inline">
            Points{" "}
            <input type="number" min={1} max={48} value={live.points} onChange={(e) => onChange({ ...block, live: { ...live, points: Math.max(1, Math.min(48, Number(e.target.value) || 1)) } } as Block)} onBlur={() => conn && void refresh(block, conn)} style={{ width: 60 }} />
          </label>
        )}
        {live && conn && <button className="small" disabled={busy} onClick={() => void refresh(block, conn)}>{busy ? "Refreshing…" : "Refresh now"}</button>}
      </div>
      {live && (
        <>
          <label className="inline small">
            <input type="checkbox" checked={Boolean(live.auto)} onChange={(e) => onChange({ ...block, live: { ...live, auto: e.target.checked } } as Block)} /> Keep updating while the page is on screen{conn ? ` (every ${conn.refresh_minutes} min)` : ""}; otherwise it refreshes when you open the page
          </label>
          <span className={`small ${live.error ? "warn-text" : "muted"}`}>
            {live.error ? `Last refresh failed: ${live.error} Showing the data from ${when(live.fetchedAt) || "before"}.` : live.fetchedAt ? `From ${live.name}, fetched ${when(live.fetchedAt)}. Edits to the points are replaced at the next refresh.` : "Fetching…"}
            {!conn && " This connection no longer exists."}
          </span>
        </>
      )}
    </div>
  );
}
