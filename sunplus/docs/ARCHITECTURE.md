# Project Elevate architecture overview

Elevate is a hospital information system (HIS) for Seventh-day Adventist hospitals and clinics outside the United States, first in Africa and Asia. This document describes the target architecture. The code in this folder is the first step: a clickable prototype of about 35 screens, using synthetic data, that shows the behavior the real system must have.

Status: **draft for review** by the General Conference development team, LLUH and the pilot site in Manila.

---

## 1. What shapes the design

The ten foundational design principles are in [`PRINCIPLES.md`](PRINCIPLES.md); the constraints below come from the brief.

| Constraint | Consequence |
|---|---|
| Each hospital installs Elevate on its own servers, with no central cloud | One self-contained installation per hospital: application, database, files and backups all on site. No shared multi-tenant service. |
| Offline first: work continues with no internet, and changes sync when a link returns | The hospital's local network is the main boundary. Clinical work never waits for the internet. Devices away from the hospital network (outreach tablets) also work offline and sync later. |
| Sizes range from a 12-bed clinic to a 300+ bed teaching hospital | The same product runs on one small server or on a few. Modules switch on and off per site. |
| Each hospital stands alone, with no roll-ups across hospitals | No cross-site patient index or consolidated reporting. Data leaves the hospital only for named external partners (insurers, government, backup, telemedicine). |
| Multilingual (EN, FR, ES, PT and local languages); right-to-left is possible | All text comes from message catalogs. Layout uses logical CSS properties, so right-to-left scripts mirror without separate code. |
| Several currencies per hospital, under IFRS | Every amount is stored with its currency. A dated exchange rate converts it to the hospital's functional currency (IAS 21). |
| GDPR baseline plus national law | Consent, access audit, data-subject rights, data minimization and per-country retention are built into the core, not added later. |
| HL7 FHIR R4, ICD-10, government reporting (DOH/PhilHealth, DHIS2) | FHIR is the external interface. Terminology is versioned reference data. Report definitions are configuration per country. |

---

## 2. System context

```mermaid
flowchart LR
  subgraph Hospital["Hospital site (its own servers and LAN)"]
    direction TB
    U1[Clinicians, nurses, clerks<br/>browsers on PCs and tablets]
    U2[Outreach tablets<br/>offline in villages]
    S[(Elevate server<br/>app + PostgreSQL + files)]
    LIS[Lab analyzers]
    PACS[PACS / Orthanc]
    U1 <-- LAN --> S
    U2 <-. sync when back in range .-> S
    LIS <-- HL7 v2 / ASTM --> S
    PACS <-- DICOMweb --> S
  end
  S <-. internet, when available .-> INS[National insurer<br/>PhilHealth / SHA / CMU]
  S <-. .-> GOV[Government reporting<br/>DOH / DHIS2]
  S <-. .-> BK[Encrypted off-site backup]
  S <-. .-> TM[Telemedicine partner]
  S <-. .-> SMS[SMS gateway]
  S <-. .-> UPD[Elevate release channel]
```

Solid lines must work for the hospital to operate. Dotted lines may be down for days. Anything sent over a dotted line waits in a durable queue on the server.

---

## 3. Two tiers of offline

1. **The hospital loses the internet.** Nothing clinical or financial stops: the server is on the LAN. Only outbound items queue: claims, DHIS2 submissions, telemedicine referrals, SMS and backups.
2. **A device loses the hospital server.** Examples are a tablet at an outreach camp, a ward PC whose network switch has failed, or a server restart. The device keeps a local replica of the data it needs (the patient list, the day's worklist, reference data) and an **outbox** of changes. When it reconnects, the outbox syncs.

The prototype shows both tiers. The connection indicator at the top right of every screen opens two switches that simulate losing the hospital server and losing the internet. The **Sync & offline** screen shows the outbox and the merge rules.

### Sync and merge rules

Most conflicts are avoided by the shape of the data, not settled afterwards:

| Data | Rule |
|---|---|
| Clinical notes, observations, results | **Append-only.** Every version is kept with author and time. A correction is a new entry that references the old one. Nothing is overwritten. |
| Orders, specimens, claims | **State machine.** A status only moves forward (for example ordered → collected → resulted → verified). Concurrent updates resolve to the furthest valid state. |
| Stock | **Movements, not totals.** Quantities on hand are the sum of +/− movements, so movements from every device add up. |
| Money (charges, payments, journals) | **Immutable entries.** Corrections are reversals. Receipt and invoice numbers come from blocks reserved for each device, so numbers never collide offline. |
| Demographics, settings | **Field-level last-writer-wins,** with a review flag when two people changed the same field. |
| Identifiers | **UUIDv7,** generated on the device. Human-readable numbers (MRN, receipt) come from reserved blocks. |

Each change record carries: entity, entity ID, operation, payload, device ID, user, a hybrid logical clock timestamp and a schema version. The server applies changes idempotently and returns the merged state.

---

## 4. Proposed technology (to confirm)

| Layer | Proposal | Why |
|---|---|---|
| Client | **Next.js (React, TypeScript)** as an installable web app (PWA), with a service worker and IndexedDB | One codebase for PCs, tablets and phones, with no app-store distribution. Matches `orator-studio` in this repository. Works on the LAN with no internet. |
| Local store on the device | IndexedDB, through a thin repository layer (Dexie or similar) | Durable offline replica and outbox. The prototype uses `localStorage` for simplicity. |
| Server | **Node.js (TypeScript)** API with a FHIR facade, in one deployable service plus background workers | One language end to end, so Claude Code and a small team can maintain it. Modules stay separate inside one codebase (a modular monolith), not microservices. |
| Database | **PostgreSQL 16+** | Mature, free, runs on modest hardware, has strong JSON support for FHIR payloads, row-level security and logical replication. |
| Files | Local disk or MinIO (S3-compatible) | Scanned documents, consent forms, attachments. |
| Imaging | Orthanc (open source PACS) | DICOM storage, linked to Elevate via FHIR ImagingStudy. |
| Reporting | SQL views plus a small report engine, and DHIS2 ADX/FHIR export | Analytics stay inside the hospital. |
| Packaging | **Docker Compose** on a single Linux server; optional second server as a hot standby | A district IT officer can install and update it. Updates are signed bundles that can travel on a USB stick. |
| Identity | Local accounts with optional LDAP or Active Directory; TOTP second factor for remote and admin access | No dependence on an internet identity provider. |

**Why not Supabase as in `orator-studio`?** Supabase is designed as a hosted cloud service. It can be self-hosted, but it brings many moving parts and assumes connectivity patterns that do not suit offline-first hospitals. Plain PostgreSQL behind our own API gives the same database with fewer parts to run on site.

**The prototype** in this folder is a Next.js static export. It has no server: the pages are plain HTML and JavaScript, and data lives in the browser. It can be opened from any web server or from `npx serve`. This keeps the first deliverable portable while the real backend is designed.

---

## 5. Logical architecture

```mermaid
flowchart TB
  subgraph Client["Client (PWA)"]
    UI[Screens per module]
    I18N[Message catalogs<br/>ICU format]
    LS[(Local replica + outbox<br/>IndexedDB)]
    SW[Service worker<br/>app shell cache]
    UI --> I18N
    UI --> LS
  end
  subgraph Server["Elevate server (one per hospital)"]
    API[API gateway<br/>auth, RBAC, audit]
    SYNC[Sync service<br/>merge rules]
    subgraph Modules["Domain modules (modular monolith)"]
      EHR[EHR / clinical]
      PA[Patient accounting]
      FIN[Financial accounting]
      MM[Materials]
      FA[Fixed assets]
      HR[HR]
      AN[Analytics]
    end
    FHIR[FHIR R4 facade]
    OUT[Outbound queue<br/>claims, DHIS2, SMS, backup]
    TERM[Terminology<br/>ICD-10, LOINC, ATC]
    DB[(PostgreSQL)]
    API --> SYNC --> Modules
    API --> Modules
    Modules --> DB
    FHIR --> Modules
    Modules --> OUT
    Modules --> TERM
  end
  LS <-- HTTPS on LAN --> API
```

### Module boundaries and integration events

Modules do not read each other's tables. They talk through internal events written to an outbox table, which keeps the modules separable and gives every financial posting an audit trail:

| Event | From | To |
|---|---|---|
| `ChargeCaptured` | EHR (orders, bed days, procedures), pharmacy (dispense) | Patient accounting |
| `PaymentReceived`, `ClaimSettled`, `WriteOffApproved` | Patient accounting | Financial accounting (journal) |
| `StockIssued`, `GoodsReceived` | Materials, pharmacy | Financial accounting, patient accounting (chargeable items) |
| `AssetCapitalised`, `DepreciationRun` | Fixed assets | Financial accounting |
| `EncounterClosed`, `DiagnosisCoded` | EHR | Analytics, claims, government reports |
| `StaffCredentialExpiring` | HR | Notifications, scheduling |

---

## 6. Configuration: country packs and hospital settings

Insurance, billing, reporting and workflows differ by country and by hospital. Elevate allows this **without per-hospital code**. Variation is configuration (data) arranged in four layers, so one product can be updated safely across every installation.

| Layer | Owned by | Contains | Changed by |
|---|---|---|---|
| **1. Core** | Central Elevate team | Data model, screens, offline sync, security, audit, FHIR API, and the shared engines (billing rules, workflows, forms) | Releases |
| **2. Country pack** | Central team with a country champion (e.g. a division IT lead) | National insurer tariffs and claim adapter, statutory discounts, tax rules, government report definitions, national ID formats, FHIR profiles, languages, legal retention periods | Versioned pack releases when the law changes |
| **3. Hospital settings** | Each hospital's administrator, on settings screens | Price list, contracts with insurers, HMOs, mutuals and employers, charity policy and approval limits, wards and beds, forms, order sets, workflow steps, modules switched on, branding | The hospital, with history and audit |
| **4. Local extensions** (rare) | The hospital or a partner | Add-on apps through SMART on FHIR for needs no other hospital shares | Separately deployed; cannot change the core |

Each hospital runs the same core, one country pack and its own settings. Core and pack updates never overwrite hospital settings.

### Billing as a rule pipeline

A bill is split by an ordered pipeline of steps. The **engine is written once** (`src/lib/billing/engine.ts`); the steps and numbers are data:

| Step kind | Supplied by | Example |
|---|---|---|
| Tax | Country pack | VAT 12% on taxable lines; waived for qualifying patients |
| National insurer tariff | Country pack | PhilHealth case rate by ICD-10 code; SHA tariff; CMU flat rate |
| Statutory discount | Country pack | Philippines: 20% senior citizen / PWD discount with VAT exemption (RA 9994, RA 10754) |
| Contracts | Hospital | Maxicare: 80% of covered charges up to a limit, supplies excluded; employer: 100% up to a limit |
| Patient share | (remainder) | Less deposits, payments and approved write-offs |

The order of steps belongs to the country pack, because law sets it. Hospitals edit only their contracts and limits. Each country's **claim submission** (PhilHealth eClaims, SHA, CMU) sits behind one `ClaimsChannel` interface, with an adapter per country.

FHIR resources carry the same configuration when exchanged: **InsurancePlan** (a payer's benefits), **ChargeItemDefinition** (prices and price rules), **Coverage** (a patient's membership), **Claim** / **ClaimResponse**. Forms are **Questionnaire** resources, and order sets and care pathways are **PlanDefinition** resources, so hospitals can share them.

### Guardrails

- **Locked in the core:** allergy hard stops, high-risk drug double checks, the audit trail, consent checks, data-subject rights, balanced journals and immutable payments.
- **Locked in the country pack:** statutory discounts, national tariffs, tax and the order of billing steps. Clinical thresholds (e.g. early-warning scores) can be set by a country's clinical lead, not by individual hospitals.
- **Every hospital settings change** is a new numbered version with author, time and a required reason. Changes are previewed on a real account before saving, can be restored, and are written to the audit trail and the sync outbox.
- **Changes are tested first:** hospitals try changes in a test copy. Configuration exports and imports, so hospitals in one country can share forms, order sets and contract templates.

### Color system and themes

Color is part of the configuration layers, so that safety meanings never vary between hospitals:

| Layer | Colors | Who can change it |
|---|---|---|
| Brand | Elevate Blue `#1E5B8F` (buttons, links, selection), Deep Slate `#2E3A46` (sidebar, text), Cloud `#F4F7F9` (background), Stone `#A7B2BC` (borders and dark-background labels only); Sunrise Gold `#E8B84A` and Renewal Green `#4FA36C` in the mark only, plus gold as the sidebar's current-page marker | A hospital may change its logo and, if it passes an automatic contrast check, its primary color |
| Safety meanings | Critical red `#B3261E`, warning `#8A4F00` (text) and `#B8730F` (lines and bars), success `#22703F`, information slate `#3D4A57` | Nobody: fixed in the core |
| Clinical scales | Triage colors, early-warning bands, partograph lines: only in their own context, always with text | Country clinical lead (thresholds), not individual hospitals |
| Charts | Okabe–Ito color-blind-safe set, led by Elevate Blue | Core |

Four rules keep brand and safety apart: information is slate rather than blue (the old information blue was indistinguishable from Elevate Blue); Renewal Green never marks an app state, because green means "success"; gold appears on slate, never as text on light backgrounds; Stone is never used for text on light backgrounds.

Three themes: **Day** (default), **Night** (wards at night) and **High contrast** (sunlight, low-cost monitors, low vision: black on white, darker colors, 2 px borders). **Auto** follows the device's dark-mode and "more contrast" settings. Every text pair meets WCAG AA (4.5 : 1); form borders, markers and graphics meet 3 : 1. The draft mark and brand notes are in `public/brand/`.

### In the prototype

**System → Billing rules** shows the four layers, the pipeline for the selected site's country (Philippines, Kenya or Côte d'Ivoire), editable contracts with a live preview on a real patient account, a charity approval limit, and version history with restore. The patient accounts screen applies the same engine and names the pack and settings version it used. The engine is covered by unit tests, including a test that every synthetic account in every country splits so the money adds up.

## 7. Data model principles

- **One patient, one record** within a hospital, kept by a master patient index (MPI) with probabilistic duplicate detection and a merge/unmerge workflow. The registration and patient search screens show this.
- **Patients and staff are separate records.** A patient lives in the patient index (FHIR Patient); an employee lives in HR (FHIR Practitioner). When an employee is also a patient, the two are linked through one person identity (FHIR Person) but never merged. The clinical record gets a restricted-access flag: colleagues must give a reason to open it, and every view is audited. Mission hospitals often treat their own staff, so this protects them.
- **FHIR-shaped core entities** (Patient, Encounter, Observation, Condition, MedicationRequest, ServiceRequest, DiagnosticReport, Claim, Coverage, Consent). They are stored relationally, with FHIR JSON produced at the boundary. Internal names follow FHIR, so mapping stays trivial.
- **Money** is always `(amount numeric(18,4), currency char(3))`, plus `(base_amount, rate, rate_date)` on posting. No floating-point arithmetic.
- **Time** is stored in UTC and shown in the site's time zone.
- **Translations of reference data** (ICD-10 labels, service names) live in `*_translation(locale, text)` tables, separate from UI message catalogs.
- **Soft delete is forbidden** for clinical and financial data. Corrections are new entries; retention jobs destroy data at the end of the legal period and record a destruction log.

---

## 8. Security and privacy

| Area | Design |
|---|---|
| Authentication | Local accounts; argon2id hashes; optional LDAP/AD; TOTP for admins and remote access; session timeout on shared ward PCs; fast user switching with a badge or PIN. |
| Authorization | Role-based access control (roles × permissions as data per hospital), plus context rules: a care-team relationship for full charts, a department for worklists, and consent for spiritual care. The prototype's **Settings → Roles** shows the matrix, and changing role shows access denial. |
| Break-the-glass | Emergency access to a chart outside the care team, with a stated reason, an immediate audit flag and review by the privacy officer. |
| Audit | Append-only audit table written by the server for every read and write of personal data. Exportable as FHIR AuditEvent and kept for 10 years. The **Privacy & audit** screen shows it. |
| Consent | Stored as FHIR Consent; covers treatment, SMS, research and spiritual care. Checked at query time. Withdrawal takes effect at once. |
| Data-subject rights | Access, rectification, erasure (limited by medical-record retention law), portability (FHIR bundle) and objection, each with a 30-day deadline tracker. |
| Encryption | TLS on the LAN with a hospital-local CA; disk encryption on the server; encrypted off-site backups (age or restic); field-level encryption for the most sensitive data (HIV status, psychiatric notes) under the hospital's own key. |
| Device security | Device registration; local replicas limited to what the user's role needs; remote wipe of a lost tablet on next contact; replica encrypted with a key derived from the user's login. |
| Country law | Per-country settings for retention, the age of consent, reportable diseases and data-transfer rules, for example the Philippine Data Privacy Act 2012, Kenya's Data Protection Act 2019 and Côte d'Ivoire's law 2013-450. |

---

## 9. Internationalization and money

- **Languages.** Message catalogs per module (`src/i18n/messages/*.ts` in the prototype; ICU MessageFormat in production). English is the fallback. A coverage report shows how much of each language is translated. Number, date and currency formats come from `Intl` with the language and country, for example `fr-CI` or `fil-PH`.
- **Right-to-left.** Not yet confirmed as a requirement. The prototype uses only CSS logical properties and includes an Arabic preview to show that the layout mirrors correctly.
- **Currencies.** Each hospital has one functional (base) currency and a list of transaction currencies. A charge, payment, invoice or purchase order keeps its own currency and the rate used. Month-end revaluation of foreign-currency balances posts unrealised FX gains and losses under IAS 21.
- **Tax.** VAT/TVA rate and exemptions are set per service and per country.

---

## 10. Interoperability

| Partner | Standard |
|---|---|
| Any external system | **HL7 FHIR R4** REST API, with national profiles where they exist (for example PH Core) |
| Lab analyzers | HL7 v2 ORU / ASTM through a small gateway |
| Imaging | DICOM / DICOMweb (Orthanc), linked by ImagingStudy |
| PhilHealth | eClaims API (country adapter) |
| DHIS2 | ADX or FHIR MeasureReport; data-element mapping maintained per country |
| Terminology | ICD-10 (WHO, with national modifications), LOINC for tests, ATC / WHO EML for medicines |

Country adapters are plug-ins behind a common interface: `ClaimsChannel`, `GovernmentReport`, `NationalIdLookup`.

---

## 11. Deployment and operations

| Archetype | Suggested hardware | Notes |
|---|---|---|
| A · Rural clinic | Laptop or mini-PC, 16 GB RAM, mirrored SSDs, UPS; solar backup where power is unreliable | Runs as one device; updates can arrive by USB. Whether it runs alone or as a site of its parent hospital is open question 10 in `DECISIONS.md`. |
| B · Small mission hospital | One server, 32 GB RAM, RAID 1, UPS | One IT technician can run it. |
| C · Regional hospital | Server plus warm standby, 64 GB RAM, RAID 1, UPS and generator | |
| D · Urban tertiary hospital | Primary and standby servers with PostgreSQL streaming replication; separate PACS storage | |
| E · Academic medical center | As D, plus a reporting and research data environment kept apart from the clinical database | De-identified data extracts for research go through approval and audit. |

- Installed with Docker Compose. Configuration is one file per site.
- Updates are signed release bundles, downloaded when the internet is up or carried on USB. Database migrations run forward only and are tested against an anonymized copy first.
- Backups are hourly local snapshots, plus a nightly encrypted off-site copy when the internet is up. Restore is rehearsed quarterly.
- Monitoring is a local health page, with optional alerts by SMS or e-mail when there is a link.

---

## 12. Migration from legacy systems (pilot in Manila)

1. Inventory the legacy system's data: patients, open accounts, stock, chart of accounts, assets and staff.
2. Build an extract–transform–load pipeline into Elevate staging tables, and run the MPI duplicate detection on the patient load.
3. Run both systems in parallel for one month-end close, and reconcile the trial balance and stock values.
4. Cut over module by module: registration and billing first, then clinical, then finance.

---

## 13. What the prototype does and does not do

| Shown in the prototype | Not yet built |
|---|---|
| About 35 clickable screens across all seven modules | A real server, database and API |
| Three site profiles (clinic, district, teaching) and modules switched on and off | Real authentication |
| Seven languages, including a right-to-left preview and translation coverage | Professional translation review |
| Multi-currency display, rates and revaluation logic | Real accounting engine and period close |
| Billing rules engine with country packs (PH, KE, CI) and versioned hospital settings | Real tariff tables, claim adapters, a form designer and workflow configuration |
| Offline simulation: outbox, sync, merge rules | Real IndexedDB replica and server merge |
| RBAC, audit trail, consent and data-subject requests | Server-side enforcement |
| FHIR R4 bundle generated from a patient | FHIR server, profiles validation |
| Synthetic data only | Any real patient data (none is ever used) |
