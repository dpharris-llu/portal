"use client";
/**
 * Import from PowerPoint (F-006): the file becomes a presentation. Its Plan
 * (sections and items) is read from the slides and its Pages are the slides,
 * rebuilt in OratorStudio's design. Then the import report: what converted,
 * what was left out, and which pages need a look. The file is read in the
 * browser; only the result is saved.
 */
import { useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { importPptx, type ImportReport } from "@/import/pptx";
import { applyOp, makeOp, type Operation } from "@/model/ops";
import { emptyDeck } from "@/model/factory";
import type { Author } from "@/model/types";
import { currentAuthorId, getRepo } from "@/lib/repo";
import { putAsset } from "@/lib/assets";
import { knowledge } from "@/knowledge/client";
import { presentationFromSlides } from "@/build/fromSlides";
import { typeOf } from "@/build/presentationTypes";

const MAX_BYTES = 200 * 1024 * 1024;

export default function ImportPage() {
  const [busy, setBusy] = useState("");
  // What Claude read from the deck for the Plan (or why it couldn't), shown with the report.
  const [plan, setPlan] = useState<{ text: string; ok: boolean } | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ presentationId: string; report: ImportReport } | null>(null);

  async function onFile(file: File) {
    setError("");
    setResult(null);
    if (file.size > MAX_BYTES) return setError("That file is over 200 MB.");
    setBusy("Importing…");
    setPlan(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      // Let the "Importing…" state paint before the synchronous parse.
      await new Promise((r) => setTimeout(r, 0));
      const res = importPptx(bytes, file.name);
      for (const a of res.assets) await putAsset(a.id, new Blob([a.bytes as BlobPart], { type: a.mime }));

      const repo = getRepo();
      const me: Author = { kind: "human", id: await currentAuthorId() };
      const reason = `Imported from ${file.name}`;
      const made = await presentationFromSlides(knowledge(), { title: res.narrative[0]?.claim || res.title, event: res.docTitle && res.docTitle !== res.narrative[0]?.claim ? res.docTitle : "", kind: "lecture", minutes: Math.max(5, res.narrative.length) }, res.narrative, res.backup, res.kinds, res.kickers, await repo.tenantId(), emptyDeck);
      const log: Operation[] = made.bodies.map((b) => makeOp(b, me, reason));
      const deck = log.reduce(applyOp, made.deck);
      await repo.save(deck, log, true);
      setResult({ presentationId: made.presentation.id, report: res.report });
      // Claude reads the deck and fills in the Plan's details for the author to confirm (a tester's suggestion).
      setBusy("Claude is reading the deck to fill in the Plan…");
      try {
        const { fillPlanFromDeck } = await import("@/ai/planFromDeckClient");
        const { proposal } = await fillPlanFromDeck(knowledge(), made.presentation, deck, file.name);
        setPlan({ ok: true, text: [typeOf(proposal.kind).name, proposal.purpose && `Purpose: ${proposal.purpose}`, proposal.audience && `For ${proposal.audience}`, proposal.event].filter(Boolean).join(" · ") });
      } catch (e) {
        setPlan({ ok: false, text: e instanceof Error ? e.message : String(e) });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  const r = result?.report;
  return (
    <>
      <TopBar />
      <main className="narrow stack">
        <p className="eyebrow"><Link href="/build">Build</Link></p>
        <h1>Import from PowerPoint</h1>
        <p className="muted">
          Your file becomes a presentation. Its Plan is read from the slides: section dividers become sections, and each slide an item. Its Pages are the slides,
          rebuilt in OratorStudio&apos;s design: headlines, text, cards, numbers, quotes, polls, tables, images, charts and speaker notes. Footers, page numbers
          and logos repeated on every slide are left out. Hidden slides go to backup. The file is read in your browser.
        </p>
        <p className="notice" style={{ margin: 0 }}>
          <strong>What to expect:</strong> OratorStudio keeps your words, speaker notes, tables, charts and images, and rebuilds the design in its own look. Your
          original layout, colours, icons and charts&apos; styling aren&apos;t kept, and Save as PowerPoint makes a new deck in OratorStudio&apos;s look, not your
          original file. Your original file is unchanged: keep it if you need its design.
        </p>
        <label>
          PPTX file
          <input
            type="file"
            accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            disabled={Boolean(busy)}
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          />
        </label>
        {busy && <p role="status">{busy}</p>}
        {error && <p role="alert" className="error">{error}</p>}

        {r && result && (
          <section className="stack" aria-labelledby="report-h">
            <div className="row">
              <h2 id="report-h" style={{ margin: 0 }}>Import report</h2>
              <span className="spacer" />
              <Link href={`/build/p/${result.presentationId}`} className="button">Open its Plan</Link>
              <Link href={`/build/p/${result.presentationId}/edit`} className="button primary">Open its Pages</Link>
            </div>
            {plan && (
              <p className={plan.ok ? "notice" : "small muted"} style={{ margin: 0 }}>
                {plan.ok ? <><strong>Claude filled in the Plan from the deck:</strong> {plan.text}. Check it on the Plan page.</> : <>The Plan&apos;s details weren&apos;t filled in: {plan.text}</>}
              </p>
            )}
            <div className="report-stats">
              <div><strong>{r.score}</strong><span>quality score</span></div>
              <div><strong>{r.slideCount}</strong><span>slides{r.hiddenCount ? ` (${r.hiddenCount} hidden → backup)` : ""}</span></div>
              <div><strong>{r.cleanSlides}</strong><span>need no review</span></div>
              <div><strong>{r.unconverted.length}</strong><span>items not converted</span></div>
            </div>
            <p className="small">
              Converted: {Object.entries(r.converted).map(([k, n]) => `${n} ${k}`).join(", ") || "nothing"}.
              {r.imagesMissingAlt > 0 && ` ${r.imagesMissingAlt} images have no alt text.`}
              {r.animationsDropped > 0 && ` Animations on ${r.animationsDropped} slides were dropped.`}
              {(r.converted.chart ?? 0) > 0 && ` Charts keep their numbers, copied from the deck; their spreadsheets aren't linked, so give each chart its source.`}
              {r.repeatsDropped > 0 && ` Left out ${r.repeatsDropped} footers, page numbers and logos repeated across slides.`}
              {r.iconsDropped > 0 && ` Left out ${r.iconsDropped} small icons.`}
              {r.backgroundsDropped > 0 && ` Left out ${r.backgroundsDropped} full-slide background pictures.`} The original design was replaced by the LLU theme.
            </p>
            <table className="b-table report-table">
              <thead>
                <tr><th scope="col">#</th><th scope="col">Headline</th><th scope="col">Kind</th><th scope="col">Review</th></tr>
              </thead>
              <tbody>
                {r.slides.map((s) => (
                  <tr key={s.number}>
                    <td>{s.number}{s.hidden ? " (backup)" : ""}</td>
                    <td>{s.claim || <em className="muted">none</em>}</td>
                    <td className="small">{{ title: "Title", section: "Section divider", quote: "Quote", poll: "Poll", content: "Page" }[s.kind]}</td>
                    <td className="small">
                      {[
                        s.claimSource === "none" ? "No headline found" : "",
                        ...s.unconverted.map((u) => `Not converted: ${u}`),
                      ].filter(Boolean).join("; ") || "OK"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </>
  );
}
