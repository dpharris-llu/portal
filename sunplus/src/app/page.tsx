"use client";

import Link from "next/link";
import { useApp } from "@/lib/store";
import { NAV } from "@/lib/nav";
import { routeEnabled } from "@/lib/sites";
import { can } from "@/lib/rbac";
import { Badge, Card, Grid, Screen, Stat } from "@/components/ui";
import { localPrice } from "@/data/reference";
import { rng, int } from "@/data/rng";

/** Role-aware landing page: today's numbers, the role's shortcuts, and a guided tour of the prototype. */
export default function Home() {
  const app = useApp();
  const t = app.t;
  const s = app.site;
  const scale = s.beds / 320;
  const r = rng(`home-${s.id}`);
  const opd = Math.max(8, Math.round(int(r, 380, 460) * scale));
  const er = Math.max(2, Math.round(int(r, 60, 85) * scale));
  const occupied = Math.round(s.beds * (0.7 + r() * 0.15));
  const births = Math.max(1, Math.round(int(r, 9, 16) * scale));
  const cash = localPrice(int(r, 14000, 19000) * scale, s.baseCurrency);

  const shortcuts = NAV.filter((g) => s.modules.includes(g.module) && g.module !== "home")
    .map((g) => ({ ...g, items: g.items.filter((it) => routeEnabled(s, g.module, it.href)) }))
    .flatMap((g) => g.items)
    .filter((it) => can(app.role, it.area));

  const tour: { href: string; key: string }[] = [
    { href: "/patients/register/", key: "home.tour.register" },
    { href: "/outreach/", key: "home.tour.offline" },
    { href: "/billing/", key: "home.tour.currency" },
    { href: "/claims/", key: "home.tour.internet" },
    { href: "/settings/", key: "home.tour.languages" },
    { href: "/privacy/", key: "home.tour.audit" },
    { href: "/interop/", key: "home.tour.fhir" },
  ];

  return (
    <Screen
      area="home"
      resource="Dashboard"
      title={t("home.welcome", { name: app.userName })}
      subtitle={`${s.name} · ${s.city}, ${s.country} · ${app.date("2026-12-01T01:00:00Z", { dateStyle: "full", timeZone: s.timeZone })}`}
    >
      <Grid cols={4}>
        <Stat label={t("home.opd")} value={app.num(opd)} hint={t("home.sinceMidnight")} />
        <Stat label={t("home.er")} value={app.num(er)} hint={t("home.sinceMidnight")} />
        <Stat label={t("home.occupancy")} value={`${app.num(occupied)} / ${app.num(s.beds)}`} hint={app.num(occupied / s.beds, { style: "percent" })} tone={occupied / s.beds > 0.85 ? "warn" : undefined} />
        <Stat label={t("home.births")} value={app.num(births)} hint={t("home.last24h")} />
      </Grid>

      <Grid side>
        <Card title={t("home.shortcuts", { role: t(`role.${app.role}`) })}>
          <div className="row" style={{ gap: 8 }}>
            {shortcuts.map((it) => (
              <Link key={it.href} href={it.href} className="btn">{t(it.key)}</Link>
            ))}
          </div>
        </Card>
        <Card title={t("home.site")}>
          <dl className="kv">
            <dt>{t("home.archetype")}</dt><dd>{s.archetype} · {t(`arch.${s.archetype}`)} · {app.num(s.beds)} {t("home.beds")}</dd>
            <dt>{t("home.connectivity")}</dt><dd>{t(`arch.conn.${s.connectivity}`)} · {t(`arch.it.${s.itCapacity}`)}</dd>
            <dt>{t("home.baseCur")}</dt><dd>{s.baseCurrency} <span className="muted">({s.currencies.join(", ")})</span></dd>
            <dt>{t("home.tax")}</dt><dd>{s.vat.name} {app.num(s.vat.rate, { style: "percent" })}</dd>
            <dt>{t("home.gov")}</dt><dd>{s.gov === "dhis2" ? "DHIS2" : "DOH · PhilHealth"}</dd>
            <dt>{t("home.cashToday")}</dt><dd>{app.money({ amount: cash, currency: s.baseCurrency })}</dd>
          </dl>
        </Card>
      </Grid>

      <Card title={t("home.tour")}>
        <p className="muted">{t("home.tourIntro")}</p>
        <ol style={{ margin: 0, paddingInlineStart: 20, display: "grid", gap: 6 }}>
          {tour.map((x) => (
            <li key={x.href}><Link href={x.href}>{t(x.key)}</Link></li>
          ))}
        </ol>
        <p className="small muted" style={{ marginBlock: "10px 0" }}>
          <Badge tone="info">{t("home.tip")}</Badge> {t("home.tipText")}
        </p>
      </Card>
    </Screen>
  );
}
