# Bahmni and Elevate: Data Models Compared

*For the technical lead and the product owner. Draft, December 6, 2026. Based on reading Bahmni's schema files. No Bahmni code was run.*

## 1. Summary

- **Two different ideas of a data model.** Bahmni stores most clinical content in one generic table, `obs`, whose meaning comes from a concept dictionary. Elevate's draft uses about 267 typed tables, each mapped to a FHIR R4 resource. Bahmni is flexible and quick to configure. Elevate is easier to query, validate and exchange.
- **Bahmni is four or more databases, not one.** OpenMRS (MySQL) holds the clinical record. OpenELIS (PostgreSQL) holds the laboratory. Odoo 16 (PostgreSQL) holds stock, billing and accounts. PACS has its own databases. Atom feeds copy events between them. Elevate plans one shared model.
- **Strong overlap in the clinical core.** Patients, identifiers, visits, encounters, orders, allergies, conditions, diagnoses, observations, appointments, programs and medicine dispensing all have clear Bahmni tables. Of Elevate's 86 tables in the six core areas, about 40 have an equivalent, about 23 a partial one, and about 22 none.
- **Weak or no overlap outside care delivery.** Bahmni has no tables for insurance claims, charity care, quality and safety, HR, community health, advancement, education, research or eye and dental care. Of Elevate's 20 areas, Bahmni is "None" in 7.
- **Bahmni's finance and stock come from Odoo.** Odoo gives a real ledger, invoices, payments, stock moves, lots and purchasing. Bahmni adds hospital fields to these. Money and prices there are decimal or floating-point fields, not Elevate's integer minor units.
- **Bahmni never deletes either, but in a different way.** Almost every OpenMRS table has `voided` or `retired` flags, with who, when and why. An edited observation is voided and replaced, linked by `previous_version`. Elevate's "nothing deleted" rule is the same idea, with a full row history added.
- **Units live in the dictionary, not the row.** OpenMRS stores a numeric result's unit once, on `concept_numeric.units`, not on each `obs`. OpenELIS stores result values as text. Elevate stores the unit on each value. Elevate's approach is safer when units change.
- **Times are local datetimes with no zone.** OpenMRS columns are `datetime` with no time zone. The Docker setup sets the server to UTC. Elevate's UTC-plus-site-zone rule is stricter. Odoo even stores a batch expiry as a datetime, not a plain date.
- **Lessons for Elevate.** Load CIEL (Bahmni ships it) into `code_system` and `concept_map`. Keep a flexible "observation plus form" path for content that has no typed table. Consider program workflow states, cohorts, form versions, and an outbound event feed. Avoid Bahmni's multi-database joins and float money.
- **Main risk.** Migrating from Bahmni means turning concept-coded observations into typed tables. That mapping is per site, because each site configures its own concepts and forms.

## 2. Approach compared

| Aspect | Bahmni | Elevate (draft) |
|---|---|---|
| Storage pattern | Generic entity-attribute-value. `obs` holds one value per row (`value_numeric`, `value_coded`, `value_text`, `value_datetime`, `value_drug`, `value_complex`), grouped by `obs_group_id`. A concept says what each row means. Typed tables exist only for core objects (patient, visit, encounter, orders, allergy, conditions, encounter_diagnosis, medication_dispense). | Typed relational tables, one per FHIR resource or part (for example `observation`, `observation_component`, `procedure`, `immunization`, `care_plan`). FHIR is the model, not the storage. |
| Forms | Form definitions in `form`, `form_resource` (Form 2.0 JSON) and older `form_field`/`field`. Saved values go to `obs` tagged with `form_namespace_and_path`. Drafts in `form_draft` (bahmni-core). | `questionnaire_response` for completed forms. No table for form definitions or versions. |
| Terminology binding | Local concept dictionary: `concept`, `concept_name`, `concept_set`, `concept_answer`, `concept_numeric`, mapped to outside codes by `concept_reference_source`, `concept_reference_term`, `concept_reference_map`. Bahmni's standard config ships a CIEL export (`standard-config/masterdata/configuration/ocl/CIEL_CIEL_v2024-07-26...zip`). A SNOMED terminology server (Snowstorm Lite) is in the Docker setup. | `code_system`, `code_system_concept` and `concept_map`. The draft asks whether CIEL should be the base. |
| Identifiers | `patient_identifier` with `patient_identifier_type`. Numbers issued by the idgen module (`idgen_seq_id_gen`, `idgen_id_pool`, `idgen_reserved_identifier`, `idgen_remote_source`…). Rows have integer keys plus a `uuid`. | `patient_identifier` with Damm check digit. `number_block` gives each device a reserved range for offline issue. Device-made row identifiers. |
| History and audit | Rows carry `creator`, `date_created`, `changed_by`, `date_changed`. Clinical rows carry `voided`, `voided_by`, `date_voided`, `void_reason`. Metadata carries `retired` flags. `obs.previous_version` chains edits. No general row-history table. `audit_log` (bahmni-core) records events such as record views. OpenELIS has its own `history` table. | Every row records who, when, which device and site, and a version number. `audit_event` is append-only. Nothing is deleted. |
| Deletion | Void or retire, not delete. Bahmni also ships scripts that hard-delete patient data (`bahmni-scripts/deletePatientData/`). | Correct, never erase. |
| Money | Odoo. Bahmni's own fields use `fields.Float` for `sale_price`, `mrp`, `cost_price` on lots and stock lines, and `fields.Monetary` for discounts and totals. (Odoo core, general knowledge: Monetary is stored as a decimal `numeric` column, rounded by currency in code; there is no integer minor-unit storage.) | Integer minor units plus currency. Exchange rates by day. |
| Time | OpenMRS uses `datetime` columns with no time zone. OpenELIS uses `timestamp without time zone`. Docker `.env` sets `TZ=UTC`. Odoo stores datetimes in UTC (Odoo core, general knowledge). Bahmni's Odoo stores `expiry_date` as a datetime. | UTC with each site's time zone. Plain dates stay plain. Device clocks checked at sync. |
| Units | One unit per concept (`concept_numeric.units`). Drug orders use coded units (`dose_units`, `quantity_units`, `duration_units`). OpenELIS has `unit_of_measure`; its `result.value` is text. Odoo has `uom.uom`. | Every measured value stored with its unit. |
| Databases | Separate databases: OpenMRS (`openmrs`, MySQL), OpenELIS (`clinlims`, PostgreSQL), Odoo (`odoo`, PostgreSQL), PACS integration and dcm4chee (`pacs_integration_db`, `pacs_db`), reports, mart and Metabase. Linked by Atom feeds (`event_records`, `markers`, `failed_events`, `failed_event_retry_log`) and by UUID mappings (`entity_mapping`). Patients, providers and products exist in more than one database. | One shared model on one hospital server, with offline devices syncing through `sync_change`. |
| FHIR exposure | The OpenMRS FHIR2 module maps OpenMRS tables to FHIR at the API layer. IPD and CDSS depend on `fhir2-api`. Storage is not FHIR-shaped. | Tables follow FHIR R4 (R5 for stock), so exchange needs little translation. |
| Offline | No offline model in the schema. Bahmni Connect (an offline app, not reviewed) is separate. | Designed for offline creation from the start. |

## 3. Coverage by Elevate area

Coverage means: Equivalent (most tables have a close Bahmni table), Partial (some do, or Bahmni stores it another way), None (no Bahmni table found).

| Elevate area | Elevate tables | Bahmni equivalent (system and main tables) | Coverage | Notes |
|---|---|---|---|---|
| 01 Foundation | 14 | OpenMRS `location`, `provider`, `provider_role`, `users`, `role`, `concept*`, `concept_reference_*`; bahmni-core `audit_log`; idgen tables | Partial | No device, consent, organization (OpenMRS) or offline sync tables. |
| 02 Patients and visits | 19 | OpenMRS `patient`, `person*`, `patient_identifier`, `relationship`, `visit`, `encounter`, `encounter_provider`, `encounter_diagnosis`, `person_merge_log`; Appointments `patient_appointment`, `appointment_service*`; episodes | Equivalent | No coverage (insurer), queue or flag tables. Telecom is a person attribute. |
| 03 Clinical record | 12 | OpenMRS `obs`, `conditions`, `allergy`, `allergy_reaction`, `note`; bahmni-core `notes` | Partial | Procedures, immunizations, care plans and family history are only possible as concept-coded `obs` from forms. |
| 04 Orders and diagnostics | 9 | OpenMRS `orders`, `test_order`, `referral_order`; OpenELIS `sample`, `sample_item`, `analysis`, `result`; PACS `orders`, `imaging_study_reference` | Partial | No task, blood bank or critical-result notification tables. |
| 05 Medicines and supply | 16 | OpenMRS `drug`, `drug_ingredient`, `drug_order`, `medication_dispense`; IPD `ipd_schedule`, `ipd_slot`; Odoo `stock.lot`, `stock.move`, `stock.picking`, `purchase.order` | Partial | No medication statement or controlled-drugs register. Administration table referenced, not downloaded. |
| 06 Billing and payment | 16 | Odoo `sale.order`, `account.move`, `account.move.line`, `account.payment`, `pos.order` (extended by Bahmni) | Partial | No insurance claims, eligibility checks or charity assessment. |
| 07 Configuration | 4 | OpenMRS `global_property`; bahmni-core `bahmni_config`, `bahmni_config_version` | Partial | No release or go-live tables. |
| 08 Finance | 29 | Odoo ledger (core, general knowledge) plus Bahmni-bundled community modules: `budget.budget`, `budget.lines`, `account.asset.asset`, `account.asset.depreciation.line`, `account.analytic.account` | Partial | No funds, capital projects, retention or statement mapping. |
| 09 Quality and safety | 25 | OpenELIS `qa_event`, `qc`, `qc_analytes` (lab quality only) | None | Nothing for incidents, reviews, hazards, complaints or indicators. |
| 10 People | 21 | OpenMRS `provider`, `provider_attribute` | None | No HR, roster, leave or payroll tables. |
| 11 Supply chain | 12 | Odoo `purchase.order`, `purchase.order.line`, `product.supplierinfo`, `res.partner` (extended); Bahmni `price.markup.table` | Partial | No tenders, recalls, donations or forecasting. |
| 12 Facilities and support | 19 | Bed management `bed`, `bed_location_map`, `bed_patient_assignment_map`, bed tags (referenced only) | Partial | Beds only. No equipment, maintenance, meals or sterilization. |
| 13 Authorization | 11 | OpenMRS `role`, `privilege`, `role_privilege`, `role_role`, `user_role` | Partial | No record restriction, break-glass, delegation or privacy tables. |
| 14 Community health | 15 | OpenMRS `program`, `patient_program`, `cohort` (as registries) | None | Bahmni is facility-based. |
| 15 Analytics | 7 | OpenMRS `report_object`, `report_schema_xml`; separate bahmni-reports, bahmni-mart and Metabase databases | Partial | Reporting runs on copies, not on a report register. |
| 16 Advancement | 9 | none | None | |
| 17 Education | 7 | none | None | |
| 18 Research | 9 | OpenMRS `cohort` only | None | |
| 19 Platform services | 8 | OpenMRS `hl7_in_*`, `notification_alert`, `notification_template`, `outbox_event`; Atom feed tables; `obs.value_complex` for files | Partial | No print log or AI register. SMS is a separate service. |
| 20 Specialty care | 5 | none | None | Eye and dental work would be forms and `obs`. |

## 4. Table mapping for the core areas

**Keys to sources** (all under `bahmni-src/`):
- **[core]** `openmrs-core/api/src/main/resources/org/openmrs/liquibase/snapshots/schema-only/liquibase-schema-only-2.9.x.xml`
- **[bc]** `bahmni-core/bahmnicore-omod/src/main/resources/liquibase.xml`
- **[idgen]** `bahmni-core/bahmnicore-omod/src/main/resources/migrations/dependent-modules/V1_09__Idgen.sql`
- **[addr]** `bahmni-core/bahmnicore-omod/src/main/resources/migrations/dependent-modules/V1_08__AddressHierarchy.sql`
- **[appt]** `openmrs-module-appointments/api/src/main/resources/liquibase.xml`
- **[ipd]** `openmrs-module-ipd/api/src/main/resources/liquibase.xml`
- **[ot]** `openmrs-module-operationtheater/api/src/main/resources/liquibase.xml`
- **[elis]** `OpenElis/db_backup/openelis_schema.sql`
- **[pacs]** `pacs-integration/pacs-integration-webapp/src/main/resources/db/changelog/liquibase.xml`
- **[odoo:module]** a model file in `bahmni-odoo-modules/<module>/models/`
- **[bed-ref]** bed tables referenced in `bahmni-core/bahmnicore-omod/src/main/resources/V1_99_WardsListSql.sql` and `bahmni-mart/src/main/resources/viewSql/patientBedTagView.sql`; defined in the bed management module, which was not downloaded
- **[ep-ref]** episode tables in `bahmni-reports/src/test/resources/sql/openmrs_schema.sql` (a test schema dump); defined in the episodes module, not downloaded
- **(GK)** Odoo core, general knowledge

### Foundation

| Elevate table | Closest Bahmni table(s) |
|---|---|
| organization | None in OpenMRS. OpenELIS `organization`, `organization_type` [elis]. Odoo `res.company`, `res.partner` (GK; extended in [odoo:bahmni_base], [odoo:bahmni_sale]). |
| location | `location`, `location_tag`, `location_tag_map`, `location_attribute` [core]. No time zone field. |
| practitioner | `provider` plus `person` [core] |
| practitioner_qualification | `provider_attribute` [core] (generic attribute) |
| practitioner_role | `provider_role` [core] |
| user_account | `users`, `user_role`, `user_property` [core]; `user_security_state` (3.0 update) |
| device | none |
| audit_event | `audit_log` [bc] (partial); OpenELIS `history` [elis] |
| consent | none |
| code_system | `concept_reference_source` [core] |
| code_system_concept | `concept`, `concept_name`, `concept_description`, `concept_reference_term` [core] |
| concept_map | `concept_reference_map`, `concept_reference_term_map`, `concept_map_type` [core] |
| number_block | `idgen_id_pool`, `idgen_reserved_identifier`, `idgen_remote_source` [idgen] (partial) |
| sync_change | none. Nearest: `outbox_event` [core], `event_records` (Atom feed) |

### Patients and visits

| Elevate table | Closest Bahmni table(s) |
|---|---|
| patient | `patient` plus `person` [core] |
| patient_identifier | `patient_identifier`, `patient_identifier_type` [core] |
| patient_name | `person_name` [core] |
| patient_telecom | `person_attribute` with a phone attribute type [core] (partial) |
| patient_address | `person_address` [core]; `address_hierarchy*` [addr] |
| patient_contact | `relationship` or `person_attribute` [core] (partial) |
| patient_link | `person_merge_log` [core] |
| related_person | `relationship`, `relationship_type` [core] |
| coverage | none |
| schedule | `appointment_service`, `appointment_service_weekly_availability` [appt]; `surgical_block` [ot] |
| slot | none for booking. `ipd_slot` [ipd] is a medication time slot. `appointment_unavailability` [appt] |
| appointment | `patient_appointment`, `patient_appointment_occurrence` [appt]; `surgical_appointment` [ot] |
| encounter | `visit` [core] (Elevate's encounter is closer to an OpenMRS visit; an OpenMRS `encounter` is one sitting) |
| encounter_participant | `encounter_provider`, `encounter_role` [core]; `care_team`, `care_team_participant` [ipd] |
| encounter_location | `visit.location_id`, `encounter.location_id` [core]; `bed_patient_assignment_map` [bed-ref] |
| encounter_diagnosis | `encounter_diagnosis` [core]. Bahmni's reports still read diagnoses from `obs` under the "Visit Diagnoses" concept (`bahmni-reports/src/main/resources/sql/diagnosisSummary.sql`) |
| episode_of_care | `episode`, `episode_encounter`, `episode_patient_program` [ep-ref]; `patient_program` [core] |
| queue_ticket | none |
| flag | none |

### Clinical record

| Elevate table | Closest Bahmni table(s) |
|---|---|
| condition | `conditions` [core] |
| allergy_intolerance | `allergy` [core] |
| allergy_intolerance_reaction | `allergy_reaction` [core] |
| observation | `obs` [core]; `obs_reference_range` [core] |
| observation_component | `obs` rows linked by `obs_group_id` [core]; `obs_relationship` [bc] |
| procedure | none (forms and `obs`; surgery in `surgical_appointment` [ot]) |
| clinical_note | `note` [core]; `notes`, `note_type` [bc]; documents as `obs.value_complex` |
| care_plan | none |
| care_plan_activity | none |
| immunization | none (forms and `obs`) |
| family_member_history | none (forms and `obs`) |
| questionnaire_response | `obs` with `form_namespace_and_path`, `form`, `form_resource` [core]; `form_draft` [bc] |

### Orders and diagnostics

| Elevate table | Closest Bahmni table(s) |
|---|---|
| service_request | `orders`, `test_order`, `referral_order`, `order_type` [core]; OpenELIS `orders`, `sample_requester` [elis]; PACS `orders` [pacs] |
| specimen | `sample`, `sample_item`, `type_of_sample` [elis] |
| diagnostic_report | `analysis` [elis]; results copied back to OpenMRS as `obs` |
| diagnostic_report_result | `result`, `result_signature` [elis] |
| critical_result_notification | none. Limits only: `concept_numeric` hi/low critical [core], `result_limits` [elis] |
| imaging_study | `imaging_study_reference`, `modality` [pacs]; images in dcm4chee (not downloaded) |
| task | none (`ipd_slot` [ipd] covers medication tasks only) |
| biologically_derived_product | none |
| transfusion | none |

### Medicines and supply

| Elevate table | Closest Bahmni table(s) |
|---|---|
| medication | `drug`, `concept` [core]; Odoo `product.product`, `product.template` [odoo:bahmni_product] |
| medication_ingredient | `drug_ingredient` [core] |
| medication_batch | Odoo `stock.lot` [odoo:bahmni_stock] |
| medication_request | `orders`, `drug_order`, `order_frequency` [core] |
| medication_dispense | `medication_dispense` [core]; Odoo `sale.order`, `stock.picking` [odoo:bahmni_sale, bahmni_stock] |
| medication_administration | `medication_administration` (referenced by a foreign key from `ipd_slot` in [ipd]; table defined in a module not downloaded); `ipd_schedule`, `ipd_slot` [ipd] |
| medication_statement | none |
| inventory_item | Odoo `stock.quant`, `stock.warehouse.orderpoint` (GK) |
| stock_movement | Odoo `stock.move`, `stock.move.line` [odoo:bahmni_stock] |
| stock_count | Odoo inventory adjustment on `stock.quant` (GK) |
| stock_count_line | Odoo `stock.quant` (GK) |
| supply_request | Odoo internal `stock.picking` or `purchase.order` [odoo:bahmni_purchase] |
| supply_request_line | Odoo `stock.move`, `purchase.order.line` [odoo:bahmni_purchase] |
| supply_delivery | Odoo `stock.picking` [odoo:bahmni_stock] |
| supply_delivery_line | Odoo `stock.move.line` [odoo:bahmni_stock] |
| controlled_drug_entry | none |

### Billing and payment

| Elevate table | Closest Bahmni table(s) |
|---|---|
| charge_item_definition | Odoo `product.pricelist`, product list price (GK); `price.markup.table` [odoo:bahmni_purchase] |
| charge_item | Odoo `sale.order.line` [odoo:bahmni_sale] |
| account | Odoo `res.partner` receivable (GK) (partial) |
| account_coverage | none |
| invoice | Odoo `account.move` [odoo:bahmni_account] |
| invoice_line_item | Odoo `account.move.line` [odoo:bahmni_account] |
| payment | Odoo `account.payment` [odoo:bahmni_auto_payment_reconciliation] |
| payment_allocation | Odoo `account.partial.reconcile` (GK); `account.payment.outstanding.invoice.line` [odoo:bahmni_auto_payment_reconciliation] |
| claim | none |
| claim_item | none |
| claim_response | none |
| coverage_eligibility_request | none |
| coverage_eligibility_response | none |
| charity_assessment | none (discount fields on `sale.order` only) |
| payment_tender | Odoo `account.journal`, `account.payment.method` (GK) (partial) |
| cashier_shift | Odoo `pos.session` (GK); `pos.config`, `pos.order` extended [odoo:bahmni_sale] (partial) |

## 5. In Bahmni, not in Elevate's model

| Bahmni table(s) and source | What it does | Should Elevate consider it? |
|---|---|---|
| `program`, `program_workflow`, `program_workflow_state`, `patient_state` [core]; `patient_state_transition_reason` [bc] | A patient's stage in a program (for example TB: intensive, then continuation) | Yes. `episode_of_care` has no state history. |
| `program_attribute_type`, `patient_program_attribute` [bc] | Extra fields on a program enrollment | Maybe, if programs grow. |
| `cohort`, `cohort_member` [core] | Saved lists of patients | Yes, small. Useful for registries, research and follow-up lists. |
| `form`, `form_field`, `field`, `form_resource` [core]; `form_draft` [bc] | Form definitions, versions and unsaved drafts | Yes. `questionnaire_response` needs a form definition (FHIR Questionnaire) with versions. |
| `concept_proposal`, `concept_proposal_tag_map` [core] | A clinician proposes a missing term | Maybe. A light "request a new code" table. |
| `concept_class`, `concept_datatype`, `concept_set`, `concept_answer`, `concept_numeric`, `concept_reference_range` [core] | Typing, grouping, allowed answers and normal ranges for concepts | Partly. Reference ranges by age and sex are needed for results. |
| `concept_stop_word`, `concept_name_tag` [core] | Search and naming aids | No. |
| `obs_relationship`, `obs_relationship_type` [bc] | Links between observations | Maybe, if observations need to cite each other. |
| `order_set`, `order_set_member`, `order_group` [core] | Order bundles (admission sets, protocols) | Yes. Elevate has no order set table. |
| `order_frequency`, `care_setting` [core] | Coded dosing frequencies; inpatient or outpatient | Yes for frequency (could be a code system). |
| `diagnosis_attribute`, `diagnosis_attribute_type` [core] | Extra fields on a diagnosis | No. |
| `visit_type`, `visit_attribute`, `encounter_type`, `encounter_role`, `location_encounter_type_map` [core, bc] | Configurable visit and encounter kinds | Use code systems, not tables. |
| `person_attribute_type`, `person_attribute`, `provider_attribute_type` [core] | Site-defined extra fields | Maybe a controlled extension table. Risky if overused. |
| `idgen_*` [idgen] | Identifier sources, sequences, pools and logs | Yes, partly. `number_block` covers devices. An issue log is worth adding. |
| `address_hierarchy`, `address_hierarchy_type` [addr] | The country's address tree for entry and search | Yes. Elevate assumes an address structure but has no table for it. |
| `event_records`, `markers`, `failed_events`, `failed_event_retry_log`, `chunking_history` (`bahmni-core/bahmnicore-omod/src/main/resources/addAtomfeedMigrations.xml`, `openerp-atomfeed-service/openerp-atomfeed-service/src/main/resources/sql/db_migrations_odoo_connect.xml`) | Atom feed publish and consume, with retries | Covered by `exchange_message` and `sync_change`. Keep the retry ideas. |
| `outbox_event`, `shedlock`, `scheduler_task_config` [core] | Transactional outbox, job locks, scheduled jobs | Technical. Decide in the architecture, not the data model. |
| `entity_mapping`, `entity_mapping_type` [bc] | Links any two records by UUID (for example program to form) | No. Use typed links. |
| `bed_tag` and bed tag maps [bed-ref] | Tags on beds and on patients in beds (isolation, oxygen) | Yes. Small and useful for bed boards. |
| `appointment_speciality`, `appointment_service_type`, `patient_appointment_recurring_time`, `appointment_unavailability` [appt] | Specialties, service variants, repeating bookings, blocked time | Yes, recurring bookings and blocked time. |
| `surgical_block`, `surgical_appointment` [ot] | Theater sessions and cases | Yes. Elevate has no theater schedule. |
| `ipd_schedule`, `ipd_slot` [ipd] | Medication administration schedule for inpatients | Yes. Elevate has `medication_administration` but no planned schedule. |
| `bahmni_config`, `bahmni_config_version` [bc] | App configuration with diffs | Covered by `setting_value`. |
| `import_status` [bc] | Bulk CSV import runs and errors | Yes, for data migration. |
| `notification_alert`, `notification_template` [core] | In-app staff alerts | Covered by `notification`. |
| `hl7_in_queue`, `hl7_in_error`, `hl7_in_archive` [core] | HL7 v2 inbound queue | Covered by `exchange_message`. |
| OpenELIS `worksheets`, `worksheet_*`, `analyzer`, `analyzer_results`, `analyzer_test_map`, `test_reflex`, `panel`, `qc`, `qc_analytes`, `method`, `test_section` [elis] | Lab bench work, analyzers, reflex tests, panels, lab QC | Yes, if Elevate builds its own lab. Otherwise leave to a LIS. |
| OpenELIS `inventory_item`, `inventory_receipt`, `result_inventory` [elis] | Lab reagent stock and kits used per result | Covered by `supply_item` and `stock_movement`. Link to results is worth keeping. |
| `bahmni.customer.return`, `bahmni.customer.return.line` [odoo:bahmni_customer_return] | Patient returns of medicines | Yes. Returns are common in pharmacies. |
| `sale.shop`, `order.type.shop.map` [odoo:bahmni_sale, bahmni_api_feed] | Which pharmacy or store fills which order type | Maybe, as a routing setting. |
| `rounding.off` [odoo:bahmni_account] | Bill rounding to cash denominations | Yes. Needed where small coins are not used. |
| `price.markup.table` [odoo:bahmni_purchase] | Sale price from cost by markup band | Yes, as a pricing rule. |
| `village.village`, `state.district`, `district.subdistrict` [odoo:bahmni_address_mapping] | Address master copied into Odoo | No. A symptom of separate databases. |

## 6. Method and limits

**Files read** (repository last commit date in brackets):
- openmrs-core [Dec 4, 2026]: schema snapshot `liquibase-schema-only-2.9.x.xml` (the newest; 119 tables) and updates `liquibase-update-to-latest-2.9.x.xml` and `liquibase-update-to-latest-3.0.x.xml` (adds `user_security_state`).
- bahmni-core [Dec 4, 2026]: `bahmnicore-omod/src/main/resources/liquibase.xml`, `addAtomfeedMigrations.xml`, idgen and address hierarchy SQL, ward list SQL.
- openmrs-module-ipd [Nov 30, 2026], openmrs-module-appointments [Nov 10, 2026], openmrs-module-operationtheater [May 15, 2024]: each `liquibase.xml`.
- OpenElis [Oct 7, 2026]: `db_backup/openelis_schema.sql` (about 170 tables, summarized) and `openelis/src/sql/db_migrations.xml`.
- bahmni-odoo-modules [Oct 7, 2026]: `_name` and `_inherit` in Python models.
- pacs-integration [Dec 3, 2026]: `db/changelog/liquibase.xml`.
- openmrs-module-cdss [Sep 9, 2026]: no tables. It calls an outside FHIR CDS service.
- openerp-atomfeed-service [Dec 3, 2026], bahmni-docker [Nov 4, 2026] (`bahmni-standard/.env`, `docker-compose.yml`), standard-config [Nov 27, 2026], bahmni-reports [Dec 2, 2026], bahmni-mart [Oct 7, 2026].
- Elevate: `/home/user/portal/elevate-new-doc/10-data-model.md`.

**Not downloaded, so only referenced:** the bed management, episodes and FHIR2 modules, and the module that defines `medication_administration`. Their tables are cited from queries, foreign keys or test schema dumps that use them. dcm4chee's PACS schema was not read.

**General knowledge:** Odoo core models (`account.move`, `account.partial.reconcile`, `sale.order`, `stock.quant`, `stock.warehouse.orderpoint`, `product.pricelist`, `pos.session`, `res.partner`, `res.company`, `account.journal`) and how Odoo stores money and datetimes. These are marked (GK).

**Limits of table counting:**
- Bahmni stores much clinical content as concept-coded rows in `obs`, defined by site forms. A site can record procedures, immunizations, family history or eye findings without any table for them. So "None" for a table understates what Bahmni can record.
- The same fact means Bahmni's content has less structure than a table suggests. Validation, units and meaning depend on each site's concepts and forms. So an "Equivalent" mapping overstates how easily the data moves into Elevate's typed tables.
- Coverage ratings are judgment calls by one reviewer, from schema files only. Field-level fit was checked for a few key tables (`obs`, `orders`, `drug_order`, `medication_dispense`, `allergy`, `patient_identifier`, `location`, `concept_numeric`), not all.
- No Bahmni code was run. Version differences between Bahmni releases (Odoo 10 and Odoo 16 both appear in the Docker setup) were not traced.

## 7. Addendum: The Missing Modules, Now Read

The four modules that were missing from the first download were found and read from their own migration files: Bahmni's bed management, episodes and medication administration modules, and the OpenMRS FHIR module with Bahmni's FHIR extension. All were updated between October and December 2026.

| Module | Tables | Elevate's equivalent | Notes |
|---|---|---|---|
| Bed management (Bahmni) | bed, bed_type, bed_location_map (row and column on a ward layout), bed_patient_assignment_map (who is in which bed, from and to), bed_tag, bed_tag_map | location (beds as places, with bed state), bed_status_change, and the patient's location on the encounter | Bahmni keeps beds as their own tables with a grid position on the ward and a history of assignments. Elevate keeps beds as locations with state and a history of state changes. Bahmni's bed tags match the "Tag beds and patients" candidate already added to the catalog. Elevate might borrow the ward grid position for its bed board |
| Episodes (Bahmni) | episode, episode_status_history, episode_reason, episode_attribute and its types, and link tables to encounters, visits and programs | episode_of_care | The same idea (a course of care across visits, such as a pregnancy or a program), with status history and links. Elevate's single table may need the status history and links that Bahmni has |
| Medication administration (Bahmni) | medication_administration (patient, encounter, drug, drug order, status and reason, time given, dose with units, route, site, notes), medication_administration_performer (who gave and who witnessed or verified, with their role), medication_administration_note (notes with author and time) | medication_administration | A close match, modeled on FHIR MedicationAdministration. Bahmni's separate performer table (giver, witness, verifier) is a good pattern for Elevate's second-nurse check. Doses are stored as floating-point numbers, with units as concept codes. The inpatient module links each scheduled slot to the administration that fulfilled it |
| FHIR module (OpenMRS) and Bahmni's FHIR extension | fhir_task with inputs, outputs and references, fhir_diagnostic_report with its results, performers and orders, mapping tables (concept sources to code system addresses, identifier types to systems, encounter classes, observation categories, duration units, contact points), and a requested period for tasks | task, diagnostic_report, diagnostic_report_result, and Elevate's code_system and concept_map | These tables let OpenMRS present its own data as FHIR: the mapping tables translate OpenMRS codes into FHIR ones. Elevate maps its own tables to FHIR by design, so it needs fewer of these, but it will need the same kind of mapping for code systems and identifier systems |

**What this changes in the comparison.** It confirms two partial matches as stronger than first rated: medication administration is an equivalent, and episodes are an equivalent with more structure than Elevate has. It adds two patterns worth borrowing: the performer table for who gave, witnessed or verified a dose, and the ward grid position for beds.
