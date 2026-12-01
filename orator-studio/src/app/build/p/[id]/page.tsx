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
import { getRepo } from "@/lib/repo";
import { pagesDeckId } from "@/build/pages";
import { EvidenceRun } from "@/build/EvidenceRun";

/** What Claude filled in from the deck, kept in this browser until the author confirms it. */
type Filled = { why: string; filled: string[]; at: string };
const readFilled = (id: string): Filled | null => {
  try {
    return JSON.parse(localStorage.getItem(`orator-plan-proposal-${id}`) ?? "null");
  } catch {
    return null;
  }
};

export default function PresentationPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const k = knowledge();
  const [v, setV] = useState<PresentationView | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [filled, setFilled] = useState<Filled | null>(null);
  useEffect(() => setFilled(readFilled(id)), [id]);
  const confirmFilled = () => {
    try {
      localStorage.removeItem(`orator-plan-proposal-${id}`);
    } catch {
      // nothing kept to clear
    }
    setFilled(null);
  };
  /** Claude reads the pages and fills in the details (a tester's suggestion); the author confirms. */
  const fillFromPages = () =>
    run("Claude is reading the pages to fill in the details…", async () => {
      const stored = await getRepo().load(pagesDeckId(id));
      if (!stored || !stored.deck.narrative.length) throw new Error("There are no pages to read yet: build or import the pages first.");
      const { fillPlanFromDeck } = await import("@/ai/planFromDeckClient");
      await fillPlanFromDeck(k, v!.presentation, stored.deck);
      setFilled(readFilled(id));
    });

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
        <Details
          v={v}
          filled={filled}
          onConfirmFilled={confirmFilled}
          onFill={fillFromPages}
          onSave={(patch) => { confirmFilled(); return run("Saving…", () => k.updatePresentation(id, patch)); }}
          onShelve={(how) =>
            run(how === "trash" ? "Moving to Trash…" : how === "restore" ? "Restoring…" : "Saving…", async () => {
              if (how === "trash") await k.deletePresentation(id);
              else if (how === "restore") await k.restorePresentation(id);
              else await k.archivePresentation(id, how === "archive");
            })
          }
        />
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

        <EvidenceRun k={k} p={v.presentation} onDone={() => void load()} />
        <OutlineEditor k={k} p={v.presentation} />
      </main>
    </>
  );
}

/** Archive and Trash (0026): what can be done to the whole presentation. */
type ShelveHow = "archive" | "unarchive" | "trash" | "restore";

function Details({ v, onSave, onShelve, filled, onConfirmFilled, onFill }: { v: PresentationView; onSave: (p: PresentationDetails) => void; onShelve: (how: ShelveHow) => void; filled: Filled | null; onConfirmFilled: () => void; onFill: () => void }) {
  const p = v.presentation;
  const [draft, setDraft] = useState(() => draftOf(p));
  const [open, setOpen] = useState(!p.purpose && !p.audience);
  const saved = draftOf(p);
  const changed = JSON.stringify(detailsOf(draft)) !== JSON.stringify(detailsOf(saved));
  const type = typeOf(p.kind);
  return (
    <header className="stack" style={{ gap: 8 }}>
      {p.deleted_at ? (
        <p className="notice row" style={{ margin: 0 }}>
          <span>This presentation is in Trash. Nothing in it has been erased.</span>
          <button className="small primary" onClick={() => onShelve("restore")}>Restore it</button>
        </p>
      ) : p.archived_at ? (
        <p className="notice row" style={{ margin: 0 }}>
          <span>This presentation is archived: out of your active list, kept whole.</span>
          <button className="small primary" onClick={() => onShelve("unarchive")}>Unarchive</button>
        </p>
      ) : null}
      <div className="row" style={{ alignItems: "baseline" }}>
        <p className="eyebrow" style={{ flex: 1 }}>{type.name}</p>
        {!p.deleted_at && !p.archived_at && <button className="small ghost" onClick={() => onShelve("archive")} title="Out of sight, kept whole; it comes back any time from Build → Archived">Archive</button>}
        {!p.deleted_at && <button className="small ghost danger" onClick={() => onShelve("trash")} title="Move to Trash: nothing is erased, and it can be restored from Trash">Move to Trash</button>}
      </div>
      <h1 style={{ margin: 0 }}>{p.title}</h1>
      {filled && !open && (
        <div className="notice stack" style={{ gap: 6, margin: 0 }} role="status">
          <span><strong>✦ Claude filled in the {filled.filled.join(", ")} from the deck.</strong> {filled.why} Check them before you go on.</span>
          <span className="row" style={{ gap: 6 }}>
            <button className="small primary" onClick={onConfirmFilled}>Looks right</button>
            <button className="small" onClick={() => { setDraft(draftOf(p)); setOpen(true); }}>Edit details</button>
          </span>
        </div>
      )}
      {!open && (
        <p className="small" style={{ margin: 0 }}>
          {[p.purpose && `Purpose: ${p.purpose}`, p.audience && `For ${p.audience}`, p.event, p.presented_on && new Date(`${p.presented_on}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })].filter(Boolean).join(" · ") || "No purpose or audience yet."}{" "}
          <span className="muted">{describeBudget(p)}</span>{" "}
          <button className="small ghost" onClick={() => { setDraft(draftOf(p)); setOpen(true); }}>Edit details</button>
          {(!p.purpose || !p.audience) && <button className="small ghost" onClick={onFill} title="Claude reads the pages (headlines, text and speaker notes) and fills in the type, purpose and audience for you to check">✦ Fill from the pages</button>}
        </p>
      )}
      {open && (
        <div className="add-box stack" style={{ gap: 10 }}>
          <PresentationForm value={draft} onChange={setDraft} />
          <div className="row">
            <button className="small primary" disabled={!changed} onClick={() => { onSave(detailsOf(draft)); setOpen(false); }}>Save details</button>
            <button className="small ghost" onClick={() => { setDraft(saved); setOpen(false); }}>{changed ? "Cancel" : "Close"}</button>
            {(!p.purpose || !p.audience) && !changed && <button className="small ghost" onClick={() => { setOpen(false); onFill(); }} title="Claude reads the pages (headlines, text and speaker notes) and fills these in for you to check">✦ Fill from the pages</button>}
          </div>
        </div>
      )}
    </header>
  );
}
