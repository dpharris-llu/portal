"use client";
/**
 * Discover (Curate): add to your Body of Knowledge. Find evidence in trusted
 * databases, add your own (a file, something you know, Scripture), or bring
 * in your body of work. "Find evidence for …" from Build arrives as ?q=…;
 * ?tab=own opens Add your own.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import type { Source } from "@/knowledge/types";
import { FindEvidence, keptKey } from "@/discover/FindEvidence";
import { AddYourOwn } from "@/discover/AddYourOwn";

type Tab = "find" | "own";

export default function DiscoverPage() {
  const k = knowledge();
  const [tab, setTab] = useState<Tab>("find");
  const [start, setStart] = useState<string | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [keptNow, setKeptNow] = useState(0);
  const [error, setError] = useState("");
  const onSearched = useCallback(() => undefined, []);

  const load = useCallback(() => k.listSources("active").then(setSources).catch((e) => setError(e instanceof Error ? e.message : String(e))), [k]);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setStart(q.get("q") ?? "");
    if (q.get("tab") === "own") setTab("own");
    void load();
  }, [load]);

  const kept = useMemo(() => new Set(sources.flatMap(keptKey)), [sources]);
  const onKept = () => {
    setKeptNow((n) => n + 1);
    void load();
  };

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 24 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow"><Link href="/curate">Curate</Link></p>
            <h1>Discover</h1>
            <p className="lede">Add to your Body of Knowledge: find evidence in trusted databases, add your own files and knowledge, or bring in your body of work. Every fact you keep is checked against its source and kept for every talk.</p>
          </div>
        </header>
        {error && <p className="notice" role="alert">{error}</p>}
        {keptNow > 0 && (
          <p className="small notice" role="status" style={{ margin: 0 }}>
            Kept {keptNow} source{keptNow === 1 ? "" : "s"} this visit. <Link href="/knowledge">See them in your Body of Knowledge →</Link>
          </p>
        )}
        <section className="stack" style={{ gap: 12 }}>
          <div className="row" style={{ alignItems: "center" }}>
            <div className="discover-tabs" role="tablist" aria-label="Ways to add" style={{ flex: 1 }}>
              {([["find", "Find evidence"], ["own", "Add your own"]] as [Tab, string][]).map(([t, label]) => (
                <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "primary" : ""} onClick={() => setTab(t)}>{label}</button>
              ))}
            </div>
            <Link href="/discover/ingest" className="small">Bring in your body of work →</Link>
          </div>
          {/* Both stay mounted, so switching never loses results. */}
          {start !== null && (
            <div className="discover-panel">
              <div hidden={tab !== "find"}><FindEvidence start={start} kept={kept} onKept={onKept} onSearched={onSearched} /></div>
              <div hidden={tab !== "own"}><AddYourOwn sources={sources} onKept={onKept} /></div>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
