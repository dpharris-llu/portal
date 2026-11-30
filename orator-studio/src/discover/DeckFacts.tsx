"use client";
/**
 * Review the facts taken from a slide deck (see deckFacts.ts) and keep the
 * ones wanted, as a source in the Body of Knowledge. Grouped by slide; each
 * fact says where it came from (chart, figure, speaker notes).
 */
import { useMemo, useState } from "react";
import type { NewFact, NewSource } from "@/knowledge/repo";
import type { DeckFact } from "./deckFacts";

const FROM: Record<DeckFact["from"], string> = { chart: "Chart data", figure: "Figure", notes: "Speaker notes" };

export function DeckFacts({ source, facts, onKeep, onClaude, onCancel, busy }: { source: NewSource; facts: DeckFact[]; onKeep: (s: NewSource, f: NewFact[]) => void; onClaude?: () => void; onCancel: () => void; busy?: boolean }) {
  const [meta, setMeta] = useState({ title: source.title, citation: source.citation ?? "" });
  const [keep, setKeep] = useState<Set<number>>(() => new Set(facts.map((_, i) => i)));
  const slides = useMemo(() => [...new Set(facts.map((f) => f.page))].sort((a, b) => a - b), [facts]);
  const toggle = (i: number) => setKeep((s) => {
    const n = new Set(s);
    if (n.has(i)) n.delete(i);
    else n.add(i);
    return n;
  });
  const only = (from: DeckFact["from"] | "all") => setKeep(new Set(facts.flatMap((f, i) => (from === "all" || f.from === from ? [i] : []))));

  return (
    <section className="stack" style={{ gap: 12 }}>
      <p className="small" style={{ margin: 0 }}>
        Taken straight from the file, word for word: each chart&apos;s data, each headline figure with its label, and each sentence of the speaker notes. Nothing was read or reworded by Claude. Each fact keeps its slide.
      </p>
      <label className="small">
        Title
        <input value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} />
      </label>
      <label className="small">
        Citation
        <input value={meta.citation} onChange={(e) => setMeta({ ...meta, citation: e.target.value })} />
      </label>
      <div className="row small" style={{ gap: 6, alignItems: "center" }}>
        <span className="muted">Keep:</span>
        <button className="small ghost" onClick={() => only("all")}>All</button>
        <button className="small ghost" onClick={() => only("chart")}>Chart data</button>
        <button className="small ghost" onClick={() => only("figure")}>Figures</button>
        <button className="small ghost" onClick={() => only("notes")}>Speaker notes</button>
        <button className="small ghost" onClick={() => setKeep(new Set())}>None</button>
      </div>
      <div className="stack" style={{ gap: 10, maxHeight: "52vh", overflow: "auto", border: "1px solid var(--line)", borderRadius: 8, padding: 10 }}>
        {slides.map((n) => (
          <div key={n} className="stack" style={{ gap: 4 }}>
            <strong className="small">Slide {n}</strong>
            {facts.map((f, i) =>
              f.page === n ? (
                <label key={i} className="inline small" style={{ alignItems: "flex-start", gap: 8 }}>
                  <input type="checkbox" checked={keep.has(i)} onChange={() => toggle(i)} />
                  <span>
                    {f.text} <span className="muted">· {FROM[f.from]}</span>
                  </span>
                </label>
              ) : null,
            )}
          </div>
        ))}
      </div>
      {/* Stays in view at the bottom of the window while the facts scroll (product owner). */}
      <div className="row sticky-actions page">
        <button className="primary" disabled={busy || keep.size === 0 || !meta.title.trim()} onClick={() => onKeep({ ...source, title: meta.title.trim(), short: source.short, citation: meta.citation.trim() || meta.title.trim() }, facts.flatMap((f, i) => (keep.has(i) ? [{ kind: f.kind, text: f.text, quote: f.quote, page: f.page, checked: f.checked }] : [])))}>
          {busy ? "Keeping…" : `Keep the source with ${keep.size} fact${keep.size === 1 ? "" : "s"}`}
        </button>
        {onClaude && <button className="ghost" onClick={onClaude}>Have Claude read it instead</button>}
        <button className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </section>
  );
}
