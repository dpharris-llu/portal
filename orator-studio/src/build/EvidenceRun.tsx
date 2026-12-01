"use client";
/**
 * Find evidence for the whole outline at once (a tester's suggestion,
 * December 1, 2026: "run Find evidence once across the whole outline with a
 * summary, instead of one click per item"). Every assertion still without
 * supporting evidence is searched, one after another, the way Find evidence
 * searches; items resting on Our data or already supported are left alone.
 * Nothing is kept automatically: the summary shows what each search found,
 * and Review opens that item's results to read and keep from, as before.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Repo } from "@/knowledge/repo";
import type { OutlineItem, Presentation } from "@/knowledge/types";
import { evidenceFor } from "./fromEvidence";
import { queryFor } from "./EvidencePanel";
import { claudeAvailable } from "@/ai/analysis-client";
import { planSearch, runPlan, type SearchPlanDraft, type SearchRecord } from "@/discover/runSearch";
import { sourceName } from "@/find/catalog";
import { getRepo } from "@/lib/repo";
import { pagesDeckId } from "./pages";
import { pageContext } from "./pageContext";
import type { PageContext } from "@/ai/search";
import { Working } from "@/components/Working";

type Row = { itemId: string; label: string; topic: string; counts?: SearchRecord["counts"]; top?: string[]; error?: string };
type Saved = { at: string; rows: Row[] };

const key = (pid: string) => `orator-evidence-run-${pid}`;
const read = (pid: string): Saved | null => {
  try {
    return JSON.parse(localStorage.getItem(key(pid)) ?? "null");
  } catch {
    return null;
  }
};

/** The assertion items still without supporting evidence: what the run searches for. */
export function needingEvidence(items: OutlineItem[], ev: Parameters<typeof evidenceFor>[1]): OutlineItem[] {
  return items.filter((i) => i.page_type === "assertion" && !evidenceFor(i.id, ev).some((e) => e.link.role === "supports"));
}

export function EvidenceRun({ k, p, onDone }: { k: Repo; p: Presentation; onDone?: () => void }) {
  const [todo, setTodo] = useState<Array<{ item: OutlineItem; topic: string; page?: PageContext }> | null>(null);
  // Each item's search plan, shown together to check before anything runs (a tester's suggestion, December 2026).
  const [plans, setPlans] = useState<Record<string, SearchPlanDraft> | null>(null);
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [saved, setSaved] = useState<Saved | null>(null);
  const [error, setError] = useState("");
  const stop = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    const [o, ev, stored] = await Promise.all([k.outlineOf(p.id), k.outlineEvidence(p.id), getRepo().load(pagesDeckId(p.id)).catch(() => null)]);
    const title = (id: string | null) => o.sections.find((s) => s.id === id)?.title ?? "";
    // Each item's page, when it has one: its words and notes plan the search, not only its headline.
    const pageOf = (itemId: string) => {
      const slide = stored ? Object.values(stored.deck.slides).find((sl) => sl.itemId === itemId) : undefined;
      return slide ? pageContext(slide) : undefined;
    };
    const list = needingEvidence(o.items, ev).map((item) => ({ item, topic: queryFor(item, title(item.section_id)), page: pageOf(item.id) })).filter((x) => x.topic.trim().length >= 3);
    setTodo(list);
    setChosen(new Set(list.map((x) => x.item.id)));
  }, [k, p.id]);
  useEffect(() => {
    setSaved(read(p.id));
  }, [p.id]);
  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  /** First, every chosen item's plan (with Claude): shown together to check, change or leave out before searching. */
  async function plan() {
    if (!todo) return;
    const list = todo.filter((x) => chosen.has(x.item.id));
    if (!list.length) return;
    setError("");
    const ctrl = new AbortController();
    stop.current = ctrl;
    const claude = Boolean(await claudeAvailable());
    if (!claude) {
      stop.current = null;
      return void run(Object.fromEntries(await Promise.all(list.map(async (x) => [x.item.id, await planSearch(x.topic, { claude: false })] as const))));
    }
    const out: Record<string, SearchPlanDraft> = {};
    try {
      for (const [i, { item, topic, page }] of list.entries()) {
        if (ctrl.signal.aborted) break;
        setBusy(`Planning ${i + 1} of ${list.length}: ${item.label || topic}…`);
        out[item.id] = await planSearch(topic, { claude, page, signal: ctrl.signal });
      }
      if (!ctrl.signal.aborted) setPlans(out);
    } catch (e) {
      if (!ctrl.signal.aborted) setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
      stop.current = null;
    }
  }

  async function run(confirmed: Record<string, SearchPlanDraft>) {
    if (!todo) return;
    const list = todo.filter((x) => confirmed[x.item.id]);
    if (!list.length) return;
    setError("");
    setPlans(null);
    const ctrl = new AbortController();
    stop.current = ctrl;
    const rows: Row[] = [];
    try {
      for (const [i, { item, topic }] of list.entries()) {
        if (ctrl.signal.aborted) break;
        setBusy(`Searching ${i + 1} of ${list.length}: ${item.label || topic}…`);
        try {
          const r = await runPlan(topic, confirmed[item.id], { signal: ctrl.signal });
          const top = r.sections.flatMap((s) => s.results).slice(0, 2).map((c) => [c.title, [c.venue, c.year].filter(Boolean).join(", ")].filter(Boolean).join(" · "));
          rows.push({ itemId: item.id, label: item.label || topic, topic, counts: r.counts, top });
        } catch (e) {
          if (ctrl.signal.aborted) break;
          rows.push({ itemId: item.id, label: item.label || topic, topic, error: e instanceof Error ? e.message : String(e) });
        }
        const next = { at: new Date().toISOString(), rows: [...rows] };
        setSaved(next);
        try {
          localStorage.setItem(key(p.id), JSON.stringify(next));
        } catch {
          // The searches themselves are kept with your searches; only this summary is lost.
        }
      }
    } finally {
      setBusy("");
      stop.current = null;
      setOpen(false);
      onDone?.();
    }
  }

  const total = (r: Row) => (r.counts ?? []).reduce((n, c) => n + c.n, 0);
  const shown = saved?.rows ?? [];
  return (
    <section className="stack evidence-run" style={{ gap: 10 }} aria-labelledby="run-h">
      <div className="row" style={{ alignItems: "baseline" }}>
        <h2 id="run-h" className="section-h" style={{ flex: 1, margin: 0 }}>Evidence for the whole outline</h2>
        {!busy && <button className="small primary" onClick={() => setOpen(!open)} aria-expanded={open}>✦ Find evidence for every item</button>}
        {busy && <button className="small" onClick={() => stop.current?.abort()}>Stop</button>}
      </div>
      {busy && <Working>{busy}</Working>}
      {error && <p className="small error" role="alert">{error}</p>}
      {plans && !busy && (
        <div className="add-box stack plan-card" style={{ gap: 8 }}>
          <p className="small" style={{ margin: 0 }}>
            <strong>The search plans.</strong> Claude read each item&apos;s page (its words and speaker notes, where it has a page) and proposes these. Change a search, untick one to leave it out, then search them all.
          </p>
          <ul className="run-list stack" style={{ gap: 10 }}>
            {todo?.filter((x) => plans[x.item.id]).map(({ item, topic }) => {
              const pl = plans[item.id];
              const setPl = (patch: Partial<SearchPlanDraft>) => setPlans((all) => (all ? { ...all, [item.id]: { ...all[item.id], ...patch } } : all));
              const on = chosen.has(item.id);
              return (
                <li key={item.id} className="stack" style={{ gap: 4 }}>
                  <label className="inline small">
                    <input type="checkbox" checked={on} onChange={(e) => setChosen((c) => { const n = new Set(c); if (e.target.checked) n.add(item.id); else n.delete(item.id); return n; })} />
                    <strong>{item.label || topic}</strong>
                  </label>
                  {on && (
                    <>
                      {pl.note && <span className="small muted">{pl.note}</span>}
                      <span className="small">
                        In {pl.sources.map(sourceName).join(", ") || "no database"}{pl.since ? `, since ${pl.since}` : ""}
                        {pl.cited.length ? `; ${pl.cited.length} work${pl.cited.length === 1 ? "" : "s"} the page cites looked up first` : ""}
                      </span>
                      {pl.sources.includes("pubmed") && <input aria-label={`PubMed search for ${item.label || topic}`} className="small" value={pl.query} onChange={(e) => setPl({ query: e.target.value })} spellCheck={false} />}
                      {pl.sources.some((x) => x !== "pubmed") && <input aria-label={`Words for the other databases, for ${item.label || topic}`} className="small" value={pl.words} onChange={(e) => setPl({ words: e.target.value })} />}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="row">
            <button className="small primary" disabled={!todo?.some((x) => plans[x.item.id] && chosen.has(x.item.id))} onClick={() => void run(Object.fromEntries(Object.entries(plans).filter(([id]) => chosen.has(id))))}>Search {todo?.filter((x) => plans[x.item.id] && chosen.has(x.item.id)).length} item{todo?.filter((x) => plans[x.item.id] && chosen.has(x.item.id)).length === 1 ? "" : "s"}</button>
            <button className="small ghost" onClick={() => setPlans(null)}>Cancel</button>
          </div>
        </div>
      )}
      {open && !busy && !plans && (
        <div className="add-box stack" style={{ gap: 8 }}>
          {todo === null ? (
            <Working>Looking at the outline…</Working>
          ) : todo.length === 0 ? (
            <p className="small" style={{ margin: 0 }}>Every assertion already has supporting evidence. Nothing to search for.</p>
          ) : (
            <>
              <p className="small" style={{ margin: 0 }}>
                These {todo.length} assertion{todo.length === 1 ? "" : "s"} have no supporting evidence yet. Each is searched the way Find evidence searches
                {" "}(Claude reads each item&apos;s page and proposes a search, which you check before anything runs; then the databases are searched), one after another: about {Math.max(1, Math.round((todo.length * 12) / 60))} minute{todo.length * 12 >= 90 ? "s" : ""}. Nothing is kept until you review it. Pages resting on your own figures don&apos;t need this: use <strong>Our data</strong> on them instead.
              </p>
              <ul className="run-list">
                {todo.map(({ item, topic }) => (
                  <li key={item.id}>
                    <label className="inline small">
                      <input type="checkbox" checked={chosen.has(item.id)} onChange={(e) => setChosen((c) => { const n = new Set(c); if (e.target.checked) n.add(item.id); else n.delete(item.id); return n; })} />
                      <span>{item.label || topic}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className="row">
                <button className="small primary" disabled={!chosen.size} onClick={() => void plan()}>Plan the searches for {chosen.size} item{chosen.size === 1 ? "" : "s"}</button>
                <button className="small ghost" onClick={() => setOpen(false)}>Cancel</button>
              </div>
            </>
          )}
        </div>
      )}
      {shown.length > 0 && (
        <div className="stack" style={{ gap: 6 }}>
          <p className="small muted" style={{ margin: 0 }}>
            Last run {new Date(saved!.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}: {shown.filter((r) => total(r) > 0).length} of {shown.length} found something. Review opens an item&apos;s results to read and keep from.
          </p>
          <div className="list-card">
            {shown.map((r) => (
              <div key={r.itemId} className="list-row" style={{ alignItems: "flex-start" }}>
                <span className="stack" style={{ gap: 2, flex: "1 1 320px", minWidth: 0 }}>
                  <strong className="small">{r.label}</strong>
                  {r.error ? (
                    <span className="small error">The search didn&apos;t finish: {r.error}</span>
                  ) : total(r) === 0 ? (
                    <span className="small warn-text">Nothing found. Try your own words in Find evidence, or, if it rests on your own figures, Our data.</span>
                  ) : (
                    <>
                      <span className="small muted">{(r.counts ?? []).filter((c) => c.n).map((c) => `${c.n} ${c.title.toLowerCase()}`).join(" · ")}</span>
                      {(r.top ?? []).map((t, i) => <span key={i} className="small">{t}</span>)}
                    </>
                  )}
                </span>
                <Link href={`/build/p/${p.id}/edit?item=${r.itemId}&find=1`} className="button small">{total(r) ? "Review" : "Find evidence"}</Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
