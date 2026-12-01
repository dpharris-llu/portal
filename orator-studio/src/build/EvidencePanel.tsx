"use client";
/**
 * Evidence in the page editor ("Presentation first. From each section, search
 * for evidence. Then build the slides based on the evidence."):
 *  - ItemEvidence: an item's linked facts (role, unlink), Find evidence in a
 *    drawer (kept facts link to the item), or link facts already kept.
 *  - SectionEvidence: Find evidence for a whole section; what is kept is
 *    linked to the assertion items the author picks.
 */
import { OurDataForm } from "@/discover/OurData";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Drawer } from "@/components/Drawer";
import { FindEvidence } from "@/discover/FindEvidence";
import type { PageContext } from "@/ai/search";
import type { Fact, LinkRole, OutlineItem, OutlineSection, Source } from "@/knowledge/types";
import type { Repo } from "@/knowledge/repo";
import { evidenceLine, numberIn, type Evidence } from "./fromEvidence";
import { Spinner, Working } from "@/components/Working";

const ROLES: LinkRole[] = ["supports", "qualifies", "contradicts"];

/** What to search for: the author's assertion, or the item's intent without "Your assertion on". */
export function queryFor(item: Pick<OutlineItem, "label" | "intent">, sectionTitle: string): string {
  const base = item.label.trim() || item.intent.replace(/^Your assertion(\s+on|:)?\s*/i, "").replace(/[?.]+$/, "").trim();
  return base.split(/\s+/).length < 3 && sectionTitle ? `${base} ${sectionTitle}`.trim() : base || sectionTitle;
}

const whereOf = (fact: Fact, source?: Source) => [source?.short || source?.title, fact.page !== null && fact.page !== undefined ? source?.page_labels?.[String(fact.page)] ?? `p. ${fact.page}` : ""].filter(Boolean).join(", ");

export function ItemEvidence({ k, item, sectionTitle, items, onChanged, onDraft, canDraft, numberPick, onClaude, heading = "Evidence", hint, startFinding, pageFigures = [], page }: {
  /** The item's page, when it has one: Find evidence plans from its words and notes and looks up what it cites. */
  page?: PageContext;
  /** The figures already on this item's page, to start Our data from. */
  pageFigures?: string[];
  heading?: string;
  /** Open Find evidence at once (arriving from the Plan's Find evidence link). */
  startFinding?: boolean;
  hint?: string;
  k: Repo;
  item: OutlineItem;
  sectionTitle: string;
  items: Evidence[];
  onChanged: () => void;
  /** Draft the page from the evidence; `pick` chooses which fact's number a big number uses. */
  onDraft?: (pick?: string) => void;
  /** Ask Claude to suggest the form and draft the page from the evidence. */
  onClaude?: () => Promise<void>;
  canDraft?: boolean;
  numberPick?: boolean;
}) {
  const [finding, setFinding] = useState(Boolean(startFinding));
  const [picking, setPicking] = useState(false);
  const [ours, setOurs] = useState(false);
  const [message, setMessage] = useState("");
  const [thinking, setThinking] = useState(false);
  const query = queryFor(item, sectionTitle);

  async function linked(facts: Fact[], from: string) {
    try {
      await k.linkItemFacts(item, facts.map((f) => f.id));
      setMessage(`Linked ${facts.length} fact${facts.length === 1 ? "" : "s"} from ${from}.`);
    } catch (e) {
      // Never fail silently: say what the database said.
      setMessage(`Couldn't link ${facts.length === 1 ? "the fact" : "the facts"}: ${e instanceof Error ? e.message : String(e)}`);
    }
    onChanged();
  }

  return (
    <section className="pe-evidence stack" style={{ gap: 8 }} aria-label="Evidence">
      <div className="row" style={{ alignItems: "baseline" }}>
        <strong style={{ flex: 1 }}>{heading} <span className={`small ${items.length ? "muted" : "warn-text"}`}>· {items.length || heading === "Evidence" ? evidenceLine(items) : "none linked"}</span></strong>
        <button className="small primary" onClick={() => setFinding(true)}>Find evidence</button>
        <button className="small" onClick={() => setPicking(true)}>Link from your Body of Knowledge</button>
        <button className="small" onClick={() => setOurs(true)} title="Figures from your institution's own systems (Banner, Canvas, Epic, finance, a survey): no literature search will find them">Our data</button>
      </div>
      {hint && <p className="small muted" style={{ margin: 0 }}>{hint}</p>}
      {message && <p className="small muted" style={{ margin: 0 }}>{message}</p>}
      {items.length > 0 && (
        <ul className="pe-facts">
          {items.map((e) => (
            <li key={e.fact.id}>
              <select aria-label="Role" value={e.link.role} onChange={async (ev) => { await k.setItemFactRole(item.id, e.fact.id, ev.target.value as LinkRole); onChanged(); }}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <span className="stack" style={{ gap: 2, flex: 1 }}>
                <span>{e.fact.text}</span>
                {e.fact.quote && e.fact.quote !== e.fact.text && <span className="quote-line small">“{e.fact.quote}”</span>}
                <span className="small muted">{e.source ? <Link href={`/discover/sources/${e.source.id}`}>{whereOf(e.fact, e.source)}</Link> : "Source not found"}{e.fact.checked ? " · checked" : ""}</span>
              </span>
              <span className="row" style={{ gap: 4 }}>
                {numberPick && onDraft && e.link.role === "supports" && numberIn(e.fact.text) && <button className="small ghost" title="Use this fact's number as the big number" onClick={() => onDraft(e.fact.id)}>Use {numberIn(e.fact.text)}</button>}
                <button className="small ghost" aria-label="Unlink" onClick={async () => { await k.unlinkItemFact(item.id, e.fact.id); onChanged(); }}>Unlink</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {canDraft && onDraft && items.length > 0 && (
        <div className="row" style={{ alignItems: "center" }}>
          {onClaude && (
            <button className="small primary" disabled={thinking} onClick={async () => { setThinking(true); try { await onClaude(); } finally { setThinking(false); } }}>
              {thinking ? <><Spinner claude /> Claude is drafting…</> : "Ask Claude to choose the form and draft it"}
            </button>
          )}
          <button className="small" onClick={() => onDraft()}>Draft in this form</button>
          <span className="small muted">Only what the facts say, every number checked; Undo brings the page back.</span>
        </div>
      )}
      {ours && (
        <Drawer title="Our data" onClose={() => setOurs(false)}>
          <OurDataForm
            k={k}
            hint="Figures from your institution's own systems are this item's evidence: keep them with where they came from, and they're linked to this item."
            start={pageFigures}
            onKept={(s, facts) => { void linked(facts, s.short || s.title); setOurs(false); }}
            onCancel={() => setOurs(false)}
          />
        </Drawer>
      )}
      {finding && (
        <Drawer title={`Find evidence: ${query}`} onClose={() => setFinding(false)}>
          <p className="small muted" style={{ marginTop: 0 }}>What you keep goes into your Body of Knowledge and is linked to this item.</p>
          {page && (page.text || page.notes) && <p className="small muted" style={{ marginTop: 0 }}>The search is planned from this page&apos;s words and speaker notes, not only its headline; works the page already cites are looked up first.</p>}
          <FindEvidence start={query} page={page} kept={new Set()} onKept={(s, facts) => void linked(facts, s.short || s.title)} />
        </Drawer>
      )}
      {picking && (
        <Drawer title="Link facts you've kept" onClose={() => setPicking(false)}>
          <FactChooser k={k} hint={query} already={new Set(items.map((e) => e.fact.id))} onLink={async (facts) => { await linked(facts, "your Body of Knowledge"); setPicking(false); }} />
        </Drawer>
      )}
    </section>
  );
}

/**
 * Facts from the Body of Knowledge to link, grouped by source (product owner,
 * November 30, 2026: "not organized by source… group by article"). Sources
 * most related to the assertion come first (words of the assertion in the
 * source's title, its facts or its topics), then the most recently kept.
 * Related sources start open; the rest are folded. Searching narrows to
 * matching facts.
 */
function FactChooser({ k, hint, already, onLink }: { k: Repo; hint: string; already: Set<string>; onLink: (facts: Fact[]) => void }) {
  const [all, setAll] = useState<{ facts: Fact[]; sources: Source[] } | null>(null);
  const [q, setQ] = useState("");
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    (async () => {
      const sources = await k.listSources("active");
      const facts = (await k.factsOf(sources.map((s) => s.id))).filter((f) => f.status === "active");
      setAll({ facts, sources });
    })().catch((e) => {
      setAll({ facts: [], sources: [] });
      setLoadError(e instanceof Error ? e.message : String(e));
    });
  }, [k]);
  const searching = q.trim().length > 0;
  const words = (searching ? q : hint).toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const groups = useMemo(() => {
    if (!all) return [];
    const hits = (text: string) => words.reduce((n, w) => n + (text.toLowerCase().includes(w) ? 1 : 0), 0);
    return all.sources
      .map((s) => {
        const facts = all.facts.filter((f) => f.source_id === s.id && !already.has(f.id));
        const head = hits(`${s.title} ${(s.topics ?? []).join(" ")}`);
        const scored = facts.map((f) => ({ f, n: hits(`${f.text} ${(f.topics ?? []).join(" ")}`) }));
        const shownFacts = searching ? scored.filter((x) => x.n > 0 || head > 0) : scored;
        return { s, facts: shownFacts.sort((a, b) => b.n - a.n).map((x) => x.f), score: head * 2 + scored.reduce((n, x) => n + x.n, 0), when: s.updated_at || s.created_at };
      })
      .filter((g) => g.facts.length)
      .sort((a, b) => b.score - a.score || b.when.localeCompare(a.when));
  }, [all, q, words.join(" "), already]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!all) return <Working>Loading your Body of Knowledge…</Working>;
  if (loadError) return <p className="small error" role="alert">Couldn&apos;t load your Body of Knowledge: {loadError}</p>;
  if (!all.facts.length) return <p className="small muted">Nothing kept yet. Use Find evidence to search the databases.</p>;
  const toggle = (ids: string[], on: boolean) =>
    setChosen((c) => {
      const n = new Set(c);
      for (const id of ids) if (on) n.add(id); else n.delete(id);
      return n;
    });
  return (
    <div className="stack" style={{ gap: 10 }}>
      <input aria-label="Search your facts" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your sources and facts" />
      <p className="small muted" style={{ margin: 0 }}>
        {searching ? `Sources and facts matching “${q.trim()}”.` : `Sources most related to “${hint}” first, then the most recently kept.`} {groups.length} source{groups.length === 1 ? "" : "s"}.
      </p>
      {groups.length === 0 && <p className="small muted">{searching ? "Nothing matches." : "Every fact you've kept is already linked here."}</p>}
      {groups.map((g, i) => {
        const ids = g.facts.map((f) => f.id);
        const picked = ids.filter((id) => chosen.has(id)).length;
        return (
          <details key={g.s.id} className="fact-group" open={searching || (g.score > 0 && i < 4)}>
            <summary>
              <span className="fact-group-title">{g.s.title}</span>
              <span className="small muted">
                {[g.s.year, `${g.facts.length} fact${g.facts.length === 1 ? "" : "s"}`, picked ? `${picked} chosen` : ""].filter(Boolean).join(" · ")}
              </span>
              {g.score > 0 && !searching && <span className="pill navy">Related</span>}
            </summary>
            <div className="stack" style={{ gap: 6, padding: "6px 0 2px" }}>
              <button type="button" className="small ghost" style={{ alignSelf: "flex-start" }} onClick={() => toggle(ids, picked < ids.length)}>
                {picked < ids.length ? "Choose all from this source" : "Clear this source"}
              </button>
              <ul className="pe-facts">
                {g.facts.map((f) => (
                  <li key={f.id}>
                    <input type="checkbox" checked={chosen.has(f.id)} onChange={(e) => toggle([f.id], e.target.checked)} aria-label="Link this fact" />
                    <span className="stack" style={{ gap: 2, flex: 1 }}>
                      <span>{f.text}</span>
                      {f.page !== null && f.page !== undefined && <span className="small muted">{g.s.page_labels?.[String(f.page)] ?? `p. ${f.page}`}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        );
      })}
      <div className="row sticky-actions">
        <button className="primary small" disabled={!chosen.size} onClick={() => onLink(all.facts.filter((f) => chosen.has(f.id)))}>Link {chosen.size || ""} fact{chosen.size === 1 ? "" : "s"}</button>
      </div>
    </div>
  );
}

/** Find evidence for a whole section; what's kept is linked to the assertion items chosen. */
export function SectionEvidence({ k, section, items, onChanged }: { k: Repo; section: OutlineSection; items: OutlineItem[]; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [kept, setKept] = useState<{ facts: Fact[]; from: string } | null>(null);
  const [to, setTo] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const targets = items.filter((i) => i.section_id === section.id && i.page_type === "assertion");
  return (
    <>
      <button className="small primary" onClick={() => setOpen(true)} disabled={!section.title.trim()}>Find evidence for this section</button>
      {message && <span className="small muted">{message}</span>}
      {open && (
        <Drawer title={`Find evidence: ${section.title}`} onClose={() => { setOpen(false); setKept(null); }}>
          {kept && (
            <div className="notice stack" style={{ gap: 6 }}>
              <strong className="small">Kept {kept.facts.length} fact{kept.facts.length === 1 ? "" : "s"} from {kept.from}. Link {kept.facts.length === 1 ? "it" : "them"} to:</strong>
              {targets.length === 0 && <span className="small">This section has no assertion items yet; the facts are in your Body of Knowledge to link later.</span>}
              {targets.map((i) => (
                <label key={i.id} className="inline small">
                  <input type="checkbox" checked={to.has(i.id)} onChange={(e) => setTo((s) => { const n = new Set(s); if (e.target.checked) n.add(i.id); else n.delete(i.id); return n; })} /> {i.label || <em>{i.intent}</em>}
                </label>
              ))}
              <div className="row">
                <button className="small primary" disabled={!to.size} onClick={async () => {
                  for (const i of targets.filter((t) => to.has(t.id))) await k.linkItemFacts(i, kept.facts.map((f) => f.id));
                  setMessage(`Linked to ${to.size} item${to.size === 1 ? "" : "s"}.`);
                  setKept(null);
                  setTo(new Set());
                  onChanged();
                }}>Link</button>
                <button className="small ghost" onClick={() => setKept(null)}>Not now</button>
              </div>
            </div>
          )}
          <FindEvidence start={section.title} kept={new Set()} onKept={(s, facts) => setKept({ facts, from: s.short || s.title })} />
        </Drawer>
      )}
    </>
  );
}


/**
 * Draft a knowledge check with Claude (F-155), from the facts linked to the
 * assertions in its section (or anywhere in the outline, if the section has
 * none). The draft is checked, then edited and approved by the author.
 */
export function CheckDrafter({ facts, assertions, request, onDraft }: {
  facts: Evidence[];
  assertions: string[];
  request: { title: string; audience: string; section: string };
  onDraft: (d: { question: string; options: string[]; correct: number; explanation: string; cites: string[] }, problems: string[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const usable = facts.filter((e) => e.link.role === "supports").slice(0, 40);
  async function draft() {
    setBusy(true);
    setError("");
    try {
      const { askClaudeFor, ClaudeError } = await import("@/ai/analysis-client");
      const { CheckDraft, checkPrompt, checkProblems } = await import("@/ai/knowledgeCheck");
      const req = { ...request, assertions, facts: usable.map((e) => ({ text: e.fact.text, source: e.source?.short || e.source?.title || "" })) };
      try {
        const { value } = await askClaudeFor({
          prompt: checkPrompt(req),
          parse: (raw) => {
            const r = CheckDraft.safeParse(raw);
            return r.success ? r.data : null;
          },
          route: "/api/build/knowledge-check",
          payload: req,
          key: "value",
        });
        const cites = value.facts.filter((i) => i >= 0 && i < req.facts.length).map((i) => `${req.facts[i].text} (${req.facts[i].source})`);
        onDraft({ question: value.question.trim(), options: value.options.map((o) => o.trim()).slice(0, 5), correct: value.correct, explanation: value.explanation.trim(), cites }, checkProblems(value, req.facts));
      } catch (e) {
        throw new Error(e instanceof ClaudeError ? e.message : "Claude couldn't draft a knowledge check. Try again.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="pe-evidence stack" style={{ gap: 6 }} aria-label="Draft a knowledge check">
      <div className="row" style={{ alignItems: "center" }}>
        <strong style={{ flex: 1 }}>Knowledge check <span className="small muted">· from {usable.length} supporting fact{usable.length === 1 ? "" : "s"} in this section</span></strong>
        <button className="small primary" disabled={busy || !usable.length} onClick={draft}>{busy ? <><Spinner claude /> Claude is writing…</> : "Draft with Claude"}</button>
      </div>
      {!usable.length && <p className="small muted" style={{ margin: 0 }}>Link evidence to the assertions in this section first: the question and its answer come from those facts.</p>}
      {error && <p className="small error" style={{ margin: 0 }}>{error}</p>}
      <p className="small muted" style={{ margin: 0 }}>Claude writes the question, the choices, the answer and why, citing the facts; numbers are checked against them. You edit and approve it below.</p>
    </section>
  );
}
