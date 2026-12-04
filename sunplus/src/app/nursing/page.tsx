"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { ARCHETYPES } from "@/lib/sites";
import { Badge, Button, Card, Field, Grid, PatientBanner, Screen, Sparkline, Table, Tabs } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useAllPatients } from "@/data/hooks";
import { fullName, staff, type Patient } from "@/data/people";
import { icdLabel } from "@/data/reference";
import { rng } from "@/data/rng";
import { baselineVitals, medsFor, news2, useBeds, wards, WARD_NOW, type Bed, type MarLine, type Vitals } from "@/data/inpatient";

/** One recorded action on the MAR. "undone" reverts the previous action; both stay in the audit trail. */
interface MarRec { siteId: string; patientId: string; key: string; status: "given" | "held" | "refused" | "undone"; at: string; witness?: string; verified?: "barcode" | "override" }
interface VitalsRec extends Vitals { siteId: string; patientId: string; score: number; at: string }
interface NoteRec { siteId: string; patientId: string; text: string; author: string; at: string }

type DoseStatus = "given" | "held" | "refused" | "due" | "overdue" | "scheduled";

const mins = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const NOW = mins(WARD_NOW);

function riskOf(score: number, anyThree: boolean): { key: "high" | "med" | "lowmed" | "low"; tone: "ok" | "warn" | "bad"; rank: number } {
  if (score >= 7) return { key: "high", tone: "bad", rank: 3 };
  if (score >= 5) return { key: "med", tone: "warn", rank: 2 };
  if (anyThree) return { key: "lowmed", tone: "warn", rank: 1 };
  return { key: "low", tone: "ok", rank: 0 };
}

/** Baseline status for a dose nobody has recorded on this device yet. */
function baselineStatus(patientId: string, key: string, time: string): DoseStatus {
  const m = mins(time);
  if (m > NOW + 30) return "scheduled";
  if (m >= NOW - 30) return "due";
  // Earlier today: most were given by the morning shift; a few were missed.
  if (m >= 10 * 60 && rng(`late-${patientId}-${key}`)() < 0.3) return "overdue";
  return "given";
}

/** Nursing workspace: risk-sorted patient list, medication administration, observations, notes and handover. */
export default function NursingPage() {
  const app = useApp();
  const t = app.t;
  const beds = useBeds();
  const all = useAllPatients();
  const ws = wards(app.siteId);
  const [wardId, setWardId] = useState(ws[0].id);
  const ward = ws.find((w) => w.id === wardId) ?? ws[0];
  const [pid, setPid] = useState<string | null>(null);
  const [tab, setTab] = useState<"mar" | "vitals" | "notes">("mar");

  const mar = app.list<MarRec>("mar").filter((m) => m.siteId === app.siteId);
  const vitals = app.list<VitalsRec>("vitals").filter((v) => v.siteId === app.siteId);
  const notes = app.list<NoteRec>("nursingNotes").filter((n) => n.siteId === app.siteId);

  const patientOf = (b: Bed) => all.find((x) => x.id === b.patientId);
  const latestNews = (patientId: string) => news2(vitals.find((v) => v.patientId === patientId) ?? baselineVitals(patientId).at(-1)!);

  /** Newest record wins; "undone" falls back to the baseline status. */
  const doseStatus = (patientId: string, key: string, time: string): DoseStatus => {
    const rec = mar.find((m) => m.patientId === patientId && m.key === key);
    if (rec && rec.status !== "undone") return rec.status;
    const base = baselineStatus(patientId, key, time);
    return base;
  };
  const doseCounts = (b: Bed, p: Patient) => {
    const st = medsFor(p, b.dx).flatMap((l) => l.times.map((tm) => doseStatus(p.id, `${l.code}@${tm}`, tm)));
    return { due: st.filter((s) => s === "due").length, overdue: st.filter((s) => s === "overdue").length };
  };

  // Occupied beds, highest early-warning risk first.
  const rows = beds
    .filter((b) => b.wardId === ward.id && b.status === "occupied" && b.patientId)
    .map((b) => {
      const p = patientOf(b);
      const n = latestNews(b.patientId!);
      return { b, p, n, risk: riskOf(n.score, n.anyThree) };
    })
    .filter((x): x is typeof x & { p: Patient } => !!x.p)
    .sort((a, z) => z.risk.rank - a.risk.rank || z.n.score - a.n.score || a.b.label.localeCompare(z.b.label));

  const [showAllUrgent, setShowAllUrgent] = useState(false);
  const urgent = rows.filter((x) => x.risk.key === "high" || x.risk.key === "lowmed");
  const current = rows.find((x) => x.p.id === pid) ?? rows[0];

  const band = (x: (typeof rows)[number]) => (
    <Badge tone={x.risk.tone}>
      {x.n.score} · {t(`nurse.risk.${x.risk.key}`)}
    </Badge>
  );

  return (
    <Screen
      area="clinical"
      resource="Nursing workspace"
      title={t("nav.nursing")}
      subtitle={t("nurse.subtitle", { time: WARD_NOW })}
      actions={
        <select className="select" aria-label={t("c.ward")} value={ward.id} onChange={(e) => { setWardId(e.target.value); setPid(null); }}>
          {ws.map((w) => <option key={w.id} value={w.id}>{t(`ward.kind.${w.kind}`)}</option>)}
        </select>
      }
    >
      {urgent.length ? (
        <div className="notice bad" role="alert" style={{ borderInlineStart: "5px solid var(--bad)", padding: "12px 16px" }}>
          <div className="row" style={{ marginBlockEnd: 6 }}>
            <Icon name="alert" size={20} />
            <b style={{ fontSize: 15 }}>{t("nurse.urgentTitle", { n: urgent.length })}</b>
          </div>
          <div className="stack" style={{ gap: 6 }}>
            {(showAllUrgent ? urgent : urgent.slice(0, 3)).map((x) => (
              <div key={x.b.id} className="spread" style={{ gap: 8 }}>
                <span>
                  <b>{x.b.label} · {fullName(x.p)}</b> — NEWS2 {x.n.score} ({t(`nurse.risk.${x.risk.key}`)}).{" "}
                  {t(`nurse.resp.${x.risk.key}`)}
                </span>
                <Button small onClick={() => { setPid(x.p.id); setTab("vitals"); }}>{t("nurse.openPatient")}</Button>
              </div>
            ))}
            {urgent.length > 3 ? (
              <div>
                <Button small onClick={() => setShowAllUrgent((v) => !v)}>
                  {showAllUrgent ? t("nurse.showFewer") : t("nurse.showAll", { n: urgent.length })}
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <Grid side>
        <div className="stack">
          {current ? (
            <>
              <PatientBanner p={current.p} extra={<Badge>{current.b.label} · {current.b.dx ? icdLabel(current.b.dx, app.lang) : ""}</Badge>} />
              <Card>
                <Tabs tabs={[{ key: "mar", label: t("nurse.mar") }, { key: "vitals", label: t("nurse.vitals") }, { key: "notes", label: t("nurse.notes") }]} value={tab} onChange={setTab} />
                {tab === "mar" ? <Mar key={current.p.id} bed={current.b} patient={current.p} status={doseStatus} /> : null}
                {tab === "vitals" ? <VitalsForm key={current.p.id} patient={current.p} saved={vitals.filter((v) => v.patientId === current.p.id)} /> : null}
                {tab === "notes" ? <Notes key={current.p.id} patient={current.p} notes={notes.filter((n) => n.patientId === current.p.id)} /> : null}
              </Card>
            </>
          ) : <Card><p className="muted">{t("nurse.empty")}</p></Card>}
        </div>

        <Card title={t("nurse.patients", { n: rows.length })} flush>
          <p className="small muted" style={{ margin: 0, padding: "8px 16px" }}>{t("nurse.sortedNote")}</p>
          <Table
            rows={rows}
            rowKey={(x) => x.b.id}
            onRow={(x) => setPid(x.p.id)}
            columns={[
              { key: "bed", header: t("c.bed"), render: (x) => <b>{x.b.label}</b> },
              { key: "p", header: t("c.patient"), render: (x) => <span style={x.b.id === current?.b.id ? { fontWeight: 650, color: "var(--brand)" } : undefined}>{fullName(x.p)}</span> },
              { key: "news", header: "NEWS2", render: band },
              { key: "doses", header: t("nurse.doses"), render: (x) => {
                const c = doseCounts(x.b, x.p);
                return (
                  <span className="row" style={{ gap: 4 }}>
                    {c.overdue ? <Badge tone="bad">{t("nurse.overdueN", { n: c.overdue })}</Badge> : null}
                    {c.due ? <Badge tone="warn">{t("nurse.dueN", { n: c.due })}</Badge> : null}
                    {!c.overdue && !c.due ? <span className="muted small">—</span> : null}
                  </span>
                );
              } },
            ]}
          />
        </Card>
      </Grid>

      <Card title={t("nurse.handover")} actions={<Button small onClick={() => { app.log("print", "Nursing handover", ward.id); window.print(); }}>{t("c.print")}</Button>} flush>
        <Table
          rows={rows}
          rowKey={(x) => x.b.id}
          columns={[
            { key: "bed", header: t("c.bed"), render: (x) => x.b.label },
            { key: "p", header: t("c.patient"), render: (x) => fullName(x.p) },
            { key: "s", header: t("nurse.sbar.s"), render: (x) => (x.b.dx ? icdLabel(x.b.dx, app.lang) : "—") },
            { key: "a", header: t("nurse.sbar.a"), render: (x) => <Badge tone={x.risk.tone}>NEWS2 {x.n.score} · {t(`nurse.risk.${x.risk.key}`)}</Badge> },
            { key: "due", header: t("nurse.doses"), render: (x) => { const c = doseCounts(x.b, x.p); return c.overdue || c.due ? <span className="small">{[c.overdue ? t("nurse.overdueN", { n: c.overdue }) : "", c.due ? t("nurse.dueN", { n: c.due }) : ""].filter(Boolean).join(" · ")}</span> : <span className="muted">0</span>; } },
            { key: "r", header: t("nurse.sbar.r"), render: (x) => { const n = notes.find((y) => y.patientId === x.p.id); return <span className="small">{n ? n.text.slice(0, 80) : t(`nurse.resp.${x.risk.key}`)}</span>; } },
          ]}
        />
      </Card>
    </Screen>
  );
}

function Mar({ bed, patient, status }: { bed: Bed; patient: Patient; status: (pid: string, key: string, time: string) => DoseStatus }) {
  const app = useApp();
  const t = app.t;
  const lines = medsFor(patient, bed.dx);
  const nurses = staff(app.siteId).filter((s) => s.role === "Nurse" || s.role === "Midwife");
  const [witnessFor, setWitnessFor] = useState<string | null>(null);
  const [witness, setWitness] = useState("");
  // Barcode verification: a feature switched on by archetype (D and E by default).
  const barcode = ARCHETYPES[app.site.archetype].features.includes("mar.barcode");
  const [scanFor, setScanFor] = useState<string | null>(null);
  const [scan, setScan] = useState<{ wrist: boolean; med: boolean }>({ wrist: false, med: false });
  const [verified, setVerified] = useState<Record<string, "barcode" | "override">>({});
  const startGiven = (l: MarLine, tm: string, key: string) => {
    if (barcode && !verified[key]) { setScanFor(key); setScan({ wrist: false, med: false }); return; }
    if (l.highRisk) setWitnessFor(key); else record(l, tm, key, "given");
  };
  const afterScan = (l: MarLine, tm: string, key: string, how: "barcode" | "override") => {
    setVerified((v) => ({ ...v, [key]: how }));
    setScanFor(null);
    if (l.highRisk) setWitnessFor(key); else record(l, tm, key, "given", undefined, how);
  };

  const doses = lines
    .flatMap((l) => l.times.map((tm) => ({ l, tm, key: `${l.code}@${tm}` })))
    .sort((a, z) => a.tm.localeCompare(z.tm));

  const tone = (s: DoseStatus) => (s === "given" ? "ok" : s === "due" ? "warn" : s === "overdue" || s === "held" || s === "refused" ? "bad" : undefined);

  const record = (l: MarLine, tm: string, key: string, s: "given" | "held" | "refused", witnessName?: string, how?: "barcode" | "override") => {
    const check = how ?? verified[key];
    app.save<MarRec>(
      "mar",
      { siteId: app.siteId, patientId: patient.id, key, status: s, at: new Date().toISOString(), witness: witnessName, verified: s === "given" ? check : undefined },
      { kind: "Medication administration", summary: `${t(`nurse.dose.${s}`)}: ${l.drug} ${tm} · ${fullName(patient)}${witnessName ? ` · ${t("nurse.witnessBy", { name: witnessName })}` : ""}${s === "given" && check ? ` · ${t(`nurse.scan.${check}`)}` : ""}` },
    );
    setWitnessFor(null);
    setWitness("");
    // A mistaken tap can be undone for a few seconds. The undo is itself a
    // recorded correction, so the audit trail shows both facts.
    app.toast(
      t("nurse.recorded", { status: t(`nurse.dose.${s}`), drug: l.drug, time: tm }),
      "ok",
      {
        label: t("c.undo"),
        run: () => {
          app.save<MarRec>(
            "mar",
            { siteId: app.siteId, patientId: patient.id, key, status: "undone", at: new Date().toISOString() },
            { kind: "MAR correction", summary: `${t("c.undo")}: ${t(`nurse.dose.${s}`)} ${l.drug} ${tm} · ${fullName(patient)}` },
          );
        },
      },
      8000,
    );
  };

  return (
    <div className="stack">
      {patient.allergies.length ? <div className="notice bad">⚠ {t("nurse.allergyCheck", { list: patient.allergies.join(", ") })}</div> : null}
      <div className="table-wrap">
        <table className="t">
          <thead>
            <tr>
              <th>{t("c.time")}</th>
              <th>{t("nurse.drug")}</th>
              <th>{t("c.status")}</th>
              <th>{t("c.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {doses.map(({ l, tm, key }) => {
              const s = status(patient.id, key, tm);
              const open = s === "due" || s === "overdue" || s === "scheduled";
              const asking = witnessFor === key;
              return (
                <tr key={key} style={s === "overdue" ? { background: "var(--bad-soft)" } : s === "due" ? { background: "var(--warn-soft)" } : undefined}>
                  <td><span className="mono" style={{ fontSize: 14, fontWeight: 600 }}>{tm}</span></td>
                  <td>
                    <b>{l.drug}</b>{" "}
                    {l.highRisk ? <Badge tone="info">{t("nurse.doubleCheck")}</Badge> : null}
                    <div className="small muted">{l.dose} · {l.route}</div>
                    {l.allergyClash ? <div className="small" style={{ color: "var(--bad)", fontWeight: 600 }}>{t("nurse.allergyStop", { drug: l.drug, allergy: l.allergyClash })}</div> : null}
                  </td>
                  <td><Badge tone={tone(s)}>{t(`nurse.dose.${s}`)}</Badge></td>
                  <td style={{ minWidth: 260 }}>
                    {open && !l.allergyClash ? (
                      scanFor === key ? (
                        <div className="stack" style={{ gap: 6 }}>
                          <span className="small"><b>{t("nurse.scan.title")}</b></span>
                          <Button onClick={() => setScan((x) => ({ ...x, wrist: true }))} disabled={scan.wrist}>
                            {scan.wrist ? `✓ ${t("nurse.scan.wristOk", { mrn: patient.mrn })}` : `▮▯▮ ${t("nurse.scan.wrist")}`}
                          </Button>
                          <Button onClick={() => setScan((x) => ({ ...x, med: true }))} disabled={scan.med}>
                            {scan.med ? `✓ ${t("nurse.scan.medOk", { drug: l.drug })}` : `▮▯▮ ${t("nurse.scan.med")}`}
                          </Button>
                          <div className="row">
                            <Button variant="primary" disabled={!scan.wrist || !scan.med} onClick={() => afterScan(l, tm, key, "barcode")}>{t("nurse.scan.continue")}</Button>
                            <Button small onClick={() => afterScan(l, tm, key, "override")}>{t("nurse.scan.cantScan")}</Button>
                            <Button small onClick={() => setScanFor(null)}>{t("c.cancel")}</Button>
                          </div>
                        </div>
                      ) : asking ? (
                        <div className="stack" style={{ gap: 6 }}>
                          <span className="small">{t("nurse.witnessHint")}</span>
                          <select className="select" aria-label={t("nurse.witness")} value={witness} onChange={(e) => setWitness(e.target.value)} style={{ minHeight: "var(--target)" }}>
                            <option value="">{t("nurse.chooseWitness")}</option>
                            {nurses.map((n) => <option key={n.id} value={n.name}>{n.name} · {n.dept}</option>)}
                          </select>
                          <div className="row">
                            <Button variant="primary" disabled={!witness} onClick={() => record(l, tm, key, "given", witness)}>{t("nurse.confirmGiven")}</Button>
                            <Button onClick={() => { setWitnessFor(null); setWitness(""); }}>{t("c.cancel")}</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="row" style={{ gap: 6 }}>
                          <Button variant="primary" onClick={() => startGiven(l, tm, key)}>{t("nurse.dose.given")}</Button>
                          <Button onClick={() => record(l, tm, key, "held")}>{t("nurse.dose.held")}</Button>
                          <Button variant="danger" onClick={() => record(l, tm, key, "refused")}>{t("nurse.dose.refused")}</Button>
                        </div>
                      )
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted" style={{ margin: 0 }}>{t("nurse.marNote")}</p>
      {barcode ? <p className="small muted" style={{ margin: 0 }}>▮▯▮ {t("nurse.scan.featureNote", { a: app.site.archetype })}</p> : null}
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
    <input className="input" type="number" inputMode="decimal" step={step} value={v[k] as number} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} style={{ minHeight: "var(--target)" }} />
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
          <select className="select" value={v.avpu} onChange={(e) => setV({ ...v, avpu: e.target.value as Vitals["avpu"] })} style={{ minHeight: "var(--target)" }}>
            {(["A", "C", "V", "P", "U"] as const).map((a) => <option key={a} value={a}>{a} · {t(`nurse.avpu.${a}`)}</option>)}
          </select>
        </Field>
        <label className="check" style={{ alignSelf: "end" }}>
          <input type="checkbox" checked={v.o2} onChange={(e) => setV({ ...v, o2: e.target.checked })} /> {t("nurse.v.o2")}
        </label>
      </Grid>
      <div className={`notice ${risk.tone === "ok" ? "ok" : risk.tone === "bad" ? "bad" : "warn"}`} role={risk.rank >= 1 ? "alert" : undefined}>
        <div className="spread">
          <b style={{ fontSize: 16 }}>NEWS2 {res.score} · {t(`nurse.risk.${risk.key}`)}</b>
          <Sparkline values={trend} color="currentColor" />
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
