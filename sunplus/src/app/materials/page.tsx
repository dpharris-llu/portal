"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Field, Grid, Screen, Stat, Table, Tabs } from "@/components/ui";
import { items, purchaseOrders, stores, suppliers, type Item, type PoStatus, type PurchaseOrder, type StoreId, type Supplier } from "@/data/operations";
import { localPrice } from "@/data/reference";

type Tab = "stock" | "po" | "suppliers" | "transfer";

const PO_TONE: Record<PoStatus, "warn" | "info" | "brand" | "ok" | undefined> = {
  draft: undefined, pending: "warn", approved: "info", ordered: "brand", received: "ok",
};

export default function Materials() {
  const app = useApp();
  const t = app.t;
  const [tab, setTab] = useState<Tab>("stock");
  const [store, setStore] = useState<StoreId | "all">("all");
  const site = app.site;
  const storeIds = stores(site);
  const stock = useMemo(() => items(site), [site]);
  const sups = useMemo(() => suppliers(site), [site]);
  const basePos = useMemo(() => purchaseOrders(site), [site]);
  const [overrides, setOverrides] = useState<Record<string, PoStatus>>({});
  const pos = basePos.map((p) => ({ ...p, status: overrides[p.id] ?? p.status }));
  const transfers = app.list<{ id: string; siteId: string; item: string; from: StoreId; to: StoreId; qty: number; at: string }>("stockTransfers").filter((x) => x.siteId === site.id);

  const qty = (it: Item) => (store === "all" ? storeIds.reduce((s, k) => s + it.stock[k], 0) : it.stock[store]);
  const low = stock.filter((it) => it.stock.main < it.reorder);
  const stockValue = stock.reduce((s, it) => s + localPrice(it.unitUsd, site.baseCurrency) * storeIds.reduce((a, k) => a + it.stock[k], 0), 0);
  const supName = (id: string) => sups.find((s) => s.id === id)?.name ?? id;

  const advance = (p: PurchaseOrder) => {
    const next: Partial<Record<PoStatus, PoStatus>> = { draft: "pending", pending: "approved", approved: "ordered", ordered: "received" };
    const to = next[p.status];
    if (!to) return;
    setOverrides((o) => ({ ...o, [p.id]: to }));
    app.save("poEvents", { siteId: site.id, po: p.id, status: to }, { kind: "Purchase order", summary: `${p.id} → ${t(`mm.po.${to}`)}` });
  };

  // Transfer form
  const [tf, setTf] = useState<{ item: string; from: StoreId; to: StoreId; qty: number }>({ item: stock[0]?.code ?? "", from: "main", to: "ward", qty: 10 });
  const submitTransfer = () => {
    const it = stock.find((s) => s.code === tf.item);
    if (!it || tf.from === tf.to || tf.qty <= 0) return;
    app.save("stockTransfers", { siteId: site.id, ...tf, at: new Date().toISOString() }, {
      kind: "Stock transfer",
      summary: `${tf.qty} × ${it.name}: ${t(`mm.store.${tf.from}`)} → ${t(`mm.store.${tf.to}`)}`,
    });
  };

  return (
    <Screen area="materials" resource="Inventory" title={t("nav.materials")} subtitle={t("mm.subtitle")}>
      <Grid cols={4}>
        <Stat label={t("mm.items")} value={app.num(stock.length)} />
        <Stat label={t("mm.belowReorder")} value={app.num(low.length)} tone={low.length ? "warn" : "ok"} />
        <Stat label={t("mm.awaitingApproval")} value={app.num(pos.filter((p) => p.status === "pending").length)} tone="warn" />
        <Stat label={t("mm.stockValue")} value={app.moneyBase({ amount: stockValue, currency: site.baseCurrency })} hint={site.baseCurrency} />
      </Grid>

      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "stock", label: t("mm.tab.stock") },
          { key: "po", label: t("mm.tab.po") },
          { key: "suppliers", label: t("mm.tab.suppliers") },
          { key: "transfer", label: t("mm.tab.transfer") },
        ]}
      />

      {tab === "stock" ? (
        <Card
          flush
          title={t("mm.tab.stock")}
          actions={
            <select className="select" value={store} onChange={(e) => setStore(e.target.value as StoreId | "all")} style={{ width: "auto" }}>
              <option value="all">{t("c.all")}</option>
              {storeIds.map((s) => <option key={s} value={s}>{t(`mm.store.${s}`)}</option>)}
            </select>
          }
        >
          <Table<Item>
            rows={stock}
            rowKey={(r) => r.code}
            columns={[
              { key: "code", header: t("c.code"), render: (r) => <span className="mono">{r.code}</span> },
              { key: "name", header: t("c.description"), render: (r) => <>{r.name} <span className="muted small">({r.unit})</span></> },
              ...storeIds.map((s) => ({ key: s, header: t(`mm.store.${s}`), num: true, render: (r: Item) => app.num(r.stock[s]) })),
              { key: "reorder", header: t("mm.reorderLevel"), num: true, render: (r) => app.num(r.reorder) },
              { key: "status", header: t("c.status"), render: (r) => r.stock.main === 0 ? <Badge tone="bad">{t("mm.out")}</Badge> : r.stock.main < r.reorder ? <Badge tone="warn">{t("mm.reorderNow")}</Badge> : <Badge tone="ok">OK</Badge> },
              { key: "total", header: t("c.total"), num: true, render: (r) => <b>{app.num(qty(r))}</b> },
            ]}
          />
        </Card>
      ) : null}

      {tab === "po" ? (
        <Card flush title={t("mm.tab.po")} actions={<span className="small muted">{t("mm.poFlow")}</span>}>
          <Table<PurchaseOrder>
            rows={pos}
            rowKey={(r) => r.id}
            columns={[
              { key: "id", header: t("mm.poNo"), render: (r) => <span className="mono">{r.id}</span> },
              { key: "date", header: t("c.date"), render: (r) => app.date(r.date) },
              { key: "sup", header: t("mm.supplier"), render: (r) => supName(r.supplierId) },
              { key: "req", header: t("mm.requestedBy"), render: (r) => r.requestedBy },
              { key: "lines", header: t("mm.lines"), num: true, render: (r) => r.lines },
              { key: "total", header: t("c.amount"), num: true, render: (r) => app.money(r.total) },
              { key: "base", header: site.baseCurrency, num: true, render: (r) => <span className="muted">{app.moneyBase(r.total)}</span> },
              { key: "status", header: t("c.status"), render: (r) => <Badge tone={PO_TONE[r.status]}>{t(`mm.po.${r.status}`)}</Badge> },
              { key: "act", header: t("c.actions"), render: (r) => r.status === "received" ? <span className="small muted">{t("mm.grnPosted")}</span> : (
                <Button small variant={r.status === "pending" ? "primary" : undefined} onClick={() => advance(r)}>
                  {t(r.status === "draft" ? "mm.act.submit" : r.status === "pending" ? "c.approve" : r.status === "approved" ? "mm.act.send" : "mm.act.receive")}
                </Button>
              ) },
            ]}
          />
        </Card>
      ) : null}

      {tab === "suppliers" ? (
        <Card flush title={t("mm.tab.suppliers")}>
          <Table<Supplier>
            rows={sups}
            rowKey={(r) => r.id}
            columns={[
              { key: "name", header: t("c.name"), render: (r) => <b>{r.name}</b> },
              { key: "country", header: t("mm.country"), render: (r) => r.country },
              { key: "cur", header: t("c.currency"), render: (r) => <Badge tone={r.currency === site.baseCurrency ? undefined : "info"}>{r.currency}</Badge> },
              { key: "terms", header: t("mm.terms"), render: (r) => t("mm.termsDays", { n: r.terms }) },
              { key: "rating", header: t("mm.rating"), render: (r) => "★".repeat(r.rating) + "☆".repeat(5 - r.rating) },
            ]}
          />
        </Card>
      ) : null}

      {tab === "transfer" ? (
        <Grid side>
          <Card title={t("mm.tab.transfer")}>
            <div className="grid g2">
              <Field label={t("mm.item")}>
                <select className="select" value={tf.item} onChange={(e) => setTf({ ...tf, item: e.target.value })}>
                  {stock.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
                </select>
              </Field>
              <Field label={t("c.quantity")}>
                <input className="input" type="number" min={1} value={tf.qty} onChange={(e) => setTf({ ...tf, qty: Number(e.target.value) })} />
              </Field>
              <Field label={t("mm.from")}>
                <select className="select" value={tf.from} onChange={(e) => setTf({ ...tf, from: e.target.value as StoreId })}>
                  {storeIds.map((s) => <option key={s} value={s}>{t(`mm.store.${s}`)}</option>)}
                </select>
              </Field>
              <Field label={t("mm.to")}>
                <select className="select" value={tf.to} onChange={(e) => setTf({ ...tf, to: e.target.value as StoreId })}>
                  {storeIds.map((s) => <option key={s} value={s}>{t(`mm.store.${s}`)}</option>)}
                </select>
              </Field>
            </div>
            {tf.from === tf.to ? <p className="small" style={{ color: "var(--bad)", marginBlockStart: 8 }}>{t("mm.sameStore")}</p> : null}
            <div className="row" style={{ marginBlockStart: 12 }}>
              <Button variant="primary" onClick={submitTransfer} disabled={tf.from === tf.to}>{t("mm.postTransfer")}</Button>
            </div>
          </Card>
          <Card title={t("mm.recentTransfers")} flush>
            <Table
              rows={transfers}
              rowKey={(r) => r.id}
              empty={t("mm.noTransfers")}
              columns={[
                { key: "at", header: t("c.date"), render: (r) => app.date(r.at, { dateStyle: "short", timeStyle: "short" }) },
                { key: "it", header: t("mm.item"), render: (r) => stock.find((s) => s.code === r.item)?.name ?? r.item },
                { key: "q", header: t("c.quantity"), num: true, render: (r) => r.qty },
                { key: "ft", header: `${t("mm.from")} → ${t("mm.to")}`, render: (r) => `${t(`mm.store.${r.from}`)} → ${t(`mm.store.${r.to}`)}` },
              ]}
            />
          </Card>
        </Grid>
      ) : null}
    </Screen>
  );
}
