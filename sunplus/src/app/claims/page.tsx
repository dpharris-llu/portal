"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Badge, Bars, Button, Card, Grid, Screen, Stat, Table, Tabs, type Tone } from "@/components/ui";
import { fullName } from "@/data/people";
import { useAllPatients } from "@/data/hooks";
import { claimErrors, claims, nationalInsurer, type Claim, type ClaimStatus } from "@/data/accounting";
import { icdLabel } from "@/data/reference";

interface Submission { siteId: string; claimIds: string[]; channel: string; at: string }

const STATUSES: ClaimStatus[] = ["draft", "ready", "submitted", "acknowledged", "paid", "denied"];
const TONE: Record<ClaimStatus, Tone> = { draft: undefined, ready: "brand", submitted: "info", acknowledged: "info", paid: "ok", denied: "bad" };

export default function Claims() {
  const app = useApp();
  const t = app.t;
  const site = app.site;
  const all = useAllPatients();
  const channel = site.template === "manila" ? "PhilHealth eClaims" : site.template === "kisii" ? t("claim.channel.sha") : t("claim.channel.cmu");
  const submissions = app.list<Submission>("claimSubmissions").filter((s) => s.siteId === app.siteId);
  const submittedIds = useMemo(() => new Set(submissions.flatMap((s) => s.claimIds)), [submissions]);

  // Seeded claims with any submissions made on this device applied.
  const rows = useMemo(
    () => claims(app.siteId).map((c) => (submittedIds.has(c.id) ? { ...c, status: "submitted" as ClaimStatus, ageDays: 0 } : c)),
    [app.siteId, submittedIds],
  );
  const payers = Array.from(new Set(rows.map((c) => c.payer)));

  const [tab, setTab] = useState<ClaimStatus | "all">("all");
  const [payer, setPayer] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const shown = rows.filter((c) => (tab === "all" || c.status === tab) && (payer === "all" || c.payer === payer));
  const submittable = (c: Claim) => (c.status === "ready" || c.status === "draft") && claimErrors(c).length === 0;
  const outstanding = rows.filter((c) => c.status !== "paid" && c.status !== "draft");
  const buckets = [
    { label: "0–30", lo: 0, hi: 30 },
    { label: "31–60", lo: 31, hi: 60 },
    { label: "61–90", lo: 61, hi: 90 },
    { label: "90+", lo: 91, hi: 99999 },
  ].map((b) => ({ ...b, value: outstanding.filter((c) => c.ageDays >= b.lo && c.ageDays <= b.hi).reduce((s, c) => s + c.amount.amount, 0) }));
  const sum = (cs: Claim[]) => cs.reduce((s, c) => s + c.amount.amount, 0);
  const base = site.baseCurrency;
  const m = (amount: number) => ({ amount, currency: base });
  const denied = rows.filter((c) => c.status === "denied");
  const internetUp = app.internetUp && app.lanOnline;

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const submit = () => {
    const ids = [...selected].filter((id) => { const c = rows.find((x) => x.id === id); return c && submittable(c); });
    if (!ids.length) return;
    const total = sum(rows.filter((c) => ids.includes(c.id)));
    app.save("claimSubmissions", { siteId: app.siteId, claimIds: ids, channel, at: new Date().toISOString() } satisfies Submission, {
      kind: "Claim batch",
      target: "internet",
      summary: `${channel} · ${t("claim.batchSummary", { n: ids.length })} · ${app.moneyBase(m(total))}`,
    });
    setSelected(new Set());
  };

  return (
    <Screen
      area="billing"
      resource="Claims"
      title={t("nav.claims")}
      subtitle={t("claim.subtitle", { channel })}
      actions={<Button variant="primary" onClick={submit} disabled={!selected.size}>{t("claim.submitBatch", { n: selected.size })}</Button>}
    >
      {!internetUp ? <div className="notice warn">{t("claim.offline", { channel })}</div> : null}

      <Grid cols={4}>
        <Stat label={t("claim.readyToSend")} value={app.num(rows.filter(submittable).length)} hint={app.money(m(sum(rows.filter(submittable))))} />
        <Stat label={t("claim.awaiting")} value={app.num(rows.filter((c) => c.status === "submitted" || c.status === "acknowledged").length)} hint={app.money(m(sum(rows.filter((c) => c.status === "submitted" || c.status === "acknowledged"))))} />
        <Stat label={t("claim.paid")} value={app.money(m(sum(rows.filter((c) => c.status === "paid"))))} tone="ok" />
        <Stat label={t("claim.deniedStat")} value={app.num(denied.length)} tone={denied.length ? "bad" : undefined} hint={app.money(m(sum(denied)))} />
      </Grid>

      <Grid cols={2}>
        <Card title={t("claim.ageing")}>
          <Bars data={buckets.map((b) => ({ label: t("claim.days", { r: b.label }), value: Math.round(b.value), tone: b.lo > 60 ? (b.lo > 90 ? "bad" : "warn") : undefined }))} format={(n) => app.num(n, { notation: "compact" })} />
          <p className="small muted" style={{ marginBlockStart: 8 }}>{t("claim.ageingNote", { cur: base })}</p>
        </Card>
        <Card title={t("claim.denials")} flush>
          <Table<Claim>
            rows={denied}
            rowKey={(c) => c.id}
            columns={[
              { key: "n", header: t("claim.number"), render: (c) => <span className="mono">{c.number}</span> },
              { key: "r", header: t("claim.reason"), render: (c) => (c.denial ? t(c.denial) : "—") },
              { key: "a", header: t("c.amount"), num: true, render: (c) => app.money(c.amount) },
            ]}
          />
        </Card>
      </Grid>

      <Card flush>
        <div style={{ padding: "8px 12px 0" }}>
          <div className="spread">
            <Tabs<ClaimStatus | "all">
              tabs={[{ key: "all", label: `${t("c.all")} (${rows.length})` }, ...STATUSES.map((s) => ({ key: s, label: `${t(`claim.st.${s}`)} (${rows.filter((c) => c.status === s).length})` }))]}
              value={tab}
              onChange={setTab}
            />
            <select className="select" style={{ width: "auto" }} value={payer} onChange={(e) => setPayer(e.target.value)} aria-label={t("c.payer")}>
              <option value="all">{t("c.payer")}: {t("c.all")}</option>
              {payers.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <Table<Claim>
          rows={shown}
          rowKey={(c) => c.id}
          columns={[
            { key: "sel", header: "", width: 32, render: (c) => (
              <input type="checkbox" checked={selected.has(c.id)} disabled={!submittable(c)} onChange={() => toggle(c.id)} aria-label={c.number} />
            ) },
            { key: "n", header: t("claim.number"), render: (c) => <span className="mono">{c.number}</span> },
            { key: "p", header: t("c.patient"), render: (c) => { const p = all.find((x) => x.id === c.patientId); return p ? <Link href={`/billing/?patient=${p.id}`}>{fullName(p)}</Link> : c.patientId; } },
            { key: "payer", header: t("c.payer"), render: (c) => <>{c.payer}{c.payer === nationalInsurer(site) ? null : <span className="small muted"> · {t("claim.private")}</span>}</> },
            { key: "icd", header: "ICD-10", render: (c) => (c.icd ? <span title={icdLabel(c.icd, app.lang)}>{c.icd}</span> : "—") },
            { key: "dis", header: t("claim.discharged"), render: (c) => app.date(c.dischargeDate) },
            { key: "st", header: t("c.status"), render: (c) => <Badge tone={TONE[c.status]}>{t(`claim.st.${c.status}`)}</Badge> },
            { key: "chk", header: t("claim.checks"), render: (c) => {
              const e = claimErrors(c);
              if (c.status !== "draft" && c.status !== "ready") return <span className="small muted">{c.docs.filter((d) => d.attached).map((d) => d.name).join(", ")}</span>;
              return e.length ? <span className="row">{e.map((k) => <Badge key={k} tone="bad">{t(k)}</Badge>)}</span> : <Badge tone="ok">✓ {t("claim.valid")}</Badge>;
            } },
            { key: "a", header: t("c.amount"), num: true, render: (c) => app.money(c.amount) },
          ]}
        />
      </Card>

      {submissions.length ? (
        <Card title={t("claim.history")}>
          <ul className="timeline">
            {submissions.map((s, i) => (
              <li key={i}>
                <b>{s.channel}</b> · {t("claim.batchSummary", { n: s.claimIds.length })} · <span className="muted">{app.date(s.at, { dateStyle: "medium", timeStyle: "short", timeZone: site.timeZone })}</span>
              </li>
            ))}
          </ul>
          <p className="small muted">{t("claim.historyNote")}</p>
        </Card>
      ) : null}
    </Screen>
  );
}
