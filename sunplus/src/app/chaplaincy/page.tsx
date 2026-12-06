"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, PatientBanner, Screen, Stat, Table } from "@/components/ui";
import { useAllPatients } from "@/data/hooks";
import { fullName } from "@/data/people";
import { chaplaincy, type ChapReferral, type ChapVisit, type VisitType } from "@/data/community";

const TYPES: VisitType[] = ["prayer", "counselling", "endOfLife", "family", "bibleStudy"];
const FICA = ["F", "I", "C", "A"] as const;

/** Chaplaincy: consent-gated referrals, visit documentation and spiritual-needs screening. */
export default function Chaplaincy() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const data = useMemo(() => chaplaincy(app.siteId), [app.siteId]);
  const consenting = all.filter((p) => p.consent.spiritualCare && !p.duplicateOf);
  const declined = all.filter((p) => !p.consent.spiritualCare && !p.duplicateOf).length;
  const saved = app.list<ChapVisit>("chapVisits").filter((v) => consenting.some((p) => p.id === v.patientId));
  const visits = [...saved, ...data.visits];
  const [sel, setSel] = useState<string>(data.referrals[0]?.patientId ?? "");
  const p = consenting.find((x) => x.id === sel);
  const [type, setType] = useState<VisitType>("prayer");
  const [note, setNote] = useState("");
  const [fica, setFica] = useState<Record<string, string>>({});

  const name = (id: string) => { const x = all.find((q) => q.id === id); return x ? fullName(x) : id; };

  function save() {
    if (!p) return;
    app.save("chapVisits", {
      patientId: p.id, type, at: new Date().toISOString(), chaplain: app.userName, note: note || "chap.note.1", ward: "—", fica,
    }, { kind: "Chaplaincy visit", summary: `${fullName(p)} · ${t(`chap.type.${type}`)}` });
    setNote(""); setFica({});
  }

  return (
    <Screen area="adventist" resource="Chaplaincy" title={t("nav.chaplaincy")} subtitle={t("chap.subtitle")}>
      <div className="notice">{t("chap.consentNote", { n: declined })}</div>
      <Grid cols={4}>
        <Stat label={t("chap.openReferrals")} value={data.referrals.length} tone={data.referrals.some((r) => r.urgent) ? "warn" : undefined} hint={t("chap.urgentN", { n: data.referrals.filter((r) => r.urgent).length })} />
        <Stat label={t("chap.visitsWeek")} value={visits.length} />
        <Stat label={t("chap.consented")} value={consenting.length} tone="ok" />
        <Stat label={t("chap.declined")} value={declined} hint={t("chap.declinedHint")} />
      </Grid>

      <Card title={t("chap.referrals")} flush>
        <Table<ChapReferral>
          rows={data.referrals}
          rowKey={(r) => r.id}
          onRow={(r) => setSel(r.patientId)}
          columns={[
            { key: "p", header: t("c.patient"), render: (r) => <b style={{ color: r.patientId === sel ? "var(--brand)" : undefined }}>{name(r.patientId)}</b> },
            { key: "w", header: t("c.ward"), render: (r) => r.ward },
            { key: "r", header: t("chap.reason"), render: (r) => t(r.reason) },
            { key: "f", header: t("chap.from"), render: (r) => r.from },
            { key: "pr", header: t("c.priority"), render: (r) => r.urgent ? <Badge tone="bad">{t("c.urgent")}</Badge> : <Badge>{t("c.routine")}</Badge> },
            { key: "t", header: t("c.time"), render: (r) => app.date(r.at, { hour: "numeric", minute: "2-digit", timeZone: app.site.timeZone }) },
          ]}
        />
      </Card>

      {p ? (
        <>
          <PatientBanner p={p} extra={p.religion ? <Badge tone="brand">{p.religion}</Badge> : <Badge>{t("chap.faithNotRecorded")}</Badge>} />
          <Grid cols={2}>
            <Card title={t("chap.document")}>
              <div className="stack" style={{ gap: 10 }}>
                <Field label={t("chap.visitType")}>
                  <select className="select" value={type} onChange={(e) => setType(e.target.value as VisitType)}>
                    {TYPES.map((k) => <option key={k} value={k}>{t(`chap.type.${k}`)}</option>)}
                  </select>
                </Field>
                <Field label={t("c.notes")} hint={t("chap.noteHint")}>
                  <textarea className="textarea" value={note} onChange={(e) => setNote(e.target.value)} />
                </Field>
                <div><Button variant="primary" onClick={save}>{t("c.save")}</Button></div>
              </div>
            </Card>
            <Card title={t("chap.fica")}>
              <p className="small muted">{t("chap.ficaHint")}</p>
              <div className="stack" style={{ gap: 8 }}>
                {FICA.map((k) => (
                  <Field key={k} label={t(`chap.fica.${k}`)}>
                    <input className="input" value={fica[k] ?? ""} onChange={(e) => setFica({ ...fica, [k]: e.target.value })} />
                  </Field>
                ))}
              </div>
            </Card>
          </Grid>
        </>
      ) : null}

      <Card title={t("chap.recentVisits")} flush>
        <Table<ChapVisit>
          rows={visits}
          rowKey={(v, i) => `${v.id}-${i}`}
          columns={[
            { key: "d", header: t("c.date"), render: (v) => app.date(v.at, { dateStyle: "medium", timeStyle: "short", timeZone: app.site.timeZone }) },
            { key: "p", header: t("c.patient"), render: (v) => name(v.patientId) },
            { key: "t", header: t("c.type"), render: (v) => <Badge tone="info">{t(`chap.type.${v.type}`)}</Badge> },
            { key: "n", header: t("c.notes"), render: (v) => <span className="small">{v.note.startsWith("chap.") ? t(v.note) : v.note}</span> },
            { key: "c", header: t("role.chaplain"), render: (v) => v.chaplain },
          ]}
        />
      </Card>
    </Screen>
  );
}
