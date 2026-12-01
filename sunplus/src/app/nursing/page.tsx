"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, PatientBanner, Screen, Sparkline, Table, Tabs } from "@/components/ui";
import { useAllPatients } from "@/data/hooks";
import { fullName, type Patient } from "@/data/people";
import { icdLabel } from "@/data/reference";
import { baselineVitals, medsFor, news2, useBeds, wards, WARD_NOW, type Bed, type Vitals } from "@/data/inpatient";

interface MarRec { siteId: string; patientId: string; key: string; status: "given" | "held" | "refused"; at: string }
interface VitalsRec extends Vitals { siteId: string; patientId: string; score: number; at: string }
interface NoteRec { siteId: string; patientId: string; text: string; author: string; at: string }

type DoseStatus = "given" | "held" | "refused" | "due" | "scheduled";

function riskOf(score: number, anyThree: boolean): { key: string; tone: "ok" | "warn" | "bad" } {
  if (score >= 7) return { key: "high", tone: "bad" };
  if (score >= 5) return { key: "med", tone: "warn" };
  if (anyThree) return { key: "lowmed", tone: "warn" };
  return { key: "low", tone: "ok" };
}

/** Nursing workspace: medication administration, observations with early-warning score, notes and handover. */
export default function NursingPage() {
  const app = useApp();
  const t = app.t;
  const beds = useBeds();
  const all = useAllPatients();
  const ws = wards(app.siteId);
  const [wardId, setWardId] = useState(ws[0].id);
  const ward = ws.find((w) => w.id === wardId) ?? ws[0];
  const occupied = beds.filter((b) => b.wardId === ward.id && b.status === "occupied" && b.patientId);
  const [pid, setPid] = useState<string | null>(null);
  const current = occupied.find((b) => b.patientId === pid) ?? occupied[0];
  const patient = all.find((p) => p.id === current?.patientId);
  const [tab, setTab] = useState<"mar" | "vitals" | "notes">("mar");

  const mar = app.list<MarRec>("mar").filter((m) => m.siteId === app.siteId);
  const vitals = app.list<VitalsRec>("vitals").filter((v) => v.siteId === app.siteId);
  const notes = app.list<NoteRec>("nursingNotes").filter((n) => n.siteId === app.siteId);

  const latestNews = (patientId: string) => {
    const saved = vitals.find((v) => v.patientId === patientId);
    const v = saved ?? baselineVitals(patientId).at(-1)!;
    return news2(v);
  };
  const doseStatus = (patientId: string, key: string, time: string): DoseStatus => {
    const rec = mar.find((m) => m.patientId === patientId && m.key === key);
    if (rec) return rec.status;
    if (time < "12:00") return "given";
    if (time <= WARD_NOW) return "due";
    return "scheduled";
  };
  const dueCount = (b: Bed) => medsFor(b.patientId!, b.dx).flatMap((l) => l.times.map((tm) => doseStatus(b.patientId!, `${l.drug}@${tm}`, tm))).filter((s) => s === "due").length;
  const pName = (id?: string) => { const p = all.find((x) => x.id === id); return p ? fullName(p) : "—"; };

  return (
    <Screen
      area="clinical"
      resource="Nursing workspace"
      title={t("nav.nursing")}
      subtitle={t("nurse.subtitle", { time: WARD_NOW })}
      actions={
        <select className="select" value={ward.id} onChange={(e) => { setWardId(e.target.value); setPid(null); }}>
          {ws.map((w) => <option key={w.id} value={w.id}>{t(`ward.kind.${w.kind}`)}</option>)}
        </select>
      }
    >
      <Grid side>
        <div className="stack">
          {patient && current ? (
            <>
              <PatientBanner p={patient} extra={<Badge>{current.label} · {current.dx ? icdLabel(current.dx, app.lang) : ""}</Badge>} />
              <Card>
                <Tabs tabs={[{ key: "mar", label: t("nurse.mar") }, { key: "vitals", label: t("nurse.vitals") }, { key: "notes", label: t("nurse.notes") }]} value={tab} onChange={setTab} />
                {tab === "mar" ? <Mar bed={current} patient={patient} status={doseStatus} /> : null}
                {tab === "vitals" ? <VitalsForm key={patient.id} patient={patient} saved={vitals.filter((v) => v.patientId === patient.id)} /> : null}
                {tab === "notes" ? <Notes key={patient.id} patient={patient} notes={notes.filter((n) => n.patientId === patient.id)} /> : null}
              </Card>
            </>
          ) : <Card><p className="muted">{t("nurse.empty")}</p></Card>}
        </div>

        <Card title={t("nurse.patients", { n: occupied.length })} flush>
          <Table<Bed>
            rows={occupied}
            rowKey={(b) => b.id}
            onRow={(b) => setPid(b.patientId!)}
            columns={[
              { key: "bed", header: t("c.bed"), render: (b) => <b>{b.label}</b> },
              { key: "p", header: t("c.patient"), render: (b) => <span style={b.id === current?.id ? { fontWeight: 650, color: "var(--brand)" } : undefined}>{pName(b.patientId)}</span> },
              { key: "news", header: "NEWS2", render: (b) => { const n = latestNews(b.patientId!); return <Badge tone={riskOf(n.score, n.anyThree).tone}>{n.score}</Badge>; } },
            ]}
          />
        </Card>
      </Grid>

      <Card title={t("nurse.handover")} actions={<Button small onClick={() => { app.log("print", "Nursing handover", ward.id); window.print(); }}>{t("c.print")}</Button>} flush>
        <Table<Bed>
          rows={occupied}
          rowKey={(b) => b.id}
          columns={[
            { key: "bed", header: t("c.bed"), render: (b) => b.label },
            { key: "p", header: t("c.patient"), render: (b) => pName(b.patientId) },
            { key: "s", header: t("nurse.sbar.s"), render: (b) => (b.dx ? icdLabel(b.dx, app.lang) : "—") },
            { key: "a", header: t("nurse.sbar.a"), render: (b) => { const n = latestNews(b.patientId!); const r = riskOf(n.score, n.anyThree); return <Badge tone={r.tone}>NEWS2 {n.score} · {t(`nurse.risk.${r.key}`)}</Badge>; } },
            { key: "due", header: t("nurse.dosesDue"), render: (b) => { const d = dueCount(b); return d ? <Badge tone="warn">{d}</Badge> : <span className="muted">0</span>; } },
            { key: "r", header: t("nurse.sbar.r"), render: (b) => { const n = notes.find((x) => x.patientId === b.patientId); const r = riskOf(latestNews(b.patientId!).score, false); return <span className="small">{n ? n.text.slice(0, 80) : t(`nurse.resp.${r.key}`)}</span>; } },
          ]}
        />
      </Card>
    </Screen>
  );
}

function Mar({ bed, patient, status }: { bed: Bed; patient: Patient; status: (pid: string, key: string, time: string) => DoseStatus }) {
  const app = useApp();
  const t = app.t;
  const lines = medsFor(patient.id, bed.dx);
  const tone = (s: DoseStatus) => (s === "given" ? "ok" : s === "due" ? "warn" : s === "held" || s === "refused" ? "bad" : undefined);
  const act = (key: string, s: MarRec["status"]) =>
    app.save<MarRec>("mar", { siteId: app.siteId, patientId: patient.id, key, status: s, at: new Date().toISOString() }, { kind: "Medication administration", summary: `${t(`nurse.dose.${s}`)}: ${key} · ${fullName(patient)}` });
  return (
    <div className="stack">
      {patient.allergies.length ? <div className="notice bad">⚠ {t("nurse.allergyCheck", { list: patient.allergies.join(", ") })}</div> : null}
      <Table
        rows={lines.flatMap((l) => l.times.map((tm) => ({ l, tm, key: `${l.drug}@${tm}` })))}
        rowKey={(r) => r.key}
        columns={[
          { key: "time", header: t("c.time"), render: (r) => <span className="mono">{r.tm}</span> },
          { key: "drug", header: t("nurse.drug"), render: (r) => <><b>{r.l.drug}</b> <span className="muted small">{r.l.dose} · {r.l.route}</span></> },
          { key: "st", header: t("c.status"), render: (r) => { const s = status(patient.id, r.key, r.tm); return <Badge tone={tone(s)}>{t(`nurse.dose.${s}`)}</Badge>; } },
          { key: "act", header: t("c.actions"), render: (r) => {
            const s = status(patient.id, r.key, r.tm);
            if (s !== "due" && s !== "scheduled") return null;
            return (
              <div className="row">
                <Button small variant="primary" onClick={() => act(r.key, "given")}>{t("nurse.dose.given")}</Button>
                <Button small onClick={() => act(r.key, "held")}>{t("nurse.dose.held")}</Button>
                <Button small variant="danger" onClick={() => act(r.key, "refused")}>{t("nurse.dose.refused")}</Button>
              </div>
            );
          } },
        ]}
      />
    </div>
  );
}

function VitalsForm({ patient, saved }: { patient: Patient; saved: VitalsRec[] }) {
  const app = useApp();
  const t = app.t;
  const base = baselineVitals(patient.id);
  const [v, setV] = useState<Vitals>(saved[0] ?? base[base.length - 1]);
  const res = news2(v);
  const risk = riskOf(res.score, res.anyThree);
  const trend = useMemo(() => [...base.map((b) => news2(b).score), ...saved.slice().reverse().map((s) => s.score)], [base, saved]);
  const num = (k: keyof Vitals, step = 1) => (
    <input className="input" type="number" step={step} value={v[k] as number} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} />
  );
  return (
    <div className="stack">
      <Grid cols={4}>
        <Field label={t("nurse.v.rr")}>{num("rr")}</Field>
        <Field label={t("nurse.v.spo2")}>{num("spo2")}</Field>
        <Field label={t("nurse.v.sbp")}>{num("sbp")}</Field>
        <Field label={t("nurse.v.hr")}>{num("hr")}</Field>
        <Field label={t("nurse.v.temp")}>{num("temp", 0.1)}</Field>
        <Field label={t("nurse.v.avpu")}>
          <select className="select" value={v.avpu} onChange={(e) => setV({ ...v, avpu: e.target.value as Vitals["avpu"] })}>
            {(["A", "C", "V", "P", "U"] as const).map((a) => <option key={a} value={a}>{a} · {t(`nurse.avpu.${a}`)}</option>)}
          </select>
        </Field>
        <label className="check" style={{ alignSelf: "end" }}>
          <input type="checkbox" checked={v.o2} onChange={(e) => setV({ ...v, o2: e.target.checked })} /> {t("nurse.v.o2")}
        </label>
      </Grid>
      <div className={`notice ${risk.tone === "ok" ? "ok" : risk.tone === "bad" ? "bad" : "warn"}`}>
        <div className="spread">
          <b style={{ fontSize: 16 }}>NEWS2 {res.score} · {t(`nurse.risk.${risk.key}`)}</b>
          <Sparkline values={trend} />
        </div>
        <div>{t(`nurse.resp.${risk.key}`)}</div>
      </div>
      <div className="row">
        <Button variant="primary" onClick={() => app.save<VitalsRec>("vitals", { ...v, siteId: app.siteId, patientId: patient.id, score: res.score, at: new Date().toISOString() }, { kind: "Observations", summary: `NEWS2 ${res.score} · ${fullName(patient)}` })}>
          {t("nurse.saveVitals")}
        </Button>
        <span className="small muted">{t("nurse.lastSaved", { n: saved.length })}</span>
      </div>
    </div>
  );
}

function Notes({ patient, notes }: { patient: Patient; notes: NoteRec[] }) {
  const app = useApp();
  const t = app.t;
  const [text, setText] = useState("");
  return (
    <div className="stack">
      <Field label={t("nurse.newNote")}>
        <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("nurse.notePlaceholder")} />
      </Field>
      <div>
        <Button variant="primary" disabled={!text.trim()} onClick={() => { app.save<NoteRec>("nursingNotes", { siteId: app.siteId, patientId: patient.id, text: text.trim(), author: app.userName, at: new Date().toISOString() }, { kind: "Nursing note", summary: fullName(patient) }); setText(""); }}>
          {t("c.save")}
        </Button>
      </div>
      <ul className="timeline">
        {notes.map((n, i) => (
          <li key={i}><div className="small muted">{app.date(n.at, { dateStyle: "medium", timeStyle: "short" })} · {n.author}</div>{n.text}</li>
        ))}
        <li><div className="small muted">06:00 · {t("nurse.nightNurse")}</div>{t("nurse.syntheticNote")}</li>
      </ul>
    </div>
  );
}
