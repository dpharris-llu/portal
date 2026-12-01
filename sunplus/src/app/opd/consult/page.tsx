"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, LinkButton, PatientBanner, Screen, Table } from "@/components/ui";
import { chartHref, useAllPatients, useParam, usePatient } from "@/data/hooks";
import { fullName } from "@/data/people";
import { DRUGS, ICD10, LAB_TESTS, SERVICES, icdLabel, localPrice } from "@/data/reference";
import { convert, type Money } from "@/lib/money";

interface DrugLine { code: string; qty: number; sig: string }

/** Outpatient consultation: SOAP note, vitals, ICD-10 diagnosis, orders, charges. */
export default function Consult() {
  const app = useApp();
  const t = app.t;
  const router = useRouter();
  const id = useParam("patient");
  const p = usePatient(id);
  const all = useAllPatients();
  const [pick, setPick] = useState("");

  const [soap, setSoap] = useState({ s: "", o: "", a: "", p: "" });
  const [v, setV] = useState({ sys: "", dia: "", pulse: "", temp: "", weight: "", spo2: "" });
  const [dxQuery, setDxQuery] = useState("");
  const [dx, setDx] = useState<string[]>([]);
  const [labs, setLabs] = useState<string[]>([]);
  const [imaging, setImaging] = useState<string[]>([]);
  const [drugs, setDrugs] = useState<DrugLine[]>([]);
  const [drugCode, setDrugCode] = useState(DRUGS[0].code);
  const [secondOpinion, setSecondOpinion] = useState(false);

  const cur = app.site.baseCurrency;
  const dxMatches = useMemo(() => {
    const q = dxQuery.trim().toLowerCase();
    if (!q) return [];
    return ICD10.filter((r) => r.code.toLowerCase().includes(q) || icdLabel(r.code, app.lang).toLowerCase().includes(q) || r.en.toLowerCase().includes(q)).slice(0, 8);
  }, [dxQuery, app.lang]);

  const charges = useMemo(() => {
    const lines: { label: string; money: Money }[] = [];
    const consult = SERVICES.find((s) => s.code === "CONS-GP")!;
    lines.push({ label: consult.name, money: { amount: localPrice(consult.usd, cur), currency: cur } });
    labs.forEach((c) => { const l = LAB_TESTS.find((x) => x.code === c)!; lines.push({ label: l.name, money: { amount: localPrice(l.usd, cur), currency: cur } }); });
    imaging.forEach((c) => { const s = SERVICES.find((x) => x.code === c)!; lines.push({ label: s.name, money: { amount: localPrice(s.usd, cur), currency: cur } }); });
    drugs.forEach((d) => { const g = DRUGS.find((x) => x.code === d.code)!; lines.push({ label: `${g.name} × ${d.qty}`, money: { amount: localPrice(g.unitUsd * d.qty, cur), currency: cur } }); });
    // A partner specialist abroad bills in US dollars.
    if (secondOpinion) lines.push({ label: t("consult.secondOpinion"), money: { amount: 25, currency: "USD" } });
    return lines;
  }, [labs, imaging, drugs, secondOpinion, cur, t]);

  if (!p) {
    return (
      <Screen area="clinical" resource="Consultation" title={t("consult.title")} subtitle={t("consult.choose")}>
        <Card>
          <div className="row">
            <select className="select" style={{ maxWidth: 420 }} value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">—</option>
              {all.slice(0, 60).map((x) => <option key={x.id} value={x.id}>{fullName(x)} · {x.mrn}</option>)}
            </select>
            <Button variant="primary" disabled={!pick} onClick={() => router.push(`/opd/consult/?patient=${pick}`)}>{t("c.open")}</Button>
            <LinkButton href="/opd/">{t("nav.opd")}</LinkButton>
          </div>
        </Card>
      </Screen>
    );
  }

  const toggle = (list: string[], set: (x: string[]) => void, code: string) => set(list.includes(code) ? list.filter((c) => c !== code) : [...list, code]);
  const allergyClash = drugs.some((d) => p.allergies.includes("Penicillin") && d.code === "AMOX500");
  const canSign = dx.length > 0 && (soap.s || soap.a);

  function sign() {
    if (!p || !canSign) return;
    app.save("encounters", {
      patientId: p.id, at: new Date().toISOString(), type: "opd", clinician: app.userName, dept: "Outpatient",
      diagnosis: dx[0], diagnoses: dx, note: [soap.s, soap.a, soap.p].filter(Boolean).join(" — "),
      vitals: v, orders: { labs, imaging, drugs }, charges,
    }, { kind: "Encounter", summary: `${t("consult.title")}: ${fullName(p)} (${p.mrn}) · ${dx.join(", ")}` });
    if (secondOpinion) app.save("teleRequests", { patientId: p.id }, { kind: "Tele-consult request", summary: `${p.mrn} → partner specialist`, target: "internet" });
    router.push(chartHref(p.id));
  }

  const vf = (k: keyof typeof v, label: string, unit: string) => (
    <Field label={`${label} (${unit})`}><input className="input" inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>
  );

  return (
    <Screen area="clinical" resource={`Consultation ${p.mrn}`} title={t("consult.title")}
      actions={<Button variant="primary" disabled={!canSign} onClick={sign}>{t("consult.sign")}</Button>}>
      <PatientBanner p={p} />
      {allergyClash ? <div className="notice bad"><b>⚠ {t("consult.allergyAlert")}</b></div> : null}
      <Grid side>
        <div className="stack">
          <Card title={t("consult.vitals")}>
            <Grid cols={3}>
              {vf("sys", t("consult.sys"), "mmHg")}
              {vf("dia", t("consult.dia"), "mmHg")}
              {vf("pulse", t("chart.pulse"), "/min")}
              {vf("temp", t("chart.temp"), "°C")}
              {vf("spo2", "SpO₂", "%")}
              {vf("weight", t("chart.weight"), "kg")}
            </Grid>
            {Number(v.sys) >= 140 ? <div className="notice warn small" style={{ marginBlockStart: 8 }}>{t("consult.bpHigh")}</div> : null}
          </Card>
          <Card title={t("consult.note")}>
            <div className="stack">
              {(["s", "o", "a", "p"] as const).map((k) => (
                <Field key={k} label={t(`consult.soap.${k}`)}><textarea className="textarea" style={{ minHeight: 60 }} value={soap[k]} onChange={(e) => setSoap({ ...soap, [k]: e.target.value })} /></Field>
              ))}
            </div>
          </Card>
          <Card title={t("consult.diagnosis")}>
            <input className="input" placeholder={t("consult.dxSearch")} value={dxQuery} onChange={(e) => setDxQuery(e.target.value)} />
            {dxMatches.length ? (
              <div className="stack" style={{ gap: 4, marginBlockStart: 6 }}>
                {dxMatches.map((r) => (
                  <button key={r.code} className="btn small" style={{ justifyContent: "flex-start" }} onClick={() => { if (!dx.includes(r.code)) setDx([...dx, r.code]); setDxQuery(""); }}>
                    <span className="mono">{r.code}</span> {icdLabel(r.code, app.lang)}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="row" style={{ marginBlockStart: 10 }}>
              {dx.length ? dx.map((c, i) => (
                <span key={c} className="badge brand" style={{ cursor: "pointer" }} onClick={() => setDx(dx.filter((x) => x !== c))}>
                  {i === 0 ? `${t("consult.primary")}: ` : ""}{c} {icdLabel(c, app.lang)} ✕
                </span>
              )) : <span className="small muted">{t("consult.noDx")}</span>}
            </div>
          </Card>
        </div>

        <div className="stack">
          <Card title={t("consult.labOrders")}>
            <div className="stack" style={{ gap: 4 }}>
              {LAB_TESTS.map((l) => (
                <label key={l.code} className="check"><input type="checkbox" checked={labs.includes(l.code)} onChange={() => toggle(labs, setLabs, l.code)} /><span>{l.name}</span></label>
              ))}
            </div>
          </Card>
          {app.site.modules.includes("ancillary") ? (
            <Card title={t("consult.imaging")}>
              {SERVICES.filter((s) => s.category === "imaging").map((s) => (
                <label key={s.code} className="check"><input type="checkbox" checked={imaging.includes(s.code)} onChange={() => toggle(imaging, setImaging, s.code)} /><span>{s.name}</span></label>
              ))}
            </Card>
          ) : null}
          <Card title={t("consult.prescription")}>
            <div className="row">
              <select className="select grow" value={drugCode} onChange={(e) => setDrugCode(e.target.value)}>
                {DRUGS.map((d) => <option key={d.code} value={d.code}>{d.name}</option>)}
              </select>
              <Button small onClick={() => setDrugs([...drugs, { code: drugCode, qty: 10, sig: "" }])}>+ {t("c.add")}</Button>
            </div>
            {drugs.map((d, i) => (
              <div key={i} className="row" style={{ marginBlockStart: 6 }}>
                <span className="grow small">{DRUGS.find((x) => x.code === d.code)!.name}</span>
                <input className="input" style={{ width: 70 }} type="number" min={1} value={d.qty} onChange={(e) => setDrugs(drugs.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) || 1 } : x)))} />
                <button className="btn small danger" onClick={() => setDrugs(drugs.filter((_, j) => j !== i))}>✕</button>
              </div>
            ))}
          </Card>
          <Card title={t("consult.charges")} flush>
            <Table
              rows={charges}
              columns={[
                { key: "l", header: t("c.description"), render: (c) => <>{c.label}{c.money.currency !== cur ? <> <Badge tone="info">{c.money.currency}</Badge></> : null}</> },
                { key: "a", header: t("c.amount"), num: true, render: (c) => app.money(c.money) },
              ]}
              foot={<tr><td>{t("c.total")} ({cur})</td><td className="num">{app.moneyBase({ amount: charges.reduce((s, c) => s + convert(c.money, cur).amount, 0), currency: cur })}</td></tr>}
            />
            <div className="card-body">
              <label className="check"><input type="checkbox" checked={secondOpinion} onChange={(e) => setSecondOpinion(e.target.checked)} /><span>{t("consult.secondOpinion")}<br /><span className="small muted">{t("consult.secondOpinionHint")}</span></span></label>
            </div>
          </Card>
        </div>
      </Grid>
    </Screen>
  );
}
