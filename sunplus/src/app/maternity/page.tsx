"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen, Stat, Table } from "@/components/ui";
import { chartHref, useAllPatients } from "@/data/hooks";
import { fullName } from "@/data/people";
import { icdLabel } from "@/data/reference";
import { crossedLine, labourBoard, type Labour } from "@/data/inpatient";

interface Delivery {
  siteId: string;
  motherId: string;
  mode: "svd" | "assisted" | "cs";
  outcome: "live" | "still";
  babySex: "F" | "M";
  weight: number;
  apgar1: number;
  apgar5: number;
  bloodLoss: number;
  oxytocin: boolean;
  notes: string;
  at: string;
}

const SIZE_FACTOR: Record<string, number> = { manila: 1, kisii: 0.45, bouake: 0.12 };

/** Labour ward: board, partograph and delivery record. */
export default function MaternityPage() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const board = labourBoard(app.siteId);
  const [sel, setSel] = useState(board[0]?.id);
  const cur = board.find((l) => l.id === sel) ?? board[0];
  const saved = app.list<Delivery>("deliveries").filter((d) => d.siteId === app.siteId);
  const f = SIZE_FACTOR[app.siteId] ?? 1;
  const baseDeliveries = Math.round(212 * f);
  const baseCs = Math.round(61 * f);
  const deliveries = baseDeliveries + saved.length;
  const cs = baseCs + saved.filter((d) => d.mode === "cs").length;
  const pName = (id: string) => { const p = all.find((x) => x.id === id); return p ? fullName(p) : "—"; };
  const status = (l: Labour) => (crossedLine(l, 4) ? "action" : crossedLine(l, 0) ? "alert" : "normal");

  return (
    <Screen area="clinical" resource="Labor ward" title={t("nav.maternity")} subtitle={t("mat.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("mat.inLabour")} value={app.num(board.length)} hint={t("mat.actionN", { n: board.filter((l) => status(l) === "action").length })} />
        <Stat label={t("mat.deliveriesMonth")} value={app.num(deliveries)} />
        <Stat label={t("mat.csRate")} value={app.num(cs / Math.max(1, deliveries), { style: "percent", maximumFractionDigits: 1 })} tone={cs / deliveries > 0.3 ? "warn" : undefined} />
        <Stat label={t("mat.ancMonth")} value={app.num(Math.round(1340 * f))} hint={t("mat.ancHint", { n: app.num(Math.round(318 * f)) })} />
      </Grid>

      <Card title={t("mat.board")} flush>
        <Table<Labour>
          rows={board}
          rowKey={(l) => l.id}
          onRow={(l) => setSel(l.id)}
          columns={[
            { key: "p", header: t("c.patient"), render: (l) => <span style={l.id === cur?.id ? { fontWeight: 650, color: "var(--brand)" } : undefined}>{pName(l.patientId)}</span> },
            { key: "gp", header: "G/P", render: (l) => `G${l.gravida} P${l.para}` },
            { key: "ga", header: t("mat.gestation"), render: (l) => t("mat.weeks", { n: l.gestation }) },
            { key: "adm", header: t("mat.admitted"), render: (l) => app.date(l.admittedAt, { timeStyle: "short", timeZone: app.site.timeZone }) },
            { key: "cx", header: t("mat.cervix"), render: (l) => `${l.cervix.at(-1)!.cm} cm` },
            { key: "fhr", header: t("mat.fhr"), render: (l) => <Badge tone={l.fhr > 160 || l.fhr < 110 ? "bad" : "ok"}>{l.fhr}/min</Badge> },
            { key: "mem", header: t("mat.membranes"), render: (l) => t(`mat.mem.${l.membranes}`) },
            { key: "risk", header: t("mat.risk"), render: (l) => (l.risk ? <Badge tone="bad">{icdLabel(l.risk, app.lang)}</Badge> : "—") },
            { key: "st", header: t("mat.partograph"), render: (l) => { const s = status(l); return <Badge tone={s === "action" ? "bad" : s === "alert" ? "warn" : "ok"}>{t(`mat.pg.${s}`)}</Badge>; } },
          ]}
        />
      </Card>

      {cur ? (
        <Grid cols={2}>
          <Card title={`${t("mat.partograph")} · ${pName(cur.patientId)}`} actions={<Link href={chartHref(cur.patientId)} className="small">{t("mat.openChart")}</Link>}>
            <Partograph l={cur} />
            {status(cur) === "action" ? <div className="notice bad" style={{ marginBlockStart: 10 }}>{t("mat.actionAdvice")}</div> : null}
            <p className="small muted" style={{ marginBlockStart: 8 }}>{t("mat.contractions", { n: cur.contractions })}</p>
          </Card>
          <DeliveryForm key={cur.id} motherId={cur.patientId} motherName={pName(cur.patientId)} />
        </Grid>
      ) : null}

      <Card title={t("mat.recorded")} flush>
        <Table<Delivery>
          rows={saved}
          empty={t("mat.noneRecorded")}
          columns={[
            { key: "at", header: t("c.time"), render: (d) => app.date(d.at, { dateStyle: "medium", timeStyle: "short" }) },
            { key: "m", header: t("mat.mother"), render: (d) => pName(d.motherId) },
            { key: "mode", header: t("mat.mode"), render: (d) => t(`mat.mode.${d.mode}`) },
            { key: "o", header: t("mat.outcome"), render: (d) => <Badge tone={d.outcome === "live" ? "ok" : "bad"}>{t(`mat.out.${d.outcome}`)}</Badge> },
            { key: "w", header: t("mat.weight"), num: true, render: (d) => `${app.num(d.weight)} g` },
            { key: "ap", header: "APGAR", render: (d) => `${d.apgar1} / ${d.apgar5}` },
            { key: "pph", header: "PPH", render: (d) => (isPph(d) ? <Badge tone="bad">{app.num(d.bloodLoss)} mL</Badge> : <span className="muted">{app.num(d.bloodLoss)} mL</span>) },
            { key: "nb", header: "", render: (d) => (d.outcome === "live" ? <Link href={`/patients/register/?mother=${d.motherId}`}>{t("mat.registerNewborn")}</Link> : null) },
          ]}
        />
      </Card>
    </Screen>
  );
}

function isPph(d: Pick<Delivery, "bloodLoss" | "mode">): boolean {
  return d.bloodLoss >= (d.mode === "cs" ? 1000 : 500);
}

/** Simplified WHO partograph: cervical dilatation against hours, with alert and action lines. */
function Partograph({ l }: { l: Labour }) {
  const app = useApp();
  const W = 440, H = 250, L = 34, B = 26, T = 8, R = 8;
  const x = (h: number) => L + (h / 12) * (W - L - R);
  const y = (cm: number) => T + (1 - cm / 10) * (H - T - B);
  const s = l.cervix[0];
  const alertEnd = 10 - s.cm;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={app.t("mat.partograph")} style={{ direction: "ltr" }}>
      {Array.from({ length: 11 }, (_, i) => (
        <g key={`y${i}`}>
          <line x1={L} x2={W - R} y1={y(i)} y2={y(i)} stroke="var(--border)" />
          <text x={L - 6} y={y(i) + 4} fontSize="10" textAnchor="end" fill="var(--muted)">{i}</text>
        </g>
      ))}
      {Array.from({ length: 13 }, (_, h) => (
        <g key={`x${h}`}>
          <line x1={x(h)} x2={x(h)} y1={T} y2={H - B} stroke="var(--border)" strokeDasharray={h % 2 ? "2 3" : undefined} />
          <text x={x(h)} y={H - B + 14} fontSize="10" textAnchor="middle" fill="var(--muted)">{h}h</text>
        </g>
      ))}
      <line x1={x(0)} y1={y(s.cm)} x2={x(alertEnd)} y2={y(10)} stroke="var(--warn-line)" strokeWidth="2" />
      <text x={x(alertEnd) - 4} y={y(10) + 12} fontSize="10" textAnchor="end" fill="var(--warn)">{app.t("mat.alertLine")}</text>
      <line x1={x(4)} y1={y(s.cm)} x2={x(4 + alertEnd)} y2={y(10)} stroke="var(--bad)" strokeWidth="2" />
      <text x={x(4 + alertEnd) + 4} y={y(10) + 12} fontSize="10" fill="var(--bad)">{app.t("mat.actionLine")}</text>
      <polyline fill="none" stroke="var(--brand)" strokeWidth="2" points={l.cervix.map((p) => `${x(p.h)},${y(p.cm)}`).join(" ")} />
      {l.cervix.map((p, i) => (
        <g key={i} stroke="var(--brand)" strokeWidth="2.5">
          <line x1={x(p.h) - 5} y1={y(p.cm) - 5} x2={x(p.h) + 5} y2={y(p.cm) + 5} />
          <line x1={x(p.h) - 5} y1={y(p.cm) + 5} x2={x(p.h) + 5} y2={y(p.cm) - 5} />
        </g>
      ))}
      <text x={4} y={T + 4} fontSize="10" fill="var(--muted)" transform={`rotate(-90 10 ${H / 2})`}>cm</text>
    </svg>
  );
}

function DeliveryForm({ motherId, motherName }: { motherId: string; motherName: string }) {
  const app = useApp();
  const t = app.t;
  const [d, setD] = useState<Omit<Delivery, "siteId" | "motherId" | "at">>({ mode: "svd", outcome: "live", babySex: "F", weight: 3100, apgar1: 8, apgar5: 9, bloodLoss: 300, oxytocin: true, notes: "" });
  const [done, setDone] = useState(false);
  const set = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) => setD({ ...d, [k]: v });
  const sel = <K extends keyof typeof d>(k: K, opts: string[], prefix: string) => (
    <select className="select" value={String(d[k])} onChange={(e) => set(k, e.target.value as (typeof d)[K])}>
      {opts.map((o) => <option key={o} value={o}>{t(`${prefix}.${o}`)}</option>)}
    </select>
  );
  const numIn = (k: "weight" | "apgar1" | "apgar5" | "bloodLoss", max: number) => (
    <input className="input" type="number" min={0} max={max} value={d[k]} onChange={(e) => set(k, Number(e.target.value))} />
  );
  const pph = isPph(d);
  return (
    <Card title={`${t("mat.deliveryRecord")} · ${motherName}`}>
      <div className="stack">
        <Grid cols={2}>
          <Field label={t("mat.mode")}>{sel("mode", ["svd", "assisted", "cs"], "mat.mode")}</Field>
          <Field label={t("mat.outcome")}>{sel("outcome", ["live", "still"], "mat.out")}</Field>
          <Field label={t("mat.babySex")}>
            <select className="select" value={d.babySex} onChange={(e) => set("babySex", e.target.value as "F" | "M")}>
              <option value="F">{t("c.female")}</option>
              <option value="M">{t("c.male")}</option>
            </select>
          </Field>
          <Field label={`${t("mat.weight")} (g)`}>{numIn("weight", 6000)}</Field>
          <Field label={t("mat.apgar1")}>{numIn("apgar1", 10)}</Field>
          <Field label={t("mat.apgar5")}>{numIn("apgar5", 10)}</Field>
          <Field label={`${t("mat.bloodLoss")} (mL)`} hint={pph ? t("mat.pphFlag") : undefined}>{numIn("bloodLoss", 5000)}</Field>
          <label className="check" style={{ alignSelf: "center" }}>
            <input type="checkbox" checked={d.oxytocin} onChange={(e) => set("oxytocin", e.target.checked)} /> {t("mat.oxytocin")}
          </label>
        </Grid>
        {pph ? <div className="notice bad">{t("mat.pphAdvice")}</div> : null}
        {d.apgar5 < 7 && d.outcome === "live" ? <div className="notice warn">{t("mat.lowApgar")}</div> : null}
        <Field label={t("c.notes")}><textarea className="textarea" value={d.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
        <div className="row">
          <Button variant="primary" onClick={() => { app.save<Delivery>("deliveries", { ...d, siteId: app.siteId, motherId, at: new Date().toISOString() }, { kind: "Delivery", summary: `${t(`mat.mode.${d.mode}`)} · ${motherName}` }); setDone(true); }}>
            {t("mat.saveDelivery")}
          </Button>
          {done && d.outcome === "live" ? <Link className="btn" href={`/patients/register/?mother=${motherId}`}>{t("mat.registerNewborn")}</Link> : null}
        </div>
      </div>
    </Card>
  );
}
