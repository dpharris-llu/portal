![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Product Catalog

*Supporting document to Project Elevate. Draft for review. Owner: Product.*

## 1. Purpose

This catalog lists every module of Project Elevate and its capabilities, organized by the four functional components and the common digital foundation used in the main document. For each capability it shows the source it came from: prior AHI work, standards such as HL7 FHIR and accounting practice, law, or Elevate's own exploratory work. It is a starting point for the Product team, which decides what is in each release.

## 2. How to Read This Catalog

The catalog is arranged in four levels: functional component, product area, module and capability. Each component section lists its product areas; each product area lists its modules, with the module code and a one-line description; and each module lists its capabilities in a table.

The Source column shows where a capability's features came from:

- **AHI**: the 2016 AHI software requirements specification, with its section numbers.
- **FHIR**: an HL7 FHIR R4 resource that the capability records or exchanges.
- **Accounting** and **Clinical standard**: an accounting practice, such as double-entry bookkeeping, or a clinical standard, such as ICD-10.
- **Law**: a legal requirement, such as data protection or medical record retention.
- **Bahmni comparison**: a feature found in the Bahmni hospital system's source code that Elevate's catalog lacked, added as a candidate for the product team to confirm (see the Bahmni comparison).
- **Elevate exploratory work**: Elevate's own exploratory work, where no source document covers the capability.

A capability may have more than one source. Institutional applicability (archetypes A to E) and development priorities are set by the Product team and are not marked in this catalog.

## 3. Summary

| Component | Product areas | Modules | Capabilities |
|---|--:|--:|--:|
| Patient Access, Billing and Revenue Cycle | 3 | 25 | 96 |
| Clinical Operations | 14 | 76 | 331 |
| Hospital Operations | 8 | 68 | 214 |
| Financial Management and Accounting | 1 | 18 | 51 |
| Common Digital Foundation | 5 | 35 | 100 |
| **Total** | **31** | **222** | **792** |

## 4. Patient Access, Billing and Revenue Cycle

### 1. Patient access and records

#### PC-ACC-01 Registration and master patient index

One record per person; duplicate detection, merge and unmerge; consent at registration.

| Capability | Description | Source |
|---|---|---|
| Find before registering | Search by name, date of birth, phone, number or ID with spelling-tolerant and sounds-alike matching, card scanning and old identifiers, showing enough to tell people apart. | AHI 4.1.1.2, 4.1.1.3; FHIR Patient |
| Register a patient | Save quick or full registrations with estimated birth dates, guardians, photos and optional biometrics, including in the field and offline. | AHI 4.1.1.1, 4.1.1.5, 8.8.1.1, 8.8.3; FHIR Patient; FHIR RelatedPerson; FHIR Consent; Law: data protection |
| Identify the patient | Assign a permanent hospital number even offline, record national and insurer identifiers with format checks, and print cards and wristbands. | FHIR Patient |
| Keep one record per person | Flag possible duplicates, review them side by side, and let authorized staff merge and unmerge with full history. | FHIR Patient |
| Complete and update records | Keep a change history for every field, correct names and birth dates with reasons, and list incomplete records to finish. | AHI 4.1.1.6; FHIR AuditEvent; FHIR Patient |
| Link family members | Link family members and households, register children and newborns from a parent's record, and show next of kin. | FHIR RelatedPerson; FHIR Patient |
| Record consent and preferences | Record privacy consent, SMS consent, guardian consent, family sharing and optional spiritual care preferences. | FHIR Consent; Law: data protection |
| Record the payment category | Record whether the patient pays cash or is covered, keep payer details with history, and keep ability to pay off clinical screens. | AHI 4.1.1.6, 4.1.1.8; FHIR Coverage |
| Record names in local script | Record names in a local script, such as Amharic or Arabic, alongside the Latin spelling, and search by either. | Bahmni comparison |

#### PC-ACC-02 Patient appointments

Clinic schedules, booking, reminders by SMS.

| Capability | Description | Source |
|---|---|---|
| Book appointments | Show clinic sessions, book single or scheduled follow-ups with SMS reminders by authorized staff, and let patients see their appointments. | AHI 4.2.1.1, 4.2.1.3, 4.2.1.4; FHIR Schedule; FHIR Slot; FHIR Appointment |
| Check in | Check in booked patients with one action, opening the visit and placing them in the clinic queue. | AHI 4.1.1.7; FHIR Appointment; FHIR Encounter |
| Follow up missed appointments | Show patients who missed a booked return on the same day. | FHIR Appointment |
| Report on appointments | Report waiting time to a first appointment, sessions and missed appointments. | Elevate exploratory work |

#### PC-ACC-03 Referrals

Incoming and outgoing referrals, referral letters, feedback to the referrer.

| Capability | Description | Source |
|---|---|---|
| Refer out | Write and print referral letters and packs from the record, flag urgent referrals with time limits, record decisions not to refer, and work offline. | AHI 3.2.3.2, 5.6.2; FHIR ServiceRequest; Law: data protection |
| Receive referrals | Receive referrals from other clinics and the hospital's dispensaries, linked to the patient's record. | FHIR ServiceRequest |
| Refer within the hospital | Refer to another clinic in a few clicks, prioritize urgent referrals, and show the referrer what happened. | FHIR ServiceRequest |
| Close the loop | File specialist replies, close referrals with outcomes, send counter-referrals and status messages, and list referrals without a reply. | FHIR DocumentReference; FHIR ServiceRequest |
| Report on referrals | Report referrals elsewhere for services the hospital does not offer. | Elevate exploratory work |

#### PC-ACC-04 Health information management

Chart tracking, record requests, release of information, retention and destruction.

| Capability | Description | Source |
|---|---|---|
| Track paper charts | Track where each paper folder is, pull folders for the day's clinics, and flag folders not returned. | Elevate exploratory work |
| Release information | Record every information request and release under the country's rules, with approval, consent and only the parts requested. | FHIR AuditEvent; FHIR Consent; Law: data protection |
| Complete records | Show unfinished records by doctor and age and report completion within the time limit. | Elevate exploratory work |
| Run the records office | Give the records office one work list, share work among staff, and let officers cover registration. | Elevate exploratory work |
| Retain and destroy records | List records past retention, destroy them only with approval, and keep a destruction record. | Law: medical record retention |

#### PC-ACC-05 Clinical coding

ICD-10 coding workbench, coding queues.

| Capability | Description | Source |
|---|---|---|
| Code records | Work a coding queue with suggested codes the coder confirms, record who coded, prioritize billing requests, send codes to claims, and work offline. | FHIR AuditEvent |
| Query the doctor | Send coding questions to the doctor, record answers, and show the record as on hold. | Elevate exploratory work |
| Code deaths | Code the underlying cause of death from the certificate's causes in order. | Clinical standard: ICD-10 |

#### PC-ACC-06 Document scanning

Scanned forms and outside records attached to the chart.

| Capability | Description | Source |
|---|---|---|
| Scan documents | Scan pages and drawings into the right record by type and date, file them by barcode, refuse to guess unmatched pages, and record folders scanned. | AHI 7.7.1.1; FHIR DocumentReference |
| Flag missing documents | Let the clerk flag a missing document without stopping the visit. | Elevate exploratory work |

#### PC-ACC-07 National ID and insurer lookup

Verify identity and membership online when connected.

| Capability | Description | Source |
|---|---|---|
| Verify membership | Check insurer membership and dependants online when connected and show what the fund needs. | AHI 4.1.1.8, 4.1.1.9; FHIR CoverageEligibilityRequest; FHIR CoverageEligibilityResponse; FHIR Coverage |

#### PC-ACC-08 Visitor management

Visitor passes and visiting rules, e.g. for isolation wards.

| Capability | Description | Source |
|---|---|---|
| Set visiting rules | Let the ward and infection prevention set visiting rules per patient, in the hospital's languages, respecting the patient's wishes. | Elevate exploratory work |
| Issue visitor passes | Issue and check visitor and companion passes against ward limits without revealing why the patient is there, offline or on paper. | Elevate exploratory work |
| Keep a visitor log | Record visitors and their contacts for clinical areas and isolation follow-up, under the patient's restrictions. | AHI 8.8.1, 8.8.2 |
| Direct and inform families | Direct relatives to the right place and give families one information point without exposing patient details. | Elevate exploratory work |

#### PC-ACC-09 Queue management

Walk-in queues and calling patients by number or name, on screens and by SMS.

| Capability | Description | Source |
|---|---|---|
| Join a queue | Add patients to the right queue, move them between queues with their triage details, and give tickets and next-step slips. | AHI 4.4.5 |
| Order the queue | Order each queue by arrival, appointment or triage category, with priority groups set by the hospital. | Elevate exploratory work |
| Call patients | Call patients on screens, aloud or by consented SMS, by number or first name, and mark absences, keeping sensitive services private. | FHIR Consent; FHIR Flag |
| Watch the queues | Show waiting times and all queues to staff and supervisors, open and close desks, and show each clinic's list and walk-ins together. | AHI 4.5.1 |
| Record how a patient leaves | Record each patient as served, moved, absent or left without being seen. | Elevate exploratory work |
| Report waiting times | Report waiting times by queue, day and hour, time from registration to leaving, and visits by the clinic that saw the patient. | AHI 3.2.1.1 |

### 2. Patient engagement and virtual care

#### PC-ENG-01 Patient portal and app

Results, appointments, bills and payments for patients.

| Capability | Description | Source |
|---|---|---|
| Release results to the portal | Release results to the portal by the hospital's rules, such as after the clinician has seen them. | FHIR DiagnosticReport |
| Grant proxy access | Offer family access to an adult's record only with the patient's recorded consent. | FHIR Consent; Law: data protection |
| Post portal notices | Tell portal users when systems are down and their results are safe. | Elevate exploratory work |

#### PC-ENG-02 Telemedicine

Teleconsultations, specialist referral, store-and-forward images.

| Capability | Description | Source |
|---|---|---|
| Hold a teleconsultation | Record a video consultation with an outside specialist. | FHIR Encounter |

#### PC-ENG-03 Asynchronous specialist consultation

Send a case with photos and results to a specialist elsewhere; the answer arrives later. Works on low bandwidth.

| Capability | Description | Source |
|---|---|---|
| Ask a specialist | Send a case summary with photos, images or an ECG to a remote specialist and receive the answer later. | FHIR Consent |

#### PC-ENG-04 Remote patient monitoring

Readings from home devices or community workers reviewed by the care team.

| Capability | Description | Source |
|---|---|---|
| Record home readings | Record readings taken at home for the clinic and flag those above the program's limit to the clinician. | FHIR Observation |

#### PC-ENG-05 Patient messages and reminders

Appointment, medication and follow-up messages by SMS or app, in the patient's language.

| Capability | Description | Source |
|---|---|---|
| Respect message consent | Record consent and language for messages by clinic and stop queued messages when consent is withdrawn. | FHIR Consent; FHIR Communication |
| Send reminders | Send appointment, follow-up, refill and medicine-ready reminders by SMS. | FHIR Communication |
| Word messages safely | Keep diagnoses and medicines out of messages, name the right place, and let the hospital choose and test its wording. | Law: data protection |
| Send other notices | Send notices about loaned items, short results and ending insurance cover where allowed. | FHIR Communication |
| Stop reminders | Stop reminders when a plan changes and cancel all of them when a patient dies. | Elevate exploratory work |

### 17. Revenue cycle (patient accounting)

#### RF-REV-01 Price list and charge capture

Prices per hospital; charges created automatically from care.

| Capability | Description | Source |
|---|---|---|
| Keep the price list | Keep one price list with categories, tax status and program exemptions, changing prices only with an effective date and approval. | AHI 8.2.1, 8.2.1.1; FHIR ChargeItemDefinition; Law: value added tax |
| Capture charges | Create charges automatically from visits, orders, dispensing, doses, bed days and procedures, with manual and offline charges where needed. | FHIR ChargeItem |
| Correct charges | Reverse a charge with a reason and cancel a charge together with its request. | FHIR ChargeItem |
| Check charge capture | Never block care for a missing price, and list charges with no price and care given without a charge. | Elevate exploratory work |
| Set prices by markup | Set the selling prices of medicines and supplies from their purchase cost by a markup rule for each category, review the resulting price changes before they apply, and keep charity and contract prices separate. | Bahmni comparison |

#### RF-REV-02 Patient accounts and billing

Charges, VAT, payer split, deposits, balance.

| Capability | Description | Source |
|---|---|---|
| Open patient accounts | Open an account for each visit or admission, carrying payer details and showing where each charge came from. | AHI 4.1.1.7, 5.1.1.3; FHIR Account |
| Split charges by payer | Apply payer rules to split charges, warn near insurer limits, move excluded items to the patient, and add required tax lines. | AHI 4.1.1.6; FHIR Coverage; Law: value added tax |
| Show the running bill | Show the bill so far item by item, print interim bills, and bring offline charges together without double-counting. | AHI 4.3.3, 4.6.1.1, 4.6.1.2, 8.2.2.5, 8.3.2.1; FHIR Invoice |
| Take deposits and prepayments | Record deposits with their own receipts, apply prepayment rules, and never delay emergency care for payment. | AHI 4.3.1, 4.3.4, 4.6.3, 4.6.4.1, 4.7.2, 4.8.1; Law: emergency care without prior payment |
| Produce the final bill | Check the bill is complete, produce the itemized final bill split by payer, and show the ward when the patient may leave. | AHI 3.2.1.2, 5.7.3, 8.2.2.1, 8.2.2.2, 8.2.2.3; FHIR Invoice |
| Manage balances and plans | Record balances owed with payment plans and send polite reminders. | AHI 4.3.6, 4.6.4; Law: data protection |
| Apply adjustments | Apply approved charity, discounts and waivers, and handle the accounts of patients who have died. | FHIR Account |
| Work the billing list | Show billing's work list of open accounts and discharges awaiting a bill. | Elevate exploratory work |
| Estimate costs before care | Give the patient or family a written cost estimate before an operation or admission, take a deposit against it, and compare the final bill with the estimate. | Bahmni comparison |

#### RF-REV-03 Billing rules and contracts

Country packs plus each hospital's contracts, versioned.

| Capability | Description | Source |
|---|---|---|
| Apply payer rules | Show which services need insurer approval and apply each hospital's referral and invoice rules. | AHI 8.2.2.4, 8.3.1.1 |
| Apply insurer tariffs | Show the tariff in force on the date of care from the insurer's contract. | FHIR Contract |

#### RF-REV-04 Cashier and receipts

Payments in several currencies, numbered receipts, shift close.

| Capability | Description | Source |
|---|---|---|
| Find what is owed | Find the patient's visit and show unpaid charges, with pay-before-service items first. | AHI 4.3.2 |
| Take payment | Take cash, other currencies, mobile money and cards, part payments and payments on account, collecting only the patient's share. | AHI 4.3.2, 4.3.5, 4.3.6, 8.3.2.1; Law: tax receipts |
| Issue receipts | Print a numbered receipt for every payment, showing each payer's part, with copies marked and SMS receipts. | AHI 4.3.5; Law: tax receipts |
| Correct payments | Void and refund payments only with a reason and approval, and record suspected fraud. | Elevate exploratory work |
| Close the shift | Count the float and the drawer by currency, record differences, and produce the daily cash report and deposit slip. | Elevate exploratory work |
| Reconcile receipts | Match payments and receipts, report receipt number gaps, and flag double payments across devices. | Law: tax receipts |
| Work offline | Keep the cashier working without a network, manage receipt number blocks, and record handwritten receipts. | Elevate exploratory work |
| Show the previous balance | Show the patient's outstanding balance from earlier visits on each new bill and at the cashier's window. | Bahmni comparison |
| Round the amount due | Round the amount due to the smallest coin in use, record the rounding separately, and include it in the cash count. | Bahmni comparison |

#### RF-REV-05 Mobile money

GCash, M-Pesa, Orange Money integrations.

| Capability | Description | Source |
|---|---|---|
| Receive mobile money | Receive mobile money payments from the provider and accept them only once confirmed. | Elevate exploratory work |
| Reconcile mobile money | Match the provider's settlements and fees to payments and correct mismatches with a reason. | Elevate exploratory work |

#### RF-REV-06 Eligibility and pre-authorization

Check coverage and get insurer approval before treatment.

| Capability | Description | Source |
|---|---|---|
| Check insurance cover | Keep each patient's payer record, check cover, explain it in plain words, and never delay emergency care for a check. | AHI 4.1.1.8, 4.1.1.9; FHIR Coverage; FHIR CoverageEligibilityRequest; FHIR CoverageEligibilityResponse; Law: emergency care without prior payment |
| Get pre-authorization | Send pre-authorization requests and emergency notices, and record full or partial approvals on the account. | FHIR Claim; FHIR ClaimResponse |
| Track approvals before care | Warn when a planned service lacks or is about to lose its approval and stop billing it to the insurer until approved. | Elevate exploratory work |
| Work offline | Keep cover records and the claims work list offline and queue checks until the network returns. | Elevate exploratory work |

#### RF-REV-07 Claims

National insurer and private claims, validation, batch submission.

| Capability | Description | Source |
|---|---|---|
| Build claims | Build each claim in the insurer's format with codes, documents, signatures and consent, and check it before sending. | AHI 8.2.3.1, 8.2.3.2, 8.2.3.3, 8.3.4.2; FHIR Claim; FHIR Consent; Clinical standard: ICD-10/ICD-11 |
| Submit claims | Send claims in batches or through portals and warn before submission deadlines. | AHI 9.2.1.1; FHIR Claim |
| Follow claims | Track each claim's history, record payments and rejections item by item, match remittances, and record audit findings. | AHI 8.3.1.2; FHIR ClaimResponse; FHIR PaymentReconciliation |
| Work the claims list | Show the claims officer's daily work and measure how quickly claims are sent. | AHI 3.2.1.3 |

#### RF-REV-08 Denials and collections

Denied claims and unpaid patient balances, aging, follow-up.

| Capability | Description | Source |
|---|---|---|
| Work denials | Resubmit corrected claims, record disputes, and analyze rejections by reason. | AHI 3.2.1.3; FHIR Claim |
| Collect balances | Show patient balances by age, take installments, and follow up overdue accounts and payment promises. | AHI 8.3.1.4, 8.3.3 |

#### RF-REV-09 Packages

Fixed-price packages, e.g. normal delivery or cesarean.

| Capability | Description | Source |
|---|---|---|
| Apply packages | Apply package prices, show what is inside and outside a package, and collect only the family's share. | Elevate exploratory work |

#### RF-REV-10 Corporate and employer accounts

Credit limits, monthly statements.

| Capability | Description | Source |
|---|---|---|
| Bill employers | Bill employer patients under the agreement, warn on credit limits without stopping care, and record work injuries. | FHIR Contract; Law: emergency care without prior payment; Law: work injury compensation |
| Send employer statements | Produce monthly employer statements and show balances by age with contract terms. | Law: data protection |

#### RF-REV-11 Charity, discounts and write-offs

Discount rules, charity approvals with limits.

| Capability | Description | Source |
|---|---|---|
| Recommend charity | Let the social worker recommend a charity amount and payment plan and track it until approved. | Elevate exploratory work |
| Approve charity and discounts | Apply charity, discounts and waivers within each approver's limit, record who approved and why, and show the cashier only the patient's share. | Law: data protection |
| Write off balances | Propose write-offs for approval by the hospital's rules. | Elevate exploratory work |
| Waive for an event | Waive charges for everyone seen at a free clinic or disaster. | Elevate exploratory work |
| Watch the charity fund | Show the charity fund's budget, spending and commitments by month. | Elevate exploratory work |
| Report charity | Report charity by type and check the fairness of decisions across similar patients. | Elevate exploratory work |

## 5. Clinical Operations

### 3. Community and population health

#### PC-COM-01 Community outreach and mobile clinics

Camps, offline screening on tablets, referrals.

| Capability | Description | Source |
|---|---|---|
| Run screening camps | Run screening days and school screening offline on a tablet with consent, and send referred children to the clinic's expected list. | FHIR Consent |
| Report on outreach | Count outreach screenings for the government report. | Elevate exploratory work |

#### PC-COM-02 Community health workers

Household visits, follow-up lists, simple mobile forms.

| Capability | Description | Source |
|---|---|---|
| Keep follow-up lists | Send follow-up requests to community health workers and build their daily list by urgency, with plain-language reasons. | FHIR Task |
| Visit and assess | Guide danger-sign checks and screenings, record readings and medicines at home, track kit stock, and send visits to the clinic. | FHIR QuestionnaireResponse; FHIR MedicationStatement; FHIR Observation |
| Refer from the community | Take workers' referrals into the clinic's list and refer to community resources until the need is met. | FHIR HealthcareService |
| Supervise and report | Show workers and supervisors daily activity and produce the Ministry's community health report. | FHIR MeasureReport |

#### PC-COM-03 Home-based care

Home visits and follow-up after discharge.

| Capability | Description | Source |
|---|---|---|
| Refer to home-based care | Refer a patient to home-based care with the care plan, equipment and family teaching. | FHIR CarePlan |
| Support home care | Record who in the community is helping, with the patient's agreement. | FHIR Consent |

#### PC-COM-04 Health education and wellness

Classes, cooking schools, stop-smoking programs, health expos.

| Capability | Description | Source |
|---|---|---|
| Run health education | Offer approved health talks in local languages and record each session's topic, place and attendance. | Elevate exploratory work |
| Invite participants | Invite people from the worker's lists without printing their conditions. | Elevate exploratory work |

#### PC-COM-05 Chronic disease programs

HIV treatment, TB treatment, hypertension and diabetes follow-up.

| Capability | Description | Source |
|---|---|---|
| Enroll and follow up | Enroll patients in chronic disease programs, book follow-up, show readings and medicines over time, and record missed doses. | FHIR EpisodeOfCare; FHIR ServiceRequest; FHIR Observation; FHIR MedicationStatement |
| Report on programs | Count program activity for chronic disease programs. | Elevate exploratory work |

#### PC-COM-06 Household registry

Households and family members in the catchment area, for outreach and home visits.

| Capability | Description | Source |
|---|---|---|
| Register households | Register households with members, location and shared facts such as the water source. | FHIR Group |
| Visit households | Give workers a household list for door-to-door visits and record each visit. | FHIR Encounter |
| Protect household data | Share lists without names, keep religion out of worker lists, and train workers on what they may share. | Law: data protection |

#### PC-COM-07 Disease registries

Patients with a condition (diabetes, HIV, TB, hypertension) followed over time.

| Capability | Description | Source |
|---|---|---|
| Keep registries | Register patients in national program registers in the required format and add each reading to the registry. | FHIR Observation |

#### PC-COM-08 Care gaps and recall

Who is overdue for screening, immunization or follow-up, and calling them back.

| Capability | Description | Source |
|---|---|---|
| Find who is overdue | List people overdue for refills, visits, vaccines or contact screening, and keep the lists accurate. | FHIR Task |
| Call patients back | Give staff call lists, record each attempt and outcome without the diagnosis, book the visit and track each call-back until the patient is seen. | FHIR Communication; FHIR Task |

#### PC-COM-09 Risk stratification

Finding the patients most likely to need help soon.

| Capability | Description | Source |
|---|---|---|
| Score patient risk | Calculate each patient's risk of needing care soon from their record. | Elevate exploratory work |
| List high-risk patients | List the patients most likely to need help, by clinic or program. | Elevate exploratory work |
| Act on risk lists | Assign follow-up to the care team for patients on the risk list and record what was done. | Elevate exploratory work |

### 4. Clinical record

#### CC-REC-01 Clinical documentation

Notes, templates, structured forms per specialty.

| Capability | Description | Source |
|---|---|---|
| Write clinical notes | Record admission, clinic and ward round notes with templates and coded diagnoses at the bedside, including late entries and what the family was told. | AHI 4.5.8, 4.5.9, 4.5.10, 5.5.3, 5.5.4, 5.5.5; FHIR Composition; FHIR Condition; Clinical standard: ICD-10/ICD-11 |
| Draft documents from the record | Draft discharge summaries, referral letters, handovers and medical certificates from the record. | AHI 5.7.2; FHIR Composition |
| Hand over between doctors | Build doctor handovers and morning meeting summaries from patients, pending results and plans. | Elevate exploratory work |
| Write the operation note | Fill the operation note from theater records with procedure templates, offline when needed. | AHI 7.10.1; FHIR Procedure |
| Record procedures | Record ward and clinic procedures with name, code, order and time. | AHI 4.5.11, 4.9.1, 5.4.3; FHIR Procedure |
| Record decisions and advice | Record decisions not to refer and phone advice, with who gave and received it. | Elevate exploratory work |
| See the patient | Show each patient's summary on one screen and each doctor's patients across the hospital. | Elevate exploratory work |
| Sign and correct entries | Keep addenda and corrections with the original, let supervisors countersign, show unsigned entries, and route correction requests to the author. | AHI 5.5.1, 5.5.2; FHIR Provenance; Law: data protection |

#### CC-REC-02 Orders

Lab, imaging, medicine, diet and nursing orders, order sets.

| Capability | Description | Source |
|---|---|---|
| Prescribe medicines | Record structured medicine orders from the formulary with order sentences, favorites, calculated quantities and weight-based doses, as-needed rules and printed prescriptions. | AHI 4.5.4.2; FHIR MedicationRequest |
| Order tests and services | Order lab tests, imaging, diet, nursing, procedures and reviews from the hospital's lists with cost, urgency, reason and specimen labels. | AHI 4.5.4.1, 4.5.5, 4.5.5.2, 4.5.6, 4.5.7, 5.5.1; FHIR ServiceRequest; FHIR Specimen |
| Use order sets | Offer order sets and treatment regimens for common conditions, built from the country pack's guidelines. | Elevate exploratory work |
| Enter orders anywhere | Write orders at the bedside or from notes and paper requests, and put them on the nurse's task list at once. | AHI 5.4.2; FHIR Task; FHIR ServiceRequest |
| Check privileges | Require recorded approval for orders outside a clinician's privileges and senior agreement for interns' orders. | Elevate exploratory work |
| Change an order | Cancel, change or stop an order with a reason, keeping the original and recording items declined for cost. | AHI 4.6.2; FHIR MedicationRequest |
| Track orders | Route each order to its department, show its status, changes and holds, and print slips for orders stuck during downtime. | AHI 5.4.2; FHIR ServiceRequest |
| Charge for orders | Create a charge for each ordered item and flag items that must be paid first. | FHIR ChargeItem |
| Order tapering doses | Order a medicine on a tapering or stepped schedule, such as a steroid taper, shown day by day on the medicine chart. | Bahmni comparison |

#### CC-REC-03 Results review

Acknowledging results, abnormal and critical values.

| Capability | Description | Source |
|---|---|---|
| Review results | Return results to the ordering clinician with abnormal values highlighted, trends and reasons, new results first, and let them acknowledge each. | FHIR DiagnosticReport |
| Handle critical results | Alert responsible clinicians at once to critical results, escalate to the doctor on call, and record phoned results with read-back. | FHIR Communication |
| Follow up results | Link results to actions taken and route pending and post-discharge results to a named clinician. | Elevate exploratory work |
| Show imaging reports | Show imaging reports with images where the hospital keeps them. | FHIR DiagnosticReport |
| Audit acknowledgment | Report results never acknowledged, by ward and doctor. | Elevate exploratory work |

#### CC-REC-04 Clinical decision support

Allergy, interaction and dose-range checks, reminders, alerts.

| Capability | Description | Source |
|---|---|---|
| Check allergies | Stop orders for medicines the patient is allergic to, including related medicines, and recheck orders when records are joined. | AHI 4.5.3.4; FHIR AllergyIntolerance |
| Check doses | Warn of out-of-range and duplicate doses, calculate weight-based doses, and flag orders when the weight changes. | FHIR Observation |
| Check pregnancy | Prompt for pregnancy before unsafe medicines and require confirmation before X-raying a woman who may be pregnant. | Law: radiation safety |
| Suggest care | Suggest national treatments, screenings and monitoring from guidelines, and show treatment for low glucose and overdoses. | Elevate exploratory work |
| Respond to alerts | Let clinicians change or override from an alert with a reason, and record what each check did. | Elevate exploratory work |
| Configure rules | Let the hospital add simple reminder rules without code. | Elevate exploratory work |
| Work offline | Keep allergy and dose-range checks working with no network. | Elevate exploratory work |

#### CC-REC-05 Problems, allergies and medicines list

The patient's lasting clinical summary.

| Capability | Description | Source |
|---|---|---|
| Record allergies | Record allergies with reaction and severity, including classes and explicit no-known or not-asked statuses, show a banner everywhere, and keep them available offline. | AHI 4.4.2.2; FHIR AllergyIntolerance |
| Keep the problems list | Keep active and resolved problems with history, lasting clinical alerts, and flags for chronic disease programs. | FHIR Condition; FHIR Flag |
| Keep the medicines list | Keep current and outside medicines up to date, reconcile them at admission and discharge, and track medicines owed or obtained elsewhere. | AHI 4.4.4.1, 4.4.4.2, 4.4.4.3; FHIR MedicationRequest; FHIR MedicationStatement; FHIR AllergyIntolerance |
| See the history | Show past and active problems, medicines, allergies and earlier visits on request. | AHI 4.4.2, 4.5.3; FHIR Condition; FHIR AllergyIntolerance |
| Share the summary | Print or send a patient summary and give the patient a list of current and stopped medicines. | Elevate exploratory work |
| Combine joined records | After records are joined, keep everything from both and show clinicians what the old record adds. | AHI 4.5.3; FHIR AllergyIntolerance |

#### CC-REC-06 Care plans and clinical pathways

Standard pathways, e.g. pneumonia or stroke.

| Capability | Description | Source |
|---|---|---|
| Keep a care plan | Keep one care plan with goals that the whole team, and partner facilities, can see. | FHIR CarePlan |
| Record escalation decisions | Record the treatment escalation plan and resuscitation decision with the patient's wishes, and show them everywhere care is given. | Elevate exploratory work |
| Use order sets | Offer hospital order sets for common admissions, with allergy and dose checks locked on. | Elevate exploratory work |
| Follow a pathway | Offer pathways with stages and targets, weight-based plans and standing orders, and record steps not followed. | Elevate exploratory work |
| Govern order sets and pathways | Approve, version and review order sets and pathways through a committee, with urgent approval by the chair. | Elevate exploratory work |

#### CC-REC-07 Restricted records

Extra protection for staff-as-patients and sensitive records; reason required, every view audited.

| Capability | Description | Source |
|---|---|---|
| Restrict access | Show restricted records, such as counseling, HIV, chaplaincy and staff health, only to the care team, and leave them out of summaries. | Elevate exploratory work |
| Define the care team | Let the care team follow the patient's ward and let the nurse in charge include students. | Elevate exploratory work |
| Break the glass | Allow emergency access with a recorded reason, alert the privacy officer, and show where break-the-glass is routine. | FHIR AuditEvent |
| Protect copies and lists | Keep diagnoses off lists and wristbands, encrypt restricted notes on devices, and keep restricted parts out of copies and AI tools. | Law: data protection |
| Account for access | Report counts without names and tell patients who looked at their record where the law requires. | Law: data protection |

### 5. Ambulatory care

#### CC-AMB-01 Outpatient clinics

Queues, consultations, order sets, prescriptions, charges.

| Capability | Description | Source |
|---|---|---|
| See who is waiting | Show each clinic's queue and doctors' availability, let the nurse reorder it with a reason, call the next patient, and show expected returns and samples. | AHI 4.4.5, 4.5.1, 4.5.2 |
| Prepare the consultation | Record vital signs and requested checks before the visit, flag abnormal readings, and open the consultation on a summary with past readings, medicines and treatments due. | AHI 4.4.2.1, 4.4.2.3, 4.4.4.4, 4.5.3.8; FHIR Observation |
| Record the consultation | Record the history, examination and coded diagnoses with clinic templates, and let one person register, triage and consult on one screen at a small site. | AHI 4.5.10; FHIR Condition; Clinical standard: ICD-10/ICD-11 |
| Order tests and medicines | Order lab tests and medicines from the consultation, with editable order sets for common outpatient conditions. | FHIR ServiceRequest; FHIR MedicationRequest |
| Review results | Return visit test results to the ordering clinician and show the clinic when results are delayed. | Elevate exploratory work |
| Finish the visit | Record the visit outcome, create the consultation charge, give the patient a summary in their language, and flag vague or missing diagnoses. | AHI 4.5.1; FHIR ChargeItem; FHIR Encounter |
| Work offline | Keep consultations, orders, prescriptions, procedures and nursing records working with no network. | Elevate exploratory work |
| Report clinic activity | Report waiting times, workload, visits and diagnoses for each clinic and for government reports. | Elevate exploratory work |

#### CC-AMB-02 Day procedures

Minor procedures and day cases without admission.

| Capability | Description | Source |
|---|---|---|
| Record a day procedure | Record a procedure as a day case without admission, with written warning signs for the patient. | FHIR Procedure |

### 6. Emergency care

#### CC-EMR-01 Triage

Triage scale, target times, re-triage.

| Capability | Description | Source |
|---|---|---|
| Assign a triage category | Apply the country pack's adult or child scale by age, suggest a category from warning signs and vital signs for the nurse to confirm, and triage before registration and regardless of ability to pay. | FHIR Observation; Clinical standard: WHO ETAT |
| Re-triage the patient | Prompt re-triage at set intervals or when vital signs worsen, and keep each re-triage as a new event with its history. | FHIR Observation |
| Watch waiting times | Set a target time for each triage category, show every waiting patient against it, and alert the nurse in charge when it is passed. | AHI 4.4.1, 4.4.1.1, 4.4.1.2, 4.4.1.3, 4.4.1.4, 4.4.1.6 |
| Review triage decisions | Sample triage decisions and let staff mark cases for under- or over-triage review, recording the review outcome. | Elevate exploratory work |
| Report triage times | Report time to triage and to treatment by category, month and time of day. | Elevate exploratory work |
| Work offline | Keep triage scales, target times and the triage desk working with no network. | Elevate exploratory work |

#### CC-EMR-02 Emergency department board

Live board by triage category, time in department, disposition.

| Capability | Description | Source |
|---|---|---|
| Show the department board | Show the whole department and waiting room on one board by area and triage category, using temporary names and discreet wall displays, and bring it up to date after an outage. | AHI 4.5.1 |
| Assign staff and areas | Assign a nurse and a clinician to each patient and move patients between areas, including isolation. | Elevate exploratory work |
| Track time to be seen | Show re-triage due, alert clinicians to waiting high-priority patients, record time first seen, and show each patient's stay as one timeline. | Elevate exploratory work |
| Coordinate care in the department | Call the doctor on call, show pending orders and ready results, and pass everything recorded to the treating and admitting teams. | Elevate exploratory work |
| Manage busy times | Let several nurses work the board at once and show the nurse in charge how many patients are past target. | Elevate exploratory work |
| Record the disposition | Record the decision to admit, discharge, refer or transfer, track the bed request, and record patients who left without being seen or against advice. | FHIR Encounter |
| Hand over shifts | Show the incoming shift each patient's pending and due items and record when the incoming clinician accepts responsibility. | Elevate exploratory work |
| Report department performance | Report time to triage, to be seen, to decision and in total, patients who left, and time-critical treatment targets. | Elevate exploratory work |

#### CC-EMR-03 Unidentified patients

Quick registration and later identity merge.

| Capability | Description | Source |
|---|---|---|
| Start care without an identity | Create temporary records in seconds, singly or in bulk, with safe system names and wristbands, and accept orders, specimens and treatment on them. | FHIR Patient; FHIR ServiceRequest |
| Describe the patient and belongings | Record a photo, description, who brought the patient, and belongings with two signatures and their release. | FHIR RelatedPerson |
| Identify and join records | Search for an existing record, join the temporary record to it by authorized staff with an undoable history, record who identified the patient, and reprint the wristband. | FHIR Patient |
| Help families and police find patients | Give authorized staff a restricted list of unidentified patients, alert social work when identity stays unknown, and record police arrivals and relatives' inquiries. | Elevate exploratory work |
| Record an unidentified death | Record the death of an unidentified patient and notify the police as the country requires. | Law: death registration and reporting |

#### CC-EMR-04 Resuscitation record

Time-stamped events, medicines and procedures during resuscitation.

| Capability | Description | Source |
|---|---|---|
| Record the resuscitation | Record a resuscitation as a timeline of time-stamped events, medicines and procedures, live or afterward with late entries marked. | FHIR Procedure; FHIR MedicationAdministration |
| Record emergency care quickly | Let the clinician record emergency treatment on a short form and complete the full note later. | Elevate exploratory work |

#### CC-EMR-05 Pre-hospital handover

Ambulance arrival notice and handover.

| Capability | Description | Source |
|---|---|---|
| Expect the arrival | Show the department and the gate which patients are on the way and when, let the escort record care on the road offline, and raise arrival alerts. | FHIR Observation |
| Receive the handover | Give the receiving nurse the handover on one screen and record how and when the patient arrived and was handed over. | Elevate exploratory work |
| Join the pre-hospital record | Join the record made on the road to the patient's hospital record without creating a second record. | Elevate exploratory work |

#### CC-EMR-06 Mass-casualty mode

Simplified registration and tracking for disasters.

| Capability | Description | Source |
|---|---|---|
| Switch to mass-casualty mode | Switch to quick triage, temporary numbers, tags and short notes, and alert the gate with its instructions. | Elevate exploratory work |
| Register arrivals | Log the vehicles bringing casualties and match each patient to their scene tag number. | Elevate exploratory work |
| Track every casualty | Show every casualty on one event board by triage category, location and next step, including isolation rooms, mortuary space and airway problems. | Elevate exploratory work |
| Prioritize surgery | Show theater the casualties who may need surgery in order of urgency. | Elevate exploratory work |
| Use shortened forms | Allow short operation, anesthesia, admission and counseling records during the event, flagged to be completed later. | Elevate exploratory work |
| Keep safety checks | Keep identity checks, the surgical checklist, counts, allergy and dose checks, and news-giving rules locked on during the event. | Clinical standard: WHO Surgical Safety Checklist |
| Inform families | Record which families have been told where their relative is, by whom and when. | Elevate exploratory work |
| Close the event | Switch back to normal, join temporary records, list open bills and staff hours, and produce an event timeline for review. | FHIR Patient |

#### CC-EMR-07 Emergency observation

Short-stay observation before admit or discharge.

| Capability | Description | Source |
|---|---|---|
| Place a patient in observation | Admit an emergency patient to a short-stay observation bed with a time limit and an observation plan. | Elevate exploratory work |
| Monitor the observation stay | Record observations and reassessments during the stay and show patients nearing the time limit. | Elevate exploratory work |
| Decide admission or discharge | Record the decision to admit or discharge at the end of the observation stay. | Elevate exploratory work |

### 7. Inpatient care

#### CC-INP-01 Admission, transfer and discharge

Admissions, internal transfers, discharges with Undo.

| Capability | Description | Source |
|---|---|---|
| Admit a patient | Admit on an authorized order from the clinic, emergency department or directly, reusing the open visit, choosing a free bed, printing a wristband, and recording weight, allergy status and the ward's acceptance. | AHI 5.1.1.1, 5.6.1, 5.7.1; FHIR Encounter; FHIR Location; FHIR Observation; FHIR AllergyIntolerance; FHIR Task |
| Transfer a patient | Move a patient to another bed, ward or hospital on an authorized order, keeping orders and records, and hold the bed while the patient is temporarily away. | AHI 5.6.1, 5.6.3, 5.7.1; FHIR Encounter |
| Discharge a patient | Close the visit at discharge, stop orders and free the bed, and record leaving against advice, absconding or a child's departure. | FHIR Encounter |
| Correct a mistake | Undo an admission, move or discharge as a recorded correction that keeps the original. | Elevate exploratory work |
| See the ward | Show a ward board and summary of beds, patients, nurses, warning scores and flags, allocate patients to nurses, and show the night's events. | FHIR Flag |
| Count the census | Produce the daily census from admissions, transfers and discharges. | FHIR Encounter |

#### CC-INP-02 Nursing documentation

Observations, early-warning scores, nursing notes, handover.

| Capability | Description | Source |
|---|---|---|
| Record observations | Record vital signs and neurological observations at the bedside, calculate adult, pediatric and obstetric early warning scores, set when checks are next due, and show trends. | AHI 4.4.3, 5.4.1, 5.5.6; FHIR Observation; FHIR Task; Clinical standard: Glasgow Coma Scale; Clinical standard: NEWS2 |
| Escalate a deteriorating patient | Raise an escalation task and alert the right people when a score crosses its threshold, record the call and advice, and show the nurse in charge who needs action. | FHIR Task; FHIR Observation |
| Know what to do next | Give each nurse a bedside screen and a shift task list with due and overdue windows, and show care not yet done on the ward. | FHIR Task |
| Record nursing care | Turn nursing orders into recurring tasks, record assessments, risk scores, fluid balance, wound care, treatments and routine care, and flag nothing-by-mouth and weight changes. | AHI 5.4.3; FHIR Task; FHIR QuestionnaireResponse; FHIR Flag; FHIR Observation; FHIR Procedure; FHIR DocumentReference; Clinical standard: Morse Fall Scale; Clinical standard: Braden Scale |
| Write nursing notes | Record nursing notes with corrections kept, raise notes for the doctor, record teaching given, and show unsigned notes and family concerns. | Elevate exploratory work |
| Hand over the shift | Write a handover for each patient from the record, mark it given and received, and produce a ward handover sheet. | Elevate exploratory work |
| Manage nursing workload | Assign patients to nurses for the shift, show each nurse's load, and let a nurse ask a clinician to see a patient. | FHIR Task |
| Write the supervisor's report | Build the nursing supervisor's report from the shift's records, send its parts to the right people, and carry open problems forward. | Elevate exploratory work |
| Create routine tasks automatically | Create routine nursing tasks automatically on admission, at the start of each shift and on transfer, from the ward's settings. | Bahmni comparison |

#### CC-INP-03 Medication administration record

Scheduled doses, double checks for high-risk medicines, Undo.

| Capability | Description | Source |
|---|---|---|
| See what is due | Show doses due, overdue and given in the nurse's task list from structured orders, with standard dose times, pharmacist review status and stock warnings. | FHIR MedicationAdministration; FHIR Task; FHIR MedicationRequest |
| Check before giving | Confirm identity with two identifiers or barcode, require allergy status, stop allergic doses, and show nothing-by-mouth status and the weight a dose was based on. | FHIR AllergyIntolerance; FHIR Observation; FHIR MedicationAdministration |
| Double-check high-risk doses | Require and record a second-person check for high-risk medicines, show who may check, and show doses waiting for a check. | FHIR MedicationAdministration |
| Record a dose | Record each dose as given, held, refused or late with reasons, enforce as-needed intervals, charge the dose, and flag repeated refusals. | FHIR MedicationAdministration; FHIR Observation |
| Give complex medicines | Calculate sliding-scale and infusion doses, support protocol regimens such as chemotherapy, and require checklists before high-risk treatments. | FHIR QuestionnaireResponse |
| Change or correct an entry | Apply changed or ending orders without losing the old ones, and undo mistaken entries as recorded corrections. | AHI 5.4.2; FHIR MedicationRequest |
| Review administration | Show the administration history and report late, missed and refused doses and overrides for nurse managers. | FHIR MedicationAdministration |
| Work on devices offline | Keep the task list, doses and safety checks working offline on devices, and warn when records have not synced. | Elevate exploratory work |
| Confirm nurse-given doses | Have a doctor review and acknowledge as-needed and emergency doses a nurse gave under standing orders, and list confirmations that are overdue. | Bahmni comparison |

#### CC-INP-04 Intensive care

Hourly charting, ventilator and infusion records.

| Capability | Description | Source |
|---|---|---|
| Manage critical care beds | Request high-dependency and intensive care beds, show them across the hospital with warning scores, and record allocation decisions and unmet needs. | FHIR Location |
| Chart unit care | Show the unit's patients on one screen with observations, fluids and infusions, linked to the anesthesia record. | FHIR Observation |
| Hand over unit patients | Produce a unit handover for each patient with the plan, medicines and limits of care. | Elevate exploratory work |

#### CC-INP-05 Discharge planning and summaries

Checklist, summary, follow-up appointments.

| Capability | Description | Source |
|---|---|---|
| Plan the discharge | Record the expected discharge date and the decision to discharge today, and let billing, pharmacy and therapists prepare. | FHIR Encounter |
| Keep a discharge checklist | Track take-home medicines, teaching, follow-up, the summary and the bill on one checklist, and refer families who cannot pay. | FHIR MedicationRequest |
| Write the discharge summary | Draft the discharge summary from the record for the doctor to sign, give the patient a copy in their language, and send it to the referring clinic. | AHI 5.7.2; FHIR Composition |
| Arrange follow-up | Book follow-up appointments with reminders and name a responsible person for results pending at discharge. | FHIR Appointment |
| Measure discharge delays | Record when discharge was ordered and when papers and bill were ready, and report the delay. | AHI 3.2.1.2 |

#### CC-INP-06 Palliative care

Symptom control, family support, end-of-life planning.

| Capability | Description | Source |
|---|---|---|
| Support the family | Respect the family's choice of service for end-of-life arrangements. | Elevate exploratory work |

#### CC-INP-07 Death and mortuary

Death records, cause of death (ICD-10), body tracking, certificates.

| Capability | Description | Source |
|---|---|---|
| Confirm a death | Record the confirmation of death after an identity check, close the admission, stop orders and notify the ward, billing and mortuary. | FHIR Encounter |
| Certify and notify a death | Produce the death certificate with coded causes, notify the registrar, and track missing certificates and documents. | Clinical standard: ICD-10; Law: death registration |
| Handle police cases | Flag deaths reportable to the police or coroner and hold release until clearance is recorded. | Law: reportable deaths |
| Receive and track bodies | Receive bodies after an identity check, tag them, record their condition and every move, and list bodies held with their status. | Elevate exploratory work |
| Run the mortuary | Record post-mortems, outside samples, procedures, call-outs and daily fees, and report mortuary use. | FHIR ChargeItem |
| Support the family | Record who was told, identifications, viewings and belongings handed over, call the chaplain, and give the family a guide to next steps. | Elevate exploratory work |
| Release a body | Release a body only when tag, record and permit match, without delay for unpaid bills unless the hospital rules so, and keep the release working offline. | Elevate exploratory work |

### 8. Perioperative care

#### CC-PER-01 Operating room scheduling

Lists by room and day, case status.

| Capability | Description | Source |
|---|---|---|
| Request and book theater | Request theater from the ward, emergency department or clinic, and keep a prioritized surgical waiting list. | AHI 4.2.1.2; FHIR ServiceRequest |
| Build the theater list | Build each room's daily list with readiness, emergencies, closed rooms, anesthetist assignments, implant stock and case order. | AHI 4.2.1.2; FHIR Appointment |
| Plan surgical camps | Book theater time for a surgical camp and check each camp patient's readiness. | Elevate exploratory work |
| Prepare the patient | Complete a pre-operation checklist that theater sees and print fasting instructions in the family's language. | Elevate exploratory work |
| Record the operation | Record times, room, team and delays for each operation and produce the theater register. | AHI 4.9.1, 7.10.1; FHIR Procedure |
| Report theater activity | Count operations, emergencies and cancellations, and show late starts, turnaround times and incidents. | Elevate exploratory work |
| Work offline | Store the day's list, patient summaries, checklist, counts and register on the device for use without a network. | Elevate exploratory work |
| Schedule theater blocks | Allocate theater time in blocks for each surgeon or team, cancel or move a whole block, and keep a note for each theater day. | Bahmni comparison |

#### CC-PER-02 WHO Surgical Safety Checklist

Sign in, time out, sign out.

| Capability | Description | Source |
|---|---|---|
| Sign in | Show consent, site, allergies and fasting on one screen, record the briefing and site mark, and stop until every item is confirmed. | Clinical standard: WHO Surgical Safety Checklist |
| Time out | Show the time out as a short script with images and side checked against consent, including eye and lens checks, before it can be completed. | Clinical standard: WHO Surgical Safety Checklist |
| Sign out | Record the specimen, final count and instructions, show what is missing, and refuse sign out while a count is wrong without a reason. | Clinical standard: WHO Surgical Safety Checklist |
| Count instruments and swabs | Keep a running count with items added or removed as new entries that can never be edited. | Elevate exploratory work |
| Record sterile-field breaches | Record each breach of the sterile field and count breaches for the month. | Elevate exploratory work |
| Keep the checklist record | Allow not-applicable items with reasons, add late items as new entries, and keep the checklist working offline. | Clinical standard: WHO Surgical Safety Checklist |
| Report compliance | Show checklist completion by item and time of day and the items most often missed. | Clinical standard: WHO Surgical Safety Checklist |

#### CC-PER-03 Anesthesia record

Pre-operative assessment, intra-operative chart, recovery.

| Capability | Description | Source |
|---|---|---|
| Assess before anesthesia | Record the pre-anesthesia assessment, airway, physical status, risks, plan and consent, with results shown beside it, and mark cases not fit yet. | AHI 7.10.1.11; FHIR Consent |
| Chart the anesthetic | Record the team, technique, drugs, events, fluids and blood loss on a timeline with monitor values, trends and target ranges. | AHI 7.10.1.2, 7.10.1.3, 7.10.1.7, 7.10.1.8, 7.10.1.14; FHIR Observation; FHIR MedicationAdministration; FHIR Consent |
| Flag a difficult airway | Record airway management details, show a difficult airway alert, and print a letter for the patient. | FHIR Flag |
| Supervise anesthesia | Let supervising anesthesiologists review plans, give recorded advice and watch live charts, and warn when a case exceeds a nurse anesthetist's scope. | Elevate exploratory work |
| Hand over after anesthesia | Summarize the anesthetic for handover and turn post-operative orders and the pain plan into orders for recovery and the ward. | FHIR MedicationRequest |
| Check anesthesia machines | Record the daily machine check by item, raise work orders for faults, and link the machine to each anesthetic. | Elevate exploratory work |
| Report anesthesia activity | Count anesthetics by type and grade and their complications. | Elevate exploratory work |

#### CC-PER-04 Recovery room

Post-anesthesia observations and discharge criteria.

| Capability | Description | Source |
|---|---|---|
| Receive from theater | Receive the patient with the anesthesia record and instructions, show who is coming, and record bay checks. | Elevate exploratory work |
| Observe in recovery | Record observations, pain, oxygen, neurological and spinal recovery, events, medicines and controlled drugs given. | FHIR Observation; FHIR MedicationAdministration; Law: controlled drugs |
| Discharge from recovery | Score discharge criteria against the patient's baseline, record who discharged them, and show patients waiting for a bed. | Elevate exploratory work |
| Hand over to the ward | Send or print the recovery summary and call criteria with the patient to the ward. | Elevate exploratory work |
| Report recovery activity | Report time in recovery, pain, temperature and events from the recovery record. | Elevate exploratory work |

### 9. Maternal and child health

#### CC-MCH-01 Antenatal care

Visits, risk screening, ultrasound, education.

| Capability | Description | Source |
|---|---|---|
| Run antenatal visits | Open an antenatal record with the due date, risk screening and national contact schedule, record tests and birth wishes, book contacts and fill the woman's booklet. | FHIR EpisodeOfCare; FHIR Observation; FHIR Appointment |
| Flag danger signs | Flag danger signs in pregnancy from readings and answers and show the national guideline's next step. | Elevate exploratory work |
| Share the antenatal record | Show pregnancy status on every screen, send findings to the referring clinic, and hide fetal sex in reports where required. | Law: prenatal sex determination |
| Report antenatal coverage | Count antenatal contacts per woman against the national target and map where coverage is low. | Elevate exploratory work |

#### CC-MCH-02 Labor and delivery

Labor board, partograph, delivery record.

| Capability | Description | Source |
|---|---|---|
| Admit to the labor ward | Send a woman in labor straight to the labor ward with her antenatal and triage records and a summary of what the ward needs. | Elevate exploratory work |
| Chart labor | Start and keep a partograph with alert and action lines and warnings, shared by midwife and obstetrician, offline when needed. | AHI 7.4.1, 7.6.1; Clinical standard: partograph |
| Run the labor board | Show each woman's stage, risks and checks due, staffing ratios, handover summaries and the shift's emergency tray checklist. | AHI 7.4.1; FHIR Task |
| Record the birth | Record the birth, oxytocin and placenta in a few taps, start postnatal observations, and fill the delivery register. | FHIR Observation; FHIR MedicationAdministration; Clinical standard: Apgar |
| Record obstetric emergencies | Alert help at once, guide the bleeding steps, and record times and blood loss live or late. | AHI 4.9.1; FHIR Communication |
| Care after a stillbirth | Record a stillbirth and its causes, follow the country's notification rules, and mark the mother's record to prevent hurtful messages. | FHIR Flag; Law: birth and death registration |
| Register and notify births | Show births and deaths with outstanding registration or notification tasks. | Law: birth and death registration |

#### CC-MCH-03 Postnatal care

Mother and baby checks, family planning.

| Capability | Description | Source |
|---|---|---|
| Provide family planning | Record counseling and the method chosen privately, show when the next dose is due, track stock and waiting lists, and keep young people's visits confidential. | Elevate exploratory work |
| Teach mothers | Show danger signs in the mother's language and record teaching with her show-back. | Elevate exploratory work |
| Discharge mother and baby | Show a joint postnatal discharge checklist and the bill status without holding mother and baby for payment. | Elevate exploratory work |

#### CC-MCH-04 Newborn and neonatal care

Newborn registration, neonatal unit charting, kangaroo care.

| Capability | Description | Source |
|---|---|---|
| Register the newborn | Print matching mother and baby bands, add the name later, link the baby to the mother's cover, and show newborns still needing registration or notification. | FHIR Coverage; Law: birth and death registration |
| Care for the newborn | Show the newborn's first-day checklist of vitamin K, eye care, examination and first feed. | Elevate exploratory work |

#### CC-MCH-05 Pediatrics and growth

WHO growth charts, nutrition screening (MUAC), milestones.

| Capability | Description | Source |
|---|---|---|
| Measure growth | Record weights with method, plot WHO growth charts, warn on faltering growth, mark estimated weights, and show children due to be weighed. | AHI 5.4.1.6; FHIR Observation; Clinical standard: WHO child growth standards |
| Screen nutrition | Classify MUAC by national cut-offs and suggest the next step. | FHIR Observation |
| Treat malnutrition | Track weight gain per kilogram per day, recalculate feeds from the new weight, and enroll children in feeding programs. | FHIR NutritionOrder |
| Follow up children | Set follow-up dates from the schedule and remind the clinic of children due. | FHIR Appointment |
| Report nutrition outcomes | Report weight gain, length of stay and outcomes for malnourished children. | Elevate exploratory work |

#### CC-MCH-06 Immunization

National schedule, reminders, reports.

| Capability | Description | Source |
|---|---|---|
| Record vaccines | Record each vaccine with batch and expiry, refuse expired batches, record doses from the patient's card or other hospitals, birth doses and doses not given. | AHI 4.5.3.5; FHIR Immunization; Clinical standard: GS1 barcodes |
| Track the schedule | Show each child's vaccines against the national schedule, add missed doses to follow-up, remind wards before discharge, and show expected visits. | AHI 4.5.3.5; FHIR Immunization |
| Keep the cold chain | Record fridge temperatures and cold chain breaks with batch decisions, and apply open-vial rules to vaccine stock. | Elevate exploratory work |
| Report coverage | Calculate immunization coverage and drop-out rates for the catchment population. | Elevate exploratory work |
| Work offline | Keep immunization, growth and antenatal visits working offline and add the doses to the clinic's tally on reconnection. | Elevate exploratory work |

### 10. Specialty care

#### CC-SPC-01 Specialty clinics

Dental, eye care, physiotherapy, mental health, dialysis sessions.

| Capability | Description | Source |
|---|---|---|
| Check safety before a session | Show the latest observations and warning score before a treatment session and warn when it is unsafe. | FHIR Observation |
| Review in clinic | Show the operation note, implants and latest X-rays together in clinic. | Elevate exploratory work |

#### CC-SPC-02 Dental care

Dental chart, procedures and dental imaging.

| Capability | Description | Source |
|---|---|---|
| Chart the teeth | Chart each tooth and surface by FDI number with its history, coded diagnoses, X-ray and planned procedure. | AHI 4.5.9; FHIR Condition; Clinical standard: FDI tooth numbering |
| Plan and price treatment | Hold multi-visit treatment plans, price them by payer, apply free care rules and pre-authorization, and flag unpaid work. | AHI 4.5.7.2; FHIR CarePlan |
| Treat safely | Check patient and tooth before extraction, show anticoagulants, safe anesthetic doses and infection danger signs, ask about pregnancy before X-rays, and log near misses. | AHI 4.5.3.3, 4.5.3.4; FHIR AdverseEvent; Law: radiation safety |
| Record dental procedures | Record each procedure with code, tooth, materials and anesthetic batch, senior countersignature and outside laboratory work. | AHI 4.5.11, 4.9.1; FHIR Procedure; FHIR Provenance |
| Sterilize instruments | Record sterilizer cycles, trace each pack to the patient, and find everyone affected by a failed cycle. | Elevate exploratory work |
| Work offline | Keep the chart, notes, procedures and dental X-rays working offline and attach them when connected. | Elevate exploratory work |
| Screen in schools | Run school dental screening offline with school consent and expect referred children at the clinic. | Elevate exploratory work |
| Report dental activity | Produce the government oral health report and income by payer, and list procedures with incomplete records. | Elevate exploratory work |

#### CC-SPC-03 Eye care

Eye examinations, refraction, cataract surgery and eye camps.

| Capability | Description | Source |
|---|---|---|
| Examine the eyes | Record vision and pressure for each eye with trends, dilation, photos and injury drawings, check driving standards, and treat emergencies first. | AHI 7.7.1.1, 7.7.1.2; FHIR Observation; FHIR DocumentReference; Clinical standard: WHO vision categories; Law: driver vision standards |
| Prescribe and supply glasses | Record refractions, give ready-made glasses, take optical orders and run the optical shop's stock and income. | FHIR VisionPrescription |
| Run cataract surgery | Keep a waiting list, calculate lens power, check fitness, run the eye time out, record the operation and track outcomes and infections. | AHI 4.5.3.8; FHIR DeviceRequest; FHIR Procedure; FHIR Observation; Clinical standard: WHO Surgical Safety Checklist |
| Treat the retina | Record retinal images and grade diabetic eye disease, laser sessions and eye injections. | FHIR Procedure |
| Run eye camps | Screen offline at camps, book patients onto camp surgery lists, and follow them up by phone. | Elevate exploratory work |
| Treat eye conditions | Record minor eye procedures and their charges, refused certificates, and printed eye-drop plans. | AHI 4.9.1; FHIR Procedure |
| Report eye care outcomes | Report cataract outcomes by camp and surgeon against WHO targets and daily counts. | Elevate exploratory work |

#### CC-SPC-04 Cardiology

Cardiac assessments, procedures and follow-up.

| Capability | Description | Source |
|---|---|---|
| Assess the heart | Record cardiac assessments such as ECG and echocardiography findings. | Elevate exploratory work |
| Record cardiac procedures | Record cardiac procedures and their results. | Elevate exploratory work |
| Follow up cardiac patients | Schedule and record follow-up for patients with heart conditions. | Elevate exploratory work |

#### CC-SPC-05 Oncology

Cancer care plans, chemotherapy protocols and treatment cycles.

| Capability | Description | Source |
|---|---|---|
| Plan cancer care | Record the diagnosis, stage and treatment plan for each cancer patient. | Elevate exploratory work |
| Run chemotherapy protocols | Order chemotherapy from approved protocols with dose checks. | Elevate exploratory work |
| Track treatment cycles | Track each cycle given, delayed or changed, and the response. | Elevate exploratory work |

#### CC-SPC-06 Dialysis

Dialysis schedules, sessions, machines and monitoring.

| Capability | Description | Source |
|---|---|---|
| Schedule dialysis sessions | Schedule patients into dialysis slots and machines. | Elevate exploratory work |
| Record a dialysis session | Record each session's settings, observations and complications. | Elevate exploratory work |
| Manage dialysis machines | Track machines, their cleaning and their maintenance. | Elevate exploratory work |

### 11. Behavioral and mental health

#### CC-MHL-01 Mental health screening

Standard screening questionnaires for depression, anxiety and risk of self-harm.

| Capability | Description | Source |
|---|---|---|
| Screen for mental health | Offer standard and adolescent questionnaires in the client's language, scored automatically, with a clear next step. | FHIR QuestionnaireResponse |
| Assess risk | Record a structured risk assessment and send a positive self-harm answer straight to the counselor as urgent. | FHIR QuestionnaireResponse; FHIR ServiceRequest |
| Protect mental health information | Restrict mental health answers and notes to the treating team, log every view, and keep details off staffing screens. | AHI 10.7.4; FHIR AuditEvent |

#### CC-MHL-02 Counseling

Counseling sessions and treatment plans, with protected notes.

| Capability | Description | Source |
|---|---|---|
| Manage referrals | Show the counselor appointments and open referrals with urgency, flag long waits, record interim safety measures, and book assessments wherever the patient is. | FHIR ServiceRequest; FHIR Task; FHIR Appointment |
| Hold sessions | Keep protected notes and a shared summary for each session, show who read the summary, and work offline. | FHIR Consent |
| Plan for safety | Record a take-home safety plan and share only the risk level and staff actions with the ward. | FHIR CarePlan |
| Protect counseling records | Record a minor's consent and safety concerns with restricted access, and keep staff counseling hidden from managers. | FHIR Consent |
| Manage the caseload | Show each counselor's open clients, last contact, risk level and caseload figures. | Elevate exploratory work |

#### CC-MHL-03 Psychiatric care

Outpatient and inpatient psychiatry, including legal forms for involuntary care.

| Capability | Description | Source |
|---|---|---|
| Plan for ward safety | Record a ward safety plan for a patient at risk, including who stays with them and what was removed. | FHIR CarePlan; FHIR Task |

#### CC-MHL-04 Substance use care

Assessment, treatment and follow-up for alcohol, tobacco and drug use.

| Capability | Description | Source |
|---|---|---|
| Screen and intervene | Record a substance use screening and brief intervention with the plan. | FHIR QuestionnaireResponse |
| Support withdrawal care | Show ward nurses the withdrawal signs to watch from the counselor's plan without the protected notes. | Elevate exploratory work |

### 12. Rehabilitation and allied health

#### CC-REH-01 Physiotherapy

Assessments, treatment plans and sessions.

| Capability | Description | Source |
|---|---|---|
| Manage referrals | Show therapy referrals by ward with reason and referrer, the surgeon's notes and imaging, and link sessions to them. | AHI 4.9.1 |
| Assess the patient | Record standard assessments with precautions, red flags and other therapists' results shown. | AHI 7.8.1; FHIR Observation |
| Plan treatment | Record goals and plans, show progress, and put the nurses' part and mobility limits on the ward's tasks and board. | FHIR CarePlan; FHIR Task; FHIR Flag |
| Record sessions | Record each session briefly, offline when needed, and book the next visit to suit the family. | AHI 7.8.1; FHIR Appointment |
| Teach the family | Build illustrated home exercise programs in the family's language and record teaching and adherence. | Elevate exploratory work |
| Manage the caseload | Assign patients to staff by scope, preload the day's patients on the device, and count sessions. | Elevate exploratory work |

#### CC-REH-02 Occupational therapy

Assessments, treatment plans and sessions.

| Capability | Description | Source |
|---|---|---|
| Refer to occupational therapy | Refer a patient to occupational therapy from the physiotherapy record. | FHIR ServiceRequest |

#### CC-REH-03 Speech and language therapy

Assessments, treatment plans and sessions.

| Capability | Description | Source |
|---|---|---|
| Share swallow assessments | Show a signed swallow assessment to the dietitian and kitchen at once. | Elevate exploratory work |

#### CC-REH-04 Respiratory therapy

Ventilation, oxygen and respiratory treatments.

| Capability | Description | Source |
|---|---|---|
| Record respiratory treatment | Record peak flow before and after treatment and show the change. | FHIR Observation |

#### CC-REH-05 Prosthetics and orthotics

Fitting and follow-up of limbs, braces and aids.

| Capability | Description | Source |
|---|---|---|
| Issue aids | Record donated equipment given to a patient. | Elevate exploratory work |

### 13. Whole-person care

#### CC-WPC-01 Lifestyle medicine

NEWSTART-based plans, group programs, outcome tracking.

| Capability | Description | Source |
|---|---|---|
| Refer to the program | Record lifestyle advice and refer patients into the lifestyle program with the reason and latest readings. | FHIR ServiceRequest |
| Provide education material | Print education material in the patient's language. | Elevate exploratory work |

#### CC-WPC-02 Chaplaincy and spiritual care

Consent-based referrals, visits, spiritual-needs screening.

| Capability | Description | Source |
|---|---|---|
| Refer to spiritual care | Let any staff refer a patient to the chaplain from the record with the patient's consent, mark urgent referrals, and hand referrals within the team. | FHIR Consent |
| Record visits | Let the chaplain record visits, consent and family follow-up on a phone, offline when needed, and share agreed messages with nurses. | FHIR Consent |
| Protect spiritual care notes | Keep chaplaincy notes private to the spiritual care team, out of management reports, and never list patients by faith or attendance. | Elevate exploratory work |
| Work the chaplain's list | List referrals and visits from every ward with consent shown, record declined visits without counting them against anyone, and post staff notices. | Elevate exploratory work |
| Refer to faith leaders | Keep a directory of local faith leaders and refer patients of any faith at their request. | Elevate exploratory work |
| Report spiritual care | Report spiritual care as a service: referrals, visits, response times and declined visits. | Elevate exploratory work |

#### CC-WPC-03 Social work and charity assessment

Means testing and assessment for charity care.

| Capability | Description | Source |
|---|---|---|
| Assess for charity care | Use one short charity assessment form with consent, show the family's share of the bill, attach supporting notes, keep finances private, and print the decision. | FHIR Consent |
| Screen social needs | Screen for social needs, code each need on the problem list, and check at the next screening whether it was met. | FHIR QuestionnaireResponse; FHIR Condition |
| Manage referrals | Collect referrals from wards, the emergency department, billing and chaplaincy in one list and flag urgent cases. | FHIR ServiceRequest |
| Protect children | Offer the country pack's child protection checklist, record reporting decisions, removals and safety plans, and show staff who the guardian is. | FHIR RelatedPerson; Law: child protection reporting |
| Hold family meetings | Plan and record family meetings and share only what invited professionals need. | Elevate exploratory work |
| Record social work actions | Record the social worker's actions and agreements with restricted detail, and show the day's cases and decisions. | Elevate exploratory work |

### 14. Diagnostics

#### AS-DXS-01 Laboratory

Specimens, worklists, results, verification, LOINC codes.

| Capability | Description | Source |
|---|---|---|
| Manage bench worklists | Give each bench a worklist of ordered tests by urgency, accept paper walk-in requests, track samples sent to outside laboratories, and hand open work to the next shift. | AHI 4.8.1.6; FHIR ServiceRequest; FHIR Specimen |
| Collect and label specimens | Print barcode labels from the order, give each specimen an accession number, receive it with one scan, reject unsuitable specimens with a reason, and never allow a label to be added to an unlabeled tube in the laboratory. | AHI 4.8.1, 4.8.2, 4.8.3.1, 6.1.1, 6.1.2.1, 6.1.2.2; FHIR Specimen; FHIR ServiceRequest; FHIR Task |
| Enter and check results | Enter results by hand or from a batch run with units and reference ranges, flag abnormal, critical and implausible values, and show the previous result and any reruns. | FHIR Observation |
| Verify and release results | Let only authorized technicians verify and release results, keep the original when a result is corrected, and record each critical-value call. | AHI 4.8.7; FHIR DiagnosticReport; FHIR Communication |
| Report results | Send results to the clinician and the chart, print result slips, flag notifiable results, track turnaround times, and show workload and rejection indicators to management. | AHI 4.8.6, 6.1.4; FHIR DiagnosticReport; FHIR Observation; Law: notifiable diseases |
| Control quality | Record quality control runs, external quality assessment, equipment temperatures and reagent lots, and hold results until controls have passed. | Elevate exploratory work |
| Charge for tests | Create the test charge when a test is ordered or done, as the hospital sets. | Elevate exploratory work |
| Work offline | Keep worklists, result entry, verification and printing working during an outage, then send held results in the order they were verified. | Elevate exploratory work |
| Attach outside reports | Attach a reference laboratory's report to the result it supports, and record why a test was referred out, such as reagent out of stock. | Bahmni comparison |

#### AS-DXS-02 Lab analyzer interfaces

Results straight from analyzers (HL7 v2, ASTM).

| Capability | Description | Source |
|---|---|---|
| Exchange data with analyzers | Send connected analyzers the tests ordered for each sample, take their results back, and queue results while a link is down. | AHI 4.8.4, 4.8.5, 6.1.3; FHIR Observation |
| Monitor analyzer links | Show each analyzer link's state, alert staff when it fails, allow checked manual entry while it is down, and count manual versus interfaced results. | Elevate exploratory work |

#### AS-DXS-03 Microbiology

Cultures, sensitivities, antimicrobial resistance reports.

| Capability | Description | Source |
|---|---|---|
| Request cultures | Send a specimen to microbiology together with the patient's current antibiotic. | FHIR Specimen |
| Report antimicrobial resistance | Summarize organisms and their antibiotic resistance by ward and period. | Elevate exploratory work |

#### AS-DXS-04 Blood bank and transfusion

Donors, blood units, crossmatch, transfusion reactions.

| Capability | Description | Source |
|---|---|---|
| Request blood | Let clinicians request blood or an urgent crossmatch, show the request's progress, and record the patient's consent or a decision not to transfuse. | FHIR ServiceRequest; FHIR Consent |
| Group, crossmatch and reserve units | Record blood groups and crossmatch results against their samples, hold crossmatched units for a set time, and release reserved units back to stock. | FHIR Specimen; FHIR Observation; FHIR BiologicallyDerivedProduct |
| Manage blood stock and donors | Receive blood units into stock, show stock by group and expiry, warn on low unreserved stock, and keep donors and their screening apart from patient records. | FHIR BiologicallyDerivedProduct; Law: data protection |
| Issue and transfuse safely | Block issue until a unit's tests are negative, check unit, patient and request by scan, require a two-person bedside check, and schedule transfusion observations. | FHIR Observation |
| Manage transfusion reactions | Record a suspected reaction, run and classify the investigation, link it to the incident report, and keep it on the patient's record for future transfusions. | FHIR Task; FHIR AdverseEvent; FHIR Flag |

#### AS-DXS-05 Pathology

Histology and cytology reports.

| Capability | Description | Source |
|---|---|---|
| Request pathology tests | Create the pathology request and print a specimen label with two identifiers from the patient's record. | FHIR ServiceRequest; FHIR Specimen |

#### AS-DXS-06 Radiology

Worklists, structured reports.

| Capability | Description | Source |
|---|---|---|
| Request and book examinations | Accept electronic or paper imaging requests, book ultrasound lists, and record outside films as placeholder examinations. | AHI 4.2.1.2, 7.9.4, 7.9.7; FHIR ServiceRequest; FHIR Appointment; FHIR ImagingStudy |
| Manage imaging worklists | Show radiographers who is waiting for which examination, show radiologists what is not yet reported, and alert the on-call radiographer to urgent requests. | FHIR ServiceRequest; FHIR ImagingStudy |
| Perform examinations safely | Check the patient and the pregnancy question before exposure, record exposure settings and protection, and record the daily equipment check. | FHIR ImagingStudy; Law: radiation safety |
| Report examinations | Keep preliminary and final reports with structured measurements, flag urgent findings, and send reports and images to the requesting clinician and the chart. | AHI 7.9.1, 7.9.2, 7.9.3; FHIR DiagnosticReport; FHIR Observation |
| Monitor imaging quality | Show the day's examinations by type and report repeat exposures by reason and radiographer. | Elevate exploratory work |

#### AS-DXS-07 Imaging archive (PACS) link

Images in a PACS such as Orthanc, viewed from the chart.

| Capability | Description | Source |
|---|---|---|
| Exchange with the archive | Send worklists and accession numbers to imaging machines, exchange reports and patient identity updates with the archive, and let staff correct image details with a reason. | AHI 7.9.5, 7.9.6.1, 7.9.6.2, 7.9.6.3, 7.9.6.4, 7.9.6.5 and 3 more; FHIR ImagingStudy; FHIR DiagnosticReport; Clinical standard: DICOM |
| View images from the chart | Show images from the patient's record at the bedside, in theater and to the wider care team. | Elevate exploratory work |
| Check image identity | Warn when the patient details inside an image do not match the patient record. | Clinical standard: DICOM |
| Work offline | Keep the imaging worklist, examinations and images working in the department when the network is down. | Elevate exploratory work |

#### AS-DXS-08 Point-of-care testing

Bedside test devices and results.

| Capability | Description | Source |
|---|---|---|
| Record bedside tests | Record point-of-care results such as bedside glucose in the visit and show them next to laboratory results for the same test. | FHIR Observation |

#### AS-DXS-09 Cardiopulmonary tests

ECG, echocardiography, lung function and stress tests, with reports.

| Capability | Description | Source |
|---|---|---|
| Report cardiopulmonary tests | Show an ECG or other test with its request and let the clinician record what it shows. | FHIR Observation |

### 15. Pharmacy

#### AS-PHA-01 Dispensing

Prescriptions to dispense, allergy hard stops, labels.

| Capability | Description | Source |
|---|---|---|
| Receive prescriptions | Queue prescriptions by time and urgency, enter paper prescriptions, and handle repeats and refills within the dispensary's rules. | FHIR MedicationRequest |
| Review prescriptions | Give the pharmacist a review queue, stop on allergies, structure free-text orders, calculate quantities, and query the prescriber. | AHI 4.5.4.3, 4.7.1; FHIR MedicationRequest; FHIR Communication |
| Dispense safely | Pick earliest-expiry batches, check each item by scan, confirm two identifiers and who collects, record preparer and checker, and never hold back emergency medicines. | AHI 4.7.2; FHIR MedicationDispense; Clinical standard: GS1 barcodes; Law: controlled drugs |
| Label and counsel | Print labels in the patient's language, with pictograms where needed, and record the counseling given. | FHIR MedicationDispense |
| Supply part of a prescription | Dispense part of a prescription when stock is short, track the balance owed, and close it when collected or expired. | FHIR MedicationDispense |
| Track stock and charges | Reduce stock by batch as items are dispensed, charge each item, handle returns and refunds, and reconcile the day's dispensing with charges and payments. | AHI 4.7.3; FHIR ChargeItem |
| Link dispensing cabinets | Support automated dispensing cabinets on wards through a supplier integration. | Elevate exploratory work |
| Work offline | Keep dispensing, labels and stock counts working on the pharmacy computer without a network. | Elevate exploratory work |
| Dispense and take payment in one step | At small sites, let one person dispense, invoice and take payment in one step, as a setting, with the same checks as the full process. | Bahmni comparison |

#### AS-PHA-02 Pharmacy stock

Batches, expiry, first-expiry-first-out, reorder levels.

| Capability | Description | Source |
|---|---|---|
| Receive stock | Receive goods against the order with batch and expiry, warn on short expiry, and show cost price changes for approval. | FHIR SupplyDelivery |
| Track batches and expiry | Carry the batch on every movement, apply first-expiry-first-out, warn before expiry, and quarantine a batch everywhere after a cold-chain excursion. | Elevate exploratory work |
| Hold stock by store | Hold stock by store, including ward stores and the night cupboard, transfer it between stores by batch, and top up ward stores to par levels. | AHI 4.7.3; FHIR SupplyDelivery; FHIR SupplyRequest |
| Keep program stock apart | Keep program and donated stock separate with its own sources and reports, and never charge for it. | Elevate exploratory work |
| Count stock | Run full stocktakes and blind cycle counts, and explain and value each difference. | Elevate exploratory work |
| Manage reorder levels | Warn at reorder levels, suggest order quantities, count unmet demand, and show items out of stock. | Elevate exploratory work |
| Value stock and losses | Value stock by the hospital's costing method, record losses with their value, and report stock-out days. | Elevate exploratory work |

#### AS-PHA-03 Formulary

The hospital's medicine list, substitutions, restrictions.

| Capability | Description | Source |
|---|---|---|
| Maintain the formulary | Keep each formulary medicine's details and prices, apply committee decisions with an effective date, and maintain the high-risk and do-not-crush lists. | AHI 4.7.4; FHIR Medication |
| Manage order sentences | Check order sentences against formulary dose limits and record who approved each one. | Elevate exploratory work |
| Prescribe from the formulary | Let clinicians pick medicines from the formulary and see which are out of stock, with suggested alternatives. | AHI 4.5.4.1; FHIR Medication |

#### AS-PHA-04 Controlled drugs register

Legal register for controlled medicines.

| Capability | Description | Source |
|---|---|---|
| Keep controlled drug registers | Keep pharmacy, ward and theater registers with running balances, two-person entries and late entries, and print them in the legal format. | Law: controlled drugs |
| Issue controlled drugs to wards | Link each pharmacy issue to the ward's or theater's receipt with two signatures. | FHIR SupplyDelivery; Law: controlled drugs |
| Record controlled-drug doses | Record each controlled-drug dose or infusion given against the register. | FHIR MedicationAdministration; Law: controlled drugs |
| Count and reconcile | Count at each shift change with witnesses, keep differences open until explained, and produce the monthly reconciliation. | Law: controlled drugs |
| Destroy controlled drugs | Record the witnessed destruction of expired, returned and broken controlled drugs. | Law: controlled drugs |
| Work offline | Keep the register working without a network and reconcile any paper register used during an outage. | Law: controlled drugs |

#### AS-PHA-05 Antimicrobial stewardship

Restricted antibiotics, approvals, usage reports.

| Capability | Description | Source |
|---|---|---|
| Approve restricted antibiotics | Show the restriction when a restricted antibiotic is ordered, route it to an authorized approver, and set a review date. | FHIR MedicationRequest |
| Report antibiotic use | Show antibiotic use by ward over time beside resistance data. | Elevate exploratory work |

### 16. Therapeutic support services

#### AS-TSS-01 Dietetics and nutrition

Therapeutic diets, diet orders to the kitchen.

| Capability | Description | Source |
|---|---|---|
| Order diets | Record diet orders and fasting states, tell the kitchen at once when they change, flag patients with no diet order, and print bedside signs. | FHIR NutritionOrder |
| Assess and plan nutrition care | Refer patients to the dietitian, give a worklist of referrals and screening flags, and record assessments and care plans shared with the care team. | FHIR ServiceRequest; FHIR NutritionOrder |
| Plan feeding regimens | Record a feeding plan or tube feeding regimen with feed, volume and times. | FHIR NutritionOrder |
| Record food intake | Record food brought by the family when it matters for care. | Elevate exploratory work |

#### AS-TSS-02 Sterile supplies (CSSD)

Instrument set tracking and sterilization records.

| Capability | Description | Source |
|---|---|---|
| Reprocess sets | Record sets returned for washing, handle sets from infected cases, and send faulty instruments for repair with their history. | Elevate exploratory work |
| Run sterilizers | Record each sterilizer cycle and daily test, block packs without a passed result, and link sterilizer faults to the affected loads. | Elevate exploratory work |
| Track instrument sets | Show where each set is and whether it is sterile, record moves and loans by label scan, and flag incomplete sets. | Elevate exploratory work |
| Supply sets to theater | Show the sets the theater list needs, show a set's sterilization record at scan, and record indicator checks and refused sets. | Elevate exploratory work |
| Link sets to patients | Link each opened set and implant to the patient and case, and show sets opened with no patient link. | FHIR Procedure |
| Recall a failed load | Block every pack from a failed load, find the patients it was used on, and record the decision about those exposed. | Elevate exploratory work |

## 6. Hospital Operations

### 19. Advancement and development

#### RF-ADV-01 Donor relationships

Donors, churches and partner organizations, with their history of giving.

| Capability | Description | Source |
|---|---|---|
| Keep donor records | Keep one record per donor, church or partner, with preferences and linked visiting teams, separate from patient records. | Law: data protection |
| Merge duplicate donors | Suggest possible duplicate donors and let a person merge them. | Elevate exploratory work |
| Respect donor wishes | Stop all appeals and messages to a donor at once on request. | Law: data protection |
| Handle donor requests | Record donor requests and offers of help and route them to the right department. | Elevate exploratory work |

#### RF-ADV-02 Gifts and acknowledgments

Recording gifts, receipts and thank-you letters, linked to restricted funds.

| Capability | Description | Source |
|---|---|---|
| Record gifts | Record each gift once with its donor, amount, purpose and restrictions, including memorial, mobile money and online gifts. | Elevate exploratory work |
| Track pledges | List overdue pledges with the donor's contact history. | Elevate exploratory work |
| Thank donors | Prepare thanks suited to the donor and gift and show gifts not yet thanked. | Elevate exploratory work |
| Reconcile gifts with finance | Show gifts in development and in the ledger side by side and list differences. | Elevate exploratory work |
| Retire gift records | Keep gift records for the retention period, then make them anonymous. | Law: data protection; Law: financial record retention |

#### RF-ADV-03 Campaigns and appeals

Fundraising campaigns and their results.

| Capability | Description | Source |
|---|---|---|
| Run a campaign | Track a campaign's target, gifts and pledges against the budget and needs it serves. | Elevate exploratory work |
| Publish progress | Produce a public progress figure without donors' names unless they agree. | Law: data protection |

#### RF-ADV-04 Sponsored patient care

Sponsors who fund a patient's surgery or treatment, with reports back to them.

| Capability | Description | Source |
|---|---|---|
| Enroll sponsored patients | Link a patient to a sponsored care program with the family's consent and sharing choices. | Law: data protection |
| Pay from sponsorship | Split charges between the patient and a sponsor and link the charity to the sponsor's fund. | Elevate exploratory work |
| Report to sponsors | Report to sponsors only what consent allows, showing development staff no clinical detail. | FHIR Consent; Law: data protection |

#### RF-ADV-05 Donor impact reporting

Showing donors what their gifts achieved, without identifying patients.

| Capability | Description | Source |
|---|---|---|
| Report impact | Build donor impact reports from fund statements and charity records, using only consented stories. | Law: data protection |
| Track donor reports | Remind staff of donor reports due and keep a copy of each report sent. | AHI 8.5.4 |
| Use patient stories | Record consent for photographs and stories and keep each story within what was agreed. | FHIR Consent |

### 20. Human resources

#### IO-HRM-01 Staff records

Employees, contracts, departments (separate from patient records).

| Capability | Description | Source |
|---|---|---|
| Keep staff records | Keep each staff member's details, documents, signed pledges and approved post, with every change logged. | AHI 8.9.1.1, 8.9.1.2; FHIR Practitioner |
| Manage leavers | Make a leaver's last day stop their pay, sign-in and housing automatically. | Elevate exploratory work |

#### IO-HRM-02 Licenses and credentials

Professional licenses, certificates, expiry alerts.

| Capability | Description | Source |
|---|---|---|
| Track licenses | Keep license documents and dates on the staff record and check them against the council's register where available. | AHI 8.9.1.1; FHIR Practitioner |
| Warn before expiry | Show licenses expiring soon with progress toward renewal. | Elevate exploratory work |
| Act on expired licenses | Flag staff on duty with an expired license and record when they are taken off clinical duty. | Law: professional licensing |

#### IO-HRM-03 Medical staff privileges

What each doctor is approved to do.

| Capability | Description | Source |
|---|---|---|
| Grant privileges | Record what each clinician is approved to do, by cadre and by person, with the evidence. | Elevate exploratory work |
| Enforce privileges | Stop an order or booking outside the person's privileges. | Elevate exploratory work |
| Review privileges | List privileges due for renewal with each clinician's activity as evidence. | Elevate exploratory work |

#### IO-HRM-04 Workforce scheduling

Duty rosters, on-call, shift coverage, swaps.

| Capability | Description | Source |
|---|---|---|
| Build the roster | Build rosters from rules, skills and leave, warn on rest-hour and isolation conflicts, show overtime cost, and never count students. | Law: labor law |
| Approve rosters and extra shifts | Show rosters with rule breaks for approval and approve extra shifts and overtime. | Elevate exploratory work |
| Plan safe staffing | Show nurses on duty against patients and their needs, warn when ratios pass limits, and let wards ask for help. | Elevate exploratory work |
| Cover absences and gaps | Show who is actually on duty, move staff between wards with a reason, and call in nearby staff. | Elevate exploratory work |
| Show who is on call | Show who is on call for each service with contact details and the patients they cover. | Elevate exploratory work |
| Report staffing | Report nurses per patient by ward and shift and shifts below the hospital's standard. | Elevate exploratory work |

#### IO-HRM-05 Time and attendance

Clock-in and clock-out. Out of scope for now; sickness absence is under Leave, extra shifts under the roster.

| Capability | Description | Source |
|---|---|---|
| Record clock-ins | Store each clock-in and clock-out, including offline. | Elevate exploratory work |
| Correct time records | Flag a time clock that is wrong and let HR correct records with a reason. | Elevate exploratory work |

#### IO-HRM-06 Leave

Requests, approvals and balances, and unplanned absence such as sickness.

| Capability | Description | Source |
|---|---|---|
| Request leave | Show leave balances by type and send requests to the right approver with their effect on the roster. | AHI 8.9.1.3 |
| Record sickness absence | Record sickness absence once from the ward and handle return to work. | AHI 8.9.1.3 |
| Report absence patterns | Show sickness and overtime by department and month with patterns marked. | Law: data protection |

#### IO-HRM-07 Recruitment and onboarding

Vacancies, applicants, orientation. Out of scope.

| Capability | Description | Source |
|---|---|---|
| Manage vacancies and applicants | Record vacancies against approved posts, shortlist applicants, record panel conflicts, and keep applicant data only as long as allowed. | Law: data protection |
| Onboard staff | Keep an orientation checklist with sign-offs. | Elevate exploratory work |

#### IO-HRM-08 Performance appraisal

Goals and reviews. Out of scope.

| Capability | Description | Source |
|---|---|---|
| Run appraisals | Track appraisals and supervision meetings due and done, and keep each finished appraisal on the record. | AHI 8.9.1.4 |
| Keep appraisals fair | Keep health information and worship attendance out of appraisals. | Law: data protection |

#### IO-HRM-09 Occupational health

Staff immunizations, needle-stick injuries, fitness to work.

| Capability | Description | Source |
|---|---|---|
| Record exposures and injuries | Let staff report work injuries and exposures at once, time post-exposure prophylaxis, schedule follow-up tests, and start an incident report. | Elevate exploratory work |
| Track staff immunizations | Record staff vaccinations and test consent and remind high-risk staff privately when doses are due. | FHIR Immunization |
| Decide fitness to work | Record infection-related exclusions and food handlers' medical certificates. | Law: food hygiene |
| Monitor radiation dose | Record staff radiation dose results privately and warn when limits are approached. | Law: radiation safety |
| Keep staff health private | Keep staff health information confidential and show HR only whether follow-ups are due or done. | Law: data protection |
| Support staff wellbeing | Offer private staff support, debriefs and chaplaincy without identifying who came. | Elevate exploratory work |

#### IO-HRM-10 Volunteers and mission teams

Visiting medical teams and volunteers: credentials, schedules, licenses.

| Capability | Description | Source |
|---|---|---|
| Prepare a team visit | Hold each visiting team's dates, agreement and members' license documents, and check visiting surgeons before cases. | Law: professional licensing |
| Give visitors access | Create time-limited sign-ins for volunteers with limited access and their preferred language. | Elevate exploratory work |
| Schedule the team | Show the team's schedule and each person's local supervisor. | Elevate exploratory work |
| Report the visit | Count the work done during a team's visit. | Elevate exploratory work |

#### IO-HRM-11 Staff housing

Housing on mission compounds.

| Capability | Description | Source |
|---|---|---|
| Allocate housing | Show staff houses and occupants and keep a priority waiting list. | Elevate exploratory work |
| Book guest houses | Book guest houses for visitors' dates. | Elevate exploratory work |

#### IO-HRM-12 Payroll inputs

Monthly changes for the payroll bureau or system: starters, leavers, unpaid leave, extra hours, allowances, rent. Payroll itself is out of scope.

| Capability | Description | Source |
|---|---|---|
| Prepare payroll changes | Produce the month's payroll changes from staff records, attendance and overtime, without health information. | Law: data protection |
| Check payroll changes | Compare changes with last month, the budget and the staff on duty, for a second person to check. | Elevate exploratory work |
| Send payroll changes | Send changes in the payroll bureau's format and keep a copy. | Elevate exploratory work |

### 21. Supply chain

#### IO-SUP-01 Item master

One catalog of items, units, pack sizes, codes.

| Capability | Description | Source |
|---|---|---|
| Add items with approval | Add new items to the item list only with approval, so wards and billing use the same items. | Elevate exploratory work |

#### IO-SUP-02 Inventory and stores

Stock by store, reorder levels, stock counts.

| Capability | Description | Source |
|---|---|---|
| Keep stock records | Keep quantities and levels for each item in each store, record waste and cold-chain items, and correct issues without deleting them. | AHI 8.6.1.2, 8.6.1.3; FHIR InventoryItem |
| Manage department stores | Show each department its own stock, including ward, theater, laboratory, infection prevention and printing supplies. | AHI 8.6.2.2 |
| Count stock | Run blind counts by section and send adjustments above a limit for approval. | Elevate exploratory work |
| Track implants | Record each implant used with its batch and count loose implants like instruments. | Elevate exploratory work |
| Value stock | Show the value of stock issued and received and post it to the ledger. | AHI 9.1.1 |
| Work offline | Keep issuing, receiving and counting without a network. | Elevate exploratory work |
| Forecast stock by batch | Forecast stock by batch and expiry date, and show what will expire before it is used. | Bahmni comparison |

#### IO-SUP-03 Requisitions and distribution

Ward and department requests, issues, transfers between stores.

| Capability | Description | Source |
|---|---|---|
| Request supplies | Let any department request supplies or top up to par, flag urgent and one-patient requests, and review requests against usual use. | AHI 8.6.3.1, 8.6.3.2, 8.6.3.3, 9.1.2; FHIR SupplyRequest; FHIR Communication |
| Issue supplies | Issue by batch and earliest expiry, allow part and emergency issues, and record who received each item. | AHI 8.6.2.4, 8.6.3.5 |
| Move stock between stores | Transfer stock between stores, including the after-hours cupboard and oxygen cylinders. | AHI 8.6.2.3 |
| Receive on the ward | Receive issues on the ward, closing the request on both sides, and show what is on its way. | AHI 8.6.3.5; FHIR SupplyDelivery; Law: controlled drugs |
| Record supplies used | Take supplies used for care off the count and charge them to the patient from the price list. | FHIR ChargeItem |
| Report on use | Report use and cost by department and time from request to delivery. | Elevate exploratory work |

#### IO-SUP-04 Purchasing

Purchase orders, approvals, goods received.

| Capability | Description | Source |
|---|---|---|
| Raise orders | Turn approved requests, work orders and stock-out warnings into purchase orders. | Elevate exploratory work |
| Approve orders | Route orders to approvers by amount and allow recorded emergency purchases. | Elevate exploratory work |
| Receive goods | Receive deliveries line by line against the order, warn on short expiry, and record deliveries offline. | AHI 8.6.2.1; FHIR SupplyDelivery |
| Compare supplier prices | Compare suppliers' prices for an item, and keep purchase and purchase-return registers. | Bahmni comparison |

#### IO-SUP-05 Suppliers

Supplier records, terms, performance.

| Capability | Description | Source |
|---|---|---|
| Keep supplier records | Keep each supplier's legal details, terms and licenses, with separated duties for changes. | AHI 8.3.4.1, 8.3.4.4; FHIR Organization |
| Prevent supplier fraud | Require independent confirmation for bank detail changes and record fraud attempts on the supplier. | Elevate exploratory work |
| Measure supplier performance | Report on-time, complete and damaged deliveries and record what was agreed. | Elevate exploratory work |

#### IO-SUP-06 Tenders and supply contracts

Quotations, tenders, framework contracts.

| Capability | Description | Source |
|---|---|---|
| Run tenders | Record bids, scores, the committee's decision and members' declarations. | Elevate exploratory work |
| Evaluate offers | Check medicines offered against the formulary and quality requirements. | Elevate exploratory work |

#### IO-SUP-07 Expiry and recalls

Near-expiry alerts, product recalls, destruction records.

| Capability | Description | Source |
|---|---|---|
| Watch expiry | Show stock expiring soon wherever it is held, block expired stock, move or return it, and report expiry losses. | Elevate exploratory work |
| Recall a batch | Quarantine a recalled batch everywhere at once, find the patients who received it, contact them, and report to the regulator. | Law: product recall |
| Trace batches | Find every movement of a batch from the pharmacy to wards and patients. | Elevate exploratory work |
| Write off and destroy stock | List expired, damaged and recalled stock for write-off and record witnessed destruction. | Elevate exploratory work |

#### IO-SUP-08 Donated goods

Receiving and valuing donated supplies and medicines.

| Capability | Description | Source |
|---|---|---|
| Accept donations | Record offers of goods and equipment, route them for a decision, and record refusals with the reason. | Elevate exploratory work |
| Receive donated goods | Receive donated goods with donor, value and condition, kept separate in the books where required. | Elevate exploratory work |
| Manage program stock | Keep government and donor program stock apart and send program orders in the required format. | Elevate exploratory work |

#### IO-SUP-09 Demand forecasting

Forecasting use and planning purchases to avoid stock-outs.

| Capability | Description | Source |
|---|---|---|
| Forecast use | Forecast use by item and show stock in days of use. | Elevate exploratory work |
| Suggest orders | Suggest order quantities from use, stock, reorder levels and unmet demand. | Elevate exploratory work |
| Plan purchases | Turn the forecast into a purchase plan compared with the budget. | Elevate exploratory work |

### 22. Facilities and support services

#### IO-FAC-01 Bed management

Bed board, bed status, transfers, isolation, discharge-today list.

| Capability | Description | Source |
|---|---|---|
| Track bed status | Show which beds are occupied, free, ready or awaiting cleaning, by ward, with expected discharges. | AHI 5.3.1.1; FHIR Location |
| Find and assign beds | Show every free or soon-free bed and let authorized staff assign beds and notify the ward. | AHI 5.3.1.1, 5.3.1.2, 9.1.2; FHIR Location; FHIR Communication |
| Manage isolation rooms | Match isolation needs to available rooms and keep each room's readiness checklist. | FHIR Flag |
| Track boarders and outliers | Admit patients to another team's ward and show which team is caring for each outlier. | Elevate exploratory work |
| Show bed pressure | Show bed demand against expected discharges and record patients who could not get a bed. | Elevate exploratory work |
| Work offline | Keep the day's bed state on the supervisor's device during an outage. | Elevate exploratory work |
| Tag beds and patients | Show tags such as isolation, fall risk or special care on beds and the bed board, set and cleared by authorized staff, without showing diagnoses. | Bahmni comparison |

#### IO-FAC-02 Biomedical engineering

Equipment register, preventive maintenance, breakdown work orders, service contracts.

| Capability | Description | Source |
|---|---|---|
| Register equipment | Keep every machine's details, service contract, licenses, inspections and full history, shown when its label is scanned. | AHI 8.6.1.1, 8.6.1.3; FHIR Contract; Law: radiation safety |
| Commission equipment | Hold new and donated equipment out of clinical use until the biomedical engineer accepts it. | Elevate exploratory work |
| Plan maintenance | Schedule and record planned maintenance, safety and purity tests, and daily equipment checks. | AHI 8.6.1.4 |
| Report faults | Take fault reports from any ward, take a machine out of use at once, and show it as unavailable everywhere. | Elevate exploratory work |
| Repair equipment | Record repairs with parts, causes and repeat checks, and plan or postpone jobs with a reason. | FHIR Task |
| Track equipment moves | Record equipment lent or moved between areas and its return. | AHI 8.6.1.3, 8.6.2.3 |
| Report on equipment | Report work orders, downtime of critical equipment, maintenance compliance and equipment condition. | Elevate exploratory work |

#### IO-FAC-03 Facilities, estates and grounds

Building and grounds maintenance: requests, planned maintenance.

| Capability | Description | Source |
|---|---|---|
| Record site work offline | Let site records such as photographs and snags be made offline and synced later. | Elevate exploratory work |

#### IO-FAC-04 Power and water

Generator, solar and water-supply monitoring.

| Capability | Description | Source |
|---|---|---|
| Monitor power | Record power failures and generator runs, alert when the generator fails to start, and report fuel cost. | Elevate exploratory work |
| Monitor temperatures | Record fridge and cold room temperatures, alert when out of range, and show what a power failure affected. | FHIR Observation |
| Monitor oxygen supply | Show the state of concentrators and cylinders. | Elevate exploratory work |

#### IO-FAC-05 Housekeeping, linen and porters

Cleaning schedules, bed turnaround (linked to bed management), laundry, porter jobs.

| Capability | Description | Source |
|---|---|---|
| Clean rooms | Record each cleaning, including terminal and theater cleans, and block rooms until infection cleaning is done. | FHIR Task |
| Turn beds around | Mark beds awaiting cleaning, let cleaners mark them clean from a device, and prioritize beds with a patient waiting. | AHI 5.3.1.1; FHIR Task |
| Run porter jobs | Let wards request porters, rank and track jobs, and record what was carried and by whom while showing porters only what they need. | FHIR Task; Law: data protection |
| Manage linen | Record linen in and out by ward, track losses and cost, and keep soiled and infectious linen apart. | Elevate exploratory work |
| Hand over and report | Hand open jobs to the next shift and show the day's porter, cleaning and laundry figures. | Elevate exploratory work |

#### IO-FAC-06 Food service

Patient meals from diet orders. Cafeteria sales are simple charges at the cashier.

| Capability | Description | Source |
|---|---|---|
| Prepare diet lists | Build each meal's diet list from current diet orders, add new admissions and companions, and keep the list available offline. | FHIR NutritionOrder |
| Serve meals safely | Check every tray against allergies, fasting and isolation, alert the kitchen to late changes, and confirm delivery. | FHIR AllergyIntolerance |
| Count and charge meals | Count meals by ward and type, pass meal charges on, and record food returned. | Elevate exploratory work |
| Stock the kitchen | Forecast food stock from meal counts and the menu. | Elevate exploratory work |

#### IO-FAC-07 Transport and ambulance

Ambulance readiness, requests and trips. Fleet details (fuel, servicing) out of scope.

| Capability | Description | Source |
|---|---|---|
| Keep ambulances ready | Show each ambulance's readiness, run vehicle checklists and handovers, and warn about uncertified drivers. | Elevate exploratory work |
| Request trips | Record ambulance requests and bookings and warn when a trip does not match a vehicle's allowed uses. | Elevate exploratory work |
| Record trips | Record each trip from departure to return, never delay a trip for payment, and note vehicle problems. | Law: emergency care without prior payment |
| Track fuel and servicing | Link fuel claims to trips and warn when service, license or insurance dates are due. | Law: road vehicle licensing |
| Report on transport | Report trips, distances, fuel and response times by vehicle and driver. | Elevate exploratory work |

#### IO-FAC-08 Waste management

Medical waste tracking and disposal records.

| Capability | Description | Source |
|---|---|---|
| Record waste | Record waste by ward, category and weight, how it was destroyed, and contractor collections. | Law: health care waste |
| Report to the regulator | Keep the registers the environmental regulator requires, ready to print. | Law: health care waste |

#### IO-FAC-09 Security and access

Badges and access control. Out of scope; security incidents are reported as incidents (IG-QPS-01).

| Capability | Description | Source |
|---|---|---|
| Check badges | Check whether a badge belongs to current staff and cancel leavers' badges and access. | Elevate exploratory work |
| Keep the gate log | Log arrivals, vehicles, contractors and keys, and hand the gate over with what is open. | Elevate exploratory work |
| Respond to incidents | Call security with one alert, record police involvement, and report incidents by type and place. | Elevate exploratory work |

#### IO-FAC-10 Space and rooms

Bookings for meeting and teaching rooms. Out of scope; rooms themselves are locations.

| Capability | Description | Source |
|---|---|---|
| Book rooms | Book meeting and teaching rooms for a date and time. | Elevate exploratory work |
| Show room availability | Show which meeting and teaching rooms are free or booked. | Elevate exploratory work |

#### IO-FAC-11 Service desk and work orders

Requests for repairs and services, assigned, tracked and closed.

| Capability | Description | Source |
|---|---|---|
| Raise work orders | Let anyone raise a fault or service request, including from alarms or by phone, with safety questions on every ticket. | FHIR Task |
| Prioritize work orders | Rank work orders by risk to patients and show progress on repairs that affect infection control. | Elevate exploratory work |
| Close work orders | Close each work order with downtime, cause and cost. | Elevate exploratory work |
| Report on requests | Show open and closed requests by department with response times. | Elevate exploratory work |
| Work offline | Keep the engineer's work orders and equipment history on a device and sync without duplicates. | Elevate exploratory work |

### 23. Education

#### ER-EDU-01 Students and rotations

Medical, nursing and allied health students, placements, supervisors, countersignature. Evaluations are in the school's system.

| Capability | Description | Source |
|---|---|---|
| Plan placements | Plan student placements by ward and week against each ward's student places. | Elevate exploratory work |
| Supervise students | Show students on placement with their preceptors, hold their notes for countersignature, and record reviews and goals. | FHIR Provenance |
| Record student hours | Record students' attendance, hours and teaching sessions, and keep them out of ward staffing figures. | Elevate exploratory work |
| Manage student accounts | Give students accounts tied to placement dates and keep their training records apart from patient records. | Elevate exploratory work |

#### ER-EDU-02 Competencies and logbooks

Competencies signed off, and the tasks they unlock.

| Capability | Description | Source |
|---|---|---|
| Unlock tasks by competency | Record competency sign-offs and allow a task only to people signed off for it. | Elevate exploratory work |
| Keep logbooks | Let students and trainees keep logbooks, built in part from theater and ward records, with preceptor sign-off and progress against requirements. | FHIR Provenance |

#### ER-EDU-03 Continuing professional development

Required training with due dates, and training completed. CPD credits are tracked in the council's or learning system.

| Capability | Description | Source |
|---|---|---|
| Track required training | Show who is due for required training by ward and produce training reports. | Elevate exploratory work |
| Record training and certificates | Record training sessions, attendance and results, and print certificates only when the standard is met. | Elevate exploratory work |
| Track professional development | Record continuing education hours and points for each clinician, including those brought in from the council's system. | Law: professional licensing |

#### ER-EDU-04 Simulation and skills training

Skills lab scenarios and scoring. External system; completed drills are training records.

| Capability | Description | Source |
|---|---|---|
| Record simulation drills | Record simulation sessions with participants and scores, and show each person's last drill for each emergency. | Elevate exploratory work |

#### ER-EDU-05 Library and learning resources

E-learning, guidelines, reference materials. External system; Elevate links to them.

| Capability | Description | Source |
|---|---|---|
| Provide in-system guides | Provide short how-to guides inside the system. | Elevate exploratory work |

#### ER-EDU-06 Graduate medical education

Residents and fellows: placements, supervision, duty hours and countersignature. Evaluations are in the training program's system.

| Capability | Description | Source |
|---|---|---|
| Supervise residents | Show trainee logbooks and let supervising doctors sign off procedures. | Elevate exploratory work |

#### ER-EDU-07 Learning management link

Course completions received from the hospital's learning system, which is external.

| Capability | Description | Source |
|---|---|---|
| Record course completions | Assign online courses and record completions from the learning system. | Elevate exploratory work |

### 24. Research

#### ER-RES-01 Study register

Studies, investigators, status.

| Capability | Description | Source |
|---|---|---|
| Keep the study register | List every study with its status, investigators and approvals, track coordinator tasks and publications, and record where study data is held. | FHIR ResearchStudy; Law: data protection |
| Close studies | Find studies that look finished but are still open and close them. | FHIR ResearchStudy |
| Report on research | Report research activity from the register for management and the board. | Elevate exploratory work |

#### ER-RES-02 Ethics review

Ethics approvals and permits, with their dates and conditions. The committee's submissions, meetings and letters are an external system.

| Capability | Description | Source |
|---|---|---|
| Track approvals and permits | Warn before ethics approvals and research permits expire. | Law: research ethics approval |
| Take submissions | Take new submissions with their documents and investigators, and mark sensitive topics. | Elevate exploratory work |
| Review and decide | Support review routes and meeting agendas, record decisions, conditions and conflicts, and produce decision letters. | Elevate exploratory work |

#### ER-RES-03 Research consent

Study consent, linked to the patient's consent record.

| Capability | Description | Source |
|---|---|---|
| Manage consent form versions | Hold each approved consent form version by language and refuse consent on an outdated version. | FHIR Consent |
| Record research consent | Record consent, refusal or indecision, with a witness where needed, and keep the signed form linked to the participant. | FHIR Consent; FHIR DocumentReference |
| Record withdrawal | Record a withdrawal and what the participant still allows, and stop study reminders and visits at once. | FHIR ResearchSubject; FHIR Consent |

#### ER-RES-04 Research data extracts

De-identified data sets with approval and audit.

| Capability | Description | Source |
|---|---|---|
| Request research data | Route every research request for patient data through a data request with approval. | Law: data protection |
| Build de-identified extracts | Build extracts from approved fields only, remove or code identifiers, and warn when small numbers could identify patients. | Law: data protection |
| Log and protect extracts | Log every extract and keep exports inside approved storage. | FHIR AuditEvent; Law: data protection |

#### ER-RES-05 Research grants

Research budgets and reporting, through grants in finance.

| Capability | Description | Source |
|---|---|---|
| Track grant budgets | Show a research grant's budget, spending and commitments by line, with the vouchers behind each charge. | Elevate exploratory work |
| Report to funders | Produce grant financial reports in the funder's budget lines and keep reports and conditions with the study. | Elevate exploratory work |

#### ER-RES-06 Clinical trial management

Screening logs, participants, safety reports, deviations and monitors' access. Study data capture is an external system.

| Capability | Description | Source |
|---|---|---|
| Screen participants | Keep a screening log and show which eligibility rules from the protocol are met. | Elevate exploratory work |
| Track participants | Flag study participants on the record, tell the study team about admissions, and record study visits offline. | FHIR ResearchSubject; FHIR Flag; FHIR Communication |
| Report safety events and deviations | Start serious adverse event reports with their deadlines and record protocol deviations, kept with the study. | FHIR AdverseEvent |
| Support study monitors | Give monitors time-limited, read-only access to named participants and show what they opened. | FHIR AuditEvent |

### 25. Quality and patient safety

#### IG-QPS-01 Incident reporting

Adverse events and near misses, investigation, learning.

| Capability | Description | Source |
|---|---|---|
| Report an incident | Let any staff member report an incident or near miss quickly, offline if needed, from the record where it happened, and keep the reporter informed. | FHIR AdverseEvent |
| Grade and escalate | Grade the harm and alert senior staff and the quality office at once for serious incidents. | FHIR AdverseEvent |
| Review an incident | Route incidents to the right reviewer, build a timeline from the record, record system causes and actions, and keep corrections and provisional grades in the history. | FHIR Task |
| Show incident worklists | Show the ward and quality office new and open incidents by harm and time, with a short daily summary. | FHIR AdverseEvent |
| Protect reporters and staff | Show the names of staff involved only to reviewers and keep incident reviews out of disciplinary files and patient notes. | Elevate exploratory work |
| Record open disclosure | Record each conversation with the family about an incident or death. | Elevate exploratory work |
| Handle product-related reports | Mark incidents involving the product, send only the product part to Elevate, link related reports and tickets, and track what Elevate owes the hospital. | Elevate exploratory work |
| Keep the hazard log | Keep a hazard log with causes, effects, controls and owners, and link incidents to the hazards they show. | Elevate exploratory work |

#### IG-QPS-02 Patient safety alerts

Alerts to staff, acknowledgment.

| Capability | Description | Source |
|---|---|---|
| Issue a stop notice | Let Elevate's clinical safety officer issue a stop notice that takes effect at each hospital's next sync, track each hospital's acknowledgment, and withdraw it when fixed. | FHIR Communication |
| Send safety alerts | Send safety alerts to the right staff and roles, linked to hazards and fixes, and show which hospitals they have not reached. | FHIR Communication |
| Suspend a module | Let the clinical safety lead suspend a module at once, show staff what to do instead, and keep downtime procedures readable offline. | Elevate exploratory work |
| Report on safety | Produce the hospital's and Elevate's monthly safety reports on suspensions, product-related reports and stop notices. | Elevate exploratory work |

#### IG-QPS-03 Infection prevention and control

Surveillance, isolation, outbreak tracking, hand-hygiene audits.

| Capability | Description | Source |
|---|---|---|
| Detect infections | Show the infection prevention nurse new alert organisms, clusters and watched symptoms on admission, with her list available offline. | Elevate exploratory work |
| Show isolation | Show isolation and precautions on every screen and board, carry alert organisms to future admissions, and pass instructions to night staff. | FHIR Flag |
| Trace contacts | List the patients and staff who shared a bay or room with an infectious patient, from the bed history. | Elevate exploratory work |
| Manage an outbreak | Record a suspected outbreak from first alert to end, add screening questions to triage, and track its supplies for the report. | AHI 8.8.1, 8.8.2.1 |
| Track surgical site infections | Record wound class and surgical site infections linked to the operation, and calculate infection rates. | Elevate exploratory work |
| Audit hand hygiene | Record hand hygiene and infection prevention audits by staff group, offline, and show results to the ward at once. | Clinical standard: WHO Five Moments for Hand Hygiene |

#### IG-QPS-04 Clinical audit

Audit tools, findings, actions.

| Capability | Description | Source |
|---|---|---|
| Run an audit | Answer audit questions from the record, repeat audits to show change, and record ward, cleaning and safety-visit audits with agreed actions. | FHIR Task |
| Act on audits | Show each case that failed a standard and turn findings into actions with owners and dates. | FHIR Task |
| Keep ward safety checks | Keep daily equipment checklists with who checked and when. | Elevate exploratory work |
| Give clinicians feedback | Show each clinician their own workload, prescribing and audit results against the hospital's standards. | Elevate exploratory work |

#### IG-QPS-05 Morbidity and mortality reviews

Case reviews and actions.

| Capability | Description | Source |
|---|---|---|
| Find cases for review | List every death and serious event automatically for morbidity and mortality review. | Elevate exploratory work |
| Hold the review | List cases for the review meeting with their timeline, and keep the discussion protected apart from the patient record. | Elevate exploratory work |
| Follow review actions | Record the review's findings and actions with owners and follow each to completion. | FHIR Task |

#### IG-QPS-06 Patient feedback and complaints

Surveys, complaints, response tracking.

| Capability | Description | Source |
|---|---|---|
| Gather patient feedback | Send short surveys to patients who agreed, in their language, and report feedback by service and theme next to waiting times and complaints. | Elevate exploratory work |
| Handle complaints | Record complaints and compliments from any channel in one register, link them to incidents, and track the reply and what changed. | Elevate exploratory work |

#### IG-QPS-07 Quality indicators

Indicator definitions, targets, trends.

| Capability | Description | Source |
|---|---|---|
| Produce quality indicators | Produce the hospital's clinical, nursing, maternity and emergency quality indicators from the records with consistent definitions each month. | AHI 3.2.1.2, 8.7.1.1, 8.7.1.2; FHIR Measure; FHIR MeasureReport |
| Act on indicators | Show indicator trends with agreed actions, measure before and after a change, and draft the clinical report. | AHI 8.7.1.1, 8.7.1.2 |
| Report mortality | Report the hospital's mortality. | Elevate exploratory work |

#### IG-QPS-08 Accreditation

Evidence and readiness for national insurer accreditation (such as PhilHealth), SafeCare and JCI.

| Capability | Description | Source |
|---|---|---|
| Gather evidence | List each accreditation standard with the evidence drawn from the record, and show standards with missing or old evidence. | Elevate exploratory work |
| Track readiness | Show readiness by standard and department, and turn gaps into tasks with owners. | FHIR Task |

### 26. Governance, risk and compliance

#### IG-GRC-01 Board and committees

Agendas, papers, minutes, decisions, action tracking. External system; Elevate supplies the board pack.

| Capability | Description | Source |
|---|---|---|
| Keep papers and minutes | Keep committee and board papers, minutes and decisions with their evidence and review dates, shared securely with members. | Elevate exploratory work |
| Track actions | Record actions agreed at meetings with an owner and due date, linked to the matter they concern. | FHIR Task |

#### IG-GRC-02 Policies and documents

Version-controlled policies and procedures. External system; safety alert acknowledgment stays in Elevate.

| Capability | Description | Source |
|---|---|---|
| Acknowledge policies | Record which policies each staff member has read and accepted. | Elevate exploratory work |
| Review policies | Show policies past their review date. | Elevate exploratory work |

#### IG-GRC-03 Risk register

Organizational risks, owners, mitigations.

| Capability | Description | Source |
|---|---|---|
| Keep the risk register | Keep each risk with its owner, likelihood, impact, controls, actions and review date, linked to the incidents and audits that show it. | Elevate exploratory work |
| Report risks | Produce the board's risk report from the register. | Elevate exploratory work |

#### IG-GRC-04 Compliance register

Licenses, permits, inspections, statutory deadlines. External system.

| Capability | Description | Source |
|---|---|---|
| Track licenses and inspections | List every license, permit and inspection with its owner, expiry and documents, and warn before it lapses. | Elevate exploratory work |

#### IG-GRC-05 Contracts register

Insurer and supplier contracts, renewal dates. Other contracts are an external system.

| Capability | Description | Source |
|---|---|---|
| Track contracts | Show each contract's end and renewal date and owner, with a warning before it ends. | FHIR Contract |

#### IG-GRC-06 Privacy program

Data protection officer work: data-subject requests, impact assessments, breach log.

| Capability | Description | Source |
|---|---|---|
| Handle data requests | Record patients' and staff members' requests about their own information with identity checks and due dates, and add corrections without overwriting. | Law: data protection |
| Assess privacy impact | Record privacy impact assessments and refuse to switch on a new use of patient information without one. | Law: data protection |
| Investigate access | Review suspicious access, including after a person has left, record the outcome, and report a breach where required. | Law: data protection; FHIR AuditEvent |
| Manage a breach | Record a breach from discovery through containment, the reporting decision, the regulator's report and deadline, and notice to each person affected. | Law: data protection; FHIR AuditEvent |
| Keep the privacy worklist | Show the privacy officer every open request, breach and assessment with its legal deadline, even offline. | Law: data protection |

#### IG-GRC-07 Internal audit

Audit plans, findings, follow-up. External system; Elevate supplies reports and exports.

| Capability | Description | Source |
|---|---|---|
| Support internal audit | List emergency purchases for the internal auditor to review. | Elevate exploratory work |

#### IG-GRC-08 Delegation of authority

Who may approve what, and up to what amount.

| Capability | Description | Source |
|---|---|---|
| Route approvals | Route each request that needs approval to the right approver within their limits, from a phone if needed, and record approvals given by email. | Elevate exploratory work |
| Set approval limits | Record who may approve what, and up to what amount. | Elevate exploratory work |

#### IG-GRC-09 Clinical ethics committee

Ethics consultations and decisions. External system; a consultation about a patient is a clinical note.

| Capability | Description | Source |
|---|---|---|
| Record an ethics consultation | Record an ethics consultation with the question, who took part, the advice and the reasons. | Elevate exploratory work |

#### IG-GRC-10 Mission integration

Mission goals for the board. External system; mission indicators are measured in Elevate (IG-ANL-07).

| Capability | Description | Source |
|---|---|---|
| Set mission goals | Record the board's mission goals and their review in the governance system. | Elevate exploratory work |
| Link goals to mission indicators | Link each mission goal to the mission indicators Elevate measures. | Elevate exploratory work |

## 7. Financial Management and Accounting

### 18. Finance (complete financial accounting)

#### RF-FIN-01 General ledger

IFRS chart of accounts, journals, accounting periods.

| Capability | Description | Source |
|---|---|---|
| Keep the chart of accounts | Import and maintain the chart of accounts. | AHI 8.1.6; Accounting: double-entry |
| Post journals | Let accountants enter balanced journals. | AHI 8.1.5; Accounting: double-entry |
| Post from operations | Post billing, cashier, charity and waiver totals to the ledger automatically, stopping on unknown accounts. | AHI 8.3.1.2; Accounting: double-entry |

#### RF-FIN-02 Accounts payable

Supplier invoices, three-way match, payment runs.

| Capability | Description | Source |
|---|---|---|
| Enter supplier invoices | Pass supplier invoices from receiving to accounts and warn about likely duplicates. | AHI 8.3.4.5 |
| Match invoices | Match invoice, purchase order and goods received note line by line. | AHI 8.3.4.3 |
| Approve invoices | Approve invoices in full or in part with a reason for amounts held. | Elevate exploratory work |
| Pay suppliers | Build payment runs with two approvers, produce bank files or checks, and handle returned payments and retentions. | AHI 8.3.4.6 |

#### RF-FIN-03 Accounts receivable (non-patient)

Insurer, employer and other balances posted from revenue cycle; aging.

| Capability | Description | Source |
|---|---|---|
| Age balances | Show insurer and employer balances by age, linked to their contracts. | AHI 8.3.1.4 |
| Match payments | Show payments not linked to a bill and bills marked paid but not received. | Elevate exploratory work |
| Value receivables | Set the allowance for doubtful accounts and show the net value of receivables. | AHI 8.3.1.3, 8.3.1.5 |

#### RF-FIN-04 Cash and bank

Bank accounts in several currencies, reconciliation.

| Capability | Description | Source |
|---|---|---|
| Hold cash | Record cash held overnight and every cash movement with two signatures. | Elevate exploratory work |
| Load bank statements | Load bank statements and show balances in each currency and the base currency. | Elevate exploratory work |
| Reconcile the bank | Match deposits and bank lines to the ledger, list unmatched items, and record who prepared and checked each reconciliation. | Elevate exploratory work |

#### RF-FIN-05 Petty cash and expense claims

Cash floats, staff expense claims and reimbursements.

| Capability | Description | Source |
|---|---|---|
| Manage petty cash | Show the petty cash float's balance and request a top-up when it runs low. | Elevate exploratory work |
| Claim expenses | Record expense claims with receipts and refuse claims without one above a set amount. | Elevate exploratory work |

#### RF-FIN-06 Currencies

Exchange rates, month-end revaluation (IAS 21).

| Capability | Description | Source |
|---|---|---|
| Set currencies | Set the currencies for entry and reporting. | AHI 8.1.8.1, 8.1.8.2; Accounting: IFRS |
| Revalue balances | Revalue foreign currency balances at month end and show the gain or loss. | Accounting: IFRS; Accounting: double-entry |

#### RF-FIN-07 Budgeting and forecasting

Operating and capital budgets, budget versus actual, forecasts.

| Capability | Description | Source |
|---|---|---|
| Prepare the budget | Collect department requests, start from last year, build staff costs, budget income by payer and phase by month, linking requests to their reasons. | AHI 8.4.1.1, 8.4.1.4 |
| Approve budget versions | Compare budget versions, record board or church approval, and keep revised versions. | Elevate exploratory work |
| Control spending | Show budget holders their lines, check commitments against budget, and control transfers between lines. | Elevate exploratory work |
| Forecast the year | Forecast the year by line and cash by month, keeping restricted money apart. | Elevate exploratory work |
| Report budget against actual | Report budget against actual and against last year, for management, the board and funders. | AHI 8.4.1.2, 8.4.1.3 |

#### RF-FIN-08 Fixed asset accounting

Capitalization, depreciation (IAS 16), disposals, revaluation.

| Capability | Description | Source |
|---|---|---|
| Register assets | Record each item of equipment as a fixed asset with its location and useful life. | AHI 8.6.1.1, 8.6.1.3 |
| Run depreciation | Run depreciation from the fixed asset register. | AHI 8.3.5, 8.3.6; Accounting: IFRS; Accounting: double-entry |
| Plan replacements | Send the equipment replacement list to the budget. | Elevate exploratory work |

#### RF-FIN-09 Restricted and donor funds

Fund accounting for donor and denominational gifts.

| Capability | Description | Source |
|---|---|---|
| Hold funds | Keep operating, restricted, board-designated and event funds with their purpose, terms and currency. | Accounting: double-entry; Accounting: IFRS |
| Receive gifts and pledges | Post gifts to the right fund, hold unidentified receipts, and record pledges and payments against them. | Accounting: double-entry |
| Spend from a fund | Choose the fund when spending, enforce its terms, release restrictions automatically, and control transfers and internal borrowing. | Accounting: double-entry |
| Watch fund balances | Show each fund's balance, commitments and rate of spending, with restricted funds apart. | Elevate exploratory work |
| Report on funds | Produce fund statements for each donor and roll funds up into restriction classes. | Law: data protection; Accounting: IFRS; Accounting: IPSAS |
| Keep endowments | Keep permanently restricted capital and release only its earnings. | Elevate exploratory work |

#### RF-FIN-10 Grants

Grant budgets, spending, donor reports.

| Capability | Description | Source |
|---|---|---|
| Track grant spending | Show grant spending against the grant's budget by line. | Elevate exploratory work |
| Report to funders | Produce grant reports from the clinical records and the ledger. | Law: data protection |

#### RF-FIN-11 Cost accounting

Cost per department, service and patient.

| Capability | Description | Source |
|---|---|---|
| Charge costs to cost centers | Charge stock issues, fuel and event costs to the right cost center. | AHI 8.1.4 |
| Analyze costs | Show income, costs and patients by payer and support service costs per patient day. | Elevate exploratory work |

#### RF-FIN-12 Tax

VAT/TVA and withholding tax returns per country.

| Capability | Description | Source |
|---|---|---|
| Issue tax receipts | Apply the tax authority's receipt rules and send receipt details where the law requires. | Law: tax receipts |
| Withhold tax | Calculate withholding tax and print the certificates. | Law: withholding tax |
| Record statutory liabilities | Create liabilities for tax, insurance contributions and pension. | Law: tax and statutory contributions; Accounting: double-entry |

#### RF-FIN-13 Payroll journal interface

Imports payroll totals into the ledger (payroll itself is out of scope).

| Capability | Description | Source |
|---|---|---|
| Import payroll totals | Import payroll totals from a file by department and account. | Accounting: double-entry |

#### RF-FIN-14 Treasury and loans

Cash forecasting, investments, loans and repayments.

| Capability | Description | Source |
|---|---|---|
| Forecast cash | Forecast cash by week from payments due and expected receipts. | Elevate exploratory work |
| Manage borrowing | Show overdraft limits and costs and record borrowing decisions and approvals. | Elevate exploratory work |

#### RF-FIN-15 Financial close

Month-end and year-end checklist, accruals, close sign-off.

| Capability | Description | Source |
|---|---|---|
| Close the month | Run the month-end checklist, bring in operational totals, suggest accruals, and lock the closed month. | Accounting: double-entry |

#### RF-FIN-16 Financial statements and management accounts

IFRS statements, monthly management accounts, board financial pack.

| Capability | Description | Source |
|---|---|---|
| Produce financial statements | Produce management accounts and IFRS statements, consolidate units, value stock, and export to spreadsheets. | AHI 8.1.1, 8.1.1.1, 8.1.1.2, 8.1.1.3, 8.1.1.4, 8.1.1.5 and 2 more; Accounting: IFRS; Accounting: double-entry |

#### RF-FIN-17 Denominational reporting

Reports required by the union, division and General Conference.

| Capability | Description | Source |
|---|---|---|
| Produce church reports | Produce the church organization's reports and returns. | AHI 8.5.3, 8.5.4 |
| Keep a reporting calendar | List the reports each recipient expects and when they are due. | AHI 8.5.3, 8.5.4, 8.5.5 |

#### RF-FIN-18 Capital projects and construction in progress

Approved capital projects: budget, funding sources, commitments, costs held as construction in progress, then capitalized into fixed assets.

| Capability | Description | Source |
|---|---|---|
| Approve capital projects | Hold capital requests with need, options and costs, and record board or church approval. | Elevate exploratory work |
| Plan the project budget | Create the project budget, funding plan and milestones. | Elevate exploratory work |
| Commit spending | Record tenders, contracts and orders as commitments, check them against available money, and approve variations. | Elevate exploratory work |
| Record project costs | Record contractor certificates and payments, charge costs to the right line and funding source, and hold them as construction in progress. | Accounting: IFRS; Accounting: double-entry |
| Report on projects | Report budget, commitments, spending and funding gaps to the board and funders. | Elevate exploratory work |
| Capitalize and close | Commission equipment, capitalize costs into fixed assets, release retention, and close the project with a final account. | Accounting: IFRS; Accounting: double-entry |

## 8. Common Digital Foundation

### 27. Analytics and intelligence

#### IG-ANL-01 KPI dashboards

Indicators for administrators and the board.

| Capability | Description | Source |
|---|---|---|
| Show the indicator dashboard | Show the hospital's chosen main indicators with trends, daily service counts and ward figures, and let administrators open a figure to the list behind it. | AHI 8.7.1.1, 8.7.1.2, 8.7.2; FHIR MeasureReport; FHIR Measure |
| Summarize the night | Give the superintendent one overnight summary of deaths, admissions, transfers, serious events and the day's known risks. | Elevate exploratory work |
| Show the administrator's worklist | Show the administrator one list of overdue and waiting approvals, reviews and complaints. | Elevate exploratory work |
| Track project benefits | Track targets, income gained and costs saved against a baseline measured before go-live. | AHI 3.2.1.1, 3.2.1.2, 3.2.1.3, 3.2.2.1, 3.2.2.2 |

#### IG-ANL-02 Bed capacity dashboard

Hospital-wide occupancy and flow.

| Capability | Description | Source |
|---|---|---|
| Show the hospital-wide bed state | Show every bed across the hospital live, with isolation and boarders, alongside staffing against patients. | AHI 5.3.1.1 |
| Report patient flow | Produce occupancy, boarder and waiting-for-bed figures by ward. | Elevate exploratory work |
| Build the night report | Build a short night and morning report from the records. | Elevate exploratory work |

#### IG-ANL-03 Government reports

DOH and PIDSR (Philippines), DHIS2 datasets (Africa).

| Capability | Description | Source |
|---|---|---|
| Produce service returns | Produce the government's monthly service reports from the records in the country pack's format, counting each case once. | Clinical standard: ICD-10/ICD-11 |
| Produce program returns | Produce each health program's monthly report of patients, quantities used and stock. | Elevate exploratory work |
| Prepare and send returns | Show missing data before sending, keep each return as sent, send corrections as new submissions, and explain a government system's reply. | FHIR MeasureReport |
| Notify civil registration | Produce birth, death and stillbirth notifications in the country's format and track them until sent. | Law: birth and death registration |

#### IG-ANL-04 Disease surveillance

Notifiable-disease alerts.

| Capability | Description | Source |
|---|---|---|
| Notify a disease | Prompt clinicians on suspected notifiable diseases, send the notification to the authority, and link laboratory confirmation to the case. | Law: notifiable diseases |
| Track cases | Keep an outbreak line list and count notifiable cases by week, age, sex and village across the hospital and its dispensaries. | Law: notifiable diseases |
| Watch for outbreaks | Flag cases that match alert definitions or cluster by place, let community workers report unusual events, and send urgent alerts by SMS when offline. | Law: notifiable diseases |

#### IG-ANL-05 Report builder and data warehouse

Ad-hoc reports and exports.

| Capability | Description | Source |
|---|---|---|
| Build reports | Let authorized staff build and change reports and ask new questions of the data from approved fields, without a programmer. | AHI 8.5.1, 8.5.2 |
| Protect report data | Run every report with the runner's own access and hide small counts in reports shared outside. | Law: data protection |

#### IG-ANL-06 Board reporting

Monthly board pack.

| Capability | Description | Source |
|---|---|---|
| Produce the board pack | Build the monthly board pack for the closed month from the modules that own each figure, including gift and campaign figures. | AHI 8.5.3, 9.1.1 |

#### IG-ANL-07 Mission intelligence

Community benefit, access for the poor, charity care, whole-person care and lifestyle outcomes. Never a measure of a patient's religious participation.

| Capability | Description | Source |
|---|---|---|
| Report mission indicators | Report what the hospital provides for its mission, such as charity care, discounts and spiritual care on request, next to its finances. | Elevate exploratory work |
| Protect religious belief | Never ask about, record or measure religious belief or participation as a measure, score or report field. | Elevate exploratory work |

#### IG-ANL-08 Network comparisons

Comparing indicators across participating institutions, with each institution's agreement.

| Capability | Description | Source |
|---|---|---|
| Share indicators | Share chosen indicators with other hospitals only with the board's agreement, never patient records. | Elevate exploratory work |
| Compare with other hospitals | Show how the hospital compares with others, with each indicator's definition. | Elevate exploratory work |

#### IG-ANL-09 Predictive analytics

Forecasts such as readmission risk or bed demand. Out of scope for now.

| Capability | Description | Source |
|---|---|---|
| Forecast bed demand | Forecast bed demand from admission and discharge patterns. | Elevate exploratory work |
| Predict readmission risk | Estimate each patient's risk of readmission to guide discharge planning. | Elevate exploratory work |

### 28. Core platform

#### DF-PLT-01 Sign-in, roles and permissions

Accounts, roles, access control, break-the-glass.

| Capability | Description | Source |
|---|---|---|
| Sign in securely | Sign users in with a password and, where required, a second factor, let them reset it safely, and lock unattended sessions. | AHI 10.7.1 |
| Manage accounts | Create and close accounts from the staff record, require a second person's approval for role assignments, enforce separation of duties, and keep a leaver's work. | AHI 10.7.2, 10.7.3; Law: professional licensing; FHIR PractitionerRole |
| Limit access by role | Show each role only what it needs, limit roles to a ward or clinic, and allow time-limited extra roles and auditor access. | Elevate exploratory work |
| Review access | Send department heads their staff's roles to confirm or remove, end those removed, and report reviews by department. | Elevate exploratory work |
| Break the glass | Allow emergency access with a reason, even offline, end it after a set time, and let the privacy officer review each use. | FHIR AuditEvent |
| Allow remote support | Let the product's support team connect remotely only when the IT officer allows it, for a set time and reason. | AHI 10.6.1, 10.6.2 |

#### DF-PLT-02 Person identity

One identity linking a person's patient record and staff record, without merging them.

| Capability | Description | Source |
|---|---|---|
| Link patient and staff identities | Link a person's patient record and staff record to one identity without merging them. | Elevate exploratory work |
| Protect staff who are patients | Use the shared identity to stop staff from opening or changing their own patient record and to apply extra privacy when staff are patients. | Elevate exploratory work |

#### DF-PLT-03 Audit trail

Every view and change recorded, tamper-proof.

| Capability | Description | Source |
|---|---|---|
| Record who did what | Record every action against the person who did it in a locked audit trail, with no shared accounts, and report an account's activity, late paper entries and support sessions. | AHI 10.7.4; FHIR AuditEvent; FHIR Provenance |
| Audit every view | Record every view of a record with the account and device, locked and never turned off. | FHIR AuditEvent; Law: data protection |
| Correct entries | Record corrections and additions as new entries with a reason, keeping the original, and move entries made on the wrong patient. | FHIR Provenance |

#### DF-PLT-04 Configuration

Country packs, hospital settings, versions.

| Capability | Description | Source |
|---|---|---|
| Configure the hospital | Set installation, department and role settings within what the archetype allows, save them as versions on the server, and show why a person can or cannot see an item. | Elevate exploratory work |
| Control safety settings | Hold safety settings within bounds, require the clinical safety lead's sign-off to loosen them, and keep each value's reason, history and review date. | Elevate exploratory work |
| Handle configuration requests | Take configuration requests from staff, answer or refuse them with a reason, and send product requests to Elevate with their status. | Elevate exploratory work |
| Lock core rules | Keep locked rules on and visible read-only, version the product policy, and take proposals to change a locked rule only after hazard review. | Elevate exploratory work |
| Suspend a module | Make a module suspension take effect at once on the server and at each device's next sync, and keep it through installs until properly lifted. | Elevate exploratory work |

#### DF-PLT-05 Master data

Shared lists: departments, locations, services.

| Capability | Description | Source |
|---|---|---|
| Maintain pick lists | Use pick lists for fields with set answers and let authorized staff keep them up to date. | AHI 8.8.2, 8.8.2.1 |

#### DF-PLT-06 Terminology

ICD-10, LOINC, medicine codes, translations of codes.

| Capability | Description | Source |
|---|---|---|
| Map insurer codes | Map the hospital's diagnosis and procedure codes to each insurer's codes, with start dates, and show items without a mapping. | FHIR ConceptMap |
| Load new code sets | Load a new code set from the country pack with a map from the old codes, keeping old records in their original codes. | FHIR CodeSystem; FHIR ConceptMap |

#### DF-PLT-07 Languages and translation

Message catalogs, translation workflow, coverage.

| Capability | Description | Source |
|---|---|---|
| Speak the patient's language | Give the patient a copy of their information in their own language. | Elevate exploratory work |

#### DF-PLT-08 Themes and accessibility

Day, Night and High contrast themes; contrast checks.

| Capability | Description | Source |
|---|---|---|
| Choose a theme | Offer Day, Night and High contrast themes for each user and station. | Elevate exploratory work |
| Check contrast and accessibility | Check screens against contrast and accessibility rules so every theme stays readable. | Elevate exploratory work |

#### DF-PLT-09 Notifications

SMS, e-mail and messaging-app reminders and alerts.

| Capability | Description | Source |
|---|---|---|
| Message staff | Let staff message other departments and the pharmacy, send group messages with read receipts, fall back to SMS, alert doctors, and show unsent messages. | AHI 9.1.2; FHIR Communication |
| Keep messages private | Hold message wording as templates per language that cannot reveal a diagnosis, medicine, result, amount or reason for a visit. | Elevate exploratory work |
| Suppress messages after a death | Send no automatic appeal or message to a family in the months after a death unless they ask. | Elevate exploratory work |

#### DF-PLT-10 Printing, labels and barcodes

Wristbands, specimen labels, receipts, documents.

| Capability | Description | Source |
|---|---|---|
| Identify the patient | Print wristbands at registration and on replacement, and check two identifiers from the wristband, scanned where barcodes are used. | AHI 4.1.1.4 |
| Print documents | Print result and medicine summaries and prescriptions that outside pharmacies can read and verify. | AHI 3.2.3.2 |
| Print labels | Print labels from the device to a local printer, even offline. | Elevate exploratory work |
| Print downtime charts | Print paper charts for every patient from current orders before staff switch to paper. | Elevate exploratory work |

#### DF-PLT-11 Scheduling engine

One engine for patient appointments, staff rosters and room bookings.

| Capability | Description | Source |
|---|---|---|
| Block resources | Mark a room as unavailable for a period and show the bookings affected. | AHI 4.2.1.2; FHIR Slot |

#### DF-PLT-12 Form and workflow designer

Forms (FHIR Questionnaire), order sets, workflow steps.

| Capability | Description | Source |
|---|---|---|
| Design forms | Let authorized users add required fields and screening questions to forms, and show what the form designer can and cannot change. | AHI 8.8.1, 8.8.1.1; FHIR Questionnaire |

#### DF-PLT-13 Mobile apps

Tablet and phone apps for wards and outreach.

| Capability | Description | Source |
|---|---|---|
| Enroll and secure devices | Enroll devices with their name, place and key, add and remove spares quickly, and keep device data encrypted behind each user's sign-in. | FHIR Device |
| Handle lost devices | Lock, wipe and revoke a lost device in one action, show use while missing and the unsent records it held, and open a breach record from it. | Elevate exploratory work |
| Run on any device | Run in a web browser on ordinary computers, tablets and phones with the same safety checks everywhere. | AHI 10.1.3 |

#### DF-PLT-14 Consent and privacy controls

Patient consent, sensitive-record restrictions and a record of every disclosure.

| Capability | Description | Source |
|---|---|---|
| Record consent to treatment | Record consent for a procedure, consent for a minor, the patient's capacity and who may consent, and treatment given without consent with its authorization. | FHIR Consent |
| Record sharing wishes | Record who the patient allows to be told what, private contact preferences and a minor's agreement, and apply them when information is shared. | FHIR Consent; Law: age of consent |
| Record disclosures | Record every request and disclosure of patient information with recipient, content and legal basis, and let the privacy officer and the patient review them. | Law: data protection; FHIR AuditEvent; FHIR Consent |

### 29. Integration and data

#### DF-INT-01 Interoperability

FHIR R4 API, HL7 v2 and DICOM gateways, insurer and government adapters.

| Capability | Description | Source |
|---|---|---|
| Exchange messages | Exchange data with other systems by standard messages, log every message, retry failures safely, alert on failing links, and keep partners' keys secure. | AHI 9.1.3; Clinical standard: HL7 v2 |
| Connect to government systems | Send visits and birth and death forms to government systems where a connection exists, so staff enter them once. | Law: birth and death registration |
| Send reports to partners | Send reports to the church organization, insurers, government and regulators as encrypted files. | AHI 9.2.1, 9.2.1.4, 9.2.3 |

#### DF-INT-02 Offline sync

Device outbox, merge rules, hospital server sync.

| Capability | Description | Source |
|---|---|---|
| Work offline | Keep every station and device working with no network or a slow one, keep recently opened results available, and let nearby devices share records directly. | AHI 10.1.1, 10.4.1 |
| Sync records | Sync offline entries in order with their true time and author, flag conflicts and duplicates for review, and pace reconnecting devices so the server stays responsive. | AHI 10.1.2 |
| Show sync status | Show every user whether their device is offline, when it last synced, what is waiting, and which figures may be out of date. | Elevate exploratory work |
| Watch devices | Show every device's last sync, user, software and configuration version and unsent records, and list those that have gone silent. | FHIR Device |
| Check device clocks | Measure each device's clock against the server at every sync, flag a wrong clock, and let remote staff correct it. | Elevate exploratory work |
| Recover device records | Keep unsent records in an encrypted store, recover them from a broken device with their original times, and hold records from a revoked device for review. | Elevate exploratory work |

#### DF-INT-03 Medical device integration

Readings from monitors, analyzers and pumps into the record.

| Capability | Description | Source |
|---|---|---|
| Capture device readings | Record which device took each reading, store readings during an outage, show when a device is not connected, and keep one failing link from stopping others. | AHI 10.5.2; FHIR Device; FHIR Observation |
| Import monitor and pump data | Import observations from bedside monitors with nurse confirmation, and integrate with smart infusion pumps. | FHIR Observation |
| Trace faulty devices | Find the readings taken with a device and the patients it was used on during a period, for review when it proves faulty. | Elevate exploratory work |

#### DF-INT-04 Documents and media

Storage of scans, photographs and attachments, linked to the record.

| Capability | Description | Source |
|---|---|---|
| Store documents and images | Attach documents and images saved offline to the right record when the network returns, and show which are held on the device. | FHIR DocumentReference |

#### DF-INT-05 Data governance and lifecycle

Data definitions, quality checks, retention, archiving and export.

| Capability | Description | Source |
|---|---|---|
| Check data quality | Check dates and times as they are entered, refuse impossible ones, and report missing and estimated fields by clerk and desk. | AHI 8.8.3 |
| Retain and dispose of records | Hold retention rules for each kind of record in the country pack, and delete or anonymize data when its retention period ends. | AHI 10.3.1; Law: data protection; Law: medical records retention |
| Protect published figures | Hide small numbers in reports by a country pack rule so people cannot be recognized. | Elevate exploratory work |
| Record device disposal | Record when a device is wiped, retired or disposed of. | Law: data protection |

### 30. Deployment, lifecycle and enablement

#### DF-DLE-01 Backup and monitoring

Backups, restore drills, system health.

| Capability | Description | Source |
|---|---|---|
| Back up hospital data | Back up everything the hospital needs to run, show each backup's details, and alert the IT officer when a backup fails. | Elevate exploratory work |
| Prove restores | Test restores on a separate machine, check the restored copy against the live server, mark backups as proven, and warn when a drill is overdue. | Elevate exploratory work |
| Monitor system health | Show server health, backups, disk space, network links and device sync on one screen, alert on failures, log errors and outages, and report availability and speed each month. | AHI 10.2.1, 10.2.2, 10.4.1, 10.5.1, 10.5.3; FHIR AuditEvent |
| Run the server | Run on modest hardware and let the systems administrator manage the server and its scheduled jobs locally, even with the network down. | Elevate exploratory work |
| Support the hospitals | Give central support each hospital's health, release and history, take tickets from named local IT staff with safety problems first, and keep support free of patient details. | Elevate exploratory work |

#### DF-DLE-02 Upgrades and configuration migration

Installing new versions while keeping each institution's configuration.

| Capability | Description | Source |
|---|---|---|
| Distribute releases | Accept only signed releases, by resumable download or USB drive, and send safety patches to affected hospitals first. | Elevate exploratory work |
| Install a release | Install a new version keeping the hospital's configuration, bring new features in switched off, require a proven backup, check the result, and follow a written rollback plan when an install fails. | Elevate exploratory work |
| Review release safety | Require the clinical safety officer's sign-off and the hospital safety lead's local review of safety-relevant changes, including fast checks for urgent patches, and show what a release changes at the hospital. | Elevate exploratory work |
| Keep the hazard log | Keep the product hazard log with each release, show it read-only at the hospital, and let the clinical safety lead add local hazards and controls. | Elevate exploratory work |
| Track release status | Show each hospital's release, outstanding safety patches and their deadlines, support periods and known issues. | Elevate exploratory work |
| Communicate release changes | Write release notes for each audience and role in plain language, list settings a release changes, and track the training a release needs. | Elevate exploratory work |

#### DF-DLE-03 Extensions and developer kit

Adding local features through supported extension points and APIs.

| Capability | Description | Source |
|---|---|---|
| Add local extensions | Add local features through supported extension points without changing the core product. | Elevate exploratory work |
| Use the developer kit | Give developers documented APIs and a kit to build and test extensions on synthetic data. | Elevate exploratory work |
| Manage installed extensions | Approve, install, version and switch off extensions, keeping them working through upgrades. | Elevate exploratory work |

#### DF-DLE-04 Implementation tools

Data migration, validation, training environments and go-live checklists.

| Capability | Description | Source |
|---|---|---|
| Run a training system | Offer a training system with the hospital's settings and made-up patients where staff practice, analysts build and test, and new releases are tried before install. | Elevate exploratory work |
| Prepare go-live | Start a new hospital from its archetype's defaults, list the settings to decide, give a go-live checklist, and record who authorized go-live. | Elevate exploratory work |

### 31. AI services

#### DF-AIS-01 Documentation assistance

Drafting notes, letters and summaries for a clinician to check and sign.

| Capability | Description | Source |
|---|---|---|
| Draft clinical notes | Draft a clinical note from what the clinician has recorded, for the clinician to check, edit and sign. | Elevate exploratory work |
| Draft letters and summaries | Draft referral letters and discharge summaries from the record for the clinician to review and sign. | Elevate exploratory work |
| Require clinician sign-off | Keep every AI draft out of the record until a clinician has checked and signed it. | Elevate exploratory work |

#### DF-AIS-02 Search and summaries

Finding information in the record and summarizing a patient's history.

| Capability | Description | Source |
|---|---|---|
| Search the patient record | Find information across a patient's record with a plain-language search. | Elevate exploratory work |
| Summarize a patient's history | Produce a short summary of a patient's history from the record for a clinician to check. | Elevate exploratory work |

#### DF-AIS-03 AI oversight

Approved models, logging of AI use, evaluation and human sign-off.

| Capability | Description | Source |
|---|---|---|
| Approve AI models | Allow only AI models in Elevate's register, each with its approved purposes and where it runs. | Elevate exploratory work |
| Log AI use | Record every use of AI with who used it, for which patient and what it produced, and keep AI output out of the record until a person signs it. | FHIR AuditEvent; FHIR Provenance |
