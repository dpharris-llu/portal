"use client";
/**
 * One topic (0017): everything labelled with it. The assertions that carry it
 * (by presentation), the sources given it directly, and the sources it was
 * carried up to from those assertions. Rename (or merge into another topic)
 * and remove work across everything you can change.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import { KIND_LABEL } from "@/discover/labels";
import { pageType } from "@/build/pageTypes";
import { topicKey } from "@/knowledge/topicLabels";

type Data = Awaited<ReturnType<ReturnType<typeof knowledge>["topicData"]>>;

export default function TopicPage() {
  const k = knowledge();
  const router = useRouter();
  const key = decodeURIComponent(String(useParams<{ key: string }>().key ?? ""));
  const [d, setD] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const load = useCallback(async () => {
    try {
      setD(await k.topicData());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [k]);
  useEffect(() => void load(), [load]);

  const entry = d?.index.topics.get(topicKey(key));
  const view = useMemo(() => {
    if (!d || !entry) return null;
    const facts = new Map<string, number>();
    for (const f of d.facts) if (f.status === "active") facts.set(f.source_id, (facts.get(f.source_id) ?? 0) + 1);
    const byPres = new Map<string, typeof d.items>();
    for (const i of d.items.filter((x) => entry.items.has(x.id))) byPres.set(i.presentation_id, [...(byPres.get(i.presentation_id) ?? []), i]);
    const titles = new Map(d.presentations.map((p) => [p.id, p.title || "Untitled presentation"]));
    const linkedFacts = (itemId: string) => d.links.filter((l) => l.item_id === itemId).length;
    return {
      groups: [...byPres].map(([pid, items]) => ({ pid, title: titles.get(pid) ?? "A presentation shared with you", items: items.sort((a, b) => a.position - b.position) })),
      direct: d.sources.filter((s) => entry.sources.has(s.id)),
      carried: d.sources.filter((s) => entry.inheritedSources.has(s.id)).map((s) => ({ s, from: d.index.bySource.get(s.id)?.inherited.get(entry.name)?.length ?? 0 })),
      facts,
      linkedFacts,
    };
  }, [d, entry]);

  const act = async (label: string, f: () => Promise<unknown>) => {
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

  return (
    <>
      <TopBar>
        <Link href="/knowledge/topics" className="small">← All topics</Link>
      </TopBar>
      <main className="wide stack" style={{ gap: 24 }}>
        {error && <p className="notice" role="alert">{error}</p>}
        {!d ? (
          <p className="small muted">Loading…</p>
        ) : !entry || !view ? (
          <p className="small muted">Nothing has the topic “{key}” now. <Link href="/knowledge/topics">See all topics</Link>.</p>
        ) : (
          <>
            <header className="page-head">
              <div>
                <p className="eyebrow"><Link href="/knowledge">Body of Knowledge</Link> · Topic</p>
                {renaming === null ? (
                  <h1>{entry.name}</h1>
                ) : (
                  <form
                    className="row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const to = renaming.trim();
                      if (!to || to === entry.name) return setRenaming(null);
                      void act("Renaming…", async () => {
                        await k.renameTopic(entry.name, to);
                        setRenaming(null);
                        router.replace(`/knowledge/topics/${encodeURIComponent(topicKey(to))}`);
                        await load();
                      });
                    }}
                  >
                    <input aria-label="New name" value={renaming} onChange={(e) => setRenaming(e.target.value)} autoFocus list="topic-names" style={{ flex: "1 1 240px" }} />
                    <datalist id="topic-names">{d.index.names.filter((n) => topicKey(n) !== entry.key).map((n) => <option key={n} value={n} />)}</datalist>
                    <button className="small primary" type="submit">Rename</button>
                    <button className="small ghost" type="button" onClick={() => setRenaming(null)}>Cancel</button>
                  </form>
                )}
                <p className="lede">
                  {view.groups.reduce((n, g) => n + g.items.length, 0)} assertion{entry.items.size === 1 ? "" : "s"} · {view.direct.length + view.carried.length} source{view.direct.length + view.carried.length === 1 ? "" : "s"}
                  {view.carried.length ? ` (${view.carried.length} carried up from assertions)` : ""}
                </p>
                {renaming !== null && d.index.names.some((n) => topicKey(n) === topicKey(renaming) && topicKey(n) !== entry.key) && (
                  <p className="small">“{renaming.trim()}” is already a topic: renaming merges the two.</p>
                )}
              </div>
              {renaming === null && (
                <div className="row">
                  <button className="small" disabled={Boolean(busy)} onClick={() => setRenaming(entry.name)}>Rename or merge</button>
                  {confirmRemove ? (
                    <span className="discard-ask">
                      <span className="small">Take this topic off everything? Sources and facts stay.</span>
                      <button className="small danger" onClick={() => act("Removing…", async () => { await k.removeTopic(entry.name); router.push("/knowledge/topics"); })}>Remove</button>
                      <button className="small ghost" onClick={() => setConfirmRemove(false)}>Cancel</button>
                    </span>
                  ) : (
                    <button className="small ghost" disabled={Boolean(busy)} onClick={() => setConfirmRemove(true)}>Remove</button>
                  )}
                </div>
              )}
            </header>
            {busy && <p className="small" role="status">{busy}</p>}

            <section className="stack" style={{ gap: 10 }} aria-labelledby="t-assert">
              <h2 id="t-assert" className="section-h">Assertions</h2>
              {view.groups.length === 0 ? (
                <p className="small muted">No assertion has this topic. Give one in a presentation&apos;s Plan, and its topic carries up to the sources of its facts.</p>
              ) : (
                view.groups.map((g) => (
                  <div key={g.pid} className="stack" style={{ gap: 4 }}>
                    <p className="small" style={{ margin: 0 }}><Link href={`/build/p/${g.pid}`}><strong>{g.title}</strong></Link></p>
                    <div className="list-card">
                      {g.items.map((i) => (
                        <Link key={i.id} href={`/build/p/${g.pid}/edit?item=${i.id}`} className="list-row">
                          <span className="title">{i.label || <span className="muted">{i.intent || "Not written yet"}</span>}</span>
                          <span className="meta">{[pageType(i.page_type).name, `${view.linkedFacts(i.id)} fact${view.linkedFacts(i.id) === 1 ? "" : "s"}`].join(" · ")}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </section>

            <section className="stack" style={{ gap: 10 }} aria-labelledby="t-src">
              <h2 id="t-src" className="section-h">Sources</h2>
              {view.direct.length + view.carried.length === 0 ? (
                <p className="small muted">No source has this topic yet.</p>
              ) : (
                <div className="list-card">
                  {view.direct.map((s) => (
                    <Link key={s.id} href={`/discover/sources/${s.id}`} className="list-row">
                      <span className="title">{s.title}</span>
                      <span className="meta">{[KIND_LABEL[s.kind], s.year, `${view.facts.get(s.id) ?? 0} facts`].filter(Boolean).join(" · ")}</span>
                    </Link>
                  ))}
                  {view.carried.map(({ s, from }) => (
                    <Link key={s.id} href={`/discover/sources/${s.id}`} className="list-row">
                      <span className="title">{s.title}</span>
                      <span className="meta">{[KIND_LABEL[s.kind], s.year, `${view.facts.get(s.id) ?? 0} facts`].filter(Boolean).join(" · ")}</span>
                      <span className="pill">Carried up from {from} assertion{from === 1 ? "" : "s"}</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
