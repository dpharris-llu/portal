"use client";
/**
 * Gather what an ingestion will read (F-143): your publications from OpenAlex
 * (find yourself by name or ORCID, then confirm the works), PDF files (your
 * writing or papers you collected), or a reference library exported from
 * Zotero or EndNote. Each item's text is fetched now, so the background
 * reading has everything it needs; items with no text available are listed
 * for you to upload or set aside.
 */
import { useState } from "react";
import type { Candidate } from "@/find/types";
import type { Author } from "@/find/openalex";
import type { IngestItem } from "@/knowledge/types";
import type { Repo } from "@/knowledge/repo";
import { candidateDoc, citationOf, shortFor, sourceFromCandidate } from "../candidates";
import { parseLibrary, type LibraryEntry } from "../library";
import { OFFICE_ACCEPT, readAnyDocument } from "@/documents/office";
import { Working } from "@/components/Working";

type NewItem = Pick<IngestItem, "kind" | "origin" | "title"> & Partial<IngestItem>;

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "That couldn't be done here.");
  return json as T;
}

/** A work from OpenAlex as an item, with its text fetched (full text when free, else the abstract). */
async function itemFrom(c: Candidate, kind: IngestItem["kind"], origin: IngestItem["origin"]): Promise<NewItem> {
  const meta = sourceFromCandidate(c);
  const base: NewItem = { kind, origin, title: c.title, citation: citationOf(c), short: shortFor(c), year: c.year ?? null, ids: (meta.ids ?? {}) as Record<string, string>, referenced: c.referenced ?? [], shared: true };
  try {
    const { doc } = await candidateDoc(c);
    return { ...base, access: doc.meta?.access ?? "abstract", pages: doc.pages, page_labels: Object.fromEntries(Object.entries(doc.labels ?? {}).map(([k, v]) => [String(k), v])), status: "waiting" };
  } catch (e) {
    return { ...base, status: "no_text", error: e instanceof Error ? e.message : "No text available." };
  }
}

export function Gather({ k, jobId, have, onAdded }: { k: Repo; jobId: string; have: IngestItem[]; onAdded: () => void }) {
  const [mode, setMode] = useState<"mine" | "files" | "library" | null>(have.length ? null : "mine");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const busy = Boolean(status);
  const haveIds = new Set(have.flatMap((i) => [i.ids?.openalex, i.ids?.doi?.toLowerCase()].filter(Boolean) as string[]));

  async function add(items: NewItem[], what: string) {
    if (!items.length) return;
    await k.addIngestItems(jobId, items);
    setStatus("");
    onAdded();
    setError(items.some((i) => i.status === "no_text") ? `${what}: ${items.filter((i) => i.status === "no_text").length} had no text available; they're listed below for you to upload or set aside.` : "");
  }

  async function step<T>(label: string, list: T[], each: (x: T) => Promise<NewItem>): Promise<NewItem[]> {
    const out: NewItem[] = [];
    for (const [i, x] of list.entries()) {
      setStatus(`${label} ${i + 1} of ${list.length}…`);
      out.push(await each(x));
    }
    return out;
  }

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="row small">
        <span className="muted">Add:</span>
        {([["mine", "My publications"], ["files", "Files (PDF, Word, PowerPoint, Excel)"], ["library", "A reference library"]] as const).map(([m, label]) => (
          <button key={m} className={mode === m ? "small primary" : "small"} aria-pressed={mode === m} onClick={() => setMode(mode === m ? null : m)} disabled={busy}>{label}</button>
        ))}
      </div>
      {status && <Working>{status}</Working>}
      {error && <p className="small notice" role="alert">{error}</p>}
      {mode === "mine" && <Publications haveIds={haveIds} busy={busy} onError={setError} onPick={async (works) => {
        try {
          await add(await step("Fetching the text of", works, (c) => itemFrom(c, "own", "openalex")), "Your publications");
        } catch (e) {
          setStatus("");
          setError(e instanceof Error ? e.message : String(e));
        }
      }} />}
      {mode === "files" && <Files busy={busy} onPick={async (files, kind) => {
        try {
          const items = await step("Reading", files, async (f): Promise<NewItem> => {
            const title = f.name.replace(/\.(pdf|docx|pptx|xlsx)$/i, "");
            try {
              const d = await readAnyDocument(f);
              if (!d.pages.some((p) => p.text.trim())) throw new Error("No text could be read from this file (a scanned PDF needs text recognition first).");
              const page_labels = Object.fromEntries(Object.entries(d.labels).map(([n, l]) => [String(n), l]));
              return { kind, origin: "upload", title, citation: title, short: title, pages: d.pages, page_labels, access: "full text", shared: false, status: "waiting" };
            } catch (e) {
              return { kind, origin: "upload", title, citation: title, short: title, shared: false, status: "no_text", error: e instanceof Error && e.message ? e.message : "No text could be read from this file." };
            }
          });
          await add(items, "Files");
        } catch (e) {
          setStatus("");
          setError(e instanceof Error ? e.message : String(e));
        }
      }} />}
      {mode === "library" && <Library busy={busy} haveIds={haveIds} onPick={async (entries) => {
        try {
          setStatus("Looking up the DOIs in OpenAlex…");
          const dois = entries.flatMap((e) => (e.doi ? [e.doi] : []));
          const found = dois.length ? (await getJson<{ works: Candidate[] }>("/api/ingest/resolve", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ dois }) })).works : [];
          const byDoi = new Map(found.map((c) => [c.doi?.toLowerCase(), c]));
          const items = await step("Fetching the text of", entries, async (e): Promise<NewItem> => {
            const c = e.doi ? byDoi.get(e.doi.toLowerCase()) : undefined;
            if (c) return itemFrom(c, "collected", "library");
            const citation = `${e.authors.join(", ") || "Unknown authors"}${e.year ? ` (${e.year})` : ""}. ${e.title}.${e.venue ? ` ${e.venue}.` : ""}${e.doi ? ` doi:${e.doi}` : ""}`;
            return { kind: "collected", origin: "library", title: e.title, citation, short: e.title.slice(0, 60), year: e.year ?? null, ids: e.doi ? { doi: e.doi } : {}, shared: true, status: "no_text", error: e.doi ? "Not found in OpenAlex." : "No DOI in the library record." };
          });
          await add(items, "The library");
        } catch (e) {
          setStatus("");
          setError(e instanceof Error ? e.message : String(e));
        }
      }} />}
    </div>
  );
}

function Publications({ haveIds, busy, onPick, onError }: { haveIds: Set<string>; busy: boolean; onPick: (works: Candidate[]) => void; onError: (m: string) => void }) {
  const [q, setQ] = useState("");
  const [authors, setAuthors] = useState<Author[] | null>(null);
  const [works, setWorks] = useState<Candidate[] | null>(null);
  const [who, setWho] = useState<Author | null>(null);
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState("");

  async function search() {
    setLoading("Searching OpenAlex…");
    setWorks(null);
    try {
      setAuthors((await getJson<{ authors: Author[] }>(`/api/ingest/authors?q=${encodeURIComponent(q.trim())}`)).authors);
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading("");
    }
  }
  async function choose(a: Author) {
    setWho(a);
    setLoading(`Listing ${a.name}'s works…`);
    try {
      const w = (await getJson<{ works: Candidate[] }>(`/api/ingest/works?author=${a.id}`)).works.filter((c) => !haveIds.has(c.id.replace(/^openalex:/, "")) && !(c.doi && haveIds.has(c.doi.toLowerCase())));
      setWorks(w);
      setChosen(new Set(w.map((c) => c.id)));
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading("");
    }
  }

  return (
    <div className="stack" style={{ gap: 8 }}>
      <form className="row" onSubmit={(e) => { e.preventDefault(); if (q.trim().length >= 3) void search(); }}>
        <input aria-label="Your name or ORCID" placeholder="Your name as published, or your ORCID" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 260px" }} />
        <button className="small" disabled={busy || q.trim().length < 3}>Find me</button>
      </form>
      {loading && <Working>{loading}</Working>}
      {authors && !works && (
        authors.length === 0 ? <p className="small muted">No one by that name in OpenAlex. Try another spelling, or your ORCID.</p> : (
          <div className="list-card">
            {authors.map((a) => (
              <button key={a.id} className="list-row ghost" style={{ width: "100%", textAlign: "left" }} onClick={() => void choose(a)}>
                <span className="title">{a.name}</span>
                <span className="meta">{[a.institution, `${a.works} works`, a.orcid ? `ORCID ${a.orcid}` : null, a.topics.join(", ")].filter(Boolean).join(" · ")}</span>
              </button>
            ))}
          </div>
        )
      )}
      {works && who && (
        <>
          <p className="small" style={{ margin: 0 }}>
            <strong>{who.name}</strong>: {works.length} work{works.length === 1 ? "" : "s"} not yet in this ingestion. Untick any that aren&apos;t yours. <button className="small ghost" onClick={() => setWorks(null)}>Not me</button>
          </p>
          <div className="row small">
            <button className="small ghost" onClick={() => setChosen(new Set(works.map((c) => c.id)))}>All</button>
            <button className="small ghost" onClick={() => setChosen(new Set())}>None</button>
          </div>
          <div className="list-card" style={{ maxHeight: 420, overflowY: "auto" }}>
            {works.map((c) => (
              <label key={c.id} className="list-row inline">
                <input type="checkbox" checked={chosen.has(c.id)} onChange={(e) => setChosen((s) => { const n = new Set(s); if (e.target.checked) n.add(c.id); else n.delete(c.id); return n; })} />
                <span className="title" style={{ fontSize: 15 }}>{c.title}</span>
                <span className="meta">{[c.year, c.venue, c.access === "full text" ? "full text" : c.access === "abstract" ? "abstract only" : "no text available"].filter(Boolean).join(" · ")}</span>
              </label>
            ))}
          </div>
          <div className="row">
            <button className="primary small" disabled={busy || !chosen.size} onClick={() => onPick(works.filter((c) => chosen.has(c.id)))}>Add {chosen.size} as my writing</button>
          </div>
          <p className="small muted" style={{ margin: 0 }}>OpenAlex has the abstract of most papers and the full text of open-access papers in PubMed Central. For the others, you can upload your PDF afterwards.</p>
        </>
      )}
    </div>
  );
}

function Files({ busy, onPick }: { busy: boolean; onPick: (files: File[], kind: IngestItem["kind"]) => void }) {
  const [kind, setKind] = useState<IngestItem["kind"]>("own");
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row small">
        <label className="inline"><input type="radio" checked={kind === "own"} onChange={() => setKind("own")} /> My own writing (papers, chapters, sermons, lectures, slide decks, drafts)</label>
        <label className="inline"><input type="radio" checked={kind === "collected"} onChange={() => setKind("collected")} /> Papers I collected</label>
      </div>
      <input type="file" multiple accept={`application/pdf,.pdf,${OFFICE_ACCEPT}`} aria-label="Files" onChange={(e) => setFiles([...(e.target.files ?? [])])} />
      <div className="row">
        <button className="primary small" disabled={busy || !files.length} onClick={() => onPick(files, kind)}>Add {files.length || ""} file{files.length === 1 ? "" : "s"}</button>
      </div>
      <p className="small muted" style={{ margin: 0 }}>Read in your browser; the text goes only to your own space. Uploads are read privately and count toward your monthly limit. PDF, Word (.docx), PowerPoint (.pptx, with speaker notes) and Excel (.xlsx); older .doc, .ppt and .xls files need saving in the newer format first.</p>
    </div>
  );
}

function Library({ busy, haveIds, onPick }: { busy: boolean; haveIds: Set<string>; onPick: (entries: LibraryEntry[]) => void }) {
  const [entries, setEntries] = useState<LibraryEntry[] | null>(null);
  const [error, setError] = useState("");
  const MAX = 300;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <input
        type="file"
        accept=".ris,.bib,.txt"
        aria-label="Library export (RIS or BibTeX)"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const list = parseLibrary(await f.text()).filter((x) => !(x.doi && haveIds.has(x.doi.toLowerCase())));
          setError(list.length ? "" : "No references found. Export as RIS (EndNote, Zotero, Mendeley) or BibTeX.");
          setEntries(list);
        }}
      />
      {error && <p className="small error">{error}</p>}
      {entries && entries.length > 0 && (
        <>
          <p className="small" style={{ margin: 0 }}>
            {entries.length} reference{entries.length === 1 ? "" : "s"}, {entries.filter((x) => x.doi).length} with a DOI.{entries.length > MAX ? ` The first ${MAX} are added now; add the file again for the rest.` : ""}
          </p>
          <div className="row">
            <button className="primary small" disabled={busy} onClick={() => onPick(entries.slice(0, MAX))}>Add {Math.min(entries.length, MAX)}</button>
          </div>
        </>
      )}
      <p className="small muted" style={{ margin: 0 }}>In Zotero: File → Export Library → RIS. In EndNote: File → Export → RefMan (RIS). References with a DOI are looked up in OpenAlex for their abstract or open full text.</p>
    </div>
  );
}
