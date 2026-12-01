"use client";

import { useState } from "react";
import { useApp, type OutboxItem } from "@/lib/store";
import { Badge, Button, Card, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";

/** Offline-first explained and inspectable: the two links, the outbox, and how conflicts merge. */
export default function SyncPage() {
  const app = useApp();
  const t = app.t;
  const [tab, setTab] = useState<"outbox" | "conflicts" | "rules">("outbox");
  const pending = app.outbox.filter((o) => !o.syncedAt);
  const netUp = app.lanOnline && app.internetUp;

  const node = (label: string, sub: string, up: boolean) => (
    <div style={{ border: `2px solid ${up ? "var(--brand)" : "var(--bad)"}`, borderRadius: 10, padding: "10px 14px", background: "var(--surface)", minWidth: 150, textAlign: "center" }}>
      <b>{label}</b>
      <div className="small muted">{sub}</div>
    </div>
  );
  const link = (up: boolean, label: string, onClick: () => void) => (
    <button onClick={onClick} className={`pill ${up ? "" : "down"}`} style={{ flexDirection: "column", borderRadius: 10 }} title={t("sync.toggle")}>
      <span><span className="dot" style={{ display: "inline-block", marginInlineEnd: 6 }} />{label}</span>
      <span className="small">{up ? t("shell.online") : t("shell.offline")} ⇄</span>
    </button>
  );

  return (
    <Screen
      area="home"
      resource="Sync"
      title={t("nav.sync")}
      subtitle={t("sync.subtitle")}
      actions={<Button variant="primary" onClick={app.syncNow} disabled={app.syncing || !pending.length}>{app.syncing ? t("shell.syncing") : t("shell.syncNow")}</Button>}
    >
      <Card title={t("sync.topology")}>
        <div className="row" style={{ justifyContent: "center", gap: 14, padding: "8px 0" }}>
          {node(t("sync.device"), t("sync.deviceSub"), true)}
          {link(app.lanOnline, t("sync.lan"), () => app.set({ lanUp: !app.lanUp }))}
          {node(t("shell.lan"), t("sync.serverSub"), app.lanOnline)}
          {link(netUp, t("shell.internet"), () => app.set({ internetUp: !app.internetUp }))}
          {node(t("sync.outside"), t("sync.outsideSub"), netUp)}
        </div>
        <p className="small muted" style={{ textAlign: "center", marginBlock: "6px 0" }}>{t("sync.topologyNote")}</p>
        {!app.browserOnline ? <div className="notice warn">{t("sync.browserOffline")}</div> : null}
      </Card>

      <Grid cols={4}>
        <Stat label={t("sync.pendingLan")} value={pending.filter((o) => o.target === "server").length} tone={pending.some((o) => o.target === "server") ? "warn" : "ok"} />
        <Stat label={t("sync.pendingNet")} value={pending.filter((o) => o.target === "internet").length} tone={pending.some((o) => o.target === "internet") ? "warn" : "ok"} />
        <Stat label={t("sync.synced")} value={app.outbox.length - pending.length} />
        <Stat label={t("sync.lastBackup")} value={app.date("2026-12-01T18:00:00Z", { timeStyle: "short", timeZone: app.site.timeZone })} hint={t("sync.backupHint")} />
      </Grid>

      <div>
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { key: "outbox", label: `${t("sync.outbox")} (${app.outbox.length})` },
            { key: "conflicts", label: t("sync.conflicts") },
            { key: "rules", label: t("sync.rules") },
          ]}
        />
        {tab === "outbox" ? (
          <Card flush actions={<Button small onClick={() => app.set({ outbox: pending })}>{t("sync.clearSynced")}</Button>} title={t("sync.outboxTitle")}>
            <Table<OutboxItem>
              rows={app.outbox}
              rowKey={(o) => o.id}
              empty={t("sync.empty")}
              columns={[
                { key: "at", header: t("c.time"), render: (o) => app.date(o.at, { dateStyle: "short", timeStyle: "short", timeZone: app.site.timeZone }) },
                { key: "kind", header: t("c.type"), render: (o) => o.kind },
                { key: "sum", header: t("c.description"), render: (o) => o.summary },
                { key: "user", header: t("sync.user"), render: (o) => o.user },
                { key: "target", header: t("sync.target"), render: (o) => (o.target === "server" ? t("sync.toServer") : t("sync.toInternet")) },
                { key: "state", header: t("c.status"), render: (o) => (o.syncedAt ? <Badge tone="ok">{t("c.synced")}</Badge> : <Badge tone="warn">{t("c.queued")}</Badge>) },
              ]}
            />
          </Card>
        ) : null}
        {tab === "conflicts" ? (
          <Card title={t("sync.conflictExample")}>
            <p>{t("sync.conflictStory")}</p>
            <Grid cols={2}>
              <div className="card card-body"><b>{t("sync.versionA")}</b><p className="small muted">10:42 · Nurse A · {t("sync.offlineTablet")}</p><p>BP 150/95, HR 88. “Headache since morning.”</p></div>
              <div className="card card-body"><b>{t("sync.versionB")}</b><p className="small muted">10:47 · Nurse B · {t("sync.wardPc")}</p><p>BP 148/92, HR 86. “Given paracetamol 1 g.”</p></div>
            </Grid>
            <div className="notice ok" style={{ marginBlockStart: 12 }}>{t("sync.conflictResult")}</div>
          </Card>
        ) : null}
        {tab === "rules" ? (
          <Card flush title={t("sync.rulesTitle")}>
            <Table<[string, string]>
              rows={[
                [t("sync.r.notes"), t("sync.r.notesRule")],
                [t("sync.r.demo"), t("sync.r.demoRule")],
                [t("sync.r.stock"), t("sync.r.stockRule")],
                [t("sync.r.money"), t("sync.r.moneyRule")],
                [t("sync.r.orders"), t("sync.r.ordersRule")],
                [t("sync.r.ids"), t("sync.r.idsRule")],
              ]}
              columns={[
                { key: "d", header: t("sync.dataType"), render: (r) => <b>{r[0]}</b> },
                { key: "r", header: t("sync.mergeRule"), render: (r) => r[1] },
              ]}
            />
          </Card>
        ) : null}
      </div>
    </Screen>
  );
}
