"use client";
/** Home: Build and Engage, your collections, and recent presentations. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { ModeBanner } from "@/components/ModeBanner";
import { Icon } from "@/components/Icon";
import { MODULES } from "@/components/ModuleNav";
import { knowledge } from "@/knowledge/client";
import { browserSupabase } from "@/lib/supabase/client";

const BLURB: Record<string, string> = {
  build: "Describe the talk, let Claude suggest an outline, find evidence for each part, and build the pages from it.",
  engage: "Present your talk with the room taking part: polls, knowledge checks, questions and shared materials from their phones.",
  curate: "Discover sources, keep the facts worth keeping in your Body of Knowledge, and gather your Library of images, files and links. Every talk draws on it.",
};

function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function when(iso: string) {
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

type Recent = { kind: "presentation"; href: string; title: string; updatedAt: string };

export default function Home() {
  const [recent, setRecent] = useState<Recent[] | null>(null);
  const [hello, setHello] = useState("Welcome");
  // For administrators: people asking to join (0024).
  const [asking, setAsking] = useState(0);
  useEffect(() => {
    setHello(greeting());
    // Greet by first name (set on People when invited).
    browserSupabase()?.auth.getUser().then(({ data }) => {
      const first = String(data.user?.user_metadata?.first_name ?? "").trim();
      if (first) setHello(`${greeting()}, ${first}`);
    });
    fetch("/api/access-requests", { cache: "no-store" }).then((r) => r.json()).then((j) => setAsking(Number(j.waiting) || 0)).catch(() => undefined);
    const k = knowledge();
    k.listPresentations().catch(() => []).then((p) =>
      setRecent(
        [
          ...p.map((x) => ({ kind: "presentation" as const, href: `/build/p/${x.id}`, title: x.title, updatedAt: x.updated_at })),
        ]
          .sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))
          .slice(0, 8),
      ),
    );
  }, []);

  return (
    <>
      <TopBar />
      <ModeBanner />
      <main className="wide stack" style={{ gap: 40 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow">Your message matters.</p>
            <h1>{hello}</h1>
            <p className="lede">From curiosity to connection: explore your ideas, ground them in evidence you can trace, create your presentation, and engage your audience in real time. Everything you keep grows your Body of Knowledge for the next one.</p>
          </div>
          <Link href="/build" className="button primary" style={{ minHeight: 44, padding: "0 20px", fontSize: 15 }}>
            <Icon name="plus" size={18} /> New presentation
          </Link>
        </header>

        {asking > 0 && (
          <p className="notice row" style={{ margin: 0 }}>
            <span>{asking === 1 ? "1 person is" : `${asking} people are`} asking to join OratorStudio.</span>
            <Link href="/people" className="button small primary">See the request{asking === 1 ? "" : "s"}</Link>
          </p>
        )}

        <section className="module-grid" aria-label="Modules">
          {MODULES.map((m) => (
            <Link key={m.key} href={m.href} className="module-card">
              <span className="icon-tile"><Icon name={m.key} /></span>
              <h2>{m.name}</h2>
              <p>{BLURB[m.key]}</p>
            </Link>
          ))}
        </section>

        <section className="stack" style={{ gap: 12 }} aria-labelledby="recent-h">
          <h2 id="recent-h" className="section-h">Continue where you left off</h2>
          {recent === null ? (
            <p className="muted">Loading…</p>
          ) : recent.length === 0 ? (
            <p className="muted">Nothing yet. Start in Build with a new presentation, or with an idea to explore there.</p>
          ) : (
            <div className="list-card">
              {recent.map((r) => (
                <Link key={r.kind + r.href} href={r.href} className="list-row">
                  <span className="title">{r.title}</span>
                  <span className="meta">Edited {when(r.updatedAt)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
