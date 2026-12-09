# Bahmni coverage of Elevate Diagnostics (AS-DXS) and Pharmacy (AS-PHA)

Yardstick: `elevate-clin-c.md` (14 modules, 55 capabilities). Evidence: Bahmni source code read on 2026-12-06 (shallow clones). Paths are relative to `bahmni-src/`.

Rating key:
- **Has**: the code clearly provides the capability in both Bahmni Lite and Bahmni Standard.
- **Partial**: only part of it, only in Bahmni Standard (OpenELIS, Odoo, PACS ship only there), only through configuration, or only through an add-on. Cells marked "Partial (Standard)" mean the part that exists is present only in Standard.
- **No**: nothing found (keywords and folders searched are listed).
- **Unclear**: can't be settled from code; it needs a running system.

## 1. Summary

| Module | Capabilities | Has | Partial | No | Unclear |
|---|---|---|---|---|---|
| AS-DXS-01 Laboratory | 8 | 1 | 6 | 1 | 0 |
| AS-DXS-02 Lab analyzer interfaces | 2 | 0 | 1 | 1 | 0 |
| AS-DXS-03 Microbiology | 2 | 0 | 1 | 1 | 0 |
| AS-DXS-04 Blood bank and transfusion | 5 | 0 | 1 | 4 | 0 |
| AS-DXS-05 Pathology | 1 | 0 | 1 | 0 | 0 |
| AS-DXS-06 Radiology | 5 | 0 | 4 | 1 | 0 |
| AS-DXS-07 Imaging archive (PACS) link | 4 | 0 | 2 | 1 | 1 |
| AS-DXS-08 Point-of-care testing | 1 | 0 | 1 | 0 | 0 |
| AS-DXS-09 Cardiopulmonary tests | 1 | 0 | 1 | 0 | 0 |
| AS-PHA-01 Dispensing | 8 | 0 | 4 | 2 | 2 |
| AS-PHA-02 Pharmacy stock | 7 | 0 | 6 | 1 | 0 |
| AS-PHA-03 Formulary | 3 | 0 | 3 | 0 | 0 |
| AS-PHA-04 Controlled drugs register | 6 | 0 | 1 | 5 | 0 |
| AS-PHA-05 Antimicrobial stewardship | 2 | 0 | 0 | 2 | 0 |
| **Diagnostics (DXS) total** | **29** | **1** | **18** | **9** | **1** |
| **Pharmacy (PHA) total** | **26** | **0** | **14** | **10** | **2** |
| **Overall** | **55** | **1** | **32** | **19** | **3** |

The large Partial count needs context. Most lab, imaging and pharmacy features live in OpenELIS, dcm4chee/PACS and Odoo, which ship only in **Bahmni Standard**. Under the rating rules, that alone makes them Partial. In Standard, several of them come close to Has. Viewing images from the chart is complete there, and lab bench work, result entry and validation, batch-tracked dispensing and stock-and-charge tracking are largely complete.

**Key findings for a hospital product owner**

1. **The core lab is solid, but only in Standard.** OpenELIS handles sample accession, label printing, workplans by test or section, result entry with normal and "valid" (implausible) ranges, abnormal flags, mandatory validation, an audit trail and referral to outside labs. Results flow automatically into the patient chart. Bahmni Lite instead ships a separate "bahmni-lab" app whose source was not examined.
2. **Lab safety gaps:** I found no critical/panic value handling or call log, no turnaround-time or notifiable-result reporting, and no QC run management (only test-kit lot and expiry inventory). Analyzer support is file-based and one-way (results in, no orders out) for a short list of instruments, with no link monitoring.
3. **There is no blood bank and no real microbiology.** I found no crossmatch, blood-unit stock, issue checks or transfusion reactions. Microbiology is limited to a configurable "Bacteriology" specimen tab in the EMR, with no organism or antibiotic-susceptibility model and no resistance reporting.
4. **Radiology is order-driven and PACS-linked in Standard.** Orders go to dcm4chee as HL7 messages with the order number as accession number. Completed studies come back to the chart, and the chart opens the images in a web viewer. The radiology report is a single free-text fulfillment form, with no preliminary/final status, urgent-finding flag, safety checklist or repeat-exposure tracking. Lite relies on uploading images and reports as documents.
5. **Pharmacy dispensing is a sales flow (Odoo).** Drug orders become quotations in the pharmacy "shop". The system auto-picks the earliest-expiring batch, and stock, invoicing, returns and payment reconciliation are well covered. There is no pharmacist review queue, no scan-based checking, no dispensing labels, and no partial-supply or "balance owed" tracking in Bahmni's own code.
6. **Stock management is good for a small hospital.** Batches and expiry, multi-location stock, reorder lists, expiry registers, valued stock statements and purchase registers come from Odoo plus Bahmni reports. It lacks cold-chain quarantine, separate program or donated stock, blind counts and stock-out-day reporting.
7. **Controlled drugs and antimicrobial stewardship are absent.** I found no register, witnessed counts or destruction records, and no restricted-antibiotic approval or antibiotic-use reporting. The closest pieces are the inpatient drug chart, which records each administration and supports a witness/verifier role, and the CDSS module, which checks drug-drug and drug-diagnosis contraindications and doses for the prescriber.
8. **Offline work isn't supported.** Bahmni is a server-on-the-LAN system. The browser UI only detects a lost connection. Feeds between the EMR, OpenELIS, Odoo and PACS queue and retry failed events, which helps when one component is down but doesn't let a department keep working without the server.

## 2. Capability tables

### AS-DXS-01 Laboratory

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Manage bench worklists | Partial (Standard) | `OpenElis/openelis/src/us/mn/state/health/lims/workplan/action/WorkplanByTestSectionAction.java` (workplans by test, panel or section); `OpenElis/openelis/src/us/mn/state/health/lims/dashboard/valueholder/Order.java` (lab dashboard with priority, pending and referred counts) | Outside labs: `referral/action/ReferredOutAction.java`. Walk-in/paper requests: OpenELIS sample entry (`WebContent/pages/sample/samplePatientEntry.jsp`). No shift handover. |
| Collect and label specimens | Partial (Standard) | `OpenElis/openelis/WebContent/scripts/dashBoard/orders.js` (sample label print link per accession); `OpenElis/liquibase/Bahmni/BahmniConfig.xml` (accession strategy changesets) | Orders arrive from the EMR via `org/bahmni/feed/openelis/feed/event/EncounterFeedWorker.java`. Rejection exists as generic OpenELIS QA events/non-conformity (`qaevent/`), but it isn't clear it is enabled in Bahmni menus. No rule against labeling unlabeled tubes, and no single-scan receipt found. |
| Enter and check results | Partial (Standard) | `OpenElis/openelis/src/us/mn/state/health/lims/resultlimits/valueholder/ResultLimit.java` (normal and valid ranges by age and sex); `OpenElis/openelis/WebContent/pages/result/resultsEntryHistoryPopup.jsp` (result history) | Abnormal flag column added in `BahmniConfig.xml`. Reflex tests (`testreflex/`). Batch entry pages exist. No critical/panic flag (searched "critical", "panic": 0 hits). |
| Verify and release results | Partial (Standard) | `OpenElis/openelis/WebContent/pages/resultvalidation/resultValidation.jsp`; `OpenElis/liquibase/Bahmni/BahmniConfig.xml` ("Make validation of results compulsory", role/module changesets) | Audit trail (`audittrail/`) keeps change history. No critical-value call record. |
| Report results | Partial (Standard) | `bahmni-core/openmrs-elis-atomfeed-client-omod/.../api/worker/OpenElisAccessionEventWorker.java` (results into the chart); `openmrs-module-bahmniapps/ui/app/clinical/displaycontrols/investigationresults/` (chart table and trend chart with ranges and abnormal flags) | Patient result print from the OpenELIS dashboard. Uploaded result files shown in the chart. No turnaround-time, notifiable-result or rejection-rate indicators found (searched "turnaround", "notifiable"). The OpenELIS indicator reports are Haiti/RetroCI-specific. |
| Control quality | Partial (Standard) | `OpenElis/openelis/WebContent/pages/inventory/manageInventory.jsp` (test kits with lot, receive and expiry dates) | Analyzer readers skip control samples, but there are no QC run records, EQA, temperature logs or result holds (searched "QualityControl", "QC", "temperature"). |
| Charge for tests | Has | `openerp-atomfeed-service/.../feed/openerp/job/Jobs.java` and `bahmni-odoo-modules/bahmni_api_feed/models/reference_data_service.py` (lab tests become saleable products; orders become quotations in Standard); `bahmni-docker/bahmni-lite/docker-compose.yml` (`crater-atomfeed` billing in Lite) | Charges are raised at order time. Lite uses Crater for invoicing (Crater internals not examined in depth). |
| Work offline | No | Searched "offline" in OpenElis (0 hits) | OpenELIS is a server web app. Feed failed-event jobs (`OpenELISFeedFailedEventsJob.java`) retry syncing with the EMR, but there's no offline result entry or printing. |

### AS-DXS-02 Lab analyzer interfaces

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Exchange data with analyzers | Partial (Standard) | `OpenElis/openelis/src/us/mn/state/health/lims/analyzerimport/analyzerreaders/` (Cobas, Sysmex, FACSCanto/Calibur, Evolis file readers); `.../analyzerimport/action/AnalyzerImportServlet.java` | One-way only (results in, reviewed on `pages/analyzerresults/analyzerResults.jsp`). No order download to analyzers and no ASTM/HL7 analyzer protocol (searched "ASTM": no source hits). No queuing while a link is down. |
| Monitor analyzer links | No | Searched "analyzer" status/alert, "link", "heartbeat" in `analyzer*` packages | Manual entry is always possible, but there are no link state, alerts or manual-versus-interfaced counts. |

### AS-DXS-03 Microbiology

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Request cultures | Partial (configuration) | `openmrs-module-bahmniapps/ui/app/clinical/consultation/controllers/bacteriologyController.js` (specimen capture tab); `openmrs-module-bahmniapps/ui/app/clinical/bacteriologyTabInitialization.js` (needs a "BACTERIOLOGY CONCEPT SET") | Relies on the OpenMRS bacteriology module (not downloaded). The concept set isn't shipped in `default-config`. The patient's current antibiotic is not sent with the specimen. |
| Report antimicrobial resistance | No | Searched "organism", "susceptib", "sensitivity", "antibiotic" in OpenElis, bahmni-core, bahmniapps and default-config | No organism or AST data model was found anywhere. |

### AS-DXS-04 Blood bank and transfusion

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Request blood | No | Searched "blood bank", "crossmatch", "transfusion", "blood request" across all repos | "Transfusion" appears only as a clinical finding concept in templates. |
| Group, crossmatch and reserve units | No | Same searches; OpenELIS has no crossmatch or unit model | Blood group can be set up as an ordinary lab test (it appears in default-config donor test names). |
| Manage blood stock and donors | Partial (configuration) | `default-config/openmrs/elisFeedInterceptor/FilterDonorTestResults.groovy` (keeps "(Relative)" donor-screening results out of the patient's chart) | This is the only piece. There's no blood unit stock, expiry by group or donor register. |
| Issue and transfuse safely | No | Searched "issue", "unit", "bedside check", "transfus" | |
| Manage transfusion reactions | No | Searched "reaction", "haemovigilance", "hemovigilance", "transfus" | |

### AS-DXS-05 Pathology

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Request pathology tests | Partial (configuration, Standard) | Pathology tests could be set up as OpenELIS tests ordered from the EMR and labeled via `OpenElis/openelis/WebContent/scripts/dashBoard/orders.js` (label print) | No histology or cytology sections ship (searched "histolog", "cytolog", "pathology": 0 hits in OpenElis seed data). "Histopathology" appears only in operation-note concepts. Whether the label carries two identifiers is not confirmed. |

### AS-DXS-06 Radiology

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Request and book examinations | Partial | `default-config/openmrs/apps/orders/extension.json` ("Radiology Order"); `default-config/openmrs/apps/documentUpload/extension-RADIOLOGY.json` (upload outside or legacy images and reports) | Booking ultrasound lists could use the appointments module (`openmrs-module-appointments`, generic services and slots; not radiology-specific). Paper requests are entered as EMR orders. |
| Manage imaging worklists | Partial | `openmrs-module-bahmniapps/ui/app/orders/controllers/orderFulfillmentController.js` (patients with pending radiology orders); in Standard, the DICOM worklist comes from dcm4chee fed by `pacs-integration` | There's no "not yet reported" list for radiologists that I could confirm, and no on-call urgent alert. |
| Perform examinations safely | No | Searched "pregnan", "exposure", "dose", "equipment check", "radiation" in pacs-integration, bahmniapps and default-config | |
| Report examinations | Partial | `default-config/openmrs/apps/orders/app.json` ("Radiology Order FulFillment Form", "Radiology Notes" concept); `openmrs-module-bahmniapps/ui/app/clinical/dashboard/controllers/patientDashboardRadiologyController.js` | The free-text report goes to the chart. There's no preliminary/final status, structured measurements or urgent-finding flag. |
| Monitor imaging quality | Partial | `default-config/openmrs/apps/reports/reports.json` ("Order Fulfillment Report") | Counts examinations done, but there's no repeat-exposure tracking. |

### AS-DXS-07 Imaging archive (PACS) link

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Exchange with the archive | Partial (Standard) | `pacs-integration/.../pacsintegration/services/impl/HL7MessageCreatorImpl.java` (HL7 ORM^O01 with ORC/OBR/ZDS study UID); `.../psunotification/OMGO19MessageHandler.java` (receives study-done notices and creates a FHIR ImagingStudy in OpenMRS) | The order number is used as the accession number. No patient identity updates (ADT) or report exchange with the archive were found (searched "ADT", "A08", "A40"). Correcting image details would be done in dcm4chee's own UI (not examined). |
| View images from the chart | Partial (Standard) | `openmrs-module-bahmniapps/ui/app/common/displaycontrols/pacsOrders/directives/pacsOrders.js` (links each radiology order to the viewer); `default-config/openmrs/apps/clinical/dashboard.json` ("pacsOrders" section) | Complete in Standard. Lite shows uploaded documents instead. |
| Check image identity | No | Searched "mismatch", patient comparison in `ImagingStudyServiceImpl.java` and `OMGO19MessageHandler.java` | Studies are matched by accession number only. |
| Work offline | Unclear | dcm4chee runs on the local server (`bahmni-docker/bahmni-standard/docker-compose.yml`) | Whether modalities keep working during a LAN or server outage depends on the deployment. |

### AS-DXS-08 Point-of-care testing

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Record bedside tests | Partial (configuration) | `default-config/openmrs/apps/ipd/app.json` ("VS, Blood glucose" as an observation); `default-config/openmrs/apps/clinical/dashboard.json` (diabetes "diseaseTemplate" lists bedside "Blood Sugar" observations beside lab "RBS") | Recorded as a clinical observation. Side-by-side display with lab results needs configuration per test. No device integration. |

### AS-DXS-09 Cardiopulmonary tests

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Report cardiopulmonary tests | Partial (configuration) | `openmrs-module-bahmniapps/ui/app/orders/controllers/orderFulfillmentController.js` (any order type can have a "<order type> Fulfillment Form" linked to the request) | Nothing ECG- or spirometry-specific ships. Tracings could be attached via document upload. |

### AS-PHA-01 Dispensing

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Receive prescriptions | Partial (Standard) | `bahmni-odoo-modules/bahmni_api_feed/models/order_save_service.py` (EMR drug orders become quotations per pharmacy shop, with a "dispensed" flag); `openmrs-module-bahmniapps/ui/app/clinical/consultation/controllers/addTreatmentController.js` (refills) | Paper prescriptions are entered as manual sale orders (Odoo core). No queue by urgency. |
| Review prescriptions | Partial | `openmrs-module-cdss/api/.../service/impl/CdssOrderSelectServiceImpl.java` (drug-drug and drug-diagnosis contraindications, dose checks); `openmrs-module-bahmniapps/ui/app/clinical/common/models/drugOrderViewModel.js` (quantity calculation) | The checks run for the prescriber, not in a pharmacist review queue. No "query the prescriber" workflow. |
| Dispense safely | Partial (Standard) | `bahmni-odoo-modules/bahmni_sale/models/sale_order_line.py` (auto-selects the earliest-expiring non-expired batch); `bahmni_sale/models/res_config_settings.py` (multi-batch allocation option) | No scan checking, identifier confirmation or preparer/checker record (searched "barcode", "scan", "checker" in Odoo add-ons). |
| Label and counsel | No | Searched "label", "pictogram", "counsel" in bahmni-odoo-modules and bahmniapps | The EMR can print a prescription (`ui/app/clinical/consultation/controllers/latestPrescriptionPrintController.js`), but there's no dispensing label or counseling record. |
| Supply part of a prescription | Unclear | Not found in Bahmni add-ons (searched "backorder", "partial", "balance") | Odoo core backorders may apply, but `bahmni_sale/models/sale_order.py` can auto-validate delivery on confirmation. Needs a running system. |
| Track stock and charges | Partial (Standard) | `bahmni-odoo-modules/bahmni_sale/models/stock_move.py` (batch-specific stock moves from sales); `bahmni_customer_return/` (returns and refunds); `bahmni_auto_payment_reconciliation/` | Close to complete in Standard. I didn't confirm a dedicated end-of-day dispensing reconciliation. |
| Link dispensing cabinets | No | Searched "cabinet", "ADC", "Omnicell", "Pyxis" | |
| Work offline | Unclear | `bahmni-odoo-modules/bahmni_sale/models/pos.py` (Odoo Point of Sale linked to shops) | Odoo core POS has an offline mode, but it isn't clear whether Bahmni pharmacies use POS for dispensing. |

### AS-PHA-02 Pharmacy stock

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Receive stock | Partial (Standard) | `bahmni-odoo-modules/bahmni_purchase/models/purchase_order_line.py` (receipts); `bahmni_purchase/models/price_markup_table.py` (sale price from cost) | Batch and expiry on receipt come from Odoo core lots. No short-expiry warning or cost-change approval found. |
| Track batches and expiry | Partial (Standard) | `bahmni-odoo-modules/bahmni_stock/models/stock_production_lot.py` (batch with expiry and quantity in pickers); `bahmni_reports/report/product_expiration_register.py`, `expired_product_list.py` | FEFO at sale (see Dispense safely). No cold-chain quarantine. |
| Hold stock by store | Partial (Standard) | `bahmni-odoo-modules/bahmni_reports/report/location_wise_drug_movement.py`; `bahmni_api_feed/models/order_picking_type_mapping.py` | Locations, transfers and par-level replenishment come from Odoo core. Ward stores and night cupboards need configuration. |
| Keep program stock apart | No | Searched "donat", "program", "free" in bahmni-odoo-modules | Could possibly be done with Odoo owners or locations, but there's no Bahmni support. |
| Count stock | Partial (Standard) | `bahmni-odoo-modules/bahmni_reports/report/stock_report.py` (valued stock statement that includes inventory adjustments) | Stocktakes are Odoo core inventory adjustments. No blind cycle counts or variance reasons. |
| Manage reorder levels | Partial (Standard) | `bahmni-odoo-modules/bahmni_reports/report/product_reorder_list.py` (reads Odoo reorder rules: "Order To Be Placed") | No unmet-demand count. |
| Value stock and losses | Partial (Standard) | `bahmni-odoo-modules/bahmni_reports/report/stock_report.py` (values at batch cost price) | Losses as scrap or adjustment come from Odoo core. No stock-out-days report. |

### AS-PHA-03 Formulary

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Maintain the formulary | Partial | `bahmni-odoo-modules/bahmni_api_feed/models/drug_data_service.py` (OpenMRS drugs synced to Odoo products and prices) | The drug list is OpenMRS core. No committee decisions with effective dates, and no high-risk or do-not-crush lists. |
| Manage order sentences | Partial | `default-config/openmrs/ordertemplates/templates.json` (regimen templates); `openmrs-module-bahmniapps/ui/app/admin/controllers/orderSetController.js` | CDSS dose checks exist, but templates aren't checked against limits and there's no approver record. |
| Prescribe from the formulary | Partial | `openmrs-module-bahmniapps/ui/app/clinical/consultation/controllers/addTreatmentController.js` (coded drug search with a non-coded fallback) | No out-of-stock display or alternatives (searched "stock" in the treatment UI). |

### AS-PHA-04 Controlled drugs register

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Keep controlled drug registers | No | Searched "narcotic", "controlled", "register", "schedule" in Odoo add-ons, bahmni-core, bahmniapps and IPD | |
| Issue controlled drugs to wards | No | Same searches | |
| Record controlled-drug doses | Partial | `openmrs-module-ipd/.../web/controller/IPDMedicationAdministrationController.java` (each administration recorded); `openmrs-module-ipd-frontend/src/constants.js` (witness/verifier roles) | Covers administration on the drug chart, but not tied to any register. |
| Count and reconcile | No | Same searches | |
| Destroy controlled drugs | No | Searched "destroy", "destruction", "witness" in Odoo add-ons | |
| Work offline | No | No register exists | |

### AS-PHA-05 Antimicrobial stewardship

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Approve restricted antibiotics | No | Searched "restricted", "stewardship", "approv" in bahmniapps clinical and bahmni-core | |
| Report antibiotic use | No | Searched "antibiotic" in reports config and Odoo reports | Generic drug movement reports exist but aren't antibiotic- or ward-specific, and there's no resistance data to show beside them. |

## 3. Bahmni extras (not covered by any Elevate capability)

- **Bulk CSV upload of samples, patients and results** into OpenELIS: `OpenElis/openelis/src/us/mn/state/health/lims/upload/` (UploadAction, CSV persisters).
- **Result file attachments** (for example, scanned reports from referral labs) stored per result and shown in the chart: `BahmniConfig.xml` ("uploaded_file_name"); `investigationresults` display control.
- **Referral-out reasons and statuses**, such as "reagent expired" and "biologist rejection": `OpenElis/liquibase/Bahmni/Bahmni_Referral_Reasons.csv`, `BahmniConfig.xml`.
- **Lab feed interceptors** (Groovy hooks that change results before they reach the chart): `bahmni-core/openmrs-elis-atomfeed-client-omod/.../elisFeedInterceptor/`.
- **Lab trend charts and tabular history in the EMR**: `ui/app/clinical/displaycontrols/investigationresults/directives/investigationChart.js`.
- **PACS simulator** for testing without modalities: `bahmni-docker/bahmni-standard/docker-compose.yml` (`pacs-simulator`). FHIR ImagingStudy records are created in OpenMRS when studies finish (`pacs-integration/.../atomfeed/contract/fhir/FhirImagingStudy.java`).
- **Batch-specific sale prices, price markup tables, discount heads and vendor price comparison**: `bahmni_purchase/models/price_markup_table.py`, `bahmni_reports/report/vendor_price_comparison_list.py`, `bahmni_reports/report/sale_discount_head_statement.py`.
- **Purchase and purchase-return registers, inward lists, and a batch stock forecast**: `bahmni_reports/report/purchase_order_register.py`, `bahmni_stock/report/batch_stock_future_forecast.py`.
- **Pharmacy configuration switches** for auto-delivery, auto-invoice and auto-payment of dispensed orders, plus negative stock: `bahmni_sale/models/res_config_settings.py`.
- **Prescriber decision support** (drug-drug and drug-diagnosis contraindications, dose computation over FHIR CDS Hooks): `openmrs-module-cdss/`. It ships in both Lite and Standard as the `cdss` profile.
- **Inpatient drug chart (MAR)** with schedules and nursing tasks: `openmrs-module-ipd/`, `openmrs-module-ipd-frontend/`.
- **Treatment regimen templates** (for example, TB regimens): `default-config/openmrs/ordertemplates/templates.json`.

**Offline behavior:** Bahmni needs its local server; it doesn't need the internet. The browser UI only detects connection loss (`ui/app/common/util/offlineStatusService.js`). Integrations (EMR and OpenELIS, EMR and Odoo, EMR and PACS) use Atom feeds with failed-event retry jobs, so a component that was down catches up afterward. A `default-config/offline/` config set exists for registration and clinical only, from the older offline app. Nothing in lab, imaging or pharmacy works offline.

## 4. Check in a running Bahmni

- **OpenELIS (Standard):** whether sample rejection or non-conformity menus are enabled, and how a rejection reaches the clinician.
- **OpenELIS:** whether label printing prints a barcode with two identifiers, and whether receiving works with a single scan.
- **OpenELIS:** which roles can validate; whether corrected results keep the original visibly in the chart; how a result correction appears in OpenMRS.
- **OpenELIS:** whether any analyzer integration is actually configured in a Bahmni deployment, and the file-drop workflow.
- **Bahmni Lite "bahmni-lab" app** (source not examined): what lab workflow Lite offers (results entry, validation, upload-only).
- **Radiology:** whether the orders app filters "not yet reported" orders; whether dcm4chee serves a modality worklist out of the box; dcm4chee's own patient-merge and study-correction tools.
- **Odoo pharmacy:** partial delivery and backorder behavior with auto-delivery on and off; whether POS is used for dispensing, and its offline mode; whether expiry alert dates (Odoo `product_expiry`) warn at receipt or sale.
- **Odoo:** reorder rules and par-level replenishment per ward location; inventory adjustment workflow and variance reasons.
- **CDSS:** what alerts the reference CDS service actually returns (allergy? duplicate therapy?) and whether prescribers can override them with a reason.
- **IPD drug chart:** when the witness/verifier fields are required (emergency or stat doses only?).

## 5. Method and limits

**Method.** I extracted the 55 capabilities from `elevate-clin-c.md` and searched each repo with grep and find for the keywords in the brief (sample, specimen, accession, barcode, label, result, reference range, critical/panic, validation, verify, analyzer, ASTM, HL7, culture, organism, antibiotic, sensitivity, blood bank, crossmatch, transfusion, donor, pathology, histology, cytology, radiology, modality, DICOM, worklist, PACS, ECG, glucose, dispense, prescription, stock, batch, lot, expiry, FEFO, reorder, formulary, controlled/narcotic, stewardship, restricted, offline). I then read only the folder listings, class and field names, and config entries needed to confirm each finding. No code was built, installed or run, and no repository was modified.

**Repositories (last commit date in the shallow clone):**

| Repo | Last commit |
|---|---|
| OpenElis | 2026-10-07 |
| bahmni-core | 2026-12-04 |
| bahmni-docker | 2026-11-04 |
| bahmni-odoo-modules | 2026-10-07 |
| openerp-atomfeed-service | 2026-12-03 |
| openmrs-module-bahmniapps | 2026-11-29 |
| openmrs-module-cdss | 2026-09-09 |
| default-config | 2026-05-26 |
| pacs-integration | 2026-12-03 |
| openmrs-module-ipd | 2026-11-30 |
| openmrs-module-ipd-frontend | 2026-11-27 |
| openmrs-module-appointments | 2026-11-10 |
| crater (Lite billing) | 2026-07-28 (only checked that it exists) |
| odoo-modules (legacy Odoo 10) | 2023-03-29 (not used for ratings) |
| openmrs-module-operationtheater | 2024-05-15 (not examined) |

**Not examined:**
- OpenMRS core, the OpenMRS bacteriology module and Odoo 16 core (stock, POS, purchase, product_expiry). Where Bahmni relies on them, the tables say so.
- dcm4chee and the Oviyam/OHIF viewers.
- The Bahmni Lite "bahmni-lab" app (Docker image only; no source).
- The snomed-fhir-cds-service rule content.
- Crater's internals.
- OpenELIS Haiti/RetroCI-specific code, which is present but mostly not used by Bahmni.
- Seed data volumes in OpenELIS liquibase. I sampled it for lab sections and found Biochemistry, Hematology, Immunology and Serology, but no Microbiology or Blood Bank.

**Limits.** This is a code-presence assessment. A "Partial" or "Has" means the code exists, not that it is enabled or works well in a given deployment. Absence findings rest on keyword searches and may miss features named differently. Grep counts over OpenELIS included bundled JARs, so the rare single hits were checked by hand.
