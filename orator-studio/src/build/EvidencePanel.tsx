"use client";
/**
 * Evidence in the page editor ("Presentation first. From each section, search
 * for evidence. Then build the slides based on the evidence."):
 *  - ItemEvidence: an item's linked facts (role, unlink), Find evidence in a
 *    drawer (kept facts link to the item), or link facts already kept.
 *  - SectionEvidence: Find evidence for a whole section; what is kept is
 *    linked to the assertion items the author picks.
 *  - SaveToLibrary: file the section as a topic, its assertions with their
 *    facts, in the Topic Library.
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Drawer } from "@/components/Drawer";
import { FindEvidence } from "@/discover/FindEvidence";
import type { Fact, LinkRole, OutlineItem, OutlineItemFact, OutlineSection, Source, Topic } from "@/knowledge/types";
import type { Repo } from "@/knowledge/repo";
import { similarTopics } from "@/knowledge/logic";
import { evidenceLine, numberIn, type Evidence } from "./fromEvidence";

const ROLES: LinkRole[] = ["supports", "qualifies", "contradicts"];

/** What to search for: the author's assertion, or the item's intent without "Your assertion on". */
export function queryFor(item: Pick<OutlineItem, "label" | "intent">, sectionTitle: string): string {
  const base = item.label.trim() || item.intent.replace(/^Your assertion(\s+on|:)?\s*/i, "").replace(/[?.]+$/, "").trim();
  return base.split(/\s+/).length < 3 && sectionTitle ? `${base} ${sectionTitle}`.trim() : base || sectionTitle;
}

const whereOf = (fact: Fact, source?: Source) => [source?.short || source?.title, fact.page !== null && fact.page !== undefined ? source?.page_labels?.[String(fact.page)] ?? `p. ${fact.page}` : ""].filter(Boolean).join(", ");

export function ItemEvidence({ k, item, sectionTitle, items, onChanged, onDraft, canDraft, numberPick, onClaude }: {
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
  const [finding, setFinding] = useState(false);
  const [picking, setPicking] = useState(false);
  const [message, setMessage] = useState("");
  const [thinking, setThinking] = useState(false);
  const query = queryFor(item, sectionTitle);

  async function linked(facts: Fact[], from: string) {
    await k.linkItemFacts(item, facts.map((f) => f.id));
    setMessage(`Linked ${facts.length} fact${facts.length === 1 ? "" : "s"} from ${from}.`);
    onChanged();
  }

  return (
    <section className="pe-evidence stack" style={{ gap: 8 }} aria-label="Evidence">
      <div className="row" style={{ alignItems: "baseline" }}>
        <strong style={{ flex: 1 }}>Evidence <span className={`small ${items.length ? "muted" : "warn-text"}`}>· {evidenceLine(items)}</span></strong>
        <button className="small primary" onClick={() => setFinding(true)}>Find evidence</button>
        <button className="small" onClick={() => setPicking(true)}>Link from your Body of Knowledge</button>
      </div>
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
              {thinking ? "Claude is drafting…" : "Ask Claude to choose the form and draft it"}
            </button>
          )}
          <button className="small" onClick={() => onDraft()}>Draft in this form</button>
          <span className="small muted">Only what the facts say, every number checked; Undo brings the page back.</span>
        </div>
      )}
      {finding && (
        <Drawer title={`Find evidence: ${query}`} onClose={() => setFinding(false)}>
          <p className="small muted" style={{ marginTop: 0 }}>What you keep goes into your Body of Knowledge and is linked to this item.</p>
          <FindEvidence start={query} kept={new Set()} linkToTopics={false} onKept={(s, facts) => void linked(facts, s.short || s.title)} />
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

/** Facts from the Body of Knowledge, searchable, to link. */
function FactChooser({ k, hint, already, onLink }: { k: Repo; hint: string; already: Set<string>; onLink: (facts: Fact[]) => void }) {
  const [all, setAll] = useState<{ facts: Fact[]; sources: Map<string, Source> } | null>(null);
  const [q, setQ] = useState("");
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  useEffect(() => {
    (async () => {
      const sources = await k.listSources("active");
      const facts = (await k.factsOf(sources.map((s) => s.id))).filter((f) => f.status === "active");
      setAll({ facts, sources: new Map(sources.map((s) => [s.id, s])) });
    })().catch(() => setAll({ facts: [], sources: new Map() }));
  }, [k]);
  const words = (q || hint).toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const shown = useMemo(() => {
    if (!all) return [];
    const score = (f: Fact) => words.reduce((n, w) => n + (`${f.text} ${all.sources.get(f.source_id)?.title ?? ""}`.toLowerCase().includes(w) ? 1 : 0), 0);
    return all.facts.filter((f) => !already.has(f.id)).map((f) => ({ f, s: score(f) })).filter((x) => q ? x.s > 0 : true).sort((a, b) => b.s - a.s).slice(0, 60).map((x) => x.f);
  }, [all, q, words.join(" "), already]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!all) return <p className="small muted">Loading your Body of Knowledge…</p>;
  if (!all.facts.length) return <p className="small muted">Nothing kept yet. Use Find evidence to search the databases.</p>;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <input aria-label="Search your facts" placeholder={`Search your facts (closest to “${hint}” first)`} value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="pe-facts">
        {shown.map((f) => (
          <li key={f.id}>
            <input type="checkbox" checked={chosen.has(f.id)} onChange={(e) => setChosen((s) => { const n = new Set(s); if (e.target.checked) n.add(f.id); else n.delete(f.id); return n; })} aria-label="Link this fact" />
            <span className="stack" style={{ gap: 2, flex: 1 }}>
              <span>{f.text}</span>
              <span className="small muted">{whereOf(f, all.sources.get(f.source_id))}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="row"><button className="primary small" disabled={!chosen.size} onClick={() => onLink(all.facts.filter((f) => chosen.has(f.id)))}>Link {chosen.size || ""} fact{chosen.size === 1 ? "" : "s"}</button></div>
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
          <FindEvidence start={section.title} kept={new Set()} linkToTopics={false} onKept={(s, facts) => setKept({ facts, from: s.short || s.title })} />
        </Drawer>
      )}
    </>
  );
}

/** Save the section to the Topic Library: a topic, with the section's written assertions and their facts. */
export function SaveToLibrary({ k, section, items, links, onSaved }: { k: Repo; section: OutlineSection; items: OutlineItem[]; links: OutlineItemFact[]; onSaved: () => void }) {
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ topic: Topic; created: number; updated: number; unwritten: number } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    k.listTopics().then(setTopics).catch(() => setTopics([]));
  }, [k, section.topic_id]);
  const savedAs = topics?.find((t) => t.id === section.topic_id);
  const same = !section.topic_id && topics ? similarTopics(section.title, [], topics)[0]?.topic : undefined;

  async function save(topicId?: string) {
    setBusy(true);
    setError("");
    try {
      setResult(await k.saveSectionToLibrary(section, items, links, topicId ? { topicId } : {}));
      setAsking(false);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row" style={{ alignItems: "center" }}>
        {savedAs ? (
          <span className="small" style={{ flex: 1 }}>Saved as the topic <Link href={`/curate/topics/${savedAs.id}`}>{savedAs.name}</Link>.</span>
        ) : (
          <span className="small muted" style={{ flex: 1 }}>Keep this section for other talks: its assertions and their evidence become a topic in your Topic Library.</span>
        )}
        <button className="small" disabled={busy || !section.title.trim()} onClick={() => (same && !savedAs ? setAsking(true) : void save())}>{savedAs ? "Save again to update" : "Save to Topic Library"}</button>
      </div>
      {asking && same && (
        <p className="small notice row" style={{ margin: 0, alignItems: "center" }}>
          <span style={{ flex: 1 }}>You have a topic “{same.name}”. Add to it, or make a new one?</span>
          <button className="small primary" onClick={() => void save(same.id)}>Add to “{same.name}”</button>
          <button className="small" onClick={() => void save()}>New topic</button>
        </p>
      )}
      {result && (
        <p className="small muted" style={{ margin: 0 }}>
          {result.created ? `${result.created} assertion${result.created === 1 ? "" : "s"} added` : "No new assertions"}{result.updated ? `, ${result.updated} updated` : ""} in <Link href={`/curate/topics/${result.topic.id}`}>{result.topic.name}</Link>.
          {result.unwritten ? ` ${result.unwritten} assertion${result.unwritten === 1 ? " isn't" : "s aren't"} written yet and ${result.unwritten === 1 ? "was" : "were"} left out.` : ""}
        </p>
      )}
      {error && <p className="small error" style={{ margin: 0 }}>{error}</p>}
    </div>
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
        <button className="small primary" disabled={busy || !usable.length} onClick={draft}>{busy ? "Claude is writing…" : "Draft with Claude"}</button>
      </div>
      {!usable.length && <p className="small muted" style={{ margin: 0 }}>Link evidence to the assertions in this section first: the question and its answer come from those facts.</p>}
      {error && <p className="small error" style={{ margin: 0 }}>{error}</p>}
      <p className="small muted" style={{ margin: 0 }}>Claude writes the question, the choices, the answer and why, citing the facts; numbers are checked against them. You edit and approve it below.</p>
    </section>
  );
}
