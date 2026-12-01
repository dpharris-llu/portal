"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, PatientBanner, Screen, Stat, Table, type Tone } from "@/components/ui";
import { useAllPatients } from "@/data/hooks";
import { fullName } from "@/data/people";
import { teleSessions, type TeleSession, type TeleStatus } from "@/data/community";

const SPECS = ["tele.spec.cardio", "tele.spec.derm", "tele.spec.onco", "tele.spec.neuro", "tele.spec.paeds", "tele.spec.radio"];
const STATUS_TONE: Record<TeleStatus, Tone> = { live: "bad", scheduled: "info", completed: "ok" };

/** Telemedicine: sessions with a partner specialist centre, low-bandwidth modes, referrals. */
export default function Telemedicine() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const base = useMemo(() => teleSessions(app.siteId), [app.siteId]);
  const booked = app.list<TeleSession & { siteId: string }>("teleBookings").filter((b) => b.siteId === app.siteId);
  const sessions = [...booked, ...base];
  const [sel, setSel] = useState<string>(base[0]?.id ?? "");
  const cur = sessions.find((s) => s.id === sel) ?? sessions[0];
  const p = cur ? all.find((x) => x.id === cur.patientId) : undefined;
  const [lowBw, setLowBw] = useState(false);
  const [form, setForm] = useState({ patientId: all.find((x) => !x.duplicateOf)?.id ?? "", specialty: SPECS[0], mode: "video" as TeleSession["mode"], question: "" });

  const internet = app.lanOnline && app.internetUp;
  const name = (id: string) => { const x = all.find((q) => q.id === id); return x ? fullName(x) : id; };

  function book() {
    const pt = all.find((x) => x.id === form.patientId);
    if (!pt) return;
    app.save("teleBookings", {
      siteId: app.siteId, patientId: pt.id, specialty: form.specialty, consultant: t("tele.toAssign"),
      at: new Date(Date.now() + 2 * 86400000).toISOString(), status: "scheduled" as TeleStatus, mode: form.mode,
      question: form.question || "tele.q.generic",
    }, { kind: "Teleconsultation request", summary: `${fullName(pt)} · ${t(form.specialty)}`, target: "internet" });
    setForm({ ...form, question: "" });
  }

  return (
    <Screen area="community" resource="Telemedicine" title={t("nav.telemedicine")} subtitle={t("tele.subtitle")}>
      {!internet ? <div className="notice warn">{t("tele.noInternet")}</div> : null}
      <Grid cols={4}>
        <Stat label={t("tele.live")} value={sessions.filter((s) => s.status === "live").length} tone="bad" />
        <Stat label={t("tele.scheduled")} value={sessions.filter((s) => s.status === "scheduled").length} />
        <Stat label={t("tele.completed")} value={sessions.filter((s) => s.status === "completed").length} tone="ok" />
        <Stat label={t("tele.link")} value={internet ? t("shell.online") : t("shell.offline")} tone={internet ? "ok" : "bad"} hint={t("tele.partner")} />
      </Grid>

      <Card title={t("tele.sessions")} flush>
        <Table<TeleSession>
          rows={sessions}
          rowKey={(s) => s.id}
          onRow={(s) => setSel(s.id)}
          columns={[
            { key: "d", header: t("c.date"), render: (s) => app.date(s.at, { dateStyle: "medium", timeStyle: "short", timeZone: app.site.timeZone }) },
            { key: "p", header: t("c.patient"), render: (s) => <b style={{ color: s.id === cur?.id ? "var(--brand)" : undefined }}>{name(s.patientId)}</b> },
            { key: "sp", header: t("tele.specialty"), render: (s) => t(s.specialty) },
            { key: "c", header: t("tele.consultant"), render: (s) => s.consultant },
            { key: "m", header: t("tele.mode"), render: (s) => <Badge>{t(`tele.mode.${s.mode}`)}</Badge> },
            { key: "st", header: t("c.status"), render: (s) => <Badge tone={STATUS_TONE[s.status]}>{t(`tele.status.${s.status}`)}</Badge> },
          ]}
        />
      </Card>

      {cur && p ? (
        <>
          <PatientBanner p={p} extra={<Badge tone={STATUS_TONE[cur.status]}>{t(`tele.status.${cur.status}`)}</Badge>} />
          <Grid side>
            <Card title={`${t(cur.specialty)} · ${cur.consultant}`} actions={
              <label className="check small"><input type="checkbox" checked={lowBw} onChange={(e) => setLowBw(e.target.checked)} /> {t("tele.lowBw")}</label>
            }>
              <div style={{ aspectRatio: "16 / 9", background: "#10201c", borderRadius: 8, display: "grid", placeItems: "center", color: "#cfe3dc", textAlign: "center", padding: 16 }}>
                {!internet ? t("tele.videoOffline")
                  : lowBw || cur.mode === "audio" ? <div>🎧<br />{t("tele.audioOnly")}</div>
                  : cur.mode === "storeForward" ? <div>🖼<br />{t("tele.sfBody")}</div>
                  : cur.status === "live" ? <div>📹<br />{t("tele.videoLive")}</div>
                  : <div>📹<br />{t("tele.videoWaiting")}</div>}
              </div>
              <p className="small muted" style={{ marginBlock: "8px 0" }}>{t("tele.lowBwHint")}</p>
            </Card>
            <Card title={t("tele.question")}>
              <p>{cur.question.startsWith("tele.") ? t(cur.question) : cur.question}</p>
              <p className="small muted">{t("tele.shared")}</p>
              <ul className="small" style={{ margin: 0, paddingInlineStart: 18 }}>
                <li>{t("tele.share.summary")}</li>
                <li>{t("tele.share.labs")}</li>
                <li>{t("tele.share.images")}</li>
              </ul>
            </Card>
          </Grid>
        </>
      ) : null}

      <Card title={t("tele.book")}>
        <div className="stack" style={{ gap: 10 }}>
          <Grid cols={3}>
            <Field label={t("c.patient")}>
              <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                {all.filter((x) => !x.duplicateOf).map((x) => <option key={x.id} value={x.id}>{fullName(x)} · {x.mrn}</option>)}
              </select>
            </Field>
            <Field label={t("tele.specialty")}>
              <select className="select" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })}>
                {SPECS.map((s) => <option key={s} value={s}>{t(s)}</option>)}
              </select>
            </Field>
            <Field label={t("tele.mode")}>
              <select className="select" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as TeleSession["mode"] })}>
                {(["video", "audio", "storeForward"] as const).map((m) => <option key={m} value={m}>{t(`tele.mode.${m}`)}</option>)}
              </select>
            </Field>
          </Grid>
          <Field label={t("tele.question")}><textarea className="textarea" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></Field>
          <div className="notice small">{t("tele.consentNote")}</div>
          <div><Button variant="primary" onClick={book}>{t("tele.send")}</Button></div>
        </div>
      </Card>
    </Screen>
  );
}
