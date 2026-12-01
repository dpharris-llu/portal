"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Bar, Card, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";
import { ACCOUNTS, budgetByDept, capitalBudget, scale, type BudgetLine, type CapitalLine } from "@/data/finance";
import { rng } from "@/data/rng";
import { USD_RATES } from "@/lib/money";

type Tab = "dept" | "acct" | "capital";
const ELAPSED = 11 / 12;

export default function Budget() {
  const app = useApp();
  const t = app.t;
  const cur = app.site.baseCurrency;
  const m = (n: number) => app.money({ amount: n, currency: cur });
  const [tab, setTab] = useState<Tab>("dept");
  const depts = useMemo(() => budgetByDept(app.site), [app.site]);
  const capital = useMemo(() => capitalBudget(app.site), [app.site]);

  // By account: revenue and expense accounts with a budget derived from the ledger scale.
  const byAcct = useMemo<BudgetLine[]>(() => {
    const r = rng(`bud-acct-${app.site.id}`);
    return ACCOUNTS.filter((a) => a.cls === "revenue" || a.cls === "expense").map((a) => {
      const budget = Math.round(Math.abs(a.usd) * scale(app.site) * USD_RATES[cur] * 1.05);
      return { key: `gl.acc.${a.code}`, kind: a.cls as "revenue" | "expense", budget, actual: Math.round(budget * ELAPSED * (0.85 + r() * 0.28)) };
    });
  }, [app.site, cur]);

  const rev = depts.filter((d) => d.kind === "revenue");
  const exp = depts.filter((d) => d.kind === "expense");
  const sum = (xs: BudgetLine[], k: "budget" | "actual") => xs.reduce((s, x) => s + x[k], 0);
  const surplusBudget = sum(rev, "budget") - sum(exp, "budget");
  const surplusActual = sum(rev, "actual") - sum(exp, "actual");

  /** Variance against the pro-rated budget; favourable is positive for both kinds. */
  const variance = (l: BudgetLine) => {
    const pro = l.budget * ELAPSED;
    const v = (l.actual - pro) / pro;
    return l.kind === "revenue" ? v : -v;
  };

  const lineCols = [
    { key: "n", header: t("c.name"), render: (l: BudgetLine) => <span>{t(l.key)} <Badge tone={l.kind === "revenue" ? "ok" : undefined}>{t(`bud.${l.kind}`)}</Badge></span> },
    { key: "b", header: t("bud.annual"), num: true, render: (l: BudgetLine) => m(l.budget) },
    { key: "p", header: t("bud.prorated"), num: true, render: (l: BudgetLine) => m(Math.round(l.budget * ELAPSED)) },
    { key: "a", header: t("bud.actualYtd"), num: true, render: (l: BudgetLine) => m(l.actual) },
    { key: "u", header: t("bud.used"), width: 130, render: (l: BudgetLine) => {
      const pct = l.actual / l.budget;
      return <div title={app.num(pct, { style: "percent" })}><Bar value={pct * 100} tone={l.kind === "expense" && pct > ELAPSED * 1.05 ? "bad" : l.kind === "expense" && pct > ELAPSED ? "warn" : undefined} /><span className="small muted">{app.num(pct, { style: "percent" })}</span></div>;
    } },
    { key: "v", header: t("bud.variance"), num: true, render: (l: BudgetLine) => {
      const v = variance(l);
      return <span style={{ color: v >= 0 ? "var(--ok)" : "var(--bad)", fontWeight: 600 }}>{v >= 0 ? "+" : ""}{app.num(v, { style: "percent", maximumFractionDigits: 1 })}</span>;
    } },
  ];

  return (
    <Screen area="finance" resource="Budget" title={t("nav.budget")} subtitle={t("bud.subtitle", { year: 2026 })}
      actions={<Badge tone="ok">{t("bud.approvedBy")}</Badge>}>
      <Grid cols={4}>
        <Stat label={t("bud.revenueYtd")} value={m(sum(rev, "actual"))} hint={t("bud.ofBudget", { pct: app.num(sum(rev, "actual") / sum(rev, "budget"), { style: "percent" }) })} />
        <Stat label={t("bud.expenseYtd")} value={m(sum(exp, "actual"))} hint={t("bud.ofBudget", { pct: app.num(sum(exp, "actual") / sum(exp, "budget"), { style: "percent" }) })} />
        <Stat label={t("bud.surplusActual")} value={m(surplusActual)} tone={surplusActual >= 0 ? "ok" : "bad"} hint={t("bud.surplusBudget", { amt: m(surplusBudget) })} />
        <Stat label={t("bud.elapsed")} value={app.num(ELAPSED, { style: "percent" })} hint={t("bud.elapsedHint")} />
      </Grid>
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { key: "dept", label: t("bud.tab.dept") },
        { key: "acct", label: t("bud.tab.acct") },
        { key: "capital", label: t("bud.tab.capital") },
      ]} />
      {tab === "dept" && <Card flush><Table<BudgetLine> rows={depts} rowKey={(l) => `${l.kind}-${l.key}`} columns={lineCols} /></Card>}
      {tab === "acct" && <Card flush><Table<BudgetLine> rows={byAcct} rowKey={(l) => l.key} columns={lineCols} /></Card>}
      {tab === "capital" && (
        <Card flush>
          <Table<CapitalLine>
            rows={capital}
            rowKey={(c) => c.key}
            columns={[
              { key: "n", header: t("bud.project"), render: (c) => t(c.key) },
              { key: "b", header: t("bud.annual"), num: true, render: (c) => m(c.budget) },
              { key: "c", header: t("bud.committed"), num: true, render: (c) => m(c.committed) },
              { key: "r", header: t("bud.remaining"), num: true, render: (c) => m(c.budget - c.committed) },
              { key: "u", header: t("bud.used"), width: 130, render: (c) => <Bar value={c.committed} max={c.budget} /> },
              { key: "s", header: t("c.status"), render: (c) => <Badge tone={c.status === "approved" ? "ok" : c.status === "pending" ? "warn" : undefined}>{t(`bud.st.${c.status}`)}</Badge> },
            ]}
            foot={<tr><td>{t("c.total")}</td><td className="num">{m(capital.reduce((s, c) => s + c.budget, 0))}</td><td className="num">{m(capital.reduce((s, c) => s + c.committed, 0))}</td><td className="num">{m(capital.reduce((s, c) => s + c.budget - c.committed, 0))}</td><td /><td /></tr>}
          />
        </Card>
      )}
      <p className="small muted">{t("bud.note")}</p>
    </Screen>
  );
}
