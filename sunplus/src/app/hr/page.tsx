"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";
import { staff, type Staff } from "@/data/people";
import { leaves, licensingBody, roster, type Leave, type Shift } from "@/data/operations";
import { TODAY } from "@/data/rng";

type Tab = "directory" | "credentials" | "roster" | "leave";

function daysUntil(iso: string): number {
  return Math.round((new Date(iso).getTime() - new Date(`${TODAY}T00:00:00Z`).getTime()) / 86400000);
}

const SHIFT_STYLE: Record<Shift, CSSProperties> = {
  D: { background: "var(--brand-soft)", color: "var(--brand)" },
  E: { background: "var(--warn-soft)", color: "var(--warn)" },
  N: { background: "var(--info-soft)", color: "var(--info)" },
  O: { background: "transparent", color: "var(--muted)" },
};

export default function HR() {
  const app = useApp();
  const t = app.t;
  const site = app.site;
  const [tab, setTab] = useState<Tab>("credentials");
  const people = useMemo(() => staff(site.id), [site.id]);
  const clinical = people.filter((s) => /Doctor|Nurse|Midwife/.test(s.role));
  const rota = useMemo(() => roster(site.id, clinical.map((s) => s.id)), [site.id, clinical]);
  const baseLeaves = useMemo(() => leaves(site.id, people.map((p) => p.id)), [site.id, people]);
  const decided = app.list<{ leaveId: string; siteId: string; status: "approved" | "declined" }>("leaveDecisions").filter((d) => d.siteId === site.id);
  const leaveRows = baseLeaves.map((l) => ({ ...l, status: (decided.find((d) => d.leaveId === l.id)?.status ?? l.status) as Leave["status"] | "declined" }));

  const expired = people.filter((s) => daysUntil(s.licenceExpires) < 0);
  const expiring = people.filter((s) => { const d = daysUntil(s.licenceExpires); return d >= 0 && d <= 60; });
  const blsDue = people.filter((s) => daysUntil(s.bls) <= 30);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${TODAY}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString();
  });
  const coverage = (day: number, sh: Shift) => clinical.filter((s) => rota[s.id]?.[day] === sh).length;
  const name = (id: string) => people.find((p) => p.id === id)?.name ?? id;

  const credBadge = (iso: string) => {
    const d = daysUntil(iso);
    return d < 0 ? <Badge tone="bad">{t("hr.expired")}</Badge> : d <= 60 ? <Badge tone="warn">{t("hr.expiresIn", { n: d })}</Badge> : <Badge tone="ok">{t("hr.valid")}</Badge>;
  };

  const decide = (l: { id: string; staffId: string }, status: "approved" | "declined") =>
    app.save("leaveDecisions", { siteId: site.id, leaveId: l.id, status }, { kind: "Leave request", summary: `${l.id} ${name(l.staffId)}: ${t(`hr.leave.${status}`)}` });

  return (
    <Screen area="hr" resource="Staff records" title={t("nav.hr")} subtitle={t("hr.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("hr.staff")} value={app.num(people.length)} />
        <Stat label={t("hr.licExpired")} value={app.num(expired.length)} tone={expired.length ? "bad" : "ok"} />
        <Stat label={t("hr.licExpiring")} value={app.num(expiring.length)} tone={expiring.length ? "warn" : "ok"} />
        <Stat label={t("hr.blsDue")} value={app.num(blsDue.length)} tone={blsDue.length ? "warn" : "ok"} />
      </Grid>

      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { key: "credentials", label: t("hr.tab.credentials") },
        { key: "roster", label: t("hr.tab.roster") },
        { key: "leave", label: t("hr.tab.leave") },
        { key: "directory", label: t("hr.tab.directory") },
      ]} />

      {tab === "directory" ? (
        <Card flush title={t("hr.tab.directory")}>
          <Table<Staff>
            rows={people}
            rowKey={(r) => r.id}
            columns={[
              { key: "name", header: t("c.name"), render: (r) => <b>{r.name}</b> },
              { key: "role", header: t("hr.position"), render: (r) => r.role },
              { key: "dept", header: t("c.department"), render: (r) => r.dept },
            ]}
          />
        </Card>
      ) : null}

      {tab === "credentials" ? (
        <Card flush title={t("hr.tab.credentials")}>
          <Table<Staff>
            rows={people.slice().sort((a, b) => a.licenceExpires.localeCompare(b.licenceExpires))}
            rowKey={(r) => r.id}
            columns={[
              { key: "name", header: t("c.name"), render: (r) => <><b>{r.name}</b><div className="small muted">{r.role} · {r.dept}</div></> },
              { key: "body", header: t("hr.body"), render: (r) => licensingBody(site.countryCode, r.role) },
              { key: "lic", header: t("hr.licence"), render: (r) => <span className="mono">{r.licence}</span> },
              { key: "exp", header: t("hr.expires"), render: (r) => app.date(r.licenceExpires) },
              { key: "st", header: t("c.status"), render: (r) => credBadge(r.licenceExpires) },
              { key: "bls", header: "BLS", render: (r) => <>{app.date(r.bls)} {credBadge(r.bls)}</> },
            ]}
          />
          <p className="small muted" style={{ padding: "10px 16px", margin: 0 }}>{t("hr.payrollNote")}</p>
        </Card>
      ) : null}

      {tab === "roster" ? (
        <Card flush title={t("hr.tab.roster")} actions={<span className="small muted">D = {t("hr.shift.D")} · E = {t("hr.shift.E")} · N = {t("hr.shift.N")}</span>}>
          <div className="table-wrap">
            <table className="t">
              <thead>
                <tr>
                  <th>{t("c.name")}</th>
                  {days.map((d) => <th key={d} style={{ textAlign: "center" }}>{app.date(d, { weekday: "short", day: "numeric" })}</th>)}
                </tr>
              </thead>
              <tbody>
                {clinical.map((s) => (
                  <tr key={s.id}>
                    <td><b>{s.name}</b><div className="small muted">{s.dept}</div></td>
                    {(rota[s.id] ?? []).map((sh, i) => (
                      <td key={i} style={{ textAlign: "center" }}>
                        <span style={{ ...SHIFT_STYLE[sh], display: "inline-block", minWidth: 28, borderRadius: 6, padding: "2px 6px", fontWeight: 600 }}>{sh === "O" ? "–" : sh}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                {(["D", "E", "N"] as Shift[]).map((sh) => (
                  <tr key={sh}>
                    <td>{t("hr.coverage")}: {t(`hr.shift.${sh}`)}</td>
                    {days.map((_, i) => {
                      const n = coverage(i, sh);
                      return <td key={i} style={{ textAlign: "center", color: n < 2 ? "var(--bad)" : undefined }}>{n}</td>;
                    })}
                  </tr>
                ))}
              </tfoot>
            </table>
          </div>
          <p className="small muted" style={{ padding: "10px 16px", margin: 0 }}>{t("hr.coverageNote")}</p>
        </Card>
      ) : null}

      {tab === "leave" ? (
        <Card flush title={t("hr.tab.leave")}>
          <Table
            rows={leaveRows}
            rowKey={(r) => r.id}
            columns={[
              { key: "who", header: t("c.name"), render: (r) => name(r.staffId) },
              { key: "type", header: t("c.type"), render: (r) => t(`hr.leaveType.${r.type}`) },
              { key: "from", header: t("hr.from"), render: (r) => app.date(r.from) },
              { key: "days", header: t("hr.days"), num: true, render: (r) => r.days },
              { key: "st", header: t("c.status"), render: (r) => <Badge tone={r.status === "approved" ? "ok" : r.status === "declined" ? "bad" : "warn"}>{t(`hr.leave.${r.status}`)}</Badge> },
              { key: "act", header: t("c.actions"), render: (r) => r.status === "pending" ? (
                <div className="row">
                  <Button small variant="primary" onClick={() => decide(r, "approved")}>{t("c.approve")}</Button>
                  <Button small onClick={() => decide(r, "declined")}>{t("hr.decline")}</Button>
                </div>
              ) : null },
            ]}
          />
        </Card>
      ) : null}
    </Screen>
  );
}
