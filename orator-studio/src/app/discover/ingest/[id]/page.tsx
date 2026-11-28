"use client";
/**
 * One ingestion (F-143 to F-147): gather what to read, see the estimate,
 * send it to be read in the background, then review at your own pace.
 * Everything is saved as you go (design principle 3): leave and come back
 * tomorrow, and the queue is where you left it.
 */
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Drawer } from "@/components/Drawer";
import { knowledge } from "@/knowledge/client";
import type { IngestItem, IngestJob, ProposedTopic, Source, Topic } from "@/knowledge/types";
import { similarTopics } from "@/knowledge/logic";
import { estimateBatch, type IngestReading } from "@/ai/ingest";
import { dollars } from "@/ai/pricing";
import { Gather } from "@/discover/ingest/Gather";
import { ReviewItem } from "@/discover/ingest/ReviewItem";
import type { Candidate } from "@/find/types";

const STATUS: Record<IngestItem["status"], string> = { waiting: "To read", no_text: "No text", reading: "Being read", read: "To review", failed: "Not read", kept: "Kept", skipped: "Skipped" };
const PILL: Partial<Record<IngestItem["status"], string>> = { read: "navy", kept: "ok", failed: "warn", no_text: "warn" };
type Progress = { status: IngestJob["status"]; processing?: string; counts?: { processing: number; succeeded: number; errored: number; canceled: number; expired: number }; collected?: number };

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "That couldn't be done here.");
  return json as T;
}

export default function IngestJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const k = knowledge();
  const router = useRouter();
  const [job, setJob] = useState<IngestJob | null>(null);
  const [items, setItems] = useState<IngestItem[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [open, setOpen] = useState<IngestItem | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"review" | "all">("review");
  const [gathering, setGathering] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await k.ingestJob(id);
      setJob(r.job);
      setItems(r.items);
      setTopics(await k.listTopics());
      return r;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    }
  }, [k, id]);
  useEffect(() => {
    void load();
    k.listSources("active").then(setSources).catch(() => undefined);
  }, [k, load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const i of items) c[i.status] = (c[i.status] ?? 0) + 1;
    return c;
  }, [items]);
  const toRead = items.filter((i) => (i.status === "waiting" || i.status === "failed") && i.pages?.length);
  const estimate = estimateBatch(toRead.map((i) => ({ kind: i.kind, shared: i.shared, chars: (i.pages ?? []).reduce((n, p) => n + p.text.length, 0) })));

  // While reading, check every minute; the results are collected on the server the first time it has finished.
  const check = useCallback(async () => {
    try {
      const p = await postJson<Progress>("/api/ingest/check", { jobId: id });
      setProgress(p);
      if (p.status !== "reading") {
        await load();
        if (p.collected) setMessage(`Claude has read ${p.collected} item${p.collected === 1 ? "" : "s"}. Review them below.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [id, load]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stillReading = job?.status === "reading" || items.some((i) => i.status === "reading");
  useEffect(() => {
    if (!stillReading) return;
    void check();
    timer.current = setInterval(() => void check(), 60_000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [stillReading, check]);

  async function start() {
    setBusy("Sending to be read…");
    setError("");
    try {
      await k.updateIngestJob(id, { estimate_usd: estimate.personal + estimate.shared });
      const r = await postJson<{ sent: number; reused: number }>("/api/ingest/start", { jobId: id });
      setMessage(`${r.sent ? `${r.sent} sent to be read in the background.` : ""}${r.reused ? ` ${r.reused} read before, so reused at no cost.` : ""}`.trim());
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  // ---- Proposed topics ----
  async function proposeTopics() {
    setBusy("Claude is proposing topics…");
    setError("");
    try {
      const read = items.filter((i) => i.reading && (i.status === "read" || i.status === "kept"));
      const req = {
        existing: topics.map((t) => t.name),
        items: read.slice(0, 300).map((i) => {
          const r = i.reading as IngestReading;
          return { n: i.position, title: i.title.slice(0, 400), own: i.kind === "own", points: [...(r.statements ?? []), ...r.claims].filter((c) => c.verified).slice(0, 6).map((c) => c.text.slice(0, 400)) };
        }),
      };
      const { value } = await postJson<{ value: { topics: ProposedTopic[] } }>("/api/ingest/topics", req);
      const known = new Set(read.map((i) => i.position));
      await k.updateIngestJob(id, { topics: value.topics.map((t) => ({ ...t, items: t.items.filter((n) => known.has(n)) })) });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }
  async function decideTopic(i: number, how: { topicId?: string; create?: boolean; dismiss?: boolean }) {
    if (!job?.topics) return;
    const t = job.topics[i];
    let topicId = how.topicId ?? null;
    if (how.create) topicId = (await k.createTopic({ name: t.name, keywords: t.keywords, description: t.description })).id;
    const next = job.topics.map((x, j) => (j === i ? { ...x, topic_id: topicId, dismissed: Boolean(how.dismiss) } : x));
    await k.updateIngestJob(id, { topics: next });
    await load();
  }
  const suggestedFor = (item: IngestItem) => (job?.topics ?? []).filter((t) => t.topic_id && t.items.includes(item.position)).map((t) => t.topic_id!);

  // ---- Cited works ----
  const cited = useMemo(() => {
    const inBok = new Set(sources.flatMap((s) => [s.ids?.openalex].filter(Boolean) as string[]));
    const inJob = new Set(items.flatMap((i) => [i.ids?.openalex].filter(Boolean) as string[]));
    const from = new Map<string, string>();
    for (const i of items) if (i.kind === "own" && i.status !== "skipped") for (const w of i.referenced ?? []) if (!inBok.has(w) && !inJob.has(w) && !from.has(w)) from.set(w, i.short || i.title);
    return from;
  }, [items, sources]);
  async function addCited() {
    setBusy("Looking up the works your writing cites…");
    setError("");
    try {
      const ids = [...cited.keys()];
      const works: Candidate[] = [];
      for (let i = 0; i < ids.length; i += 200) works.push(...(await postJson<{ works: Candidate[] }>("/api/ingest/cited", { ids: ids.slice(i, i + 200) })).works);
      const added = await k.addToExplore(
        works.map((c) => {
          const w = c.id.replace(/^openalex:/, "");
          return { title: c.title, year: c.year ?? null, ids: { openalex: w, ...(c.doi ? { doi: c.doi } : {}) }, url: c.url, came_from: `Cited in your writing: ${cited.get(w) ?? ""}` };
        }),
      );
      setMessage(`${added.length} cited work${added.length === 1 ? "" : "s"} added to Sources worth exploring.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  async function setAside(item: IngestItem) {
    await k.addToExplore([{ title: item.title, year: item.year, ids: item.ids, url: item.ids?.doi ? `https://doi.org/${item.ids.doi}` : null, came_from: `Set aside from "${job?.title ?? "an ingestion"}"`, came_from_item: item.id }]);
    await k.updateIngestItem(item.id, { status: "skipped" });
    await load();
  }
  async function readAgain(item: IngestItem) {
    await k.updateIngestItem(item.id, { status: "waiting", error: null });
    if (job && job.status !== "collecting") await k.updateIngestJob(id, { status: "collecting" });
    await load();
  }
  async function uploadFor(item: IngestItem, f: File) {
    setBusy(`Reading ${f.name}…`);
    try {
      const { readAnyDocument } = await import("@/documents/office");
      const d = await readAnyDocument(f);
      if (!d.pages.some((p) => p.text.trim())) throw new Error("No text could be read from this file.");
      // Your own copy: read privately, like any upload.
      await k.updateIngestItem(item.id, { pages: d.pages, page_labels: Object.fromEntries(Object.entries(d.labels).map(([n, l]) => [String(n), l])), access: "full text", shared: false, status: "waiting", error: null });
      if (job && job.status !== "collecting") await k.updateIngestJob(id, { status: "collecting" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  if (!job) return (<><TopBar /><main className="wide">{error ? <p className="notice">{error}</p> : <p className="muted">Loading…</p>}</main></>);

  const shown = filter === "review" ? items.filter((i) => ["read", "failed", "no_text", "waiting", "reading"].includes(i.status)) : items;
  const reviewable = counts.read ?? 0;
  const proposals = (job.topics ?? []).map((t, i) => ({ t, i })).filter(({ t }) => !t.topic_id && !t.dismissed);

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 20 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow"><Link href="/discover/ingest">Bring in your body of work</Link></p>
            <h1>{job.title}</h1>
            <p className="lede">
              {items.length} item{items.length === 1 ? "" : "s"}
              {Object.entries(counts).map(([s, n]) => ` · ${n} ${STATUS[s as IngestItem["status"]].toLowerCase()}`).join("")}
            </p>
          </div>
        </header>
        {message && <p className="notice" role="status">{message}</p>}
        {error && <p className="notice" role="alert">{error}</p>}
        {busy && <p className="small" role="status">{busy}</p>}

        {/* 1. Gather */}
        <section className="discover-panel stack" style={{ gap: 10 }}>
          <div className="panel-head">
            <h2>What to read</h2>
            {items.length > 0 && !gathering && <button className="small" onClick={() => setGathering(true)}>Add more</button>}
          </div>
          {(items.length === 0 || gathering) && <Gather k={k} jobId={id} have={items} onAdded={() => { setGathering(false); void load(); }} />}
          {toRead.length > 0 && !stillReading && (
            <div className="stack" style={{ gap: 6 }}>
              <p className="small" style={{ margin: 0 }}>
                <strong>{toRead.length} to read.</strong> Estimated at batch prices (half the usual):{" "}
                {estimate.personal > 0 && <>about <strong>{dollars(estimate.personal)}</strong> counted toward your monthly limit (your uploads){estimate.shared > 0 ? ", and " : "."}</>}
                {estimate.shared > 0 && <>about {dollars(estimate.shared)} for public papers, which isn&apos;t charged to you, and costs nothing for any paper someone has already read.</>}
              </p>
              <p className="small muted" style={{ margin: 0 }}>Claude reads in the background: usually within an hour, at most 24 hours. You can close this page; the results wait here.</p>
              <div className="row">
                <button className="primary" disabled={Boolean(busy)} onClick={start}>Read {toRead.length} in the background</button>
              </div>
            </div>
          )}
          {stillReading && (
            <div className="stack" style={{ gap: 6 }}>
              <p className="small" style={{ margin: 0 }}>
                <strong>Claude is reading.</strong>{" "}
                {progress?.counts ? `${progress.counts.succeeded + progress.counts.errored + progress.counts.expired + progress.counts.canceled} of ${progress.counts.processing + progress.counts.succeeded + progress.counts.errored + progress.counts.expired + progress.counts.canceled} done.` : ""} Checked every minute while this page is open; come back any time.
              </p>
              <div className="row"><button className="small" onClick={() => void check()}>Check now</button></div>
            </div>
          )}
        </section>

        {/* 2. Topics */}
        {(reviewable > 0 || (counts.kept ?? 0) > 0) && (
          <section className="discover-panel stack" style={{ gap: 10 }}>
            <div className="panel-head">
              <h2>Topics</h2>
              <button className="small" disabled={Boolean(busy)} onClick={proposeTopics}>{job.topics ? "Propose again" : "Propose topics from what was read"}</button>
            </div>
            <p className="small muted" style={{ margin: 0 }}>Claude proposes topics for your Topic Library from what it read. Accept the ones that fit; then, as you review each item, its proposed topics are already chosen.</p>
            {proposals.map(({ t, i }) => {
              const same = similarTopics(t.name, t.keywords, topics)[0]?.topic;
              return (
                <div key={i} className="list-row" style={{ padding: "10px 0" }}>
                  <span className="title" style={{ fontSize: 16 }}>{t.name}</span>
                  <span className="meta">{t.items.length} item{t.items.length === 1 ? "" : "s"} · {t.keywords.join(", ")}</span>
                  <span className="small" style={{ flexBasis: "100%" }}>{t.description}</span>
                  <span className="row" style={{ gap: 6 }}>
                    {same ? (
                      <>
                        <button className="small primary" onClick={() => void decideTopic(i, { topicId: same.id })}>Use your topic “{same.name}”</button>
                        <button className="small" onClick={() => void decideTopic(i, { create: true })}>Create it anyway</button>
                      </>
                    ) : (
                      <button className="small primary" onClick={() => void decideTopic(i, { create: true })}>Create this topic</button>
                    )}
                    <button className="small ghost" onClick={() => void decideTopic(i, { dismiss: true })}>Not a topic</button>
                  </span>
                </div>
              );
            })}
            {job.topics && !proposals.length && <p className="small muted" style={{ margin: 0 }}>All proposed topics decided. <Link href="/curate">Open the Topic Library</Link></p>}
          </section>
        )}

        {/* 3. Review */}
        <section className="stack" style={{ gap: 10 }}>
          <div className="row" style={{ alignItems: "baseline" }}>
            <h2 className="section-h" style={{ flex: 1 }}>Review {reviewable ? `(${reviewable} waiting)` : ""}</h2>
            <label className="inline small"><input type="checkbox" checked={filter === "all"} onChange={(e) => setFilter(e.target.checked ? "all" : "review")} /> Show kept and skipped</label>
          </div>
          {shown.length === 0 ? (
            <p className="small muted">{items.length ? "Everything has been reviewed." : "Add what to read above."}</p>
          ) : (
            <div className="list-card">
              {shown.map((i) => (
                <div key={i.id} className="list-row">
                  <span className="title" style={{ fontSize: 16 }}>{i.title}</span>
                  <span className="meta">{[i.kind === "own" ? "your writing" : "collected", i.year, i.access === "abstract" ? "abstract only" : i.access === "full text" ? "full text" : null].filter(Boolean).join(" · ")}</span>
                  <span className={`pill ${PILL[i.status] ?? ""}`}>{STATUS[i.status]}</span>
                  <span className="row" style={{ gap: 6 }}>
                    {i.status === "read" && <button className="small primary" onClick={() => setOpen(i)}>Review</button>}
                    {i.status === "kept" && i.source_id && <Link className="button small" href={`/discover/sources/${i.source_id}`}>Open source</Link>}
                    {i.status === "failed" && <button className="small" onClick={() => void readAgain(i)}>Read again</button>}
                    {(i.status === "no_text" || i.status === "failed") && (
                      <label className="button small" style={{ cursor: "pointer" }}>
                        Upload the file
                        <input type="file" accept=".pdf,.docx,.pptx,.xlsx" hidden onChange={(e) => e.target.files?.[0] && void uploadFor(i, e.target.files[0])} />
                      </label>
                    )}
                    {(i.status === "no_text" || i.status === "failed") && <button className="small ghost" onClick={() => void setAside(i)}>Set aside to explore</button>}
                    {i.status === "waiting" && <button className="small ghost" onClick={async () => { await k.removeIngestItem(i.id); void load(); }}>Remove</button>}
                    {i.status === "skipped" && <button className="small ghost" onClick={async () => { await k.updateIngestItem(i.id, { status: i.reading ? "read" : i.pages?.length ? "waiting" : "no_text" }); void load(); }}>Undo</button>}
                  </span>
                  {i.error && <span className="small muted" style={{ flexBasis: "100%" }}>{i.error}</span>}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Cited works */}
        {cited.size > 0 && (
          <section className="discover-panel stack" style={{ gap: 8 }}>
            <div className="panel-head"><h2>Works your writing cites</h2></div>
            <p className="small" style={{ margin: 0 }}>{cited.size} work{cited.size === 1 ? "" : "s"} cited in your writing aren&apos;t in your Body of Knowledge. Add them to <Link href="/discover/ingest">Sources worth exploring</Link>, to find and read when you choose.</p>
            <div className="row"><button className="small" disabled={Boolean(busy)} onClick={addCited}>Add {cited.size} to Sources worth exploring</button></div>
          </section>
        )}

        <div className="row">
          {job.status !== "done" && !stillReading && items.length > 0 && !reviewable && !toRead.length && <button className="small" onClick={async () => { await k.updateIngestJob(id, { status: "done" }); void load(); }}>Mark this ingestion done</button>}
          <button className="small ghost" onClick={async () => { if (confirm("Delete this ingestion? What you kept stays in your Body of Knowledge.")) { await k.deleteIngestJob(id); router.push("/discover/ingest"); } }}>Delete this ingestion</button>
        </div>
      </main>

      {open && (
        <Drawer title={open.title} onClose={() => setOpen(null)}>
          <ReviewItem
            key={open.id}
            k={k}
            item={open}
            topics={topics}
            suggested={suggestedFor(open)}
            onDone={(msg) => {
              setMessage(msg);
              setOpen(null);
              void load();
            }}
          />
        </Drawer>
      )}
    </>
  );
}
