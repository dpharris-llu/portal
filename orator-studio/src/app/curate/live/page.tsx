"use client";
/**
 * Live data (Curate; 0016): connections to feeds a page can show, such as a
 * weather forecast. Administrators set them up and approve the hosts they come
 * from; everyone signed in can use them on their pages (in Pages, on a
 * timeline, chart or big number: Live data).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { knowledge } from "@/knowledge/client";
import type { DataConnection, DataHost, DataMapping } from "@/knowledge/types";
import { fetchConnection } from "@/live/client";
import { lists, pointsFrom, timeParts } from "@/live/mapping";
import { formatDate } from "@/model/timeline";
import { browserSupabase } from "@/lib/supabase/client";
import { GDELT_BASE, gdeltTerms, gdeltUrl } from "@/find/gdelt";
import { SUGGESTED_FEEDS } from "@/find/newsfeeds";

type Draft = { id?: string; name: string; url: string; refresh_minutes: number; mapping: DataMapping; note: string };
const EMPTY: Draft = { name: "", url: "https://", refresh_minutes: 15, mapping: {}, note: "" };

/**
 * PubMed: the newest articles matching a search (an affiliation, an author),
 * newest first. Two steps: the search gives the articles' ids, then their
 * details (title, journal, date) are fetched. Refreshed daily.
 */
const EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const publications = (term: string, name: string, count: number): Draft => ({
  name: name || "Latest publications",
  url: `${EUTILS}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(term)}&sort=pub_date&retmax=${count}&retmode=json&tool=OratorStudio`,
  refresh_minutes: 1440,
  mapping: { follow: `${EUTILS}/esummary.fcgi?db=pubmed&retmode=json&tool=OratorStudio&id={esearchresult.idlist}`, list: "result", time: "sortpubdate", label: "{title}", text: "{authors.0.name} et al., {source}", recent: true },
  note: `PubMed: ${term}`,
});

function PublicationsButton({ onPick }: { onPick: (d: Draft) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState({ term: '"Loma Linda University"[Affiliation]', name: "Latest LLU publications", count: 20 });
  if (!open) return <button className="small" onClick={() => setOpen(true)}>Publications (PubMed)…</button>;
  return (
    <span className="row small" style={{ gap: 4, alignItems: "flex-end", flexBasis: "100%" }}>
      <input aria-label="Name" value={q.name} onChange={(e) => setQ({ ...q, name: e.target.value })} style={{ width: 180 }} />
      <input aria-label="PubMed search" title='A PubMed search, such as "Loma Linda University"[Affiliation] or Smith J[Author] AND "Loma Linda"[Affiliation]' value={q.term} onChange={(e) => setQ({ ...q, term: e.target.value })} style={{ flex: "1 1 260px" }} />
      <select aria-label="How many" value={q.count} onChange={(e) => setQ({ ...q, count: Number(e.target.value) })} style={{ width: "auto" }}>{[10, 20, 50].map((n) => <option key={n} value={n}>newest {n}</option>)}</select>
      <button className="small primary" disabled={!q.term.trim()} onClick={() => { onPick(publications(q.term.trim(), q.name.trim(), q.count)); setOpen(false); }}>Set up</button>
    </span>
  );
}

/** GDELT: the latest news on a topic, newest first (free, no key). News, not peer-reviewed. */
const news = (topic: string, days: number): Draft => ({
  name: `Latest news: ${topic}`,
  url: gdeltUrl(GDELT_BASE, topic, { days, max: 25 }),
  refresh_minutes: 240,
  mapping: { list: "articles", time: "seendate", label: "{title}", text: "{domain}", recent: true },
  note: "GDELT news search (news, not peer-reviewed)",
});

function NewsButton({ onPick }: { onPick: (d: Draft) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState({ topic: "nurse burnout", days: 7 });
  if (!open) return <button className="small" onClick={() => setOpen(true)}>Latest news (GDELT)…</button>;
  return (
    <span className="row small" style={{ gap: 4, alignItems: "flex-end", flexBasis: "100%" }}>
      <input aria-label="Topic" value={q.topic} onChange={(e) => setQ({ ...q, topic: e.target.value })} style={{ flex: "1 1 220px" }} />
      <select aria-label="From the last" value={q.days} onChange={(e) => setQ({ ...q, days: Number(e.target.value) })} style={{ width: "auto" }}>{[1, 7, 30].map((n) => <option key={n} value={n}>last {n === 1 ? "day" : `${n} days`}</option>)}</select>
      <button className="small primary" disabled={!gdeltTerms(q.topic)} onClick={() => { onPick(news(q.topic.trim(), q.days)); setOpen(false); }}>Set up</button>
    </span>
  );
}

/** Open-Meteo: an hourly forecast anywhere in the world (free, no key). Times come in the place's own time zone. */
const worldWeather = (lat: string, lon: string, place: string, unit: "C" | "F"): Draft => ({
  name: `${place || "Local"} weather`,
  url: `https://api.open-meteo.com/v1/forecast?latitude=${Number(lat).toFixed(4)}&longitude=${Number(lon).toFixed(4)}&hourly=temperature_2m,precipitation_probability,weather_code&timezone=auto&forecast_days=2&temperature_unit=${unit === "F" ? "fahrenheit" : "celsius"}`,
  refresh_minutes: 30,
  mapping: { list: "hourly", time: "time", label: `{temperature_2m}°${unit} {weather}`, value: "temperature_2m", text: "{precipitation_probability}% chance of rain", offset: "utc_offset_seconds", codes: "wmo" },
  note: "Open-Meteo hourly forecast",
});

/** The National Weather Service: a location's hourly forecast (free, no key, U.S. only). */
const weather = (lat: string, lon: string, place: string): Draft => ({
  name: `${place || "Local"} weather`,
  url: `https://api.weather.gov/points/${Number(lat).toFixed(4)},${Number(lon).toFixed(4)}`,
  refresh_minutes: 30,
  mapping: { follow: "properties.forecastHourly", list: "properties.periods", time: "startTime", label: "{temperature}°{temperatureUnit} {shortForecast}", value: "temperature", text: "{probabilityOfPrecipitation.value}% chance of rain" },
  note: "National Weather Service hourly forecast",
});

export default function LiveDataPage() {
  const k = knowledge();
  const [admin, setAdmin] = useState(false);
  const [conns, setConns] = useState<DataConnection[] | null>(null);
  const [hosts, setHosts] = useState<DataHost[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      setConns(await k.listDataConnections());
      setHosts(await k.listDataHosts());
    } catch (e) {
      setConns([]);
      setError(e instanceof Error && /data_(connections|hosts)/.test(e.message) ? "Live data isn't set up in the database yet: run supabase/migrations/0016_live_data.sql in the Supabase SQL Editor." : e instanceof Error ? e.message : String(e));
    }
  }, [k]);
  useEffect(() => {
    void load();
    fetch("/api/people", { cache: "no-store" }).then((r) => r.json()).then((j) => setAdmin(Boolean(j.admin))).catch(() => setAdmin(false));
  }, [load]);
  // Local mode (no database, so no administrators): whoever is using it may set things up.
  const canEdit = admin || !browserSupabase();

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 24 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow"><Link href="/curate">Curate</Link></p>
            <h1>Live data</h1>
            <p className="lede">Feeds a page can show and keep current, such as a weather forecast. Use one in Pages: on a timeline, chart or big number, choose Live data. Pages keep the last data fetched, so they still show (marked with its time) if the feed can&apos;t be reached.</p>
          </div>
        </header>
        {error && <p className="notice" role="alert">{error}</p>}

        <section className="stack" style={{ gap: 10 }}>
          <div className="row" style={{ alignItems: "baseline" }}>
            <h2 className="section-h" style={{ flex: 1, margin: 0 }}>Connections</h2>
            {canEdit && !draft && <button className="primary small" onClick={() => setDraft({ ...EMPTY })}>New connection</button>}
            {canEdit && !draft && <WeatherButton onPick={(d) => setDraft(d)} />}
            {canEdit && !draft && <PublicationsButton onPick={(d) => setDraft(d)} />}
            {canEdit && !draft && <NewsButton onPick={(d) => setDraft(d)} />}
          </div>
          {conns === null ? <p className="small muted">Loading…</p> : conns.filter((c) => !c.mapping.news).length === 0 ? <p className="small muted">None yet.{canEdit ? "" : " An administrator sets them up."}</p> : (
            <div className="list-card">
              {conns.filter((c) => !c.mapping.news).map((c) => (
                <div key={c.id} className="list-row" style={{ alignItems: "center" }}>
                  <span className="stack" style={{ gap: 2, flex: "1 1 300px", minWidth: 0 }}>
                    <strong>{c.name}</strong>
                    <span className="meta">{[c.note, new URL(c.url).hostname, `every ${c.refresh_minutes} min`].filter(Boolean).join(" · ")}</span>
                  </span>
                  {canEdit && (
                    <span className="row" style={{ gap: 6 }}>
                      <button className="small" onClick={() => setDraft({ id: c.id, name: c.name, url: c.url, refresh_minutes: c.refresh_minutes, mapping: c.mapping, note: c.note })}>Edit</button>
                      <button className="small ghost" onClick={async () => { await k.removeDataConnection(c.id); void load(); }}>Remove</button>
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
          {draft && !draft.mapping.news && <ConnectionEditor key={`${draft.id ?? "new"}:${draft.url}:${draft.mapping.news ? "news" : ""}`} draft={draft} hosts={hosts} onCancel={() => setDraft(null)} onSaved={() => { setDraft(null); void load(); }} onHost={async (h) => { await k.approveDataHost(h); void load(); }} />}
        </section>

        <section className="stack" style={{ gap: 10 }}>
          <h2 className="section-h" style={{ margin: 0 }}>Trusted news feeds</h2>
          <p className="small muted" style={{ margin: 0 }}>Find evidence&apos;s <strong>Latest news</strong> draws on these: the last 30 days of each feed, filtered by the topic, labeled news, not peer-reviewed. They can also be used on a page like any connection.</p>
          {conns && conns.filter((c) => c.mapping.news).length > 0 && (
            <div className="list-card">
              {conns.filter((c) => c.mapping.news).map((c) => (
                <div key={c.id} className="list-row" style={{ alignItems: "center" }}>
                  <span className="stack" style={{ gap: 2, flex: "1 1 300px", minWidth: 0 }}>
                    <strong>{c.name}</strong>
                    <span className="meta">{[c.note, new URL(c.url).hostname].filter(Boolean).join(" · ")}</span>
                  </span>
                  {canEdit && <button className="small ghost" onClick={async () => { await k.removeDataConnection(c.id); void load(); }}>Remove</button>}
                </div>
              ))}
            </div>
          )}
          {canEdit && !draft && (
            <div className="stack" style={{ gap: 6 }}>
              <span className="small">Suggested (check each with Fetch a sample: feed addresses change):</span>
              <div className="row" style={{ gap: 6 }}>
                {SUGGESTED_FEEDS.filter((f) => !conns?.some((c) => c.url === f.url)).map((f) => (
                  <button key={f.url} className="small" title={f.url} onClick={() => setDraft({ name: f.name, url: f.url, refresh_minutes: 60, mapping: { news: true, recent: true }, note: f.note })}>+ {f.name}</button>
                ))}
                <button className="small ghost" onClick={() => setDraft({ name: "", url: "https://", refresh_minutes: 60, mapping: { news: true, recent: true }, note: "" })}>+ Another feed…</button>
              </div>
            </div>
          )}
          {draft && draft.mapping.news && <ConnectionEditor key={`${draft.id ?? "new"}:${draft.url}:${draft.mapping.news ? "news" : ""}`} draft={draft} hosts={hosts} onCancel={() => setDraft(null)} onSaved={() => { setDraft(null); void load(); }} onHost={async (h) => { await k.approveDataHost(h); void load(); }} />}
        </section>

        {canEdit && (
          <section className="stack" style={{ gap: 10 }}>
            <h2 className="section-h" style={{ margin: 0 }}>Approved hosts</h2>
            <p className="small muted" style={{ margin: 0 }}>The server fetches feeds only from these, so OratorStudio can&apos;t be used to fetch arbitrary addresses.</p>
            <HostList hosts={hosts} onAdd={async (h) => { await k.approveDataHost(h); void load(); }} onRemove={async (h) => { await k.removeDataHost(h); void load(); }} />
          </section>
        )}
      </main>
    </>
  );
}

const PLACES = { us: { place: "Loma Linda", lat: "34.0483", lon: "-117.2611" }, world: { place: "Silang, Philippines", lat: "14.2306", lon: "120.9750" } };

function WeatherButton({ onPick }: { onPick: (d: Draft) => void }) {
  const [open, setOpen] = useState(false);
  const [service, setService] = useState<"us" | "world">("us");
  const [unit, setUnit] = useState<"C" | "F">("F");
  const [where, setWhere] = useState(PLACES.us);
  if (!open) return <button className="small" onClick={() => setOpen(true)}>Weather forecast…</button>;
  return (
    <span className="row small" style={{ gap: 4, alignItems: "flex-end", flexBasis: "100%" }}>
      <select aria-label="Where" value={service} onChange={(e) => { const s = e.target.value as "us" | "world"; setService(s); setWhere(PLACES[s]); setUnit(s === "us" ? "F" : "C"); }} style={{ width: "auto" }}>
        <option value="us">United States (National Weather Service)</option>
        <option value="world">Anywhere (Open-Meteo)</option>
      </select>
      <input aria-label="Place" value={where.place} onChange={(e) => setWhere({ ...where, place: e.target.value })} style={{ width: 150 }} />
      <input aria-label="Latitude" value={where.lat} onChange={(e) => setWhere({ ...where, lat: e.target.value })} style={{ width: 90 }} />
      <input aria-label="Longitude" value={where.lon} onChange={(e) => setWhere({ ...where, lon: e.target.value })} style={{ width: 100 }} />
      {service === "world" && (
        <select aria-label="Temperature in" value={unit} onChange={(e) => setUnit(e.target.value as "C" | "F")} style={{ width: "auto" }}>
          <option value="C">°C</option>
          <option value="F">°F</option>
        </select>
      )}
      <button className="small primary" onClick={() => { onPick(service === "us" ? weather(where.lat, where.lon, where.place) : worldWeather(where.lat, where.lon, where.place, unit)); setOpen(false); }}>Set up</button>
    </span>
  );
}

function HostList({ hosts, onAdd, onRemove }: { hosts: DataHost[]; onAdd: (h: string) => void; onRemove: (h: string) => void }) {
  const [host, setHost] = useState("");
  return (
    <div className="stack" style={{ gap: 6 }}>
      {hosts.map((h) => (
        <span key={h.host} className="row small" style={{ gap: 8 }}><code style={{ flex: 1 }}>{h.host}</code><button className="small ghost" onClick={() => onRemove(h.host)}>Remove</button></span>
      ))}
      <form className="row" style={{ gap: 6 }} onSubmit={(e) => { e.preventDefault(); if (host.trim()) onAdd(host.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "")); setHost(""); }}>
        <input aria-label="Host to approve" placeholder="api.weather.gov" value={host} onChange={(e) => setHost(e.target.value)} style={{ flex: "0 1 280px" }} />
        <button className="small">Approve</button>
      </form>
    </div>
  );
}

function ConnectionEditor({ draft, hosts, onCancel, onSaved, onHost }: { draft: Draft; hosts: DataHost[]; onCancel: () => void; onSaved: () => void; onHost: (h: string) => void }) {
  const k = knowledge();
  const [d, setD] = useState(draft);
  const [sample, setSample] = useState<{ data: unknown; fetchedAt: string } | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const m = d.mapping;
  const setM = (patch: Partial<DataMapping>) => setD({ ...d, mapping: { ...m, ...patch } });
  const host = (() => { try { return new URL(d.url).hostname; } catch { return ""; } })();
  const approved = hosts.some((h) => h.host === host);
  const found = useMemo(() => (sample ? lists(sample.data) : []), [sample]);
  const list = found.find((l) => l.path === (m.list ?? ""));
  const preview = sample ? pointsFrom(sample.data, m).slice(0, 5) : [];

  async function trySample() {
    setBusy("Fetching a sample…");
    setError("");
    try {
      const s = await fetchConnection(d);
      setSample(s);
      const ls = lists(s.data);
      // A news feed: RSS or Atom, read the usual way.
      const rss = ls.find((l) => /(^|\.)item$/.test(l.path));
      const atom = ls.find((l) => /(^|\.)entry$/.test(l.path));
      if (m.news && (rss || atom)) setM(rss ? { list: rss.path, time: rss.fields.includes("pubDate") ? "pubDate" : "dc:date", label: "{title}" } : { list: atom!.path, time: atom!.fields.includes("published") ? "published" : "updated", label: "{title}" });
      else if (!m.list && ls[0]) setM({ list: ls[0].path });
      if (m.news && !rss && !atom) setError("This doesn't look like an RSS or Atom news feed.");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="add-box stack" style={{ gap: 10 }}>
      <strong>{d.id ? "Edit connection" : "New connection"}</strong>
      <div className="row" style={{ alignItems: "flex-end" }}>
        <label style={{ flex: "1 1 200px" }}>Name<input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="Loma Linda weather" /></label>
        <label style={{ flex: "0 0 140px" }}>Refresh every<select value={d.refresh_minutes} onChange={(e) => setD({ ...d, refresh_minutes: Number(e.target.value) })}>{[1, 5, 15, 30, 60, 240, 1440].map((n) => <option key={n} value={n}>{n < 60 ? `${n} min` : n === 60 ? "hour" : n === 1440 ? "day" : `${n / 60} hours`}</option>)}</select></label>
      </div>
      <label>Feed address (https)<input value={d.url} onChange={(e) => setD({ ...d, url: e.target.value })} /></label>
      <label className="small">Then fetch (optional): a field holding the next address, or an address with fields in braces<input value={m.follow ?? ""} onChange={(e) => setM({ follow: e.target.value || undefined })} placeholder="properties.forecastHourly" /></label>
      {host && !approved && (
        <p className="small notice row" style={{ margin: 0, alignItems: "center" }}>
          <span style={{ flex: 1 }}><code>{host}</code> isn&apos;t an approved host yet.</span>
          <button className="small" onClick={() => onHost(host)}>Approve {host}</button>
        </p>
      )}
      <div className="row"><button className="small" disabled={Boolean(busy) || !host} onClick={trySample}>{busy || "Fetch a sample"}</button></div>
      {error && <p className="small error" role="alert">{error}</p>}
      {sample && (
        <div className="stack" style={{ gap: 8 }}>
          <label className="small">The list of points<select value={m.list ?? ""} onChange={(e) => setM({ list: e.target.value })}>{found.map((l) => <option key={l.path} value={l.path}>{l.path || "(the whole feed)"} · {l.count} records</option>)}</select></label>
          {list && (
            <>
              <div className="row" style={{ alignItems: "flex-end" }}>
                <label className="small" style={{ flex: "1 1 160px" }}>Time<select value={m.time ?? ""} onChange={(e) => setM({ time: e.target.value || undefined })}><option value="">(none)</option>{list.fields.map((f) => <option key={f}>{f}</option>)}</select></label>
                <label className="small" style={{ flex: "1 1 160px" }}>Value (a number, for charts)<select value={m.value ?? ""} onChange={(e) => setM({ value: e.target.value || undefined })}><option value="">(none)</option>{list.fields.map((f) => <option key={f}>{f}</option>)}</select></label>
              </div>
              <label className="small">Label: fields in braces<input value={m.label ?? ""} onChange={(e) => setM({ label: e.target.value })} placeholder="{temperature}°{temperatureUnit} {shortForecast}" /></label>
              <label className="small">Line (optional)<input value={m.text ?? ""} onChange={(e) => setM({ text: e.target.value || undefined })} /></label>
              <label className="inline small"><input type="checkbox" checked={Boolean(m.recent)} onChange={(e) => setM({ recent: e.target.checked || undefined })} /> Newest first, past items included (publications, recalls); otherwise from now on (forecasts)</label>
              <span className="small muted">Fields: {list.fields.map((f) => <code key={f} style={{ marginRight: 6 }}>{`{${f}}`}</code>)}</span>
              <div className="stack" style={{ gap: 2 }}>
                <strong className="small">Preview</strong>
                {preview.map((p, i) => {
                  const t = timeParts(p.time);
                  return <span key={i} className="small">{t ? formatDate(t, t.hour !== undefined && (t.hour !== 0 || t.minute !== 0) ? "datetime" : "day") : p.time} · <strong>{p.label}</strong>{p.value !== undefined ? ` · ${p.value}` : ""}{p.text ? ` · ${p.text}` : ""}</span>;
                })}
              </div>
            </>
          )}
        </div>
      )}
      <div className="row">
        <button className="primary" disabled={Boolean(busy) || !d.name.trim() || !host || m.list === undefined} onClick={async () => {
          setBusy("Saving…");
          try {
            await k.saveDataConnection(d);
            onSaved();
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
            setBusy("");
          }
        }}>Save</button>
        <button className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </section>
  );
}
