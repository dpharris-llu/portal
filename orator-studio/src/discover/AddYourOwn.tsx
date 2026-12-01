"use client";
/**
 * Add your own evidence to the Body of Knowledge (F-130): a PDF (read and
 * checked, or sentences picked), something you know firsthand (a fact whose
 * source is you, unchecked), or Scripture (looked up, found by theme or words,
 * or The Passion Translation typed by you).
 */
import { useMemo, useState } from "react";
import { knowledge } from "@/knowledge/client";
import type { Source } from "@/knowledge/types";
import { BiblePanel, type KeptPassage, type ScriptureHost } from "@/components/research/BiblePanel";
import { DeckFacts } from "./DeckFacts";
import type { DeckFact } from "./deckFacts";
import type { NewSource } from "@/knowledge/repo";
import { ReadSource, type SourceDoc } from "./ReadSource";
import { Working } from "@/components/Working";
import type { WebArticle } from "@/sources/webpage";
import Link from "next/link";
import { OurDataForm } from "./OurData";

/** A Bible passage as a Scripture source with the passage as its one fact. */
export async function keepPassage(p: KeptPassage) {
  const short = `${p.reference} (${p.version})`;
  return knowledge().keepSource(
    {
      kind: "scripture",
      title: short,
      short,
      citation: `${short}. ${p.copyright}`.trim(),
      origin: "yours",
      access: p.enteredByAuthor ? "typed" : "record",
      ids: { reference: p.reference, version: p.version },
      ...(p.enteredByAuthor ? {} : { fetched_at: new Date().toISOString(), url: "https://api.bible" }),
    },
    [{ kind: "scripture", text: `${short}${p.enteredByAuthor ? ", a paraphrase entered by the author" : ""}: “${p.text}”`, quote: p.text, checked: !p.enteredByAuthor }],
  );
}

export function AddYourOwn({ sources, onKept }: { sources: Source[]; onKept: (s: Source) => void }) {
  const k = knowledge();
  const [mode, setMode] = useState<"pdf" | "web" | "know" | "bible" | "data" | null>(null);
  const [doc, setDoc] = useState<SourceDoc | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [deck, setDeck] = useState<{ file: File; source: NewSource; facts: DeckFact[] } | null>(null);
  const [fact, setFact] = useState({ text: "", from: "" });

  const host: ScriptureHost = useMemo(() => {
    const scripture = sources.filter((s) => s.kind === "scripture" && s.status === "active");
    return {
      kept: new Set(scripture.map((s) => s.short)),
      onKeep: async (p) => {
        try {
          const { source } = await keepPassage(p);
          onKept(source);
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        }
      },
      context: { topic: "", message: "", already: scripture.map((s) => s.ids.reference ?? s.short) },
    };
  }, [sources, onKept]);

  async function pick(f: File, withClaude = false) {
    setError("");
    setDoc(null);
    setDeck(null);
    setStatus("Reading the file…");
    try {
      // A slide deck: its charts, figures and speaker notes are taken straight from the file.
      if (/\.pptx$/i.test(f.name) && !withClaude) {
        const [{ importPptx }, { factsFromDeck }] = await Promise.all([import("@/import/pptx"), import("./deckFacts")]);
        const r = importPptx(new Uint8Array(await f.arrayBuffer()), f.name);
        const got = factsFromDeck(r, f.name);
        if (got.facts.length) {
          setDeck({ file: f, ...got });
          return;
        }
      }
      const { readAnyDocument } = await import("@/documents/office");
      const d = await readAnyDocument(f);
      setDoc({ name: f.name, pages: d.pages, labels: d.labels, context: d.context });
    } catch (e) {
      setError(e instanceof Error && e.message && !/pdf/i.test(e.name) ? e.message : "This file couldn't be read. A PDF needs selectable text.");
    } finally {
      setStatus("");
    }
  }

  async function keepKnowledge() {
    setError("");
    try {
      const from = fact.from.trim() || "My own knowledge";
      const existing = sources.find((s) => s.kind === "own_knowledge" && s.status === "active" && s.title === from);
      let source: Source;
      if (existing) {
        await k.addFacts(existing.id, [{ kind: "note", text: fact.text.trim(), checked: false }]);
        source = existing;
      } else {
        source = (await k.keepSource({ kind: "own_knowledge", title: from, short: from, citation: from, origin: "yours", access: "typed" }, [{ kind: "note", text: fact.text.trim(), checked: false }])).source;
      }
      onKept(source);
      setFact({ text: "", from: "" });
      setMode(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <section className="stack" style={{ gap: 12 }} aria-label="Add your own">
      <div className="row">
        <button className={mode === "pdf" ? "small primary" : "small"} onClick={() => setMode(mode === "pdf" ? null : "pdf")}>Upload a file</button>
        <button className={mode === "web" ? "small primary" : "small"} onClick={() => setMode(mode === "web" ? null : "web")}>A web page</button>
        <button className={mode === "data" ? "small primary" : "small"} onClick={() => setMode(mode === "data" ? null : "data")} title="Figures from your institution's own systems: Banner, Canvas, Epic, finance, a survey">Our data</button>
        <button className={mode === "know" ? "small primary" : "small"} onClick={() => setMode(mode === "know" ? null : "know")}>Something you know</button>
        <button className={mode === "bible" ? "small primary" : "small"} onClick={() => setMode(mode === "bible" ? null : "bible")}>Scripture</button>
      </div>
      {mode === "pdf" && (
        <div className="add-box stack" style={{ gap: 10 }}>
          <label>
            A paper, report or your own writing (PDF, Word, PowerPoint or Excel)
            <input type="file" accept=".pdf,.docx,.pptx,.xlsx" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
          </label>
          {status && <Working>{status}</Working>}
          {deck && (
            <DeckFacts
              source={deck.source}
              facts={deck.facts}
              onCancel={() => setDeck(null)}
              onClaude={() => void pick(deck.file, true)}
              onKeep={async (source, facts) => {
                try {
                  const { source: s } = await k.keepSource(source, facts);
                  onKept(s);
                  setDeck(null);
                  setMode(null);
                } catch (e) {
                  setError(e instanceof Error ? e.message : String(e));
                }
              }}
            />
          )}
          {doc && (
            <ReadSource
              doc={doc}
              onCancel={() => setDoc(null)}
              onKeep={async (source, facts) => {
                try {
                  const { source: s } = await k.keepSource(source, facts);
                  onKept(s);
                  setDoc(null);
                  setMode(null);
                } catch (e) {
                  setError(e instanceof Error ? e.message : String(e));
                }
              }}
            />
          )}
        </div>
      )}
      {mode === "web" && (
        <WebPage
          onKeep={async (source, facts) => {
            const { source: s } = await k.keepSource(source, facts);
            onKept(s);
            return s;
          }}
          onDone={() => setMode(null)}
        />
      )}
      {mode === "know" && (
        <div className="add-box stack" style={{ gap: 8 }}>
          <label>
            What you know
            <textarea rows={2} value={fact.text} onChange={(e) => setFact({ ...fact, text: e.target.value })} placeholder="Our clinic saw 40% fewer missed visits after reminder calls began" />
          </label>
          <label>
            Where it comes from
            <input value={fact.from} onChange={(e) => setFact({ ...fact, from: e.target.value })} placeholder="A report, a meeting, your own practice (optional)" />
          </label>
          <p className="small muted" style={{ margin: 0 }}>Kept as a fact whose source is you, marked unchecked: the app can&apos;t verify it against a document.</p>
          <div className="row">
            <button className="small primary" disabled={fact.text.trim().length < 3} onClick={keepKnowledge}>Keep</button>
            <button className="small ghost" onClick={() => setMode(null)}>Cancel</button>
          </div>
        </div>
      )}
      {mode === "bible" && <BiblePanel host={host} onDone={() => setMode(null)} />}
      {mode === "data" && <OurDataForm k={k} onKept={(s) => { onKept(s); setMode(null); }} onCancel={() => setMode(null)} />}
      {error && <p className="small error" role="alert">{error}</p>}
    </section>
  );
}


/** The address of the study a page reports, for Find evidence: its DOI if the page gives one, else its headline. */
const studyQuery = (a: WebArticle) => (a.dois[0] ? `${a.dois[0]}` : a.title);

/**
 * A web page's article as a source (a news story, a press release such as
 * ScienceDaily's, a report page). Read on the server, which only fetches
 * public https addresses; then reviewed like any paper: you tick sentences,
 * and Claude reads it only if you ask. Kept as context, not proof, with a way
 * to find the study it reports.
 */
function WebPage({ onKeep, onDone }: { onKeep: (source: NewSource, facts: import("@/knowledge/repo").NewFact[]) => Promise<Source>; onDone: () => void }) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [article, setArticle] = useState<WebArticle | null>(null);
  const [kept, setKept] = useState<{ source: Source; article: WebArticle } | null>(null);

  async function read(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setArticle(null);
    setKept(null);
    setStatus("Reading the page…");
    try {
      const res = await fetch("/api/sources/webpage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: url.trim() }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "The page couldn't be read.");
      setArticle(json.article);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setStatus("");
    }
  }

  const doc: SourceDoc | null = article && {
    name: article.title,
    pages: [{ page: 1, text: article.paragraphs.join("\n\n") }],
    labels: { 1: "Article" },
    context: "This is a web page (a news story, press release or similar), not a peer-reviewed paper. Extract what it reports, and note any study it describes (journal, authors, institution) so the original can be found.",
    meta: {
      kind: "web",
      origin: "yours",
      title: article.title,
      short: [article.site, article.published.slice(0, 4)].filter(Boolean).join(", "),
      citation: `${[article.byline, article.site].filter(Boolean).join(". ")}. “${article.title}”${article.published ? ` ${new Date(`${article.published}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}` : ""}. ${article.url}`,
      url: article.url,
      year: article.published.slice(0, 4) || null,
      access: "full text",
      fetched_at: new Date().toISOString(),
      annotation: `A web page (news, a press release or similar): context and a lead, not peer-reviewed. Cite the original study for the point.${article.dois.length ? ` The page cites ${article.dois.map((d) => `doi:${d}`).join(", ")}.` : ""}`,
      ids: article.dois[0] ? { doi: article.dois[0] } : {},
    },
  };

  return (
    <div className="add-box stack" style={{ gap: 10 }}>
      <form className="row" style={{ alignItems: "flex-end" }} onSubmit={read}>
        <label style={{ flex: "1 1 320px" }}>
          The page&apos;s web address
          <span id="web-hint" className="field-hint">A news story, press release or report page, for example from ScienceDaily. Kept as context, not proof.</span>
          <input type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} aria-describedby="web-hint" required />
        </label>
        <button className="primary" disabled={Boolean(status) || !/^https?:\/\/\S+\.\S+/.test(url.trim())}>Read the page</button>
        <button type="button" className="ghost" onClick={onDone}>Cancel</button>
      </form>
      {status && <Working>{status}</Working>}
      {error && <p className="small error" role="alert">{error}</p>}
      {kept ? (
        <div className="notice stack" style={{ gap: 6 }}>
          <span>Kept “{kept.article.title}” in your Body of Knowledge, as context.</span>
          <span className="row">
            <Link className="button small primary" href={`/discover?q=${encodeURIComponent(studyQuery(kept.article))}`}>Find the study it reports</Link>
            <Link className="button small" href={`/discover/sources/${kept.source.id}`}>Open the source</Link>
            <button className="small ghost" onClick={() => { setKept(null); setUrl(""); }}>Add another page</button>
          </span>
        </div>
      ) : (
        article &&
        doc && (
          <>
            <p className="small" style={{ margin: 0 }}>
              <strong>{article.title}</strong>
              <br />
              <span className="muted">{[article.site, article.byline, article.published && new Date(`${article.published}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), `${article.paragraphs.length} paragraphs`].filter(Boolean).join(" · ")}</span>
              {article.dois.length > 0 && <><br /><span className="muted">Cites {article.dois.map((d) => `doi:${d}`).join(", ")}</span></>}
            </p>
            <ReadSource
              doc={doc}
              onCancel={() => setArticle(null)}
              onKeep={async (source, facts) => {
                try {
                  const s = await onKeep(source, facts);
                  setKept({ source: s, article });
                  setArticle(null);
                } catch (err) {
                  setError(err instanceof Error ? err.message : String(err));
                }
              }}
            />
          </>
        )
      )}
    </div>
  );
}
