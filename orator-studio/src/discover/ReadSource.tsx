"use client";
/**
 * Read a source into the Body of Knowledge (F-130). The author reads first and
 * ticks the sentences to keep, word for word (product owner, November 30,
 * 2026: "don't let Claude search first… they must click to allow Claude to
 * review"). Only when asked, Claude reads it for findings and limitations;
 * every quote is checked against the text, and its findings are offered
 * unticked beside the author's own picks. Hands back the source and its
 * facts; the caller keeps them.
 */
import { useEffect, useState } from "react";
import type { PaperPage } from "@/evidence/text";
import { paperForClaude } from "@/evidence/text";
import { formatCitation, PaperReading, readPaperPrompt, shortCitation, verifyReading, type CheckedReading } from "@/ai/evidence";
import { askClaudeFor, claudeAvailable, ClaudeError, type Transport } from "@/ai/analysis-client";
import type { NewFact, NewSource } from "@/knowledge/repo";
import { cachedReading, cacheReading, textKey } from "./readingCache";
import { Working } from "@/components/Working";

export interface SourceDoc {
  name: string;
  pages: PaperPage[];
  labels?: Record<number, string>;
  /** Known details (from a database record); when absent, Claude's reading of the citation is used. */
  meta?: NewSource;
  /** Told to Claude: "This is only the abstract", and so on. */
  context?: string;
}

const sentences = (t: string) => t.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=[A-Z0-9(“"])/).map((x) => x.trim()).filter((x) => x.length > 25);

export function ReadSource({ doc, onKeep, onCancel, busy, onDefer, onRemove }: { doc: SourceDoc; onKeep: (source: NewSource, facts: NewFact[]) => void; onCancel: () => void; busy?: boolean; /** Close, leaving it in the results marked Deferred. */ onDefer?: () => void; /** Close, and hide it from these results. */ onRemove?: () => void }) {
  const [transport, setTransport] = useState<Transport | null | undefined>(undefined);
  // Claude reads only once the author asks.
  const [mode, setMode] = useState<"claude" | "pick">("pick");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState<CheckedReading | null>(null);
  const [keep, setKeep] = useState<Set<string>>(new Set());
  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [sharedAt, setSharedAt] = useState<string | null>(null);
  // Texts from the public databases are read once for everyone (shared readings).
  const isPublic = doc.meta?.origin === "discovered";
  const [fresh, setFresh] = useState(0);
  const where = (page: number) => doc.labels?.[page] ?? `p. ${page}`;
  // Section pages start with their heading line; it isn't part of any sentence.
  const body = (p: { page: number; text: string }) => {
    const label = doc.labels?.[p.page];
    return label && p.text.startsWith(label + "\n") ? p.text.slice(label.length + 1) : p.text;
  };

  useEffect(() => {
    claudeAvailable().then(setTransport);
  }, []);

  useEffect(() => {
    if (mode !== "claude" || reading) return;
    // Read before? Use that reading: no new request, no new cost.
    const key = textKey(doc.name, doc.pages);
    const hit = fresh ? null : cachedReading(key);
    if (hit) {
      setReading(hit.reading);
      setCachedAt(hit.at);
      return;
    }
    let live = true;
    (async () => {
      setStatus("Claude is reading it…");
      setError("");
      try {
        const { text } = paperForClaude(doc.pages);
        const { value } = await askClaudeFor({
          prompt: readPaperPrompt(doc.name, text, doc.context),
          parse: (raw) => {
            const r = PaperReading.safeParse(raw);
            return r.success ? r.data : null;
          },
          route: "/api/evidence/read",
          payload: { fileName: doc.name, text, ...(isPublic ? { shared: true } : {}), ...(fresh ? { fresh: true, freshReason: "Read again by the author" } : {}) },
          key: "value",
          onResponse: (json) => {
            const sh = json.shared as { reused?: boolean; at?: string } | undefined;
            setSharedAt(sh?.reused && sh.at ? sh.at : null);
          },
        });
        if (!live) return;
        const r = verifyReading(value, doc.pages);
        cacheReading(key, r);
        setCachedAt(null);
        setReading(r);
      } catch (e) {
        if (live) setError(e instanceof ClaudeError ? `${e.message} You can pick sentences yourself instead.` : "Claude couldn't read it. You can pick sentences yourself instead.");
      } finally {
        if (live) setStatus("");
      }
    })();
    return () => {
      live = false;
    };
  }, [mode, reading, doc, fresh]);

  const toggle = (k: string, on: boolean) =>
    setKeep((s) => {
      const n = new Set(s);
      if (on) n.add(k);
      else n.delete(k);
      return n;
    });

  function keepIt() {
    // Your own picked sentences, plus any of Claude's findings you ticked.
    const labels = doc.labels && Object.keys(doc.labels).length ? Object.fromEntries(Object.entries(doc.labels).map(([k, v]) => [String(k), v])) : {};
    const source: NewSource = doc.meta
      ? { ...doc.meta, design: doc.meta.design ?? reading?.design ?? null, sample: doc.meta.sample ?? reading?.sample ?? null, page_labels: labels }
      : reading
        ? { kind: "paper", origin: "yours", title: reading.citation.title, citation: formatCitation(reading.citation), short: shortCitation(reading.citation), year: reading.citation.year || null, design: reading.design, sample: reading.sample, ids: reading.citation.doi ? { doi: reading.citation.doi } : {}, page_labels: labels }
        : { kind: "document", origin: "yours", title: doc.name, citation: doc.name, short: doc.name, page_labels: labels };
    const facts: NewFact[] = [];
    doc.pages.forEach((p) => sentences(body(p)).forEach((t, j) => keep.has(`p${p.page}-${j}`) && facts.push({ kind: "finding", text: t, quote: t, page: p.page, checked: true })));
    reading?.claims.forEach((c, i) => keep.has(`c${i}`) && facts.push({ kind: c.kind, text: c.text, quote: c.quote, page: c.page, checked: true }));
    onKeep(source, facts);
  }

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="row small" style={{ alignItems: "center" }}>
        <span className="muted" style={{ flex: "1 1 240px" }}>{mode === "pick" ? "Read it and tick the sentences worth keeping; each becomes a fact, word for word." : "Claude's reading of it."}</span>
        {transport && mode === "pick" && (
          <button className="small" onClick={() => setMode("claude")} title="Claude reads it for findings and limitations; each quote is checked against the text, and nothing is ticked for you">
            ✦ Ask Claude to review it
          </button>
        )}
        {mode === "claude" && <button className="small" onClick={() => setMode("pick")}>Back to the text</button>}
      </div>
      {status && <Working>{status}</Working>}
      {error && <p className="small error" role="alert">{error}</p>}
      {mode === "claude" && reading && (
        <>
          {sharedAt && !cachedAt && (
            <p className="small muted" style={{ margin: 0 }}>
              This paper was read for OratorStudio on {new Date(sharedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}; the reading is shared, at no cost to anyone. The quotes were checked again just now.{" "}
              <button className="small ghost" onClick={() => { setReading(null); setSharedAt(null); setFresh((n) => n + 1); }}>This reading looks wrong: read it again</button>
            </p>
          )}
          {isPublic && !sharedAt && !cachedAt && <p className="small muted" style={{ margin: 0 }}>A public paper: this reading is shared, so colleagues who open it won&apos;t need it read again. Reading public papers isn&apos;t counted toward your monthly limit.</p>}
          {cachedAt && (
            <p className="small muted" style={{ margin: 0 }}>
              Claude read this on {new Date(cachedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}; shown again at no cost.{" "}
              <button className="small ghost" onClick={() => { setReading(null); setCachedAt(null); setFresh((n) => n + 1); }}>Read it again</button>
            </p>
          )}
          {(reading.design || reading.sample) && <p className="small muted" style={{ margin: 0 }}>{[reading.design, reading.sample].filter(Boolean).join(" · ")}</p>}
          <div className="row small" style={{ alignItems: "center" }}>
            <span className="muted" style={{ flex: 1 }}>Claude&apos;s findings, for you to choose: nothing is ticked for you.{(() => {
                const mine = [...keep].filter((x) => x.startsWith("p")).length;
                return mine ? ` Your ${mine} picked sentence${mine === 1 ? "" : "s"} stay${mine === 1 ? "s" : ""} chosen.` : "";
              })()}</span>
            {reading.claims.some((c) => c.verified) && (
              <button className="small ghost" onClick={() => reading.claims.forEach((c, i) => c.verified && toggle(`c${i}`, true))}>Tick all checked findings</button>
            )}
          </div>
          <ul className="findings">
            {reading.claims.map((c, i) => (
              <li key={i} className={c.verified ? undefined : "unverified"}>
                <label className="inline">
                  <input type="checkbox" disabled={!c.verified} checked={keep.has(`c${i}`)} onChange={(e) => toggle(`c${i}`, e.target.checked)} />
                  <span className="point">
                    <span><span className={`finding-kind ${c.kind === "limitation" ? "limit" : ""}`}>{c.kind}</span> {c.text}</span>
                    <span className="quote-line">“{c.quote}” <span className="muted">{where(c.page)}</span></span>
                    <span className={c.verified ? "verify ok" : "verify bad"}>{c.verified ? "Quote found in the source" : `Can't use: ${c.problems.join("; ")}`}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
      {mode === "pick" && (
        <div className="pick-sentences">
          {doc.pages.map((p) => {
            const ss = sentences(body(p));
            if (!ss.length) return null;
            return (
              <details key={p.page} open={doc.pages.length <= 2}>
                <summary className="small"><strong>{where(p.page)}</strong> · {ss.length} sentences</summary>
                <ul className="findings">
                  {ss.map((t, j) => (
                    <li key={j}>
                      <label className="inline">
                        <input type="checkbox" checked={keep.has(`p${p.page}-${j}`)} onChange={(e) => toggle(`p${p.page}-${j}`, e.target.checked)} />
                        <span>{t}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
          <p className="small muted" style={{ margin: 0 }}>Each sentence you tick becomes a fact, word for word from the source.</p>
        </div>
      )}
      {/* Stays in view at the bottom while the facts scroll (product owner). */}
      <div className="row sticky-actions">
        <button className="primary small" disabled={!keep.size || busy} onClick={keepIt}>{keep.size ? `Keep the source with ${keep.size} fact${keep.size === 1 ? "" : "s"}` : "Keep the source with facts"}</button>
        {onRemove && <button className="small" disabled={busy} onClick={onRemove} title="Hide it from these results">Remove from list</button>}
        {onDefer && <button className="small" disabled={busy} onClick={onDefer} title="Leave it in the results, marked Deferred, to decide later">Defer</button>}
        <button className="small ghost" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
