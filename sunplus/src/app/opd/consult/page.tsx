"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, LinkButton, PatientBanner, Screen, StickyBar, Table } from "@/components/ui";
import { chartHref, useAllPatients, useParam, usePatient } from "@/data/hooks";
import { fullName } from "@/data/people";
import { DRUGS, ICD10, LAB_TESTS, SERVICES, icdLabel, localPrice } from "@/data/reference";
import { chartData } from "@/data/clinical";
import { convert, type Money } from "@/lib/money";

interface DrugLine { code: string; qty: number; sig: string }
type VitalKey = "sys" | "dia" | "pulse" | "temp" | "weight" | "spo2";
type VitalsForm = Record<VitalKey, string>;
type Soap = { s: string; o: string; a: string; p: string };

/** What an order set added, so it can be shown and taken back out. */
interface Applied { key: string; labs: string[]; imaging: string[]; drugs: string[]; dx: string[] }

interface Draft {
  soap: Soap; v: VitalsForm; dx: string[]; labs: string[]; imaging: string[];
  drugs: DrugLine[]; secondOpinion: boolean; applied: Applied[]; savedAt: string;
}

/** Typical orders for common visits. Clinicians adjust after applying. */
const ORDER_SETS: { key: string; labs: string[]; imaging: string[]; drugs: [string, number][]; dx: string[]; when?: (age: number, sex: "F" | "M") => boolean }[] = [
  { key: "htn", labs: ["CREA", "LIPID", "UA"], imaging: [], drugs: [["AMLO5", 30], ["LOS50", 30]], dx: ["I10"], when: (a) => a >= 18 },
  { key: "dm", labs: ["GLU", "HBA1C", "CREA", "LIPID"], imaging: [], drugs: [["MET500", 60], ["ATOR20", 30]], dx: ["E11.9"], when: (a) => a >= 18 },
  { key: "febAdult", labs: ["CBC", "MRDT", "DENGNS1", "UA"], imaging: [], drugs: [["PARA500", 20]], dx: [], when: (a) => a >= 13 },
  { key: "febChild", labs: ["CBC", "MRDT"], imaging: [], drugs: [["PARA500", 10], ["ORS", 10]], dx: [], when: (a) => a < 13 },
  { key: "anc", labs: ["HB", "BGXM", "HIVRDT", "UA", "GLU"], imaging: ["US-OB"], drugs: [], dx: ["Z34.9"], when: (a, s) => s === "F" && a >= 12 && a <= 55 },
];

const EMPTY_V: VitalsForm = { sys: "", dia: "", pulse: "", temp: "", weight: "", spo2: "" };
const EMPTY_SOAP: Soap = { s: "", o: "", a: "", p: "" };

/** Outpatient consultation: prefilled from the record, order sets, autosaved draft, sign bar. */
export default function Consult() {
  const app = useApp();
  const t = app.t;
  const router = useRouter();
  const id = useParam("patient");
  const p = usePatient(id);
  const all = useAllPatients();
  const [pick, setPick] = useState("");

  const [soap, setSoap] = useState<Soap>(EMPTY_SOAP);
  const [v, setV] = useState<VitalsForm>(EMPTY_V);
  const [dxQuery, setDxQuery] = useState("");
  const [dx, setDx] = useState<string[]>([]);
  const [labs, setLabs] = useState<string[]>([]);
  const [imaging, setImaging] = useState<string[]>([]);
  const [drugs, setDrugs] = useState<DrugLine[]>([]);
  const [drugCode, setDrugCode] = useState(DRUGS[0].code);
  const [secondOpinion, setSecondOpinion] = useState(false);
  const [applied, setApplied] = useState<Applied[]>([]);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [restoredAt, setRestoredAt] = useState<string | null>(null);

  const cur = app.site.baseCurrency;
  const draftKey = p ? `sunplus.draft.${app.siteId}.${p.id}` : null;
  const loaded = useRef<string | null>(null);

  // Restore a saved draft once per patient.
  useEffect(() => {
    if (!draftKey || loaded.current === draftKey) return;
    loaded.current = draftKey;
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const d = JSON.parse(raw) as Draft;
      setSoap(d.soap ?? EMPTY_SOAP); setV(d.v ?? EMPTY_V); setDx(d.dx ?? []); setLabs(d.labs ?? []);
      setImaging(d.imaging ?? []); setDrugs(d.drugs ?? []); setSecondOpinion(!!d.secondOpinion);
      setApplied(d.applied ?? []); setSavedAt(d.savedAt); setRestoredAt(d.savedAt);
    } catch {
      /* storage blocked or corrupt draft: start fresh */
    }
  }, [draftKey]);

  // Autosave the draft shortly after each change, so nothing is lost offline or on a power cut.
  const hasContent = Object.values(soap).some(Boolean) || Object.values(v).some(Boolean) || dx.length + labs.length + imaging.length + drugs.length > 0;
  useEffect(() => {
    if (!draftKey || loaded.current !== draftKey || !hasContent) return;
    const h = setTimeout(() => {
      const at = new Date().toISOString();
      try {
        localStorage.setItem(draftKey, JSON.stringify({ soap, v, dx, labs, imaging, drugs, secondOpinion, applied, savedAt: at } satisfies Draft));
        setSavedAt(at);
      } catch {
        /* quota or blocked storage: keep working in memory */
      }
    }, 800);
    return () => clearTimeout(h);
  }, [draftKey, hasContent, soap, v, dx, labs, imaging, drugs, secondOpinion, applied]);

  const record = useMemo(() => (p ? chartData(app.siteId, p) : null), [p, app.siteId]);
  const last = record?.vitals[record.vitals.length - 1];

  const dxMatches = useMemo(() => {
    const q = dxQuery.trim().toLowerCase();
    if (!q) return [];
    return ICD10.filter((r) => r.code.toLowerCase().includes(q) || icdLabel(r.code, app.lang).toLowerCase().includes(q) || r.en.toLowerCase().includes(q)).slice(0, 8);
  }, [dxQuery, app.lang]);

  const charges = useMemo(() => {
    const lines: { label: string; money: Money }[] = [];
    const consult = SERVICES.find((s) => s.code === "CONS-GP")!;
    lines.push({ label: consult.name, money: { amount: localPrice(consult.usd, cur), currency: cur } });
    labs.forEach((c) => { const l = LAB_TESTS.find((x) => x.code === c); if (l) lines.push({ label: l.name, money: { amount: localPrice(l.usd, cur), currency: cur } }); });
    imaging.forEach((c) => { const s = SERVICES.find((x) => x.code === c); if (s) lines.push({ label: s.name, money: { amount: localPrice(s.usd, cur), currency: cur } }); });
    drugs.forEach((d) => { const g = DRUGS.find((x) => x.code === d.code); if (g) lines.push({ label: `${g.name} × ${d.qty}`, money: { amount: localPrice(g.unitUsd * d.qty, cur), currency: cur } }); });
    // A partner specialist abroad bills in US dollars.
    if (secondOpinion) lines.push({ label: t("consult.secondOpinion"), money: { amount: 25, currency: "USD" } });
    return lines;
  }, [labs, imaging, drugs, secondOpinion, cur, t]);
  const total = charges.reduce((s, c) => s + convert(c.money, cur).amount, 0);

  if (!p) {
    return (
      <Screen area="clinical" resource="Consultation" title={t("consult.title")} subtitle={t("consult.choose")}>
        <Card>
          <div className="row">
            <select className="select" style={{ maxWidth: 420 }} value={pick} onChange={(e) => setPick(e.target.value)} aria-label={t("c.patient")}>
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
  const addDx = (code: string) => { if (!dx.includes(code)) setDx([...dx, code]); };
  const allergyClash = drugs.some((d) => p.allergies.includes("Penicillin") && d.code === "AMOX500");
  const reason = dx.length === 0 ? t("consult.reason.dx") : !soap.s && !soap.a ? t("consult.reason.note") : allergyClash ? t("consult.reason.allergy") : "";
  const canSign = !reason;
  const time = (iso: string) => app.date(iso, { timeStyle: "short", timeZone: app.site.timeZone });

  function applySet(key: string) {
    const set = ORDER_SETS.find((s) => s.key === key)!;
    const addLabs = set.labs.filter((c) => !labs.includes(c));
    const addImg = app.site.modules.includes("ancillary") ? set.imaging.filter((c) => !imaging.includes(c)) : [];
    const addDrugs = set.drugs.filter(([c]) => !drugs.some((d) => d.code === c));
    const addDxs = set.dx.filter((c) => !dx.includes(c));
    setLabs([...labs, ...addLabs]);
    setImaging([...imaging, ...addImg]);
    setDrugs([...drugs, ...addDrugs.map(([code, qty]) => ({ code, qty, sig: "" }))]);
    setDx([...dx, ...addDxs]);
    setApplied([...applied.filter((a) => a.key !== key), { key, labs: addLabs, imaging: addImg, drugs: addDrugs.map(([c]) => c), dx: addDxs }]);
  }

  function removeSet(a: Applied) {
    setLabs(labs.filter((c) => !a.labs.includes(c)));
    setImaging(imaging.filter((c) => !a.imaging.includes(c)));
    setDrugs(drugs.filter((d) => !a.drugs.includes(d.code)));
    setDx(dx.filter((c) => !a.dx.includes(c)));
    setApplied(applied.filter((x) => x.key !== a.key));
  }

  function clearDraft() {
    try { if (draftKey) localStorage.removeItem(draftKey); } catch { /* ignore */ }
  }

  function discard() {
    clearDraft();
    setSoap(EMPTY_SOAP); setV(EMPTY_V); setDx([]); setLabs([]); setImaging([]); setDrugs([]);
    setSecondOpinion(false); setApplied([]); setSavedAt(null); setRestoredAt(null);
  }

  function copyLast() {
    if (!last) return;
    setV({ sys: String(last.sys), dia: String(last.dia), pulse: String(last.pulse), temp: last.temp.toFixed(1), spo2: String(last.spo2), weight: String(last.weight) });
  }

  function sign() {
    if (!p || !canSign) return;
    app.save("encounters", {
      patientId: p.id, at: new Date().toISOString(), type: "opd", clinician: app.userName, dept: "Outpatient",
      diagnosis: dx[0], diagnoses: dx, note: [soap.s, soap.a, soap.p].filter(Boolean).join(" — "),
      vitals: v, orders: { labs, imaging, drugs }, charges,
    }, { kind: "Encounter", summary: `${t("consult.title")}: ${fullName(p)} (${p.mrn}) · ${dx.join(", ")}` });
    if (secondOpinion) app.save("teleRequests", { patientId: p.id }, { kind: "Tele-consult request", summary: `${p.mrn} → partner specialist`, target: "internet" });
    clearDraft();
    router.push(chartHref(p.id));
  }

  const lastOf: Record<VitalKey, string | undefined> = {
    sys: last ? `${last.sys}` : undefined, dia: last ? `${last.dia}` : undefined, pulse: last ? `${last.pulse}` : undefined,
    temp: last ? last.temp.toFixed(1) : undefined, spo2: last ? `${last.spo2}` : undefined, weight: last ? `${last.weight}` : undefined,
  };
  const vf = (k: VitalKey, label: string, unit: string) => (
    <Field
      label={`${label} (${unit})`}
      hint={last && lastOf[k] ? t("consult.lastVitals", { value: lastOf[k]!, date: app.date(last.at, { day: "numeric", month: "short", timeZone: app.site.timeZone }) }) : undefined}
    >
      <input className="input" inputMode="decimal" value={v[k]} placeholder={lastOf[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
    </Field>
  );
  const setsHere = ORDER_SETS.filter((s) => !s.when || s.when(p.age, p.sex));
  const itemName = (kind: "lab" | "img" | "drug" | "dx", c: string) =>
    kind === "lab" ? LAB_TESTS.find((x) => x.code === c)?.name : kind === "img" ? SERVICES.find((x) => x.code === c)?.name : kind === "drug" ? DRUGS.find((x) => x.code === c)?.name : `${c} ${icdLabel(c, app.lang)}`;

  return (
    <Screen area="clinical" resource={`Consultation ${p.mrn}`} title={t("consult.title")}>
      <PatientBanner p={p} />
      {restoredAt ? (
        <div className="notice spread">
          <span>{t("consult.draftRestored", { time: time(restoredAt) })}</span>
          <Button small onClick={discard}>{t("consult.discardDraft")}</Button>
        </div>
      ) : null}
      {allergyClash ? <div className="notice bad" role="alert"><b>⚠ {t("consult.allergyAlert")}</b></div> : null}

      <Card title={t("consult.orderSets")}>
        <p className="small muted" style={{ marginBlockStart: 0 }}>{t("consult.orderSetsHint")}</p>
        <div className="row">
          {setsHere.map((s) => {
            const on = applied.some((a) => a.key === s.key);
            return (
              <Button key={s.key} variant={on ? "primary" : undefined} onClick={() => (on ? removeSet(applied.find((a) => a.key === s.key)!) : applySet(s.key))}>
                {on ? "✓ " : "+ "}{t(`consult.set.${s.key}`)}
              </Button>
            );
          })}
        </div>
        {applied.length ? (
          <ul className="small" style={{ margin: "10px 0 0", paddingInlineStart: 18, display: "grid", gap: 4 }}>
            {applied.map((a) => {
              const items = [
                ...a.labs.map((c) => itemName("lab", c)), ...a.imaging.map((c) => itemName("img", c)),
                ...a.drugs.map((c) => itemName("drug", c)), ...a.dx.map((c) => itemName("dx", c)),
              ].filter(Boolean).join(", ");
              return (
                <li key={a.key}>
                  <b>{t(`consult.set.${a.key}`)}:</b> {items || t("consult.nothingNew")}{" "}
                  <button className="btn small" onClick={() => removeSet(a)}>{t("consult.removeSet")}</button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </Card>

      <Grid side>
        <div className="stack">
          <Card title={t("consult.vitals")} actions={last ? <Button small onClick={copyLast}>{t("consult.copyLast")}</Button> : null}>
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
            {p.problems.length ? (
              <div style={{ marginBlockEnd: 12 }}>
                <h3 style={{ marginBlockEnd: 6 }}>{t("consult.problems")}</h3>
                <div className="stack" style={{ gap: 6 }}>
                  {p.problems.map((c) => (
                    <div key={c} className="spread">
                      <span><span className="mono">{c}</span> {icdLabel(c, app.lang)}</span>
                      <Button small disabled={dx.includes(c)} onClick={() => addDx(c)}>{dx.includes(c) ? `✓ ${t("consult.added")}` : `+ ${t("consult.addDx")}`}</Button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            <input
              className="input"
              placeholder={t("consult.dxSearch")}
              aria-label={t("consult.dxSearch")}
              value={dxQuery}
              onChange={(e) => setDxQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && dxMatches[0]) { e.preventDefault(); addDx(dxMatches[0].code); setDxQuery(""); } }}
            />
            {dxMatches.length ? (
              <div className="stack" style={{ gap: 4, marginBlockStart: 6 }}>
                {dxMatches.map((r, i) => (
                  <button key={r.code} className="btn small" style={{ justifyContent: "flex-start", fontWeight: i === 0 ? 650 : undefined }} onClick={() => { addDx(r.code); setDxQuery(""); }}>
                    <span className="mono">{r.code}</span> {icdLabel(r.code, app.lang)}{i === 0 ? <kbd style={{ marginInlineStart: "auto" }}>Enter</kbd> : null}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="row" style={{ marginBlockStart: 10 }}>
              {dx.length ? dx.map((c, i) => (
                <button key={c} className="badge brand" style={{ cursor: "pointer", border: 0 }} onClick={() => setDx(dx.filter((x) => x !== c))} aria-label={`${c} ✕`}>
                  {i === 0 ? `${t("consult.primary")}: ` : ""}{c} {icdLabel(c, app.lang)} ✕
                </button>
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
              <select className="select grow" value={drugCode} onChange={(e) => setDrugCode(e.target.value)} aria-label={t("consult.prescription")}>
                {DRUGS.map((d) => <option key={d.code} value={d.code}>{d.name}</option>)}
              </select>
              <Button small onClick={() => setDrugs([...drugs, { code: drugCode, qty: 10, sig: "" }])}>+ {t("c.add")}</Button>
            </div>
            {drugs.map((d, i) => (
              <div key={i} className="row" style={{ marginBlockStart: 6 }}>
                <span className="grow small">{DRUGS.find((x) => x.code === d.code)?.name}</span>
                <input className="input" style={{ width: 70 }} type="number" min={1} value={d.qty} aria-label={t("c.quantity")} onChange={(e) => setDrugs(drugs.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) || 1 } : x)))} />
                <button className="btn small danger" aria-label={t("consult.removeSet")} onClick={() => setDrugs(drugs.filter((_, j) => j !== i))}>✕</button>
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
              foot={<tr><td>{t("c.total")} ({cur})</td><td className="num">{app.moneyBase({ amount: total, currency: cur })}</td></tr>}
            />
            <div className="card-body">
              <label className="check"><input type="checkbox" checked={secondOpinion} onChange={(e) => setSecondOpinion(e.target.checked)} /><span>{t("consult.secondOpinion")}<br /><span className="small muted">{t("consult.secondOpinionHint")}</span></span></label>
            </div>
          </Card>
        </div>
      </Grid>

      <StickyBar>
        <span><span className="muted small">{t("c.total")}:</span> <b>{app.moneyBase({ amount: total, currency: cur })}</b></span>
        <span className="small muted">{savedAt ? t("consult.draftSaved", { time: time(savedAt) }) : t("consult.draftNone")}</span>
        <span className="grow" />
        <span className={`small ${canSign ? "" : "muted"}`} role="status" style={canSign ? { color: "var(--ok)" } : undefined}>
          {canSign ? `✓ ${t("consult.ready")}` : reason}
        </span>
        <Button variant="primary" disabled={!canSign} onClick={sign} title={reason || undefined}>{t("consult.sign")}</Button>
      </StickyBar>
    </Screen>
  );
}
