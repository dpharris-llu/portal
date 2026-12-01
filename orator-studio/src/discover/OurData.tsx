"use client";
/**
 * Our data: keep your institution's own figures as evidence (ourData.ts).
 * A new dataset (name, system, owner, when pulled, caveat) or one already
 * kept, and its figures, one a line. Aggregate figures only: the author
 * confirms it, and anything that looks like it identifies a person is
 * stopped.
 */
import { useEffect, useState } from "react";
import type { Fact, Source } from "@/knowledge/types";
import type { Repo } from "@/knowledge/repo";
import { figuresFrom, isOurData, looksIdentifying, ourDataSource, type OurDataset } from "./ourData";

const BLANK: OurDataset = { name: "", system: "", owner: "", pulled: "", caveat: "", organization: "Loma Linda University" };

export function OurDataForm({ k, onKept, onCancel, hint, start = [] }: { k: Repo; onKept: (source: Source, facts: Fact[]) => void; onCancel?: () => void; hint?: string; /** The figures already on the page, to start from. */ start?: string[] }) {
  const [sets, setSets] = useState<Source[]>([]);
  const [which, setWhich] = useState<string>("new");
  const [d, setD] = useState<OurDataset>(BLANK);
  const [figures, setFigures] = useState(start.join("\n"));
  const [aggregate, setAggregate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    k.listSources().then((all) => {
      const ours = all.filter(isOurData);
      setSets(ours);
      if (ours.length) setWhich(ours[0].id);
    }, () => setSets([]));
  }, [k]);

  const facts = figuresFrom(figures);
  const flagged = looksIdentifying(`${figures}\n${d.caveat}`);
  const ready = facts.length > 0 && aggregate && !flagged && (which !== "new" || d.name.trim().length >= 2);

  async function keep() {
    setBusy(true);
    setError("");
    try {
      if (which === "new") {
        const r = await k.keepSource(ourDataSource(d), facts);
        onKept(r.source, r.facts);
      } else {
        const source = sets.find((s) => s.id === which)!;
        const added = await k.addFacts(source.id, facts);
        onKept(source, added);
      }
      setFigures("");
      setAggregate(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const set = (patch: Partial<OurDataset>) => setD({ ...d, ...patch });
  return (
    <div className="add-box stack" style={{ gap: 10 }}>
      <p className="small muted" style={{ margin: 0 }}>
        {hint ?? "Figures from your institution's own systems (Banner, Canvas, Epic, finance, a survey) are evidence too. Keep them here with where they came from, and the pages that use them count as supported."}
      </p>
      {sets.length > 0 && (
        <label>
          Dataset
          <select value={which} onChange={(e) => setWhich(e.target.value)}>
            {sets.map((s) => <option key={s.id} value={s.id}>{s.short || s.title}</option>)}
            <option value="new">A new dataset…</option>
          </select>
        </label>
      )}
      {which === "new" && (
        <>
          <div className="row" style={{ gap: 10 }}>
            <label style={{ flex: "2 1 240px" }}>Report or dataset<input value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder="Students at Risk report" maxLength={160} /></label>
            <label style={{ flex: "2 1 240px" }}>Where the numbers live<input value={d.system} onChange={(e) => set({ system: e.target.value })} placeholder="Banner (SQL warehouse), Canvas Data 2" maxLength={160} /></label>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <label style={{ flex: "2 1 220px" }}>Owned by<input value={d.owner} onChange={(e) => set({ owner: e.target.value })} placeholder="Office of Educational Effectiveness" maxLength={160} /></label>
            <label style={{ flex: "1 1 150px" }}>Pulled on<input type="date" value={d.pulled} onChange={(e) => set({ pulled: e.target.value })} /></label>
            <label style={{ flex: "2 1 220px" }}>Organization<input value={d.organization} onChange={(e) => set({ organization: e.target.value })} maxLength={120} /></label>
          </div>
          <label>Keep in mind <span className="small muted">(optional)</span><input value={d.caveat} onChange={(e) => set({ caveat: e.target.value })} placeholder="Fall 2026; Canvas data as of Nov 29; withdrawals after week 4 excluded" maxLength={300} /></label>
        </>
      )}
      <label>
        Figures, one a line{start.length > 0 && <span className="small muted"> (from this page: remove any that don&apos;t come from this dataset)</span>}
        <textarea rows={4} value={figures} onChange={(e) => setFigures(e.target.value)} placeholder={"277 students flagged Urgent at week 4, Fall 2026\n1 in 4 Urgent students finished C+ or lower, or withdrew (5 past terms)"} />
      </label>
      {flagged && <p className="small error" role="alert" style={{ margin: 0 }}>This looks like it includes {flagged}. Keep only aggregate figures: nothing that could identify a student, patient or employee.</p>}
      <label className="inline small">
        <input type="checkbox" checked={aggregate} onChange={(e) => setAggregate(e.target.checked)} /> These are aggregate figures: no names, IDs or details that could identify a student, patient or employee.
      </label>
      {error && <p className="small error" role="alert" style={{ margin: 0 }}>{error}</p>}
      <div className="row">
        <button className="small primary" disabled={!ready || busy} onClick={() => void keep()}>{busy ? "Keeping…" : `Keep ${facts.length || ""} figure${facts.length === 1 ? "" : "s"}`.replace("  ", " ")}</button>
        {onCancel && <button className="small ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </div>
  );
}
