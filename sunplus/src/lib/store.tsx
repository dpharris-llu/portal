"use client";

// Client state for the prototype. In production the source of truth is the
// hospital server's PostgreSQL database; each device keeps a local replica
// (IndexedDB) and an outbox of changes. Here everything lives in
// localStorage so the prototype runs from static files with no backend.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/i18n/langs";
import { langInfo } from "@/i18n/langs";
import { translate, type Vars } from "@/i18n";
import { SITES, type SiteId, type SiteProfile } from "./sites";
import type { Role } from "./rbac";
import { convert, formatMoney, type CurrencyCode, type Money } from "./money";

/**
 * Where a change has to go.
 * - "server": from this device to the hospital's own server over the LAN.
 * - "internet": from the hospital server to an outside system (PhilHealth
 *   eClaims, DHIS2, off-site backup, a telemedicine partner).
 */
export type SyncTarget = "server" | "internet";

export interface OutboxItem {
  id: string;
  at: string; // ISO time the change was made
  target: SyncTarget;
  kind: string; // e.g. "Patient", "Payment", "Claim"
  summary: string;
  user: string;
  syncedAt?: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  user: string;
  role: Role;
  action: "view" | "create" | "update" | "print" | "export" | "denied" | "sync" | "login";
  resource: string;
  detail?: string;
}

export interface Toast {
  id: string;
  text: string;
  tone: "ok" | "warn";
  /** Optional action shown on the toast, e.g. Undo. */
  action?: { label: string; run: () => void };
}

export type Theme = "auto" | "light" | "dark" | "contrast";
export type Density = "comfortable" | "compact";

type Records = Record<string, unknown[]>;

interface Persisted {
  lang: Lang;
  siteId: SiteId;
  role: Role;
  userName: string;
  display: "tx" | "base";
  lanUp: boolean;
  internetUp: boolean;
  outbox: OutboxItem[];
  audit: AuditEntry[];
  records: Records;
  theme: Theme;
  density: Density;
  /** Patients opened recently on this device, most recent first, per site. */
  recent: { siteId: SiteId; id: string }[];
  /** Navigation groups the user has collapsed. */
  collapsed: string[];
  /** Product areas the user has opened in the menu (the current page's area always opens). */
  openAreas: string[];
  /** Sidebar shrunk to icons only. */
  mini: boolean;
}

const KEY = "sunplus.v1";

const DEFAULTS: Persisted = {
  lang: "en",
  siteId: "manila",
  role: "admin",
  userName: "Dr. Grace Villanueva",
  display: "tx",
  lanUp: true,
  internetUp: true,
  outbox: [],
  audit: [],
  records: {},
  theme: "auto",
  density: "comfortable",
  recent: [],
  collapsed: [],
  openAreas: [],
  mini: false,
};

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    /* storage blocked: run with defaults */
  }
  return DEFAULTS;
}

let seq = 0;
export function uid(prefix = "id"): string {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

interface AppState extends Persisted {
  ready: boolean;
  site: SiteProfile;
  dir: "ltr" | "rtl";
  locale: string;
  /** True when this device's browser says it is online. */
  browserOnline: boolean;
  /** Effective: can this device reach the hospital server? */
  lanOnline: boolean;
  syncing: boolean;
  toasts: Toast[];
  t: (key: string, vars?: Vars) => string;
  money: (m: Money) => string;
  /** Format in the site's base currency regardless of display mode. */
  moneyBase: (m: Money) => string;
  date: (iso: string, opts?: Intl.DateTimeFormatOptions) => string;
  num: (n: number, opts?: Intl.NumberFormatOptions) => string;
  set: (patch: Partial<Persisted>) => void;
  setSite: (id: SiteId) => void;
  /**
   * Save a record created on a screen. It is stored locally at once, queued
   * for sync, and written to the audit trail. Returns the stored record.
   */
  save: <T extends object>(collection: string, record: T, opts: { kind: string; summary: string; target?: SyncTarget }) => T & { id: string };
  list: <T>(collection: string) => T[];
  audit: AuditEntry[];
  log: (action: AuditEntry["action"], resource: string, detail?: string) => void;
  syncNow: () => void;
  toast: (text: string, tone?: Toast["tone"], action?: Toast["action"], ms?: number) => void;
  dismissToast: (id: string) => void;
  /** Remember a patient as recently opened on this device. */
  touchPatient: (id: string) => void;
  /** Resolved theme after applying "auto". */
  dark: boolean;
}

const Ctx = createContext<AppState | null>(null);

/** One shared empty list, so screens that memoise on list() stay stable. */
const EMPTY: unknown[] = [];

export function AppProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Persisted>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [browserOnline, setBrowserOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    // Read persisted state after mount so server-rendered HTML matches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setP(load());
    setReady(true);
    setBrowserOnline(navigator.onLine);
    const on = () => setBrowserOnline(true);
    const off = () => setBrowserOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* quota or blocked storage: keep in memory */
    }
  }, [p, ready]);

  const site = SITES[p.siteId] ?? SITES.manila;
  const info = langInfo(p.lang);
  const locale = `${p.lang}-${site.countryCode}`;

  useEffect(() => {
    document.documentElement.lang = p.lang;
    document.documentElement.dir = info.dir;
  }, [p.lang, info.dir]);

  const set = useCallback((patch: Partial<Persisted>) => setP((s) => ({ ...s, ...patch })), []);

  const dismissToast = useCallback((id: string) => setToasts((ts) => ts.filter((x) => x.id !== id)), []);
  const toast = useCallback((text: string, tone: Toast["tone"] = "ok", action?: Toast["action"], ms = 4200) => {
    const id = uid("t");
    setToasts((ts) => [...ts, { id, text, tone, action }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), ms);
  }, []);

  const touchPatient = useCallback((id: string) => {
    setP((s) => {
      if (s.recent[0]?.id === id && s.recent[0]?.siteId === s.siteId) return s;
      const rest = s.recent.filter((r) => !(r.id === id && r.siteId === s.siteId));
      return { ...s, recent: [{ siteId: s.siteId, id }, ...rest].slice(0, 12) };
    });
  }, []);

  // Night mode: follow the device unless the user picked one.
  const [systemDark, setSystemDark] = useState(false);
  const [systemContrast, setSystemContrast] = useState(false);
  useEffect(() => {
    const watch = (query: string, set: (v: boolean) => void) => {
      const mq = window.matchMedia?.(query);
      if (!mq) return () => undefined;
      set(mq.matches);
      const on = (e: MediaQueryListEvent) => set(e.matches);
      mq.addEventListener?.("change", on);
      return () => mq.removeEventListener?.("change", on);
    };
    const a = watch("(prefers-color-scheme: dark)", setSystemDark);
    const b = watch("(prefers-contrast: more)", setSystemContrast);
    return () => { a(); b(); };
  }, []);
  // Auto follows the device: high contrast if it asks for more contrast, else night or day.
  const resolved = p.theme === "auto" ? (systemContrast ? "contrast" : systemDark ? "dark" : "light") : p.theme;
  const dark = resolved === "dark";
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.density = p.density;
  }, [resolved, p.density]);

  const t = useCallback((key: string, vars?: Vars) => translate(p.lang, key, vars), [p.lang]);

  const lanOnline = p.lanUp && browserOnline;

  const log = useCallback(
    (action: AuditEntry["action"], resource: string, detail?: string) =>
      setP((s) => ({
        ...s,
        audit: [{ id: uid("a"), at: new Date().toISOString(), user: s.userName, role: s.role, action, resource, detail }, ...s.audit].slice(0, 500),
      })),
    [],
  );

  const pRef = useRef(p);
  pRef.current = p;
  const lanRef = useRef(lanOnline);
  lanRef.current = lanOnline;

  const save = useCallback(
    <T extends object>(collection: string, record: T, opts: { kind: string; summary: string; target?: SyncTarget }) => {
      const s = pRef.current;
      const withId = { id: uid(collection.slice(0, 3)), ...record } as T & { id: string };
      const now = new Date().toISOString();
      const target = opts.target ?? "server";
      // A change made while the server is reachable is written straight
      // through; an internet-bound item always queues on the server.
      const syncedAt = target === "server" && lanRef.current ? now : undefined;
      const item: OutboxItem = { id: uid("o"), at: now, target, kind: opts.kind, summary: opts.summary, user: s.userName, syncedAt };
      setP((cur) => ({
        ...cur,
        records: { ...cur.records, [collection]: [withId, ...(cur.records[collection] ?? [])] },
        outbox: [item, ...cur.outbox].slice(0, 300),
        audit: [{ id: uid("a"), at: now, user: cur.userName, role: cur.role, action: "create" as const, resource: opts.kind, detail: opts.summary }, ...cur.audit].slice(0, 500),
      }));
      if (target === "internet") toast(translate(s.lang, "shell.queuedInternet"), "warn");
      else if (syncedAt) toast(translate(s.lang, "shell.savedServer"));
      else toast(translate(s.lang, "shell.savedLocal"), "warn");
      return withId;
    },
    [toast],
  );

  const list = useCallback(<T,>(collection: string) => (p.records[collection] ?? EMPTY) as T[], [p.records]);

  const syncNow = useCallback(() => {
    const s = pRef.current;
    const canLan = s.lanUp && navigator.onLine;
    const canNet = canLan && s.internetUp;
    const due = s.outbox.filter((o) => !o.syncedAt && (o.target === "server" ? canLan : canNet));
    if (!due.length) return;
    setSyncing(true);
    // Simulated transfer time. Production sync sends batches of changes with
    // their version vectors and applies the server's merge result.
    setTimeout(() => {
      const now = new Date().toISOString();
      const ids = new Set(due.map((d) => d.id));
      setP((cur) => ({
        ...cur,
        outbox: cur.outbox.map((o) => (ids.has(o.id) ? { ...o, syncedAt: now } : o)),
        audit: [{ id: uid("a"), at: now, user: cur.userName, role: cur.role, action: "sync" as const, resource: "Outbox", detail: `${due.length} change(s)` }, ...cur.audit].slice(0, 500),
      }));
      setSyncing(false);
    }, 1200);
  }, []);

  // Sync automatically whenever a link comes back.
  const pendingDue = p.outbox.some((o) => !o.syncedAt && (o.target === "server" ? lanOnline : lanOnline && p.internetUp));
  useEffect(() => {
    if (ready && pendingDue && !syncing) {
      const h = setTimeout(syncNow, 1500);
      return () => clearTimeout(h);
    }
  }, [ready, pendingDue, syncing, syncNow]);

  const money = useCallback(
    (m: Money) => {
      const shown = p.display === "base" ? convert(m, site.baseCurrency) : m;
      return formatMoney(shown, locale);
    },
    [p.display, site.baseCurrency, locale],
  );
  const moneyBase = useCallback((m: Money) => formatMoney(convert(m, site.baseCurrency), locale), [site.baseCurrency, locale]);
  const date = useCallback(
    (iso: string, opts?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, opts ?? { dateStyle: "medium", timeZone: site.timeZone }).format(new Date(iso)),
    [locale, site.timeZone],
  );
  const num = useCallback((n: number, opts?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, opts).format(n), [locale]);

  const setSite = useCallback(
    (id: SiteId) => {
      const next = SITES[id];
      setP((s) => ({ ...s, siteId: id, lang: next.langs.includes(s.lang) ? s.lang : next.defaultLang }));
    },
    [],
  );

  const value: AppState = useMemo(
    () => ({
      ...p,
      ready, site, dir: info.dir, locale, browserOnline, lanOnline, syncing, toasts,
      t, money, moneyBase, date, num, set, setSite, save, list, log, syncNow, toast, dismissToast, touchPatient, dark,
    }),
    [p, ready, site, info.dir, locale, browserOnline, lanOnline, syncing, toasts, t, money, moneyBase, date, num, set, setSite, save, list, log, syncNow, toast, dismissToast, touchPatient, dark],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp outside AppProvider");
  return v;
}

export type { CurrencyCode };
