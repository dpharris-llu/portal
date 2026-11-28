"use client";
/**
 * Curate (product owner, November 28, 2026): the ongoing work behind every
 * talk, in three parts: Discover (add to what you know), the Body of
 * Knowledge (what you've kept) and the Library (what you show).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { Icon } from "@/components/Icon";
import { CURATE_PARTS } from "@/components/ModuleNav";
import { knowledge } from "@/knowledge/client";

export default function CuratePage() {
  const [counts, setCounts] = useState<Record<string, string>>({});
  useEffect(() => {
    const k = knowledge();
    const n = (x: number, w: string) => `${x} ${w}${x === 1 ? "" : "s"}`;
    k.listSources("active")
      .then(async (s) => {
        const facts = await k.factsOf(s.map((x) => x.id));
        setCounts((c) => ({ ...c, knowledge: `${n(s.length, "source")} · ${n(facts.filter((f) => f.status === "active").length, "fact")}` }));
      })
      .catch(() => undefined);
    k.listLibrary()
      .then((items) => setCounts((c) => ({ ...c, library: n(items.filter((i) => i.scope === "personal").length, "item") })))
      .catch(() => undefined);
  }, []);

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 32 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow">Curate</p>
            <h1>What every talk stands on</h1>
            <p className="lede">Discover new sources, keep the facts worth keeping in your Body of Knowledge, and gather what you show in your Library. It grows with every talk, and every talk draws on it.</p>
          </div>
        </header>
        <section className="module-grid curate-doors" aria-label="Curate">
          {CURATE_PARTS.map((m) => (
            <Link key={m.key} href={m.href} className="module-card">
              <span className="icon-tile"><Icon name={m.key} /></span>
              <h2>{m.name}</h2>
              <p>{m.job}</p>
              {counts[m.key] && <p className="small muted" style={{ margin: 0 }}>{counts[m.key]}</p>}
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
