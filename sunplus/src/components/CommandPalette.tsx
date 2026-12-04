"use client";

// Global search: patients and screens from anywhere, by keyboard or touch.
// Opens with Ctrl+K / Cmd+K, with "/" when not typing in a field, or from the
// search box in the header.

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { NAV } from "@/lib/nav";
import { routeEnabled } from "@/lib/sites";
import { can } from "@/lib/rbac";
import { chartHref, useAllPatients } from "@/data/hooks";
import { fullName } from "@/data/people";
import { Icon } from "./icons";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

interface Hit {
  key: string;
  kind: "patient" | "screen";
  label: string;
  sub: string;
  icon: string;
  href: string;
  locked?: boolean;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const app = useApp();
  const t = app.t;
  const router = useRouter();
  const all = useAllPatients();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);

  const hits = useMemo<Hit[]>(() => {
    const n = norm(q.trim());
    const recentIds = app.recent.filter((r) => r.siteId === app.siteId).map((r) => r.id);
    const patients = n
      ? all.filter((p) => [fullName(p), p.mrn, p.phone, p.nationalId ?? ""].some((f) => norm(f).includes(n))).slice(0, 7)
      : recentIds.map((id) => all.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p).slice(0, 5);
    const screens = NAV.flatMap((g) => g.items.filter((it) => routeEnabled(app.site, g.module, it.href)))
      .filter((it) => !n || norm(t(it.key)).includes(n))
      .slice(0, n ? 8 : 6);
    return [
      ...patients.map((p) => ({
        key: `p-${p.id}`, kind: "patient" as const, label: fullName(p), icon: "user",
        sub: `${p.mrn} · ${p.sex === "F" ? t("c.female") : t("c.male")} · ${t("c.years", { n: p.age })}`,
        href: chartHref(p.id), locked: !can(app.role, "patients"),
      })),
      ...screens.map((it) => ({
        key: `s-${it.href}`, kind: "screen" as const, label: t(it.key), icon: it.icon,
        sub: it.href, href: it.href, locked: !can(app.role, it.area),
      })),
    ];
  }, [q, all, app.recent, app.siteId, app.site, app.role, t]);

  if (!open) return null;

  const go = (h: Hit | undefined) => {
    if (!h) return;
    onClose();
    router.push(h.href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); go(hits[sel]); }
    else if (e.key === "Escape") { e.preventDefault(); onClose(); }
  };

  let lastKind = "";
  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div className="palette" role="dialog" aria-modal="true" aria-label={t("shell.search")} onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <div className="palette-input">
          <Icon name="search" />
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            placeholder={t("shell.searchPlaceholder")}
            aria-label={t("shell.search")}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={hits[sel]?.key}
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="palette-list" id="palette-list" role="listbox">
          {hits.length === 0 ? <li className="palette-empty">{t("c.noResults")}</li> : null}
          {hits.map((h, i) => {
            const head = h.kind !== lastKind ? (
              <li key={`${h.kind}-head`} className="palette-head" role="presentation">
                {h.kind === "patient" ? (q ? t("c.patients") : t("shell.recent")) : t("shell.screens")}
              </li>
            ) : null;
            lastKind = h.kind;
            return [
              head,
              <li
                key={h.key}
                id={h.key}
                role="option"
                aria-selected={i === sel}
                className={`palette-item ${i === sel ? "on" : ""}`}
                onMouseEnter={() => setSel(i)}
                onClick={() => go(h)}
              >
                <Icon name={h.icon} />
                <span className="grow">
                  <b>{h.label}</b>
                  <small className={h.kind === "patient" ? "mono" : ""}>{h.kind === "patient" ? h.sub : ""}</small>
                </span>
                {h.locked ? <span className="badge"><Icon name="lock" size={12} /> {t("shell.locked")}</span> : null}
              </li>,
            ];
          })}
        </ul>
        <div className="palette-foot small muted">↑ ↓ · Enter · Esc — {t("shell.searchHint")}</div>
      </div>
    </div>
  );
}
