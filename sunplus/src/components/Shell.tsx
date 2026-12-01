"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useApp } from "@/lib/store";
import { NAV } from "@/lib/nav";
import { can, ROLES, type Role } from "@/lib/rbac";
import { SITE_LIST, type SiteId } from "@/lib/sites";
import { LANGS, type Lang } from "@/i18n/langs";

function Logo() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="18" r="8" fill="#d98b1c" />
      <path d="M2 22h28" stroke="#fff" strokeWidth="2" />
      <path d="M16 3v4M6 8l3 3M26 8l-3 3" stroke="#d98b1c" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 26h6M16 23v6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function isActive(path: string, href: string): boolean {
  if (href === "/") return path === "/";
  // Exact match for parents that have their own child entries.
  if (href === "/patients/") return path === "/patients/" || path.startsWith("/patients/chart");
  return path.startsWith(href);
}

export function Shell({ children }: { children: ReactNode }) {
  const app = useApp();
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const pending = app.outbox.filter((o) => !o.syncedAt);
  const lanPending = pending.filter((o) => o.target === "server").length;
  const netPending = pending.filter((o) => o.target === "internet").length;

  // Register the service worker so the app shell loads with no network.
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  useEffect(() => setOpen(false), [path]);

  const groups = NAV.filter((g) => app.site.modules.includes(g.module));

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`} aria-label={app.t("shell.menu")}>
        <div className="brand">
          <Logo />
          <div>
            <b>{app.t("app.name")}</b>
            <small>{app.site.shortName}</small>
          </div>
        </div>
        <nav className="nav">
          {groups.map((g) => (
            <div key={g.key}>
              <div className="nav-group">{app.t(g.key)}</div>
              {g.items.map((it) => {
                const allowed = can(app.role, it.area);
                return (
                  <Link key={it.href} href={it.href} className={`${isActive(path, it.href) ? "active" : ""} ${allowed ? "" : "locked"}`}>
                    {app.t(it.key)}{allowed ? "" : " 🔒"}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="main">
        <div className="banner">{app.t("shell.synthetic")} · {app.site.name}, {app.site.city}</div>
        <header className="topbar">
          <button className="btn small menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>☰ {app.t("shell.menu")}</button>
          <label>
            {app.t("shell.site")}
            <select value={app.siteId} onChange={(e) => app.setSite(e.target.value as SiteId)}>
              {SITE_LIST.map((s) => (
                <option key={s.id} value={s.id}>{s.shortName} · {s.country} · {s.beds} beds</option>
              ))}
            </select>
          </label>
          <label>
            {app.t("shell.role")}
            <select value={app.role} onChange={(e) => { app.set({ role: e.target.value as Role }); app.log("login", "Session", `Role ${e.target.value}`); }}>
              {ROLES.map((r) => <option key={r} value={r}>{app.t(`role.${r}`)}</option>)}
            </select>
          </label>
          <label>
            {app.t("shell.language")}
            <select value={app.lang} onChange={(e) => app.set({ lang: e.target.value as Lang })}>
              {LANGS.filter((l) => app.site.langs.includes(l.code)).map((l) => (
                <option key={l.code} value={l.code}>{l.native}{l.preview ? ` (${app.t("shell.rtlPreview")})` : ""}</option>
              ))}
            </select>
          </label>
          <label>
            {app.t("shell.display")}
            <select value={app.display} onChange={(e) => app.set({ display: e.target.value as "tx" | "base" })}>
              <option value="tx">{app.t("shell.display.tx")}</option>
              <option value="base">{app.t("shell.display.base", { cur: app.site.baseCurrency })}</option>
            </select>
          </label>

          <div className="conn">
            <button
              className={`pill ${app.lanOnline ? "" : "down"}`}
              onClick={() => app.set({ lanUp: !app.lanUp })}
              title="Click to simulate losing or regaining the connection to the hospital server"
            >
              <span className="dot" /> {app.t("shell.lan")}: {app.lanOnline ? app.t("shell.online") : app.t("shell.offline")}
            </button>
            <button
              className={`pill ${app.internetUp && app.lanOnline ? "" : "down"}`}
              onClick={() => app.set({ internetUp: !app.internetUp })}
              title="Click to simulate the hospital losing or regaining its internet link"
            >
              <span className="dot" /> {app.t("shell.internet")}: {app.internetUp && app.lanOnline ? app.t("shell.online") : app.t("shell.offline")}
            </button>
            <Link href="/sync/" className={`pill ${pending.length ? "pending" : ""}`} style={{ textDecoration: "none", color: "inherit" }}>
              {app.syncing ? app.t("shell.syncing") : pending.length ? app.t("shell.pending", { n: pending.length }) : `✓ ${app.t("shell.allSynced")}`}
              {pending.length && !app.syncing ? <span className="muted small">({lanPending} LAN · {netPending} WAN)</span> : null}
            </Link>
          </div>
        </header>
        <main className="content">{app.ready ? <Suspense>{children}</Suspense> : null}</main>
      </div>

      <div className="toasts" aria-live="polite">
        {app.toasts.map((t) => <div key={t.id} className={`toast ${t.tone}`}>{t.text}</div>)}
      </div>
    </div>
  );
}
