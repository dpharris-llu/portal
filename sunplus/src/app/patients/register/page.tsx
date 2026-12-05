"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen } from "@/components/ui";
import { chartHref, mrnPrefix, useAllPatients, useParam } from "@/data/hooks";
import { fullName, type Patient } from "@/data/people";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const digits = (s: string) => s.replace(/\D/g, "");

/** New patient registration with duplicate check and explicit consent. */
export default function RegisterPatient() {
  const app = useApp();
  const t = app.t;
  const router = useRouter();
  const all = useAllPatients();
  // Newborn registration from the maternity screen: prefill from the mother.
  const motherId = useParam("mother");
  const mother = motherId ? all.find((p) => p.id === motherId) : undefined;
  const [f, setF] = useState({
    given: "", family: mother?.family ?? "", sex: "" as "" | "F" | "M", birthDate: mother ? "2026-12-01" : "", estAge: "", useEst: false,
    phone: mother?.phone ?? "", address: mother?.address ?? "", nationalId: "", payer: mother?.payer ?? app.site.payers[0], memberNo: mother?.memberNo ?? "",
  });
  const [consent, setConsent] = useState({ treatment: true, research: false, sms: false, spiritualCare: false });
  const [confirmNew, setConfirmNew] = useState(false);
  const upd = (patch: Partial<typeof f>) => { setF((s) => ({ ...s, ...patch })); setConfirmNew(false); };

  const birthDate = f.useEst && f.estAge ? `${2026 - Number(f.estAge)}-07-01` : f.birthDate;
  const age = birthDate ? Math.max(0, 2026 - Number(birthDate.slice(0, 4))) : 0;

  // Likely matches: same name and birth year, or same phone, or same national ID.
  const matches = useMemo(() => {
    const name = norm(f.given + f.family);
    const ph = digits(f.phone);
    const nid = digits(f.nationalId);
    if (name.length < 4 && ph.length < 7 && nid.length < 6) return [];
    return all
      .map((p) => {
        const reasons: string[] = [];
        const pn = norm(p.given + p.family);
        if (name.length >= 4 && (pn === name || (pn.includes(norm(f.family)) && norm(f.family).length > 2 && norm(p.given).slice(0, 3) === norm(f.given).slice(0, 3)))) reasons.push(t("reg.match.name"));
        if (birthDate && p.birthDate.slice(0, 4) === birthDate.slice(0, 4) && reasons.length) reasons.push(t("reg.match.dob"));
        if (ph.length >= 7 && digits(p.phone).endsWith(ph.slice(-7))) reasons.push(t("reg.match.phone"));
        if (nid.length >= 6 && p.nationalId && digits(p.nationalId) === nid) reasons.push(t("reg.match.nid"));
        return { p, reasons };
      })
      .filter((m) => m.reasons.length)
      .sort((a, b) => b.reasons.length - a.reasons.length)
      .slice(0, 5);
  }, [all, f.given, f.family, f.phone, f.nationalId, birthDate, t]);

  const valid = f.given.trim() && f.family.trim() && f.sex && birthDate && consent.treatment;
  const blocked = matches.length > 0 && !confirmNew;

  function submit() {
    if (!valid || blocked) return;
    const id = "r" + Date.now();
    const p: Patient & { siteId: string } = {
      id,
      siteId: app.siteId,
      mrn: `${mrnPrefix(app.siteId)}-9${String(Date.now()).slice(-5)}`,
      given: f.given.trim(), family: f.family.trim(), sex: f.sex as "F" | "M",
      birthDate, age, phone: f.phone, address: f.address,
      nationalId: f.nationalId || undefined,
      payer: f.payer, memberNo: f.payer === "Self-pay" ? undefined : f.memberNo || undefined,
      allergies: [], problems: [], bloodGroup: "—",
      lastVisit: new Date().toISOString(),
      consent,
    };
    app.save("patients", p, { kind: "Patient", summary: `${t("reg.saved")}: ${fullName(p)} (${p.mrn})` });
    router.push(chartHref(id));
  }

  const ck = (k: keyof typeof consent, label: string, hint: string, disabled = false) => (
    <label className="check">
      <input type="checkbox" checked={consent[k]} disabled={disabled} onChange={(e) => setConsent((c) => ({ ...c, [k]: e.target.checked }))} />
      <span><b>{label}</b><br /><span className="small muted">{hint}</span></span>
    </label>
  );

  return (
    <Screen area="patients" resource="Patient registration" title={t("nav.register")} subtitle={t("reg.subtitle")}>
      {mother ? <div className="notice">{t("reg.newborn", { name: fullName(mother) })}</div> : null}
      <Grid side>
        <div className="stack">
          <Card title={t("reg.identity")}>
            <Grid cols={2}>
              <Field label={t("reg.given") + " *"}><input className="input" value={f.given} onChange={(e) => upd({ given: e.target.value })} /></Field>
              <Field label={t("reg.family") + " *"}><input className="input" value={f.family} onChange={(e) => upd({ family: e.target.value })} /></Field>
              <Field label={t("c.sex") + " *"}>
                <select className="select" value={f.sex} onChange={(e) => upd({ sex: e.target.value as "F" | "M" })}>
                  <option value="">—</option>
                  <option value="F">{t("c.female")}</option>
                  <option value="M">{t("c.male")}</option>
                </select>
              </Field>
              {f.useEst ? (
                <Field label={t("reg.estAge") + " *"}><input className="input" type="number" min={0} max={120} value={f.estAge} onChange={(e) => upd({ estAge: e.target.value })} /></Field>
              ) : (
                <Field label={t("reg.birthDate") + " *"}><input className="input" type="date" value={f.birthDate} onChange={(e) => upd({ birthDate: e.target.value })} /></Field>
              )}
            </Grid>
            <label className="check" style={{ marginBlockStart: 10 }}>
              <input type="checkbox" checked={f.useEst} onChange={(e) => upd({ useEst: e.target.checked })} />
              <span>{t("reg.unknownDob")}</span>
            </label>
          </Card>
          <Card title={t("reg.contact")}>
            <Grid cols={2}>
              <Field label={t("mpi.phone")}><input className="input" inputMode="tel" value={f.phone} onChange={(e) => upd({ phone: e.target.value })} /></Field>
              <Field label={t("reg.nationalId")} hint={t("reg.nationalIdHint")}><input className="input" value={f.nationalId} onChange={(e) => upd({ nationalId: e.target.value })} /></Field>
              <Field label={t("reg.address")}><input className="input" value={f.address} onChange={(e) => upd({ address: e.target.value })} /></Field>
            </Grid>
          </Card>
          <Card title={t("c.payer")}>
            <Grid cols={2}>
              <Field label={t("c.payer")}>
                <select className="select" value={f.payer} onChange={(e) => upd({ payer: e.target.value })}>
                  {app.site.payers.map((p) => <option key={p}>{p}</option>)}
                </select>
              </Field>
              {f.payer !== "Self-pay" && f.payer !== "Charity" ? (
                <Field label={t("reg.memberNo")}><input className="input" value={f.memberNo} onChange={(e) => upd({ memberNo: e.target.value })} /></Field>
              ) : null}
            </Grid>
          </Card>
          <Card title={t("reg.consent")}>
            <div className="stack">
              {ck("treatment", t("reg.c.treatment"), t("reg.c.treatmentHint"))}
              {ck("sms", t("reg.c.sms"), t("reg.c.smsHint"))}
              {ck("research", t("reg.c.research"), t("reg.c.researchHint"))}
              {ck("spiritualCare", t("reg.c.spiritual"), t("reg.c.spiritualHint"))}
              <div className="notice small">{t("reg.lawful")}</div>
            </div>
          </Card>
        </div>

        <div className="stack">
          <Card title={t("reg.dupCheck")}>
            {matches.length === 0 ? (
              <p className="muted small">{t("reg.noMatches")}</p>
            ) : (
              <div className="stack">
                <div className="notice warn small">{t("reg.matchesFound", { n: matches.length })}</div>
                {matches.map(({ p, reasons }) => (
                  <div key={p.id} style={{ borderBlockEnd: "1px solid var(--border)", paddingBlockEnd: 8 }}>
                    <div className="spread">
                      <b>{fullName(p)}</b>
                      <a href={chartHref(p.id)} className="btn small">{t("reg.useThis")}</a>
                    </div>
                    <div className="small muted"><span className="mono">{p.mrn}</span> · {app.date(p.birthDate)} · {p.phone}</div>
                    <div className="row" style={{ marginBlockStart: 4 }}>{reasons.map((r) => <Badge key={r} tone="warn">{r}</Badge>)}</div>
                  </div>
                ))}
                <label className="check">
                  <input type="checkbox" checked={confirmNew} onChange={(e) => setConfirmNew(e.target.checked)} />
                  <span>{t("reg.confirmNew")}</span>
                </label>
              </div>
            )}
          </Card>
          <Card>
            <div className="stack">
              {!app.lanOnline ? <div className="notice warn small">{t("reg.offlineNote")}</div> : null}
              <Button variant="primary" disabled={!valid || blocked} onClick={submit}>{t("reg.submit")}</Button>
              {!valid ? <span className="small muted">{t("reg.required")}</span> : null}
            </div>
          </Card>
        </div>
      </Grid>
    </Screen>
  );
}
