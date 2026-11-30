"use client";
/**
 * Every topic in use (0017, 0018), with how many sources and facts carry it.
 * A topic is a label: open one to see everything labelled with it.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import type { TopicEntry } from "@/knowledge/topicLabels";
import { obviousDuplicates, type MergeGroup } from "@/ai/suggestTopics";
import { suggestMerges } from "@/ai/topicsClient";
import { claudeAvailable } from "@/ai/analysis-client";
import { Working } from "@/components/Working";

const uses = (t: TopicEntry) => t.facts.size + t.sources.size;

export default function TopicsPage() {
  const k = knowledge();
  const [topics, setTopics] = useState<TopicEntry[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [canAsk, setCanAsk] = useState(false);
  const [claudeGroups, setClaudeGroups] = useState<MergeGroup[] | null>(null);
  const [busy, setBusy] = useState("");

  const load = useCallback(
    () =>
      k.topicData().then(
        (d) => setTopics(d.index.names.map((n) => [...d.index.topics.values()].find((e) => e.name === n)!).filter(Boolean)),
        (e) => setError(e instanceof Error ? e.message : String(e)),
      ),
    [k],
  );
  useEffect(() => {
    void load();
    claudeAvailable().then((t) => setCanAsk(Boolean(t)));
  }, [load]);

  const names = (topics ?? []).map((t) => t.name);
  // Spelling duplicates are found at once; Claude finds the rest (acronyms, synonyms) when asked.
  // Keep the spelling used most; on a tie, the capitalized one.
  const score = (n: string) => {
    const t = (topics ?? []).find((x) => x.name === n);
    return (t ? uses(t) : 0) * 2 + (/^[A-Z]/.test(n) ? 1 : 0);
  };
  const obvious = obviousDuplicates(names).map((g) => {
    const all = [g.keep, ...g.merge].sort((a, b) => score(b) - score(a));
    return { ...g, keep: all[0], merge: all.slice(1) };
  });
  const shownGroups = [...obvious, ...(claudeGroups ?? []).filter((g) => !obvious.some((o) => [o.keep, ...o.merge].includes(g.keep)))].filter(
    (g) => names.includes(g.keep) && g.merge.some((m) => names.includes(m)),
  );
  const run = async (label: string, f: () => Promise<unknown>) => {
    setBusy(label);
    setError("");
    try {
      await f();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  };
  const merge = (g: MergeGroup, keep: string) =>
    run(`Merging into “${keep}”…`, async () => {
      for (const m of [g.keep, ...g.merge].filter((n) => n !== keep && names.includes(n))) await k.renameTopic(m, keep);
      await load();
    });
  const shown = (topics ?? []).filter((t) => !q.trim() || t.key.includes(q.trim().toLowerCase()));

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 20 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow"><Link href="/knowledge">Body of Knowledge</Link></p>
            <h1>Topics</h1>
            <p className="lede">Labels on your sources and facts; each can have several. A source shows its facts' topics too, and an assertion shows the topics of the facts linked to it.</p>
          </div>
        </header>
        {error && <p className="notice" role="alert">{error}</p>}
        {topics === null ? (
          <p className="small muted">Loading…</p>
        ) : topics.length === 0 ? (
          <p className="small muted">No topics yet. Add them on a source&apos;s page in the Body of Knowledge, to the whole source or to single facts.</p>
        ) : (
          <>
            {(shownGroups.length > 0 || (canAsk && names.length > 1)) && (
              <section className="add-box stack" style={{ gap: 10 }} aria-labelledby="dup-h">
                <div className="row" style={{ alignItems: "baseline" }}>
                  <h2 id="dup-h" className="section-h" style={{ margin: 0, flex: 1 }}>Duplicates</h2>
                  {canAsk && names.length > 1 && (
                    <button
                      className="small"
                      disabled={Boolean(busy)}
                      onClick={() => run("Claude is looking for topics that mean the same thing…", async () => setClaudeGroups(await suggestMerges({ topics: (topics ?? []).slice(0, 300).map((t) => ({ name: t.name, uses: uses(t) })) })))}
                    >
                      {claudeGroups === null ? "✦ Ask Claude to look for duplicates" : "✦ Look again"}
                    </button>
                  )}
                </div>
                {busy && <Working style={{ margin: 0 }}>{busy}</Working>}
                {shownGroups.length === 0 ? (
                  <p className="small muted" style={{ margin: 0 }}>{claudeGroups === null ? "No spelling duplicates. Claude can also look for topics that mean the same thing (an acronym and its words, synonyms)." : "Claude found no topics that mean the same thing."}</p>
                ) : (
                  shownGroups.map((g) => <MergeRow key={[g.keep, ...g.merge].join("|")} g={g} names={names} disabled={Boolean(busy)} onMerge={(keep) => merge(g, keep)} />)
                )}
              </section>
            )}
            <input aria-label="Filter topics" placeholder="Filter topics" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 320 }} />
            <div className="list-card">
              {shown.map((t) => {
                const sources = t.sources.size + t.inheritedSources.size;
                return (
                  <Link key={t.key} href={`/knowledge/topics/${encodeURIComponent(t.key)}`} className="list-row">
                    <span className="title">{t.name}</span>
                    <span className="meta">{sources} source{sources === 1 ? "" : "s"} · {t.facts.size} fact{t.facts.size === 1 ? "" : "s"} · {t.items.size} assertion{t.items.size === 1 ? "" : "s"}</span>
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

function MergeRow({ g, names, disabled, onMerge }: { g: MergeGroup; names: string[]; disabled: boolean; onMerge: (keep: string) => void }) {
  const all = [g.keep, ...g.merge].filter((n) => names.includes(n));
  const [keep, setKeep] = useState(g.keep);
  return (
    <div className="row" style={{ alignItems: "center" }}>
      <span className="topic-row">{all.map((n) => <span key={n} className="topic-chip" style={{ paddingRight: 10 }}>{n}</span>)}</span>
      <span className="small muted" style={{ flex: "1 1 200px" }}>{g.why}</span>
      <label className="inline small">
        Keep
        <select value={keep} onChange={(e) => setKeep(e.target.value)} style={{ width: "auto" }}>
          {all.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <button className="small primary" disabled={disabled} onClick={() => onMerge(keep)}>Merge</button>
    </div>
  );
}
