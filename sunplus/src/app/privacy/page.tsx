"use client";

import { useMemo, useState } from "react";
import { useApp, type AuditEntry } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";
import { fullName } from "@/data/people";
import { useAllPatients } from "@/data/hooks";
import { daysAgo } from "@/data/rng";

interface Dsr { id: string; type: "access" | "rectify" | "erase" | "port" | "object"; subject: string; received: string; due: string; status: "open" | "done" | "refused"; note: string }

/** GDPR baseline: audit trail, data-subject requests, consent overview, retention. */
export default function PrivacyPage() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const [tab, setTab] = useState<"audit" | "dsr" | "consent" | "retention">("audit");
  const [filter, setFilter] = useState<"all" | AuditEntry["action"]>("all");

  // Seeded history so the trail is never empty, plus everything done in this browser.
  const seeded: AuditEntry[] = useMemo(() => [
    { id: "sa1", at: daysAgo(0, 7, 55), user: "Nurse on night duty", role: "nurse", action: "view", resource: "Patient chart", detail: all[2] ? all[2].mrn : "" },
    { id: "sa2", at: daysAgo(0, 3, 12), user: "Dr. on call", role: "doctor", action: "view", resource: "Patient chart (break-the-glass)", detail: t("priv.btgReason") },
    { id: "sa3", at: daysAgo(1, 16, 2), user: "Records officer", role: "admin", action: "export", resource: "FHIR Bundle", detail: t("priv.dsrExport") },
    { id: "sa4", at: daysAgo(1, 11, 40), user: "Cashier 2", role: "cashier", action: "denied", resource: "clinical", detail: "" },
    { id: "sa5", at: daysAgo(2, 9, 5), user: "Ward clerk", role: "registrar", action: "print", resource: "Discharge summary", detail: all[5] ? all[5].mrn : "" },
  ], [all, t]);
  const trail = [...app.audit, ...seeded].filter((a) => filter === "all" || a.action === filter);

  const created = app.list<Dsr>("dsr");
  const dsrs: Dsr[] = [
    ...created,
    { id: "d1", type: "access", subject: all[7] ? fullName(all[7]) : "—", received: daysAgo(6), due: daysAgo(-24), status: "open", note: t("priv.noteAccess") },
    { id: "d2", type: "erase", subject: all[12] ? fullName(all[12]) : "—", received: daysAgo(20), due: daysAgo(-10), status: "refused", note: t("priv.noteErase") },
    { id: "d3", type: "rectify", subject: all[18] ? fullName(all[18]) : "—", received: daysAgo(31), due: daysAgo(1), status: "done", note: t("priv.noteRectify") },
    { id: "d4", type: "port", subject: all[21] ? fullName(all[21]) : "—", received: daysAgo(3), due: daysAgo(-27), status: "open", note: t("priv.notePort") },
  ];
  const [newType, setNewType] = useState<Dsr["type"]>("access");
  const [newSubject, setNewSubject] = useState(all[0]?.id ?? "");

  const n = all.length;
  const pct = (k: keyof (typeof all)[number]["consent"]) => all.filter((p) => p.consent[k]).length / n;

  return (
    <Screen area="privacy" resource="Privacy & audit" title={t("nav.privacy")} subtitle={t("priv.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("priv.events")} value={app.num(trail.length)} hint={t("priv.eventsHint")} />
        <Stat label={t("priv.denied")} value={app.num([...app.audit, ...seeded].filter((a) => a.action === "denied").length)} tone="warn" />
        <Stat label={t("priv.openDsr")} value={dsrs.filter((d) => d.status === "open").length} hint={t("priv.dsrDeadline")} />
        <Stat label={t("priv.btg")} value={1} hint={t("priv.btgHint")} tone="warn" />
      </Grid>

      <div>
        <Tabs value={tab} onChange={setTab} tabs={[
          { key: "audit", label: t("priv.tab.audit") },
          { key: "dsr", label: t("priv.tab.dsr") },
          { key: "consent", label: t("priv.tab.consent") },
          { key: "retention", label: t("priv.tab.retention") },
        ]} />

        {tab === "audit" ? (
          <Card flush title={t("priv.auditTitle")} actions={
            <select className="select" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} style={{ width: "auto" }}>
              {(["all", "view", "create", "update", "print", "export", "denied", "sync", "login"] as const).map((a) => <option key={a} value={a}>{a === "all" ? t("c.all") : a}</option>)}
            </select>
          }>
            <Table<AuditEntry>
              rows={trail.slice(0, 120)}
              rowKey={(a) => a.id}
              columns={[
                { key: "at", header: t("c.time"), render: (a) => app.date(a.at, { dateStyle: "short", timeStyle: "medium", timeZone: app.site.timeZone }) },
                { key: "user", header: t("sync.user"), render: (a) => <>{a.user} <span className="muted small">({t(`role.${a.role}`)})</span></> },
                { key: "action", header: t("priv.action"), render: (a) => <Badge tone={a.action === "denied" ? "bad" : a.action === "export" || a.action === "print" ? "warn" : a.action === "create" ? "ok" : undefined}>{a.action}</Badge> },
                { key: "res", header: t("priv.resource"), render: (a) => a.resource },
                { key: "det", header: t("c.details"), render: (a) => <span className="small">{a.detail}</span> },
              ]}
            />
            <p className="small muted" style={{ padding: "8px 16px", margin: 0 }}>{t("priv.auditNote")}</p>
          </Card>
        ) : null}

        {tab === "dsr" ? (
          <div className="stack">
            <Card title={t("priv.newDsr")}>
              <div className="row" style={{ alignItems: "flex-end" }}>
                <Field label={t("c.type")}>
                  <select className="select" value={newType} onChange={(e) => setNewType(e.target.value as Dsr["type"])}>
                    {(["access", "rectify", "erase", "port", "object"] as const).map((k) => <option key={k} value={k}>{t(`priv.dsr.${k}`)}</option>)}
                  </select>
                </Field>
                <Field label={t("c.patient")}>
                  <select className="select" value={newSubject} onChange={(e) => setNewSubject(e.target.value)}>
                    {all.slice(0, 30).map((p) => <option key={p.id} value={p.id}>{fullName(p)} · {p.mrn}</option>)}
                  </select>
                </Field>
                <Button variant="primary" onClick={() => {
                  const p = all.find((x) => x.id === newSubject);
                  const now = new Date();
                  const due = new Date(now.getTime() + 30 * 864e5);
                  app.save("dsr", { type: newType, subject: p ? fullName(p) : "—", received: now.toISOString(), due: due.toISOString(), status: "open", note: t("priv.logged") }, { kind: "Data subject request", summary: `${t(`priv.dsr.${newType}`)} · ${p?.mrn ?? ""}` });
                }}>{t("c.add")}</Button>
              </div>
            </Card>
            <Card flush title={t("priv.tab.dsr")}>
              <Table<Dsr>
                rows={dsrs}
                rowKey={(d) => d.id}
                columns={[
                  { key: "type", header: t("c.type"), render: (d) => t(`priv.dsr.${d.type}`) },
                  { key: "subj", header: t("priv.subject"), render: (d) => d.subject },
                  { key: "rec", header: t("priv.received"), render: (d) => app.date(d.received) },
                  { key: "due", header: t("c.due"), render: (d) => app.date(d.due) },
                  { key: "st", header: t("c.status"), render: (d) => <Badge tone={d.status === "done" ? "ok" : d.status === "refused" ? "bad" : "warn"}>{t(`priv.st.${d.status}`)}</Badge> },
                  { key: "note", header: t("c.notes"), render: (d) => <span className="small">{d.note}</span> },
                ]}
              />
            </Card>
          </div>
        ) : null}

        {tab === "consent" ? (
          <Card title={t("priv.consentTitle")}>
            <div className="stack">
              {(["treatment", "sms", "spiritualCare", "research"] as const).map((k) => (
                <div key={k}>
                  <div className="spread small"><span>{t(`priv.c.${k}`)}</span><b>{app.num(pct(k), { style: "percent" })}</b></div>
                  <div className="bar"><i style={{ width: `${pct(k) * 100}%` }} /></div>
                </div>
              ))}
              <p className="small muted">{t("priv.consentNote")}</p>
            </div>
          </Card>
        ) : null}

        {tab === "retention" ? (
          <Card flush title={t("priv.retentionTitle")}>
            <Table<[string, string, string]>
              rows={[
                [t("priv.ret.adult"), "PH: 15 y · KE: 10 y · CI: 20 y", t("priv.ret.archive")],
                [t("priv.ret.minor"), t("priv.ret.minorRule"), t("priv.ret.archive")],
                [t("priv.ret.audit"), "10 y", t("priv.ret.immutable")],
                [t("priv.ret.finance"), "PH: 10 y · KE: 7 y · CI: 10 y", t("priv.ret.archive")],
                [t("priv.ret.outreach"), "5 y", t("priv.ret.anon")],
              ]}
              columns={[
                { key: "a", header: t("priv.dataset"), render: (r) => <b>{r[0]}</b> },
                { key: "b", header: t("priv.period"), render: (r) => r[1] },
                { key: "c", header: t("priv.afterwards"), render: (r) => r[2] },
              ]}
            />
            <p className="small muted" style={{ padding: "8px 16px", margin: 0 }}>{t("priv.retentionNote")}</p>
          </Card>
        ) : null}
      </div>
    </Screen>
  );
}
