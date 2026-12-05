"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Bars, Card, Grid, Screen, Sparkline, Stat, Table } from "@/components/ui";
import { monthlyKpis, type MonthKpi } from "@/data/operations";
import { convert } from "@/lib/money";

type Period = 3 | 6 | 12;

interface KpiDef {
  key: string;
  get: (m: MonthKpi) => number;
  agg: "avg" | "sum" | "last";
  fmt: (n: number) => string;
  target?: number;
  higherIsBetter: boolean;
}

export default function Analytics() {
  const app = useApp();
  const t = app.t;
  const site = app.site;
  const [period, setPeriod] = useState<Period>(6);
  const all = useMemo(() => monthlyKpis(site), [site]);
  const months = all.slice(-period);
  const prev = all.slice(-period * 2, -period);

  const money = (usd: number) => app.moneyBase(convert({ amount: usd, currency: "USD" }, site.baseCurrency));
  const compact = (usd: number) => app.num(convert({ amount: usd, currency: "USD" }, site.baseCurrency).amount, { notation: "compact", maximumFractionDigits: 1 });
  const pct = (n: number) => `${app.num(n, { maximumFractionDigits: 1 })}%`;
  const one = (n: number) => app.num(n, { maximumFractionDigits: 1 });

  const defs: KpiDef[] = [
    { key: "occupancy", get: (m) => m.occupancy, agg: "avg", fmt: pct, target: 85, higherIsBetter: true },
    { key: "alos", get: (m) => m.alos, agg: "avg", fmt: (n) => t("kpi.daysN", { n: one(n) }), higherIsBetter: false },
    { key: "opd", get: (m) => m.opd, agg: "sum", fmt: (n) => app.num(n), higherIsBetter: true },
    { key: "erWait", get: (m) => m.erWaitMin, agg: "avg", fmt: (n) => t("kpi.minN", { n: Math.round(n) }), target: 30, higherIsBetter: false },
    ...(site.size === "clinic" ? [] : [{ key: "surgeries", get: (m: MonthKpi) => m.surgeries, agg: "sum" as const, fmt: (n: number) => app.num(n), higherIsBetter: true }]),
    { key: "daysAr", get: (m) => m.daysAr, agg: "last", fmt: (n) => t("kpi.daysN", { n: Math.round(n) }), target: 45, higherIsBetter: false },
    { key: "denial", get: (m) => m.denialPct, agg: "avg", fmt: pct, target: 5, higherIsBetter: false },
    { key: "cashDays", get: (m) => m.cashDays, agg: "last", fmt: (n) => t("kpi.daysN", { n: Math.round(n) }), target: 60, higherIsBetter: true },
    { key: "turnover", get: (m) => m.turnoverPct, agg: "avg", fmt: pct, higherIsBetter: false },
    { key: "deliveries", get: (m) => m.deliveries, agg: "sum", fmt: (n) => app.num(n), higherIsBetter: true },
    { key: "csRate", get: (m) => m.csPct, agg: "avg", fmt: pct, higherIsBetter: false },
    { key: "satisfaction", get: (m) => m.satisfaction, agg: "avg", fmt: pct, target: 90, higherIsBetter: true },
  ];

  const agg = (d: KpiDef, ms: MonthKpi[]) => {
    if (!ms.length) return NaN;
    const vals = ms.map(d.get);
    if (d.agg === "sum") return vals.reduce((a, b) => a + b, 0);
    if (d.agg === "last") return vals[vals.length - 1];
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  const revenue = months.reduce((s, m) => s + m.revenueUsd, 0);
  const expense = months.reduce((s, m) => s + m.expenseUsd, 0);
  const margin = ((revenue - expense) / revenue) * 100;
  const maternalDeaths = months.reduce((s, m) => s + m.maternalDeaths, 0);
  const monthLabel = (ym: string) => app.date(`${ym}-15T00:00:00Z`, { month: "short" });

  return (
    <Screen
      area="analytics"
      resource="KPI dashboard"
      title={t("nav.analytics")}
      subtitle={t("kpi.subtitle", { site: site.name })}
      actions={
        <select className="select" style={{ width: "auto" }} value={period} onChange={(e) => setPeriod(Number(e.target.value) as Period)}>
          {([3, 6, 12] as Period[]).map((p) => <option key={p} value={p}>{t("kpi.lastMonths", { n: p })}</option>)}
        </select>
      }
    >
      <Grid cols={4}>
        <Stat label={t("kpi.revenue")} value={money(revenue)} hint={site.baseCurrency} />
        <Stat label={t("kpi.expense")} value={money(expense)} />
        <Stat label={t("kpi.margin")} value={pct(margin)} tone={margin < 0 ? "bad" : margin < 3 ? "warn" : "ok"} />
        <Stat label={t("kpi.maternalDeaths")} value={app.num(maternalDeaths)} tone={maternalDeaths ? "bad" : "ok"} hint={t("kpi.reviewEach")} />
      </Grid>

      <Grid cols={2}>
        <Card title={t("kpi.opdTrend")}>
          <Bars data={months.map((m) => ({ label: monthLabel(m.month), value: m.opd }))} format={(n) => app.num(n, { notation: "compact" })} />
        </Card>
        <Card title={t("kpi.revVsExp")} actions={<span className="small muted">{site.baseCurrency}</span>}>
          <Bars data={months.map((m) => ({ label: monthLabel(m.month), value: m.revenueUsd - m.expenseUsd, tone: m.revenueUsd < m.expenseUsd ? "bad" as const : undefined }))} format={compact} />
          <p className="small muted" style={{ margin: "6px 0 0" }}>{t("kpi.netNote")}</p>
        </Card>
      </Grid>

      <Card flush title={t("kpi.scorecard")}>
        <Table<KpiDef>
          rows={defs}
          rowKey={(d) => d.key}
          columns={[
            { key: "name", header: t("kpi.indicator"), render: (d) => <b>{t(`kpi.k.${d.key}`)}</b> },
            { key: "trend", header: t("kpi.trend"), render: (d) => <Sparkline values={months.map(d.get)} width={110} height={26} /> },
            { key: "val", header: t("kpi.thisPeriod"), num: true, render: (d) => <b>{d.fmt(agg(d, months))}</b> },
            { key: "prev", header: t("kpi.prevPeriod"), num: true, render: (d) => <span className="muted">{prev.length ? d.fmt(agg(d, prev)) : "—"}</span> },
            { key: "target", header: t("kpi.target"), num: true, render: (d) => d.target !== undefined ? d.fmt(d.target) : "—" },
            { key: "st", header: t("c.status"), render: (d) => {
              const v = agg(d, months);
              if (d.target === undefined) return null;
              const good = d.higherIsBetter ? v >= d.target : v <= d.target;
              return <span style={{ color: good ? "var(--ok)" : "var(--warn)", fontWeight: 600 }}>{good ? `● ${t("kpi.onTarget")}` : `▲ ${t("kpi.offTarget")}`}</span>;
            } },
          ]}
        />
      </Card>
      <p className="small muted">{t("kpi.source")}</p>
    </Screen>
  );
}
