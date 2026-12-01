"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { convert, rate, RATE_DATE, type Money } from "@/lib/money";
import { Badge, Button, Card, Field, Grid, PatientBanner, Screen, Stat, Table } from "@/components/ui";
import { fullName } from "@/data/people";
import { useAllPatients, useParam, usePatient } from "@/data/hooks";
import { accounts, caseRate, type Account, type ChargeLine } from "@/data/accounting";
import { icdLabel } from "@/data/reference";

interface WriteOff { siteId: string; accountId: string; amount: number; currency: string; reason: string; approver: string }
interface SavedPayment { siteId: string; accountId?: string; patientId: string; baseAmount: number; at: string; receipt: string }

/** Compute the payer split for one account, in the site's base currency. */
function useSplit(acc: Account | undefined, pwd: boolean) {
  const app = useApp();
  const site = app.site;
  const base = site.baseCurrency;
  const p = usePatient(acc?.patientId);
  const writeoffs = app.list<WriteOff>("writeoffs").filter((w) => w.siteId === app.siteId && w.accountId === acc?.id);
  const payments = app.list<SavedPayment>("payments").filter((x) => x.siteId === app.siteId && x.accountId === acc?.id);
  return useMemo(() => {
    if (!acc) return null;
    const lineBase = (l: ChargeLine) => convert({ amount: l.unit.amount * l.qty, currency: l.unit.currency }, base).amount;
    const gross = acc.lines.reduce((s, l) => s + lineBase(l), 0);
    // Philippine law: senior citizens (60+) and persons with disability get
    // 20% off and VAT exemption. Other sites have no such statutory discount.
    const statutory = site.id === "manila" && ((p?.age ?? 0) >= 60 || pwd);
    const vatable = acc.lines.filter((l) => !l.vatExempt).reduce((s, l) => s + lineBase(l), 0);
    const vat = statutory ? 0 : vatable * site.vat.rate;
    const national = acc.payer === "Self-pay" || acc.payer === "Charity" ? 0 : Math.min(caseRate(site, acc.diagnosis).amount, gross + vat);
    const afterNational = gross + vat - national;
    const discount = statutory ? afterNational * 0.2 : 0;
    const afterDiscount = afterNational - discount;
    const secondaryRate = acc.secondary === "Corporate" ? 1 : acc.secondary ? 0.8 : 0;
    const secondaryCap = convert({ amount: acc.secondary === "Corporate" ? 1500 : 1000, currency: "USD" }, base).amount;
    const secondary = Math.min(afterDiscount * secondaryRate, secondaryCap);
    const patientShare = afterDiscount - secondary;
    const writeOff = writeoffs.reduce((s, w) => s + w.amount, 0);
    const deposits = acc.deposits.reduce((s, d) => s + convert(d.amount, base).amount, 0) + payments.reduce((s, x) => s + x.baseAmount, 0);
    const balance = patientShare - writeOff - deposits;
    return { gross, vat, national, discount, statutory, secondary, patientShare, writeOff, deposits, balance, lineBase, writeoffs, payments };
  }, [acc, base, site, p, pwd, writeoffs, payments]);
}

function AccountList() {
  const app = useApp();
  const t = app.t;
  const router = useRouter();
  const all = useAllPatients();
  const rows = accounts(app.siteId);
  const base = app.site.baseCurrency;
  return (
    <Card title={t("bill.open")} flush>
      <Table<Account>
        rows={rows}
        rowKey={(a) => a.id}
        onRow={(a) => router.push(`/billing/?patient=${a.patientId}`)}
        columns={[
          { key: "enc", header: t("bill.encounter"), render: (a) => <span className="mono">{a.encounter}</span> },
          { key: "pt", header: t("c.patient"), render: (a) => { const p = all.find((x) => x.id === a.patientId); return p ? <b>{fullName(p)}</b> : a.patientId; } },
          { key: "type", header: t("c.type"), render: (a) => <Badge tone={a.type === "IPD" ? "info" : a.type === "ER" ? "bad" : undefined}>{t(`bill.type.${a.type}`)}</Badge> },
          { key: "dx", header: "ICD-10", render: (a) => <span title={icdLabel(a.diagnosis, app.lang)}>{a.diagnosis}</span> },
          { key: "payer", header: t("c.payer"), render: (a) => `${a.payer}${a.secondary ? ` + ${a.secondary}` : ""}` },
          { key: "total", header: t("bill.gross"), num: true, render: (a) => app.money({ amount: a.lines.reduce((s, l) => s + convert({ amount: l.unit.amount * l.qty, currency: l.unit.currency }, base).amount, 0), currency: base }) },
          { key: "dep", header: t("bill.deposits"), num: true, render: (a) => app.money({ amount: a.deposits.reduce((s, d) => s + d.amount.amount, 0), currency: base }) },
        ]}
      />
    </Card>
  );
}

function AccountDetail({ acc }: { acc: Account }) {
  const app = useApp();
  const t = app.t;
  const site = app.site;
  const base = site.baseCurrency;
  const p = usePatient(acc.patientId);
  const [pwd, setPwd] = useState(false);
  const [woAmount, setWoAmount] = useState("");
  const [woReason, setWoReason] = useState("charity");
  const s = useSplit(acc, pwd);
  if (!s || !p) return null;
  const m = (amount: number): Money => ({ amount, currency: base });
  const foreign = acc.lines.filter((l) => l.unit.currency !== base);

  const writeOff = () => {
    const amount = Number(woAmount);
    if (!amount || amount <= 0) return;
    app.save("writeoffs", { siteId: app.siteId, accountId: acc.id, amount, currency: base, reason: woReason, approver: app.userName } satisfies WriteOff, {
      kind: "Write-off",
      summary: `${acc.encounter} · ${t(`bill.wo.${woReason}`)} · ${app.moneyBase(m(amount))}`,
    });
    setWoAmount("");
  };

  return (
    <>
      <PatientBanner p={p} extra={<Link className="btn small" href="/billing/">← {t("bill.allAccounts")}</Link>} />
      <Grid cols={4}>
        <Stat label={t("bill.gross")} value={app.money(m(s.gross + s.vat))} hint={`${site.vat.name}: ${app.money(m(s.vat))}`} />
        <Stat label={t("bill.payers")} value={app.money(m(s.national + s.secondary))} hint={acc.payer + (acc.secondary ? ` + ${acc.secondary}` : "")} />
        <Stat label={t("bill.deposits")} value={app.money(m(s.deposits))} />
        <Stat label={t("bill.balanceDue")} value={app.money(m(Math.max(0, s.balance)))} tone={s.balance > 0.5 ? "warn" : "ok"} hint={s.balance < -0.5 ? t("bill.refund", { amt: app.money(m(-s.balance)) }) : undefined} />
      </Grid>

      <Card
        title={`${t("bill.charges")} · ${acc.encounter} · ${t(`bill.type.${acc.type}`)}`}
        actions={<><Badge tone="brand">{acc.diagnosis} {icdLabel(acc.diagnosis, app.lang)}</Badge><Button small onClick={() => window.print()}>{t("c.print")}</Button></>}
        flush
      >
        <Table<ChargeLine>
          rows={acc.lines}
          rowKey={(l) => l.id}
          columns={[
            { key: "code", header: t("c.code"), render: (l) => <span className="mono">{l.code}</span> },
            { key: "desc", header: t("c.description"), render: (l) => <>{l.description} {l.vatExempt ? <Badge>{t("bill.vatExempt")}</Badge> : <Badge tone="info">{site.vat.name} {app.num(site.vat.rate * 100)}%</Badge>}</> },
            { key: "qty", header: t("c.quantity"), num: true, render: (l) => app.num(l.qty) },
            { key: "unit", header: t("c.price"), num: true, render: (l) => app.money(l.unit) },
            { key: "tx", header: t("c.amount"), num: true, render: (l) => app.money({ amount: l.unit.amount * l.qty, currency: l.unit.currency }) },
            { key: "base", header: t("bill.inBase", { cur: base }), num: true, render: (l) => app.moneyBase({ amount: l.unit.amount * l.qty, currency: l.unit.currency }) },
          ]}
        />
        {foreign.length ? (
          <div className="notice" style={{ margin: 12 }}>
            {t("bill.fxNote", { from: foreign[0].unit.currency, to: base, rate: app.num(rate(foreign[0].unit.currency, base), { maximumFractionDigits: 4 }), date: app.date(`${RATE_DATE}T12:00:00Z`) })}
          </div>
        ) : null}
      </Card>

      <Grid side>
        <Card title={t("bill.split")}>
          <dl className="kv">
            <dt>{t("bill.gross")}</dt><dd className="num">{app.money(m(s.gross))}</dd>
            <dt>{site.vat.name}</dt><dd className="num">{s.statutory ? <Badge tone="ok">{t("bill.vatWaived")}</Badge> : app.money(m(s.vat))}</dd>
            <dt>{t("bill.national", { payer: acc.payer === "Self-pay" || acc.payer === "Charity" ? "—" : acc.payer })}</dt>
            <dd className="num">− {app.money(m(s.national))} {s.national ? <span className="small muted">({t("bill.caseRate")} {acc.diagnosis})</span> : null}</dd>
            {site.id === "manila" ? (<><dt>{t("bill.seniorPwd")}</dt><dd className="num">− {app.money(m(s.discount))}</dd></>) : null}
            {acc.secondary ? (<><dt>{acc.secondary}</dt><dd className="num">− {app.money(m(s.secondary))} <span className="small muted">{acc.secondary === "Corporate" ? t("bill.corpRule") : t("bill.hmoRule")}</span></dd></>) : null}
            <dt><b>{t("bill.patientShare")}</b></dt><dd className="num"><b>{app.money(m(s.patientShare))}</b></dd>
            <dt>{t("bill.writeOff")}</dt><dd className="num">− {app.money(m(s.writeOff))}</dd>
            <dt>{t("bill.deposits")}</dt><dd className="num">− {app.money(m(s.deposits))}</dd>
            <dt><b>{t("bill.balanceDue")}</b></dt><dd className="num"><b>{app.money(m(s.balance))}</b></dd>
          </dl>
          {site.id === "manila" ? (
            <label className="check" style={{ marginBlockStart: 12 }}>
              <input type="checkbox" checked={pwd || p.age >= 60} disabled={p.age >= 60} onChange={(e) => setPwd(e.target.checked)} />
              <span>{p.age >= 60 ? t("bill.seniorAuto", { age: p.age }) : t("bill.pwdCheck")}</span>
            </label>
          ) : null}
        </Card>

        <div className="stack">
          <Card title={t("bill.depositsTitle")} flush>
            <Table
              rows={[...acc.deposits.map((d) => ({ k: d.id, date: d.date, receipt: d.receipt, amt: d.amount })), ...s.payments.map((x, i) => ({ k: `np${i}`, date: x.at, receipt: x.receipt, amt: m(x.baseAmount) }))]}
              rowKey={(r) => r.k}
              columns={[
                { key: "r", header: t("bill.receipt"), render: (r) => <span className="mono">{r.receipt}</span> },
                { key: "d", header: t("c.date"), render: (r) => app.date(r.date) },
                { key: "a", header: t("c.amount"), num: true, render: (r) => app.money(r.amt) },
              ]}
            />
            <div style={{ padding: 12 }}><Link className="btn small primary" href={`/cashier/?patient=${p.id}&account=${acc.id}`}>{t("bill.takePayment")}</Link></div>
          </Card>

          <Card title={t("bill.writeOffTitle")}>
            <div className="stack">
              <Field label={`${t("c.amount")} (${base})`}><input className="input" inputMode="decimal" value={woAmount} onChange={(e) => setWoAmount(e.target.value)} /></Field>
              <Field label={t("bill.reason")}>
                <select className="select" value={woReason} onChange={(e) => setWoReason(e.target.value)}>
                  {["charity", "indigent", "staff", "badDebt", "pastoral"].map((r) => <option key={r} value={r}>{t(`bill.wo.${r}`)}</option>)}
                </select>
              </Field>
              <p className="small muted">{t("bill.woApproval")}</p>
              <Button variant="primary" onClick={writeOff} disabled={!Number(woAmount)}>{t("bill.requestWriteOff")}</Button>
              {s.writeoffs.map((w, i) => <div key={i} className="small">✓ {t(`bill.wo.${w.reason}`)} · {app.money(m(w.amount))} · {w.approver}</div>)}
            </div>
          </Card>
        </div>
      </Grid>
    </>
  );
}

export default function Billing() {
  const app = useApp();
  const t = app.t;
  const pid = useParam("patient");
  const acc = pid ? accounts(app.siteId).find((a) => a.patientId === pid) : undefined;
  return (
    <Screen area="billing" resource="Patient account" title={t("nav.billing")} subtitle={t("bill.subtitle")}>
      {pid && !acc ? <div className="notice warn">{t("bill.noAccount")}</div> : null}
      {acc ? <AccountDetail acc={acc} /> : <AccountList />}
    </Screen>
  );
}
