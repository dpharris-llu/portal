"use client";

import { useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Card, Grid, Screen, Table, Tabs } from "@/components/ui";
import { LANGS } from "@/i18n/langs";
import { coverage } from "@/i18n";
import { can, ROLES, type Area } from "@/lib/rbac";
import { FAMILIES, NAV, siteItems } from "@/lib/nav";
import { routeEnabled } from "@/lib/sites";
import { convert, RATE_DATE, USD_RATES, type CurrencyCode } from "@/lib/money";

const AREAS: Area[] = ["patients", "clinical", "lab", "pharmacy", "radiology", "adventist", "community", "billing", "finance", "materials", "assets", "hr", "analytics", "reports", "privacy", "admin"];

/** Site configuration: languages, currencies, modules, roles. Each hospital sets these for itself. */
export default function SettingsPage() {
  const app = useApp();
  const t = app.t;
  const s = app.site;
  const [tab, setTab] = useState<"site" | "lang" | "money" | "modules" | "roles">("site");
  const cov = coverage();

  return (
    <Screen area="admin" resource="Settings" title={t("nav.settings")} subtitle={t("set.subtitle")}>
      <div>
        <Tabs value={tab} onChange={setTab} tabs={[
          { key: "site", label: t("set.tab.site") },
          { key: "lang", label: t("set.tab.lang") },
          { key: "money", label: t("set.tab.money") },
          { key: "modules", label: t("set.tab.modules") },
          { key: "roles", label: t("set.tab.roles") },
        ]} />

        {tab === "site" ? (
          <Grid cols={2}>
            <Card title={t("set.identity")}>
              <dl className="kv">
                <dt>{t("c.name")}</dt><dd>{s.name}</dd>
                <dt>{t("set.location")}</dt><dd>{s.city}, {s.country}</dd>
                <dt>{t("set.timezone")}</dt><dd className="mono">{s.timeZone}</dd>
                <dt>{t("home.archetype")}</dt><dd>{s.archetype} · {t(`arch.${s.archetype}`)} · {s.beds} {t("home.beds")}</dd>
                <dt>{t("home.connectivity")}</dt><dd>{t(`arch.conn.${s.connectivity}`)}</dd>
                <dt>{t("home.itCapacity")}</dt><dd>{t(`arch.it.${s.itCapacity}`)}</dd>
                <dt>{t("home.gov")}</dt><dd>{s.gov === "dhis2" ? "DHIS2" : "DOH · PhilHealth"}</dd>
                <dt>{t("set.payers")}</dt><dd>{s.payers.join(" · ")}</dd>
              </dl>
            </Card>
            <Card title={t("set.terminology")}>
              <dl className="kv">
                <dt>{t("set.diagnoses")}</dt><dd>ICD-10 (WHO 2019){s.countryCode === "PH" ? " + PhilHealth case rates" : ""}</dd>
                <dt>{t("set.labCodes")}</dt><dd>LOINC 2.80</dd>
                <dt>{t("set.drugs")}</dt><dd>WHO EML 2025 · ATC</dd>
                <dt>FHIR</dt><dd>R4 (4.0.1)</dd>
                <dt>{t("set.backup")}</dt><dd>{t("set.backupRule")}</dd>
                <dt>{t("set.install")}</dt><dd>{t("set.installRule")}</dd>
              </dl>
            </Card>
          </Grid>
        ) : null}

        {tab === "lang" ? (
          <Card flush title={t("set.langTitle")}>
            <Table
              rows={LANGS}
              rowKey={(l) => l.code}
              columns={[
                { key: "n", header: t("shell.language"), render: (l) => <><b>{l.native}</b> <span className="mono muted">{l.code}</span></> },
                { key: "d", header: t("set.direction"), render: (l) => l.dir === "rtl" ? <Badge tone="warn">RTL · {t("set.preview")}</Badge> : "LTR" },
                { key: "on", header: t("set.enabled"), render: (l) => s.langs.includes(l.code) ? <Badge tone="ok">{t("c.yes")}</Badge> : <Badge>{t("c.no")}</Badge> },
                { key: "def", header: t("set.default"), render: (l) => l.code === s.defaultLang ? "★" : "" },
                { key: "cov", header: t("set.coverage"), render: (l) => {
                  const c = cov[l.code];
                  const pct = c.done / c.total;
                  return (
                    <div style={{ minWidth: 180 }}>
                      <div className="spread small"><span>{c.done} / {c.total}</span><b>{app.num(pct, { style: "percent" })}</b></div>
                      <div className={`bar ${pct < 0.6 ? "bad" : pct < 0.95 ? "warn" : ""}`}><i style={{ width: `${pct * 100}%` }} /></div>
                    </div>
                  );
                } },
              ]}
            />
            <p className="small muted" style={{ padding: "8px 16px", margin: 0 }}>{t("set.langNote")}</p>
          </Card>
        ) : null}

        {tab === "money" ? (
          <Grid cols={2}>
            <Card flush title={t("set.currencies")}>
              <Table<CurrencyCode>
                rows={s.currencies}
                rowKey={(c) => c}
                columns={[
                  { key: "c", header: t("c.currency"), render: (c) => <><b>{c}</b> {c === s.baseCurrency ? <Badge tone="brand">{t("set.base")}</Badge> : null}</> },
                  { key: "r", header: t("set.rateTo", { cur: s.baseCurrency }), render: (c) => app.num(convert({ amount: 1, currency: c }, s.baseCurrency).amount, { maximumFractionDigits: 4 }), num: true },
                  { key: "u", header: "USD", render: (c) => app.num(USD_RATES[c], { maximumFractionDigits: 4 }), num: true },
                ]}
              />
              <p className="small muted" style={{ padding: "8px 16px", margin: 0 }}>{t("set.rateNote", { date: app.date(RATE_DATE) })}</p>
            </Card>
            <Card title={t("set.tax")}>
              <dl className="kv">
                <dt>{s.vat.name}</dt><dd>{app.num(s.vat.rate, { style: "percent" })}</dd>
                <dt>{t("set.exempt")}</dt><dd>{t("set.exemptRule")}</dd>
                <dt>{t("set.standards")}</dt><dd>IFRS · IAS 21 · IAS 16</dd>
                <dt>{t("set.fy")}</dt><dd>{s.countryCode === "KE" ? "1 Jul – 30 Jun" : "1 Jan – 31 Dec"}</dd>
              </dl>
            </Card>
          </Grid>
        ) : null}

        {tab === "modules" ? (
          <Card flush title={t("set.modulesTitle")}>
            <Table
              rows={NAV}
              rowKey={(g) => g.key}
              columns={[
                { key: "n", header: "#", render: (g) => <span className="muted">{g.n}</span> },
                { key: "m", header: t("set.module"), render: (g) => <><b>{t(g.key)}</b><div className="small muted">{t(FAMILIES.find((f) => f.id === g.family)!.key)}</div></> },
                { key: "s", header: t("set.screens"), render: (g) => g.items.length ? <span className="small">{g.items.map((i) => routeEnabled(s, i.module, i.href) ? t(i.key) : `${t(i.key)} (${t("set.off")})`).join(" · ")}</span> : <span className="small muted">{t("shell.planned")}</span> },
                { key: "o", header: t("set.enabled"), render: (g) => {
                  const on = siteItems(s, g.items).length;
                  return !g.items.length ? <Badge>{t("shell.planned")}</Badge> : on === g.items.length ? <Badge tone="ok">{t("c.yes")}</Badge> : on ? <Badge tone="warn">{on} / {g.items.length}</Badge> : <Badge>{t("set.off")}</Badge>;
                } },
              ]}
            />
            <p className="small muted" style={{ padding: "8px 16px", margin: 0 }}>{t("set.modulesNote")}</p>
          </Card>
        ) : null}

        {tab === "roles" ? (
          <Card flush title={t("set.rolesTitle")}>
            <div className="table-wrap">
              <table className="t">
                <thead>
                  <tr>
                    <th>{t("shell.role")}</th>
                    {AREAS.map((a) => <th key={a} style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontSize: 11, padding: "8px 4px" }}>{a}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {ROLES.map((r) => (
                    <tr key={r} style={r === app.role ? { background: "var(--brand-soft)" } : undefined}>
                      <td><b>{t(`role.${r}`)}</b></td>
                      {AREAS.map((a) => <td key={a} style={{ textAlign: "center", padding: "6px 4px" }}>{can(r, a) ? <span style={{ color: "var(--ok)" }}>●</span> : <span className="muted">·</span>}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small muted" style={{ padding: "8px 16px", margin: 0 }}>{t("set.rolesNote")}</p>
          </Card>
        ) : null}
      </div>
    </Screen>
  );
}
