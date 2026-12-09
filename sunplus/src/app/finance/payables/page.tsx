"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Bar, Button, Card, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";
import { bankAccounts, receivables, statementLines, supplierInvoices, type ArRow, type BankAccount, type MatchStatus, type StatementLine, type SupplierInvoice } from "@/data/finance";
import { TODAY } from "@/data/rng";
import { convert } from "@/lib/money";

type Tab = "ap" | "ar" | "bank";

const MATCH_TONE: Record<MatchStatus, "ok" | "warn" | "bad"> = { matched: "ok", qty: "warn", price: "warn", noReceipt: "bad" };

export default function Payables() {
  const app = useApp();
  const t = app.t;
  const cur = app.site.baseCurrency;
  const [tab, setTab] = useState<Tab>("ap");
  const m = (n: number) => app.money({ amount: n, currency: cur });

  return (
    <Screen area="finance" resource="Payables, receivables and bank" title={t("nav.payables")} subtitle={t("ap.subtitle")}>
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { key: "ap", label: t("ap.tab.ap") },
        { key: "ar", label: t("ap.tab.ar") },
        { key: "bank", label: t("ap.tab.bank") },
      ]} />
      {tab === "ap" && <PayablesTab />}
      {tab === "ar" && <ReceivablesTab m={m} />}
      {tab === "bank" && <BankTab m={m} />}
    </Screen>
  );
}

function PayablesTab() {
  const app = useApp();
  const t = app.t;
  const cur = app.site.baseCurrency;
  const invoices = useMemo(() => supplierInvoices(app.site), [app.site]);
  const paidNow = new Set(app.list<{ invoiceId: string; siteId: string }>("payments-ap").filter((p) => p.siteId === app.siteId).map((p) => p.invoiceId));
  const [sel, setSel] = useState<Set<string>>(new Set());
  const status = (i: SupplierInvoice) => (paidNow.has(i.id) ? "paid" : i.status);
  const gross = (i: SupplierInvoice) => ({ amount: i.money.amount + i.vat, currency: i.money.currency });
  const open = invoices.filter((i) => status(i) !== "paid");
  const toBase = (i: SupplierInvoice) => convert(gross(i), cur).amount;
  const overdue = open.filter((i) => i.due < `${TODAY}T00:00:00Z`);
  const selTotal = invoices.filter((i) => sel.has(i.id)).reduce((s, i) => s + toBase(i), 0);

  const runPayments = () => {
    const chosen = invoices.filter((i) => sel.has(i.id));
    for (const i of chosen) {
      app.save("payments-ap", { siteId: app.siteId, invoiceId: i.id, supplier: i.supplier, amount: gross(i) }, { kind: "Supplier payment", summary: `${i.supplier} ${i.invoiceNo} ${app.money(gross(i))}` });
    }
    setSel(new Set());
  };

  return (
    <>
      <Grid cols={3}>
        <Stat label={t("ap.openInvoices")} value={open.length} hint={app.money({ amount: open.reduce((s, i) => s + toBase(i), 0), currency: cur })} />
        <Stat label={t("ap.overdue")} value={overdue.length} tone={overdue.length ? "warn" : "ok"} />
        <Stat label={t("ap.onHold")} value={open.filter((i) => i.status === "held").length} hint={t("ap.onHoldHint")} tone="warn" />
      </Grid>
      <Card
        title={t("ap.invoices")}
        flush
        actions={<>
          <span className="small muted">{t("ap.selected", { n: sel.size, total: app.money({ amount: selTotal, currency: cur }) })}</span>
          <Button variant="primary" small disabled={!sel.size} onClick={runPayments}>{t("ap.paymentRun")}</Button>
        </>}
      >
        <Table<SupplierInvoice>
          rows={invoices}
          rowKey={(i) => i.id}
          columns={[
            { key: "sel", header: "", width: 30, render: (i) => (
              <input type="checkbox" aria-label={i.invoiceNo} disabled={status(i) !== "approved"} checked={sel.has(i.id)}
                onChange={(e) => setSel((s) => { const n = new Set(s); if (e.target.checked) n.add(i.id); else n.delete(i.id); return n; })} />
            ) },
            { key: "sup", header: t("ap.supplier"), render: (i) => <div><b>{i.supplier}</b><div className="small muted mono">{i.invoiceNo} · {i.po}</div></div> },
            { key: "due", header: t("c.due"), render: (i) => <span style={{ color: i.due < `${TODAY}T00:00:00Z` && status(i) !== "paid" ? "var(--bad)" : undefined }}>{app.date(i.due)}</span> },
            { key: "match", header: t("ap.match"), render: (i) => <Badge tone={MATCH_TONE[i.match]}>{t(`ap.match.${i.match}`)}</Badge> },
            { key: "net", header: t("ap.net"), num: true, render: (i) => app.money(i.money) },
            { key: "vat", header: app.site.vat.name, num: true, render: (i) => app.money({ amount: i.vat, currency: i.money.currency }) },
            { key: "gross", header: t("c.total"), num: true, render: (i) => (
              <div>{app.money(gross(i))}{i.money.currency !== cur && app.display === "tx" ? <div className="small muted">≈ {app.moneyBase(gross(i))}</div> : null}</div>
            ) },
            { key: "st", header: t("c.status"), render: (i) => <Badge tone={status(i) === "paid" ? "ok" : status(i) === "held" ? "warn" : "info"}>{t(`ap.st.${status(i)}`)}</Badge> },
          ]}
        />
      </Card>
      <p className="small muted">{t("ap.matchNote")}</p>
    </>
  );
}

function ReceivablesTab({ m }: { m: (n: number) => string }) {
  const app = useApp();
  const t = app.t;
  const rows = useMemo(() => receivables(app.site), [app.site]);
  const sum = (r: ArRow) => r.b30 + r.b60 + r.b90 + r.b90p;
  const total = rows.reduce((s, r) => s + sum(r), 0);
  const old = rows.reduce((s, r) => s + r.b90p, 0);
  return (
    <>
      <Grid cols={3}>
        <Stat label={t("ap.arTotal")} value={m(total)} />
        <Stat label={t("ap.over90")} value={m(old)} hint={`${app.num(old / total, { style: "percent" })}`} tone={old / total > 0.15 ? "bad" : "warn"} />
        <Stat label={t("ap.payers")} value={rows.length} />
      </Grid>
      <Card title={t("ap.ageing")} flush>
        <Table<ArRow>
          rows={rows}
          rowKey={(r) => r.payer}
          columns={[
            { key: "p", header: t("c.payer"), render: (r) => <b>{r.payer}</b> },
            { key: "a", header: t("ap.b30"), num: true, render: (r) => m(r.b30) },
            { key: "b", header: t("ap.b60"), num: true, render: (r) => m(r.b60) },
            { key: "c", header: t("ap.b90"), num: true, render: (r) => m(r.b90) },
            { key: "d", header: t("ap.b90p"), num: true, render: (r) => <span style={{ color: "var(--bad)" }}>{m(r.b90p)}</span> },
            { key: "t", header: t("c.total"), num: true, render: (r) => <b>{m(sum(r))}</b> },
            { key: "bar", header: t("ap.share"), width: 120, render: (r) => <Bar value={sum(r)} max={total} /> },
          ]}
          foot={<tr><td>{t("c.total")}</td>
            {(["b30", "b60", "b90", "b90p"] as const).map((k) => <td key={k} className="num">{m(rows.reduce((s, r) => s + r[k], 0))}</td>)}
            <td className="num">{m(total)}</td><td /></tr>}
        />
      </Card>
      <p className="small muted">{t("ap.arNote")}</p>
    </>
  );
}

function BankTab({ m }: { m: (n: number) => string }) {
  const app = useApp();
  const t = app.t;
  const accts = useMemo(() => bankAccounts(app.site), [app.site]);
  const base = useMemo(() => statementLines(app.site), [app.site]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const lines = base.map((l) => ({ ...l, matched: l.matched || matched.has(l.id) }));
  const unmatched = lines.filter((l) => !l.matched).reduce((s, l) => s + l.amount, 0);

  return (
    <>
      <Card title={t("ap.bankAccounts")} flush>
        <Table<BankAccount>
          rows={accts}
          rowKey={(a) => a.id}
          columns={[
            { key: "n", header: t("c.name"), render: (a) => <div><b>{t(a.name, { cur: a.book.currency })}</b><div className="small muted">{a.bank} <span className="mono">{a.number}</span></div></div> },
            { key: "c", header: t("c.currency"), render: (a) => <Badge tone={a.book.currency === app.site.baseCurrency ? "brand" : "info"}>{a.book.currency}</Badge> },
            { key: "b", header: t("ap.book"), num: true, render: (a) => app.money(a.book) },
            { key: "s", header: t("ap.statement"), num: true, render: (a) => app.money(a.statement) },
            { key: "d", header: t("ap.difference"), num: true, render: (a) => {
              const d = a.statement.amount - a.book.amount;
              return d === 0 ? <Badge tone="ok">{t("ap.reconciled")}</Badge> : <span style={{ color: "var(--warn)" }}>{app.money({ amount: d, currency: a.book.currency })}</span>;
            } },
          ]}
        />
      </Card>
      <Card title={t("ap.recon", { acct: t("gl.bank.operating") })} flush actions={<span className="small">{t("ap.unmatchedTotal")}: <b>{m(unmatched)}</b></span>}>
        <Table<StatementLine>
          rows={lines}
          rowKey={(l) => l.id}
          columns={[
            { key: "d", header: t("c.date"), render: (l) => app.date(l.date) },
            { key: "x", header: t("c.description"), render: (l) => <div>{t(l.descKey)}<div className="small muted mono">{l.ref}</div></div> },
            { key: "a", header: t("c.amount"), num: true, render: (l) => <span style={{ color: l.amount < 0 ? "var(--bad)" : undefined }}>{m(l.amount)}</span> },
            { key: "s", header: t("c.status"), render: (l) => (l.matched ? <Badge tone="ok">{t("ap.matched")}</Badge> : (
              <span className="row"><Badge tone="warn">{t("ap.unmatched")}</Badge>
                <Button small onClick={() => {
                  setMatched((s) => new Set(s).add(l.id));
                  app.save("bank-recon", { siteId: app.siteId, line: l.id, ref: l.ref }, { kind: "Bank reconciliation", summary: `${l.ref} ${m(l.amount)}` });
                }}>{t("ap.createEntry")}</Button></span>
            )) },
          ]}
        />
      </Card>
    </>
  );
}
