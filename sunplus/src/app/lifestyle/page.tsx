"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Bar, Button, Card, Field, Grid, PatientBanner, Screen, Sparkline, Stat, Table } from "@/components/ui";
import { useAllPatients } from "@/data/hooks";
import { fullName } from "@/data/people";
import { courseSessions, enrolments, NEWSTART, type Enrolment, type Principle } from "@/data/community";

/** Lifestyle medicine: enrolled patients, a NEWSTART-structured plan, outcomes and group courses. */
export default function Lifestyle() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const rows = useMemo(() => enrolments(app.siteId), [app.siteId]);
  const sessions = useMemo(() => courseSessions(app.siteId), [app.siteId]);
  const [sel, setSel] = useState<string>(rows[0]?.patientId ?? "");
  const cur = rows.find((r) => r.patientId === sel) ?? rows[0];
  const p = cur ? all.find((x) => x.id === cur.patientId) : undefined;
  const checkins = app.list<{ patientId: string; weight: number; systolic: number; note: string; at: string }>("lifestyleCheckins").filter((c) => c.patientId === cur?.patientId);
  const [weight, setWeight] = useState("");
  const [sys, setSys] = useState("");
  const [note, setNote] = useState("");

  const name = (id: string) => { const x = all.find((q) => q.id === id); return x ? fullName(x) : id; };
  const first = (xs: number[]) => xs[0];
  const last = (xs: number[]) => xs[xs.length - 1];
  const avgLoss = rows.length ? rows.reduce((s, r) => s + (first(r.weight) - last(r.weight)), 0) / rows.length : 0;

  function saveCheckin() {
    if (!cur || !p) return;
    app.save("lifestyleCheckins", { patientId: cur.patientId, weight: Number(weight) || last(cur.weight), systolic: Number(sys) || last(cur.systolic), note, at: new Date().toISOString() }, { kind: "Lifestyle check-in", summary: `${fullName(p)} · week ${cur.week}` });
    setWeight(""); setSys(""); setNote("");
  }

  return (
    <Screen area="adventist" resource="Lifestyle medicine" title={t("nav.lifestyle")} subtitle={t("life.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("life.enrolled")} value={app.num(rows.length)} />
        <Stat label={t("life.avgWeek")} value={app.num(rows.length ? rows.reduce((s, r) => s + r.week, 0) / rows.length : 0, { maximumFractionDigits: 1 })} hint={t("life.ofTwelve")} />
        <Stat label={t("life.avgLoss")} value={`${app.num(avgLoss, { maximumFractionDigits: 1 })} kg`} tone="ok" />
        <Stat label={t("life.nextClass")} value={sessions[0] ? app.date(sessions[0].when, { weekday: "short", hour: "numeric", minute: "2-digit", timeZone: app.site.timeZone }) : "—"} hint={sessions[0] ? t(sessions[0].titleKey) : undefined} />
      </Grid>

      <Card title={t("life.participants")} flush>
        <Table<Enrolment>
          rows={rows}
          rowKey={(r) => r.patientId}
          onRow={(r) => setSel(r.patientId)}
          columns={[
            { key: "n", header: t("c.patient"), render: (r) => <b style={{ color: r.patientId === cur?.patientId ? "var(--brand)" : undefined }}>{name(r.patientId)}</b> },
            { key: "p", header: t("life.programme"), render: (r) => <Badge tone="brand">{t(`life.prog.${r.programme}`)}</Badge> },
            { key: "w", header: t("life.week"), render: (r) => `${r.week} / 12` },
            { key: "wt", header: t("life.weight"), render: (r) => <span className="row"><Sparkline values={r.weight} width={80} height={22} /> {app.num(last(r.weight))} kg</span> },
            { key: "bp", header: t("life.systolic"), render: (r) => <span className="row"><Sparkline values={r.systolic} width={80} height={22} color="var(--chart-2)" /> {last(r.systolic)}</span> },
            { key: "s", header: t("life.started"), render: (r) => app.date(r.started) },
          ]}
        />
      </Card>

      {cur && p ? (
        <>
          <PatientBanner p={p} extra={<Badge tone="brand">{t(`life.prog.${cur.programme}`)} · {t("life.week")} {cur.week}</Badge>} />
          <Grid side>
            <Card title={t("life.plan")}>
              <p className="small muted">{t("life.planHint")}</p>
              <div className="stack" style={{ gap: 10 }}>
                {NEWSTART.map((k: Principle) => {
                  const v = cur.adherence[k];
                  return (
                    <div key={k}>
                      <div className="spread">
                        <span><b>{t(`life.ns.${k}`)}</b> <span className="muted small">— {t(`life.goal.${k}`)}</span></span>
                        <span className="small num">{v}%</span>
                      </div>
                      <Bar value={v} tone={v < 50 ? "bad" : v < 70 ? "warn" : undefined} />
                    </div>
                  );
                })}
              </div>
            </Card>
            <div className="stack">
              <Card title={t("life.outcomes")}>
                <dl className="kv">
                  <dt>{t("life.weight")}</dt>
                  <dd className="row"><Sparkline values={cur.weight} /> {app.num(first(cur.weight))} → <b>{app.num(last(cur.weight))} kg</b></dd>
                  <dt>{t("life.systolic")}</dt>
                  <dd className="row"><Sparkline values={cur.systolic} color="var(--chart-2)" /> {first(cur.systolic)} → <b>{last(cur.systolic)} mmHg</b></dd>
                  <dt>HbA1c</dt>
                  <dd className="row"><Sparkline values={cur.hba1c} color="var(--info)" /> {app.num(first(cur.hba1c))} → <b>{app.num(last(cur.hba1c))}%</b></dd>
                </dl>
              </Card>
              <Card title={t("life.checkin")}>
                <div className="stack" style={{ gap: 8 }}>
                  <Grid cols={2}>
                    <Field label={`${t("life.weight")} (kg)`}><input className="input" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder={String(last(cur.weight))} /></Field>
                    <Field label={`${t("life.systolic")} (mmHg)`}><input className="input" inputMode="numeric" value={sys} onChange={(e) => setSys(e.target.value)} placeholder={String(last(cur.systolic))} /></Field>
                  </Grid>
                  <Field label={t("c.notes")}><textarea className="textarea" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("life.notePh")} /></Field>
                  <div><Button variant="primary" onClick={saveCheckin}>{t("c.save")}</Button></div>
                  {checkins.length ? (
                    <ul className="timeline small">
                      {checkins.map((c, i) => <li key={i}>{app.date(c.at, { dateStyle: "medium", timeStyle: "short", timeZone: app.site.timeZone })} · {c.weight} kg · {c.systolic} mmHg{c.note ? ` · ${c.note}` : ""}</li>)}
                    </ul>
                  ) : null}
                </div>
              </Card>
            </div>
          </Grid>
        </>
      ) : null}

      <Card title={t("life.classes")} flush>
        <Table
          rows={sessions}
          rowKey={(s) => s.id}
          columns={[
            { key: "w", header: t("c.date"), render: (s) => app.date(s.when, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: app.site.timeZone }) },
            { key: "t", header: t("c.description"), render: (s) => t(s.titleKey) },
            { key: "f", header: t("life.facilitator"), render: (s) => s.facilitator },
            { key: "e", header: t("life.places"), render: (s) => <span className="row"><span style={{ width: 80 }}><Bar value={s.enrolled} max={s.capacity} /></span> {s.enrolled}/{s.capacity}</span> },
          ]}
        />
      </Card>
    </Screen>
  );
}
