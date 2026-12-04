"use client";

import { Fragment, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { convert, rate, RATE_DATE, type Money } from "@/lib/money";
import { Badge, Button, Card, Field, Grid, PatientBanner, Screen, Stat, Table } from "@/components/ui";
import { fullName } from "@/data/people";
import { useAllPatients, useParam, usePatient } from "@/data/hooks";
import { accounts, type Account, type ChargeLine } from "@/data/accounting";
import { computeBill } from "@/lib/billing/engine";
import { useBillingConfig } from "@/lib/billing/config";
import { icdLabel } from "@/data/reference";

interface WriteOff { siteId: string; accountId: string; amount: number; currency: string; reason: string; approver: string; pending?: boolean }
interface SavedPayment { siteId: string; accountId?: string; patientId: string; baseAmount: number; at: string; receipt: string }

/**
 * The payer split for one account, in the site's base currency. The rules
 * come from the country pack and this hospital's billing settings, applied by
 * the shared billing engine; nothing country-specific is written here.
 */
function useSplit(acc: Account | undefined, pwd: boolean) {
  const app = useApp();
  const site = app.site;
  const base = site.baseCurrency;
  const p = usePatient(acc?.patientId);
  const { pack, current } = useBillingConfig();
  const writeoffs = app.list<WriteOff>("writeoffs").filter((w) => w.siteId === app.siteId && w.accountId === acc?.id);
  const payments = app.list<SavedPayment>("payments").filter((x) => x.siteId === app.siteId && x.accountId === acc?.id);
  return useMemo(() => {
    if (!acc) return null;
    const lineBase = (l: ChargeLine) => convert({ amount: l.unit.amount * l.qty, currency: l.unit.currency }, base).amount;
    const bill = computeBill(
      {
        lines: acc.lines.map((l) => ({ amount: lineBase(l), category: l.category, vatExempt: l.vatExempt })),
        vatRate: site.vat.rate,
        diagnosis: acc.diagnosis,
        primaryPayer: acc.payer,
        secondaryPayer: acc.secondary,
        patientAge: p?.age ?? 0,
        disabilityCard: pwd,
      },
      pack,
      current,
    );
    // Write-offs waiting for a second approver do not reduce the balance yet.
    const writeOff = writeoffs.filter((w) => !w.pending).reduce((s, w) => s + w.amount, 0);
    const deposits = acc.deposits.reduce((s, d) => s + convert(d.amount, base).amount, 0) + payments.reduce((s, x) => s + x.baseAmount, 0);
    const balance = bill.patientShare - writeOff - deposits;
    return { bill, writeOff, deposits, balance, lineBase, writeoffs, payments, configVersion: current.version, packVersion: `${pack.country} ${pack.version}` };
  }, [acc, base, site, p, pwd, writeoffs, payments, pack, current]);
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
  const { current: rules, pack } = useBillingConfig();
  const hasCardDiscount = pack.steps.some((x) => x.kind === "statutoryDiscount" && x.disabilityCard);
  if (!s || !p) return null;
  const m = (amount: number): Money => ({ amount, currency: base });
  const foreign = acc.lines.filter((l) => l.unit.currency !== base);

  const writeOff = () => {
    const amount = Number(woAmount);
    if (!amount || amount <= 0) return;
    const pending = amount > rules.charityApprovalLimit;
    app.save("writeoffs", { siteId: app.siteId, accountId: acc.id, amount, currency: base, reason: woReason, approver: app.userName, pending } satisfies WriteOff, {
      kind: "Write-off",
      summary: `${acc.encounter} · ${t(`bill.wo.${woReason}`)} · ${app.moneyBase(m(amount))}${pending ? ` · ${t("rules.woPending")}` : ""}`,
    });
    setWoAmount("");
  };

  return (
    <>
      <PatientBanner p={p} extra={<Link className="btn small" href="/billing/">← {t("bill.allAccounts")}</Link>} />
      <Grid cols={4}>
        <Stat label={t("bill.gross")} value={app.money(m(s.bill.gross + s.bill.vat))} hint={`${site.vat.name}: ${app.money(m(s.bill.vat))}`} />
        <Stat label={t("bill.payers")} value={app.money(m(s.bill.payersTotal))} hint={acc.payer + (acc.secondary ? ` + ${acc.secondary}` : "")} />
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
            <dt>{t("bill.gross")}</dt><dd className="num">{app.money(m(s.bill.gross))}</dd>
            <dt>{site.vat.name}</dt><dd className="num">{s.bill.vatWaived ? <Badge tone="ok">{t("bill.vatWaived")}</Badge> : app.money(m(s.bill.vat))}</dd>
            {s.bill.steps.map((st) => (
              <Fragment key={st.id}>
                <dt>{st.label} {st.owner === "country" ? <span className="small muted" title={t("rules.countryLocked")}>🔒</span> : null}</dt>
                <dd className="num">
                  {st.applied ? `− ${app.money(m(st.amount))}` : <span className="muted">—</span>}{" "}
                  <span className="small muted">({st.reason === "caseRate" ? `${t("bill.caseRate")} ${st.detail}` : st.reason === "pct" ? st.detail : t(`rules.reason.${st.reason}`)})</span>
                </dd>
              </Fragment>
            ))}
            <dt><b>{t("bill.patientShare")}</b></dt><dd className="num"><b>{app.money(m(s.bill.patientShare))}</b></dd>
            <dt>{t("bill.writeOff")}</dt><dd className="num">− {app.money(m(s.writeOff))}</dd>
            <dt>{t("bill.deposits")}</dt><dd className="num">− {app.money(m(s.deposits))}</dd>
            <dt><b>{t("bill.balanceDue")}</b></dt><dd className="num"><b>{app.money(m(s.balance))}</b></dd>
          </dl>
          <p className="small muted" style={{ marginBlock: "10px 0" }}>
            {t("rules.appliedFrom", { pack: s.packVersion, v: s.configVersion })}{" "}
            <Link href="/settings/billing/">{t("rules.edit")}</Link>
          </p>
          {/* Shown wherever the country pack has a disability-card statutory discount. */}
          {hasCardDiscount ? (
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
              {Number(woAmount) > rules.charityApprovalLimit ? <div className="notice warn">{t("rules.woNeedsSecond", { limit: app.money(m(rules.charityApprovalLimit)) })}</div> : null}
              <Button variant="primary" onClick={writeOff} disabled={!Number(woAmount)}>{t("bill.requestWriteOff")}</Button>
              {s.writeoffs.map((w, i) => <div key={i} className="small">{w.pending ? "⏳" : "✓"} {t(`bill.wo.${w.reason}`)} · {app.money(m(w.amount))} · {w.approver}{w.pending ? ` · ${t("rules.woPending")}` : ""}</div>)}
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
