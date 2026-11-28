"use client";
/**
 * Review one ingested item (F-144, F-145): keep the facts you want, link the
 * source to topics, and, for your own writing, confirm the statements you
 * made: "In your 2018 paper you wrote: '…' (p. 7). Do you still hold this?
 * How would you say it now?" A confirmed statement becomes your assertion in
 * the topics you choose, citing where you wrote it. Nothing is kept until you
 * press Keep.
 */
import { useMemo, useState } from "react";
import type { IngestItem, Topic } from "@/knowledge/types";
import type { NewFact, NewSource, Repo } from "@/knowledge/repo";
import type { IngestReading } from "@/ai/ingest";
import { formatCitation, shortCitation } from "@/ai/evidence";

type Statement = { on: boolean; text: string; topics: Set<string> };

export function ReviewItem({ k, item, topics, suggested, onDone }: { k: Repo; item: IngestItem; topics: Topic[]; suggested: string[]; onDone: (msg: string) => void }) {
  const reading = item.reading as IngestReading | null;
  const where = (page: number) => item.page_labels?.[String(page)] ?? `p. ${page}`;
  const claims = reading?.claims ?? [];
  const [keep, setKeep] = useState<Set<number>>(() => new Set(claims.flatMap((c, i) => (c.verified && c.kind === "finding" ? [i] : []))));
  const [linkTo, setLinkTo] = useState<Set<string>>(() => new Set(suggested));
  const [statements, setStatements] = useState<Statement[]>(() => (reading?.statements ?? []).map(() => ({ on: false, text: "", topics: new Set(suggested) })));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const y = item.year ?? reading?.citation.year;
  const year = y ? `${y} ` : "";
  const kindWord = item.origin === "upload" ? "writing" : "paper";

  const confirmed = statements.filter((s, i) => s.on && s.text.trim() && reading?.statements?.[i]?.verified);
  const missingTopic = confirmed.some((s) => !s.topics.size);
  const sorted = useMemo(() => [...topics].sort((a, b) => a.name.localeCompare(b.name)), [topics]);

  const setStatement = (i: number, patch: Partial<Statement>) => setStatements((l) => l.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  async function keepIt() {
    setBusy(true);
    setError("");
    try {
      const source: NewSource = {
        kind: item.kind === "own" ? "own_writing" : "paper",
        title: item.origin === "upload" && reading?.citation.title ? reading.citation.title : item.title,
        citation: reading && item.origin === "upload" ? formatCitation(reading.citation) : item.citation,
        short: reading && item.origin === "upload" ? shortCitation(reading.citation) : item.short,
        year: item.year ?? reading?.citation.year ?? null,
        ids: item.ids,
        access: item.access,
        design: reading?.design || null,
        sample: reading?.sample || null,
        page_labels: item.page_labels,
        url: item.ids?.doi ? `https://doi.org/${item.ids.doi}` : null,
      };
      const facts: NewFact[] = claims.flatMap((c, i) => (keep.has(i) ? [{ kind: c.kind, text: c.text, quote: c.quote, page: c.page, checked: true }] : []));
      const own = statements.flatMap((s, i) => {
        const st = reading?.statements?.[i];
        return s.on && s.text.trim() && st?.verified ? [{ text: s.text, quote: st.quote, page: st.page, topicIds: [...s.topics] }] : [];
      });
      const r = await k.keepIngested(item, source, facts, { topicIds: [...linkTo], statements: own });
      onDone(`Kept "${item.title}" with ${r.facts.length} fact${r.facts.length === 1 ? "" : "s"}${r.assertions.length ? ` and ${r.assertions.length} assertion${r.assertions.length === 1 ? "" : "s"} of yours` : ""}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  }

  async function skip() {
    setBusy(true);
    await k.updateIngestItem(item.id, { status: "skipped" });
    onDone(`Skipped "${item.title}".`);
  }

  if (!reading) return <p className="small muted">Not read yet.</p>;

  return (
    <div className="stack" style={{ gap: 14 }}>
      <p className="small" style={{ margin: 0 }}>{item.citation}</p>
      {(reading.design || reading.sample) && <p className="small muted" style={{ margin: 0 }}>{[reading.design, reading.sample].filter(Boolean).join(" · ")}{item.access === "abstract" ? " · read from the abstract only" : ""}</p>}

      {item.kind === "own" && (reading.statements?.length ?? 0) > 0 && (
        <section className="stack" style={{ gap: 8 }}>
          <h3 className="section-h" style={{ margin: 0 }}>What you wrote</h3>
          <p className="small muted" style={{ margin: 0 }}>Statements you made in this {kindWord}. Each one you still hold becomes your assertion, in your words, citing where you wrote it.</p>
          {reading.statements!.map((st, i) => {
            const s = statements[i];
            return (
              <div key={i} className="discover-panel stack" style={{ gap: 6, padding: 12 }}>
                <p className="small" style={{ margin: 0 }}>
                  In your {year}{kindWord} you wrote: <span className="quote-line">“{st.quote}”</span> <span className="muted">({where(st.page)})</span>
                </p>
                {!st.verified ? (
                  <p className="small verify bad" style={{ margin: 0 }}>Can&apos;t use: {st.problems.join("; ")}</p>
                ) : (
                  <>
                    <label className="inline small">
                      <input type="checkbox" checked={s.on} onChange={(e) => setStatement(i, { on: e.target.checked, text: e.target.checked && !s.text ? st.quote.replace(/\s*\.\.\.\s*/g, " … ") : s.text })} /> I still hold this
                    </label>
                    {s.on && (
                      <>
                        <label className="small">
                          How would you say it now?
                          <textarea rows={2} value={s.text} onChange={(e) => setStatement(i, { text: e.target.value })} />
                        </label>
                        <TopicChoice topics={sorted} chosen={s.topics} onChange={(t) => setStatement(i, { topics: t })} label="Assert it in" />
                      </>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </section>
      )}

      <section className="stack" style={{ gap: 8 }}>
        <h3 className="section-h" style={{ margin: 0 }}>Facts to keep</h3>
        <ul className="findings">
          {claims.map((c, i) => (
            <li key={i} className={c.verified ? undefined : "unverified"}>
              <label className="inline">
                <input type="checkbox" disabled={!c.verified} checked={keep.has(i)} onChange={(e) => setKeep((s) => { const n = new Set(s); if (e.target.checked) n.add(i); else n.delete(i); return n; })} />
                <span className="point">
                  <span><span className={`finding-kind ${c.kind === "limitation" ? "limit" : ""}`}>{c.kind}</span> {c.text}</span>
                  <span className="quote-line">“{c.quote}” <span className="muted">{where(c.page)}</span></span>
                  <span className={c.verified ? "verify ok" : "verify bad"}>{c.verified ? "Quote found in the text" : `Can't use: ${c.problems.join("; ")}`}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="stack" style={{ gap: 8 }}>
        <h3 className="section-h" style={{ margin: 0 }}>Topics</h3>
        {sorted.length ? <TopicChoice topics={sorted} chosen={linkTo} onChange={setLinkTo} label="Link the source to" /> : <p className="small muted" style={{ margin: 0 }}>No topics yet. Accept proposed topics on the page behind this, or keep the source now and link it later.</p>}
      </section>

      {error && <p className="small error" role="alert">{error}</p>}
      {missingTopic && <p className="small notice" style={{ margin: 0 }}>Choose a topic for each statement you still hold.</p>}
      <div className="row">
        <button className="primary small" disabled={busy || missingTopic || (!keep.size && !confirmed.length)} onClick={keepIt}>
          Keep it{keep.size ? ` with ${keep.size} fact${keep.size === 1 ? "" : "s"}` : ""}{confirmed.length ? ` and ${confirmed.length} assertion${confirmed.length === 1 ? "" : "s"}` : ""}
        </button>
        <button className="small ghost" disabled={busy} onClick={skip}>Skip this one</button>
      </div>
    </div>
  );
}

function TopicChoice({ topics, chosen, onChange, label }: { topics: Topic[]; chosen: Set<string>; onChange: (s: Set<string>) => void; label: string }) {
  return (
    <fieldset className="row small" style={{ border: 0, padding: 0, margin: 0, gap: "4px 12px" }}>
      <legend className="muted" style={{ padding: 0, marginBottom: 4 }}>{label}:</legend>
      {topics.map((t) => (
        <label key={t.id} className="inline">
          <input type="checkbox" checked={chosen.has(t.id)} onChange={(e) => { const n = new Set(chosen); if (e.target.checked) n.add(t.id); else n.delete(t.id); onChange(n); }} /> {t.name}
        </label>
      ))}
    </fieldset>
  );
}
