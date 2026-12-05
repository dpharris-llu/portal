"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen, Stat, Table } from "@/components/ui";
import { camps, type Camp } from "@/data/community";

interface Screening {
  id: string;
  ref: string;
  siteId: string;
  campId: string;
  name: string;
  sex: "F" | "M";
  age: number;
  systolic?: number;
  diastolic?: number;
  glucose?: number;
  muac?: number;
  referral: boolean;
  at: string;
}

type Flag = { key: string; tone: "bad" | "warn" };

/** Simple screening rules; production uses the country's protocol tables. */
function flags(s: Pick<Screening, "systolic" | "diastolic" | "glucose" | "muac" | "age">): Flag[] {
  const out: Flag[] = [];
  if ((s.systolic ?? 0) >= 160 || (s.diastolic ?? 0) >= 100) out.push({ key: "out.flag.bpHigh", tone: "bad" });
  else if ((s.systolic ?? 0) >= 140 || (s.diastolic ?? 0) >= 90) out.push({ key: "out.flag.bp", tone: "warn" });
  if ((s.glucose ?? 0) >= 11.1) out.push({ key: "out.flag.glucose", tone: "bad" });
  if (s.age < 5 && s.muac) {
    if (s.muac < 115) out.push({ key: "out.flag.sam", tone: "bad" });
    else if (s.muac < 125) out.push({ key: "out.flag.mam", tone: "warn" });
  }
  return out;
}

/** Community outreach: camp schedule and offline field capture of screenings. */
export default function Outreach() {
  const app = useApp();
  const t = app.t;
  const list = useMemo(() => camps(app.siteId), [app.siteId]);
  const [campId, setCampId] = useState(list[0]?.id ?? "");
  const records = app.list<Screening>("outreach").filter((r) => r.siteId === app.siteId);
  const empty = { name: "", sex: "F" as "F" | "M", age: "", systolic: "", diastolic: "", glucose: "", muac: "", referral: false };
  const [f, setF] = useState(empty);

  const num = (v: string) => (v.trim() === "" ? undefined : Number(v));
  const draft = { age: Number(f.age) || 0, systolic: num(f.systolic), diastolic: num(f.diastolic), glucose: num(f.glucose), muac: num(f.muac) };
  const draftFlags = flags(draft);

  function stateOf(ref: string): "synced" | "queued" {
    const o = app.outbox.find((x) => x.summary.includes(ref));
    return o?.syncedAt ? "synced" : "queued";
  }

  function save() {
    if (!f.name.trim()) return;
    const ref = `OUT-${(records.length + 1).toString().padStart(4, "0")}-${app.siteId.slice(0, 2).toUpperCase()}`;
    app.save("outreach", {
      ref, siteId: app.siteId, campId, name: f.name.trim(), sex: f.sex, ...draft,
      referral: f.referral || draftFlags.some((x) => x.tone === "bad"), at: new Date().toISOString(),
    }, { kind: "Outreach screening", summary: `${ref} · ${f.name.trim()}` });
    setF(empty);
  }

  const queued = records.filter((r) => stateOf(r.ref) === "queued").length;

  return (
    <Screen area="community" resource="Community outreach" title={t("nav.outreach")} subtitle={t("out.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("out.upcoming")} value={list.length} hint={list[0] ? app.date(list[0].when) : undefined} />
        <Stat label={t("out.captured")} value={records.length} />
        <Stat label={t("out.waiting")} value={queued} tone={queued ? "warn" : "ok"} />
        <Stat label={t("out.referrals")} value={records.filter((r) => r.referral).length} tone={records.some((r) => r.referral) ? "bad" : undefined} />
      </Grid>

      <Card title={t("out.camps")} flush>
        <Table<Camp>
          rows={list}
          rowKey={(c) => c.id}
          onRow={(c) => setCampId(c.id)}
          columns={[
            { key: "d", header: t("c.date"), render: (c) => app.date(c.when, { weekday: "short", day: "numeric", month: "short", timeZone: app.site.timeZone }) },
            { key: "v", header: t("out.village"), render: (c) => <b style={{ color: c.id === campId ? "var(--brand)" : undefined }}>{c.village}</b> },
            { key: "t", header: t("out.team"), render: (c) => <span className="small">{c.team.join(", ")}</span> },
            { key: "s", header: t("out.services"), render: (c) => <span className="row">{c.services.map((s) => <Badge key={s} tone="brand">{t(s)}</Badge>)}</span> },
            { key: "e", header: t("out.expected"), num: true, render: (c) => app.num(c.expected) },
          ]}
        />
      </Card>

      <div className={`notice ${app.lanOnline ? "" : "warn"}`}>
        <b>{app.lanOnline ? t("out.onlineTitle") : t("out.offlineTitle")}</b> {t("out.offlineBody")}
      </div>

      <Grid side>
        <Card title={t("out.capture")} actions={<Badge tone={app.lanOnline ? "ok" : "warn"}>{app.lanOnline ? t("shell.online") : t("shell.offline")}</Badge>}>
          <div className="stack" style={{ gap: 10 }}>
            <Field label={t("out.camp")}>
              <select className="select" value={campId} onChange={(e) => setCampId(e.target.value)}>
                {list.map((c) => <option key={c.id} value={c.id}>{c.village}</option>)}
              </select>
            </Field>
            <Grid cols={3}>
              <Field label={t("c.name")}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
              <Field label={t("c.sex")}>
                <select className="select" value={f.sex} onChange={(e) => setF({ ...f, sex: e.target.value as "F" | "M" })}>
                  <option value="F">{t("c.female")}</option><option value="M">{t("c.male")}</option>
                </select>
              </Field>
              <Field label={t("c.age")}><input className="input" inputMode="numeric" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} /></Field>
            </Grid>
            <Grid cols={4}>
              <Field label={t("out.systolic")}><input className="input" inputMode="numeric" value={f.systolic} onChange={(e) => setF({ ...f, systolic: e.target.value })} /></Field>
              <Field label={t("out.diastolic")}><input className="input" inputMode="numeric" value={f.diastolic} onChange={(e) => setF({ ...f, diastolic: e.target.value })} /></Field>
              <Field label={t("out.glucose")}><input className="input" inputMode="decimal" value={f.glucose} onChange={(e) => setF({ ...f, glucose: e.target.value })} /></Field>
              <Field label={t("out.muac")} hint={t("out.muacHint")}><input className="input" inputMode="numeric" value={f.muac} onChange={(e) => setF({ ...f, muac: e.target.value })} /></Field>
            </Grid>
            {draftFlags.length ? <div className="row">{draftFlags.map((x) => <Badge key={x.key} tone={x.tone}>{t(x.key)}</Badge>)}</div> : null}
            <label className="check"><input type="checkbox" checked={f.referral} onChange={(e) => setF({ ...f, referral: e.target.checked })} /> {t("out.refer")}</label>
            <div><Button variant="primary" onClick={save} disabled={!f.name.trim()}>{t("c.save")}</Button></div>
          </div>
        </Card>
        <Card title={t("out.howTitle")}>
          <ol className="small" style={{ margin: 0, paddingInlineStart: 18 }}>
            <li>{t("out.how1")}</li>
            <li>{t("out.how2")}</li>
            <li>{t("out.how3")}</li>
            <li>{t("out.how4")}</li>
          </ol>
        </Card>
      </Grid>

      <Card title={t("out.records")} flush>
        <Table<Screening>
          rows={records}
          rowKey={(r) => r.id}
          empty={t("out.none")}
          columns={[
            { key: "r", header: "Ref", render: (r) => <span className="mono">{r.ref}</span> },
            { key: "n", header: t("c.name"), render: (r) => <b>{r.name}</b> },
            { key: "a", header: `${t("c.sex")} / ${t("c.age")}`, render: (r) => `${r.sex === "F" ? t("c.female") : t("c.male")}, ${t("c.years", { n: r.age })}` },
            { key: "v", header: t("out.findings"), render: (r) => (
              <span className="small">
                {r.systolic ? `${r.systolic}/${r.diastolic ?? "—"} mmHg ` : ""}{r.glucose ? `· ${r.glucose} mmol/L ` : ""}{r.muac ? `· MUAC ${r.muac} mm` : ""}{" "}
                {flags(r).map((x) => <Badge key={x.key} tone={x.tone}>{t(x.key)}</Badge>)}
              </span>
            ) },
            { key: "ref", header: t("out.referral"), render: (r) => r.referral ? <Badge tone="bad">{t("c.yes")}</Badge> : t("c.no") },
            { key: "s", header: t("c.status"), render: (r) => stateOf(r.ref) === "synced" ? <Badge tone="ok">✓ {t("c.synced")}</Badge> : <Badge tone="warn">⏳ {t("c.queued")}</Badge> },
          ]}
        />
      </Card>
    </Screen>
  );
}
