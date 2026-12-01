"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Grid, Screen, Stat, Table, Tabs, type Tone } from "@/components/ui";
import { CLINICS, opdQueue, type Clinic, type QueueEntry, type QueueStatus } from "@/data/clinical";
import { patient, fullName } from "@/data/people";
import { chartHref } from "@/data/hooks";

const STATUS_TONE: Record<QueueStatus, Tone> = { waiting: "warn", triaged: "info", consult: "brand", done: "ok" };

/** Today's outpatient queue, per clinic. */
export default function OpdQueue() {
  const app = useApp();
  const t = app.t;
  const base = useMemo(() => opdQueue(app.siteId), [app.siteId]);
  const [overrides, setOverrides] = useState<Record<string, QueueStatus>>({});
  const [clinic, setClinic] = useState<Clinic | "all">("all");
  const queue: QueueEntry[] = base.map((q) => ({ ...q, status: overrides[q.id] ?? q.status }));
  const rows = queue
    .filter((q) => clinic === "all" || q.clinic === clinic)
    .sort((a, b) => (a.status === "done" ? 1 : 0) - (b.status === "done" ? 1 : 0) || a.arrived.localeCompare(b.arrived));

  const waiting = queue.filter((q) => q.status === "waiting" || q.status === "triaged");
  const avgWait = waiting.length ? Math.round(waiting.reduce((s, q) => s + q.waitMin, 0) / waiting.length) : 0;

  function callNext() {
    const next = rows.find((q) => q.status === "triaged") ?? rows.find((q) => q.status === "waiting");
    if (!next) return;
    setOverrides((o) => ({ ...o, [next.id]: "consult" }));
    const p = patient(app.siteId, next.patientId);
    app.save("opdCalls", { queueId: next.id, ticket: next.ticket, at: new Date().toISOString() }, { kind: "Queue call", summary: `${next.ticket} ${p ? fullName(p) : ""}` });
  }

  return (
    <Screen
      area="clinical"
      resource="Outpatient queue"
      title={t("nav.opd")}
      subtitle={t("opd.subtitle", { date: app.date(new Date("2026-12-01T03:00:00Z").toISOString()) })}
      actions={<Button variant="primary" onClick={callNext}>{t("opd.callNext")}</Button>}
    >
      <Grid cols={4}>
        <Stat label={t("opd.registered")} value={queue.length} />
        <Stat label={t("opd.waiting")} value={waiting.length} tone={waiting.length > 8 ? "warn" : undefined} />
        <Stat label={t("opd.avgWait")} value={t("opd.min", { n: avgWait })} tone={avgWait > 60 ? "bad" : avgWait > 30 ? "warn" : "ok"} />
        <Stat label={t("opd.seen")} value={queue.filter((q) => q.status === "done").length} />
      </Grid>
      <Tabs<Clinic | "all">
        value={clinic}
        onChange={setClinic}
        tabs={[{ key: "all", label: t("c.all") }, ...CLINICS.map((c) => ({ key: c, label: `${t(`opd.clinic.${c}`)} (${queue.filter((q) => q.clinic === c && q.status !== "done").length})` }))]}
      />
      <Card flush>
        <Table<QueueEntry>
          rows={rows}
          rowKey={(q) => q.id}
          columns={[
            { key: "tk", header: t("opd.ticket"), render: (q) => <span className="mono">{q.ticket}</span> },
            { key: "p", header: t("c.patient"), render: (q) => {
              const p = patient(app.siteId, q.patientId);
              return p ? <><Link href={chartHref(p.id)}>{fullName(p)}</Link><div className="small muted">{t("c.years", { n: p.age })} · {p.payer}</div></> : "—";
            } },
            { key: "c", header: t("opd.clinic"), render: (q) => t(`opd.clinic.${q.clinic}`) },
            { key: "cc", header: t("opd.complaint"), render: (q) => q.complaint },
            { key: "a", header: t("opd.arrived"), render: (q) => app.date(q.arrived, { timeStyle: "short", timeZone: app.site.timeZone }) },
            { key: "w", header: t("opd.wait"), num: true, render: (q) => q.status === "done" ? "—" : <span style={{ color: q.waitMin > 60 ? "var(--bad)" : undefined }}>{t("opd.min", { n: q.waitMin })}</span> },
            { key: "d", header: t("c.doctor"), render: (q) => q.doctor },
            { key: "s", header: t("c.status"), render: (q) => <Badge tone={STATUS_TONE[q.status]}>{t(`opd.status.${q.status}`)}</Badge> },
            { key: "x", header: "", render: (q) => q.status === "done" ? null : (
              <Link className="btn small" href={`/opd/consult/?patient=${q.patientId}`} onClick={() => setOverrides((o) => ({ ...o, [q.id]: "consult" }))}>{t("opd.consult")}</Link>
            ) },
          ]}
        />
      </Card>
    </Screen>
  );
}
