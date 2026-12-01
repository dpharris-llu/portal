"use client";
/**
 * Find evidence (Discover, F-020, F-121, F-122): from a topic or question,
 * Claude chooses which catalog sources fit and writes the searches; the
 * landscape comes back in parts (strongest evidence, newest studies, research
 * in all fields, ongoing trials, government reports). Each result is a
 * candidate until kept; keeping reads it into the Body of Knowledge.
 */
import { useEffect, useState } from "react";
import type { Candidate, LandscapeSection } from "@/find/types";
import { DiscoverPlan, discoverPlanPrompt, type PageContext } from "@/ai/search";
import type { Cited } from "@/find/citeMatch";
import { askClaudeFor, claudeAvailable, type Transport } from "@/ai/analysis-client";
import { CATALOG, cleanSelection, inOrder, LIVE, sourceName } from "@/find/catalog";
import { knowledge } from "@/knowledge/client";
import type { Source, Fact } from "@/knowledge/types";
import { candidateDoc, post } from "./candidates";
import { topicTerms } from "@/find/newsfeeds";

/** Where the research behind a news story is looked for: never news again. */
const RESEARCH = ["pubmed", "openalex", "clinicaltrials", "bookshelf"];
const NEWS_WORDS = new Set(["report", "reported", "say", "said", "find", "found", "finding", "link", "linked", "show", "shown", "suggest", "study", "research", "researcher", "scientist", "expert", "less", "more", "rise", "rising", "fall", "falling", "lower", "higher", "help", "may", "could", "might", "today", "week", "year", "data", "survey", "highlight", "warn", "announce", "release", "unveil", "launch", "reveal", "says"]);
import { ReadSource, type SourceDoc } from "./ReadSource";
import { Drawer } from "@/components/Drawer";
import { Working } from "@/components/Working";
import { OriginalStudyPlan, originalStudyPrompt } from "@/ai/originalStudy";

export type { SearchRecord } from "./runSearch";
import { runPlan, type SearchRecord } from "./runSearch";
const isSearch = (r: unknown): r is SearchRecord => Boolean(r && typeof r === "object" && (r as SearchRecord).kind === "search" && Array.isArray((r as SearchRecord).sections));
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const SHOW = 4;
const SCOPE_KEY = "orator-discover-scope";
const readScope = (): string[] | undefined => {
  try {
    return JSON.parse(localStorage.getItem(SCOPE_KEY) ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
};

/** Has this result been kept already? Matched by DOI, PubMed id, trial number or address. */
export function keptKey(s: Pick<Source, "ids" | "url">): string[] {
  return [s.ids?.doi && `doi:${s.ids.doi.toLowerCase()}`, s.ids?.pmid && `pmid:${s.ids.pmid}`, s.ids?.nct && `nct:${s.ids.nct}`, s.url && `url:${s.url}`].filter(Boolean) as string[];
}
const candidateKeys = (c: Candidate) => [c.doi && `doi:${c.doi.toLowerCase()}`, c.pmid && `pmid:${c.pmid}`, c.provider === "clinicaltrials" && `nct:${c.id}`, `url:${c.url}`].filter(Boolean) as string[];

/** Results removed from a search's list, remembered on this device per search topic. */
const hiddenKey = (topic: string) => `orator.find.hidden.${topic.trim().toLowerCase()}`;
function readHidden(topic: string): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(hiddenKey(topic)) ?? "[]"));
  } catch {
    return new Set();
  }
}
function writeHidden(topic: string, ids: Set<string>) {
  try {
    localStorage.setItem(hiddenKey(topic), JSON.stringify([...ids]));
  } catch {}
}

function ResultCard({ c, kept, busy, onKeep, onOriginal, deferred }: { c: Candidate; kept: boolean; busy: boolean; onKeep: () => void; onOriginal?: () => void; deferred?: boolean }) {
  return (
    <li className={`candidate${deferred ? " deferred" : ""}`}>
      <strong className="cand-title">{c.title}</strong>
      <span className="small muted">{[c.authors.slice(0, 3).join(", ") + (c.authors.length > 3 ? " et al." : ""), c.venue, c.year].filter(Boolean).join(" · ")}</span>
      <span className="row small">
        {c.kind !== "news" && <span className={c.access === "full text" ? "pill ok" : c.access === "registry record" ? "pill navy" : "pill"}>{c.access === "full text" ? "Free full text" : c.access === "abstract" ? "Abstract only" : c.access === "link only" ? "Link only" : "Registry record"}</span>}
        {c.badges.map((b) => <span key={b} className={b === "News, not peer-reviewed" ? "pill warn" : "pill"}>{b}</span>)}
        {deferred && <span className="pill navy">Deferred</span>}
      </span>
      {c.abstract && (
        <details>
          <summary className="small">{c.provider === "clinicaltrials" || c.kind === "news" ? "Summary" : "Abstract"}</summary>
          <p className="small" style={{ margin: "6px 0 0", whiteSpace: "pre-line" }}>{c.abstract}</p>
        </details>
      )}
      <span className="row">
        <a className="small" href={c.url} target="_blank" rel="noopener noreferrer">{c.kind === "news" ? "Read the story" : "View the record"}</a>
        <span className="spacer" />
        {c.kind === "news" && onOriginal && <button className="small ghost" disabled={busy} onClick={onOriginal} title="Search the research databases for the study or report this story is about">Find the original study</button>}
        {kept ? <span className="pill ok">In your Body of Knowledge</span> : c.kind === "news" ? <button className="small" disabled={busy} onClick={onKeep} title="Kept as a dated news source: context, not proof">Keep as news</button> : c.access === "link only" ? <span className="small muted">No abstract to read: open it, and upload the PDF to keep it</span> : <button className="small primary" disabled={busy} onClick={onKeep} title="Read it and choose the facts worth keeping">Review</button>}
      </span>
    </li>
  );
}

/** `onKept` gets the kept source and its facts. */
/** A search plan: what is searched, where, from when, and the cited works to look up (each can be left out). */
type Proposal = { query: string; broader: string; words: string; note: string; sources: string[]; cited: Array<Cited & { use: boolean }>; since?: number };

const YEAR = new Date().getFullYear();

/** Claude's plan, to check and change before it runs. */
function PlanCard({ plan, reasons, onChange, onRun, onCancel }: { plan: Proposal; reasons: Record<string, { use: boolean; why: string }>; onChange: (p: Proposal) => void; onRun: () => void; onCancel: () => void }) {
  const set = (patch: Partial<Proposal>) => onChange({ ...plan, ...patch });
  const pubmed = plan.sources.includes("pubmed");
  const others = plan.sources.filter((id) => id !== "pubmed").map(sourceName);
  const sinceChoices = [YEAR - 3, YEAR - 5, YEAR - 10];
  return (
    <section className="add-box stack plan-card" style={{ gap: 10 }} aria-labelledby="plan-h">
      <div className="stack" style={{ gap: 2 }}>
        <strong id="plan-h">The search plan</strong>
        <span className="small muted">Claude&apos;s proposal{plan.note ? `: ${plan.note.replace(/[.\s]*$/, ".")}` : "."} Check it, change anything, then search.</span>
      </div>
      <fieldset className="stack" style={{ gap: 4 }}>
        <legend className="small"><strong>Where</strong></legend>
        {/* The chosen ones first, in the order they'll be read; the rest after. */}
        {[...plan.sources.map((id) => LIVE.find((l) => l.id === id)!).filter(Boolean), ...LIVE.filter((l) => !plan.sources.includes(l.id))].map((src) => {
          const r = reasons[src.id];
          const on = plan.sources.includes(src.id);
          return (
            <label key={src.id} className="inline small" style={{ alignItems: "flex-start" }}>
              <input type="checkbox" checked={on} onChange={() => set({ sources: on ? plan.sources.filter((x) => x !== src.id) : [...plan.sources, src.id] })} />
              <span><strong>{src.name}</strong>{r ? <span className="muted"> · {r.why}</span> : null}</span>
            </label>
          );
        })}
      </fieldset>
      {pubmed && (
        <label className="small">
          <strong>PubMed search</strong>
          <textarea rows={3} value={plan.query} onChange={(e) => set({ query: e.target.value })} spellCheck={false} />
        </label>
      )}
      {others.length > 0 && (
        <label className="small">
          <strong>Words for {others.join(", ")}</strong>
          <input value={plan.words} onChange={(e) => set({ words: e.target.value })} />
        </label>
      )}
      <label className="small">
        <strong>Published</strong>{" "}
        <select value={plan.since ?? ""} onChange={(e) => set({ since: e.target.value ? Number(e.target.value) : undefined })} style={{ width: "auto" }}>
          <option value="">The usual windows (reviews any year; studies from the last 5 years; other fields the last 10)</option>
          {[...new Set([...(plan.since && !sinceChoices.includes(plan.since) ? [plan.since] : []), ...sinceChoices])].sort((a, b) => b - a).map((y) => <option key={y} value={y}>Since {y}</option>)}
        </select>
      </label>
      {plan.cited.length > 0 && (
        <fieldset className="stack" style={{ gap: 4 }}>
          <legend className="small"><strong>Works this page already cites</strong> <span className="muted">(looked up first, by DOI or title)</span></legend>
          {plan.cited.map((c, i) => (
            <label key={i} className="inline small" style={{ alignItems: "flex-start" }}>
              <input type="checkbox" checked={c.use} onChange={() => set({ cited: plan.cited.map((x, j) => (j === i ? { ...x, use: !x.use } : x)) })} />
              <span>{[c.authors, c.year].filter(Boolean).join(", ")}{c.title ? `${c.authors || c.year ? ": " : ""}${c.title}` : ""}{c.doi ? ` · ${c.doi}` : ""}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="row">
        <button className="primary" disabled={!plan.sources.length && !plan.cited.some((c) => c.use)} onClick={onRun}>Search</button>
        <button className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </section>
  );
}

export function FindEvidence({ start = "", page, kept, onKept, onSearched }: {
  start?: string;
  /** The page the evidence is for: its headline, words and notes plan the search, and references it names are looked up first. */
  page?: PageContext;
  kept: Set<string>;
  onKept: (s: Source, facts: Fact[]) => void;
  onSearched?: (topic: string) => void;
}) {
  const k = knowledge();
  const [want, setWant] = useState(start);
  const [transport, setTransport] = useState<Transport | null | undefined>(undefined);
  const [scope, setScope] = useState<string[]>(cleanSelection(undefined));
  const [userChose, setUserChose] = useState(false);
  const [reasons, setReasons] = useState<Record<string, { use: boolean; why: string }>>({});
  const [query, setQuery] = useState("");
  const [broader, setBroader] = useState("");
  const [words, setWords] = useState("");
  const [note, setNote] = useState("");
  const [since, setSince] = useState<number | undefined>(undefined);
  // Claude's plan, shown to check and change before it runs.
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [sections, setSections] = useState<LandscapeSection[] | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [showSources, setShowSources] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState<{ c: Candidate; doc: SourceDoc; story?: Candidate } | null>(null);
  const [recent, setRecent] = useState<SearchRecord[]>([]);
  // Saved searches have been read: only then can a topic be told apart as new or already searched.
  const [recentLoaded, setRecentLoaded] = useState(false);
  // From a review: Defer leaves a result in the list, marked; Remove from list hides it from this search (product owner).
  const [deferred, setDeferred] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  useEffect(() => setHidden(readHidden(want)), [want]); // eslint-disable-line react-hooks/exhaustive-deps
  const [shownFrom, setShownFrom] = useState<string | null>(null);

  // Saved searches, newest first: reopen one without running it again.
  useEffect(() => {
    k.db
      .select("search_runs")
      .then((rows) => {
        // Newest first, one entry per topic: running the same search again replaces it in the list.
        const runs = rows
          .sort((a, b) => b.created_at.localeCompare(a.created_at))
          .map((r) => r.record)
          .filter(isSearch)
          .filter((r, i, all) => all.findIndex((x) => x.topic.trim().toLowerCase() === r.topic.trim().toLowerCase()) === i);
        setRecent(runs);
        runs.forEach((r) => onSearched?.(r.topic));
      })
      .catch(() => undefined)
      .finally(() => setRecentLoaded(true));
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps

  function openRun(r: SearchRecord) {
    setWant(r.topic);
    setQuery(r.query);
    setBroader(r.broader ?? "");
    setWords(r.words);
    setNote(r.note ?? "");
    setSections(r.sections);
    setShownFrom(r.at);
    setError("");
  }

  useEffect(() => {
    claudeAvailable().then(setTransport);
    const saved = readScope();
    if (saved) {
      setScope(cleanSelection(saved));
      setUserChose(true);
    }
  }, []);
  // Arriving with a topic (from Explore or a topic's page): reopen its saved results if there are any.
  useEffect(() => {
    // Wait for the saved searches, so a topic searched already (by the evidence run) reopens instead of running again.
    if (!start || !recentLoaded) return;
    const saved = recent.find((r) => r.topic.toLowerCase() === start.toLowerCase());
    if (saved) openRun(saved);
    else {
      setWant(start);
      setSections(null);
      setQuery("");
      setNote("");
      setShownFrom(null);
      setAutoRun(true);
    }
  }, [start, recent.length, recentLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // A new topic arriving from Explore runs straight away (once the box holds it).
  const [autoRun, setAutoRun] = useState(false);
  useEffect(() => {
    if (autoRun && want === start && transport !== undefined) {
      setAutoRun(false);
      discover();
    }
  }, [autoRun, want, start, transport]); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * "Find the original study": the research behind a news story, searched in
   * research sources only, in a panel over the results, so the search and
   * its news stay as they were. A study kept from there notes the story.
   */
  const [original, setOriginal] = useState<{ story: Candidate; sections: LandscapeSection[] | null; error?: string; clues?: string; searched?: string } | null>(null);
  async function findOriginal(story: Candidate) {
    setOriginal({ story, sections: null });
    // Without Claude: the headline's own words, less those that describe the news rather than the study ("report", "links").
    const titleWords = topicTerms(story.title).filter((w) => !NEWS_WORDS.has(w)).join(" ") || story.title;
    let plan = { query: titleWords, words: titleWords, clues: "" };
    // With Claude: it reads the story for the study's clues (journal, authors, institution, finding, year) and searches for that study.
    if (transport) {
      try {
        const req = { title: story.title.slice(0, 400), summary: (story.abstract ?? "").slice(0, 3000), outlet: story.venue ?? "", published: story.published ?? "" };
        const { value } = await askClaudeFor({
          prompt: originalStudyPrompt(req),
          parse: (raw) => {
            const r = OriginalStudyPlan.safeParse(raw);
            return r.success ? r.data : null;
          },
          route: "/api/sources/original",
          payload: req,
          key: "value",
        });
        plan = value;
      } catch {
        // Fall back to the headline's words.
      }
    }
    setOriginal((o) => (o && o.story.id === story.id ? { ...o, clues: plan.clues, searched: plan.query } : o));
    const research = RESEARCH.filter((id) => LIVE.some((l) => l.id === id));
    try {
      const { sections } = await post<{ sections: LandscapeSection[] }>("/api/sources/landscape", { query: plan.query, words: plan.words.slice(0, 300), plain: plan.words, sources: research });
      setOriginal((o) => (o && o.story.id === story.id ? { ...o, story, sections } : o));
    } catch (e) {
      setOriginal((o) => (o && o.story.id === story.id ? { story, sections: [], error: e instanceof Error ? e.message : String(e) } : o));
    }
  }

  function toggleSource(id: string) {
    const next = cleanSelection(scope.includes(id) ? scope.filter((x) => x !== id) : [...scope, id]);
    setScope(next);
    setUserChose(true);
    try {
      localStorage.setItem(SCOPE_KEY, JSON.stringify(next));
    } catch {}
  }

  /**
   * Find evidence: with Claude, first the plan (the search, where, from when,
   * and the works the page already cites), shown to check and change before
   * anything runs (a tester's suggestion, December 2026: "show the search plan
   * before running it"). An edited search, or none from Claude, runs at once.
   */
  async function discover(edited?: string) {
    const topic = want.trim();
    if (topic.length < 2) return;
    setError("");
    setProposal(null);
    if (!edited && transport) {
      setSections(null);
      setBusy("Claude is reading the page and planning the search…");
      try {
        const req = { topic, purpose: "", thesis: "", ...(page && (page.text || page.notes) ? { page } : {}) };
        const { value } = await askClaudeFor({
          prompt: discoverPlanPrompt(req),
          parse: (raw) => {
            const r = DiscoverPlan.safeParse(raw);
            return r.success ? r.data : null;
          },
          route: "/api/sources/discover-plan",
          payload: req,
          key: "value",
        });
        setReasons(Object.fromEntries(value.sources.filter((x) => LIVE.some((l) => l.id === x.id)).map((x) => [x.id, { use: x.use, why: x.why }])));
        setProposal({
          query: value.query || topic,
          broader: value.broader ?? "",
          words: value.words || topic,
          note: value.note,
          sources: userChose ? scope : inOrder(value.sources.filter((x) => x.use).map((x) => x.id)),
          cited: (value.cited ?? []).filter((c) => c.title || c.doi).map((c) => ({ ...c, use: true })),
          since: value.since,
        });
        return;
      } catch {
        // Without a plan, the words as typed are searched.
      } finally {
        setBusy("");
      }
    }
    await run({ query: edited ?? topic, broader: edited ? broader : "", words: edited ? words || topic : topic, note: edited ? note : "", sources: scope, cited: [], since: edited ? since : undefined }, Boolean(edited));
  }

  /** Run a search plan: the cited works looked up, and the databases searched, together. */
  async function run(plan: Proposal, edited = false) {
    const topic = want.trim();
    setProposal(null);
    setError("");
    setSections(null);
    const cites = plan.cited.filter((c) => c.use);
    // No database ticked: only the cited works are looked up.
    const s = plan.sources;
    setQuery(plan.query);
    setBroader(plan.broader);
    setWords(plan.words);
    setNote(plan.note);
    setSince(plan.since);
    if (s.length) setScope(s);
    try {
      setBusy(cites.length ? `Looking up the ${cites.length === 1 ? "work" : `${cites.length} works`} this page already cites, and searching ${s.map(sourceName).join(", ")}…` : `Searching ${s.map(sourceName).join(", ")}…`);
      const record = await runPlan(topic, { ...plan, sources: s, by: edited ? "author" : transport ? "claude" : "author" });
      setSections(record.sections);
      setShownFrom(null);
      setRecent((r) => [record, ...r.filter((x) => x.topic.toLowerCase() !== topic.toLowerCase())]);
      onSearched?.(topic);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  /** A news story, kept as a dated news source: its headline, outlet and date, as context (never proof). */
  async function keepNews(c: Candidate) {
    setBusy("Keeping…");
    setError("");
    try {
      const day = c.published ? new Date(`${c.published}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "";
      const { source, facts } = await k.keepSource(
        { kind: "web", title: c.title, short: [c.venue, c.year].filter(Boolean).join(", "), citation: `${c.venue}. “${c.title}” ${day ? `${day}. ` : ""}${c.url}`, url: c.url, year: c.year ?? null, origin: "discovered", access: "record", annotation: "News, not peer-reviewed: context and a lead. Cite the original study for the point." },
        [{ kind: "statement", text: `${c.venue} reported${day ? ` on ${day}` : ""}: “${c.title}”`, quote: c.title, checked: true }],
      );
      onKept(source, facts);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  async function choose(c: Candidate, story?: Candidate) {
    setError("");
    setBusy(c.access === "full text" ? "Getting the full text from PubMed Central…" : "");
    try {
      const { doc, note } = await candidateDoc(c);
      if (note) setError(note);
      setReading({ c, doc, ...(story ? { story } : {}) });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  const total = sections?.reduce((n, s) => n + s.results.length, 0) ?? 0;
  return (
    <section className="stack" style={{ gap: 12 }} aria-label="Find evidence">
      {original && (
        <Drawer title="The study behind this story" onClose={() => setOriginal(null)}>
          <div className="notice stack" style={{ gap: 4 }}>
            <span className="small muted">Looking for the research this story reports:</span>
            <strong>{original.story.title}</strong>
            <span className="small">{[original.story.venue, original.story.badges.find((b) => /\d{4}$/.test(b))].filter(Boolean).join(" · ")} · <a href={original.story.url} target="_blank" rel="noopener noreferrer">Read the story</a></span>
            <span className="small muted">Searched in research sources only: {RESEARCH.filter((id) => LIVE.some((l) => l.id === id)).map(sourceName).join(", ")}. Read the story to check names, journals or dates it mentions; the best match may not be first.</span>
          </div>
          {original.clues && <p className="small" style={{ margin: 0 }}><strong>Claude is looking for:</strong> {original.clues}</p>}
          {original.searched && <p className="small muted" style={{ margin: 0 }}>Search: {original.searched}</p>}
          {original.sections === null ? (
            <Working>{original.searched ? "Searching the research databases…" : transport ? "Claude is reading the story for clues to the study…" : "Searching…"}</Working>
          ) : (
            <>
              {original.error && <p className="small error" role="alert">{original.error}</p>}
              {original.sections.filter((sec) => sec.results.length || sec.error).map((sec) => (
                <div key={sec.key} className="stack" style={{ gap: 6 }}>
                  <strong className="small">{sec.title} ({sec.results.length})</strong>
                  {sec.error && <p className="small warn-text" style={{ margin: 0 }}>{sec.error}</p>}
                  <ul className="candidates">
                    {sec.results.slice(0, 6).map((c) => <ResultCard key={c.id} c={c} kept={candidateKeys(c).some((x) => kept.has(x))} busy={Boolean(busy)} onKeep={() => void choose(c, original.story)} />)}
                  </ul>
                </div>
              ))}
              {original.sections.every((sec) => !sec.results.length && !sec.error) && !original.error && <p className="small muted">Nothing found from the headline alone. Read the story for the study&apos;s authors or journal, and search for those.</p>}
            </>
          )}
        </Drawer>
      )}
      {reading && (
        <Drawer title={`Read and keep: ${reading.doc.meta?.short ?? reading.c.title}`} onClose={() => setReading(null)}>
          <p className="small" style={{ margin: 0 }}>
            {reading.c.title} <span className="pill">{reading.doc.meta?.access}</span>
          </p>
          <ReadSource
            doc={reading.doc}
            busy={Boolean(busy)}
            onCancel={() => setReading(null)}
            onDefer={() => {
              setDeferred((d) => new Set(d).add(reading.c.id));
              setReading(null);
            }}
            onRemove={() => {
              const next = new Set(hidden).add(reading.c.id);
              setHidden(next);
              writeHidden(want, next);
              setReading(null);
            }}
            onKeep={async (source, facts) => {
              setBusy("Keeping…");
              try {
                // Kept as the study behind a news story: say which, so the trail isn't lost.
                const st = reading.story;
                const from = st ? `Found as the study behind “${st.title}” (${[st.venue, st.published && new Date(`${st.published}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })].filter(Boolean).join(", ")}).` : "";
                const { source: kept, facts: keptFacts } = await k.keepSource(from ? { ...source, annotation: [source.annotation, from].filter(Boolean).join(" ") } : source, facts);
                onKept(kept, keptFacts);
                setReading(null);
              } catch (e) {
                setError(e instanceof Error ? e.message : String(e));
              } finally {
                setBusy("");
              }
            }}
          />
          {error && <p className="small error" role="alert">{error}</p>}
        </Drawer>
      )}
      <form
        className="row"
        style={{ alignItems: "flex-end" }}
        onSubmit={(e) => {
          e.preventDefault();
          discover();
        }}
      >
        <label style={{ flex: "1 1 320px" }}>
          A topic or question
          <input value={want} onChange={(e) => setWant(e.target.value)} placeholder="Sabbath rest and burnout in clinicians" />
        </label>
        <button className="primary" disabled={Boolean(busy) || want.trim().length < 2}>Find evidence</button>
      </form>
      {busy && !reading && <Working style={{ margin: 0 }}>{busy}</Working>}
      {recent.length > 0 && (
        <div className="stack" style={{ gap: 4 }}>
          <span className="small muted">Recent searches (reopen without running again):</span>
          <div className="recent-list">
            {recent.slice(0, 8).map((r) => (
              <button key={r.at} className="small" onClick={() => openRun(r)} title={`Searched ${day(r.at)}`}>{r.topic}</button>
            ))}
          </div>
        </div>
      )}
      {shownFrom && sections && (
        <p className="small notice" style={{ margin: 0 }}>
          Results saved on {day(shownFrom)}. <button className="small ghost" disabled={Boolean(busy)} onClick={() => discover(query || undefined)}>Search again for anything newer</button>
        </p>
      )}
      <div className="source-scope">
        <button className="small ghost" aria-expanded={showSources} onClick={() => setShowSources((v) => !v)}>
          Where to search: {scope.map(sourceName).join(", ")} {showSources ? "▴" : "▾"}
        </button>
        {showSources && (
          <ul className="source-list">
            {CATALOG.map((src) => {
              const live = src.status === "live" && src.discover !== false;
              const r = reasons[src.id];
              return (
                <li key={src.id} className={live ? "" : "muted"}>
                  <label className="row" style={{ alignItems: "flex-start", flexWrap: "nowrap", gap: 10 }}>
                    <input type="checkbox" disabled={!live || Boolean(busy)} checked={live && scope.includes(src.id)} onChange={() => toggleSource(src.id)} style={{ marginTop: 3 }} />
                    <span className="stack" style={{ gap: 2 }}>
                      <span>
                        <strong>{src.name}</strong> <span className="small muted">· {src.owner}</span> {!live && <span className="pill">{src.status === "live" ? "Add your own" : "Coming"}</span>}
                      </span>
                      <span className="small muted">{src.covers}.</span>
                      {r && live && <span className="small">Claude: {r.use ? "use" : "skip"}, {r.why}</span>}
                    </span>
                  </label>
                </li>
              );
            })}
            <li className="small muted">{userChose ? "Your choice is remembered on this device." : "Until you choose, Claude proposes the sources for each search."}</li>
          </ul>
        )}
      </div>
      {proposal && !busy && <PlanCard plan={proposal} reasons={reasons} onChange={setProposal} onRun={() => void run(proposal)} onCancel={() => setProposal(null)} />}
      {(query || note) && !proposal && (
        <label className="small">
          Search used for PubMed (edit and run again if you like){words && scope.some((id) => id === "openalex" || id === "clinicaltrials") ? `; other databases searched for: ${words}` : ""}
          <span className="row" style={{ flexWrap: "nowrap" }}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} />
            <button className="small" disabled={Boolean(busy) || query.trim().length < 2} onClick={() => discover(query)}>Run</button>
          </span>
          {note && <span className="muted" style={{ fontWeight: 400 }}>{note}</span>}
        </label>
      )}
      {error && <p className="small error" role="alert">{error}</p>}
      {sections && total === 0 && <p className="small muted">Nothing found. Try broader words.</p>}
      {sections?.map((sec) => {
        const all = open.has(sec.key);
        const results = sec.results.filter((c) => !hidden.has(c.id));
        const list = all ? results : results.slice(0, SHOW);
        return (
          <div key={sec.key} className="landscape-section">
            <h3 className="sub-h" style={{ margin: 0 }}>{sec.title} <span className="small muted">({results.length})</span></h3>
            <p className="small muted" style={{ margin: 0 }}>{sec.note}</p>
            {sec.broadened && <p className="small notice" style={{ margin: 0 }}>Nothing matched your exact topic, so these are on the broader topic: <em>{sec.broadened}</em>.</p>}
            {sec.error && <p className="small warn-text" style={{ margin: 0 }}>{sec.error}</p>}
            {!sec.error && results.length === 0 && <p className="small muted" style={{ margin: 0 }}>None found.</p>}
            <ul className="candidates">
              {list.map((c) => <ResultCard key={c.id} c={c} deferred={deferred.has(c.id)} kept={candidateKeys(c).some((x) => kept.has(x))} busy={Boolean(busy)} onKeep={() => (c.kind === "news" ? void keepNews(c) : choose(c))} onOriginal={() => void findOriginal(c)} />)}
            </ul>
            {results.length > SHOW && (
              <button className="small ghost" onClick={() => setOpen((o) => { const n = new Set(o); if (all) n.delete(sec.key); else n.add(sec.key); return n; })}>
                {all ? "Show fewer" : `Show all ${results.length}`}
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}
