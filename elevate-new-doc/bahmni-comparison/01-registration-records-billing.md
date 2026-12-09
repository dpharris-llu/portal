# Bahmni coverage of Elevate registration and billing modules

Source-code review of Bahmni against 20 Elevate modules (PC-ACC-01..09, RF-REV-01..11) and 80 capabilities. Read-only. Bahmni was not run.

## 1. Summary

### Overall counts (80 capabilities)

| Result | Count |
|---|---|
| Has | 0 |
| Partial | 38 |
| No | 41 |
| Unclear | 1 |

No capability earned **Has**. Each Elevate capability bundles several requirements (for example "register quick or full, with guardians, photos, biometrics, offline"). Bahmni often covers the core of a capability but misses one or more parts. Those are marked Partial.

### Per module

| Module | Caps | Has | Partial | No | Unclear |
|---|---|---|---|---|---|
| PC-ACC-01 Registration and master patient index | 8 | 0 | 7 | 1 | 0 |
| PC-ACC-02 Patient appointments | 4 | 0 | 3 | 0 | 1 |
| PC-ACC-03 Referrals | 5 | 0 | 1 | 4 | 0 |
| PC-ACC-04 Health information management | 5 | 0 | 0 | 5 | 0 |
| PC-ACC-05 Clinical coding | 3 | 0 | 1 | 2 | 0 |
| PC-ACC-06 Document scanning | 2 | 0 | 1 | 1 | 0 |
| PC-ACC-07 National ID and insurer lookup | 1 | 0 | 0 | 1 | 0 |
| PC-ACC-08 Visitor management | 4 | 0 | 0 | 4 | 0 |
| PC-ACC-09 Queue management | 6 | 0 | 1 | 5 | 0 |
| RF-REV-01 Price list and charge capture | 4 | 0 | 4 | 0 | 0 |
| RF-REV-02 Patient accounts and billing | 8 | 0 | 7 | 1 | 0 |
| RF-REV-03 Billing rules and contracts | 2 | 0 | 1 | 1 | 0 |
| RF-REV-04 Cashier and receipts | 7 | 0 | 6 | 1 | 0 |
| RF-REV-05 Mobile money | 2 | 0 | 0 | 2 | 0 |
| RF-REV-06 Eligibility and pre-authorization | 4 | 0 | 0 | 4 | 0 |
| RF-REV-07 Claims | 4 | 0 | 0 | 4 | 0 |
| RF-REV-08 Denials and collections | 2 | 0 | 1 | 1 | 0 |
| RF-REV-09 Packages | 1 | 0 | 0 | 1 | 0 |
| RF-REV-10 Corporate and employer accounts | 2 | 0 | 2 | 0 | 0 |
| RF-REV-11 Charity, discounts and write-offs | 6 | 0 | 3 | 3 | 0 |

### Key findings

- **Registration is solid but basic.** Bahmni registers patients with auto-generated hospital numbers, extra IDs, estimated birth dates, photos, relationships, address hierarchy, and a printable registration card. It has no duplicate flagging, no biometrics, no consent records, and no offline mode.
- **Merging records is left to OpenMRS core.** Bahmni has no merge or duplicate-review screen of its own. Unmerge is not available.
- **Billing is a cash-pay retail model.** In Bahmni Standard, doctor orders (drugs, lab, radiology) flow automatically into Odoo as draft sale orders. Staff confirm them, invoice, and take payment. Bed days and visit fees are not captured automatically.
- **There is no insurance at all.** No payer records, eligibility checks, pre-authorization, claims, denials, insurer tariffs, or payer split. Six Elevate revenue modules (RF-REV-03, 05, 06, 07, 09 and most of RF-REV-10) have little or nothing.
- **Discounts exist, approvals do not.** Odoo sale orders take a fixed or percent discount, posted to a chosen "discount head" account, with a report by head. There are no approver limits, charity workflow, charity fund, or event waivers.
- **Lite and Standard bill differently.** Bahmni Standard uses Odoo 16 with Bahmni add-ons. Bahmni Lite uses Crater, a general small-business invoicing app (invoices, payments, estimates, taxes, multi-currency). The Crater code has no Bahmni-specific or hospital features.
- **No queue, referral, records-office, visitor, or coding modules.** Bahmni has patient lists by location and an appointments app with check-in and "missed" status, but no ticketing, calling screens, or referral tracking.
- **Offline is not supported** for registration or billing in the current code. The UI only shows a network-status indicator.

## 2. Coverage by module

Evidence paths are relative to the downloaded repos. "(OpenMRS core)" or "(Odoo core)" means the feature comes from the base platform that Bahmni ships, not from Bahmni code.

### PC-ACC-01 Registration and master patient index

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Find before registering | Partial | openmrs-module-bahmniapps/ui/app/registration/controllers/searchPatientController.js (search by name, ID, extra identifiers, address field, custom attributes such as phone, program attributes); ui/app/registration/services/patientService.js (calls `/patient/lucene`) | Search fields are configurable. Spelling-tolerant matching depends on the Lucene endpoint in bahmni-commons, not downloaded. No card scanning. Search is not enforced before "Create new". |
| Register a patient | Partial | ui/app/registration/views/newpatient.html (photo capture), ui/app/registration/views/dob.html (birthdate estimated), ui/app/registration/directives/patientRelationship.js | Full form with configurable fields and a second "visit" page. No biometrics (searched: biometric, fingerprint). No offline (searched: offline). No guardian consent. |
| Identify the patient | Partial | ui/app/registration/models/identifier.js (identifier sources with prefixes), ui/app/registration/controllers/createPatientController.js (duplicate-ID and ID-jump checks), ui/app/registration/services/registrationCardPrinter.js | Hospital numbers from the OpenMRS idgen module (OpenMRS core add-on). Extra identifiers allowed. Card print uses an implementer template. No wristband or barcode (searched: wristband, barcode). Format checks only via a custom `fieldValidation.js` config hook (ui/app/registration/initialization.js). No offline numbering. |
| Keep one record per person | Partial | No Bahmni code (searched: merge, duplicate, similar) | Patient merge exists in OpenMRS core (admin pages). No duplicate flagging, no side-by-side review in Bahmni, no unmerge. Packaging of the OpenMRS admin merge page not confirmed. |
| Complete and update records | Partial | ui/app/registration/controllers/editPatientController.js (logs EDIT_PATIENT_DETAILS); ui/app/admin/views/auditLog.html | Audit log records who edited a patient and when, not which field changed. No reason for correction. No list of incomplete records. |
| Link family members | Partial | ui/app/registration/views/patientRelationships.html; bahmni-core/admin/src/main/java/org/bahmni/module/admin/csv/persister/RelationshipPersister.java | Relationships to patients or providers (types set in OpenMRS). No household model. No "register newborn from mother" (searched: newborn, mother). |
| Record consent and preferences | No | Searched: consent, sms consent, preference | Could be approximated with configured person attributes. Registration SMS is sent to any patient with a phone number, with no consent check (bahmni-core/bahmnicore-api/.../events/eventListener/PatientSmsEventListener.java). |
| Record the payment category | Partial | bahmni-odoo-modules/bahmni_api_feed/models/order_save_service.py (uses the customer's pricelist); bahmni-odoo-modules/bahmni_sale/models/res_partner.py (patient attributes copied to Odoo) | A category can be a configured person attribute and an Odoo pricelist per customer (Standard only). No payer record or history. |

### PC-ACC-02 Patient appointments

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Book appointments | Partial | bahmni-docker/bahmni-lite/docker-compose.yml and bahmni-standard (service `appointments`); openmrs-module-bahmniapps/ui/app/i18n/appointments/locale_en.json (services, availability, max load, slots, walk-in, calendar and list views) | Appointments app is a separate repo, not downloaded. An `sms-service` container exists; whether it sends appointment reminders is not confirmed in this code. No patient self-view found. |
| Check in | Partial | ui/app/i18n/appointments/locale_en.json (Check-in, Undo Check-in, check-in time) | Check-in status exists. Whether it opens a visit or places the patient in a queue is not shown. |
| Follow up missed appointments | Partial | ui/app/i18n/appointments/locale_en.json ("Missed" status, status filter) | Missed status and filter exist. Automatic marking and a same-day follow-up list not confirmed. |
| Report on appointments | Unclear | bahmni-docker (services `reports`, `metabase`, `mart`) | Generic reporting stack exists. No appointment report definitions found in downloaded code. |

### PC-ACC-03 Referrals

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Refer out | Partial | ui/app/clinical/common/controllers/visitController.js (visit print); form builder `implementer-interface` in bahmni-docker | Only by configuring an observation form and printing. No referral object, urgency limits, or "decided not to refer". Searched: referral, refer. |
| Receive referrals | No | Searched: referral, ServiceRequest | Only lab "referred out" flags exist (ui/app/clinical/displaycontrols/investigationresults). |
| Refer within the hospital | No | Searched: referral; dispositions only cover admit/transfer/discharge | |
| Close the loop | No | Searched: referral, counter-referral | |
| Report on referrals | No | Searched: referral | |

### PC-ACC-04 Health information management

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Track paper charts | No | Searched: chart, folder, file tracking | |
| Release information | No | Searched: release, consent, disclosure | |
| Complete records | No | Searched: incomplete, unsigned | |
| Run the records office | No | Searched: records office, worklist | |
| Retain and destroy records | No | Searched: retention, destroy | Only form-draft cleanup exists (bahmni-core .../task/DiscardAllFormDraftsTask.java). |

### PC-ACC-05 Clinical coding

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Code records | No | Searched: icd, coding, coder | Doctors pick diagnoses from the concept dictionary at the point of care (ui/app/clinical/consultation/controllers/diagnosisController.js). Concepts can map to ICD-10 in OpenMRS core. No coder queue. |
| Query the doctor | No | Searched: query, coding | |
| Code deaths | Partial | ui/app/registration/views/patientDeathInformation.html (date and cause of death) | One coded cause only. No certificate chain or underlying-cause selection. |

### PC-ACC-06 Document scanning

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Scan documents | Partial | ui/app/document-upload/views/documentUpload.html (upload or camera "SCAN", per visit, by document type); bahmni-core .../service/PatientDocumentService.java | Files attach to a visit with a type. No scanner integration, barcode filing, or unmatched-page queue. |
| Flag missing documents | No | Searched: missing document | |

### PC-ACC-07 National ID and insurer lookup

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Verify membership | No | Searched: insurance, insurer, eligibility, coverage | There is a generic identifier-verification extension point (ui/app/registration/controllers/patientCommonController.js, `org.bahmni.registration.identifier`) that opens an external page to verify a national health ID and pull demographics. No insurer membership check. |

### PC-ACC-08 Visitor management

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Set visiting rules | No | Searched: visitor, visiting | |
| Issue visitor passes | No | Searched: visitor, pass | |
| Keep a visitor log | No | Searched: visitor | |
| Direct and inform families | No | Searched: visitor, family information | |

### PC-ACC-09 Queue management

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Join a queue | No | Searched: queue, token, ticket | Starting a visit at registration puts the patient on location-based lists, but there is no queue object or ticket. |
| Order the queue | No | Searched: queue, priority, triage | |
| Call patients | No | Searched: call, token, display | |
| Watch the queues | Partial | ui/app/common/patient-search/controllers/patientsListController.js (configurable patient-list tabs with counts); "Patient Queue" label in ui/app/i18n/clinical/locale_en.json | Lists are SQL-configured (for example active OPD patients). No waiting times or desk control. |
| Record how a patient leaves | No | Searched: left without, absent | Only "close visit" in registration. |
| Report waiting times | No | Searched: waiting time | |

### RF-REV-01 Price list and charge capture

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Keep the price list | Partial | bahmni-odoo-modules/bahmni_sale/models/shop.py (pricelist per shop); bahmni-odoo-modules/bahmni_purchase/models/price_markup_table.py | Standard: Odoo products, pricelists (date ranges in Odoo core), taxes, markup rules. Saleable concepts sync as products (openerp-atomfeed-service .../job/OpenERPSaleableFeedJob.java). No approval for price changes. Lite: Crater items with one price each (crater/app/Models/Item.php). |
| Capture charges | Partial | openerp-atomfeed-service .../worker/OpenERPSaleOrderEventWorker.java; bahmni-odoo-modules/bahmni_api_feed/models/order_save_service.py | Standard: drug, lab and radiology orders become draft sale orders automatically. Bed-assignment encounters are ignored, so no automatic bed days. No visit fee capture. Manual lines possible in Odoo. No offline. Lite: depends on `crater-atomfeed` (not downloaded). |
| Correct charges | Partial | bahmni_api_feed/models/order_save_service.py (`_unlink_sale_order_lines_and_remove_empty_orders` removes lines for stopped orders) | Cancelled orders drop from draft sale orders. Invoices reverse by credit note (Odoo core). No reason field required. |
| Check charge capture | Partial | bahmni_api_feed/models/order_save_service.py (`_get_product_ids` logs a warning and skips orders without a product) | Care is never blocked for a missing price. But skipped items only go to a log; no list of unpriced or unbilled care. |

### RF-REV-02 Patient accounts and billing

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Open patient accounts | Partial | bahmni_api_feed/models/order_save_service.py (one draft sale order per patient, shop and order type); bahmni_sale/models/sale_order.py (`care_setting` IPD/OPD, `provider_name`) | No account per visit or admission. Sale orders are grouped by shop, not by visit. |
| Split charges by payer | No | Searched: payer, insurance, coverage, split | An extension hook can set a different invoice partner for a whole order (openerp-atomfeed-service .../extension/SaleOrderParameterExtension.java). That is not a split. |
| Show the running bill | Partial | bahmni_sale/models/sale_order.py (draft sale orders accumulate lines; previous and total outstanding balance) | Quotation can be printed (Odoo core). A patient may have several draft orders, one per shop. No offline merge. |
| Take deposits and prepayments | Partial | bahmni-odoo-modules/bahmni_auto_payment_reconciliation/__manifest__.py (allocates a payment across open invoices) | Payments on account possible (Odoo core). No deposit receipts or prepayment rules. Nothing blocks care for payment, because orders flow regardless. |
| Produce the final bill | Partial | bahmni_sale/models/sale_order.py (`_create_invoices`, discount, round-off); bahmni_account/models/account_invoice.py | Itemized invoice from sale order. No completeness check, payer split, or discharge clearance. |
| Manage balances and plans | Partial | bahmni_sale/models/sale_order.py (`_calculate_balance` shows outstanding balance) | Payment terms in Odoo core. Follow-up reminders only in the optional `base_accounting_kit` (bahmni-odoo-modules/community_modules/base_accounting_kit/models/account_followup.py), copied into the image but not installed by default. |
| Apply adjustments | Partial | bahmni_sale/models/sale_order.py (`discount_type`, `discount_percentage`, `disc_acc_id`, `chargeable_amount`) | Fixed or percent discount per order. No approval, charity, or deceased-account handling. |
| Work the billing list | Partial | bahmni_sale/views/custom_filters.xml ("Today Quotations", "Yesterday Quotations", today's invoices) | Basic list filters. No discharge-awaiting-bill list. |

### RF-REV-03 Billing rules and contracts

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Apply payer rules | No | Searched: approval, payer rule, insurer | |
| Apply insurer tariffs | Partial | bahmni_api_feed/models/order_save_service.py (applies the customer's `property_product_pricelist`) | A pricelist per customer can model a tariff, with date ranges (Odoo core). No contract object. Standard only. |

### RF-REV-04 Cashier and receipts

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Find what is owed | Partial | bahmni_sale/models/sale_order.py (outstanding balance); bahmni_sale/views/custom_filters.xml | Cashier searches quotations by patient. No "pay before service first" ordering. |
| Take payment | Partial | bahmni_sale/models/sale_order.py (`validate_payment`, redirect to payment on confirm, `bahmni_sale/security/security_groups.xml`) | Cash and bank journals, partial payments, multi-currency (Odoo core). Mobile money and cards only as manually configured journals. Lite: Crater payments with payment methods and exchange rates (crater/app/Models/Payment.php, Invoice.php). |
| Issue receipts | Partial | bahmni_auto_payment_reconciliation/views/account_report.xml ("Receipt" and "Receipt Summary" PDF reports) | Numbered payments (Odoo core sequence). No payer breakdown, copy marking, or SMS receipt. |
| Correct payments | Partial | Odoo core payment cancel and credit notes; bahmni_customer_return (optional, not auto-installed) | No reason or approval workflow. No fraud record. |
| Close the shift | Partial | bahmni-odoo-modules/package/docker/odoo/Dockerfile (installs `point_of_sale`); bahmni_sale/models/pos.py | Odoo POS has cash-control sessions (Odoo core), linked to Bahmni shops. The hospital flow uses sale orders, not POS, so shift close for hospital charges is not shown. No deposit slip. |
| Reconcile receipts | Partial | bahmni_auto_payment_reconciliation (auto-allocates payments to invoices) | No receipt gap report or cross-device double-payment check. |
| Work offline | No | Searched: offline | |

### RF-REV-05 Mobile money

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Receive mobile money | No | Searched: mpesa, m-pesa, mobile money, gcash, orange money | |
| Reconcile mobile money | No | Same search | |

### RF-REV-06 Eligibility and pre-authorization

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Check insurance cover | No | Searched: insurance, coverage, eligibility, imis | |
| Get pre-authorization | No | Searched: preauth, pre-auth, authorization | |
| Track approvals before care | No | Same search | |
| Work offline | No | Searched: offline | |

### RF-REV-07 Claims

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Build claims | No | Searched: claim, insurance | |
| Submit claims | No | Same search | |
| Follow claims | No | Same search | |
| Work the claims list | No | Same search | |

### RF-REV-08 Denials and collections

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Work denials | No | Searched: denial, reject, claim | |
| Collect balances | Partial | community_modules/base_accounting_kit (aged partner report wizard, follow-up levels) | Optional add-on, not installed by default. Partial payments are Odoo core. No payment-promise tracking. |

### RF-REV-09 Packages

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Apply packages | No | Searched: package (only stock packaging hits), bundle, kit | |

### RF-REV-10 Corporate and employer accounts

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Bill employers | Partial | openerp-atomfeed-service .../extension/SaleOrderParameterExtension.java + bahmni_api_feed/models/order_save_service.py (`invoice_customer_id`); community_modules/base_accounting_kit/models/credit_limit.py | Orders can be invoiced to another partner only through a custom extension (none shipped). Credit-limit warning only in the optional add-on. No work-injury record. |
| Send employer statements | Partial | community_modules/base_accounting_kit (partner ledger, aged partner) | Optional add-on. No contract terms. |

### RF-REV-11 Charity, discounts and write-offs

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Recommend charity | No | Searched: charity, social worker, waiver | |
| Approve charity and discounts | Partial | bahmni_sale/models/sale_order.py (discount, discount head account); bahmni_sale/security/security_groups.xml ("Allow to set Chargeable amount" group) | A user group controls who can set the payable amount. No approver limits or reason. |
| Write off balances | Partial | Odoo core payment write-off on reconciliation | No proposal or approval step. |
| Waive for an event | No | Searched: waive, campaign, free clinic | |
| Watch the charity fund | No | Searched: charity, fund. `base_account_budget` (optional) is general budgeting | |
| Report charity | Partial | bahmni-odoo-modules/bahmni_reports/report/sale_discount_head_statement.py; bahmni_sale/report/report_discount_heads.xml | Discount totals by account head. No fairness analysis. |

## 3. Bahmni extras

Features in Bahmni's registration or billing that no Elevate capability covers.

| Feature | Evidence | Notes |
|---|---|---|
| Registration "second page" visit form | ui/app/registration/controllers/visitController.js, views/visit.html | Configurable observation form at registration (for example fees, vitals). |
| Start a typed visit from registration | ui/app/i18n/registration/locale_en.json ("Start {{visitType}} visit", "Close Visit") | Blocks a duplicate active visit at the same location. |
| Address hierarchy with top-down entry | ui/app/registration/services/addressHierarchyService.js, directives/topDownAddressFields.js | Also synced to Odoo villages (bahmni_address_mapping). |
| Local-language names | ui/app/i18n/registration/locale_en.json (name in local script labels) | Second name script. |
| Registration SMS | bahmni-core .../events/eventListener/PatientSmsEventListener.java | Global property `sms.enableRegistrationSMSAlert`. |
| External identifier lookup hook | ui/app/registration/controllers/patientCommonController.js | Iframe extension fills demographics from a national health ID service. |
| Bulk patient and relationship import | bahmni-core/admin/.../csv/persister/PatientPersister.java, RelationshipPersister.java; ui/app/admin/controllers/csvUploadController.js | CSV upload. |
| Audit log viewer | ui/app/admin/views/auditLog.html | Event-level user activity on patients. |
| Pharmacy dispensing through billing | bahmni_sale/models/sale_order.py (`validate_delivery`, batch and expiry selection); bahmni_sale/models/res_config_settings.py | Confirming a sale order can auto-deliver stock and auto-invoice. |
| Shop and order-type routing | bahmni_api_feed/models/order_type_shop_map.py, bahmni_sale/models/shop.py | Sends each order type to a shop, warehouse and pricelist. |
| Round-off on bills | bahmni_account/models/rounding_off.py | |
| Previous outstanding balance on each order | bahmni_sale/models/sale_order.py | |
| Price markup table | bahmni_purchase/models/price_markup_table.py | Sale price from cost plus markup. |
| Drug returns with refund | bahmni_customer_return | Optional, not auto-installed. |
| DHIS2 product code | bahmni_product/models/product.py (`dhis2_code`) | |
| Data migration from older ERP | openerp7_data_import, odoo10_data_import | |
| Crater estimates, recurring invoices, expenses (Lite) | crater/app/Models/Estimate.php, RecurringInvoice.php, Expense.php | Generic Crater features. |

## 4. Check in a running Bahmni

1. **Lite billing flow.** Does `crater-atomfeed` create Crater invoices from orders, or only customers? Its source was not downloaded.
2. **Patient search tolerance.** Does name search find misspellings and sound-alikes? The Lucene endpoint lives in bahmni-commons.
3. **Merge.** Is the OpenMRS admin "merge patients" page reachable in the shipped image? Who can use it?
4. **Appointments.** Do SMS reminders go out? Does check-in start a visit? Are missed appointments marked automatically? Are there appointment reports?
5. **Charge capture gaps.** Confirm that bed days and registration or consultation fees are not billed automatically, and see where skipped (unpriced) orders show up.
6. **Shift close.** Can cashiers use Odoo POS sessions for hospital charges, or only the sale order and payment screens?
7. **Optional Odoo add-ons.** Can `base_accounting_kit` (credit limits, follow-ups, aged balances) be installed cleanly alongside the Bahmni modules?
8. **Discount control.** Which roles can set discounts and chargeable amounts in the default configuration?

## 5. Method and limits

**Repos examined (latest commit in each shallow clone):**

| Repo | Commit | Date |
|---|---|---|
| openmrs-module-bahmniapps | 4bfcfdf | 2026-11-29 |
| bahmni-core | 11badeb | 2026-12-04 |
| bahmni-odoo-modules (Odoo 16) | f1691c9 | 2026-10-07 |
| openerp-atomfeed-service | 4aaae49 | 2026-12-03 |
| crater (Bahmni fork) | 8a11bcb | 2026-07-28 |
| bahmni-docker | 84b0559 | 2026-11-04 |
| odoo-modules (older Odoo 10 add-ons) | 4fbe199 | 2023-03-29, not used for findings |

**Method.** For each capability I searched folder names, code, and English locale files with grep and find, using the keywords listed in each row. I read the key controllers, models, manifests, and Docker files. I used `bahmni-docker` and the Odoo `Dockerfile` to tell what is packaged and installed by default. Nothing was run.

**Not examined.** OpenMRS core and Odoo core code (features credited to them come from general knowledge and are labeled). Also not downloaded: the appointments frontend and backend, bahmni-commons (patient Lucene search), default-config (shipped field and form settings), crater-atomfeed, sms-service, openmrs-module-ipd, and the OpenMRS distribution's module list. Implementer configuration can add fields, forms, and reports, so some "No" items could be partly built by configuration at a given site.

**Lite vs Standard.** Odoo billing (all RF-REV evidence from bahmni-odoo-modules and openerp-atomfeed-service) is in Bahmni Standard only. Bahmni Lite packages Crater plus `crater-atomfeed` instead. Registration, appointments, documents, and SMS are in both.

**Offline.** No offline support for registration or billing in current code. `ui/app/common/util/offlineStatusService.js` only shows network status. Searches for "offline" in registration, Odoo modules, and Crater found nothing else.
