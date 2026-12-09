# Bahmni coverage of Elevate's configuration and terminology modules

Yardstick: Elevate foundation catalog, 10 modules and 27 capabilities (DF-PLT-04, -05, -06, -07, -08, -10, -12; DF-DLE-02, -03, -04).
Subject: Bahmni source as cloned on 2026-12-06 (read only; nothing was built or run).
All paths below are relative to `bahmni-src/`.

## 1. Summary

### Counts

| Module | Capabilities | Has | Partial | No | Unclear |
|---|---|---|---|---|---|
| DF-PLT-04 Configuration | 5 | 0 | 2 | 3 | 0 |
| DF-PLT-05 Master data | 1 | 1 | 0 | 0 | 0 |
| DF-PLT-06 Terminology | 2 | 0 | 2 | 0 | 0 |
| DF-PLT-07 Languages and translation | 1 | 0 | 1 | 0 | 0 |
| DF-PLT-08 Themes and accessibility | 2 | 0 | 1 | 1 | 0 |
| DF-PLT-10 Printing, labels and barcodes | 4 | 0 | 2 | 2 | 0 |
| DF-PLT-12 Form and workflow designer | 1 | 1 | 0 | 0 | 0 |
| DF-DLE-02 Upgrades and configuration migration | 6 | 0 | 1 | 5 | 0 |
| DF-DLE-03 Extensions and developer kit | 3 | 1 | 2 | 0 | 0 |
| DF-DLE-04 Implementation tools | 2 | 0 | 2 | 0 | 0 |
| **Total** | **27** | **3** | **13** | **11** | **0** |

### Key findings

1. **Bahmni already ships CIEL from Open Concept Lab as its default dictionary.** Both current distributions (Bahmni Lite `clinic-config` and Bahmni Standard `standard-config`) carry a CIEL export zip from OCL (`masterdata/configuration/ocl/CIEL_CIEL_v2026-06-13...zip` in Lite, a 2024-07-26 release in Standard). The OpenMRS Initializer module loads it at startup. Bahmni's own concepts are added on top in CSVs and point to CIEL by code (about 2,400 `CIEL:` references in Standard, about 530 in Lite).
2. **Configuration is plain files in a git repo, shipped as a Docker image.** A site's settings are JSON (screens, dashboards, display controls), CSV (concepts, locations, roles, address hierarchy), Liquibase XML (database settings) and Groovy (calculations). The repo becomes the `bahmni/clinic-config` or `bahmni/standard-config` image, pinned by `CONFIG_IMAGE_TAG`. Settings have no notion of who may set them or when they may change. There is no versioning inside the system beyond git history and image tags.
3. **Product defaults and site settings have only two layers, and in practice sites fork.** The web app loads each screen's config from `bahmni_config` (base) and deep-merges a `implementation_config` (custom) layer over it. The shipped Docker setup mounts only the base, though. The README tells implementers to copy the config repo and build their own image. Elevate's five layers (product, country pack, institution, role, person) and per-setting change rules go well beyond this.
4. **Upgrades keep configuration through migrations and checksums, not a governed release process.** Liquibase change sets (about 374 in `bahmni-core` alone) and Initializer file checksums re-apply configuration on each start. Backup and restore scripts exist. Nothing covers signed releases, safety sign-off, hazard logs, new features arriving switched off, or rollback plans. Five of the six DF-DLE-02 capabilities are absent.
5. **Strong local extension points.** Bahmni lets a site add Groovy observation calculators, dosage rule extensions, encounter modifiers, custom display controls (JS/HTML), saved SQL searches and JavaScript form events, all inside the config repo, plus full OpenMRS modules. This is richer than most systems, but there is no approval, versioning or "switch off" lifecycle for these extensions. They are code that runs with full server rights.
6. **The Form Builder is mature.** The implementer-interface supports drag-and-drop concept-backed forms, mandatory fields, versions with publish (a published form is changed by making a new version), per-form privileges, form translations, conditional logic, import/export and PDF download.
7. **Printing is template-based, with barcodes and QR codes, but there are no wristbands or offline labels.** A new template service renders registration cards and prescriptions with barcode and QR filters. Standard config has a JsBarcode registration card. No wristband, specimen label, label-printer (ZPL) or downtime chart templates exist. Printing needs the server.
8. **Languages are broad but no themes exist.** The UI has 18 locale files, managed through Transifex. Concept names can be multilingual (`Fully specified name:fr`). Print templates ship English and Spanish only. There is no theme switching (Day, Night or High contrast), and accessibility checks are limited to a lint rule set in the form tools.

### Bahmni's terminology approach, and what it means for Elevate's CIEL question

Bahmni has already made the choice Elevate is weighing. It uses **CIEL via OCL as the base clinical vocabulary**, loaded by the OpenMRS Initializer from an OCL export zip, and adds local concepts in Initializer CSVs that reference CIEL codes. The CIEL export carries the reference mappings Elevate wants. A sample of the shipped zip shows maps to SNOMED CT, ICD-10-WHO, ICD-11-WHO, LOINC, RxNorm and IMO. Bahmni also declares LOINC and SNOMED-CT as concept sources for its own terms. SNOMED is an optional extra, not the base: a `snowstorm-lite` Docker profile loads a SNOMED RF2 release (the site supplies the licensed file) and serves FHIR terminology lookups for diagnosis search. The CDSS module uses it for drug checks. ICD-10 shows up mainly in diagnosis count reports that read the concept's ICD-10 map.

This tells Elevate three things.

- **CIEL through OCL works at production scale for a low-resource hospital EMR.** Bahmni carries a 48–60 MB zip (about 640 MB of JSON once unpacked) in its config image and loads it on first start.
- **CIEL needs local curation.** Bahmni's Liquibase files retire duplicate CIEL concepts, override CIEL value sets, and note that the first CIEL load needs a restart to retire duplicate diagnoses.
- **Bahmni has no answer to Elevate's version-change requirement.** It has no old-to-new code map, no dated switch-over, and no insurer-specific maps. Standard and Lite even ship different CIEL releases, two years apart. If Elevate adopts CIEL, it will need its own process for moving between CIEL releases and for country and insurer maps (FHIR ConceptMap).

## 2. Coverage by module

### DF-PLT-04 Configuration

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Configure the hospital | Partial | `openmrs-module-bahmniapps/ui/app/common/app-framework/services/appService.js` (loads base then custom config and merges); `standard-config/openmrs/apps/home/extension.json` (apps gated by `requiredPrivilege`) | Settings are edited as files in git and deployed as an image (`bahmni-docker/bahmni-standard/.env` `CONFIG_IMAGE_TAG`). Roles and privileges control what a user sees. There are no department scopes, no in-system saved versions, and no "why can't I see this" explanation. |
| Control safety settings | No | Searched "safety", "sign off", "approval", "review date" in config repos, `bahmni-core`, bahmniapps UI | Global properties and app JSON hold any value with no bounds, reason, history or reviewer. |
| Handle configuration requests | No | Searched config repos, bahmniapps admin app, `bahmni-core` for request/ticket handling | Handled outside the product (Bahmni community wiki and JIRA). |
| Lock core rules | No | Searched "lock", "read-only" settings, feature flags | Config is mounted read-only into containers (`:ro` in `bahmni-docker/bahmni-lite/docker-compose.yml`), but that is a deployment detail. Any implementer can change any rule in their fork. |
| Suspend a module | Partial | `bahmni-docker/bahmni-standard/docker-compose.yml` (services grouped into Compose `profiles`); `clinic-config/openmrs/apps/home/extension.json` (home tiles per app) | A module can be left out by removing its profile or its home tile. This takes a restart or redeploy. There is no device sync and no tracked suspended state. |

### DF-PLT-05 Master data

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Maintain pick lists | Has | `standard-config/masterdata/configuration/concepts/` (coded concepts with `Answers` column, loaded by Initializer); `openmrs-module-bahmniapps/ui/app/admin/controllers/csvUploadController.js` (CSV upload of Concept, Concept Set, Drug, Reference Terms) | Pick lists are coded concepts and concept sets. Authorized admins update them by CSV upload or the OpenMRS dictionary UI. Locations, visit types, roles, order types and address hierarchy are also CSV-driven (`clinic-config/masterdata/configuration/`). |

### DF-PLT-06 Terminology

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Map insurer codes | Partial | `openmrs-module-bahmniapps/ui/app/admin/controllers/csvUploadController.js` ("Reference Terms", "Add new Reference Terms to Existing Concepts"); `bahmni-reports/src/main/resources/sql/diagnosisCountByAgeGroup.sql` (reads ICD-10 map by configured source) | Generic concept-to-code mapping exists, and CIEL brings ICD-10/11 maps. Searched "insur" and found nothing relevant. There are no per-insurer maps, no start dates, and no list of unmapped items. Billing is in Odoo, which was not reviewed in depth. |
| Load new code sets | Partial | `clinic-config/masterdata/configuration/ocl/` (CIEL OCL zip loaded by Initializer); `bahmni-docker/snomed-resources/load-snowstorm-data.sh` (loads a SNOMED RF2 package into Snowstorm Lite) | New dictionary releases can be loaded. Old records keep their concept IDs because concepts are retired, not deleted (`clinic-config/masterdata/configuration/liquibase/liquibase.xml` retires a duplicate CIEL concept). There is no old-to-new code map and no country-pack mechanism. |

### DF-PLT-07 Languages and translation

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Speak the patient's language | Partial | `bahmni-template-service/docs/USAGE_GUIDE.md` (section 8: `| t` filter, per-locale `_i18n` files, fallback to English); `clinic-config/print-templates/_i18n/` (en, es) | Printed documents can be translated by locale, and concept names can carry several languages. The shipped print templates cover only English and Spanish. The code does not show whether a print uses the patient's language or the user's. The UI has 18 locales (`openmrs-module-bahmniapps/ui/app/i18n/clinical/`). Lite allows en, es, fr, it, pt_BR, zh and hi by default (Liquibase `locale.allowed.list`). |

### DF-PLT-08 Themes and accessibility

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Choose a theme | No | Searched "theme", "dark", "high contrast", "prefers-color-scheme" in bahmniapps UI, micro-frontends, implementer-interface | The only "theme" hits are a dialog library's default class. |
| Check contrast and accessibility | Partial | `implementer-interface/.eslintrc` (extends airbnb, with `eslint-plugin-jsx-a11y` in `implementer-interface/package.json` and `form-controls/package.json`) | Lint-time accessibility rules apply to the form tools only. There are no contrast checks and no accessibility test tooling (axe, pa11y) in the main clinical UI. There are about 48 `aria-`/`role` attributes across bahmniapps HTML views. |

### DF-PLT-10 Printing, labels and barcodes

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Identify the patient | Partial | `standard-config/openmrs/apps/registration/registrationCardLayout/printWithBarcode.html` (JsBarcode of primary identifier); `bahmni-template-service/src/template/filters.ts` (barcode and QR filters) | Registration cards and stickers with barcodes can be printed (the admin audit log has a "print sticker" event). Searched "wristband", "zebra", "zpl" and found nothing. There is no two-identifier check workflow. |
| Print documents | Partial | `clinic-config/print-templates/prescriptions/`, `clinic-config/print-templates/encounter-prescription/` (template-service prescriptions) | Prescriptions and registration cards print from templates that fetch FHIR and REST data. Nothing makes a printout verifiable by an outside pharmacy (no signature or verification QR in the templates). The older UI also prints dashboards and visit summaries via browser print. |
| Print labels | No | Searched "label printer", "zpl", "zebra", "specimen label" | Printing is through the browser or the server-side template service. Neither works without the server. |
| Print downtime charts | No | Searched "downtime" across config and UI repos | No matches. |

### DF-PLT-12 Form and workflow designer

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Design forms | Has | `implementer-interface/src/form-builder/components/` (FormBuilder, FormDetailContainer with publish and versions, FormPrivilegesEditorModal, FormTranslationsContainer, FormConditionsModal); `form-controls/src/components/designer/ObsControlDesigner.jsx` (mandatory property) | Authorized implementers add fields and mark them mandatory. A published form changes only by saving a new version. Privileges can be set per form. There is no screen that shows what the designer may not change, and there is no clinician-facing order-set or workflow designer beyond the admin order-set page. |

### DF-DLE-02 Upgrades and configuration migration

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Distribute releases | No | Searched "cosign", "signature", "usb", "offline install" in `bahmni-docker`, config repos | Releases are Docker images pulled by tag (`bahmni-docker/run-bahmni.sh` option "pull latest images"). GPG appears only for signing Maven artifacts in `bahmni-core/.github/workflows/release_deploy.yml`. Sites do not verify signatures. |
| Install a release | Partial | `bahmni-core/bahmnicore-omod/src/main/resources/liquibase.xml` (about 374 change sets); `bahmni-docker/backup_restore/` (backup and restore scripts) | Database and config migrate on start (Liquibase, plus Initializer checksums kept in a `configuration_checksums` volume). Backups are scripted. Nothing requires a proven backup, switches new features off, verifies the result, or gives a rollback plan. The README links to wiki upgrade guides. |
| Review release safety | No | Searched "safety", "sign off", "hazard" | Not covered in the repos reviewed. |
| Keep the hazard log | No | Searched "hazard" | No matches. |
| Track release status | No | Searched config repos and `bahmni-docker` for version or patch dashboards | Versions are visible only as image tags in `.env`. |
| Communicate release changes | No | Searched "release notes", "changelog" (hits were Liquibase changelog namespaces only) | Release notes live on the Bahmni wiki, outside these repos. |

### DF-DLE-03 Extensions and developer kit

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Add local extensions | Has | `standard-config/openmrs/obscalculator/BahmniObsValueCalculator.groovy` (obs calculator hook), `standard-config/openmrs/rulesengine/rulesengineextension/` (dosage rules); `standard-config/openmrs/apps/customDisplayControl/` (custom dashboard widgets) | Also: `encounterModifier/`, `treatmentRegimenExtension/`, `elisFeedInterceptor/` (Groovy), `aqs/` and `bahmni-core/.../SqlSearchController.java` (saved SQL searches), JS form events in the Form Builder, and OpenMRS modules. None of this changes core code. |
| Use the developer kit | Partial | `openmrs-module-cdss/omod/src/main/resources/openapi.yaml` (OpenAPI spec); `bahmni-template-service/docs/USAGE_GUIDE.md` (template authoring and testing guide) | APIs are OpenMRS REST and FHIR R4 (`FHIR_BASE_URL` in `openmrs-module-bahmniapps/ui/app/common/constants.js`). The Docker setup supports local config mounts, and demo databases exist (`bahmni-scripts/demo/db-backups/`). There is no packaged extension SDK or synthetic-data test kit. |
| Manage installed extensions | Partial | `standard-config/package/docker/Dockerfile` (Groovy and JS extensions ship inside the config image) | Extensions are versioned only with the config image or OpenMRS module files. Searched "approve", "feature flag", "toggle" and found no approval step and no per-extension switch-off. OpenMRS module management happens in OpenMRS admin, outside these repos. |

### DF-DLE-04 Implementation tools

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Run a training system | Partial | `bahmni-scripts/demo/db-backups/` (demo databases per release); `bahmni-scripts/anonymiseScripts/` (de-identify a copy of production) | A separate instance with demo or anonymized data can be stood up with the same Docker setup. There is no built-in training mode and no "try the release here first" flow. |
| Prepare go-live | Partial | `clinic-config/` and `standard-config/` (two starting configurations, Lite and Standard, which work like archetypes); `standard-config/README.md` (steps to fork and build a site config image) | Bahmni gives starting defaults and points to the wiki Implementer's Guide. It has no list of settings to decide, no go-live checklist, and no record of who authorized go-live. |

## 3. Bahmni extras not covered by Elevate's capabilities

- **Initializer-driven master data**: a site's whole master data (locations, roles, privileges, visit types, encounter types, ID generators, programs and workflows, appointment services, relationship types, person attributes, drugs) loads from per-type CSV/XML folders. Checksums re-apply only changed files (`clinic-config/masterdata/configuration/`, `configuration_checksums` volume).
- **Address hierarchy** loaded from CSV with an XML layout (`clinic-config/masterdata/configuration/addresshierarchy/`).
- **Dashboards and display controls as JSON**: clinical dashboards, tabs and widgets are declared per site (`standard-config/openmrs/apps/clinical/dashboard.json`). Form show/hide logic lives in `formConditions.js`.
- **External terminology server switch**: the `bahmni.lookupExternalTerminologyServer` global property sends diagnosis search to a FHIR terminology server. New diagnoses found there are added to a configured diagnosis set (`bahmni-core/bahmnicore-omod/src/main/resources/config.xml`, `TsConceptSearchServiceImpl.java`).
- **SNOMED-backed decision support**: drug-diagnosis contraindications and dose checks via FHIR CDS (`openmrs-module-cdss/README.md`).
- **Bulk data import**: CSV upload of patients, encounters, Form2 encounters with validation, lab results, programs and relationships (`openmrs-module-bahmniapps/ui/app/admin/controllers/csvUploadController.js`). There is also CSV export and FHIR export (`fhirExportController.js`).
- **Order sets and order templates** managed in the admin app (`orderSetController.js`, `standard-config/openmrs/ordertemplates/templates.json`).
- **Disease templates**: concept and concept-set CSVs for conditions such as anaemia and arthritis (`standard-config/openmrs/templates/`).
- **Translation workflow** through Transifex with a minimum completion threshold (`clinic-config/.tx/config`, `minimum_perc = 40`).
- **Patient matching algorithm** plug-in folder (`standard-config/openmrs/patientMatchingAlgorithm/`).
- **Helm chart** for Kubernetes deployment of the config image (`standard-config/package/helm/`).
- **Data migration and anonymization scripts** (`bahmni-scripts/scripts/migrations/`, `bahmni-scripts/anonymiseScripts/`).

**Offline behavior.** The current Bahmni web app is online-only. It only shows a network status indicator (`openmrs-module-bahmniapps/ui/app/common/util/offlineStatusService.js`, driven by a `networkConnectivity` config value). `default-config/offline/openmrs/apps/` holds config for an older offline mode, but no matching offline code turned up in the current UI. Treat it as legacy. Printing, the template service, terminology lookup and config loading all need the server. A hospital can still run Bahmni on a local server without internet. This is server-local, not device-offline, and it differs from Elevate's "print labels offline" and "suspend at each device's next sync".

## 4. Check in a running Bahmni

- Whether an `implementation_config` layer is actually served in a typical deployment (the proxy and web image were not reviewed), and how deep the base and custom merge goes for dashboards.
- Whether printed documents use the patient's preferred language or the logged-in user's locale.
- Whether patient search accepts barcode-scanner input (keyboard-wedge scanners would work in any text box) and whether any site uses wristband templates.
- How long the first CIEL load takes, and how duplicates are reported. Also check what happens to existing observations when the CIEL zip is replaced with a newer release.
- Whether the Form Builder blocks editing of a published version or only warns.
- How the OpenMRS admin UI handles module (extension) install, start and stop, and whether that survives an image upgrade.
- What the snowstorm-lite profile does when no SNOMED file is supplied, and whether diagnosis search falls back cleanly to local concepts.
- Real-world accessibility: keyboard navigation and screen-reader behavior in registration and clinical screens.

## 5. Method and limits

**Method.** I read files only and executed no Bahmni code. I listed directories, read READMEs and configs, and ran keyword searches with grep. For terminology, I searched for "CIEL", "ciel", "openconceptlab", "OCL", "SNOMED", "LOINC" and "ICD". I listed the CIEL zip with `unzip -l` and counted mapping targets in the first 200 MB of its export JSON (a sample, not the full file). Each "No" names the keywords and areas searched. "Has" is given only where a file shows the feature directly. "Partial" means Bahmni meets some of the capability's intent, judged against Elevate's layered, versioned, governed model.

**Limits.**

- Every repo is a shallow clone with one commit, so I could not review history.
- The Bahmni wiki (Implementer's Guide, upgrade and release notes) is outside these repos and was not read. Some "No" results may be covered by process documents there.
- The OpenMRS core and Initializer module, the Bahmni proxy and web images, and Odoo billing were not reviewed in depth.
- The CIEL mapping counts come from a partial read of the export.

**Repos (last commit date):**

| Repo | Last commit |
|---|---|
| bahmni-core | 2026-12-04 |
| openmrs-module-bahmniapps | 2026-11-29 |
| clinic-config | 2026-11-27 |
| standard-config | 2026-11-27 |
| implementer-interface | 2026-11-11 |
| bahmni-docker | 2026-11-04 |
| bahmni-template-service | 2026-10-23 |
| bahmni-scripts | 2026-10-01 |
| form-controls | 2026-09-21 |
| openmrs-module-cdss | 2026-09-09 |
| default-config | 2026-05-26 |
| bahmni-reports (ICD-10 report check only) | 2026-12-02 |
