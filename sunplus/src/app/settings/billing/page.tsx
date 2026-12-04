"use client";

// Billing rules: the hospital's own layer on top of its country pack.
// Country rules (national insurer tariffs, statutory discounts) are shown but
// locked. The hospital edits its contracts; a live preview shows the effect on
// a real account before saving; every save is a new, restorable version.

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { convert } from "@/lib/money";
import { Badge, Button, Card, Field, Grid, Screen, StickyBar, Table } from "@/components/ui";
import { Icon } from "@/components/icons";
import { accounts, type Account } from "@/data/accounting";
import { useAllPatients } from "@/data/hooks";
import { fullName } from "@/data/people";
import { icdLabel } from "@/data/reference";
import { computeBill } from "@/lib/billing/engine";
import { useBillingConfig } from "@/lib/billing/config";
import type { ContractRule, HospitalBillingConfig } from "@/lib/billing/types";

type Draft = Pick<HospitalBillingConfig, "contracts" | "charityApprovalLimit">;

const sameDraft = (a: Draft, b: Draft) => JSON.stringify(a) === JSON.stringify(b);

function problems(d: Draft, t: (k: string, v?: Record<string, string | number>) => string): string[] {
  const out: string[] = [];
  const names = d.contracts.map((c) => c.payer.trim().toLowerCase());
  d.contracts.forEach((c) => {
    if (!c.payer.trim()) out.push(t("rules.err.name"));
    if (!(c.pct >= 0 && c.pct <= 1)) out.push(t("rules.err.pct", { payer: c.payer || "?" }));
    if (!(c.limit >= 0)) out.push(t("rules.err.limit", { payer: c.payer || "?" }));
  });
  if (new Set(names).size !== names.length) out.push(t("rules.err.dupe"));
  if (!(d.charityApprovalLimit >= 0)) out.push(t("rules.err.charity"));
  return Array.from(new Set(out));
}

export default function BillingRules() {
  const app = useApp();
  const t = app.t;
  const site = app.site;
  const base = site.baseCurrency;
  const all = useAllPatients();
  const { pack, current, history, save } = useBillingConfig();

  const saved: Draft = useMemo(() => ({ contracts: current.contracts, charityApprovalLimit: current.charityApprovalLimit }), [current]);
  const [draft, setDraft] = useState<Draft>(saved);
  const [note, setNote] = useState("");
  // Start again from the saved settings whenever they change (save, restore, site switch).
  useEffect(() => { setDraft(saved); setNote(""); }, [saved]);
  const dirty = !sameDraft(draft, saved);
  const errs = problems(draft, t);

  // Preview on a real account; accounts with a contract payer first.
  const accs = useMemo(() => {
    const list = accounts(app.siteId);
    return [...list.filter((a) => a.secondary), ...list.filter((a) => !a.secondary)];
  }, [app.siteId]);
  const [accId, setAccId] = useState<string>("");
  const acc: Account | undefined = accs.find((a) => a.id === accId) ?? accs[0];
  const patient = all.find((p) => p.id === acc?.patientId);
  const [card, setCard] = useState(false);

  const input = useMemo(() => {
    if (!acc) return null;
    return {
      lines: acc.lines.map((l) => ({ amount: convert({ amount: l.unit.amount * l.qty, currency: l.unit.currency }, base).amount, category: l.category, vatExempt: l.vatExempt })),
      vatRate: site.vat.rate, diagnosis: acc.diagnosis, primaryPayer: acc.payer, secondaryPayer: acc.secondary,
      patientAge: patient?.age ?? 0, disabilityCard: card,
    };
  }, [acc, base, site.vat.rate, patient, card]);
  const before = input ? computeBill(input, pack, saved) : null;
  const after = input ? computeBill(input, pack, draft) : null;

  const m = (amount: number) => app.money({ amount, currency: base });
  const pct = (n: number) => app.num(n, { style: "percent", maximumFractionDigits: 1 });

  const setContract = (i: number, patch: Partial<ContractRule>) =>
    setDraft((d) => ({ ...d, contracts: d.contracts.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  const toggleExcluded = (i: number, cat: string) =>
    setDraft((d) => ({
      ...d,
      contracts: d.contracts.map((c, j) => (j === i ? { ...c, excluded: c.excluded.includes(cat) ? c.excluded.filter((x) => x !== cat) : [...c.excluded, cat] } : c)),
    }));
  const addContract = () =>
    setDraft((d) => ({ ...d, contracts: [...d.contracts, { kind: "contract", id: `c-${Date.now().toString(36)}`, payer: "", pct: 0.8, limit: convert({ amount: 1000, currency: "USD" }, base).amount, excluded: [] }] }));
  const removeContract = (i: number) => setDraft((d) => ({ ...d, contracts: d.contracts.filter((_, j) => j !== i) }));

  // A short, human summary of what changed, for the version history and audit trail.
  const changeSummary = useMemo(() => {
    const parts: string[] = [];
    for (const c of draft.contracts) {
      const old = saved.contracts.find((x) => x.id === c.id);
      if (!old) { parts.push(`+ ${c.payer || "?"}`); continue; }
      if (old.pct !== c.pct) parts.push(`${c.payer} ${pct(old.pct)} → ${pct(c.pct)}`);
      if (old.limit !== c.limit) parts.push(`${c.payer} limit ${m(old.limit)} → ${m(c.limit)}`);
      if (old.excluded.join() !== c.excluded.join()) parts.push(`${c.payer} exclusions`);
      if (old.payer !== c.payer) parts.push(`${old.payer} → ${c.payer}`);
    }
    for (const c of saved.contracts) if (!draft.contracts.some((x) => x.id === c.id)) parts.push(`− ${c.payer}`);
    if (draft.charityApprovalLimit !== saved.charityApprovalLimit) parts.push(`charity limit ${m(saved.charityApprovalLimit)} → ${m(draft.charityApprovalLimit)}`);
    return parts.join("; ");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, saved, app.locale]);

  const doSave = () => {
    if (!dirty || errs.length || !note.trim()) return;
    save({ ...draft, note: note.trim() }, changeSummary);
  };
  const restore = (v: HospitalBillingConfig) =>
    save({ contracts: v.contracts, charityApprovalLimit: v.charityApprovalLimit, note: t("rules.restoredNote", { v: v.version }) }, t("rules.restoredNote", { v: v.version }));

  const diff = before && after ? after.patientShare - before.patientShare : 0;
  const blockReason = !dirty ? "" : errs.length ? errs[0] : !note.trim() ? t("rules.needReason") : "";

  return (
    <Screen area="finance" resource="Billing rules" title={t("nav.billingRules")} subtitle={t("rules.subtitle")}>
      {/* The four layers, with what this site runs. */}
      <div className="card" style={{ padding: 14 }}>
        <div className="row" style={{ gap: 10, alignItems: "stretch" }}>
          {[
            { n: 1, title: t("rules.layer.core"), sub: t("rules.layer.coreSub"), locked: true },
            { n: 2, title: t("rules.layer.country", { c: pack.country }), sub: `${t("rules.version")} ${pack.version} · ${pack.maintainer}`, locked: true },
            { n: 3, title: t("rules.layer.hospital"), sub: `${site.shortName} · ${t("rules.version")} ${current.version}`, locked: false },
            { n: 4, title: t("rules.layer.ext"), sub: t("rules.layer.extSub"), locked: true },
          ].map((l) => (
            <div key={l.n} style={{ flex: "1 1 180px", border: `1px solid ${l.locked ? "var(--border)" : "var(--brand)"}`, background: l.locked ? "var(--surface-2)" : "var(--brand-soft)", borderRadius: 10, padding: "10px 12px" }}>
              <div className="small muted">{t("rules.layer")} {l.n} {l.locked ? "🔒" : ""}</div>
              <b>{l.title}</b>
              <div className="small muted">{l.sub}</div>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ margin: "10px 0 0" }}>{t("rules.layersNote")}</p>
      </div>

      <Grid side>
        <div className="stack">
          <Card title={t("rules.pipeline")}>
            <p className="small muted" style={{ marginBlockStart: 0 }}>{t("rules.pipelineNote")}</p>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
              <li className="small" style={{ padding: "8px 12px", borderRadius: 8, background: "var(--surface-2)" }}>
                <b>{t("rules.vatStep", { tax: site.vat.name, rate: pct(site.vat.rate) })}</b> <span className="muted">🔒 {t("rules.countryLocked")}</span>
              </li>
              {pack.steps.map((step, i) =>
                step.kind === "contracts" ? (
                  <li key="contracts" style={{ border: "1px solid var(--brand)", borderRadius: 10, padding: 12 }}>
                    <div className="spread" style={{ marginBlockEnd: 8 }}>
                      <b>{i + 1}. {t("rules.contracts")}</b>
                      <Badge tone="brand">{t("rules.hospitalEditable")}</Badge>
                    </div>
                    <div className="stack" style={{ gap: 10 }}>
                      {draft.contracts.map((c, j) => (
                        <div key={c.id} style={{ border: "1px solid var(--border)", borderRadius: 8, padding: 10, background: "var(--surface)" }}>
                          <div className="grid" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr) minmax(0,1.3fr) auto", gap: 10, alignItems: "end" }}>
                            <Field label={t("c.payer")}>
                              <input className="input" value={c.payer} onChange={(e) => setContract(j, { payer: e.target.value })} aria-label={t("c.payer")} />
                            </Field>
                            <Field label={t("rules.pct")}>
                              <input className="input" type="number" min={0} max={100} step={5} inputMode="decimal"
                                value={Math.round(c.pct * 1000) / 10}
                                onChange={(e) => setContract(j, { pct: Number(e.target.value) / 100 })} />
                            </Field>
                            <Field label={t("rules.limit", { cur: base })}>
                              <input className="input" type="number" min={0} step={100} inputMode="decimal" value={c.limit} onChange={(e) => setContract(j, { limit: Number(e.target.value) })} />
                            </Field>
                            <Button small variant="danger" onClick={() => removeContract(j)} title={t("rules.remove")}>✕</Button>
                          </div>
                          <div className="row small" style={{ marginBlockStart: 8, gap: 6 }}>
                            <span className="muted">{t("rules.excludes")}</span>
                            {pack.categories.map((cat) => {
                              const on = c.excluded.includes(cat);
                              return (
                                <button key={cat} className={`badge ${on ? "bad" : ""}`} style={{ border: "1px solid var(--border)", cursor: "pointer", minHeight: 28 }} aria-pressed={on} onClick={() => toggleExcluded(j, cat)}>
                                  {on ? "✕ " : ""}{t(`rules.cat.${cat}`)}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                      <div><Button small onClick={addContract}>+ {t("rules.addContract")}</Button></div>
                    </div>
                  </li>
                ) : (
                  <li key={step.id} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 12, background: "var(--surface-2)" }}>
                    <div className="spread">
                      <b>{i + 1}. {step.label}</b>
                      <span className="badge">🔒 {t("rules.countryLocked")}</span>
                    </div>
                    <div className="small" style={{ marginBlockStart: 4 }}>
                      {step.kind === "statutoryDiscount"
                        ? t("rules.statutoryDetail", { pct: pct(step.pct), age: step.minAge ?? "—" }) + (step.vatExempt ? ` ${t("rules.vatExempt")}` : "")
                        : t("rules.tariffDetail", { payer: step.payer, n: Object.keys(step.tariffs).length, def: m(step.defaultAmount) })}
                    </div>
                    <div className="small muted">{step.legalBasis}</div>
                    {step.kind === "nationalTariff" ? (
                      <details style={{ marginBlockStart: 6 }}>
                        <summary className="small" style={{ cursor: "pointer" }}>{t("rules.showTariffs")}</summary>
                        <div className="table-wrap" style={{ maxHeight: 220, overflowY: "auto", marginBlockStart: 6 }}>
                          <table className="t">
                            <tbody>
                              {Object.entries(step.tariffs).map(([code, amt]) => (
                                <tr key={code}><td className="mono">{code}</td><td>{icdLabel(code, app.lang)}</td><td className="num">{m(amt)}</td></tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </details>
                    ) : null}
                  </li>
                ),
              )}
              <li className="small" style={{ padding: "8px 12px", borderRadius: 8, background: "var(--surface-2)" }}>
                <b>{pack.steps.length + 1}. {t("bill.patientShare")}</b> <span className="muted">— {t("rules.remainder")}</span>
              </li>
            </ol>
          </Card>

          <Card title={t("rules.charityTitle")}>
            <Field label={t("rules.charityLimit", { cur: base })} hint={t("rules.charityHint")}>
              <input className="input" type="number" min={0} step={100} style={{ maxWidth: 220 }} value={draft.charityApprovalLimit}
                onChange={(e) => setDraft((d) => ({ ...d, charityApprovalLimit: Number(e.target.value) }))} />
            </Field>
          </Card>
        </div>

        <div className="stack">
          <Card title={t("rules.preview")}>
            <Field label={t("rules.previewAccount")}>
              <select className="select" value={acc?.id ?? ""} onChange={(e) => setAccId(e.target.value)}>
                {accs.map((a) => {
                  const p = all.find((x) => x.id === a.patientId);
                  return <option key={a.id} value={a.id}>{p ? fullName(p) : a.patientId} · {a.diagnosis} · {a.payer}{a.secondary ? ` + ${a.secondary}` : ""}</option>;
                })}
              </select>
            </Field>
            {pack.steps.some((s) => s.kind === "statutoryDiscount" && s.disabilityCard) ? (
              <label className="check small" style={{ marginBlock: "8px 0" }}>
                <input type="checkbox" checked={card} onChange={(e) => setCard(e.target.checked)} />
                <span>{t("rules.previewCard")}</span>
              </label>
            ) : null}
            {before && after ? (
              <div className="table-wrap" style={{ marginBlockStart: 10 }}>
                <table className="t">
                  <thead><tr><th>{t("rules.step")}</th><th className="num">{t("rules.saved")}</th><th className="num">{t("rules.draft")}</th></tr></thead>
                  <tbody>
                    <tr><td>{t("bill.gross")} + {site.vat.name}</td><td className="num">{m(before.gross + before.vat)}</td><td className="num">{m(after.gross + after.vat)}</td></tr>
                    {after.steps.map((st) => {
                      const b = before.steps.find((x) => x.id === st.id);
                      const changed = !b || Math.abs(b.amount - st.amount) > 0.005;
                      return (
                        <tr key={st.id}>
                          <td>{st.label} {st.owner === "country" ? "🔒" : ""}</td>
                          <td className="num">{b?.applied ? `− ${m(b.amount)}` : "—"}</td>
                          <td className="num" style={changed ? { fontWeight: 700, color: "var(--brand)" } : undefined}>{st.applied ? `− ${m(st.amount)}` : "—"}</td>
                        </tr>
                      );
                    })}
                    {before.steps.filter((b) => !after.steps.some((x) => x.id === b.id)).map((b) => (
                      <tr key={b.id}><td>{b.label}</td><td className="num">− {m(b.amount)}</td><td className="num" style={{ fontWeight: 700, color: "var(--bad)" }}>{t("rules.removed")}</td></tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr><td>{t("bill.patientShare")}</td><td className="num">{m(before.patientShare)}</td><td className="num">{m(after.patientShare)}</td></tr>
                  </tfoot>
                </table>
              </div>
            ) : null}
            {Math.abs(diff) > 0.005 ? (
              <div className={`notice ${diff > 0 ? "warn" : "ok"}`} style={{ marginBlockStart: 10 }}>
                {diff > 0 ? t("rules.patientPaysMore", { amt: m(diff) }) : t("rules.patientPaysLess", { amt: m(-diff) })}
              </div>
            ) : dirty ? <p className="small muted" style={{ marginBlock: "10px 0" }}>{t("rules.noEffect")}</p> : null}
            {acc ? <p className="small" style={{ marginBlock: "8px 0 0" }}><Link href={`/billing/?patient=${acc.patientId}`}>{t("rules.openAccount")}</Link></p> : null}
          </Card>

          <Card title={t("rules.history")} flush>
            <Table<HospitalBillingConfig>
              rows={history}
              rowKey={(v) => `v${v.version}`}
              columns={[
                { key: "v", header: t("rules.version"), render: (v) => <b>v{v.version}{v.version === current.version ? <> <Badge tone="ok">{t("rules.inUse")}</Badge></> : null}</b> },
                { key: "who", header: t("rules.changed"), render: (v) => v.changedAt ? <span className="small">{app.date(v.changedAt, { dateStyle: "short", timeStyle: "short", timeZone: site.timeZone })}<br />{v.changedBy}</span> : <span className="small muted">{t("rules.packDefault")}</span> },
                { key: "note", header: t("rules.reason"), render: (v) => <span className="small">{v.note}</span> },
                { key: "act", header: "", render: (v) => v.version === current.version ? null : <Button small onClick={() => restore(v)}><Icon name="undo" size={14} /> {t("rules.restore")}</Button> },
              ]}
            />
          </Card>
        </div>
      </Grid>

      {dirty ? (
        <StickyBar>
          <span className="small"><b>{t("rules.unsaved")}</b>{changeSummary ? `: ${changeSummary}` : ""}</span>
          <input className="input grow" style={{ minWidth: 200 }} placeholder={t("rules.reasonPlaceholder")} value={note} onChange={(e) => setNote(e.target.value)} aria-label={t("rules.reason")} />
          {blockReason ? <span className="small" style={{ color: "var(--bad)" }}>{blockReason}</span> : null}
          <Button onClick={() => setDraft(saved)}>{t("rules.discard")}</Button>
          <Button variant="primary" onClick={doSave} disabled={!!blockReason}>{t("rules.saveVersion", { v: current.version + 1 })}</Button>
        </StickyBar>
      ) : (
        <Fragment />
      )}
    </Screen>
  );
}
