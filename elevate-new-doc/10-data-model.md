![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Data Model

*Supporting document to Project Elevate. Draft for review. Owner: Technical.*

## 1. Purpose

This document lists the tables of Elevate's shared data model. It is the Technical team's starting point for the data architecture, not a finished design. The Technical team will review it with Product and Quality and Safety, and adopt, change or replace it.

The model has 267 tables, grouped into 20 areas. 10 of them are stubs: tables kept to show where something would fit, but not built.

The model follows HL7 FHIR R4, the international standard for exchanging health information. Each table follows a FHIR resource where one exists. The FHIR column shows the source of each table:

- **A FHIR resource name,** such as Patient or Encounter, means the table follows that FHIR R4 resource. A name with a dot, such as Patient.identifier, is a part of that resource held in its own table.
- **R5,** such as R5 InventoryItem, means the table follows a resource that exists only in the newer FHIR R5, used where R4 has nothing suitable.
- **Elevate name → a resource** means the table has Elevate's own name but maps to that FHIR resource for exchange.
- **Elevate's own,** or **Elevate,** means FHIR has no equivalent. The finance tables, for example, are Elevate's own, because FHIR has no general ledger.

The full field lists for each table are kept with the data model files in the product repository.

## 2. Principles of the Data Model

- **FHIR as the model, not the storage.** Elevate stores its data in its own relational tables. Each table maps back to its FHIR resource, so data can be exchanged in FHIR with little translation.
- **Made offline.** Records can be created on a device without a connection. Each row's identifier is made on the device, and each device holds reserved number ranges so it can issue permanent numbers offline.
- **Every row records its history.** Every table records who created and changed each row, when, on which device and at which site, with a version number used to detect conflicting changes made offline.
- **Nothing is deleted.** A mistake is corrected, never erased. Every change is kept in the audit trail.
- **Units are stored with the data.** Every measured value is stored with its unit.
- **Money is exact.** Money is stored as a whole number of the currency's smallest unit, with its currency, never as a decimal.
- **Times are checked.** Times are stored in universal time, with each site's time zone. Device clocks are checked at each sync, and a device whose clock is wrong is flagged.
- **Stubs are kept, not built.** A table whose purpose begins "Stub, not built" is out of scope. It is kept with its key fields only, to show where it would fit.

## 3. Areas

| Area | Tables | Description |
|---|---|---|
| Foundation | 14 | Organizations, places, staff, sign-in accounts, devices, the audit trail, consents, code systems, and the machinery for working offline |
| Patients and visits | 19 | The patient record, identifiers and contacts, who pays, scheduling, visits and stays, queues and alerts |
| Clinical record | 12 | Diagnoses, allergies, observations, procedures, clinical notes, care plans, immunizations and assessments |
| Orders and diagnostics | 9 | Orders, specimens, laboratory and imaging reports, critical results, tasks and blood transfusion |
| Medicines and supply | 16 | The formulary, prescribing, dispensing and administration of medicines, pharmacy stock and the controlled drugs register |
| Billing and payment | 16 | Prices, charges, patient and payer accounts, bills, payments, insurance claims, charity care and cashier shifts |
| Configuration | 4 | Settings and their versions, release installations and go-live |
| Finance | 29 | The general ledger, funds, cost centers, budgets, capital projects, fixed assets, banking and payments to suppliers |
| Quality and safety | 25 | Incidents, reviews, safety alerts, the hazard log, infection surveillance, clinical audits, complaints, quality indicators, accreditation and risks |
| People | 21 | Employment, clinical privileges, rosters, leave, staff health, visiting teams, staff housing and payroll inputs |
| Supply chain | 12 | Items other than medicines, suppliers, purchasing, tenders, contracts, recalls, donated goods and forecasting |
| Facilities and support services | 19 | Beds, medical equipment, maintenance, utilities, cleaning, portering, linen, patient meals, waste, vehicles and sterilization |
| Authorization | 11 | Access roles, restricted records, emergency access, delegated authority, disclosures and privacy |
| Community health | 15 | Households, community health workers and their visits and follow-ups, referrals, surveillance, outreach and disease registries |
| Analytics | 7 | Reports, dashboards, government submissions, board packs and data sharing between hospitals |
| Advancement | 9 | Donors, campaigns, pledges, gifts, sponsorships and reports to donors |
| Education | 7 | Student and resident placements, countersignature, competencies and required training |
| Research | 9 | Studies, ethics approvals, participants, safety reporting, protocol deviations and data requests |
| Platform services | 8 | Stored files, data exchange with outside systems, messages, notifications, printing and the AI register |
| Specialty care | 5 | Eye care and dental care: glasses and contact lens prescriptions, implants, and orders to optical and dental laboratories |
| Total | 267 | 10 of them stubs, not built |

## 4. Foundation

| Table | FHIR | Purpose |
|---|---|---|
| organization | Organization | Organizations: the institution, its departments, insurers, suppliers, employers, the church bodies it reports to |
| location | Location | Places: sites, buildings, wards, rooms, beds, clinics and stores, with bed state and the site's time zone |
| practitioner | Practitioner | Staff who provide care or services |
| practitioner_qualification | Practitioner.qualification | A staff member's licenses, registrations and certificates issued by outside bodies, with number and expiry |
| practitioner_role | PractitionerRole | What a staff member does, where and for whom |
| user_account | Elevate's own | Sign-in accounts and their roles |
| device | Device | Tablets, laptops and servers that run Elevate, with sync state and clock offset |
| audit_event | AuditEvent | Every action on a record: who, what, when, from which device (append-only) |
| consent | Consent | A patient's consents: privacy, SMS, research, procedures, spiritual care |
| code_system | CodeSystem | Code systems in use: ICD, LOINC, country and hospital lists |
| code_system_concept | CodeSystem.concept | The codes in each code system, with translations; retired codes stay readable |
| concept_map | ConceptMap | Mappings between codes (ICD-10 to ICD-11, price codes to insurer tariffs) |
| number_block | Elevate's own | Reserved number ranges held by each device, so permanent numbers can be given offline |
| sync_change | Elevate's own | The offline outbox: each change waiting to sync, and any conflict and its resolution |

## 5. Patients and visits

| Table | FHIR | Purpose |
|---|---|---|
| patient | Patient | The person receiving care: one record per person |
| patient_identifier | Patient.identifier | A patient's numbers: hospital number (Damm check digit), national ID, insurer numbers |
| patient_name | Patient.name | A patient's names, including former and alternative names |
| patient_telecom | Patient.telecom | A patient's phone numbers and email |
| patient_address | Patient.address | A patient's addresses, in the country's address structure |
| patient_contact | Patient.contact | Next of kin and emergency contacts |
| patient_link | Patient.link | Merges and unmerges of duplicate patient records, and their history |
| related_person | RelatedPerson | People who act for or accompany the patient: guardians, the person who brought them |
| coverage | Coverage | Who pays for a patient: insurer, employer, scheme or self-pay, with membership details |
| schedule | Schedule | A clinician's or service's bookable calendar |
| slot | Slot | A bookable time within a schedule |
| appointment | Appointment | A booked visit |
| encounter | Encounter | A visit or a hospital stay: outpatient, emergency or inpatient |
| encounter_participant | Encounter.participant | Staff taking part in an encounter (the care team) |
| encounter_location | Encounter.location | Where the patient was during an encounter: wards, beds, transfers |
| encounter_diagnosis | Encounter.diagnosis | The diagnoses for an encounter, with their order and coding |
| episode_of_care | EpisodeOfCare | A longer course of care across visits (a pregnancy, a chronic disease program) |
| queue_ticket | Elevate's own | A place in a queue: registration, triage, clinic, laboratory, pharmacy, cashier |
| flag | Flag | Alerts shown on a patient's record (falls risk, infection, safeguarding, billing) |

## 6. Clinical record

| Table | FHIR | Purpose |
|---|---|---|
| condition | Condition | Diagnoses and problems |
| allergy_intolerance | AllergyIntolerance | Allergies and intolerances, including the statement 'no known allergies' |
| allergy_intolerance_reaction | AllergyIntolerance.reaction | Each recorded reaction to an allergen |
| observation | Observation | Measurements and findings: vital signs, triage, scores, lab values; each value stored with its unit |
| observation_component | Observation.component | Parts of a multi-part observation (systolic and diastolic blood pressure) |
| procedure | Procedure | Procedures done to a patient, including operations |
| clinical_note | Elevate name → DocumentReference and Composition | Clinical notes and documents: consultation notes, discharge summaries, scanned documents |
| care_plan | CarePlan | A plan of care, such as a nursing plan or chronic disease plan |
| care_plan_activity | CarePlan.activity | The activities in a care plan, and their outcomes |
| immunization | Immunization | Vaccines given |
| family_member_history | FamilyMemberHistory | Health conditions in the patient's family |
| questionnaire_response | QuestionnaireResponse | Completed forms and assessments (falls risk, screening tools, charity assessment) |

## 7. Orders and diagnostics

| Table | FHIR | Purpose |
|---|---|---|
| service_request | ServiceRequest | Orders for tests, imaging and services |
| specimen | Specimen | Samples taken for the laboratory |
| diagnostic_report | DiagnosticReport | A laboratory or imaging report, held until verified |
| diagnostic_report_result | DiagnosticReport.result | Links a report to each result it contains |
| critical_result_notification | Elevate name → Communication | Who was told about a critical result, and when, with escalation |
| imaging_study | ImagingStudy | An imaging examination and its images |
| task | Task | A piece of work to do: nursing tasks, specimen recollection, follow-ups |
| biologically_derived_product | BiologicallyDerivedProduct | A unit of blood or blood product, from receipt to issue |
| transfusion | Elevate's own | A transfusion: checks, observations and any reaction |

## 8. Medicines and supply

| Table | FHIR | Purpose |
|---|---|---|
| medication | Medication | Medicines in the formulary: form, strength, and how they are supplied |
| medication_ingredient | Medication.ingredient | The active ingredients of a medicine, used for allergy and duplicate checks |
| medication_batch | Medication.batch | Batches of a medicine, with expiry and supplier |
| medication_request | MedicationRequest | A prescription or medicine order, structured (dose and unit, route, frequency, duration) |
| medication_dispense | MedicationDispense | Medicine handed out by the pharmacy or ward |
| medication_administration | MedicationAdministration | Each dose given, held or refused, with identity and safety checks |
| medication_statement | MedicationStatement | Medicines the patient takes from elsewhere, recorded at reconciliation |
| inventory_item | R5 InventoryItem | An item kept in a store, with its level and reorder point |
| stock_movement | Elevate's own | Every stock change: receipt, issue, dispense, transfer, adjustment |
| stock_count | R5 InventoryReport | A stock count of a store |
| stock_count_line | R5 InventoryReport | Each item counted, with any difference and adjustment |
| supply_request | SupplyRequest | A request for stock (ward to pharmacy, store to supplier) |
| supply_request_line | Elevate name → SupplyRequest.item and quantity | Each item requested |
| supply_delivery | SupplyDelivery | A delivery of stock, sent and received with witnesses |
| supply_delivery_line | Elevate name → SupplyDelivery.suppliedItem | Each item delivered, with batch and expiry |
| controlled_drug_entry | Elevate's own | The controlled drugs register: every movement, witnessed |

## 9. Billing and payment

| Table | FHIR | Purpose |
|---|---|---|
| charge_item_definition | ChargeItemDefinition | The price list: each price version with its effective dates |
| charge_item | ChargeItem | A charge created from care, at the price in force on the day |
| account | Account | A patient's, employer's or fund's account that charges and payments go to |
| account_coverage | Account.coverage | Who pays what on an account: insurer, employer, charity, the patient |
| invoice | Invoice | A bill issued to a patient or payer |
| invoice_line_item | Invoice.lineItem | The lines on a bill |
| payment | Elevate name → PaymentReconciliation and PaymentNotice | A payment, deposit or refund, with its numbered receipt |
| payment_allocation | Elevate name → PaymentReconciliation.detail | How a payment is applied to bills, bill lines or claims |
| claim | Claim | A claim sent to an insurer |
| claim_item | Claim.item | The items on a claim |
| claim_response | ClaimResponse | The insurer's answer: paid, part-paid or denied |
| coverage_eligibility_request | CoverageEligibilityRequest | A check of a patient's insurance coverage |
| coverage_eligibility_response | CoverageEligibilityResponse | The answer to a coverage check |
| charity_assessment | Elevate's own | A social worker's assessment for charity care, and its approval |
| payment_tender | Elevate's own | How a payment was made: each currency or method, with the exchange rate |
| cashier_shift | Elevate's own | A cashier's shift, from opening to close and count |

## 10. Configuration

| Table | FHIR | Purpose |
|---|---|---|
| setting_definition | Elevate's own | Every setting the product knows: layer, when it may change, control class, bounds |
| setting_value | Elevate's own | Each version of a setting's value, with effective dates, reason and sign-offs |
| release_installation | Elevate's own | Each release installed or rolled back, with its verified backup |
| go_live | Elevate's own | The moment an installation went live, after which installation settings lock |

## 11. Finance

| Table | FHIR | Purpose |
|---|---|---|
| ledger_account | Elevate's own | The chart of accounts: each natural account, from the country pack's template, with the hospital's own sub-accounts |
| standard_account_class | Elevate's own | Elevate's standard account classes, so hospitals in different countries can be compared |
| statement_mapping | Elevate's own | Where each account appears in each set of financial statements the hospital produces: statutory, denominational and donor |
| fund | Elevate's own | Pots of money with their own purpose and balance: the general fund, restricted gifts and grants, board-designated reserves, endowments |
| cost_center | Elevate's own | Departments and services that income and costs are charged to, and that budgets are held by |
| project | Elevate's own | Grants, capital projects and programs that income and costs are tracked against |
| accounting_period | Elevate's own | The months of each fiscal year, and whether each is open or closed |
| journal_entry | Elevate's own | One balanced double-entry posting, from a subledger event or entered by the accountant |
| journal_line | Elevate's own | One line of a journal entry: the account string, the party, and the amounts in both currencies |
| exchange_rate | Elevate's own | Exchange rates between other currencies and the base currency, by day |
| posting_rule | Elevate's own | Which accounts each kind of event posts to, so charges, payments and stock movements reach the ledger automatically |
| budget_version | Elevate's own | A version of a year's operating or capital budget, from draft to approved |
| budget_line | Elevate's own | One budgeted amount for one account string and one month |
| budget_transfer | Elevate's own | Money moved from one budget line to another during the year, with its approval |
| commitment | Elevate's own | Money promised but not yet spent, such as an approved order or contract, counted against the budget when it is made |
| capital_project | Elevate's own | An approved capital project, from approval to close-out |
| capital_project_funding | Elevate's own | Each source paying for a capital project, with its conditions and the order costs are charged to it |
| project_variation | Elevate's own | A change to a capital project's scope or price, approved before it is committed |
| progress_certificate | Elevate's own | A contractor's certified progress on a capital project, with the retention held back |
| fixed_asset | Elevate's own | Buildings, equipment, vehicles and other assets the hospital owns, with their cost and funding |
| asset_component | Elevate's own | The parts of an asset that wear out at different rates, each depreciated on its own |
| depreciation_run | Elevate's own | A month's depreciation, calculated for every component and posted as one journal entry |
| depreciation_line | Elevate's own | One component's depreciation in a run |
| bank_account | Elevate's own | Bank accounts, mobile money wallets, cash floats and safes, each tied to its ledger account |
| bank_statement_line | Elevate's own | Lines from a bank or mobile money statement, matched to the books |
| bank_reconciliation | Elevate's own | A month's reconciliation of one bank account: the bank's balance against the books |
| supplier_invoice | Elevate's own | A bill from a supplier or contractor, matched to what was ordered and received before it is paid |
| supplier_invoice_line | Elevate's own | One line of a supplier invoice, with the account string it is charged to |
| supplier_payment | Elevate's own | A payment to a supplier, approved and signed as the bank requires |

## 12. Quality and safety

| Table | FHIR | Purpose |
|---|---|---|
| adverse_event | AdverseEvent | Incidents and near misses: what happened, to whom, where, and how much harm |
| adverse_event_contributor | AdverseEvent.contributor | Staff, devices and others involved in an incident, seen only by its reviewers |
| adverse_event_grade_change | Elevate's own | Each change to an incident's grade of harm, so the first, provisional grade stays in the history |
| adverse_event_disclosure | Elevate name → Communication | Telling the patient or family what happened: who told them, when, and what was said |
| case_review | Elevate's own | A review of an incident, a death or a major event: incident review, root cause analysis, mortality screening, morbidity and mortality review, or debrief |
| case_review_finding | Elevate's own | A finding from a review, recorded as a system cause rather than blame |
| quality_action | Elevate name → Task | An action from a review, audit, complaint, risk, accreditation gap or safety huddle, with an owner, a date and a way to check it worked |
| quality_meeting | Elevate's own | Safety huddles, morbidity and mortality meetings, debriefs and quality committee meetings, with what was raised |
| safety_alert | Elevate name → Communication | Safety alerts and stop notices to staff, from Elevate, the country, the hospital or a department, with acknowledgment |
| safety_alert_acknowledgment | Elevate's own | Who has read a safety alert, and when |
| module_suspension | Elevate's own | A module switched off at one site for safety, at once, by the hospital's clinical safety lead, or by an Elevate stop notice |
| hazard | Elevate's own | The hazard log: what could harm patients, its causes, the controls, and the risk before and after them |
| infection_case | Elevate name → Condition and Observation | Surveillance cases of infection, especially those acquired in the hospital, with the organism and any device involved |
| outbreak | Elevate's own | A suspected or confirmed outbreak, from the first alert to its end |
| clinical_audit | Elevate's own | An audit tool: the standard, the criteria checked, and how cases are chosen |
| clinical_audit_round | Elevate's own | One round of an audit: the period, the cases checked and the compliance found |
| clinical_audit_case | Elevate's own | One case in an audit round, with whether each criterion was met |
| complaint | Elevate's own | Complaints and compliments from patients and families, from any channel, in one register |
| measure | Measure | Quality indicators: their definition, target and owner, the same every month |
| measure_report | MeasureReport | An indicator's value for one period |
| accreditation_standard | Elevate's own | The standards of each accreditation scheme the hospital works toward |
| accreditation_evidence | Elevate's own | The evidence the hospital holds for each standard, preferably drawn from the record rather than paper copies |
| risk | Elevate's own | The hospital's risk register: each risk with its owner, likelihood, impact, controls and review date |
| quality_link | Elevate's own | Links between quality records: an incident and a complaint about the same event, a risk and the incidents that show it, an equipment fault and the incident it caused |
| downtime_event | Elevate's own | A system failure or planned downtime, with its duration and effects |

## 13. People

| Table | FHIR | Purpose |
|---|---|---|
| employment | Elevate's own | A staff member's contract: post, department, dates, grade and the cost center that pays for them |
| practitioner_role_privilege | Elevate | What a clinician is approved to do here, by whom, and until when, so ordering screens can check it |
| roster_shift | Elevate's own | Who is on duty or on call, where and when: the duty roster, one row per person per shift |
| leave_entitlement | Elevate's own | How many days of each kind of leave a person has in a leave year |
| leave_request | Elevate's own | A request for leave, its approval, and its effect on the roster |
| staff_absence | Elevate's own | Unplanned absence, recorded once from the ward: sickness, family emergency, absence without leave, or exclusion from work for infection |
| occupational_exposure | Elevate's own | An injury or exposure at work, such as a needle-stick, recorded fast so treatment is not delayed |
| staff_immunization | Elevate name → Immunization | Staff vaccinations, such as hepatitis B, with reminders when a dose is due |
| fitness_to_work | Elevate's own | Whether a staff member is fit to work, with any restriction, as HR and managers may see it |
| visiting_team | Elevate's own | A mission team or group of visiting volunteers: who sends them, when they come, and who supervises them here |
| visiting_team_member | Elevate's own | Each member of a visiting team, with what is still missing before they may work |
| housing_unit | Elevate name → Location | Staff houses and guest houses on the compound |
| housing_assignment | Elevate's own | Who lives in each house, from when to when, and the waiting list |
| payroll_input_batch | Elevate's own | The month's changes for the payroll bureau or system, checked by a second person and kept as sent |
| payroll_input_line | Elevate's own | One change for one person, drawn from the records rather than retyped |
| attendance_punch | Elevate's own | Stub, not built: a clock-in or clock-out at a punch point, stored offline with the time it was made |
| vacancy | Elevate's own | Stub, not built: an approved post to fill, with its budget line |
| job_application | Elevate's own | Stub, not built: an applicant for a vacancy, kept only as long as law and policy allow |
| orientation_checklist | Elevate's own | Stub, not built: a new staff member's orientation items and who signed each off |
| appraisal | Elevate's own | Stub, not built: a performance review with its goals |
| payroll_run | Elevate's own | Stub, not built: calculating pay itself. Elevate sends payroll inputs and receives payroll totals instead |

## 14. Supply chain

| Table | FHIR | Purpose |
|---|---|---|
| supply_item | Elevate name → R5 InventoryItem | The item list for everything the hospital stocks other than medicines: consumables, reagents, linen, food stores, spare parts |
| supplier | Elevate | A supplier the hospital buys from, with its terms, and how well it delivers |
| supplier_item | Elevate's own | What a supplier sells: its price, pack, and how long delivery takes |
| purchase_order | Elevate name → SupplyRequest | An order to a supplier, approved by amount and turned into a commitment against the budget |
| purchase_order_line | Elevate's own | One item on a purchase order |
| tender | Elevate's own | A request for quotations or a tender, and the decision |
| tender_bid | Elevate's own | A supplier's quotation or bid |
| contract | Contract | An agreement prices or payments depend on: a supply or service contract with a supplier, or an agreement with an insurer or employer |
| product_recall | Elevate's own | A recall of a medicine or supply batch: where it is, what was used and on whom, and what was returned |
| stock_destruction | Elevate's own | Destroying expired, damaged or recalled stock, with witnesses and the method |
| goods_donation | Elevate's own | Donated supplies, medicines or equipment: who gave them, their value for the books, and whether they were accepted |
| demand_forecast | Elevate's own | A suggestion of what to order and how much, from use, stock, unmet demand and orders already on the way |

## 15. Facilities and support services

| Table | FHIR | Purpose |
|---|---|---|
| bed_status_change | Elevate's own | Each change of a bed's state, so turnaround times are measured and cleaning comes first where a patient is waiting |
| equipment | Elevate | The medical equipment register: every machine, bought or donated, its risk to patients, and whether it may be used |
| work_order | Elevate name → Task | A request for repair or service, from any ward, sent to the right team, assigned, tracked and closed: buildings, equipment, grounds, vehicles and IT |
| maintenance_plan | Elevate's own | Planned maintenance for a machine, a building or a grounds area, with its checklist and how often it is due |
| monitoring_reading | Elevate name → Observation | Readings of power, water and temperature: generator hours and fuel, water tank level, fridge and cold room temperatures |
| cleaning_schedule | Elevate's own | Routine cleaning for each area: what, how often, and the method, including isolation rooms |
| cleaning_task | Elevate name → Task | One cleaning job, from a bed after discharge to a theater between cases, marked done from a phone so the ward sees the bed ready |
| porter_job | Elevate name → Task | Moving a patient, a specimen, a blood unit or equipment: from where, to where, how urgent, and what is needed |
| linen_movement | Elevate's own | Linen sent to and returned from the laundry by ward and item, with soiled and infectious linen kept apart |
| nutrition_order | NutritionOrder | A patient's diet order: diet, texture, fasting, nothing by mouth or tube feeds, which builds the kitchen's list for each meal |
| meal_service | Elevate's own | Each tray for each patient at each meal, checked against allergies, delivered, and how much was eaten for patients at risk |
| waste_record | Elevate's own | Waste by ward, category and weight, and how it was destroyed, for the environmental regulator's registers |
| vehicle | Elevate | The ambulance and other vehicles, whether each is ready, and why not |
| vehicle_trip | Elevate's own | An ambulance trip: who asked, for which patient, from where to where, who traveled, and the times |
| fuel_log | Elevate's own | Stub, not built: fuel bought for each vehicle |
| access_badge | Elevate's own | Stub, not built: staff badges and the doors they open, usually kept by the access control vendor's system |
| room_booking | Elevate's own | Stub, not built: bookings of meeting and teaching rooms |
| sterilizer_cycle | Elevate's own | Each run of a sterilizer (autoclave): a test or a load, its readings, its indicator results, and whether its packs may be used |
| instrument_pack | Elevate's own | A wrapped instrument pack, from the cycle that sterilized it to the patient it was used on |

## 16. Authorization

| Table | FHIR | Purpose |
|---|---|---|
| access_role | Elevate's own | A named bundle of permissions, such as "Ward nurse" or "Cashier", assigned to people instead of listing permissions one by one |
| access_role_assignment | Elevate's own | Who holds which access role, where, and for how long |
| access_review | Elevate's own | A periodic check, by each department head, that everyone still needs the access they have |
| record_restriction | Elevate name → the security labels in Resource.meta.security | A patient's record, or part of it, restricted to fewer people: a staff member's own care, mental health, HIV, sexual violence, or a well-known patient |
| emergency_access | Elevate's own | "Breaking the glass": opening a restricted record in an emergency, with a reason, reviewed afterward |
| delegation_of_authority | Elevate's own | Who may approve or decide what, up to what amount, for which department and fund, under the board's policy |
| acting_appointment | Elevate's own | Authority handed to someone for a time, for example the acting medical superintendent while the superintendent is away |
| disclosure | Elevate name → AuditEvent | A record of every time a patient's information leaves the hospital: to an insurer, a referral hospital, a court, the police, a researcher or the patient |
| privacy_request | Elevate's own | A request from a patient or staff member about their own information: to see it, correct it, restrict it, or object to its use |
| privacy_impact_assessment | Elevate's own | An assessment, before a new use of personal information starts, of its risks and how they are reduced |
| privacy_breach | Elevate's own | The breach log: what was exposed, how many people, how it was contained, and when the regulator and the people affected were told |

## 17. Community health

| Table | FHIR | Purpose |
|---|---|---|
| household | Elevate name → Group | A household in the catchment area: where it is, who answers for it, and which worker visits |
| household_member | Elevate name → Group.member | Who lives in a household, with their relationship to its head |
| community_area_assignment | Elevate's own | Which community health worker covers which village or area, and who supervises them |
| household_visit | Elevate name → Encounter | A visit to a household: routine, follow-up, or door to door in an outbreak, with what was found and given |
| follow_up_item | Elevate name → Task | Someone to see and why: a defaulter, a missed vaccine, an antenatal visit, a check after discharge or a referral, in plain words for the worker |
| care_gap_rule | Elevate name → PlanDefinition | A rule that finds who is overdue, such as a vaccine by the national schedule or a refill not collected, and adds them to the follow-up list |
| community_referral | Elevate | A referral from the community to the dispensary or hospital, with a short code for the paper slip, and the loop back to the worker |
| surveillance_signal | Elevate's own | An unusual event reported from the community in a few taps, such as several cases of the same illness, sent ahead of the monthly report |
| outreach_event | Elevate's own | An outreach camp, mobile clinic or health education session: where, when, who ran it, and how many came |
| outreach_attendance | Elevate's own | Who came to an outreach event or a course of sessions, if they agree to be named |
| disease_registry | Elevate's own | A registry of patients with one condition, such as diabetes or hypertension, with the measures followed over time |
| registry_entry | Elevate's own | A patient on a registry, with their latest values and when they were last reviewed |
| risk_score | Elevate name → RiskAssessment | A patient's score from a stated model, for finding those most likely to need help soon |
| community_report | Elevate name → MeasureReport | The monthly community health report for the Ministry, produced from the visits recorded, in the country pack's format |
| community_resource | Elevate name → HealthcareService | The directory of help outside the hospital, such as food programs, church relief, government cash transfers, shelters and transport, for social referrals |

## 18. Analytics

| Table | FHIR | Purpose |
|---|---|---|
| report_definition | Elevate name → Library | A report, dashboard tile, government dataset or export, built in the report builder or shipped with the product or country pack |
| dashboard | Elevate's own | A screen of indicators for a role, such as the administrator's daily view, the bed capacity board or the mission dashboard |
| report_run | Elevate name → AuditEvent | Each run of a report or export: who ran it, with which parameters, why, and where the output went |
| government_submission | Elevate name → MeasureReport | A government report for one period, such as a DHIS2 dataset or a Philippine DOH form: the values sent, when, and the reply |
| board_pack | Elevate's own | The monthly board pack: its sections, produced from reports, approved and issued to the board's own system |
| data_sharing_agreement | Elevate name → Contract and Consent | A hospital's agreement to share chosen indicators with other hospitals or SunPlus, for comparisons across the network |
| forecast_model | Elevate's own | Stub, not built: a forecasting model, such as bed demand or readmission risk, with its validation. Not built until models are validated for the populations Elevate serves |

## 19. Advancement

| Table | FHIR | Purpose |
|---|---|---|
| donor | Elevate's own | A person, church, business, foundation or partner organization that gives, with how they want to be thanked and contacted |
| campaign | Elevate's own | A fundraising campaign or appeal, with its target, its fund, and the code donors use when they give |
| pledge | Elevate's own | A promised gift, with its schedule and what has been paid against it |
| gift | Elevate's own | A gift of money, recorded once: donor, amount, purpose and restriction, shared with finance so the ledger and the fund come from the same record |
| gift_acknowledgment | Elevate's own | The receipt and thanks for a gift: how, when, and the receipt number, which is never reused |
| sponsorship | Elevate's own | A sponsor's commitment to pay for patients' care, such as children's surgery, with its balance and what it has done |
| sponsored_care | Elevate's own | One patient's care paid by a sponsor: the amount, date and kind of care, without the clinical record |
| impact_story | Elevate's own | A patient's story or photograph for donors, kept with the consent that limits its use, and where it has been used |
| donor_report | Elevate's own | A report sent to a donor or grant-maker, kept as sent: what their gifts achieved, with counts, not names |

## 20. Education

| Table | FHIR | Purpose |
|---|---|---|
| placement | Elevate name → PractitionerRole | A student or resident placed on a ward or service for a period, with the school, the year of training and the supervisor |
| placement_shift | Elevate's own | Each shift a trainee works on placement, with the supervisor on duty, for the hours the school requires |
| countersignature | Elevate name → Provenance | An entry that needs a qualified person's signature, such as a student's note or a junior's order, and whether it has been signed |
| competency | Elevate's own | A skill a person can be signed off for, and the permissions or tasks it unlocks |
| competency_signoff | Elevate's own | A person signed off for a competency, at a level, by whom and when: the logbook |
| required_training | Elevate's own | Training the hospital requires of some roles, and how often: life support, infection control, fire safety, emergency drills |
| training_record | Elevate's own | Training a person completed, from a session, a drill or the learning system, with hours and the next due date |

## 21. Research

| Table | FHIR | Purpose |
|---|---|---|
| research_study | ResearchStudy | The study register: each study, its investigator, sponsor, status and recruitment against target |
| ethics_approval | Elevate's own | An approval or permit a study needs, with its dates and conditions: the ethics committee's approval, a national research permit, or a regulator's trial authorization |
| consent_form_version | Elevate's own | Each approved version of a study's consent form, in each language, with the dates it may be used |
| research_participant | ResearchSubject | A patient enrolled in a study: consent, study code, status, and what they still allow after withdrawal |
| screening_log | Elevate's own | Who was considered for a study, eligible or not and why, and whether they were approached, without adding them to the study |
| study_safety_report | Elevate's own | A serious adverse event in a participant, reported to the sponsor, the ethics committee and the regulator within the deadlines |
| protocol_deviation | Elevate's own | Something done differently from the approved protocol, and what was done about it |
| data_request | Elevate's own | A request for patient data for research, audit or service evaluation: approved fields, how identifiers are removed, and every extract run |
| monitor_access | Elevate's own | A study monitor's time-limited, read-only access to named participants' records, and nothing else |

## 22. Platform services

| Table | FHIR | Purpose |
|---|---|---|
| stored_file | Elevate name → Binary, with the metadata of an Attachment | Every scanned form, photograph, letter, image, report and export the system keeps, with its owner, sensitivity and retention |
| exchange_partner | Elevate name → Endpoint | Each outside system Elevate exchanges data with: an insurer, the national health insurance, DHIS2, a reference laboratory, an SMS gateway, a payment provider |
| exchange_message | Elevate name → MessageHeader and AuditEvent | The exchange log: every message sent to or received from an outside system, its status and any error, so nothing is lost or sent twice |
| message_template | Elevate's own | The wording of each message, in each language, checked so it never reveals what it must not |
| notification | Elevate name → Communication | Each message or alert to a staff member, patient, family member or donor: why, by which channel, and whether it arrived |
| print_job | Elevate's own | Each wristband, label, receipt, prescription or document printed, on which printer, and each reprint with its reason |
| ai_model | Elevate name → Device | The register of approved AI models: what each may be used for, where it runs, and whether data leaves the hospital |
| ai_interaction | Elevate name → AuditEvent and Provenance | The AI activity log: each use of AI, by whom, for which patient, what it produced, and what the person did with it |

## 23. Specialty care

| Table | FHIR | Purpose |
|---|---|---|
| vision_prescription | VisionPrescription | A prescription for glasses or contact lenses, written after refraction |
| vision_prescription_lens_specification | VisionPrescription.lensSpecification | The lens for one eye: sphere, cylinder, axis, prism and reading addition |
| device_request | DeviceRequest | The implant planned for an operation, such as the lens for cataract surgery, with how it was worked out |
| spectacle_order | Elevate's own | An order from the optical shop: lenses, frame, measurements, the laboratory, and when the glasses are ready |
| dental_lab_order | Elevate's own | Dentures, crowns and similar work made by a dental laboratory: what was sent, when it is due back, and its cost |

## 24. Questions for the Technical Team

- **Standard.** Is FHIR R4 the right model, with Elevate's own tables for storage and FHIR used for exchange? Where R4 has nothing suitable, should R5 be followed, as it is for stock?
- **Storage.** Which database serves the hospital server, and which serves devices working offline?
- **Offline sync.** How are conflicting changes made offline detected and resolved, and which conflicts need a person to decide? Which records may never be changed on two devices at once?
- **Device clocks.** How far may a device's clock be wrong before its records are flagged?
- **Stubs and external systems.** Which stubs stay out of scope, and which parts of the catalog are left to systems outside Elevate?
- **Codes.** Which code systems, such as ICD-10 or ICD-11, does each country pack supply, and how are codes mapped between them? Is a shared clinical vocabulary, such as CIEL, used as the base, loaded into code_system and concept_map?
- **Finance.** Does the ledger follow an accounting standard, and how are charges, payments and stock movements posted to it?
- **Validation.** Many fields come from no source document. How are they reviewed by domain experts before they are built?
- **Data migration.** How is data from the systems each hospital replaces mapped into these tables?

## 25. Candidates from the Bahmni Comparison

Comparing this model with Bahmni's (see the Bahmni comparison) found seven things Elevate's model lacks. They are candidates for the Technical team to accept, change or reject. They are not yet counted in the 267 tables.

| Candidate | Table or field | FHIR | Why |
|---|---|---|---|
| Who gave, witnessed or verified a dose | medication_administration_performer: the dose, the person, and their role (gave, witnessed, verified) | MedicationAdministration.performer | Records the second-nurse check for high-risk medicines as data, not a note. Bahmni keeps a separate performer table |
| A bed's place on the ward | Row and column fields on the location of each bed | Location.position (Elevate's own fields) | Lets the bed board be drawn as the ward is laid out. Bahmni keeps a bed grid |
| Status history of an episode of care | episode_of_care_status: status, from and to | EpisodeOfCare.statusHistory | Shows when a pregnancy or a program episode changed state. Bahmni keeps an episode status history |
| Program workflow states | program_workflow and program_state, with each patient's state and dates | EpisodeOfCare, or Elevate's own | Follows a patient through a program's stages, such as enrolled, on treatment, stable, transferred out. OpenMRS and Bahmni use these for HIV and TB programs |
| Saved patient groups | cohort and cohort_member | Group | Fixed lists of patients for follow-up, research or outreach. OpenMRS keeps cohorts |
| Form versions | form and form_version, with the version each record was made with | Questionnaire | Records which version of a form produced each record, so old records still read correctly. Bahmni's Form Builder versions every form |
| Outgoing event log | integration_event: each change sent to another system, its status, retries and failures | Elevate's own (AuditEvent or Subscription for exchange) | Lets integrations catch up after an outage and shows failures. Bahmni's change feeds keep event records and a failed-event list |

