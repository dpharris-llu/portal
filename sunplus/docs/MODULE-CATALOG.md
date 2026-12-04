# Project Elevate: module catalog

The planning backlog for Elevate: every module a hospital information system can include, organized in a five-level product hierarchy and evaluated against five institutional archetypes.

## Product hierarchy

| Level | What it is | Example |
|---|---|---|
| **Family** | A group of related product areas, with one lead owner at the start | Clinical |
| **Product area** | A product with its own product owner and backlog | Inpatient care |
| **Module** | A unit a hospital switches on or off | Nursing care |
| **Capability** | Something the module lets staff do | Medication administration |
| **Feature** | A specific way of doing it, which can differ by archetype | Barcode verification |

Two hospitals may need the same product area and module but different capabilities and features. Archetypes mostly differ at the **capability and feature** levels, so the catalog below lists modules (and names their main capabilities), and the archetype columns show each module's default. Feature-level defaults are worked out module by module as each is built; the medication example below is the first.

## Institutional archetypes

| | Archetype | Typical scope | Demo site in the prototype |
|---|---|---|---|
| **A** | Rural clinic | Primary care, basic diagnostics, dispensing, maternal health, community outreach | Bel-Air clinic, Bouaké, Côte d'Ivoire (12 beds) |
| **B** | Small mission hospital | Ambulatory and basic inpatient care, maternity, emergency, laboratory, pharmacy, basic surgery | Hope Valley, Kisii, Kenya (90 beds) |
| **C** | Regional hospital | Several specialties, inpatient departments, surgery, advanced diagnostics, full business operations | Lakeside Regional, Kisumu, Kenya (200 beds) |
| **D** | Urban tertiary hospital | Complex and specialized care, intensive care, sophisticated revenue cycle, advanced operations | Sunrise, Manila, Philippines (320 beds; the pilot's profile) |
| **E** | Academic medical center | Tertiary care with health professions education, clinical research and advanced analytics | Lighthouse, Cebu, Philippines (600 beds) |

The archetype sets a site's **default** modules, capabilities and features; a hospital can adjust them in its settings. Two further site attributes are kept separate from the archetype, because they drive deployment and support rather than scope: **connectivity** (reliable, intermittent, rarely connected) and **local IT capacity** (on-site team, one technician, none). An urban hospital can have worse connectivity than a rural clinic elsewhere.

**Status column.** ● in the prototype now · ○ in scope (from the brief) but not yet prototyped · ◇ possible later, or for some hospitals only. ★ especially important for Adventist mission hospitals.

**Archetype columns.** ● core, switched on by default · ◐ simplified version · ○ optional · — not typical.

## Evaluating a module against the archetypes

Each product owner answers these questions for every module, for each archetype, before it is built:

| Question | Why it matters |
|---|---|
| Default on or off? | Sets the archetype columns below |
| Simplified mode needed? | A rural clinic needs a simpler workflow, not the full module with fields hidden |
| Minimum hardware and connectivity? | Whether it works on one laptop, offline, on solar power |
| Training per user (hours)? | Drives implementation effort and cost |
| Roles needed to run it? | A clinic may have no pharmacist, accountant or biomedical technician |
| Which features differ by archetype? | Where progressive sophistication happens (see the example) |

## Worked example: Nursing care → Medication administration

| Feature | A | B | C | D | E | Notes |
|---|:-:|:-:|:-:|:-:|:-:|---|
| Medication administration record (given, held, refused) | ● | ● | ● | ● | ● | Works offline on one device. **In the prototype.** |
| Allergy hard stop | ● | ● | ● | ● | ● | Safety rule locked in the core. **In the prototype.** |
| Undo a mistaken entry (recorded as a correction) | ● | ● | ● | ● | ● | **In the prototype.** |
| Second-nurse check for high-risk medicines | ○ | ● | ● | ● | ● | A clinic may have only one nurse on duty. **In the prototype.** |
| Barcode verification (wristband and medicine) | — | ○ | ○ | ● | ● | Needs printers, scanners and labeled stock. **In the prototype for D and E**, with a "scanner not working" override that is flagged in the audit trail. |
| Complex medication protocols (insulin infusion, chemotherapy) | — | — | ○ | ● | ● | Needs a pharmacist and protocol governance |
| Smart infusion pump integration | — | — | — | ○ | ● | Needs compatible pumps and a device gateway |
| Automated dispensing cabinets | — | — | — | ○ | ○ | Needs cabinets and a supplier integration |

---

## Clinical family

### 1. Patient access and records

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Registration and master patient index | One record per person; duplicate detection, merge and unmerge; consent at registration | ● | ● | ● | ● | ● | ● |
| Patient appointments | Clinic schedules, booking, reminders by SMS | ○ | ◐ | ● | ● | ● | ● |
| Referrals | Incoming and outgoing referrals, referral letters, feedback to the referrer | ○ | ● | ● | ● | ● | ● |
| Health information management | Chart tracking, record requests, release of information, retention and destruction | ○ | ◐ | ● | ● | ● | ● |
| Clinical coding | ICD-10 coding workbench, coding queues | ○ | — | ○ | ● | ● | ● |
| Document scanning | Scanned forms and outside records attached to the chart | ○ | ○ | ● | ● | ● | ● |
| National ID and insurer lookup | Verify identity and membership online when connected | ◇ | — | — | ○ | ○ | ○ |
| Patient portal and app | Results, appointments, bills and payments for patients | ◇ | — | — | ○ | ● | ● |
| Visitor management | Visitor passes and visiting rules, e.g. for isolation wards | ◇ | — | — | ○ | ● | ● |

### 2. Clinical record (shared by all care settings)

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Clinical documentation | Notes, templates, structured forms per specialty | ● basic · ○ form designer | ● | ● | ● | ● | ● |
| Orders | Lab, imaging, medicine, diet and nursing orders, order sets | ● | ◐ | ● | ● | ● | ● |
| Results review | Acknowledging results, abnormal and critical values | ○ | ◐ | ● | ● | ● | ● |
| Clinical decision support | Allergy, interaction and dose-range checks, reminders, alerts | ● allergy · ○ the rest | ◐ | ◐ | ● | ● | ● |
| Problems, allergies and medicines list | The patient's lasting clinical summary | ● | ● | ● | ● | ● | ● |
| Care plans and clinical pathways | Standard pathways, e.g. pneumonia or stroke | ○ | — | ○ | ● | ● | ● |
| Restricted records | Extra protection for staff-as-patients and sensitive records; reason required, every view audited | ○ | ○ | ● | ● | ● | ● |

### 3. Ambulatory care

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Outpatient clinics | Queues, consultations, order sets, prescriptions, charges | ● | ● | ● | ● | ● | ● |
| Specialty clinics | Dental, eye care, physiotherapy, mental health, dialysis sessions | ◇ | — | ○ | ● | ● | ● |
| Chronic disease programs | HIV treatment, TB treatment, hypertension and diabetes follow-up | ○ | ● | ● | ● | ● | ● |
| Day procedures | Minor procedures and day cases without admission | ◇ | — | ○ | ● | ● | ● |
| Telemedicine | Teleconsultations, specialist referral, store-and-forward images | ● | ● | ● | ● | ● | ● |

### 4. Emergency care

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Triage | Triage scale, target times, re-triage | ● | ◐ | ● | ● | ● | ● |
| Emergency department board | Live board by triage category, time in department, disposition | ● | — | ● | ● | ● | ● |
| Unidentified patients | Quick registration and later identity merge | ● | ○ | ● | ● | ● | ● |
| Resuscitation record | Time-stamped events, medicines and procedures during resuscitation | ○ | — | ○ | ● | ● | ● |
| Pre-hospital handover | Ambulance arrival notice and handover | ◇ | — | — | ○ | ● | ● |
| Mass-casualty mode | Simplified registration and tracking for disasters | ◇ | — | ○ | ● | ● | ● |
| Emergency observation | Short-stay observation before admit or discharge | ○ | — | ○ | ● | ● | ● |

### 5. Inpatient care

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Bed management | Bed board, bed status, transfers, isolation, discharge-today list | ● | ○ | ● | ● | ● | ● |
| Admission, transfer and discharge | Admissions, internal transfers, discharges with Undo | ● | ○ | ● | ● | ● | ● |
| Nursing documentation | Observations, early-warning scores, nursing notes, handover | ● | ○ | ● | ● | ● | ● |
| Medication administration record | Scheduled doses, double checks for high-risk medicines, Undo | ● | ○ | ● | ● | ● | ● |
| Intensive care | Hourly charting, ventilator and infusion records | ◇ | — | — | ○ | ● | ● |
| Discharge planning and summaries | Checklist, summary, follow-up appointments | ○ | ○ | ● | ● | ● | ● |
| Dietetics and nutrition | Therapeutic diets, diet orders to the kitchen | ○ | — | ○ | ● | ● | ● |
| Palliative care | Symptom control, family support, end-of-life planning | ◇ | ○ | ○ | ○ | ● | ● |
| Death and mortuary | Death records, cause of death (ICD-10), body tracking, certificates | ○ | ◐ | ● | ● | ● | ● |

### 6. Perioperative care

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Operating room scheduling | Lists by room and day, case status | ● | — | ◐ | ● | ● | ● |
| WHO Surgical Safety Checklist | Sign in, time out, sign out | ● | — | ● | ● | ● | ● |
| Anesthesia record | Pre-operative assessment, intra-operative chart, recovery | ○ | — | ◐ | ● | ● | ● |
| Recovery room | Post-anesthesia observations and discharge criteria | ○ | — | ◐ | ● | ● | ● |
| Sterile supplies (CSSD) | Instrument set tracking and sterilization records | ◇ | — | ○ | ● | ● | ● |

### 7. Maternal and child health

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Antenatal care | Visits, risk screening, ultrasound, education | ● counts · ○ visits | ● | ● | ● | ● | ● |
| Labor and delivery | Labor board, partograph, delivery record | ● | ● | ● | ● | ● | ● |
| Postnatal care | Mother and baby checks, family planning | ○ | ● | ● | ● | ● | ● |
| Newborn and neonatal care | Newborn registration, neonatal unit charting, kangaroo care | ● registration · ◇ unit | ◐ | ● | ● | ● | ● |
| Pediatrics and growth | WHO growth charts, nutrition screening (MUAC), milestones | ○ | ● | ● | ● | ● | ● |
| Immunization | National schedule, reminders, reports | ○ | ● | ● | ● | ● | ● |

### 8. Diagnostics

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Laboratory | Specimens, worklists, results, verification, LOINC codes | ● | ◐ | ● | ● | ● | ● |
| Lab analyzer interfaces | Results straight from analyzers (HL7 v2, ASTM) | ○ | — | ○ | ● | ● | ● |
| Microbiology | Cultures, sensitivities, antimicrobial resistance reports | ◇ | — | — | ○ | ● | ● |
| Blood bank and transfusion | Donors, blood units, crossmatch, transfusion reactions | ○ | — | ◐ | ● | ● | ● |
| Pathology | Histology and cytology reports | ◇ | — | — | ○ | ● | ● |
| Radiology | Worklists, structured reports | ● | — | ● | ● | ● | ● |
| Imaging archive (PACS) link | Images in a PACS such as Orthanc, viewed from the chart | ○ | — | ○ | ● | ● | ● |
| Point-of-care testing | Bedside test devices and results | ◇ | ● | ● | ● | ● | ● |

### 9. Pharmacy

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Dispensing | Prescriptions to dispense, allergy hard stops, labels | ● | ● | ● | ● | ● | ● |
| Pharmacy stock | Batches, expiry, first-expiry-first-out, reorder levels | ● | ● | ● | ● | ● | ● |
| Formulary | The hospital's medicine list, substitutions, restrictions | ○ | ◐ | ● | ● | ● | ● |
| Controlled drugs register | Legal register for controlled medicines | ○ | ◐ | ● | ● | ● | ● |
| Antimicrobial stewardship | Restricted antibiotics, approvals, usage reports | ◇ | — | — | ○ | ● | ● |

### 10. Whole-person and community care ★

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Lifestyle medicine | NEWSTART-based plans, group programs, outcome tracking | ● ★ | ● | ● | ● | ● | ● |
| Chaplaincy and spiritual care | Consent-based referrals, visits, spiritual-needs screening | ● ★ | ● | ● | ● | ● | ● |
| Health education and wellness | Classes, cooking schools, stop-smoking programs, health expos | ○ ★ | ● | ● | ● | ● | ● |
| Community outreach and mobile clinics | Camps, offline screening on tablets, referrals | ● ★ | ● | ● | ● | ● | ● |
| Community health workers | Household visits, follow-up lists, simple mobile forms | ◇ | ● | ● | ○ | ○ | ○ |
| Home-based care | Home visits and follow-up after discharge | ◇ | ○ | ○ | ● | ● | ● |
| Social work and charity assessment | Means testing and assessment for charity care | ○ ★ | ◐ | ● | ● | ● | ● |

---

## Business family

### 11. Revenue cycle (patient accounting)

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Price list and charge capture | Prices per hospital; charges created automatically from care | ● | ● | ● | ● | ● | ● |
| Patient accounts and billing | Charges, VAT, payer split, deposits, balance | ● | ◐ | ● | ● | ● | ● |
| Billing rules and contracts | Country packs plus each hospital's contracts, versioned | ● | ◐ | ● | ● | ● | ● |
| Cashier and receipts | Payments in several currencies, numbered receipts, shift close | ● | ● | ● | ● | ● | ● |
| Mobile money | GCash, M-Pesa, Orange Money integrations | ○ | ● | ● | ● | ● | ● |
| Eligibility and pre-authorization | Check coverage and get insurer approval before treatment | ○ | — | ○ | ● | ● | ● |
| Claims | National insurer and private claims, validation, batch submission | ● | ◐ | ● | ● | ● | ● |
| Denials and collections | Denied claims and unpaid patient balances, aging, follow-up | ● basic · ○ workflow | — | ◐ | ● | ● | ● |
| Packages | Fixed-price packages, e.g. normal delivery or cesarean | ○ | — | ● | ● | ● | ● |
| Corporate and employer accounts | Credit limits, monthly statements | ○ | — | ○ | ● | ● | ● |
| Charity, discounts and write-offs | Discount rules, charity approvals with limits | ● | ● | ● | ● | ● | ● |

### 12. Finance (complete financial accounting)

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| General ledger | IFRS chart of accounts, journals, accounting periods | ● | ◐ | ● | ● | ● | ● |
| Accounts payable | Supplier invoices, three-way match, payment runs | ● | — | ● | ● | ● | ● |
| Accounts receivable (non-patient) | Insurer, employer and other balances posted from revenue cycle; aging | ● | — | ● | ● | ● | ● |
| Cash and bank | Bank accounts in several currencies, reconciliation | ● | ● | ● | ● | ● | ● |
| Petty cash and expense claims | Cash floats, staff expense claims and reimbursements | ○ | ● | ● | ● | ● | ● |
| Currencies | Exchange rates, month-end revaluation (IAS 21) | ● | — | ○ | ● | ● | ● |
| Budgeting and forecasting | Operating and capital budgets, budget versus actual, forecasts | ● budget · ○ forecast | ◐ | ● | ● | ● | ● |
| Fixed asset accounting | Capitalization, depreciation (IAS 16), disposals, revaluation | ● | — | ● | ● | ● | ● |
| Restricted and donor funds | Fund accounting for donor and denominational gifts | ○ ★ | ◐ | ● | ● | ● | ● |
| Grants | Grant budgets, spending, donor reports | ◇ | ○ | ○ | ○ | ● | ● |
| Cost accounting | Cost per department, service and patient | ○ | — | — | ○ | ● | ● |
| Tax | VAT/TVA and withholding tax returns per country | ○ | ◐ | ● | ● | ● | ● |
| Payroll journal interface | Imports payroll totals into the ledger (payroll itself is out of scope) | ○ | ◐ | ● | ● | ● | ● |
| Treasury and loans | Cash forecasting, investments, loans and repayments | ◇ | — | — | ○ | ● | ● |
| Financial close | Month-end and year-end checklist, accruals, close sign-off | ● periods · ○ checklist | ◐ | ● | ● | ● | ● |
| Financial statements and management accounts | IFRS statements, monthly management accounts, board financial pack | ○ | ◐ | ● | ● | ● | ● |
| Denominational reporting | Reports required by the union, division and General Conference | ○ ★ | ● | ● | ● | ● | ● |

### 13. Supply chain

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Item master | One catalog of items, units, pack sizes, codes | ○ | ◐ | ● | ● | ● | ● |
| Inventory and stores | Stock by store, reorder levels, stock counts | ● | ◐ | ● | ● | ● | ● |
| Requisitions and distribution | Ward and department requests, issues, transfers between stores | ● | — | ● | ● | ● | ● |
| Purchasing | Purchase orders, approvals, goods received | ● | ◐ | ● | ● | ● | ● |
| Suppliers | Supplier records, terms, performance | ● | ◐ | ● | ● | ● | ● |
| Tenders and supply contracts | Quotations, tenders, framework contracts | ◇ | — | — | ○ | ● | ● |
| Expiry and recalls | Near-expiry alerts, product recalls, destruction records | ○ | ● | ● | ● | ● | ● |
| Donated goods | Receiving and valuing donated supplies and medicines | ○ ★ | ● | ● | ● | ● | ● |

### 14. Facilities and support services

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Biomedical engineering | Equipment register, preventive maintenance, breakdown work orders, service contracts | ● | — | ○ | ● | ● | ● |
| Facilities and estates | Building maintenance requests, planned maintenance | ○ | — | ○ | ● | ● | ● |
| Power and water | Generator, solar and water-supply monitoring | ◇ | ○ | ○ | ● | ● | ● |
| Housekeeping and linen | Cleaning schedules, bed turnaround (linked to bed management), laundry | ◇ | — | ○ | ● | ● | ● |
| Food service | Patient meals from diet orders, cafeteria | ◇ | — | ○ | ○ | ● | ● |
| Transport and ambulance fleet | Vehicles, fuel, maintenance, ambulance dispatch | ◇ | ○ | ○ | ● | ● | ● |
| Waste management | Medical waste tracking and disposal records | ◇ | ◐ | ● | ● | ● | ● |
| Security and access | Badges, access control, incident logs | ◇ | — | — | ○ | ● | ● |
| Space and rooms | Rooms and spaces, bookings for meeting and teaching rooms | ◇ | — | — | ○ | ● | ● |

---

## People and learning family

### 15. Human resources

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Staff records | Employees, contracts, departments (separate from patient records) | ● | ● | ● | ● | ● | ● |
| Licenses and credentials | Professional licenses, certificates, expiry alerts | ● | ● | ● | ● | ● | ● |
| Medical staff privileges | What each doctor is approved to do | ○ | — | ○ | ● | ● | ● |
| Workforce scheduling | Duty rosters, on-call, shift coverage, swaps | ● | ◐ | ● | ● | ● | ● |
| Time and attendance | Clock-in, overtime, absence | ○ | — | ○ | ● | ● | ● |
| Leave | Requests and approvals | ● | ◐ | ● | ● | ● | ● |
| Recruitment and onboarding | Vacancies, applicants, orientation | ◇ | — | ○ | ○ | ● | ● |
| Performance appraisal | Goals and reviews | ◇ | — | ○ | ● | ● | ● |
| Occupational health | Staff immunizations, needle-stick injuries, fitness to work | ◇ | — | ○ | ● | ● | ● |
| Volunteers and mission teams | Visiting medical teams and volunteers: credentials, schedules, licenses | ◇ ★ | ○ | ● | ● | ● | ● |
| Staff housing | Housing on mission compounds | ◇ ★ | ○ | ● | ● | ○ | ○ |
| Payroll | Pay, deductions and statutory payroll reports | ◇ (out of scope for now) | ○ | ○ | ○ | ○ | ○ |

### 16. Education

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Students and rotations | Medical, nursing and allied health students, placements, supervisors | ◇ | — | ○ | ○ | ● | ● |
| Competencies and logbooks | Procedures logged, competencies signed off | ◇ | — | ○ | ○ | ○ | ● |
| Continuing professional development | Courses, attendance, CPD credits (completions also recorded in HR) | ○ | ◐ | ● | ● | ● | ● |
| Simulation and skills training | Skills lab sessions and assessments | ◇ | — | — | — | ○ | ● |
| Library and learning resources | E-learning, guidelines, reference materials | ◇ | — | ○ | ○ | ● | ● |

### 17. Research

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Study register | Studies, investigators, status | ◇ | — | — | ○ | ○ | ● |
| Ethics review | Ethics committee submissions, approvals, renewals | ◇ | — | — | ○ | ○ | ● |
| Research consent | Study consent, linked to the patient's consent record | ◇ | — | — | ○ | ○ | ● |
| Research data extracts | De-identified data sets with approval and audit | ◇ | — | — | ○ | ○ | ● |
| Research grants | Research budgets and reporting (with Finance) | ◇ | — | — | ○ | ○ | ● |

---

## Quality and governance family

### 18. Quality and patient safety

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Incident reporting | Adverse events and near misses, investigation, learning | ○ | ● | ● | ● | ● | ● |
| Patient safety alerts | Alerts to staff, acknowledgment | ◇ | — | ○ | ● | ● | ● |
| Infection prevention and control | Surveillance, isolation, outbreak tracking, hand-hygiene audits | ○ | ◐ | ● | ● | ● | ● |
| Clinical audit | Audit tools, findings, actions | ◇ | — | ○ | ● | ● | ● |
| Morbidity and mortality reviews | Case reviews and actions | ◇ | — | ○ | ● | ● | ● |
| Patient feedback and complaints | Surveys, complaints, response tracking | ○ | ● | ● | ● | ● | ● |
| Quality indicators | Indicator definitions, targets, trends | ○ | ◐ | ● | ● | ● | ● |
| Accreditation | Evidence and readiness for PhilHealth accreditation, SafeCare, JCI | ○ | — | ○ | ● | ● | ● |

### 19. Governance, risk and compliance

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Board and committees | Agendas, papers, minutes, decisions, action tracking | ◇ | — | ○ | ● | ● | ● |
| Policies and documents | Version-controlled policies and procedures, staff acknowledgment | ○ | ◐ | ● | ● | ● | ● |
| Risk register | Organizational risks, owners, mitigations | ◇ | — | ○ | ● | ● | ● |
| Compliance register | Licenses, permits, inspections, statutory deadlines | ○ | ◐ | ● | ● | ● | ● |
| Contracts register | Contracts with insurers, suppliers and partners, renewal dates | ◇ | — | ○ | ● | ● | ● |
| Privacy program | Data protection officer work: data-subject requests, impact assessments, breach log | ● requests · ○ the rest | ◐ | ● | ● | ● | ● |
| Internal audit | Audit plans, findings, follow-up | ◇ | — | — | ○ | ● | ● |
| Delegation of authority | Who may approve what, and up to what amount | ○ | ◐ | ● | ● | ● | ● |
| Clinical ethics committee | Ethics consultations and decisions | ◇ | — | — | ○ | ● | ● |
| Mission integration | Mission goals, spiritual-care and community-service indicators for the board | ◇ ★ | ● | ● | ● | ● | ● |

---

## Data family

### 20. Analytics and reporting

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| KPI dashboards | Indicators for administrators and the board | ● | ◐ | ● | ● | ● | ● |
| Bed capacity dashboard | Hospital-wide occupancy and flow | ● on dashboard | — | ● | ● | ● | ● |
| Government reports | DOH and PIDSR (Philippines), DHIS2 datasets (Africa) | ● | ● | ● | ● | ● | ● |
| Disease surveillance | Notifiable-disease alerts | ● within reports | ● | ● | ● | ● | ● |
| Report builder and data warehouse | Ad-hoc reports and exports | ○ | — | ○ | ● | ● | ● |
| Board reporting | Monthly board pack | ○ | — | ○ | ● | ● | ● |

---

## Platform family

### 21. Platform (shared by every product)

| Module | What it does | Status | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| Sign-in, roles and permissions | Accounts, roles, access control, break-the-glass | ● | ● | ● | ● | ● | ● |
| Person identity | One identity linking a person's patient record and staff record, without merging them | ○ | ● | ● | ● | ● | ● |
| Audit trail | Every view and change recorded, tamper-proof | ● | ● | ● | ● | ● | ● |
| Offline sync | Device outbox, merge rules, hospital server sync | ● | ● | ● | ● | ● | ● |
| Interoperability | FHIR R4 API, HL7 v2 and DICOM gateways, insurer and government adapters | ● FHIR export | ◐ | ● | ● | ● | ● |
| Terminology | ICD-10, LOINC, medicine codes, translations of codes | ● basic | ● | ● | ● | ● | ● |
| Configuration | Country packs, hospital settings, versions | ● billing | ● | ● | ● | ● | ● |
| Scheduling engine | One engine for patient appointments, staff rosters and room bookings | ○ | ◐ | ● | ● | ● | ● |
| Form and workflow designer | Forms (FHIR Questionnaire), order sets, workflow steps | ○ | — | ○ | ● | ● | ● |
| Notifications | SMS, e-mail and messaging-app reminders and alerts | ○ | ● | ● | ● | ● | ● |
| Printing, labels and barcodes | Wristbands, specimen labels, receipts, documents | ○ | ◐ | ● | ● | ● | ● |
| Languages and translation | Message catalogs, translation workflow, coverage | ● | ● | ● | ● | ● | ● |
| Themes and accessibility | Day, Night and High contrast themes; contrast checks | ● | ● | ● | ● | ● | ● |
| Backup and monitoring | Backups, restore drills, system health | ○ | ● | ● | ● | ● | ● |
| Master data | Shared lists: departments, locations, services | ○ | ● | ● | ● | ● | ● |
| Mobile apps | Tablet and phone apps for wards and outreach | ◇ | ● | ○ | ● | ● | ● |

---

## Product families and ownership

Twenty-one product owners is too many for a small team to start with. The areas group into six families; begin with one owner per family and add owners per area as the work grows.

| Family | Product areas | First owner (suggested) |
|---|---|---|
| Clinical | 1–10 | A physician, with a nurse co-owner for inpatient and maternal care |
| Business | 11–14 | A hospital finance manager |
| People and learning | 15–17 | An HR or medical staff manager |
| Quality and governance | 18–19 | A quality and risk manager |
| Data | 20 | The analytics lead |
| Platform | 21 | The technical lead |

A **chief product owner** sets priorities across all six families.

## Counts

| | ● In prototype | ○ In scope | ◇ Later | Total |
|---|---|---|---|---|
| Modules | 63 (some partial) | 61 | 51 | 175 |

Not every hospital needs every module. A 12-bed clinic might run 20; a teaching hospital most of the ● and ○ modules. Each hospital switches modules on in its settings.
