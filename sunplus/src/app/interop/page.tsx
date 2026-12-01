"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Badge, Card, Field, Grid, Screen, Table } from "@/components/ui";
import { fullName, type Patient } from "@/data/people";
import { useAllPatients } from "@/data/hooks";
import { ICD10 } from "@/data/reference";

/** Build a FHIR R4 Patient (plus Coverage, Conditions) for the selected synthetic patient. */
function toFhir(p: Patient, siteId: string, country: string) {
  const sys = `https://sunplus.example/${siteId}`;
  return {
    resourceType: "Bundle",
    type: "collection",
    entry: [
      {
        resource: {
          resourceType: "Patient",
          id: p.id,
          meta: { profile: [country === "PH" ? "http://doh.gov.ph/fhir/StructureDefinition/ph-core-patient (example)" : "http://hl7.org/fhir/StructureDefinition/Patient"] },
          identifier: [
            { system: `${sys}/mrn`, value: p.mrn },
            ...(p.nationalId ? [{ system: `urn:national-id:${country.toLowerCase()}`, value: p.nationalId }] : []),
          ],
          name: [{ family: p.family, given: [p.given] }],
          gender: p.sex === "F" ? "female" : "male",
          birthDate: p.birthDate,
          telecom: [{ system: "phone", value: p.phone }],
          address: [{ text: p.address, country }],
        },
      },
      ...(p.memberNo ? [{
        resource: { resourceType: "Coverage", status: "active", beneficiary: { reference: `Patient/${p.id}` }, payor: [{ display: p.payer }], subscriberId: p.memberNo },
      }] : []),
      ...p.problems.map((code) => ({
        resource: {
          resourceType: "Condition",
          subject: { reference: `Patient/${p.id}` },
          clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
          code: { coding: [{ system: "http://hl7.org/fhir/sid/icd-10", code, display: ICD10.find((x) => x.code === code)?.en }] },
        },
      })),
      ...p.allergies.map((a) => ({
        resource: { resourceType: "AllergyIntolerance", patient: { reference: `Patient/${p.id}` }, code: { text: a }, criticality: "high" },
      })),
    ],
  };
}

export default function InteropPage() {
  const app = useApp();
  const t = app.t;
  const all = useAllPatients();
  const [pid, setPid] = useState(all[0]?.id ?? "");
  const p = all.find((x) => x.id === pid) ?? all[0];
  const json = useMemo(() => (p ? JSON.stringify(toFhir(p, app.siteId, app.site.countryCode), null, 2) : ""), [p, app.siteId, app.site.countryCode]);

  const resources: [string, string, string][] = [
    ["Patient, RelatedPerson", t("fhir.m.registration"), "R4"],
    ["Encounter, EpisodeOfCare", t("fhir.m.adt"), "R4"],
    ["Condition", t("fhir.m.problems"), "ICD-10"],
    ["Observation", t("fhir.m.vitals"), "LOINC"],
    ["ServiceRequest, DiagnosticReport", t("fhir.m.orders"), "LOINC"],
    ["MedicationRequest, MedicationDispense", t("fhir.m.meds"), "WHO EML / ATC"],
    ["ImagingStudy", t("fhir.m.imaging"), "DICOM"],
    ["Coverage, Claim, ClaimResponse", t("fhir.m.claims"), "R4"],
    ["Consent", t("fhir.m.consent"), "R4"],
    ["AuditEvent, Provenance", t("fhir.m.audit"), "R4"],
    ["Practitioner, PractitionerRole, Location", t("fhir.m.directory"), "R4"],
    ["MeasureReport", t("fhir.m.reports"), "DHIS2 ADX"],
  ];

  const endpoints: [string, string, string, "ok" | "warn"][] = [
    [t("fhir.e.local"), "https://his.local/fhir/r4", "FHIR R4 REST", "ok"],
    [app.site.gov === "dhis2" ? "DHIS2" : "PhilHealth eClaims", app.site.gov === "dhis2" ? "dhis2 (national instance)" : "eClaims API", app.site.gov === "dhis2" ? "ADX / FHIR MeasureReport" : "REST / XML", app.internetUp && app.lanOnline ? "ok" : "warn"],
    [t("fhir.e.lab"), "LIS gateway", "HL7 v2 ORU / ASTM", "ok"],
    [t("fhir.e.pacs"), "Orthanc PACS", "DICOMweb", app.site.modules.includes("ancillary") ? "ok" : "warn"],
    [t("fhir.e.tele"), t("fhir.e.teleTarget"), "FHIR R4 + video", app.internetUp && app.lanOnline ? "ok" : "warn"],
    [t("fhir.e.sms"), "SMS gateway", "REST", app.internetUp && app.lanOnline ? "ok" : "warn"],
  ];

  return (
    <Screen area="admin" resource="FHIR" title={t("nav.interop")} subtitle={t("fhir.subtitle")}>
      <Grid side>
        <Card flush title={t("fhir.mapping")}>
          <Table<[string, string, string]>
            rows={resources}
            columns={[
              { key: "r", header: t("fhir.resource"), render: (r) => <span className="mono">{r[0]}</span> },
              { key: "u", header: t("fhir.usedFor"), render: (r) => r[1] },
              { key: "c", header: t("fhir.coding"), render: (r) => <Badge tone="info">{r[2]}</Badge> },
            ]}
          />
        </Card>
        <Card flush title={t("fhir.endpoints")}>
          <Table<[string, string, string, "ok" | "warn"]>
            rows={endpoints}
            columns={[
              { key: "n", header: t("c.name"), render: (r) => <><b>{r[0]}</b><div className="small muted mono">{r[1]}</div></> },
              { key: "p", header: t("fhir.protocol"), render: (r) => <span className="small">{r[2]}</span> },
              { key: "s", header: t("c.status"), render: (r) => <Badge tone={r[3]}>{r[3] === "ok" ? t("shell.online") : t("c.queued")}</Badge> },
            ]}
          />
        </Card>
      </Grid>

      <Card title={t("fhir.sample")} actions={
        <Field label={t("c.patient")}>
          <select className="select" value={pid} onChange={(e) => setPid(e.target.value)}>
            {all.slice(0, 30).map((x) => <option key={x.id} value={x.id}>{fullName(x)} · {x.mrn}</option>)}
          </select>
        </Field>
      }>
        <pre dir="ltr" className="mono" style={{ background: "#0f1f1b", color: "#d5efe6", padding: 14, borderRadius: 8, overflow: "auto", maxHeight: 420, margin: 0 }}>{json}</pre>
        <p className="small muted" style={{ marginBlock: "8px 0" }}>{t("fhir.sampleNote")}</p>
      </Card>
    </Screen>
  );
}
