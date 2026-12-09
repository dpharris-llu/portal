"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Grid, PatientBanner, Screen, Stat, Table, Tabs } from "@/components/ui";
import { prescriptions, stock, stockMoves, type Prescription, type StockLot, type StockMove } from "@/data/ancillary";
import { DRUGS, localPrice } from "@/data/reference";
import { fullName } from "@/data/people";
import { useAllPatients } from "@/data/hooks";
import { TODAY } from "@/data/rng";

type TabKey = "queue" | "stock" | "moves";

// Drug code → allergy classes that contraindicate it.
const CONTRA: Record<string, string[]> = {
  AMOX500: ["Penicillin"],
  CEFT1G: ["Penicillin"], // cross-reactivity warning (soft)
};
const SOFT = new Set(["CEFT1G"]);

const daysTo = (iso: string) => Math.round((new Date(iso).getTime() - new Date(`${TODAY}T00:00:00Z`).getTime()) / 86400000);

/** Pharmacy: dispensing queue with allergy checks, stock by batch (FEFO), and stock movements. */
export default function Pharmacy() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const [tab, setTab] = useState<TabKey>("queue");
  const rxs = useMemo(() => prescriptions(app.siteId), [app.siteId]);
  const lots = useMemo(() => stock(app.siteId), [app.siteId]);
  const moves = useMemo(() => stockMoves(app.siteId), [app.siteId]);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [selId, setSelId] = useState(rxs[0]?.id ?? "");
  const [override, setOverride] = useState(false);
  const cur = app.site.baseCurrency;

  const sel = rxs.find((r) => r.id === selId);
  const selP = sel ? all.find((p) => p.id === sel.patientId) : undefined;
  const drug = (code: string) => DRUGS.find((d) => d.code === code);
  const conflict = sel && selP ? (CONTRA[sel.drug] ?? []).find((a) => selP.allergies.includes(a)) : undefined;
  const hardStop = !!conflict && !SOFT.has(sel?.drug ?? "");

  // FEFO: first-expiry-first-out lot that has stock.
  const fefo = (code: string) => lots.filter((l) => l.drug === code && l.onHand > 0).sort((a, b) => a.expiry.localeCompare(b.expiry))[0];

  const dispense = () => {
    if (!sel || !selP) return;
    const d = drug(sel.drug);
    const lot = fefo(sel.drug);
    const amount = localPrice((d?.unitUsd ?? 0) * sel.qty * 1.3, cur);
    setDone((x) => ({ ...x, [`${app.siteId}:${sel.id}`]: true }));
    app.save("dispensing", { siteId: app.siteId, rx: sel.id, patientId: selP.id, drug: sel.drug, qty: sel.qty, batch: lot?.batch, charge: { amount, currency: cur }, override: !!conflict }, {
      kind: "Dispensing",
      summary: `${d?.name} × ${sel.qty} → ${fullName(selP)} (${lot?.batch ?? "—"})`,
    });
    setOverride(false);
  };

  const lotValue = (l: StockLot) => localPrice((drug(l.drug)?.unitUsd ?? 0) * l.onHand, cur);
  const totalValue = lots.reduce((s, l) => s + lotValue(l), 0);
  const below = DRUGS.filter((d) => lots.filter((l) => l.drug === d.code).reduce((s, l) => s + l.onHand, 0) < (lots.find((l) => l.drug === d.code)?.reorder ?? 0));
  const nearExpiry = lots.filter((l) => daysTo(l.expiry) <= 90 && l.onHand > 0);
  const pending = rxs.filter((r) => !done[`${app.siteId}:${r.id}`]);

  return (
    <Screen area="pharmacy" resource="Pharmacy" title={t("nav.pharmacy")} subtitle={t("rx.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("rx.queue")} value={pending.length} />
        <Stat label={t("rx.stockValue")} value={app.money({ amount: totalValue, currency: cur })} />
        <Stat label={t("rx.belowReorder")} value={below.length} tone={below.length ? "warn" : "ok"} />
        <Stat label={t("rx.nearExpiry")} value={nearExpiry.length} tone={nearExpiry.length ? "bad" : "ok"} hint={t("rx.within90")} />
      </Grid>
      <Tabs<TabKey> value={tab} onChange={setTab} tabs={[
        { key: "queue", label: t("rx.tab.queue") },
        { key: "stock", label: t("rx.tab.stock") },
        { key: "moves", label: t("rx.tab.moves") },
      ]} />

      {tab === "queue" ? (
        <Grid side>
          <Card flush title={t("rx.tab.queue")}>
            <Table<Prescription>
              rows={rxs}
              rowKey={(r) => r.id}
              onRow={(r) => { setSelId(r.id); setOverride(false); }}
              columns={[
                { key: "id", header: "Rx", render: (r) => <span className="mono" style={{ fontWeight: r.id === selId ? 700 : undefined }}>{r.id}</span> },
                { key: "pt", header: t("c.patient"), render: (r) => { const p = all.find((x) => x.id === r.patientId); return p ? <span>{fullName(p)}{p.allergies.length ? <span className="allergy" style={{ marginInlineStart: 6 }}>⚠</span> : null}</span> : r.patientId; } },
                { key: "drug", header: t("rx.drug"), render: (r) => drug(r.drug)?.name },
                { key: "dose", header: t("rx.dose"), render: (r) => <span className="small">{r.dose}</span> },
                { key: "qty", header: t("c.quantity"), num: true, render: (r) => r.qty },
                { key: "src", header: t("rx.source"), render: (r) => t(`lab.src.${r.source}`) },
                { key: "st", header: t("c.status"), render: (r) => done[`${app.siteId}:${r.id}`] ? <Badge tone="ok">{t("rx.dispensed")}</Badge> : <Badge tone="warn">{t("c.pending")}</Badge> },
              ]}
            />
          </Card>
          <Card title={t("rx.dispense")}>
            {sel && selP ? (
              <div className="stack">
                <PatientBanner p={selP} />
                <dl className="kv">
                  <dt>{t("rx.drug")}</dt><dd><b>{drug(sel.drug)?.name}</b> <span className="muted small">({drug(sel.drug)?.form})</span></dd>
                  <dt>{t("rx.dose")}</dt><dd>{sel.dose}</dd>
                  <dt>{t("c.quantity")}</dt><dd>{sel.qty}</dd>
                  <dt>{t("rx.prescriber")}</dt><dd>{sel.prescriber}</dd>
                  <dt>{t("rx.batchFefo")}</dt><dd className="mono">{fefo(sel.drug)?.batch ?? "—"} {fefo(sel.drug) ? <span className="muted">· {app.date(fefo(sel.drug)!.expiry)}</span> : null}</dd>
                  <dt>{t("rx.charge")}</dt><dd>{app.money({ amount: localPrice((drug(sel.drug)?.unitUsd ?? 0) * sel.qty * 1.3, cur), currency: cur })}</dd>
                </dl>
                {conflict && hardStop ? (
                  <div className="notice bad"><b>⛔ {t("rx.hardStop")}</b><br />{t("rx.hardStopBody", { allergy: conflict })}</div>
                ) : conflict ? (
                  <div className="notice warn">⚠ {t("rx.crossReact", { allergy: conflict })}
                    <label className="check" style={{ marginBlockStart: 6 }}><input type="checkbox" checked={override} onChange={(e) => setOverride(e.target.checked)} /> {t("rx.overrideAck")}</label>
                  </div>
                ) : <div className="notice ok">✓ {t("rx.noConflict")}</div>}
                {done[`${app.siteId}:${sel.id}`] ? (
                  <div className="notice ok">{t("rx.dispensed")}</div>
                ) : (
                  <Button variant="primary" disabled={hardStop || (!!conflict && !override)} onClick={dispense}>{t("rx.dispense")}</Button>
                )}
                {hardStop ? <p className="small muted">{t("rx.contactPrescriber")}</p> : null}
              </div>
            ) : <p className="muted">{t("rx.select")}</p>}
          </Card>
        </Grid>
      ) : null}

      {tab === "stock" ? (
        <Card flush title={t("rx.tab.stock")}>
          <Table<StockLot>
            rows={lots.slice().sort((a, b) => a.drug.localeCompare(b.drug) || a.expiry.localeCompare(b.expiry))}
            rowKey={(l) => l.batch + l.drug}
            columns={[
              { key: "drug", header: t("rx.drug"), render: (l) => <span>{drug(l.drug)?.name}{drug(l.drug)?.essential ? <span className="small muted"> · {t("rx.eml")}</span> : null}</span> },
              { key: "batch", header: t("rx.batch"), render: (l) => <span className="mono">{l.batch}</span> },
              { key: "exp", header: t("rx.expiry"), render: (l) => { const d = daysTo(l.expiry); return <span>{app.date(l.expiry)} {d <= 90 ? <Badge tone={d <= 30 ? "bad" : "warn"}>{t("rx.daysLeft", { n: d })}</Badge> : null}</span>; } },
              { key: "oh", header: t("rx.onHand"), num: true, render: (l) => app.num(l.onHand) },
              { key: "ro", header: t("rx.reorder"), num: true, render: (l) => l.onHand < l.reorder ? <Badge tone="warn">{app.num(l.reorder)}</Badge> : app.num(l.reorder) },
              { key: "val", header: t("rx.value"), num: true, render: (l) => app.money({ amount: lotValue(l), currency: cur }) },
            ]}
          />
          <p className="small muted" style={{ padding: "8px 16px" }}>{t("rx.fefoNote")}</p>
        </Card>
      ) : null}

      {tab === "moves" ? (
        <Card flush title={t("rx.tab.moves")}>
          <Table<StockMove>
            rows={moves}
            columns={[
              { key: "at", header: t("c.date"), render: (m) => app.date(m.at, { dateStyle: "medium", timeStyle: "short", timeZone: app.site.timeZone }) },
              { key: "kind", header: t("c.type"), render: (m) => <Badge tone={m.kind === "receipt" ? "ok" : m.kind === "expired" ? "bad" : undefined}>{t(`rx.mv.${m.kind}`)}</Badge> },
              { key: "drug", header: t("rx.drug"), render: (m) => drug(m.drug)?.name },
              { key: "qty", header: t("c.quantity"), num: true, render: (m) => (m.qty > 0 ? "+" : "") + app.num(m.qty) },
              { key: "ref", header: t("rx.ref"), render: (m) => <span className="mono">{m.ref}</span> },
            ]}
          />
        </Card>
      ) : null}
    </Screen>
  );
}
