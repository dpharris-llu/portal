"use client";
/**
 * Bring in your body of work (F-143 to F-147): your publications, your files
 * and your reference library, read in the background into your Body of
 * Knowledge and a proposed Topic Library. Each ingestion keeps its place, so
 * you can review a hundred papers over several days. Below: sources worth
 * exploring, from the works your writing cites.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import type { IngestJob, ToExplore } from "@/knowledge/types";

const STATUS: Record<IngestJob["status"], string> = { collecting: "Gathering", reading: "Being read", review: "Ready to review", done: "Done", cancelled: "Cancelled" };

export default function IngestListPage() {
  const k = knowledge();
  const router = useRouter();
  const [jobs, setJobs] = useState<IngestJob[] | null>(null);
  const [explore, setExplore] = useState<ToExplore[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setJobs(await k.listIngestJobs());
      setExplore(await k.listToExplore());
    } catch (e) {
      setJobs([]);
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [k]);
  useEffect(() => void load(), [load]);

  async function create() {
    try {
      const job = await k.createIngestJob(title || "My body of work");
      router.push(`/discover/ingest/${job.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function setStatus(id: string, status: ToExplore["status"]) {
    await k.setToExplore(id, status);
    setExplore((l) => l.filter((x) => x.id !== id));
  }

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 24 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow"><Link href="/knowledge">Body of Knowledge</Link></p>
            <h1>Bring in your body of work</h1>
            <p className="lede">
              Your publications, your files and your reference library, read by Claude in the background at half the usual price. What you wrote can become your assertions, quoted and cited; the works you cited become sources worth exploring. Nothing enters your Body of Knowledge until you keep it.
            </p>
          </div>
        </header>
        {error && <p className="notice" role="alert">{error}</p>}

        <section className="discover-panel stack" style={{ gap: 10 }}>
          <h2 className="section-h" style={{ margin: 0 }}>Start an ingestion</h2>
          <div className="row">
            <input aria-label="Name" placeholder="My body of work" value={title} onChange={(e) => setTitle(e.target.value)} style={{ flex: "1 1 260px" }} />
            <button className="primary" onClick={create}>Start</button>
          </div>
          <p className="small muted" style={{ margin: 0 }}>Next you gather what to read: your publications from OpenAlex, PDFs, or a Zotero or EndNote export. You&apos;ll see an estimate before anything is read.</p>
        </section>

        <section className="stack" style={{ gap: 10 }}>
          <h2 className="section-h">Your ingestions</h2>
          {jobs === null ? (
            <p className="small muted">Loading…</p>
          ) : jobs.length === 0 ? (
            <p className="small muted">None yet.</p>
          ) : (
            <div className="list-card">
              {jobs.map((j) => (
                <Link key={j.id} href={`/discover/ingest/${j.id}`} className="list-row">
                  <span className="title">{j.title}</span>
                  <span className="meta">{STATUS[j.status]} · started {new Date(j.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="stack" style={{ gap: 10 }} aria-labelledby="explore-h">
          <h2 id="explore-h" className="section-h">Sources worth exploring ({explore.length})</h2>
          {explore.length === 0 ? (
            <p className="small muted">Works cited by your writing, and items set aside during review, appear here.</p>
          ) : (
            <div className="list-card">
              {explore.map((x) => (
                <div key={x.id} className="list-row" style={{ alignItems: "center" }}>
                  <span className="title">{x.title}</span>
                  <span className="meta">{[x.year, x.came_from].filter(Boolean).join(" · ")}</span>
                  <span className="row" style={{ gap: 6 }}>
                    <Link className="button small" href={`/knowledge?q=${encodeURIComponent(x.title)}`} onClick={() => void k.setToExplore(x.id, "kept")}>Find it</Link>
                    {x.url && <a className="button small ghost" href={x.url} target="_blank" rel="noreferrer">Open</a>}
                    <button className="small ghost" onClick={() => setStatus(x.id, "dismissed")}>Not needed</button>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
