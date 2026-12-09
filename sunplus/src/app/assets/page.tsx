"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";
import { assets, depreciation, workOrders, type Asset, type AssetCat, type WorkOrder } from "@/data/operations";
import { convert } from "@/lib/money";
import { TODAY } from "@/data/rng";

type Tab = "register" | "pm" | "wo";

function daysUntil(iso?: string): number {
  if (!iso) return Infinity;
  return Math.round((new Date(iso).getTime() - new Date(`${TODAY}T00:00:00Z`).getTime()) / 86400000);
}

export default function Assets() {
  const app = useApp();
  const t = app.t;
  const site = app.site;
  const [tab, setTab] = useState<Tab>("register");
  const [cat, setCat] = useState<AssetCat | "all">("all");
  const list = useMemo(() => assets(site), [site]);
  const wos = useMemo(() => workOrders(site), [site]);
  const newWos = app.list<WorkOrder & { siteId: string }>("workOrders").filter((w) => w.siteId === site.id);
  const allWos = [...newWos, ...wos];
  const biomed = list.filter((a) => a.pmEveryDays);
  const overdue = biomed.filter((a) => daysUntil(a.nextPm) < 0);
  const dueSoon = biomed.filter((a) => daysUntil(a.nextPm) >= 0 && daysUntil(a.nextPm) <= 30);

  const totals = list.reduce(
    (s, a) => {
      const d = depreciation(a);
      const base = (n: number) => convert({ amount: n, currency: a.cost.currency }, site.baseCurrency).amount;
      return { cost: s.cost + base(a.cost.amount), acc: s.acc + base(d.accumulated), nbv: s.nbv + base(d.nbv) };
    },
    { cost: 0, acc: 0, nbv: 0 },
  );
  const bm = (n: number) => app.moneyBase({ amount: n, currency: site.baseCurrency });
  const shown = cat === "all" ? list : list.filter((a) => a.cat === cat);
  const nameOf = (id: string) => list.find((a) => a.id === id)?.name ?? id;

  const [wo, setWo] = useState({ assetId: biomed[0]?.id ?? "", fault: "", priority: "routine" as "urgent" | "routine" });
  const raise = () => {
    if (!wo.assetId || !wo.fault.trim()) return;
    app.save("workOrders", { siteId: site.id, id: `WO-N${newWos.length + 1}`, assetId: wo.assetId, opened: new Date().toISOString(), fault: wo.fault, status: "open", priority: wo.priority }, {
      kind: "Work order", summary: `${nameOf(wo.assetId)}: ${wo.fault}`,
    });
    setWo({ ...wo, fault: "" });
  };

  return (
    <Screen area="assets" resource="Fixed assets" title={t("nav.assets")} subtitle={t("fa.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("fa.cost")} value={bm(totals.cost)} hint={t("fa.assetsN", { n: list.length })} />
        <Stat label={t("fa.nbv")} value={bm(totals.nbv)} hint={`${t("fa.accDep")}: ${bm(totals.acc)}`} />
        <Stat label={t("fa.pmOverdue")} value={app.num(overdue.length)} tone={overdue.length ? "bad" : "ok"} hint={t("fa.dueSoonN", { n: dueSoon.length })} />
        <Stat label={t("fa.openWo")} value={app.num(allWos.filter((w) => w.status !== "done").length)} tone="warn" />
      </Grid>

      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { key: "register", label: t("fa.tab.register") },
        { key: "pm", label: t("fa.tab.pm") },
        { key: "wo", label: t("fa.tab.wo") },
      ]} />

      {tab === "register" ? (
        <Card flush title={t("fa.tab.register")} actions={
          <select className="select" style={{ width: "auto" }} value={cat} onChange={(e) => setCat(e.target.value as AssetCat | "all")}>
            <option value="all">{t("c.all")}</option>
            {(["biomed", "building", "it", "vehicle", "furniture"] as AssetCat[]).map((c) => <option key={c} value={c}>{t(`fa.cat.${c}`)}</option>)}
          </select>
        }>
          <Table<Asset>
            rows={shown}
            rowKey={(r) => r.id}
            columns={[
              { key: "tag", header: t("fa.tag"), render: (r) => <span className="mono">{r.tag}</span> },
              { key: "name", header: t("c.description"), render: (r) => <>{r.name} {r.donated ? <Badge tone="info">{t("fa.donated")}</Badge> : null}<div className="small muted">{t(`fa.cat.${r.cat}`)} · {r.location}</div></> },
              { key: "acq", header: t("fa.acquired"), render: (r) => app.date(r.acquired) },
              { key: "life", header: t("fa.life"), num: true, render: (r) => t("fa.years", { n: r.lifeYears }) },
              { key: "cost", header: t("fa.costCol"), num: true, render: (r) => app.money(r.cost) },
              { key: "acc", header: t("fa.accDep"), num: true, render: (r) => app.money({ amount: depreciation(r).accumulated, currency: r.cost.currency }) },
              { key: "nbv", header: t("fa.nbvCol"), num: true, render: (r) => {
                const d = depreciation(r);
                return <b style={{ color: d.nbv <= 0 ? "var(--muted)" : undefined }}>{app.money({ amount: d.nbv, currency: r.cost.currency })}</b>;
              } },
            ]}
          />
          <p className="small muted" style={{ padding: "10px 16px", margin: 0 }}>{t("fa.method")}</p>
        </Card>
      ) : null}

      {tab === "pm" ? (
        <Card flush title={t("fa.tab.pm")}>
          <Table<Asset>
            rows={biomed.slice().sort((a, b) => daysUntil(a.nextPm) - daysUntil(b.nextPm))}
            rowKey={(r) => r.id}
            columns={[
              { key: "name", header: t("fa.equipment"), render: (r) => <>{r.name}<div className="small muted mono">{r.serial}</div></> },
              { key: "loc", header: t("fa.location"), render: (r) => r.location },
              { key: "every", header: t("fa.interval"), render: (r) => t("fa.everyDays", { n: r.pmEveryDays ?? 0 }) },
              { key: "last", header: t("fa.lastPm"), render: (r) => r.lastPm ? app.date(r.lastPm) : "—" },
              { key: "next", header: t("fa.nextPm"), render: (r) => r.nextPm ? app.date(r.nextPm) : "—" },
              { key: "st", header: t("c.status"), render: (r) => {
                const d = daysUntil(r.nextPm);
                return d < 0 ? <Badge tone="bad">{t("fa.overdueBy", { n: -d })}</Badge> : d <= 30 ? <Badge tone="warn">{t("fa.dueIn", { n: d })}</Badge> : <Badge tone="ok">OK</Badge>;
              } },
              { key: "contract", header: t("fa.contract"), render: (r) => r.donated ? <span className="small muted">{t("fa.inHouse")}</span> : <span className="small">{t("fa.vendorContract")}</span> },
            ]}
          />
        </Card>
      ) : null}

      {tab === "wo" ? (
        <Grid side>
          <Card flush title={t("fa.tab.wo")}>
            <Table<WorkOrder>
              rows={allWos}
              rowKey={(r) => r.id}
              columns={[
                { key: "id", header: "#", render: (r) => <span className="mono">{r.id}</span> },
                { key: "asset", header: t("fa.equipment"), render: (r) => nameOf(r.assetId) },
                { key: "fault", header: t("fa.fault"), render: (r) => r.fault },
                { key: "opened", header: t("fa.opened"), render: (r) => app.date(r.opened) },
                { key: "pri", header: t("c.priority"), render: (r) => <Badge tone={r.priority === "urgent" ? "bad" : undefined}>{t(`c.${r.priority}`)}</Badge> },
                { key: "st", header: t("c.status"), render: (r) => <Badge tone={r.status === "done" ? "ok" : r.status === "parts" ? "warn" : "info"}>{t(`fa.wo.${r.status}`)}</Badge> },
              ]}
            />
          </Card>
          <Card title={t("fa.raiseWo")}>
            <div className="stack">
              <Field label={t("fa.equipment")}>
                <select className="select" value={wo.assetId} onChange={(e) => setWo({ ...wo, assetId: e.target.value })}>
                  {list.filter((a) => a.cat === "biomed" || a.cat === "building").map((a) => <option key={a.id} value={a.id}>{a.name} · {a.location}</option>)}
                </select>
              </Field>
              <Field label={t("fa.fault")}>
                <textarea className="textarea" value={wo.fault} onChange={(e) => setWo({ ...wo, fault: e.target.value })} />
              </Field>
              <Field label={t("c.priority")}>
                <select className="select" value={wo.priority} onChange={(e) => setWo({ ...wo, priority: e.target.value as "urgent" | "routine" })}>
                  <option value="routine">{t("c.routine")}</option>
                  <option value="urgent">{t("c.urgent")}</option>
                </select>
              </Field>
              <div><Button variant="primary" onClick={raise} disabled={!wo.fault.trim()}>{t("fa.raiseWo")}</Button></div>
            </div>
          </Card>
        </Grid>
      ) : null}
    </Screen>
  );
}
