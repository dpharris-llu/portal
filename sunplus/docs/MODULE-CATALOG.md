# Project Elevate: module catalogue

A full list of the modules a hospital information system can include, grouped into **product areas** that each have one product owner. This is the planning backlog for Elevate: it shows what the prototype already has, what the brief puts in scope, and what could come later.

**Legend.** ● in the prototype now · ○ in scope (from the brief) but not yet prototyped · ◇ possible later, or for some hospitals only.

The **Adventist** column marks modules that matter especially to Adventist mission hospitals.

---

## 1. Patient access and records

| Module | What it does | Status |
|---|---|---|
| Registration and master patient index | One record per person; duplicate detection, merge and unmerge; consent at registration | ● |
| Appointments and queues | Clinic schedules, booking, walk-in queues, call-next, SMS reminders | ● queues · ○ booking |
| Referrals | Incoming and outgoing referrals, referral letters, feedback to the referrer | ○ |
| Pre-admission and bed booking | Planned admissions, deposits, bed reservation | ○ |
| Health information management | Chart tracking, record requests, release of information, retention and destruction | ○ |
| Clinical coding | ICD-10 coding workbench, coding queues, coder productivity | ○ |
| Document scanning | Scanned forms and outside records attached to the chart | ○ |
| National ID and insurer lookup | Verify identity and insurance membership online when connected | ◇ |
| Patient portal and app | Results, appointments, bills and payments for patients | ◇ |
| Visitor management | Visitor passes and visiting rules, e.g. for isolation wards | ◇ |

## 2. Clinical care (electronic health record)

| Module | What it does | Status |
|---|---|---|
| Outpatient clinic | Consultation notes, order sets, prescriptions, charges | ● |
| Emergency and triage | Triage scale, emergency board, unidentified patients, disposition | ● |
| Admission, transfer, discharge and beds | Bed board, admissions, transfers, discharges | ● |
| Clinical documentation | Notes, templates, structured forms per specialty | ● basic · ○ form designer |
| Orders (CPOE) | Lab, imaging, medicine, diet and nursing orders | ● basic |
| Results review | Acknowledging results, flagging abnormal and critical values | ○ |
| Clinical decision support | Allergy, interaction and dose-range checks, reminders, alerts | ● allergy · ○ the rest |
| Problems, allergies and immunisations | The patient's lasting clinical summary | ● |
| Care plans and clinical pathways | Standard pathways, e.g. pneumonia or stroke | ○ |
| Nursing documentation and medication record | Observations, early-warning scores, medication administration, handover | ● |
| Maternity | Antenatal care, labour and partograph, delivery, postnatal care | ● |
| Neonatal care | Newborn records, neonatal unit charting, kangaroo care | ◇ |
| Paediatrics and growth | WHO growth charts, nutrition screening (MUAC), developmental milestones | ○ |
| Immunisation | National immunisation schedule, reminders, reports | ○ |
| Operating theatre | Scheduling, WHO surgical safety checklist, case status | ● |
| Anaesthesia record | Pre-operative assessment, intra-operative chart, recovery | ○ |
| Sterile supplies (CSSD) | Instrument set tracking and sterilisation records | ◇ |
| Intensive care | Hourly charting, ventilator and infusion records | ◇ |
| Dialysis | Sessions, machines, access, outcomes | ◇ |
| Oncology | Chemotherapy protocols and dose calculation | ◇ |
| Mental health | Assessments, involuntary-admission legal forms, therapy notes | ◇ |
| Dental | Dental chart, procedures, imaging | ◇ |
| Eye care | Visual acuity, refraction, cataract surgery outcomes | ◇ |
| Physiotherapy and rehabilitation | Assessments, treatment plans, sessions | ◇ |
| Dietetics and nutrition | Therapeutic diets, diet orders to the kitchen, nutrition counselling | ○ |
| Infection prevention and control | Surveillance, isolation flags, outbreak tracking, hand-hygiene audits | ○ |
| Chronic disease programmes | HIV treatment, TB treatment, hypertension and diabetes follow-up | ○ |
| Discharge planning and summaries | Discharge checklist, summary, follow-up appointments | ○ |
| Death and mortuary | Death records, cause of death (ICD-10), body tracking, certificates | ○ |
| Telemedicine | Teleconsultations, specialist referral, store-and-forward images | ● |
| Home-based and palliative care | Home visits, symptom control, family support | ◇ |

## 3. Diagnostics and pharmacy

| Module | What it does | Status |
|---|---|---|
| Laboratory | Specimens, worklists, results, verification, LOINC codes | ● |
| Lab analyser interfaces | Results straight from analysers (HL7 v2, ASTM) | ○ |
| Microbiology | Cultures, sensitivities, antimicrobial resistance reports | ◇ |
| Blood bank and transfusion | Donors, blood units, crossmatch, transfusion reactions | ○ |
| Pathology | Histology and cytology reports | ◇ |
| Radiology | Worklists, structured reports | ● |
| Imaging archive (PACS) link | Images stored in a PACS such as Orthanc, viewed from the chart | ○ |
| Pharmacy dispensing and stock | Dispensing with allergy checks, batches, expiry, first-expiry-first-out | ● |
| Formulary | The hospital's medicine list, substitutions, restrictions | ○ |
| Controlled drugs register | Legal register for controlled medicines | ○ |
| Antimicrobial stewardship | Restricted antibiotics, approvals, usage reports | ◇ |
| Point-of-care testing | Bedside test devices and results | ◇ |

## 4. Whole-person and community care

| Module | What it does | Status | Adventist |
|---|---|---|---|
| Lifestyle medicine | NEWSTART-based plans, group programmes, outcome tracking | ● | ★ |
| Chaplaincy and spiritual care | Consent-based referrals, visits, spiritual-needs screening | ● | ★ |
| Health education and wellness | Classes, cooking schools, stop-smoking programmes, health expos | ○ | ★ |
| Community outreach and mobile clinics | Camps, offline screening on tablets, referrals | ● | ★ |
| Community health workers | Household visits, follow-up lists, simple mobile forms | ◇ | |
| Mission teams and volunteers | Visiting medical teams: credentials, schedules, licences | ◇ | ★ |
| Social work and charity assessment | Means testing, assessments for charity care | ○ | ★ |

## 5. Revenue cycle (patient accounting)

| Module | What it does | Status |
|---|---|---|
| Price list and charge capture | Prices per hospital; charges created automatically from orders and care | ● |
| Patient accounts and billing | Charges, VAT, payer split, deposits, balance | ● |
| Billing rules and contracts | Country packs plus each hospital's contracts, versioned | ● |
| Cashier and receipts | Payments in several currencies, numbered receipts, shift close | ● |
| Mobile money | GCash, M-Pesa, Orange Money integrations | ○ |
| Eligibility and pre-authorisation | Check coverage and get insurer approval before treatment | ○ |
| Claims | National insurer and private claims, validation, batch submission | ● |
| Denials and collections | Follow-up of denied claims and unpaid balances, ageing | ● basic · ○ workflow |
| Packages | Fixed-price packages, e.g. normal delivery or caesarean | ○ |
| Corporate and employer accounts | Credit limits, monthly statements | ○ |
| Charity, discounts and write-offs | Discount rules, charity approvals with limits | ● |

## 6. Finance

| Module | What it does | Status |
|---|---|---|
| General ledger | IFRS chart of accounts, journals, period close | ● |
| Payables | Supplier invoices, three-way match, payment runs | ● |
| Receivables | Payer balances and ageing | ● |
| Cash and bank | Bank accounts in several currencies, reconciliation | ● |
| Currencies | Exchange rates and month-end revaluation (IAS 21) | ● |
| Budgeting | Operating and capital budgets, budget versus actual | ● |
| Restricted and donor funds | Fund accounting for donor and denominational gifts | ○ |
| Grants | Grant budgets, spending, donor reports | ◇ |
| Cost accounting | Cost per department, service and patient | ○ |
| Tax returns | VAT/TVA and withholding tax returns per country | ○ |
| Financial statements | IFRS statements and board financial packs | ○ |
| Payroll | Pay, deductions and statutory payroll reports | ◇ (out of scope for now) |

## 7. Supply chain and facilities

| Module | What it does | Status |
|---|---|---|
| Inventory and stores | Stock by store, reorder levels, transfers | ● |
| Purchasing | Requisitions, purchase orders, approvals, goods received | ● |
| Suppliers | Supplier records, terms, performance | ● |
| Tenders and contracts | Quotations, tenders, supply contracts | ◇ |
| Fixed assets | Asset register, depreciation (IAS 16) | ● |
| Biomedical equipment maintenance | Preventive maintenance, work orders, service contracts | ● |
| Facilities and estates | Building maintenance requests, utilities | ○ |
| Power and water | Generator, solar and water-supply monitoring | ◇ |
| Housekeeping and laundry | Cleaning schedules, bed turnaround, linen | ◇ |
| Kitchen and food service | Patient meals from diet orders, cafeteria | ◇ |
| Transport and ambulance | Vehicles, fuel, ambulance dispatch | ◇ |
| Waste management | Medical waste tracking and disposal records | ◇ |

## 8. People (human resources)

| Module | What it does | Status |
|---|---|---|
| Staff records | Employees, contracts, departments | ● |
| Licences and credentials | Professional licences, BLS and other certificates, expiry alerts | ● |
| Medical staff privileges | What each doctor is approved to do | ○ |
| Rosters | Shift schedules and coverage | ● |
| Leave | Requests and approvals | ● |
| Training and continuing education | Courses, attendance, continuing professional development records | ○ |
| Recruitment | Vacancies, applicants, onboarding | ◇ |
| Performance appraisal | Goals and reviews | ◇ |
| Occupational health | Staff immunisations, needle-stick injuries, fitness to work | ◇ |
| Staff housing | Housing on mission compounds | ◇ |

## 9. Education and research (teaching hospitals)

| Module | What it does | Status |
|---|---|---|
| Medical and nursing education | Students, rotations, logbooks, assessments | ◇ |
| Research and trials | Studies, ethics approvals, research consent, de-identified data extracts | ◇ |

## 10. Quality, safety and governance

| Module | What it does | Status |
|---|---|---|
| Incident reporting | Adverse events and near misses, investigation, learning | ○ |
| Patient feedback and complaints | Surveys, complaints, response tracking | ○ |
| Quality indicators and accreditation | Indicators and evidence for PhilHealth accreditation, SafeCare, JCI | ○ |
| Morbidity and mortality reviews | Case reviews and actions | ◇ |
| Policies and documents | Version-controlled policies and procedures | ◇ |
| Risk register | Organisational risks and mitigations | ◇ |

## 11. Analytics and reporting

| Module | What it does | Status |
|---|---|---|
| KPI dashboards | Indicators for administrators and the board | ● |
| Government reports | DOH and PIDSR (Philippines), DHIS2 datasets (Africa) | ● |
| Disease surveillance | Notifiable-disease alerts | ● within reports |
| Report builder and data warehouse | Ad-hoc reports and exports | ○ |
| Board reporting | Monthly board pack | ○ |

## 12. Platform (shared by every module)

| Module | What it does | Status |
|---|---|---|
| Sign-in, roles and permissions | Accounts, roles, access control, break-the-glass | ● |
| Audit and privacy | Audit trail, consent, data-subject requests, retention | ● |
| Offline sync | Device outbox, merge rules, hospital server sync | ● |
| Interoperability | FHIR R4 API, HL7 v2 and DICOM gateways, insurer and government adapters | ● FHIR export |
| Terminology | ICD-10, LOINC, medicine codes, translations of codes | ● basic |
| Configuration | Country packs, hospital settings, versions | ● billing |
| Form and workflow designer | Forms (FHIR Questionnaire), order sets, workflow steps | ○ |
| Notifications | SMS, e-mail and messaging-app reminders and alerts | ○ |
| Printing, labels and barcodes | Wristbands, specimen labels, receipts, documents | ○ |
| Languages and translation | Message catalogues, translation workflow, coverage | ● |
| Backup and monitoring | Backups, restore drills, system health | ○ |
| Master data | Shared lists: departments, locations, items, services | ○ |
| Mobile apps | Tablet and phone apps for wards and outreach | ◇ |

---

## Counts

| | ● In prototype | ○ In scope | ◇ Later | Total |
|---|---|---|---|---|
| Modules | 51 (some partial) | 43 | 37 | 131 |

Not every hospital needs every module. A 12-bed clinic might run 20; a teaching hospital most of the ● and ○ modules. Each hospital switches modules on in its settings.
