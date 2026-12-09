"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, PatientBanner, Screen, Stat, Table, type Tone } from "@/components/ui";
import { LAB_STATUSES, labFlag, labOrders, type LabOrder, type LabStatus } from "@/data/ancillary";
import { LAB_TESTS } from "@/data/reference";
import { fullName } from "@/data/people";
import { useAllPatients } from "@/data/hooks";

const STATUS_TONE: Record<LabStatus, Tone> = { ordered: undefined, collected: "info", analysis: "warn", resulted: "brand", verified: "ok" };
const FLAG_TONE: Record<string, Tone> = { L: "warn", H: "warn", LL: "bad", HH: "bad" };

/** Laboratory worklist: specimen tracking, result entry with automatic flags, verification. */
export default function Lab() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const base = useMemo(() => labOrders(app.siteId), [app.siteId]);
  // Local overrides: status and value changes made on this device.
  const [edits, setEdits] = useState<Record<string, Partial<LabOrder>>>({});
  const orders = base.map((o) => ({ ...o, ...edits[`${app.siteId}:${o.id}`] }));
  const [filter, setFilter] = useState<LabStatus | "all">("all");
  const [selId, setSelId] = useState<string>(orders[0]?.id ?? "");
  const [input, setInput] = useState("");
  const sel = orders.find((o) => o.id === selId);
  const selPatient = sel ? all.find((p) => p.id === sel.patientId) : undefined;
  const test = sel ? LAB_TESTS.find((x) => x.code === sel.test) : undefined;

  const patch = (id: string, p: Partial<LabOrder>) => setEdits((e) => ({ ...e, [`${app.siteId}:${id}`]: { ...e[`${app.siteId}:${id}`], ...p } }));
  const rows = orders.filter((o) => filter === "all" || o.status === filter);
  const value = input.trim() === "" ? sel?.value : Number(input.replace(",", "."));
  const flag = sel ? labFlag(sel.test, value) : "";
  const critical = flag === "LL" || flag === "HH";

  const select = (o: LabOrder) => { setSelId(o.id); setInput(o.value !== undefined ? String(o.value) : ""); };

  const advance = () => {
    if (!sel) return;
    const i = LAB_STATUSES.indexOf(sel.status);
    if (i < 2) patch(sel.id, { status: LAB_STATUSES[i + 1] });
  };

  const verify = () => {
    if (!sel || !test) return;
    patch(sel.id, { status: "verified", value });
    app.save("labResults", { siteId: app.siteId, orderId: sel.id, specimen: sel.specimen, test: sel.test, loinc: test.loinc, value, unit: test.unit, flag }, {
      kind: "Lab result",
      summary: `${test.name} ${value ?? ""} ${test.unit ?? ""} ${flag} · ${sel.specimen}`.trim(),
    });
    if (critical) app.toast(t("lab.criticalSent"), "warn");
  };

  const count = (s: LabStatus) => orders.filter((o) => o.status === s).length;

  return (
    <Screen area="lab" resource="Laboratory worklist" title={t("nav.lab")} subtitle={t("lab.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("lab.st.ordered")} value={count("ordered")} hint={t("lab.awaitingCollection")} />
        <Stat label={t("lab.st.analysis")} value={count("collected") + count("analysis")} />
        <Stat label={t("lab.st.resulted")} value={count("resulted")} hint={t("lab.awaitingVerify")} tone={count("resulted") ? "warn" : undefined} />
        <Stat label={t("lab.st.verified")} value={count("verified")} tone="ok" />
      </Grid>
      <Grid side>
        <Card
          flush
          title={t("lab.worklist")}
          actions={
            <select className="select" value={filter} onChange={(e) => setFilter(e.target.value as LabStatus | "all")} style={{ width: "auto" }}>
              <option value="all">{t("c.all")}</option>
              {LAB_STATUSES.map((s) => <option key={s} value={s}>{t(`lab.st.${s}`)}</option>)}
            </select>
          }
        >
          <Table<LabOrder>
            rows={rows}
            rowKey={(o) => o.id}
            onRow={select}
            columns={[
              { key: "sp", header: t("lab.specimen"), render: (o) => (
                <span style={{ fontWeight: o.id === selId ? 700 : undefined }}>
                  <span className="mono">{o.specimen}</span>
                  <div aria-hidden style={{ fontFamily: "monospace", letterSpacing: -1, fontSize: 10, color: "var(--muted)" }}>
                    {o.specimen.replace(/\D/g, "").split("").map((d) => "▌▏▎▍▋"[Number(d) % 5]).join("")}
                  </div>
                </span>
              ) },
              { key: "pt", header: t("c.patient"), render: (o) => { const p = all.find((x) => x.id === o.patientId); return p ? fullName(p) : o.patientId; } },
              { key: "test", header: t("lab.test"), render: (o) => { const lt = LAB_TESTS.find((x) => x.code === o.test); return <span>{lt?.name}<div className="small muted">LOINC {lt?.loinc}</div></span>; } },
              { key: "src", header: t("lab.source"), render: (o) => t(`lab.src.${o.source}`) },
              { key: "pri", header: t("c.priority"), render: (o) => o.priority === "urgent" ? <Badge tone="bad">{t("c.urgent")}</Badge> : <Badge>{t("c.routine")}</Badge> },
              { key: "st", header: t("c.status"), render: (o) => <Badge tone={STATUS_TONE[o.status]}>{t(`lab.st.${o.status}`)}</Badge> },
              { key: "time", header: t("c.time"), render: (o) => app.date(o.orderedAt, { timeStyle: "short", timeZone: app.site.timeZone }) },
            ]}
          />
        </Card>

        <Card title={t("lab.resultEntry")}>
          {sel && test ? (
            <div className="stack">
              {selPatient ? <PatientBanner p={selPatient} /> : null}
              <dl className="kv">
                <dt>{t("lab.specimen")}</dt><dd className="mono">{sel.specimen}</dd>
                <dt>{t("lab.test")}</dt><dd>{test.name} <span className="muted small">({test.code})</span></dd>
                <dt>LOINC</dt><dd className="mono">{test.loinc}</dd>
                <dt>{t("lab.refRange")}</dt><dd>{test.range ? `${test.range} ${test.unit ?? ""}` : "—"}</dd>
                <dt>{t("c.status")}</dt><dd><Badge tone={STATUS_TONE[sel.status]}>{t(`lab.st.${sel.status}`)}</Badge></dd>
              </dl>
              {sel.status === "ordered" || sel.status === "collected" ? (
                <Button onClick={advance} variant="primary">{sel.status === "ordered" ? t("lab.markCollected") : t("lab.startAnalysis")}</Button>
              ) : test.unit ? (
                <>
                  <Field label={`${t("c.result")} (${test.unit})`}>
                    <div className="row">
                      <input className="input" inputMode="decimal" value={input} onChange={(e) => setInput(e.target.value)} disabled={sel.status === "verified"} style={{ maxWidth: 160 }} />
                      {flag ? <Badge tone={FLAG_TONE[flag]}>{t(`lab.flag.${flag}`)}</Badge> : value !== undefined && !Number.isNaN(value) ? <Badge tone="ok">{t("lab.flag.N")}</Badge> : null}
                    </div>
                  </Field>
                  {critical ? <div className="notice bad">⚠ {t("lab.criticalNotice")}</div> : null}
                </>
              ) : (
                <Field label={t("c.result")}>
                  <select className="select" disabled={sel.status === "verified"} defaultValue="">
                    <option value="" disabled>—</option>
                    <option>{t("lab.qual.neg")}</option>
                    <option>{t("lab.qual.pos")}</option>
                    <option>{t("lab.qual.seeReport")}</option>
                  </select>
                </Field>
              )}
              {sel.status !== "ordered" && sel.status !== "collected" ? (
                sel.status === "verified" ? (
                  <div className="notice ok">✓ {t("lab.verifiedBy", { name: app.userName })}</div>
                ) : (
                  <div className="row">
                    <Button variant="primary" onClick={verify}>{t("lab.verify")}</Button>
                    <span className="small muted">{t("lab.verifyHint")}</span>
                  </div>
                )
              ) : null}
            </div>
          ) : <p className="muted">{t("lab.selectOrder")}</p>}
        </Card>
      </Grid>
      <div className="notice small">{t("lab.interop")}</div>
    </Screen>
  );
}
