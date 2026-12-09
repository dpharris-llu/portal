"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";
import { ACCOUNTS, PERIODS, balances, debitNormal, journals, type AccountClass, type Balance, type Journal, type JournalLine } from "@/data/finance";
import { TODAY } from "@/data/rng";

type Tab = "coa" | "journals" | "tb" | "periods";
const CLASSES: AccountClass[] = ["asset", "liability", "equity", "revenue", "expense"];

export default function Ledger() {
  const app = useApp();
  const t = app.t;
  const cur = app.site.baseCurrency;
  const [tab, setTab] = useState<Tab>("coa");
  const bal = useMemo(() => balances(app.site), [app.site]);
  const saved = app.list<Journal>("journals").filter((j) => (j as Journal & { siteId?: string }).siteId === app.siteId);
  const jnls = useMemo(() => [...saved, ...journals(app.site)], [saved, app.site]);
  const m = (n: number) => app.money({ amount: n, currency: cur });
  const acctName = (code: string) => `${code} · ${t(`gl.acc.${code}`)}`;

  const dr = bal.filter((b) => debitNormal(b.cls)).reduce((s, b) => s + b.balance, 0);
  const cr = bal.filter((b) => !debitNormal(b.cls)).reduce((s, b) => s + b.balance, 0);
  const restricted = bal.filter((b) => b.restricted).reduce((s, b) => s + b.balance, 0);
  const surplus = bal.filter((b) => b.cls === "revenue").reduce((s, b) => s + b.balance, 0) - bal.filter((b) => b.cls === "expense").reduce((s, b) => s + b.balance, 0);

  return (
    <Screen area="finance" resource="General ledger" title={t("nav.ledger")} subtitle={t("gl.subtitle", { cur })}>
      <Grid cols={4}>
        <Stat label={t("gl.totalDebits")} value={m(dr)} />
        <Stat label={t("gl.totalCredits")} value={m(cr)} />
        <Stat label={t("gl.surplusYtd")} value={m(surplus)} tone={surplus >= 0 ? "ok" : "bad"} />
        <Stat label={t("gl.restrictedFunds")} value={m(restricted)} hint={t("gl.restrictedHint")} />
      </Grid>
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "coa", label: t("gl.tab.coa") },
          { key: "journals", label: t("gl.tab.journals") },
          { key: "tb", label: t("gl.tab.tb") },
          { key: "periods", label: t("gl.tab.periods") },
        ]}
      />

      {tab === "coa" && (
        <Grid cols={2}>
          {CLASSES.map((cls) => {
            const rows = bal.filter((b) => b.cls === cls);
            return (
              <Card key={cls} title={t(`gl.cls.${cls}`)} flush>
                <Table<Balance>
                  rows={rows}
                  rowKey={(b) => b.code}
                  columns={[
                    { key: "code", header: t("c.code"), render: (b) => <span className="mono">{b.code}</span>, width: 70 },
                    { key: "name", header: t("c.name"), render: (b) => <>{t(`gl.acc.${b.code}`)} {b.restricted ? <Badge tone="info">{t("gl.restricted")}</Badge> : null}</> },
                    { key: "bal", header: t("c.balance"), num: true, render: (b) => m(b.balance) },
                  ]}
                  foot={<tr><td /><td>{t("c.total")}</td><td className="num">{m(rows.reduce((s, b) => s + b.balance, 0))}</td></tr>}
                />
              </Card>
            );
          })}
        </Grid>
      )}

      {tab === "journals" && (
        <Grid side>
          <Card title={t("gl.tab.journals")} flush>
            <Table<Journal>
              rows={jnls}
              rowKey={(j) => j.id}
              columns={[
                { key: "ref", header: t("gl.ref"), render: (j) => <span className="mono">{j.ref}</span> },
                { key: "date", header: t("c.date"), render: (j) => app.date(j.date) },
                { key: "src", header: t("gl.source"), render: (j) => <Badge tone={j.source === "manual" ? "warn" : "brand"}>{t(`gl.src.${j.source}`)}</Badge> },
                { key: "memo", header: t("c.description"), render: (j) => (
                  <div>
                    <div>{t(j.memoKey)}</div>
                    <div className="small muted">{j.lines.map((l) => `${l.dr ? t("gl.dr") : t("gl.cr")} ${acctName(l.acct)}`).join(" · ")}</div>
                  </div>
                ) },
                { key: "amt", header: t("c.amount"), num: true, render: (j) => m(j.lines.reduce((s, l) => s + l.dr, 0)) },
              ]}
            />
          </Card>
          <NewJournal />
        </Grid>
      )}

      {tab === "tb" && (
        <Card title={t("gl.tbAsOf", { date: app.date(`${TODAY}T00:00:00Z`) })} flush>
          <Table<Balance>
            rows={bal}
            rowKey={(b) => b.code}
            columns={[
              { key: "acct", header: t("gl.account"), render: (b) => acctName(b.code) },
              { key: "dr", header: t("gl.debit"), num: true, render: (b) => (debitNormal(b.cls) === b.balance >= 0 ? m(Math.abs(b.balance)) : "") },
              { key: "cr", header: t("gl.credit"), num: true, render: (b) => (debitNormal(b.cls) !== b.balance >= 0 ? m(Math.abs(b.balance)) : "") },
            ]}
            foot={
              <tr>
                <td>{t("c.total")} <Badge tone="ok">{t("gl.balanced")}</Badge></td>
                <td className="num">{m(bal.reduce((s, b) => s + (debitNormal(b.cls) === b.balance >= 0 ? Math.abs(b.balance) : 0), 0))}</td>
                <td className="num">{m(bal.reduce((s, b) => s + (debitNormal(b.cls) !== b.balance >= 0 ? Math.abs(b.balance) : 0), 0))}</td>
              </tr>
            }
          />
        </Card>
      )}

      {tab === "periods" && (
        <Card title={t("gl.periodsTitle", { year: 2026 })}>
          <div className="board">
            {PERIODS.map((p) => (
              <div key={p.month} className={`bed ${p.status === "open" ? "free" : p.status === "closing" ? "clean" : "blocked"}`} style={{ cursor: "default" }}>
                <b>{app.date(`2026-${String(p.month + 1).padStart(2, "0")}-15T00:00:00Z`, { month: "long", year: "numeric" })}</b>
                {t(`gl.period.${p.status}`)}
              </div>
            ))}
          </div>
          <p className="small muted" style={{ marginBlockStart: 12 }}>{t("gl.periodsNote")}</p>
        </Card>
      )}
    </Screen>
  );
}

function NewJournal() {
  const app = useApp();
  const t = app.t;
  const cur = app.site.baseCurrency;
  const empty = (): JournalLine => ({ acct: ACCOUNTS[0].code, dr: 0, cr: 0 });
  const [memo, setMemo] = useState("");
  const [lines, setLines] = useState<JournalLine[]>([empty(), { ...empty(), acct: "4010" }]);
  const dr = lines.reduce((s, l) => s + (l.dr || 0), 0);
  const cr = lines.reduce((s, l) => s + (l.cr || 0), 0);
  const balanced = dr > 0 && Math.abs(dr - cr) < 0.005;
  const set = (i: number, patch: Partial<JournalLine>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const post = () => {
    if (!balanced || !memo.trim()) return;
    const ref = `JV-2026-M${String(app.list("journals").length + 1).padStart(4, "0")}`;
    app.save("journals", {
      siteId: app.siteId, ref, date: new Date().toISOString(), source: "manual", memoKey: memo.trim(),
      lines: lines.filter((l) => l.dr || l.cr), status: "posted",
    }, { kind: "Journal", summary: `${ref} ${memo.trim()} (${app.money({ amount: dr, currency: cur })})` });
    setMemo("");
    setLines([empty(), { ...empty(), acct: "4010" }]);
  };

  return (
    <Card title={t("gl.newJournal")}>
      <div className="stack">
        <Field label={t("c.description")}><input className="input" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder={t("gl.memoPlaceholder")} /></Field>
        {lines.map((l, i) => (
          <div key={i} className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap" }}>
            <Field label={t("gl.account")}>
              <select className="select" value={l.acct} onChange={(e) => set(i, { acct: e.target.value })}>
                {ACCOUNTS.map((a) => <option key={a.code} value={a.code}>{a.code} · {t(`gl.acc.${a.code}`)}</option>)}
              </select>
            </Field>
            <Field label={t("gl.debit")}><input className="input num" type="number" min={0} value={l.dr || ""} onChange={(e) => set(i, { dr: Number(e.target.value), cr: 0 })} style={{ width: 110 }} /></Field>
            <Field label={t("gl.credit")}><input className="input num" type="number" min={0} value={l.cr || ""} onChange={(e) => set(i, { cr: Number(e.target.value), dr: 0 })} style={{ width: 110 }} /></Field>
          </div>
        ))}
        <div><Button small onClick={() => setLines((ls) => [...ls, empty()])}>+ {t("gl.addLine")}</Button></div>
        <dl className="kv">
          <dt>{t("gl.debit")}</dt><dd className="num" style={{ textAlign: "start" }}>{app.money({ amount: dr, currency: cur })}</dd>
          <dt>{t("gl.credit")}</dt><dd className="num" style={{ textAlign: "start" }}>{app.money({ amount: cr, currency: cur })}</dd>
        </dl>
        {balanced ? <div className="notice ok">{t("gl.balancedOk")}</div> : <div className="notice warn">{t("gl.mustBalance", { diff: app.money({ amount: Math.abs(dr - cr), currency: cur }) })}</div>}
        <Button variant="primary" disabled={!balanced || !memo.trim()} onClick={post}>{t("gl.post")}</Button>
      </div>
    </Card>
  );
}
