"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen, Stat, Table } from "@/components/ui";
import { TRIAGE, TRIAGE_COLOR, TRIAGE_TARGET, erBoard, type Disposition, type ErEntry, type Triage } from "@/data/clinical";
import { fullName, patient } from "@/data/people";
import { chartHref } from "@/data/hooks";

function TriageChip({ triage, label }: { triage: Triage; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: 12.5 }}>
      <span style={{ width: 12, height: 12, borderRadius: 3, background: TRIAGE_COLOR[triage] }} aria-hidden />
      {label}
    </span>
  );
}

/** Emergency department board with triage, waiting against target, and disposition. */
export default function Emergency() {
  const app = useApp();
  const t = app.t;
  const base = useMemo(() => erBoard(app.siteId), [app.siteId]);
  const added = app.list<ErEntry & { siteId: string }>("erArrivals").filter((e) => e.siteId === app.siteId);
  const [dispo, setDispo] = useState<Record<string, Disposition>>({});
  const [form, setForm] = useState({ desc: "", sex: "M", estAge: "", triage: "orange" as Triage, complaint: "", arrival: "walk-in" });
  const [showForm, setShowForm] = useState(false);

  const board = [...added, ...base]
    .map((e) => ({ ...e, disposition: dispo[e.id] ?? e.disposition }))
    .sort((a, b) => TRIAGE.indexOf(a.triage) - TRIAGE.indexOf(b.triage) || b.minutes - a.minutes);

  const breached = board.filter((e) => e.status === "triage" && TRIAGE_TARGET[e.triage] > 0 && e.minutes > TRIAGE_TARGET[e.triage]);

  function register() {
    if (!form.complaint) return;
    const label = `${t("er.unknown")} ${form.sex === "F" ? t("c.female") : t("c.male")}${form.estAge ? `, ~${form.estAge}` : ""}${form.desc ? ` (${form.desc})` : ""}`;
    app.save("erArrivals", {
      siteId: app.siteId, label, triage: form.triage, complaint: form.complaint, arrived: new Date().toISOString(),
      minutes: 0, status: "triage", bay: form.triage === "red" ? "Resus 2" : "Triage", disposition: "",
    }, { kind: "ER arrival", summary: `${label} · ${form.triage}` });
    setForm({ desc: "", sex: "M", estAge: "", triage: "orange", complaint: "", arrival: "walk-in" });
    setShowForm(false);
  }

  return (
    <Screen area="clinical" resource="Emergency board" title={t("nav.emergency")} subtitle={t("er.subtitle")}
      actions={<Button variant="primary" onClick={() => setShowForm((s) => !s)}>+ {t("er.quickReg")}</Button>}>
      <Grid cols={4}>
        <Stat label={t("er.inDept")} value={board.filter((e) => !e.disposition).length} />
        <Stat label={t("er.red")} value={board.filter((e) => e.triage === "red").length} tone="bad" />
        <Stat label={t("er.breached")} value={breached.length} tone={breached.length ? "warn" : "ok"} hint={t("er.breachedHint")} />
        <Stat label={t("er.awaitingBed")} value={board.filter((e) => e.disposition === "admit").length} hint={<Link href="/wards/">{t("nav.wards")}</Link>} />
      </Grid>

      {showForm ? (
        <Card title={t("er.quickReg")}>
          <p className="small muted">{t("er.quickRegHint")}</p>
          <Grid cols={3}>
            <Field label={t("er.triage")}>
              <select className="select" value={form.triage} onChange={(e) => setForm({ ...form, triage: e.target.value as Triage })}>
                {TRIAGE.map((x) => <option key={x} value={x}>{t(`er.tri.${x}`)}</option>)}
              </select>
            </Field>
            <Field label={t("c.sex")}>
              <select className="select" value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value })}>
                <option value="M">{t("c.male")}</option><option value="F">{t("c.female")}</option>
              </select>
            </Field>
            <Field label={t("reg.estAge")}><input className="input" type="number" value={form.estAge} onChange={(e) => setForm({ ...form, estAge: e.target.value })} /></Field>
            <Field label={t("er.complaint") + " *"}><input className="input" value={form.complaint} onChange={(e) => setForm({ ...form, complaint: e.target.value })} /></Field>
            <Field label={t("er.desc")}><input className="input" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></Field>
            <Field label={t("er.arrival")}>
              <select className="select" value={form.arrival} onChange={(e) => setForm({ ...form, arrival: e.target.value })}>
                {["walk-in", "ambulance", "police", "referral"].map((a) => <option key={a} value={a}>{t(`er.arr.${a}`)}</option>)}
              </select>
            </Field>
          </Grid>
          <div className="row" style={{ marginBlockStart: 12 }}>
            <Button variant="primary" disabled={!form.complaint} onClick={register}>{t("c.save")}</Button>
            <Button onClick={() => setShowForm(false)}>{t("c.cancel")}</Button>
          </div>
        </Card>
      ) : null}

      <Card flush title={t("er.board")} actions={<div className="row small">{TRIAGE.map((x) => <TriageChip key={x} triage={x} label={t(`er.tri.${x}`)} />)}</div>}>
        <Table<ErEntry>
          rows={board}
          rowKey={(e) => e.id}
          columns={[
            { key: "tr", header: t("er.triage"), render: (e) => <TriageChip triage={e.triage} label={t(`er.tri.${e.triage}`)} /> },
            { key: "bay", header: t("er.bay"), render: (e) => e.bay },
            { key: "p", header: t("c.patient"), render: (e) => {
              const p = e.patientId ? patient(app.siteId, e.patientId) : undefined;
              return p ? <><Link href={chartHref(p.id)}>{fullName(p)}</Link><div className="small muted">{t("c.years", { n: p.age })}</div></> : <><b>{e.label}</b> <Badge tone="warn">{t("er.unidentified")}</Badge></>;
            } },
            { key: "cc", header: t("er.complaint"), render: (e) => e.complaint },
            { key: "m", header: t("er.inDeptFor"), num: true, render: (e) => {
              const over = e.status === "triage" && TRIAGE_TARGET[e.triage] > 0 && e.minutes > TRIAGE_TARGET[e.triage];
              return <span style={{ color: over ? "var(--bad)" : undefined, fontWeight: over ? 650 : undefined }}>{Math.floor(e.minutes / 60)}:{String(e.minutes % 60).padStart(2, "0")}</span>;
            } },
            { key: "s", header: t("c.status"), render: (e) => <Badge tone={e.status === "resus" ? "bad" : e.status === "dispo" ? "ok" : "info"}>{t(`er.st.${e.status}`)}</Badge> },
            { key: "d", header: t("er.disposition"), render: (e) => (
              <select className="select" style={{ minWidth: 130, padding: "3px 6px" }} value={e.disposition} onChange={(ev) => {
                const d = ev.target.value as Disposition;
                setDispo((x) => ({ ...x, [e.id]: d }));
                if (d) app.save("erDispositions", { erId: e.id, disposition: d }, { kind: "ER disposition", summary: `${e.bay}: ${d}` });
              }}>
                <option value="">—</option>
                {(["admit", "discharge", "transfer", "theatre"] as const).map((d) => <option key={d} value={d}>{t(`er.dispo.${d}`)}</option>)}
              </select>
            ) },
          ]}
        />
      </Card>
    </Screen>
  );
}
