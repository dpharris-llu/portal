"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Badge, Bar, Button, Card, Field, Grid, Screen, Stat, Tabs } from "@/components/ui";
import { chartHref, useAllPatients } from "@/data/hooks";
import { doctors, fullName } from "@/data/people";
import { ICD10, icdLabel, localPrice } from "@/data/reference";
import { TODAY } from "@/data/rng";
import { useBeds, wards, type AdtEvent, type Bed } from "@/data/inpatient";

/** Bed board and admission / transfer / discharge (ADT). */
export default function WardsPage() {
  const app = useApp();
  const t = app.t;
  const beds = useBeds();
  const allPatients = useAllPatients();
  const ws = wards(app.siteId);
  const [wardId, setWardId] = useState(ws[0].id);
  const ward = ws.find((w) => w.id === wardId) ?? ws[0];
  const [sel, setSel] = useState<string | null>(null);
  const bed = beds.find((b) => b.id === sel && b.wardId === ward.id);

  const count = (bs: Bed[], s: Bed["status"]) => bs.filter((b) => b.status === s).length;
  const occ = count(beds, "occupied");
  const wardBeds = beds.filter((b) => b.wardId === ward.id);
  const pName = (id?: string) => {
    const p = allPatients.find((x) => x.id === id);
    return p ? fullName(p) : "—";
  };

  const record = (e: Omit<AdtEvent, "siteId" | "at">, summary: string) => {
    app.save<AdtEvent>("adt", { ...e, siteId: app.siteId, at: new Date().toISOString() }, { kind: "ADT", summary });
  };

  return (
    <Screen area="clinical" resource="Bed board" title={t("nav.wards")} subtitle={t("ward.subtitle", { beds: app.site.beds })}>
      <Grid cols={4}>
        <Stat label={t("ward.totalBeds")} value={app.num(beds.length)} />
        <Stat label={t("ward.occupied")} value={app.num(occ)} hint={app.num(occ / beds.length, { style: "percent" })} tone={occ / beds.length > 0.9 ? "bad" : undefined} />
        <Stat label={t("ward.free")} value={app.num(count(beds, "free"))} tone="ok" />
        <Stat label={t("ward.toClean")} value={app.num(count(beds, "clean"))} tone="warn" hint={t("ward.blockedN", { n: count(beds, "blocked") })} />
      </Grid>

      <Tabs
        tabs={ws.map((w) => {
          const bs = beds.filter((b) => b.wardId === w.id);
          return { key: w.id, label: `${t(`ward.kind.${w.kind}`)} · ${count(bs, "occupied")}/${bs.length}` };
        })}
        value={ward.id}
        onChange={(k) => { setWardId(k); setSel(null); }}
      />

      <Grid side>
        <Card
          title={t(`ward.kind.${ward.kind}`)}
          actions={
            <div className="row small">
              <Badge tone="ok">{t("ward.st.free")}</Badge>
              <Badge>{t("ward.st.occupied")}</Badge>
              <Badge tone="warn">{t("ward.st.clean")}</Badge>
              <Badge>{t("ward.st.blocked")}</Badge>
            </div>
          }
        >
          <div style={{ marginBlockEnd: 12 }}>
            <Bar value={count(wardBeds, "occupied")} max={wardBeds.length} tone={count(wardBeds, "occupied") / wardBeds.length > 0.9 ? "bad" : undefined} />
          </div>
          <div className="board">
            {wardBeds.map((b) => (
              <button
                key={b.id}
                className={`bed ${b.status === "occupied" ? "" : b.status}`}
                onClick={() => setSel(b.id)}
                style={sel === b.id ? { outline: "2px solid var(--brand)", outlineOffset: 1 } : undefined}
              >
                <b>{b.label}</b>
                {b.status === "occupied" ? (
                  <>
                    <span>{pName(b.patientId)}</span>
                    <div className="muted">{b.dx ? icdLabel(b.dx, app.lang) : ""}</div>
                  </>
                ) : (
                  <span className="muted">{t(`ward.st.${b.status}`)}</span>
                )}
              </button>
            ))}
          </div>
        </Card>

        <BedPanel
          key={bed?.id ?? "none"}
          bed={bed}
          beds={beds}
          pName={pName}
          record={record}
          occupiedIds={new Set(beds.filter((b) => b.patientId).map((b) => b.patientId!))}
        />
      </Grid>
    </Screen>
  );
}

function BedPanel({ bed, beds, pName, record, occupiedIds }: {
  bed?: Bed;
  beds: Bed[];
  pName: (id?: string) => string;
  record: (e: Omit<AdtEvent, "siteId" | "at">, summary: string) => void;
  occupiedIds: Set<string>;
}) {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const docs = doctors(app.siteId);
  const ws = wards(app.siteId);
  const candidates = useMemo(() => all.filter((p) => !occupiedIds.has(p.id) && !p.duplicateOf), [all, occupiedIds]);
  const [patientId, setPatientId] = useState("");
  const [dx, setDx] = useState(ICD10[0].code);
  const [doctor, setDoctor] = useState(docs[0]?.name ?? "");
  const [toBed, setToBed] = useState("");

  if (!bed) {
    return <Card title={t("ward.actions")}><p className="muted">{t("ward.pickBed")}</p></Card>;
  }
  const rate = localPrice(bed.wardId === "w-private" ? 65 : bed.wardId === "w-icu" ? 180 : 22, app.site.baseCurrency);
  const los = bed.admittedAt ? Math.max(1, Math.round((Date.parse(`${TODAY}T12:00:00Z`) - Date.parse(bed.admittedAt)) / 86400000)) : 0;
  const freeBeds = beds.filter((b) => b.status === "free" && b.id !== bed.id);

  return (
    <Card title={`${t("c.bed")} ${bed.label}`} actions={<Badge tone={bed.status === "free" ? "ok" : bed.status === "clean" ? "warn" : undefined}>{t(`ward.st.${bed.status}`)}</Badge>}>
      <div className="stack">
        <dl className="kv">
          <dt>{t("ward.rate")}</dt>
          <dd>{app.money({ amount: rate, currency: app.site.baseCurrency })}</dd>
          {bed.status === "occupied" ? (
            <>
              <dt>{t("c.patient")}</dt>
              <dd><Link href={chartHref(bed.patientId!)}>{pName(bed.patientId)}</Link></dd>
              <dt>{t("ward.dx")}</dt>
              <dd>{bed.dx ? `${bed.dx} · ${icdLabel(bed.dx, app.lang)}` : "—"}</dd>
              <dt>{t("ward.attending")}</dt>
              <dd>{bed.doctor ?? "—"}</dd>
              <dt>{t("ward.admitted")}</dt>
              <dd>{bed.admittedAt ? app.date(bed.admittedAt) : "—"} · {t("ward.los", { n: los })}</dd>
            </>
          ) : null}
        </dl>

        {bed.status === "occupied" ? (
          <>
            <Field label={t("ward.transferTo")}>
              <select className="select" value={toBed} onChange={(e) => setToBed(e.target.value)}>
                <option value="">—</option>
                {freeBeds.map((b) => {
                  const w = ws.find((x) => x.id === b.wardId);
                  return <option key={b.id} value={b.id}>{w ? t(`ward.kind.${w.kind}`) : ""} · {b.label}</option>;
                })}
              </select>
            </Field>
            <div className="row">
              <Button disabled={!toBed} onClick={() => record({ action: "transfer", bedId: bed.id, toBedId: toBed, patientId: bed.patientId }, `${t("ward.transfer")}: ${pName(bed.patientId)} ${bed.label} → ${beds.find((b) => b.id === toBed)?.label}`)}>
                {t("ward.transfer")}
              </Button>
              <Button variant="danger" onClick={() => record({ action: "discharge", bedId: bed.id, patientId: bed.patientId }, `${t("ward.discharge")}: ${pName(bed.patientId)} (${bed.label})`)}>
                {t("ward.discharge")}
              </Button>
            </div>
            <p className="small muted">{t("ward.dischargeNote")}</p>
          </>
        ) : null}

        {bed.status === "free" ? (
          <>
            <h3>{t("ward.admit")}</h3>
            <Field label={t("c.patient")}>
              <select className="select" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                <option value="">—</option>
                {candidates.map((p) => <option key={p.id} value={p.id}>{fullName(p)} · {p.mrn}</option>)}
              </select>
            </Field>
            <Field label={t("ward.dx")}>
              <select className="select" value={dx} onChange={(e) => setDx(e.target.value)}>
                {ICD10.map((c) => <option key={c.code} value={c.code}>{c.code} · {icdLabel(c.code, app.lang)}</option>)}
              </select>
            </Field>
            <Field label={t("ward.attending")}>
              <select className="select" value={doctor} onChange={(e) => setDoctor(e.target.value)}>
                {docs.map((d) => <option key={d.id} value={d.name}>{d.name} · {d.dept}</option>)}
              </select>
            </Field>
            <Button variant="primary" disabled={!patientId} onClick={() => record({ action: "admit", bedId: bed.id, patientId, dx, doctor }, `${t("ward.admit")}: ${pName(patientId)} → ${bed.label}`)}>
              {t("ward.admit")}
            </Button>
          </>
        ) : null}

        {bed.status === "clean" ? (
          <>
            <p className="muted">{t("ward.cleanNote")}</p>
            <Button variant="primary" onClick={() => record({ action: "cleaned", bedId: bed.id }, `${t("ward.markClean")}: ${bed.label}`)}>{t("ward.markClean")}</Button>
          </>
        ) : null}

        {bed.status === "blocked" ? <div className="notice warn">{t("ward.blockedNote")}</div> : null}
      </div>
    </Card>
  );
}
