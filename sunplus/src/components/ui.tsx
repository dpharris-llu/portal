"use client";

// Shared building blocks. Every screen is composed from these so the product
// looks and behaves the same across modules.

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { can, type Area } from "@/lib/rbac";
import { fullName, type Patient } from "@/data/people";
import { chartHref } from "@/data/hooks";

export function PageHeader({ title, subtitle, actions }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {actions ? <div className="row no-print">{actions}</div> : null}
    </div>
  );
}

/**
 * The frame of every screen: checks the role may see this area, writes a
 * "view" entry to the audit trail, and renders the heading.
 */
export function Screen({ area, title, subtitle, actions, children, resource }: {
  area: Area;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  /** Name for the audit trail; defaults to the area. */
  resource?: string;
}) {
  const app = useApp();
  const allowed = can(app.role, area);
  const logged = useRef<string>("");
  const res = resource ?? area;
  useEffect(() => {
    if (!app.ready) return;
    const key = `${app.role}|${res}|${allowed}`;
    if (logged.current === key) return;
    logged.current = key;
    app.log(allowed ? "view" : "denied", res);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.ready, app.role, res, allowed]);

  if (app.ready && !allowed) {
    return (
      <div className="stack">
        <PageHeader title={app.t("shell.denied")} />
        <div className="notice bad">{app.t("shell.deniedBody", { role: app.t(`role.${app.role}`) })}</div>
      </div>
    );
  }
  return (
    <div className="stack" style={{ gap: 0 }}>
      <PageHeader title={title} subtitle={subtitle} actions={actions} />
      <div className="stack">{children}</div>
    </div>
  );
}

export function Card({ title, actions, children, flush, className }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; flush?: boolean; className?: string }) {
  return (
    <section className={`card ${className ?? ""}`}>
      {title || actions ? (
        <div className="card-head">
          {typeof title === "string" ? <h2>{title}</h2> : title}
          {actions ? <div className="row">{actions}</div> : null}
        </div>
      ) : null}
      <div className={`card-body ${flush ? "flush" : ""}`}>{children}</div>
    </section>
  );
}

export function Grid({ cols = 2, children, side }: { cols?: 2 | 3 | 4; children: ReactNode; side?: boolean }) {
  return <div className={`grid ${side ? "g-side" : `g${cols}`}`}>{children}</div>;
}

export type Tone = "ok" | "warn" | "bad" | "info" | "brand" | undefined;

export function Stat({ label, value, hint, tone }: { label: ReactNode; value: ReactNode; hint?: ReactNode; tone?: "ok" | "warn" | "bad" }) {
  return (
    <div className={`card stat ${tone ?? ""}`}>
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      {hint ? <div className="hint">{hint}</div> : null}
    </div>
  );
}

export function Badge({ tone, children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`badge ${tone ?? ""}`}>{children}</span>;
}

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  num?: boolean;
  width?: string | number;
}

export function Table<T>({ columns, rows, onRow, empty, foot, rowKey }: {
  columns: Column<T>[];
  rows: T[];
  onRow?: (row: T) => void;
  empty?: ReactNode;
  foot?: ReactNode;
  rowKey?: (row: T, i: number) => string;
}) {
  const app = useApp();
  return (
    <div className="table-wrap">
      <table className="t">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.num ? "num" : undefined} style={c.width ? { width: c.width } : undefined}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="muted">{empty ?? app.t("c.noResults")}</td></tr>
          ) : rows.map((r, i) => (
            <tr key={rowKey ? rowKey(r, i) : i} className={onRow ? "clickable" : undefined} onClick={onRow ? () => onRow(r) : undefined}>
              {columns.map((c) => (
                <td key={c.key} className={c.num ? "num" : undefined}>{c.render(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot ? <tfoot>{foot}</tfoot> : null}
      </table>
    </div>
  );
}

export function Button({ children, onClick, variant, small, type = "button", disabled, title }: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "danger";
  small?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button type={type} title={title} disabled={disabled} className={`btn ${variant ?? ""} ${small ? "small" : ""}`} onClick={onClick}>
      {children}
    </button>
  );
}

export function LinkButton({ href, children, variant, small }: { href: string; children: ReactNode; variant?: "primary"; small?: boolean }) {
  return <Link href={href} className={`btn ${variant ?? ""} ${small ? "small" : ""}`}>{children}</Link>;
}

export function Field({ label, children, hint }: { label: ReactNode; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint ? <small className="muted">{hint}</small> : null}
    </label>
  );
}

export function Tabs<K extends string>({ tabs, value, onChange }: { tabs: { key: K; label: ReactNode }[]; value: K; onChange: (k: K) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.key} role="tab" aria-selected={t.key === value} className={t.key === value ? "on" : ""} onClick={() => onChange(t.key)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Bar({ value, max = 100, tone }: { value: number; max?: number; tone?: "warn" | "bad" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return <div className={`bar ${tone ?? ""}`}><i style={{ width: `${pct}%` }} /></div>;
}

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
}

/** The identity strip shown at the top of any screen about one patient. */
export function PatientBanner({ p, extra }: { p: Patient; extra?: ReactNode }) {
  const app = useApp();
  const { touchPatient } = app;
  // Opening a patient adds them to the recent list in the header and search.
  useEffect(() => { touchPatient(p.id); }, [p.id, touchPatient]);
  const name = fullName(p);
  return (
    <div className="patient-banner">
      <div className="avatar" aria-hidden>{initials(name)}</div>
      <div>
        <div style={{ fontWeight: 650, fontSize: 16 }}>
          <Link href={chartHref(p.id)}>{name}</Link>
        </div>
        <div className="small muted">
          <span className="mono">{p.mrn}</span> · {p.sex === "F" ? app.t("c.female") : app.t("c.male")} · {app.t("c.years", { n: p.age })} · {app.date(p.birthDate)} · {p.bloodGroup}
        </div>
      </div>
      <div className="small"><span className="muted">{app.t("c.payer")}:</span> {p.payer}</div>
      <div className="row">
        {p.allergies.length ? p.allergies.map((a) => <span key={a} className="allergy">⚠ {a}</span>) : <Badge tone="ok">NKDA</Badge>}
      </div>
      {extra ? <div style={{ marginInlineStart: "auto" }}>{extra}</div> : null}
    </div>
  );
}

/** Save/sign bar that stays visible at the bottom of a long form. */
export function StickyBar({ children }: { children: ReactNode }) {
  return <div className="sticky-bar no-print">{children}</div>;
}

/** Tiny SVG sparkline for trends (vitals, KPIs). */
export function Sparkline({ values, width = 120, height = 32, color = "var(--brand)" }: { values: number[]; width?: number; height?: number; color?: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * (width - 4) + 2},${height - 2 - ((v - min) / span) * (height - 4)}`).join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" points={pts} />
    </svg>
  );
}

/** Simple vertical bar chart with labels underneath. */
export function Bars({ data, format }: { data: { label: string; value: number; tone?: "warn" | "bad" }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="chart-bars">
      {data.map((d) => (
        <div key={d.label} title={`${d.label}: ${format ? format(d.value) : d.value}`}>
          <small className="muted" style={{ fontSize: 10.5 }}>{format ? format(d.value) : d.value}</small>
          <i style={{ height: `${(d.value / max) * 100}%`, background: d.tone === "bad" ? "var(--bad)" : d.tone === "warn" ? "var(--warn-line)" : undefined }} />
          <span>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
