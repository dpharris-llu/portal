# Bahmni coverage of Elevate inpatient and perioperative modules

Yardstick: Elevate modules CC-INP-01 to CC-INP-07 and CC-PER-01 to CC-PER-04 (11 modules, 64 capabilities).
Evidence: Bahmni source code read on disk (shallow clones, December 2026). Nothing was built or run.

Ratings: **Has** = the code does what the Elevate row describes. **Partial** = only part of it, only through configurable forms, only in Bahmni Standard, or only through an add-on. **No** = nothing found after a keyword search (keywords listed). **Unclear** = needs a running system to decide.

All paths are relative to the `bahmni-src/` folder.

---

## 1. Summary

### Counts

| Module | Capabilities | Has | Partial | No | Unclear |
|---|---|---|---|---|---|
| CC-INP-01 Admission, transfer and discharge | 6 | 0 | 6 | 0 | 0 |
| CC-INP-02 Nursing documentation | 8 | 0 | 5 | 3 | 0 |
| CC-INP-03 Medication administration record | 8 | 0 | 6 | 2 | 0 |
| CC-INP-04 Intensive care | 3 | 0 | 0 | 3 | 0 |
| CC-INP-05 Discharge planning and summaries | 5 | 0 | 3 | 2 | 0 |
| CC-INP-06 Palliative care | 1 | 0 | 0 | 1 | 0 |
| CC-INP-07 Death and mortuary | 7 | 0 | 2 | 5 | 0 |
| CC-PER-01 Operating room scheduling | 7 | 0 | 2 | 5 | 0 |
| CC-PER-02 WHO Surgical Safety Checklist | 7 | 0 | 0 | 7 | 0 |
| CC-PER-03 Anesthesia record | 7 | 0 | 1 | 6 | 0 |
| CC-PER-04 Recovery room | 5 | 0 | 1 | 4 | 0 |
| **Total** | **64** | **0** | **26** | **38** | **0** |

No capability is rated Has. Elevate's rows are detailed, and every Bahmni match misses at least one named part, or works only in Bahmni Standard. Four Partials come close to complete: "Know what to do next", "Record a dose", "Change or correct an entry" and "Transfer a patient". The only thing those first three lack is availability in Bahmni Lite.

### Key findings for a hospital product owner

1. **The ward basics are solid.** Bahmni admits, transfers and discharges patients against a bed map. Doctors' disposition decisions feed "to admit", "to transfer" and "to discharge" lists, and a ward view shows occupied and free beds. The only correction is **Undo Discharge**. There is no undo for an admission or a move, no wristband printing, and no way to hold a bed while a patient is temporarily away.
2. **The newer IPD module is where the inpatient work is happening, and it is real.** It is a separate backend and frontend, both changed within the last two weeks. It gives nurses a drug chart built from prescriptions, with Pending, Late, Completed, Missed/Skipped and Stopped doses. It also has per-shift nursing task lists, PRN and emergency doses, notes that must be entered when a dose is skipped, amended notes with history, variable-dose protocols, intake and output totals, and a ward "care view" board. **It ships only in Bahmni Standard.** The IPD frontend container does not appear in the Lite compose file.
3. **There is no medication safety layer at the bedside.** We found no barcode or two-identifier check, no allergy check that blocks a dose, no second-person check for high-risk drugs, no pharmacist review status and no stock warning. Allergies are shown on the dashboard, but nothing stops the nurse from giving the dose.
4. **Nursing clinical scoring is missing.** We found no early warning score (NEWS2, PEWS or MEWS), no escalation, no Glasgow, Braden or Morse scales, no shift handover and no supervisor report. Vitals are recorded on forms and shown as history tables and graphs.
5. **Operating theater support is scheduling only.** Surgeons get time blocks per theater, and surgeries are placed inside those blocks with the team (anaesthetist, scrub and circulating nurse), estimated and cleaning times, and cancel, postpone, move and actual start and end times. There is **no WHO Surgical Safety Checklist, no anesthesia record, no recovery room, no swab or instrument count and no theater request or waiting list**. The OT backend was last changed in May 2024.
6. **Death handling is basic, and there is no mortuary.** Registration can mark a patient dead with a date and a coded cause, which uses the OpenMRS core death fields. The shipped "death certificate" is a sample custom display control. We found no body tracking, police or coroner case handling, release or mortuary fees, and no palliative-care features.
7. **The discharge summary is a printable view, not a signed document.** A configurable "Discharge Summary" visit tab pulls admission details, diagnoses, labs, treatments and advice from the record. It has no sign-off step, no patient-language copy, no sending to the referring clinic, no discharge checklist and no delay measurement. Follow-up appointments, with a reminder job and an SMS service, come from the separate appointments module.
8. **Nothing in these areas works offline.** The current web app only shows whether the connection is up or down. ADT, IPD and OT have no offline storage. An old offline configuration folder still exists, and it covers only registration, clinical and home.

---

## 2. Coverage by module

### CC-INP-01 Admission, transfer and discharge

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Admit a patient | Partial | `openmrs-module-bahmniapps/ui/app/bedmanagement/controllers/adtController.js` (admit, bed choice, visit-change prompt); `bahmni-core/bahmnicore-omod/src/main/resources/V1_103_PatientsToAdmitDischargeAdtOrderSql.sql` ("to admit" list from Admit dispositions and ADT orders) | The admission comes from a doctor's disposition (an authorized order), reuses or converts the open visit, and requires a free bed. Admission observations are configurable (`bedmanagement/directives/editAdtObservations.js`). We found no wristband printing (searched wristband, wrist band, barcode print). Allergy status is not required. Ward acceptance appears only as an "Admission Decision" or "Deny Admission" concept in `bahmni-core/.../liquibase.xml`. The bed model comes from the OpenMRS bedmanagement module, which was not downloaded. |
| Transfer a patient | Partial | `bahmni-core/bahmnicore-omod/src/main/resources/V1_102_PatientsToTransferSql.sql` ("to transfer" list); `openmrs-module-bahmniapps/ui/app/bedmanagement/views/transferConfirmation.html` | Transfers between beds and wards keep the same visit, so orders and records stay. The IPD dashboard also offers a patient-movement menu (`openmrs-module-ipd-frontend/src/features/DisplayControls/PatientHeader/components/PatientMovementModal.jsx`). We found no bed hold for leave (searched hold, on leave, temporarily) and no transfer to another hospital beyond a discharge. |
| Discharge a patient | Partial | `bahmni-core/bahmnicore-omod/src/main/java/org/bahmni/module/bahmnicore/web/v1_0/controller/BahmniDischargeController.java` (frees the bed); `openmrs-module-bahmniapps/ui/app/i18n/ipd/locale_en.json` (discharge date and reason required) | The bed is freed and the visit can be ended (`adtController.js`, which ends the visit and creates an encounter). Discharge reasons are configurable concepts, so leaving against advice or absconding has to be configured. We found no automatic stopping of orders at discharge in the ADT code. |
| Correct a mistake | Partial | `default-config/openmrs/apps/adt/extension.json` (Undo Discharge action); `bahmni-core/.../liquibase.xml` (Undo Discharge disposition concept) | Only discharge can be undone, and it is blocked once the visit is closed (`VisitClosedException.java`). We found no undo for an admission or a transfer. |
| See the ward | Partial | `openmrs-module-bahmniapps/ui/app/bedmanagement/views/roomGrid.html` (bed map with Available and Occupied, bed tags); `openmrs-module-ipd-frontend/src/features/CareViewPatientsSummary/components/PatientDetailsCell.jsx` (ward care view with bed and assigned nurse) | The care view lists the ward's patients with hourly task icons and "New Medication(s)" and "New Care Instruction(s)" flags. A ward list can be printed (`bedmanagement/views/wardListPrint.html`). We found no warning scores and no overnight-events view. Nurse allocation is by self-bookmark (see INP-02). The care view is Standard only. |
| Count the census | Partial | `default-config/openmrs/apps/reports/reports.json` ("IPD Patients Report", "Inpatient Morbidity"); `bahmni-core/bahmnicore-omod/src/main/resources/V1_99_WardsListSql.sql` (wards list) | Ward counts of total, available and occupied beds are shown (`adt` locale: TOTAL_BEDS_LABEL, AVAILABLE_BEDS_LABEL). We found no daily census report built from admissions, transfers and discharges (searched census). The report engine lives in bahmni-reports, which was not downloaded. |

### CC-INP-02 Nursing documentation

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Record observations | Partial | `default-config/masterdata/configuration/bahmniforms/vitals_forms2.json` (shipped vitals form); `openmrs-module-ipd-frontend/src/features/DisplayControls/Vitals/components/VitalsHistory.jsx` | Trends are available through the clinical "graph" display control (`openmrs-module-bahmniapps/ui/app/clinical/displaycontrols/graph`). We found no early warning scores and no "next check due" (searched early warning, NEWS, MEWS, PEWS, Glasgow, GCS). Neurological observations would need a form to be built. |
| Escalate a deteriorating patient | No | — | Searched escalat, early warning, NEWS2, deteriorat, threshold, alert. Nothing found. |
| Know what to do next | Partial | `openmrs-module-ipd-frontend/src/features/DisplayControls/NursingTasks/components/NursingTasks.jsx`; `default-config/openmrs/apps/ipdDashboard/app.json` (shift times and late and relevant windows in minutes) | This is a per-patient task list by shift with Pending, Late, Completed, Missed and Stopped states, plus a ward care view of tasks not yet done. Close to complete, but **Standard only**. |
| Record nursing care | Partial | `openmrs-module-ipd-frontend/src/features/DisplayControls/CareInstructions/utils/CareInstructionsUtils.jsx` (clinician care instructions acknowledged into nursing tasks); `openmrs-module-ipd-frontend/src/features/DisplayControls/IntakeOutput/utils/IntakeOutputUtils.js` (fluid balance with normal range) | Also in place: a patient feeding record, tasks that link to forms (`NursingTasks/components/TaskFormLink.jsx`), admission tasks created automatically (`default-config/openmrs/apps/ipdDashboard/eventsConfig.json`), and rollover of unfinished tasks (`openmrs-module-ipd/.../scheduler/tasks/RollOverNonMedicationTasks.java`). We found no Braden or Morse risk scores and no nothing-by-mouth or weight-change flags (searched braden, morse, NPO, nil by mouth). |
| Write nursing notes | Partial | `default-config/openmrs/apps/ipd/app.json` ("Ward Nursing Note" and "Surgical Ward Admission Nursing Assessment" dashboard sections) | Configurable forms only. The form definitions themselves are not shipped in default-config. Edits to observations keep the original as a voided record (OpenMRS core). We found no notes for the doctor, no unsigned-note list and no family-concern list. |
| Hand over the shift | No | — | Searched handover, hand over, handoff, shift report. Shifts exist, but there is no handover. |
| Manage nursing workload | Partial | `openmrs-module-ipd/omod/.../web/controller/IPDCareTeamController.java` (care-team participants, which is the "bookmark my patient" feature); `openmrs-module-ipd/api/.../scheduler/tasks/UnbookmarkPatientsAtShiftEnd.java` | Nurses pick their own patients, and the ward shows "My patient(s)" and "Total patient(s)". We found no charge-nurse assignment, no load view and no "ask a clinician to see the patient" request. |
| Write the supervisor's report | No | — | Searched supervisor, matron, shift report. Nothing found. |

### CC-INP-03 Medication administration record

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| See what is due | Partial | `openmrs-module-ipd/omod/.../web/controller/IPDScheduleController.java` (medication schedules and slots from drug orders); `openmrs-module-ipd-frontend/src/features/DisplayControls/DrugChart/components/DrugChart.jsx` | Doses are scheduled from structured orders with frequency-based times. Each dose shows as Pending, Late, Completed, Administered Late, Missed/Skipped or Stopped. We found no pharmacist review status and no stock warnings. **Standard only.** |
| Check before giving | Partial | `openmrs-module-ipd-frontend/src/features/DisplayControls/Allergies/components/Allergies.jsx` (allergies shown on the IPD dashboard) | Allergies and weight are displayed only. We found no identity check by two identifiers or barcode, no block on an allergic dose and no nothing-by-mouth status (searched barcode, scan, allergy check, NPO). An allergy alert at prescribing may come from the CDSS module (`openmrs-module-bahmniapps/ui/app/clinical/common/services/cdssService.js`), but it does not apply at administration. |
| Double-check high-risk doses | No | — | Searched witness, second nurse, double check, verify, high alert. The "acknowledgement" feature applies to notes, not to dose checks. |
| Record a dose | Partial | `openmrs-module-ipd/omod/.../web/controller/IPDMedicationAdministrationController.java` (scheduled and ad hoc administrations stored as FHIR MedicationAdministration); `openmrs-module-ipd-frontend/src/features/DisplayControls/NursingTasks/components/UpdateNursingTasks.jsx` (notes required when skipping) | Doses can be recorded as given, given late, or skipped with a note. PRN and emergency (STAT) doses are supported. We found no refused or held status distinct from skipped, no PRN interval enforcement, no charge per dose and no repeated-refusal flag. **Standard only.** |
| Give complex medicines | Partial | `openmrs-module-ipd-frontend/src/features/DisplayControls/Treatments/components/VariableDoseStagesTable.jsx` (variable-dose protocol stages); `bahmni-core/bahmnicore-omod/.../controller/DoseCalculatorController.java` (dose by weight or body surface area) | A chemotherapy regimen rule sample exists (`default-config/openmrs/rulesengine/rulesengineextension/Chemotherapy.groovy`). We found no sliding-scale or infusion-rate calculation and no pre-treatment checklist (searched sliding scale, infusion, titrat). |
| Change or correct an entry | Partial | `openmrs-module-ipd-frontend/src/components/AmendmentHistory/AmendmentHistory.jsx` (amended notes with reasons and kept history); `openmrs-module-ipd/api/.../web/service/impl/IPDScheduleServiceImpl.java` (edit schedule; future slots stopped when an order stops) | Skip and unskip are supported. Stopping a drug cannot be reversed, by design. This is close to complete, but **Standard only**. |
| Review administration | Partial | `openmrs-module-ipd/api/.../scheduler/tasks/MarkSlotsAsMissed.java` (overdue doses become Missed); `openmrs-module-ipd/omod/.../controller/IPDVisitController.java` (medications per visit) | Per-patient history includes Missed and Stopped tabs. Doctors acknowledge emergency doses (see the extras). We found no manager report of late, missed or refused doses. |
| Work on devices offline | No | — | The IPD frontend uses localStorage only for the selected ward and host (`openmrs-module-ipd-frontend/src/constants.js`). Searched offline, serviceWorker, indexedDB. |

### CC-INP-04 Intensive care

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Manage critical care beds | No | — | Searched ICU, intensive care, HDU, critical. Bed tags could label ICU beds (`bedmanagement/controllers/editTagsController.js`), but there is no request or allocation workflow. |
| Chart unit care | No | — | Searched ventilator, infusion, flowsheet, hourly. The ward intake and output view and the vitals history are generic, not a unit chart. |
| Hand over unit patients | No | — | Searched handover, limits of care, DNR. Nothing found. |

### CC-INP-05 Discharge planning and summaries

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Plan the discharge | Partial | `default-config/openmrs/apps/ipd/app.json` ("Expected Date of Discharge" observation, future dates allowed); `bahmni-core/.../V1_103_PatientsToAdmitDischargeAdtOrderSql.sql` ("to discharge" list from the Discharge disposition) | We found nothing that lets billing, pharmacy or therapists prepare. An ERP or billing integration may react to events, but that was not examined. |
| Keep a discharge checklist | No | — | Searched discharge checklist, checklist, take-home. Checklist hits were only heart-failure concept templates. |
| Write the discharge summary | Partial | `default-config/openmrs/apps/clinical/visit.json` ("Discharge Summary" printable visit tab: admission details, diagnoses, labs, treatments, advice on discharge) | It is drafted from the record and printed. We found no sign-off, no patient-language copy and no sending to the referring clinic. |
| Arrange follow-up | Partial | `openmrs-module-appointments/api/.../scheduler/tasks/ReminderForAppointment.java`; `bahmni-docker/bahmni-lite/docker-compose.yml` (sms-service, optional "sms" profile) | Appointments are a separate module that ships in Lite and Standard. We found no owner for results still pending at discharge. |
| Measure discharge delays | No | — | Searched delay, discharge time, ready. Nothing found. |

### CC-INP-06 Palliative care

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Support the family | No | — | Searched palliative, end of life, funeral. "Palliative" appears only as a concept in cancer templates (`default-config/openmrs/templates/Generic_concepts.csv`). |

### CC-INP-07 Death and mortuary

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Confirm a death | Partial | `openmrs-module-bahmniapps/ui/app/registration/views/patientDeathInformation.html` (is dead, date, cause) | This uses the OpenMRS core patient death fields. Whether saving them closes the admission, stops orders or frees the bed depends on OpenMRS core and the bedmanagement module, so check it in a running system. We found no identity check and no notification to the ward, billing or mortuary. We found no "death" disposition in bahmni-core either. |
| Certify and notify a death | Partial | `openmrs-module-bahmniapps/ui/app/registration/mappers/updatePatientRequestMapper.js` (coded cause of death); `default-config/openmrs/apps/customDisplayControl/js/customControl.js` (sample "deathCertificate" control) | The shipped certificate is a demo template that shows only weight. ICD-10 coding is possible if the cause-of-death concept answers are mapped. We found no registrar notification and no missing-certificate tracking. |
| Handle police cases | No | — | Searched police, coroner, medico-legal, MLC. Nothing found. |
| Receive and track bodies | No | — | Searched mortuary, morgue, body, tag. Nothing found. |
| Run the mortuary | No | — | Searched mortuary, post-mortem, autopsy. Nothing found. |
| Support the family | No | — | Searched next of kin notified, viewing, belongings, chaplain. Nothing found. |
| Release a body | No | — | Searched release, burial permit. Nothing found. |

### CC-PER-01 Operating room scheduling

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Request and book theater | No | — | Searched surgery request, waiting list, waitlist, surgical order. The "Surgical Queues" tab lists patients who are **already scheduled** (`openmrs-module-operationtheater/api/src/main/resources/patientListingQueueScheduled.sql`, `default-config/openmrs/apps/ot/extension.json`). |
| Build the theater list | Partial | `openmrs-module-operationtheater/api/.../model/SurgicalBlock.java` (surgeon, theater location, start and end); `openmrs-module-bahmniapps/ui/app/ot/views/otCalendar.html` (day and week calendar, list view, filters) | Surgeries sit inside a block with an ordering weight, estimated and cleaning times, anaesthetist and nurses (`default-config/openmrs/apps/ot/app.json` surgeryAttributes). Bookings can be moved, postponed or cancelled, and the list can be printed (`default-config/openmrs/apps/ot/printListView.html`). We found no readiness status, no closed-room handling, no implant stock and no emergency flag. |
| Plan surgical camps | No | — | Searched camp, outreach. Nothing found. |
| Prepare the patient | No | — | Searched pre-op, preoperative, fasting, NPO. Nothing found. |
| Record the operation | Partial | `openmrs-module-bahmniapps/ui/app/ot/views/addActualTimeDialog.html` (actual start and end); `default-config/openmrs/templates/Operation_notes_concept_sets.csv` (operation notes template: surgeon, assistant, anesthetist, findings, complications, blood loss, duration) | The room and team come from the booking. The operation notes are a concept template that has to be loaded and configured. We found no delay reasons and no formal theater register (the printed list view is closest). |
| Report theater activity | No | — | Searched OT report, utilization, turnaround, late start. No OT report in `default-config/openmrs/apps/reports/reports.json`. A custom SQL report could be written. |
| Work offline | No | — | No offline code in `ui/app/ot`. |

### CC-PER-02 WHO Surgical Safety Checklist

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Sign in | No | — | Searched checklist, sign in, WHO, site mark, consent. Nothing found. |
| Time out | No | — | Searched time out, timeout (hits were only HTTP or UI timeouts). |
| Sign out | No | — | Searched sign out, specimen count. Nothing found. |
| Count instruments and swabs | No | — | Searched swab, instrument count, sponge. Nothing found. |
| Record sterile-field breaches | No | — | Searched sterile, breach. Nothing found. |
| Keep the checklist record | No | — | Nothing found. A form could be built with Form Builder, but none ships. |
| Report compliance | No | — | Nothing found. |

### CC-PER-03 Anesthesia record

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Assess before anesthesia | No | — | Searched pre-anesthesia, anaesth, ASA, airway, Mallampati. The anaesthetist appears only as a name on the booking. A form could be built, but none ships. |
| Chart the anesthetic | Partial | `default-config/openmrs/templates/Operation_notes_concept_sets.csv` ("Anesthesia Administered", "Blood loss during operation", "Operation Anesthetist") | Forms only, as a concept template. We found no timeline, monitor values, drugs or fluids chart. |
| Flag a difficult airway | No | — | Searched difficult airway, intubation. Nothing found. |
| Supervise anesthesia | No | — | Nothing found. |
| Hand over after anesthesia | No | — | Searched post-op orders, PACU handover. Nothing found. |
| Check anesthesia machines | No | — | Searched machine check, equipment. Nothing found. |
| Report anesthesia activity | No | — | Nothing found. |

### CC-PER-04 Recovery room

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Receive from theater | No | — | Searched recovery, PACU, post-anesthesia. Nothing found. |
| Observe in recovery | Partial | `default-config/openmrs/apps/ipd/app.json` ("Post-Op Ward Monitoring" observation section) | Forms only. This is ward post-operative monitoring, not a recovery-room record, and the form definition is not shipped. We found no controlled-drug record. |
| Discharge from recovery | No | — | Searched Aldrete, discharge criteria. Nothing found. |
| Hand over to the ward | No | — | Nothing found. |
| Report recovery activity | No | — | Nothing found. |

---

## 3. Bahmni extras not covered by any Elevate capability

| Extra | Evidence | Why it matters |
|---|---|---|
| Doctor acknowledgement of emergency doses given by nurses | `openmrs-module-bahmniapps/micro-frontends/src/next-ui/Containers/providerNotifications/ProviderNotifications.jsx` | Provider notification list of STAT and emergency doses waiting for a doctor to acknowledge them. |
| Acknowledgement of medication notes, with a privilege | `openmrs-module-ipd/api/.../web/util/AcknowledgementTaskUtil.java`; "Approve Amend Note" in `openmrs-module-ipd/.../web/util/PrivilegeConstants.java` | Amended administration notes can be locked once acknowledged. |
| Event-driven nursing tasks (on admission, at shift start, rollover) | `openmrs-module-ipd/api/.../events/model/IPDEventType.java`; `default-config/openmrs/apps/ipdDashboard/eventsConfig.json` | Admission creates "Collect patient history", "Record Vitals" and similar tasks automatically. |
| Patient feeding record | `openmrs-module-ipd-frontend/src/features/DisplayControls/PatientFeedingRecord/` | Nutrition intake per period, beside intake and output. |
| Bed tagging | `openmrs-module-bahmniapps/ui/app/bedmanagement/controllers/editTagsController.js` | Free-form bed tags (for example, isolation). |
| Surgical blocks per surgeon, with cancel or postpone of a whole block and a move to another block | `openmrs-module-bahmniapps/ui/app/ot/views/cancelSurgicalBlock.html`, `moveAppointment.html` | Block scheduling is more structured than Elevate's "room list". |
| OT day notes | `openmrs-module-bahmniapps/micro-frontends/src/next-ui/Containers/otNotes/OtNotes.jsx` | Notes attached to theater calendar days. |
| OT and IPD changes published as events | `openmrs-module-operationtheater/api/src/main/resources/liquibase.xml` (atomfeed global properties for surgical block and appointment changes) | Lets billing or other systems follow schedule changes. |
| Dose calculator | `bahmni-core/bahmnicore-omod/.../controller/DoseCalculatorController.java` | Dose by weight or body surface area at prescribing. |
| Configurable patient queues (to admit, to transfer, to discharge, high risk, pending orders) | `bahmni-core/bahmnicore-omod/src/main/resources/V1_102_PatientsToTransferSql.sql` and similar SQL search handlers | Work lists driven by SQL that each site can change. |
| Ward list print | `default-config/openmrs/apps/ipd/wardListPrint.html` | A paper ward list. |

---

## 4. Check in a running Bahmni

1. **Lite versus Standard.** Does Bahmni Lite (clinic-config) include the IPD dashboard, drug chart and care view, or the OT app? The compose files suggest the IPD frontend container is Standard only. Check which `.omod` files the `bahmni/openmrs` image loads in each edition.
2. **Marking a patient dead.** Does it close the inpatient visit, stop active orders and free the bed (OpenMRS core `processDeath` plus bedmanagement)?
3. **Discharge.** Are active drug orders stopped automatically? Does the visit always close, or only when the user chooses to?
4. **Shipped forms in standard-config and clinic-config.** Are Ward Nursing Note, Surgical Ward Admission Nursing Assessment, Post-Op Ward Monitoring, Operation Notes, and any anesthesia, death or discharge forms present? default-config ships only the vitals form.
5. **Discharge reasons.** Which discharge-reason answers are configured (leaving against medical advice, absconded, transfer out)?
6. **Bed holds.** Can a bed tag or bed status hold a bed while a patient is away? This depends on the bedmanagement module, which was not downloaded.
7. **Reports.** What does the "IPD Patients Report" (bahmni-reports, `ipdPatients` type) output? Can it serve as a daily census?
8. **Allergy alerts.** Does the CDSS allergy alert fire at prescribing for inpatients?
9. **Late versus missed doses.** How do "late" and "missed" behave across shift boundaries (`MarkSlotsAsMissed` scheduler interval)?
10. **Surgical Queues.** Can the queue be configured as a real waiting list of unscheduled patients through a custom SQL handler?

---

## 5. Method and limits

**Approach.** For each Elevate capability, we searched the repositories with keyword sweeps (grep). The keywords included admit, transfer, discharge, bed, ward, census, nursing, care plan, vitals, chart, intake output, fluid, medication administration, administered, missed, task, ICU, ventilator, early warning, NEWS, palliative, pain, death, deceased, mortuary, discharge summary, surgical appointment, OT, block, surgeon, checklist, time out, sign out, anaesth/anesth, recovery, PACU, Aldrete, handover, barcode, wristband, swab and census. We then read the controllers, models, locale label files, liquibase changesets and the default configuration. No code was built, installed or run.

**Repositories examined** (date of last commit in each shallow clone):

| Repository | Last commit |
|---|---|
| openmrs-module-bahmniapps (AngularJS UI and micro-frontends) | 2026-11-29 |
| openmrs-module-ipd (IPD backend) | 2026-11-30 |
| openmrs-module-ipd-frontend (IPD React frontend) | 2026-11-27 |
| openmrs-module-operationtheater (OT backend) | 2024-05-15 |
| bahmni-core | 2026-12-04 |
| default-config | 2026-05-26 |
| bahmni-docker | 2026-11-04 |
| openmrs-module-appointments (checked only for follow-up reminders) | 2026-11-10 |

**Not examined:**
- OpenMRS core, emrapi, bedmanagement, fhir2 and fhir2Extension (tasks), and medication-administration modules. Behavior that depends on them is marked "(OpenMRS core)" or noted.
- bahmni-reports, bahmni-mart and Metabase dashboards.
- **standard-config and clinic-config.** These are the configurations that actually ship in Standard and Lite. Only default-config was read.
- Form Builder form definitions beyond the one vitals form.
- Odoo and Crater billing, OpenELIS and PACS, apart from noting that they exist.

**Other limits.**
- The clones are shallow (one commit each), so recent activity was judged from last-commit dates only.
- "Partial (forms only)" means a shipped configuration references a form or concept set for that purpose. Any site could build more forms in Form Builder, but those are rated No unless something ships.
- Ratings come from reading the code and labels. The ten items in section 4 need a running system to confirm.
