"use client";
/**
 * Clicking a topic anywhere opens it in a drawer (product owner, November 30,
 * 2026: "so I don't lose my current context"): its assertions and sources, and
 * what to do next. The page behind stays as it was. Where the topic was
 * clicked in a list, the drawer also offers to filter that list by it.
 *
 * Any chip calls useTopicDrawer().open(name, { onFilter }); the provider is
 * mounted once, in the root layout.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Drawer } from "./Drawer";
import { knowledge } from "@/knowledge/client";
import { topicKey } from "@/knowledge/topicLabels";
import { pageType } from "@/build/pageTypes";
import { KIND_LABEL } from "@/discover/labels";

type Opts = { onFilter?: () => void };
type Ctx = { open: (name: string, opts?: Opts) => void };
const TopicDrawerContext = createContext<Ctx | null>(null);

/** Open a topic's drawer; outside the provider, falls back to the topic's page. */
export function useTopicDrawer(): Ctx {
  return (
    useContext(TopicDrawerContext) ?? {
      open: (name) => {
        window.location.href = `/knowledge/topics/${encodeURIComponent(topicKey(name))}`;
      },
    }
  );
}

export function TopicDrawerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ name: string; opts: Opts } | null>(null);
  const open = useCallback((name: string, opts: Opts = {}) => setState({ name, opts }), []);
  return (
    <TopicDrawerContext.Provider value={{ open }}>
      {children}
      {state && <TopicDrawer name={state.name} onFilter={state.opts.onFilter} onClose={() => setState(null)} />}
    </TopicDrawerContext.Provider>
  );
}

type Data = Awaited<ReturnType<ReturnType<typeof knowledge>["topicData"]>>;

function TopicDrawer({ name, onFilter, onClose }: { name: string; onFilter?: () => void; onClose: () => void }) {
  const k = knowledge();
  const [d, setD] = useState<Data | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    k.topicData().then(setD, (e) => setError(e instanceof Error ? e.message : String(e)));
  }, [k]);

  const key = topicKey(name);
  const entry = d?.index.topics.get(key);
  const title = entry?.name ?? name;
  const href = `/knowledge/topics/${encodeURIComponent(key)}`;

  let body: React.ReactNode = <p className="small muted">Loading…</p>;
  if (error) body = <p className="notice" role="alert">{error}</p>;
  else if (d && !entry) body = <p className="small muted">Nothing has this topic now.</p>;
  else if (d && entry) {
    const titles = new Map(d.presentations.map((p) => [p.id, p.title || "Untitled presentation"]));
    const items = d.items.filter((i) => entry.items.has(i.id));
    const byPres = new Map<string, typeof items>();
    for (const i of items) byPres.set(i.presentation_id, [...(byPres.get(i.presentation_id) ?? []), i]);
    const factCount = new Map<string, number>();
    for (const f of d.facts) if (f.status === "active") factCount.set(f.source_id, (factCount.get(f.source_id) ?? 0) + 1);
    const linked = (itemId: string) => d.links.filter((l) => l.item_id === itemId).length;
    const direct = d.sources.filter((s) => entry.sources.has(s.id));
    const carried = d.sources.filter((s) => entry.inheritedSources.has(s.id));
    const sources = direct.length + carried.length;
    body = (
      <>
        <p className="small muted" style={{ margin: 0 }}>
          {items.length} assertion{items.length === 1 ? "" : "s"} · {sources} source{sources === 1 ? "" : "s"}
          {carried.length ? ` (${carried.length} carried up from assertions)` : ""}
        </p>
        <div className="row">
          {onFilter && (
            <button className="small primary" onClick={() => { onFilter(); onClose(); }}>Show only this topic here</button>
          )}
          <Link className="button small" href={`/discover?q=${encodeURIComponent(title)}`}>Find more evidence</Link>
          <Link className="button small ghost" href={href}>Open the topic page</Link>
        </div>

        <h3 className="section-h" style={{ marginBottom: 0 }}>Assertions</h3>
        {items.length === 0 ? (
          <p className="small muted" style={{ margin: 0 }}>No assertion has this topic yet. Give one in a presentation&apos;s Plan, and the topic carries up to the sources of its facts.</p>
        ) : (
          [...byPres].map(([pid, list]) => (
            <div key={pid} className="stack" style={{ gap: 4 }}>
              <p className="small" style={{ margin: 0 }}><strong>{titles.get(pid) ?? "A presentation shared with you"}</strong></p>
              <div className="list-card">
                {list.sort((a, b) => a.position - b.position).map((i) => (
                  <Link key={i.id} href={`/build/p/${pid}/edit?item=${i.id}`} className="list-row">
                    <span className="title" style={{ fontSize: 15 }}>{i.label || <span className="muted">{i.intent || "Not written yet"}</span>}</span>
                    <span className="meta">{pageType(i.page_type).name} · {linked(i.id)} fact{linked(i.id) === 1 ? "" : "s"}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))
        )}

        <h3 className="section-h" style={{ marginBottom: 0 }}>Sources</h3>
        {sources === 0 ? (
          <p className="small muted" style={{ margin: 0 }}>No source has this topic yet.</p>
        ) : (
          <div className="list-card">
            {[...direct.map((s) => ({ s, up: false })), ...carried.map((s) => ({ s, up: true }))].map(({ s, up }) => (
              <Link key={s.id} href={`/discover/sources/${s.id}`} className="list-row source-row">
                <span className="title" style={{ fontSize: 15 }}>{s.title}</span>
                <span className="source-meta">
                  {[KIND_LABEL[s.kind], s.year, `${factCount.get(s.id) ?? 0} facts`].filter(Boolean).join(" · ")}
                  {up && <span className="source-flag navy">Carried up</span>}
                </span>
              </Link>
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <Drawer title={`Topic: ${title}`} onClose={onClose}>
      {body}
    </Drawer>
  );
}
