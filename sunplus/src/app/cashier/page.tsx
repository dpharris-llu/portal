"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { convert, formatMoney, rate, RATE_DATE, type CurrencyCode, type Money } from "@/lib/money";
import { Badge, Button, Card, Field, Grid, Screen, Stat, Table } from "@/components/ui";
import { fullName } from "@/data/people";
import { useAllPatients, useParam } from "@/data/hooks";
import { accounts, receiptPrefix, shiftPayments, tenders } from "@/data/accounting";

interface Payment {
  id?: string;
  siteId: string;
  receipt: string;
  at: string;
  patientId: string;
  accountId?: string;
  tender: string;
  amount: Money;
  baseAmount: number;
  reference?: string;
  cashier: string;
}

interface ShiftClose { siteId: string; at: string; variance: number }

export default function Cashier() {
  const app = useApp();
  const t = app.t;
  const site = app.site;
  const base = site.baseCurrency;
  const all = useAllPatients();
  const qPatient = useParam("patient");
  const qAccount = useParam("account");
  const tn = tenders(app.siteId);

  const seeded: Payment[] = useMemo(
    () => shiftPayments(app.siteId).map((x) => ({ ...x, siteId: app.siteId, baseAmount: convert(x.amount, base).amount, cashier: app.userName })),
    [app.siteId, base, app.userName],
  );
  const saved = app.list<Payment>("payments").filter((x) => x.siteId === app.siteId);
  const shift = [...saved, ...seeded];
  const closes = app.list<ShiftClose>("shiftCloses").filter((c) => c.siteId === app.siteId);

  const [patientId, setPatientId] = useState(qPatient ?? accounts(app.siteId)[0].patientId);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>(base);
  const [tender, setTender] = useState(tn[0]);
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const [counted, setCounted] = useState<Record<string, string>>({});

  const amt = Number(amount);
  const baseEq = amt > 0 ? convert({ amount: amt, currency }, base) : null;
  const nextNo = `${receiptPrefix(app.siteId)}-${String(701200 + seeded.length + saved.length)}`;
  const patientOptions = useMemo(() => {
    const ids = new Set([...accounts(app.siteId).map((a) => a.patientId), ...(qPatient ? [qPatient] : [])]);
    return all.filter((p) => ids.has(p.id));
  }, [all, app.siteId, qPatient]);

  const receive = () => {
    if (!(amt > 0) || !baseEq) return;
    const acc = qAccount ?? accounts(app.siteId).find((a) => a.patientId === patientId)?.id;
    const p = all.find((x) => x.id === patientId);
    const rec = app.save<Payment>("payments", {
      siteId: app.siteId, receipt: nextNo, at: new Date().toISOString(), patientId, accountId: acc,
      tender, amount: { amount: amt, currency }, baseAmount: baseEq.amount, reference: reference || undefined, cashier: app.userName,
    }, { kind: "Payment", summary: `${nextNo} · ${p ? fullName(p) : patientId} · ${app.money({ amount: amt, currency })}` });
    setReceipt(rec);
    setAmount("");
    setReference("");
  };

  // Shift summary grouped by tender and currency.
  const groups = useMemo(() => {
    const g = new Map<string, { tender: string; currency: CurrencyCode; count: number; total: number; base: number }>();
    for (const x of shift) {
      const k = `${x.tender}|${x.amount.currency}`;
      const cur = g.get(k) ?? { tender: x.tender, currency: x.amount.currency, count: 0, total: 0, base: 0 };
      cur.count += 1; cur.total += x.amount.amount; cur.base += x.baseAmount;
      g.set(k, cur);
    }
    return [...g.entries()].map(([k, v]) => ({ k, ...v })).sort((a, b) => a.k.localeCompare(b.k));
  }, [shift]);
  const totalBase = groups.reduce((s, x) => s + x.base, 0);
  const variance = groups.reduce((s, x) => {
    const c = counted[x.k];
    return c === undefined || c === "" ? s : s + convert({ amount: Number(c) - x.total, currency: x.currency }, base).amount;
  }, 0);
  const allCounted = groups.every((x) => counted[x.k] !== undefined && counted[x.k] !== "");

  const closeShift = () => {
    app.save("shiftCloses", { siteId: app.siteId, at: new Date().toISOString(), variance, counted, expectedBase: totalBase }, {
      kind: "Shift close",
      summary: `${t("cash.shiftClosed")} · ${app.moneyBase({ amount: totalBase, currency: base })} · ${t("cash.variance")} ${app.moneyBase({ amount: variance, currency: base })}`,
    });
  };

  // The drawer is counted in each currency as held, whatever the display setting.
  const tx = (m: Money) => formatMoney(m, app.locale);
  const tenderLabel = (x: string) => (["cash", "card", "bank"].includes(x) ? t(`cash.tender.${x}`) : x);
  const rp = receipt ? all.find((x) => x.id === receipt.patientId) : undefined;

  return (
    <Screen area="billing" resource="Cashier" title={t("nav.cashier")} subtitle={t("cash.subtitle", { name: app.userName })}>
      <Grid cols={4}>
        <Stat label={t("cash.receipts")} value={app.num(shift.length)} />
        <Stat label={t("cash.collected", { cur: base })} value={app.moneyBase({ amount: totalBase, currency: base })} />
        <Stat label={t("cash.foreign")} value={app.num(shift.filter((x) => x.amount.currency !== base).length)} hint={site.currencies.filter((c) => c !== base).join(", ")} />
        <Stat label={t("cash.nextReceipt")} value={<span className="mono" style={{ fontSize: 18 }}>{nextNo}</span>} />
      </Grid>

      <Grid side>
        <Card title={t("cash.receive")}>
          <div className="stack">
            <Field label={t("c.patient")}>
              <select className="select" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                {patientOptions.map((p) => <option key={p.id} value={p.id}>{fullName(p)} · {p.mrn}</option>)}
              </select>
            </Field>
            <div className="grid g3">
              <Field label={t("c.amount")}><input className="input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
              <Field label={t("c.currency")}>
                <select className="select" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)}>
                  {site.currencies.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label={t("cash.tender")}>
                <select className="select" value={tender} onChange={(e) => setTender(e.target.value)}>
                  {tn.map((x) => <option key={x} value={x}>{tenderLabel(x)}</option>)}
                </select>
              </Field>
            </div>
            {tender !== "cash" ? <Field label={t("cash.reference")}><input className="input" value={reference} onChange={(e) => setReference(e.target.value)} placeholder={tender === tn[2] ? "e.g. QK7Y2B91" : ""} /></Field> : null}
            {currency !== base && baseEq ? (
              <div className="notice">
                {t("cash.fx", { rate: app.num(rate(currency, base), { maximumFractionDigits: 4 }), from: currency, to: base, date: app.date(`${RATE_DATE}T12:00:00Z`), eq: app.moneyBase(baseEq) })}
              </div>
            ) : null}
            <Button variant="primary" onClick={receive} disabled={!(amt > 0)}>{t("cash.issue")}</Button>
          </div>
        </Card>

        <Card title={t("cash.receipt")} actions={receipt ? <Button small onClick={() => window.print()}>{t("c.print")}</Button> : null}>
          {receipt ? (
            <div style={{ fontFamily: "var(--mono)", fontSize: 12.5, border: "1px dashed var(--border)", padding: 14, borderRadius: 8 }}>
              <div style={{ textAlign: "center", fontWeight: 700 }}>{site.name}</div>
              <div style={{ textAlign: "center" }}>{site.city}, {site.country}</div>
              <div style={{ textAlign: "center", marginBlock: 8, fontWeight: 700 }}>{t("cash.official")}</div>
              <div className="spread"><span>No.</span><b>{receipt.receipt}</b></div>
              <div className="spread"><span>{t("c.date")}</span><span>{app.date(receipt.at, { dateStyle: "medium", timeStyle: "short", timeZone: site.timeZone })}</span></div>
              <div className="spread"><span>{t("c.patient")}</span><span>{rp ? fullName(rp) : receipt.patientId}</span></div>
              <div className="spread"><span>{t("cash.tender")}</span><span>{tenderLabel(receipt.tender)}{receipt.reference ? ` · ${receipt.reference}` : ""}</span></div>
              <hr style={{ border: 0, borderTop: "1px dashed var(--border)" }} />
              <div className="spread"><b>{t("c.amount")}</b><b>{tx(receipt.amount)}</b></div>
              {receipt.amount.currency !== base ? <div className="spread"><span>= {base}</span><span>{app.moneyBase(receipt.amount)}</span></div> : null}
              <div style={{ marginBlockStart: 8 }}>{t("cash.cashierLine", { name: receipt.cashier })}</div>
            </div>
          ) : <p className="muted">{t("cash.noReceipt")}</p>}
        </Card>
      </Grid>

      <Card title={t("cash.summary")} flush>
        <Table
          rows={groups}
          rowKey={(g) => g.k}
          columns={[
            { key: "tender", header: t("cash.tender"), render: (g) => tenderLabel(g.tender) },
            { key: "cur", header: t("c.currency"), render: (g) => <Badge tone={g.currency === base ? undefined : "info"}>{g.currency}</Badge> },
            { key: "n", header: t("cash.count"), num: true, render: (g) => app.num(g.count) },
            { key: "exp", header: t("cash.expected"), num: true, render: (g) => tx({ amount: g.total, currency: g.currency }) },
            { key: "counted", header: t("cash.counted"), num: true, render: (g) => (
              <input className="input" style={{ width: 120, textAlign: "end" }} inputMode="decimal" value={counted[g.k] ?? ""} onChange={(e) => setCounted({ ...counted, [g.k]: e.target.value })} aria-label={`${t("cash.counted")} ${g.tender} ${g.currency}`} />
            ) },
            { key: "var", header: t("cash.variance"), num: true, render: (g) => {
              const c = counted[g.k];
              if (c === undefined || c === "") return "—";
              const v = Number(c) - g.total;
              return <span style={{ color: Math.abs(v) < 0.005 ? "var(--ok)" : "var(--bad)" }}>{tx({ amount: v, currency: g.currency })}</span>;
            } },
          ]}
          foot={<tr><td colSpan={3}>{t("c.total")} ({base})</td><td className="num">{app.moneyBase({ amount: totalBase, currency: base })}</td><td /><td className="num">{app.moneyBase({ amount: variance, currency: base })}</td></tr>}
        />
        <div className="spread" style={{ padding: 12 }}>
          <span className="small muted">{closes.length ? t("cash.lastClose", { when: app.date(closes[0].at, { dateStyle: "medium", timeStyle: "short", timeZone: site.timeZone }) }) : t("cash.closeHint")}</span>
          <Button variant="primary" onClick={closeShift} disabled={!allCounted}>{t("cash.close")}</Button>
        </div>
      </Card>

      <Card title={t("cash.recent")} flush>
        <Table<Payment>
          rows={shift.slice(0, 15)}
          rowKey={(x) => x.receipt}
          columns={[
            { key: "r", header: t("bill.receipt"), render: (x) => <span className="mono">{x.receipt}</span> },
            { key: "t", header: t("c.time"), render: (x) => app.date(x.at, { timeStyle: "short", timeZone: site.timeZone }) },
            { key: "p", header: t("c.patient"), render: (x) => { const p = all.find((y) => y.id === x.patientId); return p ? fullName(p) : x.patientId; } },
            { key: "te", header: t("cash.tender"), render: (x) => tenderLabel(x.tender) },
            { key: "a", header: t("c.amount"), num: true, render: (x) => app.money(x.amount) },
          ]}
        />
      </Card>
    </Screen>
  );
}
