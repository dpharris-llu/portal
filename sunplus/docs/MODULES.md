# Project Elevate module map

The full list of 175 possible modules, in 21 product areas and six product families with their status, is in [`MODULE-CATALOG.md`](MODULE-CATALOG.md). This page maps the modules in the brief to the prototype screens.

Seven modules, each with sub-areas, the main entities, the screens in the prototype, and the standards involved. A route in the **Prototype screen** column can be opened in the running app.

```mermaid
flowchart LR
  subgraph EHR["1 · EHR / clinical"]
    REG[Registration & MPI] --> OPD[Outpatient]
    REG --> ER[Emergency]
    OPD --> ORD[Orders & results]
    ER --> ADT[Admission, transfer,<br/>discharge & beds]
    ADT --> NUR[Nursing & MAR]
    ADT --> MAT[Maternity]
    ADT --> OT[Operating room]
    ORD --> LAB[Laboratory]
    ORD --> RX[Pharmacy]
    ORD --> RAD[Radiology]
    REG --> LIFE[Lifestyle medicine]
    REG --> CHAP[Chaplaincy]
    REG --> OUT[Outreach & mHealth]
    REG --> TELE[Telemedicine]
  end
  subgraph PA["2 · Patient accounting"]
    CHG[Charges] --> ACC[Patient accounts] --> CASH[Cashier]
    ACC --> CLM[Claims]
  end
  subgraph FIN["3 · Financial accounting"]
    GL[General ledger] --- APAR[AP / AR / bank]
    GL --- FX[Currencies]
    GL --- BUD[Budget]
  end
  MM["4 · Materials"]
  FA["5 · Fixed assets"]
  HRM["6 · HR"]
  AN["7 · Analytics & reports"]
  ORD -- ChargeCaptured --> CHG
  RX -- ChargeCaptured --> CHG
  CASH -- PaymentReceived --> GL
  CLM -- ClaimSettled --> GL
  MM -- StockIssued / GoodsReceived --> GL
  RX -- StockIssued --> MM
  FA -- DepreciationRun --> GL
  EHR -- EncounterClosed --> AN
  PA --> AN
  FIN --> AN
```

---

## 1. EHR / clinical

| Area | Main entities | Prototype screen | Standards and notes |
|---|---|---|---|
| Registration and master patient index | Patient, Identifier, Coverage, Consent, RelatedPerson | `/patients/`, `/patients/register/` | Duplicate scoring on name, birth date, phone and national ID; merge/unmerge; consent at registration (GDPR). FHIR Patient, Consent. |
| Patient chart | Condition, AllergyIntolerance, Observation, Encounter, DocumentReference | `/patients/chart/?id=…` | Problem list coded in ICD-10; per-record access log. |
| Outpatient | Appointment, Encounter, queue ticket | `/opd/`, `/opd/consult/` | SOAP note, ICD-10 diagnosis, orders, automatic charges. |
| Emergency | Encounter (emergency class), triage | `/emergency/` | South African Triage Scale-style colors and target times; quick registration of unidentified patients. |
| Admission, discharge, transfer (ADT) and beds | Encounter (inpatient), Location (ward/room/bed), bed status | `/wards/` | Bed board: occupied, free, cleaning, blocked. |
| Nursing documentation | Observation (vitals), MedicationAdministration, CarePlan, nursing note | `/nursing/` | Early-warning score (NEWS2-style); medication administration record (MAR); handover summary. |
| Maternity | Pregnancy episode, labor observations, delivery, newborn | `/maternity/` | Partograph with alert and action lines (WHO); APGAR; postpartum hemorrhage (PPH) watch. |
| Operating room | Procedure, operating room booking, checklist | `/theatre/` | WHO Surgical Safety Checklist (sign in, time out, sign out). |
| Orders and results | ServiceRequest, Specimen, DiagnosticReport, Observation | `/lab/`, `/radiology/` | LOINC codes; critical-value alerts; result verification. |
| Laboratory | Specimen, worklist, analyzer results | `/lab/` | HL7 v2 / ASTM from analyzers. |
| Pharmacy | MedicationRequest, MedicationDispense, stock batch | `/pharmacy/` | Allergy hard stops; first-expiry-first-out (FEFO); WHO Essential Medicines List. |
| Radiology | ImagingStudy, DiagnosticReport | `/radiology/` | Orthanc PACS; DICOMweb viewer integration point. |
| Lifestyle medicine | Program enrollment, CarePlan, Goal | `/lifestyle/` | Built on the eight NEWSTART principles; outcome trends. Distinctive to Adventist healthcare. |
| Chaplaincy / spiritual care | Referral, visit, spiritual-needs screening | `/chaplaincy/` | Consent-gated; FICA-style screening; respectful of every faith. |
| Community outreach / mobile health | Outreach camp, screening, referral | `/outreach/` | Captured offline on tablets; synced later. |
| Telemedicine | Teleconsultation, referral, store-and-forward media | `/telemedicine/` | Audio-only and store-and-forward modes for low bandwidth. |

## 2. Patient accounting

| Area | Main entities | Prototype screen | Notes |
|---|---|---|---|
| Charges and patient accounts | Account, ChargeItem, Invoice, deposit | `/billing/` | Charges in any currency with a base equivalent; VAT and exemptions per line; payer split (national insurer, HMO, corporate, patient); senior/PWD discount (Philippines); charity and write-offs with approval. |
| Cashier | Payment, receipt, shift | `/cashier/` | Cash, card, mobile money (GCash, M-Pesa, Orange Money), bank; numbered receipts; shift reconciliation per currency. |
| Claims and collections | Claim, ClaimResponse, aging | `/claims/` | PhilHealth eClaims, SHA, CMU adapters; validation before submission; queues when offline; aging and denials. |

## 3. Financial accounting

| Area | Main entities | Prototype screen | Notes |
|---|---|---|---|
| General ledger | Account, journal, period | `/finance/ledger/` | IFRS chart of accounts, including restricted funds (denominational and donor); balanced journals only; period close. |
| Payables, receivables, cash and bank | Supplier invoice, payer balance, bank account, statement line | `/finance/payables/` | Three-way match (PO, receipt, invoice); aging; bank reconciliation. |
| Currencies | Currency, exchange rate, revaluation | `/finance/currency/` | IAS 21 month-end revaluation. |
| Budgeting | Budget line, version, approval | `/finance/budget/` | Budget versus actual by department and account; capital budget. |

## 4. Materials management

| Area | Main entities | Prototype screen | Notes |
|---|---|---|---|
| Inventory, stores, purchasing, suppliers | Item, store, stock movement, requisition, purchase order, goods received note, supplier | `/materials/` | Stock is stored as movements; reorder levels; imports in foreign currency. |

## 5. Fixed assets

| Area | Main entities | Prototype screen | Notes |
|---|---|---|---|
| Asset register and depreciation | Asset, category, depreciation run | `/assets/` | IAS 16, straight-line; donated assets flagged. |
| Biomedical maintenance | Maintenance plan, work order, service contract | `/assets/` | Preventive maintenance schedule; breakdown work orders. |

## 6. Human resources (payroll out of scope)

| Area | Main entities | Prototype screen | Notes |
|---|---|---|---|
| Staff records, credentials, scheduling, leave | Staff, credential, roster, shift, leave | `/hr/` | License and BLS expiry tracking per country; roster coverage per shift. |

## 7. Analytics and reporting

| Area | Main entities | Prototype screen | Notes |
|---|---|---|---|
| KPI dashboards | Metric, period | `/analytics/` | For administrators and the board of each hospital. No cross-hospital roll-up. |
| Government reports | Report definition, dataset, submission | `/reports/` | DOH, PIDSR (Philippines); DHIS2 datasets such as MOH 705 (Kenya) and SNIS (Côte d'Ivoire). |

## Cross-cutting system screens

| Screen | Route | Shows |
|---|---|---|
| Dashboard | `/` | Role shortcuts, site profile, a guided tour |
| Sync & offline | `/sync/` | Two-tier connectivity, outbox, conflict example, merge rules |
| Privacy & audit | `/privacy/` | Audit trail, data-subject requests, consent rates, retention |
| FHIR interoperability | `/interop/` | Resource mapping, connections, a live FHIR bundle |
| Settings | `/settings/` | Site, languages and translation coverage, currencies and tax, modules, role matrix |
| Billing rules | `/settings/billing/` | The four configuration layers; the country pack's billing pipeline (locked) and the hospital's contracts (editable) with a live preview, charity approval limit and version history. See `ARCHITECTURE.md` §6. |
