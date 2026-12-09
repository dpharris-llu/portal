"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { ARCHETYPES } from "@/lib/sites";
import { Badge, Button, Card, Field, Grid, PatientBanner, Screen, Stat, Table, type Tone } from "@/components/ui";
import { radOrders, type Modality, type RadOrder, type RadStatus } from "@/data/ancillary";
import { fullName } from "@/data/people";
import { useAllPatients } from "@/data/hooks";

const STATUS_TONE: Record<RadStatus, Tone> = { scheduled: undefined, arrived: "info", acquired: "warn", reported: "ok" };

/** Inline placeholder for the image viewer; production embeds a DICOM web viewer. */
function ViewerPlaceholder({ label, modality }: { label: string; modality: Modality }) {
  return (
    <svg viewBox="0 0 320 220" role="img" aria-label={label} style={{ width: "100%", background: "#1d1f1e", borderRadius: 8 }}>
      <rect x="10" y="10" width="300" height="200" fill="#2a2d2b" stroke="#555" strokeDasharray="4 4" />
      {modality === "XR" ? (
        <g fill="none" stroke="#777" strokeWidth="2"><ellipse cx="125" cy="110" rx="38" ry="65" /><ellipse cx="195" cy="110" rx="38" ry="65" /><path d="M160 40v140" /></g>
      ) : modality === "US" ? (
        <path d="M160 30 L60 190 A140 140 0 0 0 260 190 Z" fill="#3a3d3b" stroke="#777" />
      ) : (
        <g fill="none" stroke="#777" strokeWidth="2"><circle cx="160" cy="110" r="75" /><circle cx="160" cy="110" r="55" /></g>
      )}
      <text x="160" y="205" fill="#bbb" fontSize="11" textAnchor="middle">{label}</text>
      <text x="18" y="26" fill="#9a9" fontSize="10">{modality}</text>
    </svg>
  );
}

/** Radiology worklist, acquisition tracking and structured reporting. Images live in PACS. */
export default function Radiology() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const base = useMemo(() => radOrders(app.siteId), [app.siteId]);
  const [edits, setEdits] = useState<Record<string, RadStatus>>({});
  const orders = base.map((o) => ({ ...o, status: edits[`${app.siteId}:${o.id}`] ?? o.status }));
  const [mod, setMod] = useState<Modality | "all">("all");
  const [selId, setSelId] = useState(orders.find((o) => o.status === "acquired")?.id ?? orders[0]?.id ?? "");
  const [findings, setFindings] = useState("");
  const [impression, setImpression] = useState("");
  const [critical, setCritical] = useState(false);
  const sel = orders.find((o) => o.id === selId);
  const selP = sel ? all.find((p) => p.id === sel.patientId) : undefined;
  const mods = Array.from(new Set(base.map((o) => o.modality)));
  const rows = orders.filter((o) => mod === "all" || o.modality === mod);

  const setStatus = (id: string, s: RadStatus) => setEdits((e) => ({ ...e, [`${app.siteId}:${id}`]: s }));
  const next: Partial<Record<RadStatus, RadStatus>> = { scheduled: "arrived", arrived: "acquired" };

  const sign = () => {
    if (!sel || !selP) return;
    setStatus(sel.id, "reported");
    app.save("radReports", { siteId: app.siteId, orderId: sel.id, accession: sel.accession, findings, impression, critical }, {
      kind: "Radiology report",
      summary: `${sel.modality} ${sel.exam} · ${fullName(selP)} · ${sel.accession}`,
    });
    setFindings(""); setImpression(""); setCritical(false);
  };

  const count = (s: RadStatus) => orders.filter((o) => o.status === s).length;

  return (
    <Screen area="radiology" resource="Radiology worklist" title={t("nav.radiology")} subtitle={t("rad.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("rad.st.scheduled")} value={count("scheduled")} />
        <Stat label={t("rad.st.arrived")} value={count("arrived")} />
        <Stat label={t("rad.toReport")} value={count("acquired")} tone={count("acquired") ? "warn" : undefined} />
        <Stat label={t("rad.st.reported")} value={count("reported")} tone="ok" />
      </Grid>
      {!ARCHETYPES[app.site.archetype].ct ? <div className="notice small">{t("rad.smallSite")}</div> : null}
      <Grid side>
        <Card flush title={t("rad.worklist")} actions={
          <select className="select" value={mod} onChange={(e) => setMod(e.target.value as Modality | "all")} style={{ width: "auto" }}>
            <option value="all">{t("c.all")}</option>
            {mods.map((m) => <option key={m} value={m}>{t(`rad.mod.${m}`)}</option>)}
          </select>
        }>
          <Table<RadOrder>
            rows={rows}
            rowKey={(o) => o.id}
            onRow={(o) => setSelId(o.id)}
            columns={[
              { key: "acc", header: t("rad.accession"), render: (o) => <span className="mono" style={{ fontWeight: o.id === selId ? 700 : undefined }}>{o.accession}</span> },
              { key: "pt", header: t("c.patient"), render: (o) => { const p = all.find((x) => x.id === o.patientId); return p ? fullName(p) : o.patientId; } },
              { key: "mod", header: t("rad.modality"), render: (o) => <Badge tone="info">{o.modality}</Badge> },
              { key: "exam", header: t("rad.exam"), render: (o) => o.exam },
              { key: "pri", header: t("c.priority"), render: (o) => o.priority === "urgent" ? <Badge tone="bad">{t("c.urgent")}</Badge> : <Badge>{t("c.routine")}</Badge> },
              { key: "st", header: t("c.status"), render: (o) => <Badge tone={STATUS_TONE[o.status]}>{t(`rad.st.${o.status}`)}</Badge> },
              { key: "time", header: t("c.time"), render: (o) => app.date(o.at, { timeStyle: "short", timeZone: app.site.timeZone }) },
            ]}
          />
        </Card>
        <Card title={t("rad.report")}>
          {sel && selP ? (
            <div className="stack">
              <PatientBanner p={selP} />
              <dl className="kv">
                <dt>{t("rad.exam")}</dt><dd>{t(`rad.mod.${sel.modality}`)} · {sel.exam}</dd>
                <dt>{t("rad.indication")}</dt><dd>{sel.indication}</dd>
                <dt>{t("rad.accession")}</dt><dd className="mono">{sel.accession}</dd>
              </dl>
              <ViewerPlaceholder modality={sel.modality} label={t("rad.viewer")} />
              {next[sel.status] ? (
                <Button variant="primary" onClick={() => setStatus(sel.id, next[sel.status]!)}>{sel.status === "scheduled" ? t("rad.markArrived") : t("rad.markAcquired")}</Button>
              ) : sel.status === "acquired" ? (
                <>
                  <Field label={t("rad.findings")}><textarea className="textarea" value={findings} onChange={(e) => setFindings(e.target.value)} placeholder={t("rad.findingsPh")} /></Field>
                  <Field label={t("rad.impression")}><textarea className="textarea" style={{ minHeight: 50 }} value={impression} onChange={(e) => setImpression(e.target.value)} /></Field>
                  <label className="check"><input type="checkbox" checked={critical} onChange={(e) => setCritical(e.target.checked)} /> {t("rad.criticalFinding")}</label>
                  <Button variant="primary" disabled={!impression.trim()} onClick={sign}>{t("rad.sign")}</Button>
                </>
              ) : <div className="notice ok">✓ {t("rad.st.reported")}</div>}
            </div>
          ) : <p className="muted">{t("rad.select")}</p>}
        </Card>
      </Grid>
      <div className="notice small">{t("rad.pacsNote")}</div>
    </Screen>
  );
}
