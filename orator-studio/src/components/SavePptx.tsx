"use client";
/**
 * "Save as PowerPoint" (F-007): writes the presentation as an editable .pptx
 * and downloads it, then says what PowerPoint shows differently.
 */
import { useState } from "react";
import type { Deck } from "@/model/types";
import type { ExportReport } from "@/export/pptx";

export function SavePptxButton({ deck, className = "" }: { deck: Deck; className?: string }) {
  const [busy, setBusy] = useState("");
  const [report, setReport] = useState<ExportReport | null>(null);
  const [error, setError] = useState("");
  const save = async () => {
    setError("");
    setReport(null);
    setBusy("Saving as PowerPoint…");
    try {
      const { savePptx } = await import("@/export/save");
      setReport(await savePptx(deck, (m) => setBusy(m)));
    } catch (e) {
      setError(`Couldn't save the PowerPoint: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy("");
    }
  };
  return (
    <>
      <button className={className} onClick={() => void save()} disabled={Boolean(busy) || !deck.narrative.length} title="Download an editable PowerPoint (.pptx): text, tables and charts you can edit, with your speaker notes">
        {busy || "Save as PowerPoint"}
      </button>
      {(report || error) && (
        <div className="pptx-report" role="status">
          {error ? (
            <p className="error" style={{ margin: 0 }}>{error}</p>
          ) : (
            <>
              <strong>Saved {report!.pages} pages as PowerPoint</strong>
              <span className="small muted">Look in your Downloads. Text, tables and charts can be edited; speaker notes are included. It&apos;s a new deck in OratorStudio&apos;s look: an imported presentation&apos;s original design isn&apos;t restored.</span>
              {report!.notes.length > 0 && <ul className="small">{report!.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
            </>
          )}
          <button className="small ghost" onClick={() => { setReport(null); setError(""); }}>Close</button>
        </div>
      )}
    </>
  );
}
