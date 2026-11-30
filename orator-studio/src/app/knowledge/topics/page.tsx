"use client";
/**
 * Every topic in use (0017), with how many assertions and sources carry it.
 * A topic is a label: open one to see everything labelled with it.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import type { TopicEntry } from "@/knowledge/topicLabels";

export default function TopicsPage() {
  const k = knowledge();
  const [topics, setTopics] = useState<TopicEntry[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    k.topicData().then(
      (d) => setTopics(d.index.names.map((n) => [...d.index.topics.values()].find((e) => e.name === n)!).filter(Boolean)),
      (e) => setError(e instanceof Error ? e.message : String(e)),
    );
  }, [k]);
  const shown = (topics ?? []).filter((t) => !q.trim() || t.key.includes(q.trim().toLowerCase()));

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 20 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow"><Link href="/knowledge">Body of Knowledge</Link></p>
            <h1>Topics</h1>
            <p className="lede">Labels on your assertions and sources; each can have several. A topic given to an assertion carries up to the sources of its facts.</p>
          </div>
        </header>
        {error && <p className="notice" role="alert">{error}</p>}
        {topics === null ? (
          <p className="small muted">Loading…</p>
        ) : topics.length === 0 ? (
          <p className="small muted">No topics yet. Add them to an assertion in a presentation&apos;s Plan, or to a source in the Body of Knowledge.</p>
        ) : (
          <>
            <input aria-label="Filter topics" placeholder="Filter topics" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 320 }} />
            <div className="list-card">
              {shown.map((t) => {
                const sources = t.sources.size + t.inheritedSources.size;
                return (
                  <Link key={t.key} href={`/knowledge/topics/${encodeURIComponent(t.key)}`} className="list-row">
                    <span className="title">{t.name}</span>
                    <span className="meta">{t.items.size} assertion{t.items.size === 1 ? "" : "s"} · {sources} source{sources === 1 ? "" : "s"}</span>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </main>
    </>
  );
}
