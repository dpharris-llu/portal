"use client";
/**
 * A presentation's Plan (Build, F-136): its details (type, purpose, audience, length)
 * and its outline of sections and items, from which the pages are written in
 * the page editor.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import type { PresentationDetails, PresentationView } from "@/knowledge/repo";
import { detailsOf, draftOf, PresentationForm } from "@/build/PresentationForm";
import { describeBudget, typeOf } from "@/build/presentationTypes";
import { OutlineEditor } from "@/build/OutlineEditor";
import { BuildSteps } from "@/build/BuildSteps";
import { Working } from "@/components/Working";

export default function PresentationPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const k = knowledge();
  const [v, setV] = useState<PresentationView | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      setV(await k.presentationView(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [k, id]);
  useEffect(() => {
    load();
  }, [load]);

  async function run(label: string, f: () => Promise<unknown>) {
    setBusy(label);
    setError("");
    try {
      await f();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  if (!v)
    return (
      <>
        <TopBar />
        <main className="wide stack">{error ? <p className="notice">{error}</p> : <p className="small muted">Loading…</p>}</main>
      </>
    );

  return (
    <>
      <TopBar>
        <Link href="/build" className="small">← Build</Link>
        <BuildSteps id={id} current="plan" />
      </TopBar>
      <main className="wide stack" style={{ gap: 24 }}>
        <Details v={v} onSave={(patch) => run("Saving…", () => k.updatePresentation(id, patch))} onDelete={() => run("Deleting…", async () => { await k.deletePresentation(id); router.push("/build"); })} />
        {busy && <Working>{busy}</Working>}
        {error && <p className="notice" role="alert">{error}</p>}
        {v.flags.length > 0 && (
          <section className="notice stack" style={{ gap: 6 }}>
            <strong>To review</strong>
            {v.flags.map((f) => (
              <span key={f.id} className="row small" style={{ gap: 8 }}>
                <span style={{ flex: 1 }}>{f.reason}</span>
                <button className="small ghost" onClick={() => run("Saving…", () => k.resolveFlag(f.id))}>Reviewed</button>
              </span>
            ))}
          </section>
        )}

        <OutlineEditor k={k} p={v.presentation} />
      </main>
    </>
  );
}

function Details({ v, onSave, onDelete }: { v: PresentationView; onSave: (p: PresentationDetails) => void; onDelete: () => void }) {
  const p = v.presentation;
  const [draft, setDraft] = useState(() => draftOf(p));
  const [open, setOpen] = useState(!p.purpose && !p.audience);
  const [confirming, setConfirming] = useState(false);
  const saved = draftOf(p);
  const changed = JSON.stringify(detailsOf(draft)) !== JSON.stringify(detailsOf(saved));
  const type = typeOf(p.kind);
  return (
    <header className="stack" style={{ gap: 8 }}>
      <p className="eyebrow">{type.name}</p>
      <h1 style={{ margin: 0 }}>{p.title}</h1>
      {!open && (
        <p className="small" style={{ margin: 0 }}>
          {[p.purpose && `Purpose: ${p.purpose}`, p.audience && `For ${p.audience}`, p.event, p.presented_on && new Date(`${p.presented_on}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })].filter(Boolean).join(" · ") || "No purpose or audience yet."}{" "}
          <span className="muted">{describeBudget(p)}</span>{" "}
          <button className="small ghost" onClick={() => { setDraft(draftOf(p)); setOpen(true); }}>Edit details</button>
        </p>
      )}
      {open && (
        <div className="add-box stack" style={{ gap: 10 }}>
          <PresentationForm value={draft} onChange={setDraft} />
          <div className="row">
            <button className="small primary" disabled={!changed} onClick={() => { onSave(detailsOf(draft)); setOpen(false); }}>Save details</button>
            <button className="small ghost" onClick={() => { setDraft(saved); setOpen(false); }}>{changed ? "Cancel" : "Close"}</button>
            <span className="spacer" />
            {confirming ? (
              <span className="discard-ask">
                <span className="small">Delete this presentation? Your Body of Knowledge stays as it is.</span>
                <button className="small danger" onClick={onDelete}>Delete</button>
                <button className="small ghost" onClick={() => setConfirming(false)}>Cancel</button>
              </span>
            ) : (
              <button className="small ghost danger" onClick={() => setConfirming(true)}>Delete presentation</button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
