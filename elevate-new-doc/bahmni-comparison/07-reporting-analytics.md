# Bahmni coverage of Elevate analytics (IG-ANL-01 to IG-ANL-09)

Read-only review of Bahmni source code against Elevate's analytics catalog (9 modules, 23 capabilities). Every rating comes from files in the Bahmni repositories. Nothing was built or run. All paths are relative to `bahmni-src/`.

## 1. Summary

### Counts

| Module | Capabilities | Has | Partial | No | Unclear |
|---|---|---|---|---|---|
| IG-ANL-01 KPI dashboards | 4 | 0 | 1 | 3 | 0 |
| IG-ANL-02 Bed capacity dashboard | 3 | 0 | 2 | 1 | 0 |
| IG-ANL-03 Government reports | 4 | 0 | 2 | 2 | 0 |
| IG-ANL-04 Disease surveillance | 3 | 0 | 2 | 1 | 0 |
| IG-ANL-05 Report builder and data warehouse | 2 | 0 | 2 | 0 | 0 |
| IG-ANL-06 Board reporting | 1 | 0 | 0 | 1 | 0 |
| IG-ANL-07 Mission intelligence | 2 | 0 | 1 | 1 | 0 |
| IG-ANL-08 Network comparisons | 2 | 0 | 0 | 2 | 0 |
| IG-ANL-09 Predictive analytics | 2 | 0 | 0 | 2 | 0 |
| **Total** | **23** | **0** | **10** | **13** | **0** |

### Key findings for a hospital product owner

1. **Bahmni has strong building blocks for reports but few finished reports.** The reports service supports about 35 report types: counts, line lists, pivot tables, combined workbooks, and raw SQL against the clinical, lab, billing and warehouse databases. It exports to CSV, HTML, Excel, PDF and ODS. Almost every useful report still has to be written by an implementer in a JSON file and often in SQL. None of the 23 Elevate capabilities is fully met out of the box.
2. **Analytics is optional and off by default.** In `bahmni-docker`, both Lite and Standard start only the `emr` profile. The reports service needs the `reports` profile (or `bahmni-lite`/`bahmni-standard`). The data warehouse (Mart) and Metabase dashboards need the `bahmni-mart` and `metabase` profiles. A default install has no reporting at all.
3. **Bed views are live but limited to one ward at a time.** The bed-management and ADT screens show total, available and occupied beds for each ward and room, plus colored bed tags. They do not show boarders, waiting-for-bed patients or staffing. There is no hospital-wide occupancy figure, flow report or night report; the Mart holds bed history, so these would need custom SQL or Metabase.
4. **There is no government return or DHIS2 pipeline.** The only DHIS2 code is a monthly stock export wizard in the older `odoo-modules` repo (last commit 2023). The current Odoo modules keep only "DHIS2 code" fields. OpenELIS has inherited code for sending aggregate indicators and malaria surveillance, but Bahmni's database setup turns both jobs off. There is nothing for submission tracking, corrections or civil registration.
5. **Disease surveillance is limited to one sample report.** `clinic-config` includes a "Notifiable Diseases" line-list report built from a "Notifiable Disease" concept set. There is no clinician prompt, no notification to an authority, no outbreak threshold and no SMS alert.
6. **Privacy controls are coarse.** Running reports needs the `app:reports` privilege, and each report can require one more privilege. Queries still run under a shared database account, with no row-level limits and no small-count suppression. The Mart drops patient names in its default config but keeps identifiers, birthdate, address (including latitude and longitude) and cause of death. Metabase is also connected straight to the live OpenMRS database.
7. **There is nothing for board packs, mission metrics, network comparisons or prediction.** Each Bahmni install stands alone. The only finance-side item that touches mission reporting is the Odoo discount-head statement. The CDSS module checks drug rules, not risk, and there is no forecasting model.

## 2. Capability tables

### IG-ANL-01 KPI dashboards

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Show the indicator dashboard | Partial | `bahmni-metabase/package/docker/scripts/reports/request/report_inputs.json` (3 sample questions); `bahmni-docker/bahmni-standard/docker-compose.yml` (`metabase` profile) | Metabase can build dashboards with drill-through on the Mart or OpenMRS database. It ships only sample questions (registered patients, clinic visits, number of diagnoses) and is an optional profile. Nothing defines a hospital indicator set or targets. |
| Summarize the night | No | — | Searched: night, overnight, shift summary, handover, superintendent in bahmniapps, ipd, ipd-frontend, reports. The IPD care view groups nursing tasks by shift but gives no overnight summary. |
| Show the administrator's worklist | No | — | Searched: worklist, approval, complaint, pending review in bahmniapps and config. |
| Track project benefits | No | — | Searched: baseline, benefit, target, savings across reports, mart and config. |

### IG-ANL-02 Bed capacity dashboard

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Show the hospital-wide bed state | Partial | `openmrs-module-bahmniapps/ui/app/bedmanagement/views/ward.html` (total, available and occupied per ward and room); `.../bedmanagement/views/roomGrid.html` (bed status and tag colors) | The screens are live, ward by ward. Bed tags (for example isolation) are configurable. There is no hospital-wide total, no boarder concept and no staffing-against-patients view. The IPD ward summary (`openmrs-module-ipd/.../WardPatientsSummary.java`) counts only total patients and "my patients"; its "to be discharged" field is commented out. |
| Report patient flow | Partial | `bahmni-mart/conf/bahmni-mart.json` (Bed Management job; `bed_management_view`, `patient_bed_view`, `patient_bed_tags_history_view`); `bahmni-reports/src/main/resources/sql/ipdPatients.sql` | Bed assignment history and location-wise discharge (`bahmni-mart/src/main/resources/viewSql/locationWiseDischarge.sql`) reach the Mart, and the IPD Patients report lists admissions and discharges. Occupancy rates and waiting-for-bed figures still need custom SQL or Metabase. The Mart is optional. |
| Build the night report | No | — | Searched: night report, morning report, census, midnight in reports, mart, ipd and config. |

### IG-ANL-03 Government reports

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Produce service returns | Partial | `bahmni-reports/src/main/resources/sql/diagnosisCountByAgeGroup.sql` (ICD-10 reference terms, age groups); `default-config/openmrs/apps/reports/reports.json` (Inpatient and Outpatient Morbidity, OPD/IPD Visit Count) | Generic morbidity and visit counts by age, sex and ICD-10 can be built. There is no country-pack format, no DOH, PIDSR or DHIS2 dataset layout, and no explicit logic for counting each case once. |
| Produce program returns | Partial | `bahmni-reports/.../model/Report.java` (programStateCount, ProgramEnrollmentReport, ProgramDrugOrder types); `odoo-modules/bahmni_atom_feed/wizard/stock_location_product_dhis2.py` (old DHIS2 stock export) | Program patient counts and drug orders are available as report types. Stock comes from Odoo reports (covered elsewhere). The DHIS2 monthly stock export exists only in the legacy `odoo-modules` repo. `bahmni-odoo-modules` keeps only the `dhis2_code` fields (`bahmni_product/models/product.py`, `bahmni_api_feed/models/res_company.py`). |
| Prepare and send returns | No | `OpenElis/liquibase/Bahmni/BahmniConfig.xml` (sets `sendSiteIndicators` job to "never") | Searched: dhis, submit, submission, MeasureReport, aggregate, return, correction. Nothing validates, sends, archives or corrects returns. |
| Notify civil registration | No | — | Searched: civil registration, birth notification, death notification, stillbirth, CRVS. The Mart person table holds death date and cause of death (`bahmni-mart/src/main/resources/groupedJobs/person.json`), but nothing produces notifications. |

### IG-ANL-04 Disease surveillance

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Notify a disease | Partial | `standard-config/masterdata/configuration/concepts/notifiableDisease.csv` (Notifiable Disease concept set); `clinic-config/openmrs/apps/reports/sql/notifiableDiseases.sql` | Notifiable diagnoses can be listed after the fact. Clinicians get no prompt, nothing is sent to an authority, and lab confirmation is not linked to the case. The report ships only in `clinic-config`, not in `standard-config`. |
| Track cases | Partial | `clinic-config/openmrs/apps/reports/reports.json` (Notifiable Diseases, MRSGeneric SQL); `bahmni-reports/src/main/resources/sql/diagnosisCountByAgeGroup.sql` | A line list and age and sex counts are possible. Weekly counts by village, and combining the hospital with its dispensaries, would need custom SQL. |
| Watch for outbreaks | No | `OpenElis/liquibase/Bahmni/BahmniConfig.xml` (sets `sendMalariaSurviellanceReport` job to "never") | Searched: outbreak, alert, threshold, cluster, surveillance, SMS, IDSR. Inherited OpenELIS malaria surveillance code (`OpenElis/openelis/src/us/mn/state/health/lims/dataexchange/MalariaSurveilance/`) is turned off in Bahmni. |

### IG-ANL-05 Report builder and data warehouse

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Build reports | Partial | `bahmni-reports/src/main/java/org/bahmni/reports/model/Report.java` (about 35 configurable report types, including aggregation/pivot and SQL); `bahmni-metabase/README.md` (Metabase question builder) | Implementers define reports in `reports.json` and SQL, so staff without technical skills cannot. Metabase offers a point-and-click question builder on the Mart, but only in the optional `metabase` profile. The Mart flattens OpenMRS data into analytics tables, updates them every 15 minutes (`MART_CRON_TIME` in `bahmni-docker/bahmni-standard/.env`), and is optional. |
| Protect report data | Partial | `bahmni-reports/src/main/java/org/bahmni/reports/web/security/ReportAuthorization.java` (per-report `requiredPrivilege`); `.../security/Privilege.java` (`app:reports`) | Access to reports is limited by privilege. Queries run under a shared database account (`openmrs-user`), not the runner's own access. There is no small-count suppression. Metabase uses its own accounts and is wired to the live OpenMRS database (`bahmni-metabase/package/docker/scripts/database/add_databases.sh`). |

### IG-ANL-06 Board reporting

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Produce the board pack | No | — | Searched: board, monthly pack, closed month, gift, campaign, donation. The "concatenated" report type, which combines several reports into one workbook (`bahmni-reports/.../ConcatenatedReportTemplate.java`), could be a building block. Bahmni has no fundraising data. |

### IG-ANL-07 Mission intelligence

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Report mission indicators | Partial | `bahmni-odoo-modules/bahmni_reports/report/sale_discount_head_statement.py` (discounts by account head) | Only discounts are reportable, on the Odoo finance side (covered elsewhere). Searched: charity, mission, waiver, spiritual, chaplain. Charity care and spiritual care are not modeled. |
| Protect religious belief | No | `default-config/openmrs/apps/reports/reports.json` and `default-config/openmrs/apps/adt/app.json` (sample configs use a "caste" patient attribute) | No religion field ships, but nothing prevents adding one as a person attribute and reporting on it. There is no built-in safeguard. |

### IG-ANL-08 Network comparisons

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Share indicators | No | `OpenElis/liquibase/Bahmni/BahmniConfig.xml` (inherited `sendSiteIndicators` turned off) | Searched: network, multi-site, cross-site, benchmark, share indicators. Each install, and the Mart (one source database in `bahmni-mart/src/main/resources/application.properties`), is single-site. |
| Compare with other hospitals | No | — | Same search. There is no comparison view and no indicator definitions catalog. |

### IG-ANL-09 Predictive analytics

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Forecast bed demand | No | — | Searched: predict, forecast, model, demand. The only "forecast" hit is a legacy Odoo stock report (`odoo-modules/bahmni_stock/report/batch_stock_future_forecast.py`), which shows stock availability, not bed demand. |
| Predict readmission risk | No | `openmrs-module-cdss/README.md` (drug-rule checks only) | Searched: risk, score, readmission. The CDSS integration checks drug-diagnosis and drug-drug contraindications and dosing, not patient risk. |

## 3. Bahmni extras not covered by Elevate's capabilities

- **Many configurable report types:** observation, form, lab-order, program, visit and drug-order line lists; obs counts and value-range counts; coded-by-coded crosstabs; and the pivot type `aggregation` (`bahmni-reports/.../model/Report.java`).
- **SQL reports on four databases:** OpenMRS (`MRSGeneric`), OpenELIS (`ElisGeneric`), Odoo (`ERPGeneric`) and the Mart (`MartGeneric`). This lets one reports menu cover clinical, lab and billing data.
- **Combined workbooks:** `concatenated` and `MartConcatenated` put several reports into one file.
- **Queued reports:** with `enableReportQueue`, reports run in the background, appear under "My Reports", and are deleted after 60 days by default (`bahmni-reports/.../scheduler/CleanReportsJob.java`). Each run starts immediately; there are no recurring schedules or email delivery.
- **Output formats:** CSV, HTML, Excel, PDF, ODS, and Excel built on a custom template (`openmrs-module-bahmniapps/ui/app/reports/services/reportService.js`).
- **Diagnosis counts through a terminology server:** these count by SNOMED hierarchy (`tsIntegrationDiagnosisCount.sql`, `terminology-service-config.properties`).
- **Mart tables beyond clinical data:** appointments, operation theater, bacteriology, metadata dictionary, and age-group and discharge-date procedures (`bahmni-mart/conf/bahmni-mart.json`).
- **OpenELIS lab reports:** CSV export plus inherited indicator, non-conformity and HIV reports (`OpenElis/openelis/src/us/mn/state/health/lims/reports/action/implementation/`). Many are Haiti or Côte d'Ivoire specific, and whether they appear in the Bahmni menu is unclear.
- **Odoo stock and purchase reports (covered elsewhere):** expiry, reorder, drug movement by location, and vendor price comparison (`bahmni-odoo-modules/bahmni_reports/report/`).
- **Printable ward list:** `openmrs-module-bahmniapps/ui/app/bedmanagement/views/wardListPrint.html`.

## 4. Offline behavior and data privacy

- **Offline:** reports, Mart and Metabase run on the server. The browser apps only show a connectivity status (`ui/app/common/util/offlineStatusService.js`) and have no offline reporting. Reports work while the hospital's local network is up, even without internet.
- **Who can run reports:** users need the `app:reports` privilege. Each report can require one more privilege (`requiredPrivilege` in `reports.json`). Metabase has its own user accounts, set up with a preconfigured admin.
- **Patient-level data:** most report types are line lists with patient identifiers and names. The Mart's default config leaves out names and contact attributes (`columnsToIgnore` in `bahmni-mart/conf/bahmni-mart.json`). It keeps identifiers, birthdate, address (including latitude and longitude), death date and cause of death, and diagnoses. Metabase can also query the live OpenMRS database directly.
- **Sensitive attributes:** sample configs include "caste" among the attributes shown in reports.

## 5. Check in a running Bahmni

1. Which `COMPOSE_PROFILES` are enabled? Are `reports`, `bahmni-mart` and `metabase` running?
2. Open the Reports app. Which `reports.json` is deployed (default, standard, clinic or custom)? Does it include morbidity, notifiable-disease or any government return?
3. Run a report as a user without `app:reports`, and as a user without a report's `requiredPrivilege`. Confirm both are refused.
4. In the bed-management screen, check whether any view shows hospital-wide occupancy, and how isolation tags appear.
5. In Metabase, check the "Bahmni Analytics" collection. Which databases are connected (Mart only, or OpenMRS too), and who has accounts?
6. In the Mart database, check which identifying columns exist in the person, patient and address tables.
7. In OpenELIS, confirm that the `sendSiteIndicators` and `sendMalariaSurviellanceReport` schedules are "never", and which reports the menu shows.
8. In Odoo, check whether any DHIS2 export wizard exists. Only `dhis2_code` fields are expected.
9. Check whether the deployment adds a DHIS2 connector or other national-reporting tooling outside these repositories.

## 6. Method and limits

- **Method:** searched the files with grep and find, and read JSON configs with a small, isolated Python parser. I did not build, install or run any Bahmni code. Keywords: report, dashboard, KPI, indicator, occupancy, census, bed, DHIS2, aggregate, monthly, government, notifiable, surveillance, outbreak, alert, threshold, pivot, SQL, export, CSV, Excel, schedule, queue, mart, metabase, board, mission, charity, network, multi-site, benchmark, predict, risk, forecast, readmission, religion and caste.
- **Ratings:** "Partial" covers features that exist only in part, only through configuration or custom SQL, or only in an optional profile. "Has" required clear evidence, and no capability met that bar.
- **Limits:** this is code and config only. Deployed configs, documentation wiki pages and Metabase content built inside a running site could change the ratings. The OpenELIS inherited reports were not traced to the Bahmni menu.

**Repositories and last commit dates:**

| Repository | Last commit |
|---|---|
| bahmni-reports | 2026-12-02 |
| bahmni-mart | 2026-10-07 |
| bahmni-metabase | 2026-09-16 |
| bahmni-docker | 2026-11-04 |
| default-config | 2026-05-26 |
| standard-config | 2026-11-27 |
| clinic-config | 2026-11-27 |
| openmrs-module-bahmniapps | 2026-11-29 |
| openmrs-module-ipd | 2026-11-30 |
| openmrs-module-ipd-frontend | 2026-11-27 |
| bahmni-core | 2026-12-04 |
| OpenElis | 2026-10-07 |
| bahmni-odoo-modules | 2026-10-07 |
| odoo-modules (legacy) | 2023-03-29 |
| openmrs-module-cdss | 2026-09-09 |
