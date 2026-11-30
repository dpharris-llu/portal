"use client";
/**
 * Counting visits to About (0025): each visit is sent once (a random id kept
 * in this browser lets different visitors be counted; a personal link's ?for=
 * names the person it was made for). Administrators see the numbers here.
 */
import { useEffect, useState } from "react";
import type { AboutStats } from "@/lib/visits";

const when = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function visitorId(): string {
  try {
    let id = localStorage.getItem("orator-visitor");
    if (!id) {
      id = globalThis.crypto.randomUUID();
      localStorage.setItem("orator-visitor", id);
    }
    return id;
  } catch {
    return "";
  }
}

/** Sends the visit; for administrators, shows the counts. */
export function AboutVisits() {
  const [stats, setStats] = useState<AboutStats | null>(null);
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("for");
    fetch("/api/visits", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ visitor: visitorId(), ...(token ? { for: token } : {}) }) })
      .catch(() => undefined)
      .finally(() => fetch("/api/visits", { cache: "no-store" }).then(async (r) => (r.ok ? setStats(await r.json()) : null)).catch(() => undefined));
  }, []);
  if (!stats) return null;
  return <AboutCounts stats={stats} />;
}

export function AboutCounts({ stats, heading = true }: { stats: AboutStats; heading?: boolean }) {
  return (
    <section className="about-counts stack" aria-label="Visits to the About page">
      {heading && <p className="small muted" style={{ margin: 0 }}>Visits to this page (only administrators see this)</p>}
      <div className="about-count-row">
        <div><strong>{stats.total}</strong><span>visits</span></div>
        <div><strong>{stats.week}</strong><span>this week</span></div>
        <div><strong>{stats.visitors}</strong><span>different visitors</span></div>
        <div><strong>{stats.requests}</strong><span>asked for a login link from here</span></div>
      </div>
      {stats.named.length > 0 && (
        <ul className="small" style={{ margin: 0, paddingLeft: "1.1em" }}>
          {stats.named.map((n) => (
            <li key={`${n.how}:${n.email}:${n.name}`}>
              <strong>{n.name}</strong>{n.email ? ` (${n.email})` : ""}: {n.visits} visit{n.visits === 1 ? "" : "s"}, last {when(n.last)} · {n.how}
            </li>
          ))}
        </ul>
      )}
      {stats.total > 0 && <p className="small muted" style={{ margin: 0 }}>{stats.total - stats.named.reduce((s, n) => s + n.visits, 0)} of the visits were anonymous.</p>}
    </section>
  );
}
