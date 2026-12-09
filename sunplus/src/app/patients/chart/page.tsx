"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Badge, Card, Grid, LinkButton, PatientBanner, Screen, Sparkline, Table, Tabs } from "@/components/ui";
import { chartHref, useAllPatients, useParam, usePatient } from "@/data/hooks";
import { fullName } from "@/data/people";
import { icdLabel, localPrice } from "@/data/reference";
import { chartData, type Encounter, type Result } from "@/data/clinical";
import { rng, int } from "@/data/rng";

type Tab = "summary" | "encounters" | "results" | "consent" | "billing";

interface SavedEncounter extends Encounter { patientId: string }

export default function PatientChart() {
  const app = useApp();
  const t = app.t;
  const id = useParam("id");
  const p = usePatient(id);
  const [tab, setTab] = useState<Tab>("summary");
  const saved = app.list<SavedEncounter>("encounters");
  const data = useMemo(() => (p ? chartData(app.siteId, p) : null), [p, app.siteId]);
  const all = useAllPatients();
  const recent = app.recent.filter((r) => r.siteId === app.siteId).map((r) => all.find((x) => x.id === r.id)).filter((x): x is NonNullable<typeof x> => !!x);

  // Opened from the menu without a patient: offer recent patients and search.
  if (!id) {
    return (
      <Screen area="patients" resource="Patient chart" title={t("chart.title")} subtitle={t("chart.choose")}>
        <Card title={t("shell.recent")}>
          {recent.length ? (
            <div className="row" style={{ gap: 8 }}>
              {recent.map((x) => <Link key={x.id} className="btn" href={chartHref(x.id)}>{fullName(x)} <span className="small muted mono">{x.mrn}</span></Link>)}
            </div>
          ) : <p className="muted" style={{ margin: 0 }}>{t("chart.noRecent")}</p>}
        </Card>
        <div><LinkButton href="/patients/" variant="primary">{t("nav.patients")}</LinkButton></div>
      </Screen>
    );
  }
  if (!p || !data) {
    return (
      <Screen area="patients" resource="Patient chart" title={t("chart.title")}>
        <div className="notice warn">{t("chart.notFound")}</div>
        <div><LinkButton href="/patients/">{t("nav.patients")}</LinkButton></div>
      </Screen>
    );
  }

  const registeredHere = p.id.startsWith("r");
  const encounters = [
    ...saved.filter((e) => e.patientId === p.id),
    ...(registeredHere ? [] : data.encounters),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const vitals = registeredHere ? [] : data.vitals;
  const latest = vitals[vitals.length - 1];
  const accessLog = app.audit.filter((a) => a.resource === `Patient chart ${p.mrn}` || (a.detail ?? "").includes(p.mrn));

  // Billing snapshot (synthetic).
  const r = rng(`bill-${app.siteId}-${p.id}`);
  const cur = app.site.baseCurrency;
  const charges = registeredHere ? 0 : localPrice(int(r, 20, 400), cur);
  const paid = registeredHere ? 0 : Math.round(charges * (int(r, 30, 100) / 100));
  const covered = p.payer === "Self-pay" ? 0 : Math.round((charges - paid) * 0.6);

  return (
    <Screen
      area="patients"
      resource={`Patient chart ${p.mrn}`}
      title={fullName(p)}
      subtitle={t("chart.title")}
      actions={<>
        <LinkButton href={`/opd/consult/?patient=${p.id}`} variant="primary">+ {t("chart.newConsult")}</LinkButton>
        <button className="btn" onClick={() => { app.log("print", `Patient chart ${p.mrn}`, "Summary printed"); window.print(); }}>{t("c.print")}</button>
      </>}
    >
      <PatientBanner p={p} />
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "summary", label: t("chart.tab.summary") },
          { key: "encounters", label: `${t("chart.tab.encounters")} (${encounters.length})` },
          { key: "results", label: t("chart.tab.results") },
          { key: "consent", label: t("chart.tab.consent") },
          { key: "billing", label: t("chart.tab.billing") },
        ]}
      />

      {tab === "summary" ? (
        <Grid cols={2}>
          <Card title={t("chart.problems")}>
            {p.problems.length ? (
              <ul style={{ margin: 0, paddingInlineStart: 18 }}>
                {p.problems.map((c) => <li key={c}><span className="mono">{c}</span> {icdLabel(c, app.lang)}</li>)}
              </ul>
            ) : <p className="muted">{t("c.none")}</p>}
            <h3 style={{ marginBlock: "12px 6px" }}>{t("chart.allergies")}</h3>
            {p.allergies.length ? p.allergies.map((a) => <span key={a} className="allergy" style={{ marginInlineEnd: 6 }}>⚠ {a}</span>) : <Badge tone="ok">{t("chart.nkda")}</Badge>}
          </Card>
          <Card title={t("chart.vitals")}>
            {latest ? (
              <div className="stack" style={{ gap: 8 }}>
                <div className="spread"><span>{t("chart.bp")}: <b>{latest.sys}/{latest.dia}</b> mmHg</span><Sparkline values={vitals.map((v) => v.sys)} color={latest.sys >= 140 ? "var(--bad)" : undefined} /></div>
                <div className="spread"><span>{t("chart.pulse")}: <b>{latest.pulse}</b>/min</span><Sparkline values={vitals.map((v) => v.pulse)} /></div>
                <div className="spread"><span>{t("chart.weight")}: <b>{app.num(latest.weight)}</b> kg</span><Sparkline values={vitals.map((v) => v.weight)} /></div>
                <div className="small muted">{t("chart.temp")} {app.num(latest.temp, { maximumFractionDigits: 1 })} °C · SpO₂ {latest.spo2}% · {app.date(latest.at)}</div>
              </div>
            ) : <p className="muted">{t("chart.noVitals")}</p>}
          </Card>
          <Card title={t("chart.meds")} flush>
            <Table
              rows={registeredHere ? [] : data.meds}
              empty={t("chart.noMeds")}
              columns={[
                { key: "n", header: t("chart.drug"), render: (m) => m.name },
                { key: "d", header: t("chart.dose"), render: (m) => m.dose },
                { key: "s", header: t("chart.since"), render: (m) => app.date(m.since) },
              ]}
            />
          </Card>
          <Card title={t("chart.recent")}>
            <ul className="timeline">
              {encounters.slice(0, 3).map((e) => (
                <li key={e.id}><b>{app.date(e.at)}</b> · {t(`chart.enc.${e.type}`)} · {icdLabel(e.diagnosis, app.lang)}<div className="small muted">{e.clinician}</div></li>
              ))}
            </ul>
          </Card>
        </Grid>
      ) : null}

      {tab === "encounters" ? (
        <Card>
          <ul className="timeline">
            {encounters.map((e) => (
              <li key={e.id}>
                <div className="spread"><b>{app.date(e.at)} · {t(`chart.enc.${e.type}`)}</b><span className="small muted">{e.clinician} · {e.dept}</span></div>
                <div><span className="mono">{e.diagnosis}</span> {icdLabel(e.diagnosis, app.lang)}</div>
                <div className="small muted">{e.note}</div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tab === "results" ? (
        <Card flush>
          <Table<Result>
            rows={registeredHere ? [] : data.results}
            columns={[
              { key: "d", header: t("c.date"), render: (x) => app.date(x.at) },
              { key: "t", header: t("chart.test"), render: (x) => x.test },
              { key: "v", header: t("c.result"), num: true, render: (x) => <b style={{ color: x.flag ? "var(--bad)" : undefined }}>{x.value} {x.flag}</b> },
              { key: "u", header: t("chart.unit"), render: (x) => x.unit ?? "" },
              { key: "r", header: t("chart.range"), render: (x) => x.range ?? "" },
            ]}
          />
        </Card>
      ) : null}

      {tab === "consent" ? (
        <Grid cols={2}>
          <Card title={t("chart.consents")}>
            <dl className="kv">
              {(["treatment", "sms", "research", "spiritualCare"] as const).map((k) => (
                <div key={k} style={{ display: "contents" }}>
                  <dt>{t(`chart.consent.${k}`)}</dt>
                  <dd>{p.consent[k] ? <Badge tone="ok">{t("c.yes")}</Badge> : <Badge>{t("c.no")}</Badge>}</dd>
                </div>
              ))}
            </dl>
            <p className="small muted" style={{ marginBlockStart: 10 }}>{t("chart.consentNote")}</p>
            <Link href="/privacy/" className="btn small">{t("chart.dsr")}</Link>
          </Card>
          <Card title={t("chart.accessLog")} flush>
            <Table
              rows={accessLog.slice(0, 12)}
              empty={t("chart.noAccess")}
              columns={[
                { key: "at", header: t("c.time"), render: (a) => app.date(a.at, { dateStyle: "short", timeStyle: "short", timeZone: app.site.timeZone }) },
                { key: "u", header: t("chart.who"), render: (a) => <>{a.user}<div className="small muted">{t(`role.${a.role}`)}</div></> },
                { key: "a", header: t("c.actions"), render: (a) => <Badge tone={a.action === "denied" ? "bad" : "info"}>{a.action}</Badge> },
              ]}
            />
          </Card>
        </Grid>
      ) : null}

      {tab === "billing" ? (
        <Card title={t("chart.billing")} actions={<LinkButton href={`/billing/?patient=${p.id}`} small>{t("chart.openAccount")}</LinkButton>}>
          <dl className="kv">
            <dt>{t("c.payer")}</dt><dd>{p.payer}{p.memberNo ? <span className="mono small"> · {p.memberNo}</span> : null}</dd>
            <dt>{t("chart.charges")}</dt><dd className="num" style={{ textAlign: "start" }}>{app.money({ amount: charges, currency: cur })}</dd>
            <dt>{t("chart.paid")}</dt><dd>{app.money({ amount: paid, currency: cur })}</dd>
            <dt>{t("chart.expectedPayer")}</dt><dd>{app.money({ amount: covered, currency: cur })}</dd>
            <dt><b>{t("chart.patientDue")}</b></dt><dd><b>{app.money({ amount: charges - paid - covered, currency: cur })}</b></dd>
          </dl>
        </Card>
      ) : null}
    </Screen>
  );
}
