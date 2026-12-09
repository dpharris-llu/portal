# Bahmni coverage of Elevate clinical modules (CC-REC, CC-AMB, CC-EMR)

Evidence-based reading of Bahmni source code (shallow clones, read-only) against 16 Elevate modules and 88 capabilities. Ratings: **Has** = clear evidence as shipped; **Partial** = part of it, only through configurable forms, Standard-only, or an optional add-on; **No** = nothing found (search terms listed); **Unclear** = needs a running system to decide.

Repo abbreviations used in paths: `apps/` = openmrs-module-bahmniapps, `core/` = bahmni-core, `cfg/` = default-config, `ipd-fe/` = openmrs-module-ipd-frontend, `ipd/` = openmrs-module-ipd, `cdss/` = openmrs-module-cdss, `docker/` = bahmni-docker.

## 1. Summary

### Counts

| Module | Caps | Has | Partial | No | Unclear |
|---|---|---|---|---|---|
| CC-REC-01 Clinical documentation | 8 | 2 | 4 | 2 | 0 |
| CC-REC-02 Orders | 8 | 2 | 5 | 1 | 0 |
| CC-REC-03 Results review | 5 | 0 | 2 | 3 | 0 |
| CC-REC-04 Clinical decision support | 7 | 0 | 3 | 4 | 0 |
| CC-REC-05 Problems, allergies, medicines list | 6 | 1 | 4 | 0 | 1 |
| CC-REC-06 Care plans and pathways | 5 | 0 | 2 | 3 | 0 |
| CC-REC-07 Restricted records | 5 | 0 | 3 | 2 | 0 |
| CC-AMB-01 Outpatient clinics | 8 | 2 | 5 | 1 | 0 |
| CC-AMB-02 Day procedures | 1 | 0 | 1 | 0 | 0 |
| CC-EMR-01 Triage | 6 | 0 | 1 | 5 | 0 |
| CC-EMR-02 Emergency department board | 8 | 0 | 4 | 4 | 0 |
| CC-EMR-03 Unidentified patients | 5 | 0 | 1 | 3 | 1 |
| CC-EMR-04 Resuscitation record | 2 | 0 | 1 | 1 | 0 |
| CC-EMR-05 Pre-hospital handover | 3 | 0 | 0 | 3 | 0 |
| CC-EMR-06 Mass-casualty mode | 8 | 0 | 0 | 8 | 0 |
| CC-EMR-07 Emergency observation | 3 | 1 | 2 | 0 | 0 |
| **Total** | **88** | **8** | **38** | **40** | **2** |

By area: records and orders (CC-REC, 44 caps) = 5 Has / 23 Partial / 15 No / 1 Unclear; outpatient (CC-AMB, 9) = 2 / 6 / 1 / 0; emergency (CC-EMR, 35) = 1 / 9 / 24 / 1.

### Key findings for a hospital product owner

1. **Bahmni is a solid outpatient and general consultation system.** Doctors get a configurable patient dashboard, form-builder clinical forms, coded diagnoses with certainty and order, drug prescribing with dose calculation and printed prescriptions, lab and radiology orders, and order sets. Most of CC-REC-01/02 and CC-AMB-01 is at least partly there.
2. **There is no emergency department product.** We found no triage scale, ED board, unidentified-patient flow, resuscitation record, ambulance handover or mass-casualty mode. A 2014 `app:emergency` privilege exists in the database scripts, but no emergency app ships. 24 of the 35 emergency capabilities are No. Partial credit comes only from general tools (forms, disposition, bed management).
3. **Drug safety checks are an optional add-on and leave gaps.** The CDSS module checks drug-drug and drug-condition contraindications and daily dose limits, with dismiss-with-reason auditing. It runs only when the separate `cdss` Docker profile and a SNOMED terminology server are switched on. **It does not check allergies** (the request sent to it carries conditions and medicines only), and it does not check pregnancy.
4. **Allergies, problems and medicines are recorded but not reconciled.** There is a new React allergy recorder (reaction, severity, "no known allergy", non-coded allergens) and a conditions list with active/inactive/history-of status. We found no persistent allergy banner, no medicine reconciliation at admission or discharge, and no patient-merge screen in the Bahmni UI.
5. **Results review is passive.** Lab results show with abnormal flags and trend charts on the dashboard. We found no results inbox, acknowledgment, critical-value alerting or escalation.
6. **Inpatient nursing features are Standard-only.** The newer drug chart, nursing tasks, care-team-by-shift ward view, emergency-medication acknowledgment, and intake/output (openmrs-module-ipd + ipd-frontend) ship as an `ipd` container only in the Standard Docker compose, not in Lite. Some partial ratings (shift handover, care team, quick emergency medicines) depend on this.
7. **Privacy controls are basic.** Bahmni has per-form view/edit privileges and an audit log of patient-record views with an admin screen. It has no break-the-glass, no sensitive-record flag, and no exclusion of restricted data from summaries.
8. **No offline clinical work.** The web app only shows a network-status indicator (Offline.js). A leftover `cfg/offline` folder holds configs for the old Bahmni Connect offline app, but the Docker distributions do not ship it. Every Elevate "work offline" capability is No.

## 2. Capability tables

### CC-REC-01 Clinical documentation

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Write clinical notes | Has | `apps/ui/app/clinical/consultation/controllers/conceptSetPageController.js` (observation forms, incl. Form Builder "forms2"); `apps/ui/app/clinical/consultation/controllers/diagnosisController.js` (coded diagnoses, certainty, order); `apps/ui/app/common/domain/services/retrospectiveEntryService.js` (late entries) | Disease templates ship as concept CSVs (`cfg/openmrs/templates/` e.g. Diabetes, TB, CHF). Coding is ICD or SNOMED only if the hospital maps concepts. No "what the family was told" field by default. |
| Draft documents from the record | Partial | `cfg/openmrs/apps/clinical/visit.json` (printable discharge-summary tab); `cfg/openmrs/apps/customDisplayControl/views/deathCertificate.html` (sample certificate) | Print layouts assembled from recorded data. No referral-letter or handover drafting. |
| Hand over between doctors | No | Searched handover, hand over, morning meeting, shift (in the clinical app) | The IPD ward view has nursing shift summaries (see CC-EMR-02 "Hand over shifts"), not doctor handover. |
| Write the operation note | Partial | `cfg/openmrs/templates/Operation_notes_concepts.csv` (operation-note template); `apps/micro-frontends/src/next-ui/Containers/otNotes/OtNotes.jsx` (OT notes) | Forms-based. Not filled from theater records, and no offline mode. The OT app (`apps/ui/app/ot`) handles scheduling. |
| Record procedures | Partial | `cfg/openmrs/apps/ot/app.json` (surgery "procedure" attribute); `cfg/openmrs/apps/ipd/app.json` ("Surgical Procedures" section) | No coded procedure record (FHIR Procedure-like). Ward and clinic procedures need a custom form. |
| Record decisions and advice | No | Searched phone advice, decision not to refer, advice | Possible only with a custom form. |
| See the patient | Has | `cfg/openmrs/apps/clinical/dashboard.json` (configurable patient dashboard); `cfg/openmrs/apps/clinical/extension.json` (active patients by provider and by location) | IPD also has "my patients" per ward (`ipd/omod/.../IPDWardController` `{wardUuid}/myPatients`, Standard). |
| Sign and correct entries | Partial | `apps/micro-frontends/src/next-ui/Components/EditObservationForm/`; `ipd-fe/src/components/AmendmentHistory/AmendmentHistory.jsx` | Edits keep the voided original (OpenMRS core obs versioning). No countersignature, unsigned-entry list or correction routing (searched countersign, addend, sign). |

### CC-REC-02 Orders

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Prescribe medicines | Has | `apps/ui/app/clinical/consultation/views/treatmentSections/addTreatment.html` (formulary drug, dose, frequency, PRN, quantity, dosing rule); `core/bahmnicore-omod/.../controller/DoseCalculatorController.java` (mg/kg, mg/m2) | Drug-order templates in `cfg/openmrs/ordertemplates/templates.json`. Prescription print in `apps/ui/app/clinical/common/services/treatmentService.js`. Variable-dose protocol (micro-frontend) is new. |
| Order tests and services | Partial | `apps/ui/app/clinical/consultation/controllers/orderController.js` (lab and other orders, STAT/urgent, notes); `cfg/openmrs/apps/clinical/app.json` (Radiology and Endoscopy order maps) | No diet or nursing orders by default, no cost shown. Specimen labels depend on the lab system (OpenELIS in Standard, Lab Lite in Lite). |
| Use order sets | Has | `apps/ui/app/admin/controllers/orderSetController.js` (admin builds order sets); `apps/ui/app/clinical/consultation/views/treatmentSections/orderSetMembers.html` (used in consultation) | Used mainly for medicines in the Treatment tab. No guideline content ships. |
| Enter orders anywhere | Partial | `ipd-fe/src/features/DrugChart/` and `ipd-fe/src/features/DisplayControls/NursingTasks/` (medicine orders become nurse tasks) | Standard only (IPD container). Non-medicine orders do not create nurse tasks. |
| Check privileges | No | Searched privilege with order, approval, intern, senior | Bahmni privileges gate apps and tabs, not individual orders. |
| Change an order | Partial | `apps/ui/app/clinical/consultation/views/treatmentSections/drugOrderHistory.html` (stop with reason, revise, refill) | Original kept (OpenMRS core order history). Nothing records items declined for cost. |
| Track orders | Partial | `apps/ui/app/orders/controllers/orderFulfillmentController.js` (department fulfillment); `cfg/openmrs/apps/clinical/extension.json` ("Pending Orders" tab) | No hold states and no downtime slip printing. |
| Charge for orders | Partial | `openerp-atomfeed-service/.../worker/OpenERPSaleOrderEventWorker.java` (orders become Odoo sale orders, Standard) | Lite uses a Crater sync (`docker/bahmni-lite/docker-compose.yml` crater-atomfeed), whose source was not examined. No pay-first flag found. |

### CC-REC-03 Results review

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Review results | Partial | `apps/ui/app/clinical/displaycontrols/investigationresults/views/investigationTableRow.html` (abnormal flag); `.../investigationresults/directives/investigationChart.js` (trend) | Shown on the dashboard. No routing to the ordering clinician and no per-result acknowledgment (searched acknowledg, inbox, unread). |
| Handle critical results | No | Searched critical, panic, escalat, read-back in apps, core, OpenElis | |
| Follow up results | No | Searched pending result, post-discharge, follow up | |
| Show imaging reports | Partial | `apps/ui/app/common/displaycontrols/pacsOrders/` (PACS viewer link); `cfg/openmrs/apps/home/extension.json` (radiology document upload) | PACS (dcm4chee + pacs-integration) is Standard only. Lite has scanned-report upload only. |
| Audit acknowledgment | No | Same searches as above | |

### CC-REC-04 Clinical decision support

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Check allergies | No | `apps/ui/app/clinical/common/services/cdssService.js` builds the CDSS request from conditions, diagnoses and medicines only. Searched allerg in `cdss/` and `core/` (no hits). | Allergies appear on printed prescriptions but do not block orders. |
| Check doses | Partial | `apps/ui/app/clinical/consultation/controllers/addTreatmentController.js` (duplicate/conflicting active drug detection); `core/.../DoseCalculatorController.java` (weight-based calculation) | Out-of-range daily-dose checks come only from the optional CDSS service (`docker/bahmni-lite/.env` CDSS rules: substance daily doses). No re-check when weight changes. |
| Check pregnancy | No | Searched pregnan (hits only in a test data file) | |
| Suggest care | No | Searched guideline, reminder, screening, suggest | TB regimen helpers (`cfg/openmrs/treatmentRegimenExtension/`) display regimens but do not suggest. |
| Respond to alerts | Partial | `apps/ui/app/clinical/consultation/directives/cdssAlertRow.js` (dismiss with configured reason, sent to audit) | Only when the CDSS add-on runs (Docker profile `cdss`, not started by default). |
| Configure rules | Partial | `cfg/openmrs/apps/clinical/formConditions.js` (form show/hide rules); CDSS rule spreadsheets named in `docker/bahmni-lite/.env` | Form rules are JavaScript. CDSS cards are data files, but this is not a hospital-facing rule editor. |
| Work offline | No | See offline note in section 3 | |

### CC-REC-05 Problems, allergies and medicines list

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Record allergies | Partial | `apps/micro-frontends/src/next-ui/Components/AddAllergy/AddAllergy.jsx` (allergen, reactions, severity, "no known allergy", non-coded); `apps/ui/app/common/services/allergyService.js` (FHIR AllergyIntolerance, OpenMRS core) | Shown in a dashboard section, not in a banner everywhere. No "not asked" status found, and it is not available offline. |
| Keep the problems list | Partial | `apps/ui/app/clinical/consultation/views/conditionRow.html` (active, inactive, history-of, active since); `apps/ui/app/common/domain/services/conditionsService.js` (history) | Programs (`apps/ui/app/common/uicontrols/programmanagement/`) cover chronic disease enrollment. No lasting clinical alert flags. |
| Keep the medicines list | Partial | `apps/ui/app/clinical/consultation/controllers/drugOrderHistoryController.js` (active and stopped); `apps/ui/app/common/displaycontrols/chronicTreatmentChart/` | Non-coded (outside) drugs can be entered. No admission or discharge reconciliation and no "owed or obtained elsewhere" tracking (searched reconcil). |
| See the history | Has | `apps/ui/app/clinical/displaycontrols/allvisits/`; `cfg/openmrs/apps/clinical/dashboard.json` (visits, conditions, treatments, trends tabs) | |
| Share the summary | Partial | `apps/ui/app/clinical/common/services/treatmentService.js` (printed prescription incl. allergies); `cfg/openmrs/apps/clinical/visit.json` (discharge summary print) | No patient-facing current or stopped medicines list. No electronic send. |
| Combine joined records | Unclear | Searched merge and mergePatient in the Bahmni UI and core (none; `mergeService` in registration merges form rules) | Patient merge exists in OpenMRS core (not downloaded). It is not exposed in Bahmni screens. |

### CC-REC-06 Care plans and clinical pathways

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Keep a care plan | No | Searched care plan, careplan, goal | IPD "Care Instructions" (`ipd-fe/src/features/DisplayControls/CareInstructions/`) are nursing instructions, not a goal-based plan. |
| Record escalation decisions | No | Searched resusc, DNR, escalation, ceiling | |
| Use order sets | Partial | `apps/ui/app/admin/views/orderSet.html` | Order sets exist, but allergy and dose checks cannot be locked on (CDSS optional, no allergy check). |
| Follow a pathway | Partial | `apps/ui/app/common/uicontrols/programmanagement/controllers/manageProgramController.js` (program states/stages); `apps/micro-frontends/src/next-ui/Containers/variableDoseProtocol/` (stepped dosing) | No targets, standing orders or "step not followed" record. |
| Govern order sets and pathways | No | Searched approve, version, review on order sets | Admins can retire members. There is no approval workflow. |

### CC-REC-07 Restricted records

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Restrict access | Partial | `apps/ui/app/common/displaycontrols/forms/controllers/versionedFormController.js` (per-form view/edit privileges) | Per-form and per-app privileges only. No sensitive-patient flag, and restricted content is not excluded from summaries (searched confidential, sensitive, restricted). |
| Define the care team | Partial | `ipd/omod/.../controller/IPDCareTeamController.java`; `ipd-fe/src/features/CareViewPatientsSummary/components/PatientDetailsCell.jsx` (care team per shift) | Standard only. The care team is used for display and "my patients", not for access control. |
| Break the glass | No | Searched break the glass, breakglass, emergency access | |
| Protect copies and lists | No | Searched encrypt, wristband, mask | |
| Account for access | Partial | `apps/ui/app/common/logging/services/auditLogService.js` and `apps/ui/app/clinical/app.js` (logs each patient view); `apps/ui/app/admin/controllers/auditLogController.js` (audit log screen) | Raw audit trail only. No anonymized counts or patient access report. |

### CC-AMB-01 Outpatient clinics

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| See who is waiting | Partial | `cfg/openmrs/apps/clinical/extension.json` (Active / OPD lists by provider and location); `openmrs-module-appointments/api/.../model/AppointmentStatus.java` (Arrived, CheckedIn) | No managed queue with reordering, reasons or "call next". The appointments UI repo was not downloaded. |
| Prepare the consultation | Partial | `cfg/masterdata/configuration/bahmniforms/vitals_forms2.json` (Vitals form); `cfg/openmrs/apps/clinical/dashboard.json` (vitals, trends, treatments on dashboard) | Abnormal flags rely on concept reference ranges (OpenMRS core). No "treatments due" list. |
| Record the consultation | Has | `apps/ui/app/clinical/consultation/controllers/conceptSetPageController.js`; `.../diagnosisController.js` | Registration and consultation are separate apps. No single register-triage-consult screen. |
| Order tests and medicines | Has | `apps/ui/app/clinical/consultation/controllers/orderController.js`; `.../treatmentController.js` (order sets) | |
| Review results | Partial | `apps/ui/app/clinical/displaycontrols/investigationresults/` | No "results delayed" view. |
| Finish the visit | Partial | `apps/ui/app/clinical/consultation/controllers/dispositionController.js`; `openerp-atomfeed-service/.../OpenERPSaleOrderEventWorker.java` (charges, Standard) | No patient summary in their language and no vague-diagnosis flag. |
| Work offline | No | See offline note | |
| Report clinic activity | Partial | `cfg/openmrs/apps/reports/reports.json` (Outpatient Morbidity, OPD/IPD Visit Count, Visit Report) | No waiting-time reports. |

### CC-AMB-02 Day procedures

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Record a day procedure | Partial | `apps/ui/app/ot/` (surgical scheduling); `cfg/openmrs/templates/Operation_notes_concepts.csv` | Can be recorded in an outpatient visit with forms. No day-case flow or warning-signs leaflet. |

### CC-EMR-01 Triage

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Assign a triage category | Partial | `cfg/masterdata/configuration/bahmniforms/vitals_forms2.json` (vitals form); Form Builder (`implementer-interface` service in `docker/*/docker-compose.yml`) | Possible only as a custom form. No scale, no suggested category, and patients must be registered first. Searched triage, ETAT, ESI, NEWS, early warning (only test mock data). |
| Re-triage the patient | No | Same searches; no timers or prompts | |
| Watch waiting times | No | Searched target time, waiting, wait time | |
| Review triage decisions | No | Searched under-triage, over-triage | |
| Report triage times | No | Searched in `cfg/openmrs/apps/reports/reports.json` | |
| Work offline | No | See offline note | |

### CC-EMR-02 Emergency department board

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Show the department board | No | Searched emergency, ED, board, tracking | The ward bed layout (`apps/ui/app/bedmanagement/controllers/roomGridController.js`) is an inpatient bed view, not an ED board. |
| Assign staff and areas | Partial | `apps/ui/app/bedmanagement/controllers/adtController.js` (assign and transfer beds, bed tags); `ipd/omod/.../IPDCareTeamController.java` (care team, Standard) | Ward-oriented. No ED areas. |
| Track time to be seen | No | Searched time seen, first seen, waiting | |
| Coordinate care in the department | Partial | `cfg/openmrs/apps/clinical/extension.json` (Pending Orders); lab results display control | No doctor-on-call paging. |
| Manage busy times | No | Searched past target, overcrowd | |
| Record the disposition | Partial | `apps/ui/app/clinical/consultation/controllers/dispositionController.js` (configurable disposition concepts); `cfg/openmrs/apps/adt/extension.json` ("To Admit" list) | "Left without being seen" and "against advice" are not in the shipped labels. They could be added as concept answers. |
| Hand over shifts | Partial | `ipd-fe/src/features/CareViewPatientsSummary/components/PatientDetailsCell.jsx` (previous-shift pending tasks and care instructions); `cfg/openmrs/apps/ipdDashboard/app.json` (shiftDetails) | Inpatient nursing, Standard only. No acceptance of responsibility. |
| Report department performance | No | Searched ED and time metrics in reports config | |

### CC-EMR-03 Unidentified patients

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Start care without an identity | No | Searched unknown patient, unidentified, John Doe, temporary (in `apps/ui/app/registration`, `cfg/.../registration/app.json`) | Staff would have to type a placeholder name. No bulk creation. |
| Describe the patient and belongings | Partial | `apps/ui/app/common/photo-capture/directives/capturePhoto.js` (registration photo) | No belongings or "brought by" record by default. |
| Identify and join records | Unclear | Patient search exists (`apps/ui/app/registration/controllers/searchPatientController.js`); no merge screen in Bahmni | Depends on whether the OpenMRS core merge page is reachable in a running install. |
| Help families and police find patients | No | Searched police, inquiry, social work | |
| Record an unidentified death | No | Same searches; the sample death certificate is generic | |

### CC-EMR-04 Resuscitation record

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Record the resuscitation | No | Searched resusc, code blue, CPR, arrest | |
| Record emergency care quickly | Partial | `ipd-fe/public/i18n/locale_en.json` (emergency medication task); `apps/micro-frontends/src/next-ui/Containers/providerNotifications/ProviderNotifications.jsx` (doctor acknowledges emergency medicines given) | Medicines only, inpatient, Standard only. Retrospective entry allows completing notes later. |

### CC-EMR-05 Pre-hospital handover

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Expect the arrival | No | Searched ambulance, pre-hospital, arrival, EMS | |
| Receive the handover | No | Same | |
| Join the pre-hospital record | No | Same | |

### CC-EMR-06 Mass-casualty mode

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Switch to mass-casualty mode | No | Searched casualty, disaster, MCI, incident | |
| Register arrivals | No | Same | |
| Track every casualty | No | Same | |
| Prioritize surgery | No | Same | The OT calendar has no casualty priority. |
| Use shortened forms | No | Same | |
| Keep safety checks | No | Searched surgical checklist, count | |
| Inform families | No | Same | |
| Close the event | No | Same | |

### CC-EMR-07 Emergency observation

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Place a patient in observation | Partial | `apps/ui/app/bedmanagement/controllers/adtController.js` (admit to any configured ward/bed) | A hospital could configure an "observation" ward. No time limit or observation plan (searched short stay, observation bed). |
| Monitor the observation stay | Partial | `ipd-fe/src/features/DisplayControls/Vitals/`; `apps/ui/app/clinical/dashboard/views/dashboardSections/flowSheet.html` (observation flowsheet) | No time-limit alerts. |
| Decide admission or discharge | Has | `apps/ui/app/clinical/consultation/controllers/dispositionController.js` (Admit / Discharge disposition) | Generic, not tied to an observation stay. |

## 3. Bahmni extras not covered by these Elevate capabilities

| Extra | Evidence |
|---|---|
| Inpatient drug chart / medication administration record with slots, late flags and amendment history (Standard) | `ipd-fe/src/features/DrugChart/`, `ipd/api/.../IPDMedicationAdministrationServiceImpl.java` |
| Nursing tasks, intake/output and patient feeding record (Standard) | `ipd-fe/src/features/DisplayControls/NursingTasks/`, `.../IntakeOutput/`, `.../PatientFeedingRecord/` |
| Emergency-medication given by nurse, then acknowledged by the doctor | `apps/micro-frontends/src/next-ui/utils/providerNotifications/ProviderNotificationUtils.js` |
| Variable (stepped) dose protocols | `apps/micro-frontends/src/next-ui/Containers/variableDoseProtocol/` |
| Weight/BSA dose calculator with dosing rules by age and weight | `core/.../DoseCalculatorController.java`, `cfg/openmrs/rulesengine/drugorderrules/Fever.csv` |
| Teleconsultation (ad hoc video link from consultation) | `apps/ui/app/clinical/consultation/services/adhocTeleconsultationService.js` |
| Growth charts, BMI calculation and observation trend graphs | `cfg/openmrs/apps/clinical/growthChartReference.csv`, `cfg/openmrs/obscalculator/BahmniObsValueCalculator.groovy`, `apps/ui/app/clinical/displaycontrols/graph/` |
| Bacteriology (culture and sensitivity) tab | `apps/ui/app/clinical/bacteriologyTabInitialization.js` |
| Disease programs with states (TB, HIV and others) and program reports | `apps/ui/app/common/uicontrols/programmanagement/`, `cfg/openmrs/apps/reports/reports.json` |
| Pivot tables and flowsheets of observations | `apps/ui/app/common/displaycontrols/pivottable/`, `apps/ui/app/clinical/dashboard/views/dashboardSections/flowSheet.html` |
| Patient and radiology document upload | `apps/ui/app/document-upload/` |
| OT scheduling (surgical blocks, calendar, actual times) | `apps/ui/app/ot/controller/` |
| Bed management with bed tags and ward layout | `apps/ui/app/bedmanagement/controllers/editTagsController.js` |
| FHIR bulk export from admin | `apps/ui/app/admin/controllers/fhirExportController.js` |
| Form Builder (implementer interface) for no-code clinical forms | `docker/bahmni-lite/docker-compose.yml` service `implementer-interface` |

### Offline behavior in these areas

- The shipped web app (`apps/ui/app`) has no offline storage. We found no IndexedDB, service worker or local database. `apps/ui/app/common/util/offlineStatusService.js` only pings the server and shows a network-status message (`networkConnectivity` in `cfg/openmrs/apps/clinical/app.json`).
- `cfg/offline/` and `cfg/openmrs/apps/home/offline-config.json` are configs for the separate Bahmni Connect offline client. It is not part of either Docker distribution, and its source was not examined.
- Result: consultations, orders, allergy and dose checks, triage and operation notes all need a live network connection.

## 4. Check in a running Bahmni

1. **CDSS add-on.** Start the `cdss` profile with a terminology server. Confirm which drug-drug, drug-condition and dose alerts fire, how dismissals are audited, and that allergies are not checked.
2. **Lite vs Standard.** Find out whether the IPD drug chart, nursing tasks and care-team ward view work in Lite at all. The `ipd` container is only in the Standard compose, and the IPD server module may or may not be in the Lite OpenMRS image.
3. **Patient merge.** Check whether the OpenMRS core merge page is reachable and what happens to allergies, orders and conditions after a merge (CC-REC-05, CC-EMR-03).
4. **Allergy visibility.** Check where allergies appear (patient header? orders screen?) and whether prescribing shows them at the point of ordering.
5. **Lab Lite vs OpenELIS results.** Check abnormal and critical flags, whether any notification reaches the ordering doctor, and specimen label printing.
6. **Disposition and visit types.** List the shipped disposition answers and visit types. Check for an "Emergency" visit type and for left-without-being-seen or against-advice options.
7. **Order charges in Lite.** Confirm whether Crater receives order-level charges.
8. **Form Builder triage.** Test how far a triage form with conditional rules can go (auto-category, re-triage) and what a ward-style "observation" location plus flowsheet gives an ED.

## 5. Method and limits

**Method:** We read source and configuration files only, with grep and file listings. Nothing was built, installed or run. For each capability we searched the keywords listed in its row (plus allergy, problem list, diagnosis, certainty, order set, drug order, dose, interaction, alert, cdss, care plan, pathway, sensitive, restricted, confidential, privilege, unknown patient, resuscitation, mass casualty, handover, procedure, consent, triage, ESI, NEWS, flowsheet, offline) across bahmniapps (ui/app, micro-frontends), bahmni-core, default-config, IPD server and frontend, CDSS, appointments and operation-theater. Shipped behavior was judged from default-config and the Lite and Standard Docker compose files.

**Repositories (last commit in shallow clone):**

| Repo | Last commit |
|---|---|
| openmrs-module-bahmniapps | 2026-11-29 (4bfcfdf) |
| bahmni-core | 2026-12-04 (11badeb) |
| openmrs-module-cdss | 2026-09-09 (33abe29) |
| openmrs-module-appointments | 2026-11-10 (400e7d2) |
| default-config | 2026-05-26 (f6db31d) |
| openmrs-module-ipd | 2026-11-30 (b46e897) |
| openmrs-module-ipd-frontend | 2026-11-27 (688636e) |
| bahmni-docker | 2026-11-04 (84b0559) |
| openerp-atomfeed-service (checked for order charges) | 2026-12-03 (4aaae49) |
| openmrs-module-operationtheater (listed only) | 2024-05-15 (df72023) |
| OpenElis (grep for critical values only) | 2026-10-07 (cb5ba94) |

**Not examined:**
- OpenMRS core and the emrapi module (allergy API, conditions, obs versioning, patient merge, disposition concepts). These are marked "(OpenMRS core)" where Bahmni calls them.
- The appointments frontend, Lab Lite (bahmni-lab), bahmni-reports, Bahmni Connect, the CDSS reference server and its rule files, the Crater sync service, and the implementer-interface (Form Builder).
- Database seed data (concepts, visit types, disposition answers), which lives outside the configs we read.
- Ratings reflect code and shipped configuration, not behavior in a live install, and a hospital's own configuration can add forms that change several "Partial" or "No" items.
