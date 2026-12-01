"use client";
/**
 * The Body of Knowledge (Curate; product owner: "still the secret sauce"):
 * your sources and the facts drawn from them, checked and reused by every
 * presentation. Adding to it is Discover's job.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import type { Fact, Source, SourceKind } from "@/knowledge/types";
import { refreshScripture } from "@/discover/refresh";
import { KIND_LABEL } from "@/discover/labels";
import { topicKey, topicsOfSource, type TopicIndex } from "@/knowledge/topicLabels";
import { useTopicDrawer } from "@/components/TopicDrawer";

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;


export default function KnowledgePage() {
  const k = knowledge();
  const [sources, setSources] = useState<Source[] | null>(null);
  const [facts, setFacts] = useState<Fact[]>([]);
  const [filter, setFilter] = useState("");
  const [kind, setKind] = useState<SourceKind | "all">("all");
  const [showDiscarded, setShowDiscarded] = useState(false);
  const [error, setError] = useState("");
  const [index, setIndex] = useState<TopicIndex | null>(null);
  const [topic, setTopic] = useState("");
  const drawer = useTopicDrawer();

  const load = useCallback(async () => {
    try {
      const s = await k.listSources("all");
      setSources(s);
      setFacts(await k.factsOf(s.map((x) => x.id)));
      k.topicData().then((d) => setIndex(d.index), () => setIndex(null));
      return s;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return [];
    }
  }, [k]);

  useEffect(() => {
    load().then((s) =>
      refreshScripture(k, s).then((n) => {
        if (n) load();
      }),
    );
  }, [k, load]);

  const factCount = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of facts) if (f.status === "active") m.set(f.source_id, (m.get(f.source_id) ?? 0) + 1);
    return m;
  }, [facts]);
  const shown = (sources ?? [])
    .filter((s) => (showDiscarded ? s.status === "discarded" : s.status === "active"))
    .filter((s) => kind === "all" || s.kind === kind)
    .filter((s) => !topic || (index ? topicsOfSource(index, s.id).some((t) => topicKey(t.name) === topic) : true))
    .filter((s) => !filter.trim() || `${s.title} ${s.citation} ${s.annotation}`.toLowerCase().includes(filter.trim().toLowerCase()));
  const kinds = [...new Set((sources ?? []).filter((s) => s.status === "active").map((s) => s.kind))];

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 24 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow"><Link href="/curate">Curate</Link></p>
            <h1>Body of Knowledge</h1>
            <p className="lede">Your sources and the facts drawn from them, each checked against its source and kept for every talk you give. Add to it in Discover: from trusted databases, your own files and knowledge, or your body of work.</p>
          </div>
          <div className="row">
            <Link href="/knowledge/topics" className="button">Topics</Link>
            <Link href="/discover" className="button primary">Add to it</Link>
          </div>
        </header>

        <section className="stack" style={{ gap: 12 }} aria-labelledby="bok-h">
          <div className="row" style={{ alignItems: "baseline" }}>
            <h2 id="bok-h" className="section-h" style={{ flex: 1 }}>Your sources</h2>
            <span className="small muted">{plural((sources ?? []).filter((s) => s.status === "active").length, "source")} · {plural(facts.filter((f) => f.status === "active").length, "fact")}</span>
          </div>
          {error && <p className="notice" role="alert">{error}</p>}
          <div className="row">
            <input aria-label="Filter sources" placeholder="Filter by words" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ flex: "1 1 220px" }} />
            <select aria-label="Kind of source" value={kind} onChange={(e) => setKind(e.target.value as SourceKind | "all")} style={{ width: "auto" }}>
              <option value="all">All kinds</option>
              {kinds.map((x) => <option key={x} value={x}>{KIND_LABEL[x]}</option>)}
            </select>
            {index && index.names.length > 0 && (
              <select aria-label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} style={{ width: "auto" }}>
                <option value="">All topics</option>
                {index.names.map((n) => <option key={n} value={topicKey(n)}>{n}</option>)}
              </select>
            )}
            {topic && index && (
              <button className="small ghost" onClick={() => setTopic("")} aria-label="Show all topics">× {index.topics.get(topic)?.name ?? topic}</button>
            )}
            <label className="inline small"><input type="checkbox" checked={showDiscarded} onChange={(e) => setShowDiscarded(e.target.checked)} /> Discarded</label>
          </div>
          {sources === null ? (
            <p className="small muted">Loading…</p>
          ) : shown.length === 0 ? (
            sources.length ? (
              <p className="small muted">Nothing matches.</p>
            ) : (
              // An empty Body of Knowledge: a researcher's best first step is their own work.
              <div className="notice stack" style={{ gap: 8, margin: 0 }}>
                <strong>Start with your own work</strong>
                <span className="small">Bring in your publications by name or ORCID iD, your papers and files, or your Zotero or EndNote library. They&apos;re read for you, and you confirm what to keep: every talk can then cite your own work.</span>
                <span className="row" style={{ gap: 8 }}>
                  <Link href="/discover/ingest" className="button small primary">Bring in your body of work</Link>
                  <Link href="/discover" className="button small">Or find evidence</Link>
                </span>
              </div>
            )
          ) : (
            <div className="list-card">
              {shown.map((s) => (
                <div key={s.id} className="list-row source-row">
                  <Link href={`/discover/sources/${s.id}`} className="title row-link">{s.title}</Link>
                  <span className="source-meta">
                    {[KIND_LABEL[s.kind], s.year, s.origin === "discovered" ? "Discovered" : s.origin === "copied" ? "Copied" : s.origin === "ingested" ? "Ingested" : "Yours", `${factCount.get(s.id) ?? 0} fact${factCount.get(s.id) === 1 ? "" : "s"}`].filter(Boolean).join(" · ")}
                    {s.access === "abstract" && <span className="source-flag">Abstract only</span>}
                    {s.is_public && <span className="source-flag navy">Public</span>}
                  </span>
                  {index && topicsOfSource(index, s.id).length > 0 && (() => {
                    const all = topicsOfSource(index, s.id);
                    const shownTopics = all.slice(0, 5);
                    return (
                      <span className="source-topics">
                        {shownTopics.map((t) => (
                          <button key={t.name} type="button" className={`mini-topic${t.inherited ? " inherited" : ""}`} title={t.inherited ? "From its facts. See everything with this topic" : "See everything with this topic"} onClick={() => drawer.open(t.name, { onFilter: () => setTopic(topicKey(t.name)) })}>
                            {t.name}
                          </button>
                        ))}
                        {all.length > shownTopics.length && <span className="mini-more">+{all.length - shownTopics.length} more</span>}
                      </span>
                    );
                  })()}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
