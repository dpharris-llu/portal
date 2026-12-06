# Bahmni and Elevate: Feature Comparison

*Prepared for the build-or-adopt question in 11 Elevate Build Standards. Draft for review.*

## 1. Purpose

This document compares the Bahmni hospital system with Elevate's Product Catalog across nine areas: the registration, billing and clinical core of a hospital, and its finance, supply chain, reporting, configuration and platform. It answers one question for the January gate: how much of Elevate would Bahmni already provide?

The comparison was made by AI agents reading Bahmni's published source code, area by area, against Elevate's catalog capabilities. Each finding cites the file in Bahmni's code that supports it. Nothing was built or changed in Bahmni's code. A sample of findings was checked by hand.

## 2. What Was Compared

| Area | Elevate modules | Capabilities |
|---|---|---|
| Registration, records and billing | PC-ACC-01 to 09, RF-REV-01 to 11 | 80 |
| Clinical record, outpatients and emergency | CC-REC-01 to 07, CC-AMB-01 to 02, CC-EMR-01 to 07 | 88 |
| Wards and theater | CC-INP-01 to 07, CC-PER-01 to 04 | 64 |
| Laboratory, imaging and pharmacy | AS-DXS-01 to 09, AS-PHA-01 to 05 | 55 |
| Finance and accounting | RF-FIN-01 to 18 | 51 |
| Supply chain | IO-SUP-01 to 09 | 33 |
| Reporting and analytics | IG-ANL-01 to 09 | 23 |
| Configuration and terminology | 10 foundation modules (DF-PLT, DF-DLE) | 27 |
| Integration and platform | 16 foundation modules (DF-PLT, DF-INT, DF-DLE, DF-AIS) | 50 |
| **Total** | **163 modules** | **471** |

Bahmni's code was examined as published in late 2026: the user interface, the server, the newer inpatient module, the operating theater module, appointments, decision support, the OpenELIS laboratory system, the imaging (PACS) link, the Odoo modules for billing, pharmacy, accounting, purchasing and stores, Crater (Bahmni Lite's billing), the reports service, data warehouse and dashboards, the Form Builder and configuration packages, the SMS service and operations scripts, and the Docker setups that define Bahmni Lite and Bahmni Standard. Bahmni Lite was also run locally with a synthetic patient to capture screens.

## 3. Results

Each Elevate capability was rated **Has** (clear evidence, as shipped), **Partial** (part of it, only through configuration, only in Bahmni Standard, or an add-on), **No** (no evidence after a search), or **Unclear** (needs a running system to decide). The rating is strict: an Elevate capability often bundles several requirements, such as working offline, an approval or a split between payers, and missing any of them makes it Partial.

| Area | Capabilities | Has | Partial | No | Unclear |
|---|---|---|---|---|---|
| Registration, records and billing | 80 | 0 | 38 | 41 | 1 |
| Clinical record, outpatients and emergency | 88 | 8 | 38 | 40 | 2 |
| Wards and theater | 64 | 0 | 26 | 38 | 0 |
| Laboratory, imaging and pharmacy | 55 | 1 | 32 | 19 | 3 |
| Finance and accounting | 51 | 3 | 34 | 14 | 0 |
| Supply chain | 33 | 4 | 22 | 7 | 0 |
| Reporting and analytics | 23 | 0 | 10 | 13 | 0 |
| Configuration and terminology | 27 | 3 | 13 | 11 | 0 |
| Integration and platform | 50 | 1 | 18 | 30 | 1 |
| **Total** | **471** | **20** | **231** | **213** | **7** |

About half of Elevate's capabilities in these areas are partly present in Bahmni, and about half are absent. Very few (20 of 471) are fully present as Elevate describes them.

## 4. Where Bahmni Is Strong

- **Outpatient and general consultations:** a configurable patient dashboard, clinical forms built without code, coded diagnoses, prescribing with weight-based doses, order sets, and lab, radiology and procedure orders.
- **Registration:** hospital numbers, extra identifiers, estimated birth dates, photos, relationships, an address hierarchy and a registration card.
- **Wards:** admission, transfer and discharge against a bed map. In Bahmni Standard, a newer inpatient module adds a medicine chart, nursing tasks by shift, as-needed doses and fluid balance.
- **Laboratory, in Bahmni Standard:** sample numbers and labels, worklists, results with ranges and abnormal flags, required validation, and results flowing to the chart.
- **Radiology and pharmacy, in Bahmni Standard:** orders to the image archive, with images opening from the chart; dispensing with batch and expiry tracking; stock across stores.
- **Clinical vocabulary:** Bahmni already uses the CIEL dictionary from Open Concept Lab as its base (the June 2026 release in Lite, July 2024 in Standard), confirming CIEL as a workable choice for Elevate.
- **Form Builder:** a mature no-code designer with versions, publishing, permissions, translations and conditions.
- **Billing from clinical activity:** orders flow into bills automatically, a pattern worth studying.
- **Operations on one hospital server,** with optional services switched on by profile, and upgrades that re-apply configuration automatically.
- **Proven in use** in hospitals in Asia and Africa, actively maintained (several components changed in November and December 2026), and a registered digital public good.

## 5. Where Elevate Goes Further

- **Insurance:** Bahmni has no payer records, eligibility checks, pre-authorization, claims, denials, insurer prices or bill splitting.
- **Money:** no mobile money; discounts without approval limits or a link to a charity fund; bed days and visit fees not charged automatically, and unpriced items silently skipped.
- **Emergency department:** no triage scale, emergency board, unidentified-patient flow, resuscitation record, ambulance handover or mass-casualty mode.
- **Bedside safety:** no wristband scan, no allergy block on a dose (allergies are displayed only), no second-nurse check for high-risk medicines, no early warning scores, and no shift handover.
- **Theater safety:** scheduling only, with no WHO surgical safety checklist, anesthesia record or recovery room. The theater module was last changed in May 2024.
- **Laboratory safety and specialties:** no critical-value alerts, quality control or turnaround reporting; no blood bank; almost no microbiology.
- **Pharmacy controls:** no pharmacist review queue, controlled-drugs register or antibiotic stewardship.
- **Decision support:** an optional add-on that checks drug interactions and dose limits but not allergies or pregnancy.
- **Finance:** Bahmni is patient billing on a general ERP (Odoo), not hospital finance. The default install has a ledger but almost no accounting reports (they are in Odoo's paid edition or optional third-party add-ons), and nothing for budgets, assets, donor funds, payroll, close or church reporting. **Bahmni's accounting add-on appears to disable Odoo's check that journal entries balance** (bahmni_account/models/account_invoice.py), which should be tested in a running system before any Bahmni ledger is trusted. There is no link to SunPlus or another ledger.
- **Supply chain:** generic Odoo configured for a pharmacy, in Bahmni Standard only. No ward requisitions, recall workflow, donated goods, program stock or forecasting; the laboratory's reagent inventory is switched off.
- **Reporting and analytics:** a capable toolkit for people who write database queries, optional and off by default, with no government-reporting pipeline, outbreak alerts, board packs, mission measures, network comparisons or prediction. Privacy controls are coarse: the data warehouse keeps identifiers, birth dates and map coordinates.
- **Configuration and upgrades:** two layers of settings, with sites told to copy the configuration and build their own; no rules on who may change a setting or when; no governed release process (signed releases, safety sign-off, features off by default, rollback). Extensions are powerful but ungoverned.
- **Platform:** no consent management; an audit trail posted by the browser that an administrator can switch off; manual, unencrypted, local backups; plain-text secrets and sample passwords; little monitoring or alerting; no AI features.
- **Working offline:** none of these areas works offline; everything needs the hospital's local server.
- **Bahmni Lite versus Standard:** many of Bahmni's strengths (the laboratory, imaging archive, inpatient medicine chart and Odoo pharmacy) ship only in Bahmni Standard, a larger set of services to run and support.

## 6. What This Means for Build or Adopt

- **Adopting Bahmni would still require building most of what makes Elevate valuable to mission hospitals:** the insurance cycle, charity and approvals, emergency care, bedside and theater safety, laboratory safety, controlled drugs, and offline working.
- **Bahmni's strengths are concentrated where hospitals are most alike:** consultations, orders, registration, the laboratory and stock. These are also the areas where Elevate's catalog is most conventional.
- **Adopting would mean running several products together** (OpenMRS, OpenELIS, Odoo, an image archive) and following their communities' roadmaps.
- **Finance confirms Elevate's plan to keep financial accounting on SunPlus.** Bahmni's useful part is how clinical activity becomes a bill, which can feed SunPlus as daily summary journals.
- **Patterns worth borrowing whatever is decided:** CIEL as the clinical vocabulary, the Form Builder, Atom-feed integration with failed-event retry, service profiles by hospital size, upgrade-time migrations, the FHIR interface, and one-time-password and single sign-on login.
- **Whatever is decided, Bahmni is a valuable reference:** its features confirm many of Elevate's needs, its "extras" point to gaps worth considering (listed in each report), and its proven designs for consultations and the laboratory are worth studying.

## 7. Limits

- The comparison reads code; it does not test the running product. Each report ends with a list of findings to check in a running Bahmni.
- Some components were not examined: OpenMRS core, the appointments user interface, Bahmni Lite's laboratory app, reports, and the configurations that ship with each edition. A hospital's own configuration could turn some Partial or No ratings into Has.
- The ratings are strict by design, so Partial often means "close, but missing one part of Elevate's description".

## 8. The Detailed Reports

The nine detailed reports follow, one per area. Each has a table for every module with the evidence for each rating, Bahmni's extra features, a checklist for a running system, and its method and limits.
