"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Grid, Screen, Stat, Tabs } from "@/components/ui";
import { chartHref, useAllPatients } from "@/data/hooks";
import { fullName } from "@/data/people";
import { daysAhead } from "@/data/rng";
import { theatreCases, theatreRooms, WHO_CHECKLIST, type CaseStatus, type OtCase } from "@/data/inpatient";

type Phase = keyof typeof WHO_CHECKLIST;
const PHASES: Phase[] = ["signin", "timeout", "signout"];
interface PhaseRec { siteId: string; caseId: string; phase: Phase; at: string }
interface StatusRec { siteId: string; caseId: string; status: CaseStatus; at: string }

const NEXT: Partial<Record<CaseStatus, CaseStatus>> = { scheduled: "intheatre", intheatre: "recovery", recovery: "done" };
const TONE: Record<CaseStatus, "ok" | "warn" | "bad" | "info" | undefined> = { scheduled: undefined, intheatre: "warn", recovery: "info", done: "ok", cancelled: "bad" };

function baselinePhases(s: CaseStatus): Phase[] {
  return s === "done" || s === "recovery" ? PHASES : s === "intheatre" ? ["signin", "timeout"] : [];
}

/** Operating theatre list with the WHO Surgical Safety Checklist. */
export default function TheatrePage() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const [day, setDay] = useState<"0" | "1" | "2">("0");
  const statusRecs = app.list<StatusRec>("otStatus").filter((r) => r.siteId === app.siteId);
  const phaseRecs = app.list<PhaseRec>("whoChecklist").filter((r) => r.siteId === app.siteId);
  const cases = theatreCases(app.siteId).map((c) => ({ ...c, status: statusRecs.find((r) => r.caseId === c.id)?.status ?? c.status }));
  const dayCases = cases.filter((c) => String(c.day) === day);
  const [sel, setSel] = useState<string | null>(null);
  const cur = dayCases.find((c) => c.id === sel) ?? dayCases.find((c) => c.status === "intheatre") ?? dayCases[0];
  const rooms = theatreRooms(app.siteId);
  const roomName = (r: string) => (r === "Minor room" ? t("ot.minorRoom") : r);
  const pName = (id: string) => { const p = all.find((x) => x.id === id); return p ? fullName(p) : "—"; };
  const donePhases = (c: OtCase) => new Set<Phase>([...baselinePhases(theatreCases(app.siteId).find((x) => x.id === c.id)!.status), ...phaseRecs.filter((r) => r.caseId === c.id).map((r) => r.phase)]);
  const today = cases.filter((c) => c.day === 0);
  const minutes = today.filter((c) => c.status !== "cancelled").reduce((a, c) => a + c.minutes, 0);

  return (
    <Screen area="clinical" resource="Theatre list" title={t("nav.theatre")} subtitle={t("ot.subtitle", { n: rooms.length })}>
      <Grid cols={4}>
        <Stat label={t("ot.casesToday")} value={app.num(today.length)} />
        <Stat label={t("ot.inTheatre")} value={app.num(today.filter((c) => c.status === "intheatre").length)} tone="warn" />
        <Stat label={t("ot.completed")} value={app.num(today.filter((c) => c.status === "done").length)} tone="ok" />
        <Stat label={t("ot.utilisation")} value={app.num(Math.min(1, minutes / (rooms.length * 9 * 60)), { style: "percent" })} hint={t("ot.utilHint")} />
      </Grid>

      <Tabs
        tabs={(["0", "1", "2"] as const).map((d) => ({ key: d, label: d === "0" ? t("c.today") : app.date(daysAhead(Number(d)), { weekday: "short", day: "numeric", month: "short" }) }))}
        value={day}
        onChange={(d) => { setDay(d); setSel(null); }}
      />

      <div className="grid" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(220px, 1fr))` }}>
        {rooms.map((room) => (
          <Card key={room} title={roomName(room)}>
            <div className="stack" style={{ gap: 8 }}>
              {dayCases.filter((c) => c.room === room).map((c) => (
                <button
                  key={c.id}
                  className="bed"
                  onClick={() => setSel(c.id)}
                  style={{ ...(c.id === cur?.id ? { outline: "2px solid var(--brand)", outlineOffset: 1 } : {}), textDecoration: c.status === "cancelled" ? "line-through" : undefined }}
                >
                  <div className="spread"><b className="mono">{c.start}</b><Badge tone={TONE[c.status]}>{t(`ot.st.${c.status}`)}</Badge></div>
                  <div>{c.procedure}{c.side ? ` (${t(`ot.side.${c.side}`)})` : ""}</div>
                  <div className="muted">{pName(c.patientId)} · {t(`ot.an.${c.anaesthesia}`)}</div>
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {cur ? <CaseDetail key={cur.id} c={cur} done={donePhases(cur)} patientName={pName(cur.patientId)} roomName={roomName(cur.room)} /> : null}
    </Screen>
  );
}

function CaseDetail({ c, done, patientName, roomName }: { c: OtCase; done: Set<Phase>; patientName: string; roomName: string }) {
  const app = useApp();
  const t = app.t;
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const next = NEXT[c.status];
  const canAdvance = next === "intheatre" ? done.has("signin") : next === "recovery" ? done.has("signout") : next === "done";

  return (
    <Card
      title={`${c.procedure}${c.side ? ` (${t(`ot.side.${c.side}`)})` : ""} · ${patientName}`}
      actions={
        <div className="row">
          <Link href={chartHref(c.patientId)} className="small">{t("ot.openChart")}</Link>
          {next ? (
            <Button small variant="primary" disabled={!canAdvance} title={canAdvance ? undefined : t("ot.checklistFirst")}
              onClick={() => app.save<StatusRec>("otStatus", { siteId: app.siteId, caseId: c.id, status: next, at: new Date().toISOString() }, { kind: "Theatre case", summary: `${c.procedure}: ${t(`ot.st.${next}`)}` })}>
              {t(`ot.to.${next}`)}
            </Button>
          ) : null}
        </div>
      }
    >
      <dl className="kv" style={{ marginBlockEnd: 14 }}>
        <dt>{t("ot.room")}</dt><dd>{roomName} · <span className="mono">{c.start}</span> · {t("ot.minutes", { n: c.minutes })}</dd>
        <dt>{t("ot.surgeon")}</dt><dd>{c.surgeon}</dd>
        <dt>{t("ot.anaesthesia")}</dt><dd>{t(`ot.an.${c.anaesthesia}`)}</dd>
        <dt>{t("c.status")}</dt><dd><Badge tone={TONE[c.status]}>{t(`ot.st.${c.status}`)}</Badge></dd>
      </dl>
      <h3 style={{ marginBlockEnd: 8 }}>{t("ot.who")}</h3>
      <Grid cols={3}>
        {PHASES.map((ph, i) => {
          const complete = done.has(ph);
          const unlocked = i === 0 || done.has(PHASES[i - 1]);
          const items = WHO_CHECKLIST[ph];
          const allTicked = items.every((it) => ticks[`${ph}.${it}`]);
          return (
            <div key={ph} className="card" style={{ padding: 12, opacity: unlocked ? 1 : 0.55, borderInlineStart: `4px solid ${complete ? "var(--ok)" : "var(--border)"}` }}>
              <div className="spread" style={{ marginBlockEnd: 8 }}>
                <b>{t(`ot.ph.${ph}`)}</b>
                {complete ? <Badge tone="ok">✓ {t("c.done")}</Badge> : null}
              </div>
              <p className="small muted">{t(`ot.ph.${ph}.when`)}</p>
              <div className="stack" style={{ gap: 6 }}>
                {items.map((it) => (
                  <label key={it} className="check small">
                    <input type="checkbox" disabled={complete || !unlocked} checked={complete || !!ticks[`${ph}.${it}`]} onChange={(e) => setTicks({ ...ticks, [`${ph}.${it}`]: e.target.checked })} />
                    {t(`ot.ck.${it}`)}
                  </label>
                ))}
              </div>
              {!complete ? (
                <div style={{ marginBlockStart: 10 }}>
                  <Button small variant="primary" disabled={!unlocked || !allTicked}
                    onClick={() => app.save<PhaseRec>("whoChecklist", { siteId: app.siteId, caseId: c.id, phase: ph, at: new Date().toISOString() }, { kind: "Surgical safety checklist", summary: `${t(`ot.ph.${ph}`)} · ${c.procedure} · ${patientName}` })}>
                    {t("ot.confirm", { phase: t(`ot.ph.${ph}`) })}
                  </Button>
                </div>
              ) : null}
            </div>
          );
        })}
      </Grid>
    </Card>
  );
}
