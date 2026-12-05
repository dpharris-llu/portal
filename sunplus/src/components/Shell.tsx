"use client";

// The application frame: role-based sidebar, a compact header (global search,
// recent patients, one connection indicator, user menu), a bottom bar on
// phones, and toasts. Demo-only controls (site, role) live in the user menu,
// not in the header, because a real installation fixes the site and takes
// the role from the login.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useApp } from "@/lib/store";
import { allItems, FAMILIES, HOME, NAV, ROLE_FAVOURITES, siteItems, type NavItem } from "@/lib/nav";
import { can, ROLES, type Role } from "@/lib/rbac";
import { SITE_LIST, type SiteId } from "@/lib/sites";
import { LANGS, langInfo } from "@/i18n/langs";
import { chartHref, useAllPatients } from "@/data/hooks";
import { fullName } from "@/data/people";
import { CommandPalette } from "./CommandPalette";
import { Icon } from "./icons";

/**
 * Draft Elevate mark (placeholder until a designer finalizes it): a sunrise
 * over a hill, with a path climbing to a subtle cross at the summit and a
 * leaf where the path begins. Drawn for the dark sidebar: the hill is light
 * and the path is cut out in the sidebar color.
 */
function Logo() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4.2 17.5 A11.8 11.8 0 0 1 27.8 17.5" stroke="var(--gold)" strokeWidth="2.4" />
      <path d="M2.5 28 C8.5 26.5 10.5 11.5 16 10.5 C21.5 11.5 23.5 26.5 29.5 28 Z" fill="#ffffff" />
      <path d="M15.2 28 C14.8 24.6 18.4 23.4 17.9 20.4 C17.5 18 15.4 17.4 16 14.8" stroke="var(--side)" strokeWidth="1.9" />
      <path d="M14.1 16.5 H18.1" stroke="var(--side)" strokeWidth="1.7" />
      <path d="M15.2 27.4 C12.6 27.6 10.6 26 10.2 23.4 C12.8 23.2 14.8 24.8 15.2 27.4 Z" fill="var(--green)" />
    </svg>
  );
}

function isActive(path: string, href: string): boolean {
  if (href === "/") return path === "/";
  if (href === "/patients/") return path === "/patients/";
  if (href === "/opd/") return path === "/opd/" || path.startsWith("/opd/consult");
  if (href === "/settings/") return path === "/settings/";
  return path.startsWith(href);
}

/** A small popover that closes on outside click or Escape. */
function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  return { open, setOpen, ref };
}

export function Shell({ children }: { children: ReactNode }) {
  const app = useApp();
  const t = app.t;
  const path = usePathname() || "/";
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const conn = usePopover();
  const user = usePopover();
  const langPop = usePopover();
  const all = useAllPatients();

  const pending = app.outbox.filter((o) => !o.syncedAt);
  const netUp = app.internetUp && app.lanOnline;
  const healthy = app.lanOnline && netUp;

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  useEffect(() => { setDrawer(false); conn.setOpen(false); user.setOpen(false); langPop.setOpen(false); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ctrl+K / Cmd+K anywhere, or "/" when not typing, opens search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); setPalette(true); }
      else if (e.key === "/" && !typing) { e.preventDefault(); setPalette(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Workspace: only what the role can open, among this site's screens.
  const allowed = (items: NavItem[]) => siteItems(app.site, items).filter((it) => can(app.role, it.area));
  const allowedGroups = NAV.map((g) => ({ ...g, items: allowed(g.items) }));
  const homeAllowed = allowed([HOME]).length > 0;
  const allAllowed = [...(homeAllowed ? [HOME] : []), ...allowedGroups.flatMap((g) => g.items)];
  const byHref = new Map(allItems().map((it) => [it.href, it]));
  const favourites = (ROLE_FAVOURITES[app.role] ?? [])
    .map((h) => byHref.get(h))
    .filter((it): it is NavItem => !!it && allAllowed.includes(it));
  // Pinned screens appear once, under "Your work", not again in their area.
  const groups = allowedGroups
    .map((g) => ({ ...g, items: g.items.filter((it) => !favourites.includes(it)) }))
    // Areas with no screens yet are shown as planned, to administrators only.
    .filter((g) => g.items.length || (app.role === "admin" && !NAV.find((x) => x.key === g.key)?.items.length));
  const showHome = homeAllowed && !favourites.includes(HOME);
  // Phone bar: search already covers patient search.
  const barItems = favourites.filter((it) => it.href !== "/patients/").slice(0, 3);

  const recent = app.recent
    .filter((r) => r.siteId === app.siteId)
    .map((r) => all.find((p) => p.id === r.id))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .slice(0, 3);

  const toggleArea = (key: string) =>
    app.set({ openAreas: app.openAreas.includes(key) ? app.openAreas.filter((k) => k !== key) : [...app.openAreas, key] });

  const navLink = (it: NavItem) => (
    <Link key={it.href} href={it.href} className={isActive(path, it.href) ? "active" : ""} title={app.mini ? t(it.key) : undefined}>
      <Icon name={it.icon} />
      <span className="nav-label">{t(it.key)}</span>
    </Link>
  );

  return (
    <div className={`shell ${app.mini ? "mini" : ""}`}>
      <aside className={`sidebar ${drawer ? "open" : ""}`} aria-label={t("shell.menu")}>
        <div className="brand">
          <Logo />
          <div className="nav-label">
            <b>{t("app.name")}</b>
            <small>{app.site.shortName}</small>
          </div>
        </div>
        <nav className="nav">
          {favourites.length ? (
            <div>
              <div className="nav-group static"><span className="nav-label">{t("shell.yourWork")}</span></div>
              {favourites.map(navLink)}
            </div>
          ) : null}
          {showHome ? <div style={{ marginBlockStart: favourites.length ? 8 : 0 }}>{navLink(HOME)}</div> : null}
          {FAMILIES.map((f) => {
            const areas = groups.filter((g) => g.family === f.id);
            if (!areas.length) return null;
            return (
              <div key={f.id} className="nav-fam">
                <div className="nav-family"><span className="nav-label">{t(f.key)}</span></div>
                {areas.map((g) => {
                  const planned = g.items.length === 0;
                  const active = g.items.some((it) => isActive(path, it.href));
                  const open = active || app.openAreas.includes(g.key);
                  if (planned) {
                    return (
                      <div key={g.key} className="nav-group planned" title={t("shell.plannedHint")}>
                        <span className="nav-label">{t(g.key)}</span>
                        <span className="nav-label nav-planned">{t("shell.planned")}</span>
                      </div>
                    );
                  }
                  return (
                    <div key={g.key}>
                      <button className={`nav-group ${active ? "has-active" : ""}`} aria-expanded={open} onClick={() => toggleArea(g.key)}>
                        <span className="nav-label">{t(g.key)}</span>
                        <span className="nav-label nav-count">{g.items.length}</span>
                        <Icon name="chevron" size={14} className={`nav-chev ${open ? "down" : ""}`} />
                      </button>
                      {open || app.mini ? g.items.map(navLink) : null}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </nav>
        <button className="nav-mini-toggle" onClick={() => app.set({ mini: !app.mini })} aria-label={app.mini ? t("shell.expand") : t("shell.collapse")}>
          <Icon name="sidebar" /> <span className="nav-label">{t("shell.collapse")}</span>
        </button>
      </aside>
      {drawer ? <div className="scrim" onClick={() => setDrawer(false)} /> : null}

      <div className="main">
        <div className="banner">{t("shell.synthetic")} · {app.site.name}, {app.site.city}</div>
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setDrawer((o) => !o)} aria-expanded={drawer} aria-label={t("shell.menu")}>
            <Icon name="menu" size={20} />
          </button>

          <button className="searchbox" onClick={() => setPalette(true)} aria-label={t("shell.search")}>
            <Icon name="search" />
            <span className="grow ellipsis">{t("shell.searchPlaceholder")}</span>
            <kbd>/</kbd>
          </button>

          {recent.length ? (
            <div className="recent" aria-label={t("shell.recent")}>
              {recent.map((p) => (
                <Link key={p.id} href={chartHref(p.id)} className="recent-chip" title={`${fullName(p)} · ${p.mrn}`}>
                  {fullName(p)}
                </Link>
              ))}
            </div>
          ) : null}

          <div className="top-right">
            {/* Language sits in the header, marked with the 文A glyph and the
                current language's own name, so someone who cannot read the
                current language can still find it. */}
            <div className="pop-wrap" ref={langPop.ref}>
              <button
                className="lang-btn"
                onClick={() => langPop.setOpen((o) => !o)}
                aria-expanded={langPop.open}
                aria-haspopup="listbox"
                aria-label={`${t("shell.language")}: ${langInfo(app.lang).native}`}
                title={t("shell.language")}
              >
                <Icon name="language" size={20} />
                <span className="lang-name">{langInfo(app.lang).native}</span>
                <span className="lang-code">{app.lang.toUpperCase()}</span>
              </button>
              {langPop.open ? (
                <ul className="popover lang-pop" role="listbox" aria-label={t("shell.language")}>
                  {LANGS.filter((l) => app.site.langs.includes(l.code)).map((l) => (
                    <li key={l.code} role="option" aria-selected={l.code === app.lang} lang={l.code} dir={l.dir}>
                      <button
                        className={l.code === app.lang ? "on" : ""}
                        onClick={() => { app.set({ lang: l.code }); langPop.setOpen(false); }}
                      >
                        <span className="grow">{l.native}</span>
                        {l.preview ? <small className="muted">{t("shell.rtlPreview")}</small> : null}
                        {l.code === app.lang ? <Icon name="check" size={16} /> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="pop-wrap" ref={conn.ref}>
              <button
                className={`pill ${healthy ? "" : "down"} ${pending.length ? "pending" : ""}`}
                onClick={() => conn.setOpen((o) => !o)}
                aria-expanded={conn.open}
              >
                <span className="dot" />
                <span className="pill-text">
                  {app.syncing ? t("shell.syncing")
                    : !app.lanOnline ? t("shell.offline")
                    : !netUp ? t("shell.noInternet")
                    : pending.length ? t("shell.pending", { n: pending.length })
                    : t("shell.online")}
                </span>
                {pending.length && !app.syncing ? <span className="count">{pending.length}</span> : null}
              </button>
              {conn.open ? (
                <div className="popover" role="dialog" aria-label={t("shell.connection")}>
                  <h3>{t("shell.connection")}</h3>
                  <div className="conn-row">
                    <Icon name="server" />
                    <span className="grow">{t("shell.lan")}<br /><small className={app.lanOnline ? "ok-text" : "bad-text"}>{app.lanOnline ? t("shell.online") : t("shell.offline")}</small></span>
                    <label className="switch" title={t("shell.simulate")}>
                      <input type="checkbox" checked={app.lanUp} onChange={() => app.set({ lanUp: !app.lanUp })} />
                      <i />
                    </label>
                  </div>
                  <div className="conn-row">
                    <Icon name="wifi" />
                    <span className="grow">{t("shell.internet")}<br /><small className={netUp ? "ok-text" : "bad-text"}>{netUp ? t("shell.online") : t("shell.offline")}</small></span>
                    <label className="switch" title={t("shell.simulate")}>
                      <input type="checkbox" checked={app.internetUp} onChange={() => app.set({ internetUp: !app.internetUp })} />
                      <i />
                    </label>
                  </div>
                  <p className="small muted" style={{ margin: "8px 0" }}>{t("shell.simulate")}</p>
                  <div className="spread">
                    <span className="small">{pending.length ? t("shell.pending", { n: pending.length }) : `✓ ${t("shell.allSynced")}`}</span>
                    <Link href="/sync/" className="small">{t("shell.openSync")}</Link>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="pop-wrap" ref={user.ref}>
              <button className="user-btn" onClick={() => user.setOpen((o) => !o)} aria-expanded={user.open} aria-label={t("shell.userMenu")}>
                <span className="avatar sm" aria-hidden>{app.userName.replace(/^Dr\.\s*/, "").split(" ").map((s) => s[0]).slice(0, 2).join("")}</span>
                <span className="user-text"><b>{app.userName}</b><small>{t(`role.${app.role}`)}</small></span>
              </button>
              {user.open ? (
                <div className="popover user-pop" role="dialog" aria-label={t("shell.userMenu")}>
                  <h3>{t("shell.preferences")}</h3>
                  <label className="pref">{t("shell.display")}
                    <select className="select" value={app.display} onChange={(e) => app.set({ display: e.target.value as "tx" | "base" })}>
                      <option value="tx">{t("shell.display.tx")}</option>
                      <option value="base">{t("shell.display.base", { cur: app.site.baseCurrency })}</option>
                    </select>
                  </label>
                  <div className="pref">{t("shell.theme")}
                    <div className="seg" role="group">
                      {(["auto", "light", "dark", "contrast"] as const).map((v) => (
                        <button key={v} className={app.theme === v ? "on" : ""} aria-pressed={app.theme === v} onClick={() => app.set({ theme: v })}>{t(`shell.theme.${v}`)}</button>
                      ))}
                    </div>
                  </div>
                  <div className="pref">{t("shell.density")}
                    <div className="seg" role="group">
                      {(["comfortable", "compact"] as const).map((v) => (
                        <button key={v} className={app.density === v ? "on" : ""} aria-pressed={app.density === v} onClick={() => app.set({ density: v })}>{t(`shell.density.${v}`)}</button>
                      ))}
                    </div>
                  </div>
                  <h3 className="demo-head">{t("shell.demo")}</h3>
                  <label className="pref">{t("shell.site")}
                    <select className="select" value={app.siteId} onChange={(e) => app.setSite(e.target.value as SiteId)}>
                      {SITE_LIST.map((s) => <option key={s.id} value={s.id}>{s.archetype} · {t(`arch.${s.archetype}`)} · {s.shortName}, {s.country}</option>)}
                    </select>
                  </label>
                  <label className="pref">{t("shell.role")}
                    <select className="select" value={app.role} onChange={(e) => { app.set({ role: e.target.value as Role }); app.log("login", "Session", `Role ${e.target.value}`); router.push(ROLE_FAVOURITES[e.target.value]?.[0] ?? "/"); }}>
                      {ROLES.map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}
                    </select>
                  </label>
                  <p className="small muted" style={{ margin: "6px 0 0" }}>{t("shell.demoNote")}</p>
                </div>
              ) : null}
            </div>
          </div>
        </header>
        <main className="content">{app.ready ? <Suspense>{children}</Suspense> : null}</main>
      </div>

      {/* Phone: the role's everyday screens one tap away. */}
      <nav className="bottombar" aria-label={t("shell.yourWork")}>
        {barItems.map((it) => (
          <Link key={it.href} href={it.href} className={isActive(path, it.href) ? "active" : ""}>
            <Icon name={it.icon} size={22} />
            <span>{t(it.key)}</span>
          </Link>
        ))}
        <button onClick={() => setPalette(true)}><Icon name="search" size={22} /><span>{t("c.search")}</span></button>
        <button onClick={() => setDrawer(true)}><Icon name="menu" size={22} /><span>{t("shell.more")}</span></button>
      </nav>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />

      <div className="toasts" aria-live="polite">
        {app.toasts.map((x) => (
          <div key={x.id} className={`toast ${x.tone}`}>
            <span className="grow">{x.text}</span>
            {x.action ? (
              <button className="toast-action" onClick={() => { x.action!.run(); app.dismissToast(x.id); }}>
                {x.action.label}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
