"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";
import { monthlyKpis, morbidityLines, pidsrWeek, weekNumber, type NotifiableCase, type ReportLine } from "@/data/operations";
import { TODAY } from "@/data/rng";

type ReportId = "morbidity" | "pidsr" | "doh" | "philhealth";

interface Submission { id: string; siteId: string; report: string; period: string; at: string }

export default function Reports() {
  const app = useApp();
  const t = app.t;
  const site = app.site;
  const isPh = site.gov === "doh-philhealth";
  const reportIds: ReportId[] = isPh ? ["doh", "pidsr", "philhealth", "morbidity"] : ["morbidity"];
  const [tab, setTab] = useState<ReportId>(reportIds[0]);
  const active = reportIds.includes(tab) ? tab : reportIds[0];
  const [showCsv, setShowCsv] = useState(false);

  const lines = useMemo(() => morbidityLines(site), [site]);
  const pidsr = useMemo(() => pidsrWeek(site), [site]);
  const kpis = useMemo(() => monthlyKpis(site), [site]);
  const lastMonth = kpis[kpis.length - 1];
  const period = active === "pidsr" ? `${TODAY.slice(0, 4)}-W${weekNumber(`${TODAY}T00:00:00Z`)}` : active === "doh" ? String(Number(TODAY.slice(0, 4)) - 1) : lastMonth.month;

  const reportName = (id: ReportId) =>
    id === "morbidity" ? (site.countryCode === "KE" ? t("rep.moh705") : site.countryCode === "CI" ? t("rep.snis") : t("rep.opdMorbidity"))
    : t(`rep.${id}`);
  const destination = isPh ? (active === "philhealth" ? "PhilHealth" : "DOH") : "DHIS2";

  const submissions = app.list<Submission>("govSubmissions").filter((s) => s.siteId === site.id);
  const mine = submissions.find((s) => s.report === active && s.period === period);
  const outboxItem = mine ? app.outbox.find((o) => o.summary.includes(mine.id)) : undefined;

  // Validation rules, as DHIS2 validation rules would run them.
  const issues: string[] = [];
  if (active === "morbidity") {
    lines.forEach((l) => {
      if (l.prev && (l.under5 + l.over5) > l.prev * 2.5) issues.push(t("rep.v.spike", { label: l.label }));
    });
    if (lines.some((l) => l.under5 < 0 || l.over5 < 0)) issues.push(t("rep.v.negative"));
  }
  if (active === "pidsr") pidsr.filter((c) => c.category === "immediate" && c.cases > 0).forEach((c) => issues.push(t("rep.v.immediate", { disease: c.disease })));

  const submit = () => {
    const id = `${active.toUpperCase()}-${period}-${site.countryCode}`;
    app.save("govSubmissions", { siteId: site.id, id, report: active, period, at: new Date().toISOString() } as Submission, {
      kind: "Government report",
      summary: `${id} → ${destination}`,
      target: "internet",
    });
  };

  const csv = active === "morbidity"
    ? ["dataElement,categoryOptionCombo,period,orgUnit,value", ...lines.flatMap((l) => [
      `MORB_${l.code},under5,${period.replace("-", "")},${site.countryCode}_${site.id.toUpperCase()},${l.under5}`,
      `MORB_${l.code},over5,${period.replace("-", "")},${site.countryCode}_${site.id.toUpperCase()},${l.over5}`,
    ])].join("\n")
    : active === "pidsr"
      ? ["disease,icd10,cases,deaths,week", ...pidsr.map((c) => `${c.disease},${c.icd},${c.cases},${c.deaths},${period}`)].join("\n")
      : "";

  const totalU5 = lines.reduce((s, l) => s + l.under5, 0);
  const totalO5 = lines.reduce((s, l) => s + l.over5, 0);

  return (
    <Screen area="reports" resource="Government reports" title={t("nav.reports")} subtitle={isPh ? t("rep.subtitlePh") : t("rep.subtitleDhis2")}>
      {reportIds.length > 1 ? <Tabs<ReportId> value={active} onChange={(k) => { setTab(k); setShowCsv(false); }} tabs={reportIds.map((id) => ({ key: id, label: reportName(id) }))} /> : null}

      <Card
        title={<div><h2>{reportName(active)}</h2><div className="small muted">{t("rep.period")}: <span className="mono">{period}</span> · {t("rep.destination")}: {destination}</div></div>}
        actions={
          <>
            {csv ? <Button onClick={() => setShowCsv((s) => !s)}>{t("rep.csv")}</Button> : null}
            <Button onClick={() => { app.log("print", reportName(active), period); window.print(); }}>{t("c.print")}</Button>
            <Button variant="primary" onClick={submit} disabled={!!mine}>{t("rep.submitTo", { dest: destination })}</Button>
          </>
        }
      >
        <div className="stack">
          {mine ? (
            outboxItem?.syncedAt
              ? <div className="notice ok">{t("rep.sent", { dest: destination, when: app.date(outboxItem.syncedAt, { dateStyle: "medium", timeStyle: "short" }) })}</div>
              : <div className="notice warn">{t("rep.queued", { dest: destination })}</div>
          ) : null}
          {issues.length ? (
            <div className="notice warn"><b>{t("rep.validation")}</b><ul style={{ margin: "4px 0 0", paddingInlineStart: 18 }}>{issues.map((i) => <li key={i}>{i}</li>)}</ul></div>
          ) : <div className="notice ok">{t("rep.validationOk")}</div>}
        </div>
      </Card>

      {active === "morbidity" ? (
        <Card flush title={t("rep.dataElements")}>
          <Table<ReportLine>
            rows={lines}
            rowKey={(r) => r.code}
            foot={<tr><td colSpan={3}>{t("c.total")}</td><td className="num">{app.num(totalU5)}</td><td className="num">{app.num(totalO5)}</td><td className="num">{app.num(totalU5 + totalO5)}</td><td /></tr>}
            columns={[
              { key: "code", header: "#", render: (r) => <span className="mono">{r.code}</span> },
              { key: "label", header: t("rep.category"), render: (r) => r.label },
              { key: "icd", header: t("rep.icdMap"), render: (r) => <span className="mono small">{r.icd}</span> },
              { key: "u5", header: t("rep.under5"), num: true, render: (r) => app.num(r.under5) },
              { key: "o5", header: t("rep.over5"), num: true, render: (r) => app.num(r.over5) },
              { key: "tot", header: t("c.total"), num: true, render: (r) => <b>{app.num(r.under5 + r.over5)}</b> },
              { key: "prev", header: t("rep.prevPeriod"), num: true, render: (r) => <span className="muted">{app.num(r.prev ?? 0)}</span> },
            ]}
          />
        </Card>
      ) : null}

      {active === "pidsr" ? (
        <Card flush title={t("rep.pidsr")}>
          <Table<NotifiableCase>
            rows={pidsr}
            rowKey={(r) => r.icd}
            columns={[
              { key: "d", header: t("rep.disease"), render: (r) => r.disease },
              { key: "icd", header: "ICD-10", render: (r) => <span className="mono">{r.icd}</span> },
              { key: "cat", header: t("c.type"), render: (r) => <Badge tone={r.category === "immediate" ? "bad" : undefined}>{t(`rep.cat.${r.category}`)}</Badge> },
              { key: "c", header: t("rep.cases"), num: true, render: (r) => r.cases },
              { key: "dd", header: t("rep.deaths"), num: true, render: (r) => r.deaths },
            ]}
          />
        </Card>
      ) : null}

      {active === "doh" ? (
        <Grid cols={4}>
          <Stat label={t("rep.doh.beds")} value={app.num(site.beds)} />
          <Stat label={t("rep.doh.admissions")} value={app.num(Math.round(kpis.reduce((s, m) => s + (m.occupancy / 100) * site.beds * 30 / m.alos, 0)))} />
          <Stat label={t("rep.doh.opd")} value={app.num(kpis.reduce((s, m) => s + m.opd, 0))} />
          <Stat label={t("rep.doh.deliveries")} value={app.num(kpis.reduce((s, m) => s + m.deliveries, 0))} />
          <Stat label={t("rep.doh.bor")} value={`${app.num(kpis.reduce((s, m) => s + m.occupancy, 0) / kpis.length, { maximumFractionDigits: 1 })}%`} />
          <Stat label={t("rep.doh.alos")} value={app.num(kpis.reduce((s, m) => s + m.alos, 0) / kpis.length, { maximumFractionDigits: 1 })} />
          <Stat label={t("rep.doh.surgeries")} value={app.num(kpis.reduce((s, m) => s + m.surgeries, 0))} />
          <Stat label={t("rep.doh.cs")} value={`${app.num(kpis.reduce((s, m) => s + m.csPct, 0) / kpis.length, { maximumFractionDigits: 1 })}%`} />
        </Grid>
      ) : null}

      {active === "philhealth" ? (
        <Card title={t("rep.philhealth")}>
          <p className="muted">{t("rep.philhealthNote")}</p>
        </Card>
      ) : null}

      {showCsv && csv ? (
        <Card title={t("rep.csvPreview")}>
          <pre className="mono" style={{ margin: 0, maxHeight: 260, overflow: "auto", background: "var(--surface-2)", padding: 12, borderRadius: 8 }}>{csv}</pre>
        </Card>
      ) : null}

      {submissions.length ? (
        <Card flush title={t("rep.history")}>
          <Table<Submission>
            rows={submissions}
            rowKey={(r) => r.id + r.at}
            columns={[
              { key: "id", header: "ID", render: (r) => <span className="mono">{r.id}</span> },
              { key: "at", header: t("c.date"), render: (r) => app.date(r.at, { dateStyle: "medium", timeStyle: "short" }) },
              { key: "st", header: t("c.status"), render: (r) => {
                const o = app.outbox.find((x) => x.summary.includes(r.id));
                return o?.syncedAt ? <Badge tone="ok">{t("c.synced")}</Badge> : <Badge tone="warn">{t("c.queued")}</Badge>;
              } },
            ]}
          />
        </Card>
      ) : null}
    </Screen>
  );
}
