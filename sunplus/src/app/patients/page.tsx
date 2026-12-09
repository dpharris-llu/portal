"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { Badge, Card, LinkButton, Screen, Table } from "@/components/ui";
import { fullName, type Patient } from "@/data/people";
import { chartHref, useAllPatients } from "@/data/hooks";
import { icdLabel } from "@/data/reference";

/** Master patient index: search by name, MRN, phone or national ID; flags likely duplicates. */
export default function PatientSearch() {
  const app = useApp();
  const t = app.t;
  const router = useRouter();
  const [q, setQ] = useState("");
  const all = useAllPatients();
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const rows = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return all.slice().sort((a, b) => b.lastVisit.localeCompare(a.lastVisit)).slice(0, 25);
    return all.filter((p) => [fullName(p), p.mrn, p.phone, p.nationalId ?? "", p.memberNo ?? ""].some((f) => norm(f).includes(n)));
  }, [q, all]);
  const dupes = all.filter((p) => p.duplicateOf);

  return (
    <Screen
      area="patients"
      resource="Patient index"
      title={t("nav.patients")}
      subtitle={t("mpi.subtitle")}
      actions={<LinkButton href="/patients/register/" variant="primary">+ {t("nav.register")}</LinkButton>}
    >
      {dupes.length ? (
        <div className="notice warn">
          {t("mpi.dupes", { n: dupes.length })}{" "}
          {dupes.map((d) => (
            <a key={d.id} href={chartHref(d.id)} style={{ marginInlineEnd: 8 }}>{d.mrn}</a>
          ))}
        </div>
      ) : null}
      <Card>
        <input
          className="input"
          autoFocus
          placeholder={t("mpi.placeholder")}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ fontSize: 16, padding: "10px 12px" }}
        />
        <p className="small muted" style={{ marginBlock: "8px 0" }}>
          {q ? t("mpi.found", { n: rows.length }) : t("mpi.recent")}
        </p>
      </Card>
      <Card flush>
        <Table<Patient>
          rows={rows}
          rowKey={(p) => p.id}
          onRow={(p) => router.push(chartHref(p.id))}
          columns={[
            { key: "mrn", header: t("c.mrn"), render: (p) => <span className="mono">{p.mrn}</span> },
            { key: "name", header: t("c.name"), render: (p) => (
              <span>
                <b>{fullName(p)}</b>{" "}
                {p.duplicateOf ? <Badge tone="warn">{t("mpi.possibleDupe")}</Badge> : null}
              </span>
            ) },
            { key: "sex", header: `${t("c.sex")} / ${t("c.age")}`, render: (p) => `${p.sex === "F" ? t("c.female") : t("c.male")}, ${t("c.years", { n: p.age })}` },
            { key: "phone", header: t("mpi.phone"), render: (p) => <span className="mono">{p.phone}</span> },
            { key: "payer", header: t("c.payer"), render: (p) => p.payer },
            { key: "problems", header: t("mpi.problems"), render: (p) => p.problems.map((c) => icdLabel(c, app.lang)).join(", ") || "—" },
            { key: "last", header: t("mpi.lastVisit"), render: (p) => app.date(p.lastVisit) },
          ]}
        />
      </Card>
    </Screen>
  );
}
