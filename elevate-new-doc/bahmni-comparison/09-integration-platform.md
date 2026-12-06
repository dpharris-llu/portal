# Bahmni vs. Elevate foundation catalog: platform and integration coverage

Yardstick: `elevate-plt.md` (16 modules, 50 capabilities). Bahmni source: shallow clones under `scratchpad/bahmni-src/` (paths below are relative to that folder). Read-only review; nothing was built or run.

Ratings: **Has** = the capability is clearly present with evidence. **Partial** = some of the described behavior exists. **No** = searched and not found (keywords listed). **Unclear** = cannot be settled from the source we have. "(OpenMRS core, general knowledge)" marks behavior that comes from standard OpenMRS, which was not downloaded; the Bahmni path shows Bahmni relies on it.

## 1. Summary

### Counts

| | Has | Partial | No | Unclear | Total |
|---|---|---|---|---|---|
| **All modules** | **1** | **18** | **30** | **1** | **50** |
| DF-PLT-01 Sign-in, roles and permissions | 0 | 3 | 3 | 0 | 6 |
| DF-PLT-02 Person identity | 0 | 0 | 2 | 0 | 2 |
| DF-PLT-03 Audit trail | 0 | 3 | 0 | 0 | 3 |
| DF-PLT-09 Notifications | 0 | 1 | 2 | 0 | 3 |
| DF-PLT-11 Scheduling engine | 0 | 1 | 0 | 0 | 1 |
| DF-PLT-13 Mobile apps | 0 | 1 | 2 | 0 | 3 |
| DF-PLT-14 Consent and privacy controls | 0 | 1 | 2 | 0 | 3 |
| DF-INT-01 Interoperability | 0 | 1 | 2 | 0 | 3 |
| DF-INT-02 Offline sync | 0 | 1 | 5 | 0 | 6 |
| DF-INT-03 Medical device integration | 0 | 1 | 1 | 1 | 3 |
| DF-INT-04 Documents and media | 0 | 1 | 0 | 0 | 1 |
| DF-INT-05 Data governance and lifecycle | 0 | 1 | 3 | 0 | 4 |
| DF-DLE-01 Backup and monitoring | 1 | 3 | 1 | 0 | 5 |
| DF-AIS-01 Documentation assistance | 0 | 0 | 3 | 0 | 3 |
| DF-AIS-02 Search and summaries | 0 | 0 | 2 | 0 | 2 |
| DF-AIS-03 AI oversight | 0 | 0 | 2 | 0 | 2 |

### Key findings

1. **Bahmni is an online, server-in-the-hospital system.** It runs as a set of Docker containers on one local server and works without internet, but every workstation needs a live network link to that server. There is no offline client, outbox or sync. Bahmni Connect (the old offline app) is gone from the current code: only a "network is down" indicator and leftover `default-config/offline` settings remain. Elevate's DF-INT-02 is almost entirely new work.
2. **Integration is built on Atom feeds, not messaging.** OpenMRS, the lab (OpenELIS), ERP/billing (Odoo or Crater) and PACS each publish change events as Atom feeds and poll each other's feeds every few seconds, with a "failed events" table and a capped retry count. It is robust and simple but has no alerting when a link fails and is Bahmni-internal. FHIR R4 is available through the OpenMRS FHIR2 module and is growing (CDS, IPD, documents, bulk export). HL7 v2 is used only outbound to PACS. No government, insurer or registry adapters are in the code.
3. **Sign-in is better than expected; access control is coarse.** The login screen supports a one-time-password second factor, lockout after failed attempts, and single sign-on (OAuth2, typically Keycloak). Access is by OpenMRS roles and privileges per app; there is no ward-scoped access, time-limited roles, access review, or break-the-glass.
4. **The audit trail is real but not tamper-proof or complete.** Bahmni writes an `audit_log` table (logins, record views, edits, prints, report runs, bulk exports) with a viewer in the admin app. But the browser posts the events, an admin setting (`bahmni.enableAuditLog`) can switch it off, device is not recorded, and the table is ordinary database rows.
5. **Privacy and consent are a gap.** No consent model, sharing wishes or disclosure register were found anywhere ("consent" returns nothing in core, apps or configs). SMS templates include the patient's name, gender, age and the appointment service name, which can reveal the reason for a visit. Messages are not suppressed after a death.
6. **Operations are scripted, manual and local.** Backups are a shell script that dumps each database and copies document folders to a dated local folder. There is no schedule, encryption, off-site copy, failure alert or restore check. Monitoring is limited to optional log shipping to Grafana Loki, a scheduled-task status API, a few container health checks and an Atom-feed console. Upgrades mean pulling new image tags; database changes run automatically through Liquibase.
7. **Security defaults need hardening.** TLS ends at the Apache proxy (certificates must be mounted; the line is commented out by default); services talk to each other over plain HTTP inside Docker; secrets are plain text in `.env` with sample passwords; nothing shows encryption at rest for databases or documents. The SMS service README says the reference build has no authentication and must stay internal.
8. **No AI features.** Searches for LLM, OpenAI and related terms found nothing. Bahmni's decision support (`openmrs-module-cdss`) is rule-based drug checking over FHIR with a SNOMED terminology server. It is useful prior art, but it is not AI.

**For the product owner:** Bahmni gives a proven model for running everything on one hospital server with modular add-ons (lab, billing, PACS, analytics). It offers little for offline wards, mobile devices, consent, retention or AI, which are central to Elevate.
**For the technical lead:** Reuse ideas, not code paths: the Atom-feed "failed events + retry" pattern, Docker Compose profiles per deployment size, Liquibase-driven upgrades, FHIR2 as the external API, and OTP/SSO login. Plan new work for sync, tamper-evident server-side audit, secrets management, backup automation and monitoring.

## 2. Coverage by module

### DF-PLT-01 Sign-in, roles and permissions

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Sign in securely | Partial | `openmrs-module-bahmniapps/ui/app/common/auth/authentication.js` (password, OTP, resend OTP, HTTP 429 lockout, SSO logout); `bahmni-core/bahmnicore-omod/.../controller/GlobalPropertySearchController.java` (`passwordPolicyProperties`) | Second factor and OAuth2 SSO (`/openmrs/oauth2login`) are supported in the UI; the server-side OTP and SSO modules are not in the downloaded source. Password rules come from OpenMRS `security.password*` settings (OpenMRS core, general knowledge). Session timeout is the OpenMRS web session (OpenMRS core, general knowledge). No self-service password reset found. |
| Manage accounts | Partial | `bahmni-core/bahmnicore-omod/src/main/resources/liquibase.xml` (seeds roles such as `Bahmni-App-User-Login`, `Clinical-App`) | Users, roles and providers are managed in OpenMRS admin (OpenMRS core, general knowledge). No second-person approval, separation of duties or leaver handling found. |
| Limit access by role | Partial | `default-config/openmrs/apps/home/extension.json` (`requiredPrivilege: app:clinical`); `openmrs-module-bahmniapps/ui/app/common/config/directives/showIfPrivilege.js` | Privileges gate apps and buttons. Login location is chosen at sign-in but does not restrict data. Searched `locationbasedaccess`, `restrictByLocation`: none. No time-limited or auditor roles. |
| Review access | No | Searched "access review", "recertif", role report in core/apps | Not found. |
| Break the glass | No | Searched `breakTheGlass`, "break the glass", "emergency access" across all repos | Not found. |
| Allow remote support | No | Searched "remote support", "support session" | Not found; access is whatever SSH/host access the hospital gives. |

### DF-PLT-02 Person identity

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Link patient and staff identities | No | Searched core/apps for linking user/provider to patient | OpenMRS lets a user and a patient share one Person row (OpenMRS core, general knowledge), which is sharing, not linking; Bahmni adds nothing. |
| Protect staff who are patients | No | Same search | Not found. |

### DF-PLT-03 Audit trail

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Record who did what | Partial | `bahmni-core/bahmnicore-omod/src/main/resources/liquibase.xml` (`create-auditlogtable-201703211430`); `openmrs-module-bahmniapps/ui/app/admin/views/auditLog.html` | Every OpenMRS row also keeps creator/changed-by/voided-by (OpenMRS core, general knowledge). `bahmnicore` requires `org.openmrs.module.auditlog`. Not locked; shared accounts are not prevented (feeds run as `admin` by default in `.env`). OpenELIS has its own audit trail report. |
| Audit every view | Partial | `openmrs-module-bahmniapps/ui/app/common/logging/services/auditLogService.js`; `.../common/models/auditLogEventDetails.js` (`VIEWED_CLINICAL_DASHBOARD` etc.) | Views are logged by the browser, only when `bahmni.enableAuditLog` is on, and without device. Not "never turned off". |
| Correct entries | Partial | `auditLogEventDetails.js` (`EDIT_ENCOUNTER`, `EDIT_PATIENT_DETAILS`) | Edits void the old observation with a reason and keep it (OpenMRS core, general knowledge). No tool to move entries made on the wrong patient. |

### DF-PLT-09 Notifications

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Message staff | No | Searched "message", "inbox", "Communication" in core/apps/ipd | Notifications go to patients only (SMS, teleconsultation e-mail). No staff messaging. |
| Keep messages private | Partial | `bahmni-core/.../events/eventListener/PatientSmsEventListener.java`; `openmrs-module-appointments/.../service/impl/AppointmentArgumentsMapperImpl.java` | Message wording comes from templates in a "communication" module (not downloaded). Arguments include patient name, gender, age and service name, so the template can reveal the reason for a visit. Provider: D7 Networks by default, replaceable (`sms-service/README.md`). |
| Suppress messages after a death | No | Searched `dead`, `isDead` in appointment reminder and SMS listener code | Reminders (`ReminderForAppointment.java`) do not check death. |

### DF-PLT-11 Scheduling engine

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Block resources | Partial | `openmrs-module-appointments/api/.../model/AppointmentUnavailability.java` (location, service, provider, start/end); `.../conflicts/impl/AppointmentServiceUnavailabilityConflict.java` | A location, service or provider can be blocked for a period, and new bookings get a conflict warning. No list of existing bookings affected was found. The OT module has separate surgical blocks; there are no staff rosters. |

### DF-PLT-13 Mobile apps

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Enroll and secure devices | No | Searched "device", "enroll", "MDM" | No device registry. |
| Handle lost devices | No | Same | Not found. |
| Run on any device | Partial | `openmrs-module-bahmniapps/ui/app/clinical/index.html` (responsive viewport meta) | Browser-based on desktops and tablets; phone layouts are limited. Bahmni Connect (offline Android app) code is not present. |

### DF-PLT-14 Consent and privacy controls

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Record consent to treatment | No | Searched "consent" in `bahmni-core`, `openmrs-module-bahmniapps/ui/app`, `default-config`, `standard-config`: zero hits | Could be built as an observation form, but there is no consent model. |
| Record sharing wishes | No | Same search | Not found. |
| Record disclosures | Partial | `openmrs-module-bahmniapps/ui/app/admin/services/fhirExportService.js` (`PATIENT_DATA_BULK_EXPORT` audit) | Bulk exports and prints (`VIEWED_SUMMARY_PRINT`, `PRINT_PATIENT_STICKER`) are audited; no recipient, legal basis or patient-facing review. |

### DF-INT-01 Interoperability

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Exchange messages | Partial | `pacs-integration/pacs-integration-webapp/src/main/resources/atomfeed.properties` (`feed.failedEventMaxRetry=10`); `openmrs-module-cdss/omod/src/main/resources/config.xml` (requires `org.openmrs.module.fhir2`) | Atom feeds with failed-event retry between internal systems; HL7 v2 orders to PACS; FHIR R4 via FHIR2 + Bahmni `fhir2Extension`. No alerting on failing links; partner credentials are plain text in `bahmni-docker/bahmni-standard/.env`. |
| Connect to government systems | No | Searched `dhis`, `abdm`, `ndhm`, "birth registration", "civil registration" | Not in the downloaded repos. |
| Send reports to partners | No | Searched "insurance", `openimis`, "claim", `sftp`, "encrypt" | Reports are run and downloaded (`bahmni-reports`, Metabase); no encrypted sending. |

### DF-INT-02 Offline sync

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Work offline | No | Searched "offline", "sync", "IndexedDB", "service worker" in `openmrs-module-bahmniapps/ui/app` | Only leftover settings in `default-config/offline/`; Bahmni Connect is not in this code. |
| Sync records | No | Same | Not found. |
| Show sync status | Partial | `openmrs-module-bahmniapps/ui/app/common/util/offlineStatusService.js` | Shows a "connection lost" banner by polling the server. No sync time or queue. |
| Watch devices | No | Same | Not found. |
| Check device clocks | No | Same | Not found. |
| Recover device records | No | Same | Not found. |

### DF-INT-03 Medical device integration

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Capture device readings | Partial | `OpenElis/openelis/src/us/mn/state/health/lims/analyzerimport/analyzerreaders/` (Sysmex, Cobas, FACSCanto readers); `.../analyzerimport/action/AnalyzerImportServlet.java` | Lab analyzer result files are uploaded and staged for review with the analyzer ID. It is file import, not live ASTM/HL7. Bahmni Lite uses a different lab app (`bahmni/bahmni-lab` image, not downloaded). |
| Import monitor and pump data | No | Searched "device", "monitor", "infusion pump", "vitals import" in `openmrs-module-ipd`, `bahmni-core` | Not found. |
| Trace faulty devices | Unclear | `OpenElis/.../analyzerresults/valueholder/AnalyzerResults.java` (`analyzerId`) | The staged results carry the analyzer ID; it is unclear whether that link survives after results are accepted. |

### DF-INT-04 Documents and media

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Store documents and images | Partial | `bahmni-core/bahmnicore-api/.../service/impl/PatientDocumentServiceImpl.java`; `bahmni-docker/bahmni-standard/docker-compose.yml` (`patient-documents` service, `bahmni-document-images` volume) | Upload via the document-upload app to a file volume served by nginx; moving to FHIR DocumentReference tables (`bahmni-scripts/scripts/migrations/documents/data_migration.md`). Online only; no offline capture. |

### DF-INT-05 Data governance and lifecycle

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Check data quality | Partial | `openmrs-module-bahmniapps/ui/app/registration/views/dob.html` (birth date max today); `.../views/age.html` (age bounds) | Basic date checks; estimated birth date is flagged. No missing-field reports by clerk. |
| Retain and dispose of records | No | Searched "retention", "purge", "archive" | Only `bahmni-scripts/deletePatientData/` (wipes all patient data, old CLI) and `bahmni-scripts/anonymiseScripts/` (de-identifies a copy). No retention rules. |
| Protect published figures | No | Searched "small cell", "suppress", "k-anonym" | Not found. |
| Record device disposal | No | Searched "device" | Not found. |

### DF-DLE-01 Backup and monitoring

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Back up hospital data | Partial | `bahmni-docker/bahmni-standard/backup_bahmni_standard.sh`; `bahmni-docker/backup_restore/backup_utils.sh` (`mysqldump`, `pg_dump`) | Dumps all databases plus document, image and form folders into a dated local folder. Manual run, no schedule, encryption, off-site copy or failure alert. |
| Prove restores | Partial | `bahmni-docker/bahmni-standard/restore_bahmni_standard.sh`; `bahmni-docker/backup_restore/restore_docker_volumes.sh` | Restore scripts exist; no checks against live data, no "proven" status or drill reminders. |
| Monitor system health | Partial | `bahmni-docker/bahmni-standard/docker-compose.yml` (`x-loki-logging`, 5 health checks, `atomfeed-console`); `bahmni-core/bahmnicore-omod/.../controller/TasksMonitoringController.java` | Optional log shipping to Grafana Loki; a scheduled-task status API; feed console. No dashboard of backups, disk or availability, and no alerts in the code. |
| Run the server | Has | `bahmni-docker/run-bahmni.sh` (start/stop/logs/status/restart menu); `bahmni-docker/bahmni-standard/.env` (`COMPOSE_PROFILES`, `RESTART_POLICY=unless-stopped`) | Fully local; works with internet down. OpenMRS scheduled jobs are managed in its admin UI (OpenMRS core, general knowledge). Standard is heavy (OpenMRS, Odoo, OpenELIS, PACS); Lite is the smaller footprint. |
| Support the hospitals | No | Searched "telemetry", "ticket", "fleet", "heartbeat" | Not found. |

### DF-AIS-01 Documentation assistance

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Draft clinical notes | No | Searched `openai`, `llm`, `gpt-`, `langchain`, `ollama`, `huggingface`, "speech to text" in all repos | Not found. |
| Draft letters and summaries | No | Same | `bahmni-template-service` renders discharge summaries from templates; this is not AI drafting. |
| Require clinician sign-off | No | Same | Not applicable without AI. |

### DF-AIS-02 Search and summaries

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Search the patient record | No | Same search | Patient search is by name or ID; configurable SQL searches (`SqlSearchServiceImpl.java`). |
| Summarize a patient's history | No | Same search | Dashboards show configured display controls, not summaries. |

### DF-AIS-03 AI oversight

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Approve AI models | No | Same search | Not found. |
| Log AI use | No | Same search | Not found. |

## 3. Bahmni extras

### 3.1 Platform and integration items not in Elevate's capabilities

- **Atom-feed event backbone** with per-feed "failed events" tables, retry caps and a monitoring console (`openerp-atomfeed-service`, `pacs-integration/.../atomfeed/jobs/EncounterFailedFeedJob.java`, `atomfeed-console` service).
- **Spring event hooks** on patient and encounter saves (`bahmni-core/bahmnicore-api/.../events/advice/`), used to trigger SMS.
- **FHIR bulk export with an "anonymize" option**, audited (`openmrs-module-bahmniapps/ui/app/admin/views/fhirExport.html`).
- **Rule-based clinical decision support over FHIR** (drug-diagnosis, drug-drug, dose checks) with a SNOMED Snowstorm Lite terminology server (`openmrs-module-cdss`, `snowstorm-lite` service).
- **PACS/DICOM** through dcm4chee, with HL7 orders created from feed events (`pacs-integration`).
- **ERP and billing integration**: Odoo (Standard) or Crater invoicing (Lite) fed by Atom feeds (`bahmni-docker/bahmni-lite/docker-compose.yml`, `crater-atomfeed`).
- **Analytics stack**: bahmni-mart (flattened reporting DB) plus Metabase.
- **Print template service** for prescriptions, cards and discharge summaries, editable without restart (`bahmni-template-service`).
- **Deployment profiles** (`emr`, `openelis`, `odoo`, `pacs`, `sms`, `cdss`, `bahmni-mart`) to scale a site up or down.
- **Data migration scripts with backup, audit and rollback steps** (`bahmni-scripts/scripts/migrations/`).
- **De-identification scripts** for training and test copies (`bahmni-scripts/anonymiseScripts/`).
- **Teleconsultation appointment e-mails** (`openmrs-module-appointments/.../notification/impl/DefaultTCAppointmentPatientEmailNotifier.java`).
- **Operating theater scheduling** with surgical blocks (`openmrs-module-operationtheater`), bed management, and implementer form builder (`implementer-interface`).

### 3.2 Integration architecture and operations in plain language

**How the parts talk.** Bahmni is several separate products (OpenMRS for the record, OpenELIS for the lab, Odoo or Crater for billing and stock, dcm4chee for imaging) stitched together. Each product writes an "event record" whenever something changes (new patient, new order, new result) and publishes those events as an Atom feed, which is a web page listing recent changes. Each other product runs a job every few seconds that reads the feed, fetches the changed item and saves its own copy. If an item fails, it goes into a "failed events" list and is retried a limited number of times (for example 10 for PACS). Outside systems use the OpenMRS REST API or the FHIR R4 API (OpenMRS FHIR2 module plus Bahmni's extension). Imaging orders are turned into HL7 v2 messages for the PACS. SMS goes from OpenMRS to a small SMS service that calls a provider's web API.

**How it is run.** A hospital runs everything on one local server with Docker Compose. A `.env` file chooses the image versions, the services to start (profiles), passwords and ports. `run-bahmni.sh` gives a menu to start, stop, view logs, open a shell, pull new images, restart a service or reset everything. An Apache proxy container handles HTTPS on ports 80 and 443; certificates are mounted by the site. Containers restart on their own unless stopped. Upgrades mean changing image tags and pulling. Each module's Liquibase scripts update the database on start, and larger data changes come as scripts with backup and rollback steps. Backups are a script someone runs (or schedules with cron themselves) that dumps each database and copies document folders into a dated local folder. Restore is a matching script. Logs can optionally be sent to Grafana Loki. Bahmni's wiki covers the rest of the process.

## 4. Check in a running Bahmni

- Log in with OTP and SSO enabled: which server module provides OTP, how it is delivered (SMS or e-mail), lockout thresholds, and whether SSO is Keycloak.
- OpenMRS global properties: `security.passwordMinimumLength` and related settings, session timeout, `bahmni.enableAuditLog` default, and who can change it.
- Run a patient view and an edit, then read `audit_log` and confirm which events land and whether any are server-side.
- Confirm the FHIR2 module version and which resources are exposed at `/openmrs/ws/fhir2/R4/metadata`.
- Proxy image: TLS versions, default certificate, any basic-auth or IP limits on admin paths.
- Whether database volumes or document folders are encrypted on the host (disk or volume level).
- Send a test SMS: actual template wording per language, and whether a dead patient still gets reminders.
- Stop OpenELIS for an hour, then check failed-event tables and the atomfeed console; confirm there is no alert.
- Lab analyzer import in practice: file formats used, and whether accepted results keep the analyzer ID.
- Run the backup script, time it, check the output size, and do a test restore on a second machine.
- Check whether Bahmni Connect or any offline mode is offered in current releases (outside these repos).
- Server sizing used for Lite and Standard at a real site.

## 5. Method and limits

**Method.** Read the yardstick, then searched each repo with `find` and `grep` for the capability keywords named in the tables (for example: consent, offline, sync, break the glass, password, OTP, SSO, audit, retention, purge, encrypt, HL7, ASTM, analyzer, DICOM, FHIR, `fhir2`, dhis, insurance, SMS, dead, device, monitor, Prometheus, Grafana, Loki, Ansible, and AI terms such as openai, llm, gpt). Then opened the files that matched. Ratings are based on the code; "(OpenMRS core, general knowledge)" items were not verified in source. No code was built or run.

**Limits.** All clones are shallow (one commit), so history could not be checked; Bahmni Connect's removal date is unknown. Several components used by Bahmni are Docker images whose source was not downloaded: `bahmni/proxy`, `bahmni/openmrs` (core plus FHIR2, auditlog, communication and OTP/SSO modules), `bahmni-apps-frontend` (the new React UI), `bahmni-lab`, `crater-atomfeed`, `atomfeed-console`, `patient-documents`. Gaps in those could change a few "Partial" ratings. `bahmni-scripts` contains no Ansible or monitoring code; its 234 MB is mostly demo database dumps. Bahmni's wiki was not consulted.

| Repo | Last commit |
|---|---|
| bahmni-core | 2026-12-04 |
| openerp-atomfeed-service | 2026-12-03 |
| pacs-integration | 2026-12-03 |
| openmrs-module-ipd | 2026-11-30 |
| openmrs-module-bahmniapps | 2026-11-29 |
| openmrs-module-appointments | 2026-11-10 |
| bahmni-docker | 2026-11-04 |
| bahmni-template-service | 2026-10-23 |
| OpenElis | 2026-10-07 |
| bahmni-scripts | 2026-10-01 |
| openmrs-module-cdss | 2026-09-09 |
| crater | 2026-07-28 |
| default-config | 2026-05-26 |
| sms-service | 2026-05-20 |
| openmrs-module-operationtheater | 2024-05-15 |
