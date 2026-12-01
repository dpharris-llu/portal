"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen, Sparkline, Stat, Table } from "@/components/ui";
import { fxItems, rateHistory, type FxItem, type RateRow } from "@/data/finance";
import { CURRENCY_DECIMALS, RATE_DATE, type CurrencyCode } from "@/lib/money";

export default function Currency() {
  const app = useApp();
  const t = app.t;
  const base = app.site.baseCurrency;
  const foreign = app.site.currencies.filter((c) => c !== base);
  const saved = app.list<RateRow & { siteId: string }>("fx-rates").filter((r) => r.siteId === app.siteId);
  const history = useMemo(() => [...saved, ...rateHistory(app.site)].sort((a, b) => b.date.localeCompare(a.date)), [saved, app.site]);
  const closing = (c: CurrencyCode) => history.find((h) => h.from === c)?.rate ?? 1;
  const items = useMemo(() => fxItems(app.site), [app.site]);

  const [from, setFrom] = useState<CurrencyCode>(foreign[0] ?? base);
  const [rateStr, setRateStr] = useState("");
  const [date, setDate] = useState(RATE_DATE);

  const bm = (n: number) => app.money({ amount: n, currency: base });
  const d = CURRENCY_DECIMALS[base];
  const r2 = (n: number) => Math.round(n * 10 ** d) / 10 ** d;

  const reval = items.map((i) => {
    const carried = r2(i.money.amount * i.bookedRate);
    const now = r2(i.money.amount * closing(i.money.currency));
    return { ...i, carried, now, diff: r2(now - carried) };
  });
  const net = reval.reduce((s, x) => s + x.diff, 0);

  const addRate = () => {
    const v = Number(rateStr);
    if (!(v > 0)) return;
    app.save("fx-rates", { siteId: app.siteId, date, from, to: base, rate: v, source: t("fx.manualEntry") }, { kind: "Exchange rate", summary: `1 ${from} = ${v} ${base} (${date})` });
    setRateStr("");
  };

  return (
    <Screen area="finance" resource="Currencies and rates" title={t("nav.currency")} subtitle={t("fx.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("fx.functional")} value={base} hint={app.site.country} />
        {foreign.map((c) => {
          const series = history.filter((h) => h.from === c).map((h) => h.rate).reverse();
          return <Stat key={c} label={`1 ${c} =`} value={`${app.num(closing(c), { maximumFractionDigits: 4 })} ${base}`} hint={<Sparkline values={series} width={110} height={24} />} />;
        })}
        <Stat label={t("fx.unrealised")} value={bm(net)} tone={net >= 0 ? "ok" : "bad"} hint={t("fx.thisMonth")} />
      </Grid>

      <Grid side>
        <Card title={t("fx.history")} flush>
          <Table<RateRow>
            rows={history}
            rowKey={(r, i) => `${r.from}-${r.date}-${i}`}
            columns={[
              { key: "d", header: t("c.date"), render: (r) => app.date(`${r.date}T12:00:00Z`) },
              { key: "p", header: t("fx.pair"), render: (r) => <span className="mono">{r.from}/{r.to}</span> },
              { key: "r", header: t("fx.rate"), num: true, render: (r) => app.num(r.rate, { maximumFractionDigits: 4 }) },
              { key: "s", header: t("fx.source"), render: (r) => <span className="small">{r.source}</span> },
            ]}
          />
        </Card>
        <Card title={t("fx.addRate")}>
          {foreign.length === 0 ? <p className="muted">{t("fx.noForeign")}</p> : (
            <div className="stack">
              <Field label={t("c.currency")}>
                <select className="select" value={from} onChange={(e) => setFrom(e.target.value as CurrencyCode)}>
                  {foreign.map((c) => <option key={c} value={c}>{c} → {base}</option>)}
                </select>
              </Field>
              <Field label={t("c.date")}><input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
              <Field label={t("fx.unitsPer", { base, from })} hint={t("fx.current", { rate: app.num(closing(from), { maximumFractionDigits: 4 }) })}>
                <input className="input num" type="number" step="0.0001" value={rateStr} onChange={(e) => setRateStr(e.target.value)} />
              </Field>
              <Button variant="primary" disabled={!(Number(rateStr) > 0)} onClick={addRate}>{t("c.save")}</Button>
              <p className="small muted">{t("fx.rateNote")}</p>
            </div>
          )}
        </Card>
      </Grid>

      <Card title={t("fx.revalTitle")} flush actions={<Badge tone="info">IAS 21</Badge>}>
        <Table<FxItem & { carried: number; now: number; diff: number }>
          rows={reval}
          rowKey={(x, i) => `${x.key}-${x.money.currency}-${i}`}
          columns={[
            { key: "i", header: t("fx.item"), render: (x) => t(x.key, { cur: x.money.currency }) },
            { key: "f", header: t("fx.foreignAmount"), num: true, render: (x) => app.money(x.money) },
            { key: "br", header: t("fx.bookedRate"), num: true, render: (x) => app.num(x.bookedRate, { maximumFractionDigits: 4 }) },
            { key: "c", header: t("fx.carried"), num: true, render: (x) => bm(x.carried) },
            { key: "cr", header: t("fx.closingRate"), num: true, render: (x) => app.num(closing(x.money.currency), { maximumFractionDigits: 4 }) },
            { key: "n", header: t("fx.restated"), num: true, render: (x) => bm(x.now) },
            { key: "g", header: t("fx.gainLoss"), num: true, render: (x) => <b style={{ color: x.diff >= 0 ? "var(--ok)" : "var(--bad)" }}>{bm(x.diff)}</b> },
          ]}
          foot={<tr><td colSpan={6}>{t("fx.netUnrealised")}</td><td className="num">{bm(net)}</td></tr>}
        />
      </Card>

      <Grid cols={2}>
        <Card title={t("fx.journalPreview")}>
          <table className="t">
            <thead><tr><th>{t("gl.account")}</th><th className="num">{t("gl.debit")}</th><th className="num">{t("gl.credit")}</th></tr></thead>
            <tbody>
              {reval.filter((x) => x.diff !== 0).map((x, i) => {
                const acct = x.key === "fx.item.bank" ? "1030" : x.key === "fx.item.payable" ? "2010" : "1100";
                return (
                  <tr key={i}>
                    <td>{acct} · {t(`gl.acc.${acct}`)} <span className="muted small">({x.money.currency})</span></td>
                    <td className="num">{x.diff > 0 ? bm(x.diff) : ""}</td>
                    <td className="num">{x.diff < 0 ? bm(-x.diff) : ""}</td>
                  </tr>
                );
              })}
              <tr>
                <td>{t("fx.fxAccount")}</td>
                <td className="num">{net < 0 ? bm(-net) : ""}</td>
                <td className="num">{net > 0 ? bm(net) : ""}</td>
              </tr>
            </tbody>
          </table>
          <div style={{ marginBlockStart: 12 }}>
            <Button variant="primary" onClick={() => app.save("journals", {
              siteId: app.siteId, ref: `JV-FX-${RATE_DATE}`, date: new Date().toISOString(), source: "manual", memoKey: t("fx.revalMemo"),
              lines: [
                ...reval.filter((x) => x.diff !== 0).map((x) => {
                  const acct = x.key === "fx.item.bank" ? "1030" : x.key === "fx.item.payable" ? "2010" : "1100";
                  return { acct, dr: x.diff > 0 ? x.diff : 0, cr: x.diff < 0 ? -x.diff : 0 };
                }),
                { acct: "5500", dr: net < 0 ? -net : 0, cr: net > 0 ? net : 0 },
              ], status: "posted",
            }, { kind: "Journal", summary: `${t("fx.revalMemo")}: ${bm(net)}` })}>{t("fx.postReval")}</Button>
          </div>
        </Card>
        <Card title={t("fx.policy")}>
          <ul className="small" style={{ margin: 0, paddingInlineStart: 18 }}>
            <li>{t("fx.policy1", { base })}</li>
            <li>{t("fx.policy2")}</li>
            <li>{t("fx.policy3")}</li>
            <li>{t("fx.policy4")}</li>
          </ul>
        </Card>
      </Grid>
    </Screen>
  );
}
