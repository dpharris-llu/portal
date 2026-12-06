# Bahmni finance and accounting coverage against Elevate RF-FIN-01..18

Prepared 2026-12-06 from a read-only review of Bahmni source code. Yardstick: Elevate's Financial Management and Accounting catalog (18 modules, 51 capabilities).

Short names used in the Evidence column (all paths are relative to `bahmni-src/`):

- **DF**: `bahmni-odoo-modules/package/docker/odoo/Dockerfile`. This is the Bahmni Odoo 16 image. Its start command installs `sale_management, purchase, stock, point_of_sale, l10n_generic_coa` and the Bahmni modules `bahmni_account, bahmni_product, bahmni_api_feed, bahmni_stock, bahmni_purchase, bahmni_address_mapping, bahmni_sale, restful_api, bahmni_reports, bahmni_auto_payment_reconciliation`.
- **KIT**: `bahmni-odoo-modules/community_modules/base_accounting_kit`, the Cybrosys "Odoo 16 Full Accounting Kit" (LGPL-3). It is **shipped but not installed by default**.
- **BUD**: `bahmni-odoo-modules/community_modules/base_account_budget`, the Cybrosys "Budget Management for Odoo 16 Community". It is also **shipped but not installed by default**.
- **Core**: Odoo 16 Community `account` and related apps. These are described from general knowledge and labeled "(Odoo core, general knowledge)", because the Odoo core source was not downloaded.

---

## 1. Summary

### What Bahmni actually installs

- **Bahmni Standard** runs Odoo 16 Community (`FROM odoo:16.0` in DF; `bahmni/odoo-16` image in `bahmni-docker/bahmni-standard/docker-compose.yml`). The `account` app is pulled in as a dependency of `bahmni_account` (`'depends': ['account','account_payment','sale']`). The chart of accounts is Odoo's **generic chart** (`l10n_generic_coa` in DF). No Bahmni seed chart of accounts, journals, or fiscal-year data was found: `bahmni_seed_setup` holds address data only, and `bahmni_initializer` is not in the install list.
- **Odoo does not start by default.** `bahmni-docker/bahmni-standard/.env` sets `COMPOSE_PROFILES=emr`. Odoo runs only when the `odoo` or `bahmni-standard` profile is set.
- The **community accounting add-ons are optional**. `community_modules/README.md` says they "will be kept optional for the implementers to choose and install". DF puts them on the add-ons path but does not install them.
- **Bahmni Lite** has no Odoo. It uses **Crater** (`bahmni-docker/bahmni-lite/docker-compose.yml`: `crater-php`, `craterdb`, `crater-atomfeed`). Crater is an invoicing and expense app with no double-entry ledger.
- Bahmni's own Odoo add-ons cover **patient billing and pharmacy**: OpenMRS orders become sale orders, sale orders become invoices, discounts and round-off are applied, payments are taken and spread across open invoices, and receipts are printed. None of them adds GL, budget, asset, fund, payroll, or treasury features.

### Coverage counts (51 capabilities)

| Result | Count | Of which |
|---|---|---|
| Has | 3 | All from Odoo core, installed by default |
| Partial | 34 | 13 work with the default install; 12 need the optional KIT or BUD; 9 work only through general Odoo setup or another app that is not installed (Crater, `hr_expense`) |
| No | 14 | |
| Unclear | 0 | Several Partials still need checking in a running system (section 4) |

| Module | Caps | Has | Partial | No |
|---|---|---|---|---|
| RF-FIN-01 General ledger | 3 | 1 | 2 | 0 |
| RF-FIN-02 Accounts payable | 4 | 1 | 2 | 1 |
| RF-FIN-03 Accounts receivable (non-patient) | 3 | 0 | 2 | 1 |
| RF-FIN-04 Cash and bank | 3 | 0 | 3 | 0 |
| RF-FIN-05 Petty cash and expense claims | 2 | 0 | 2 | 0 |
| RF-FIN-06 Currencies | 2 | 1 | 1 | 0 |
| RF-FIN-07 Budgeting and forecasting | 5 | 0 | 3 | 2 |
| RF-FIN-08 Fixed assets | 3 | 0 | 2 | 1 |
| RF-FIN-09 Restricted and donor funds | 6 | 0 | 3 | 3 |
| RF-FIN-10 Grants | 2 | 0 | 1 | 1 |
| RF-FIN-11 Cost accounting | 2 | 0 | 2 | 0 |
| RF-FIN-12 Tax | 3 | 0 | 3 | 0 |
| RF-FIN-13 Payroll journal interface | 1 | 0 | 1 | 0 |
| RF-FIN-14 Treasury and loans | 2 | 0 | 0 | 2 |
| RF-FIN-15 Financial close | 1 | 0 | 1 | 0 |
| RF-FIN-16 Financial statements | 1 | 0 | 1 | 0 |
| RF-FIN-17 Denominational reporting | 2 | 0 | 0 | 2 |
| RF-FIN-18 Capital projects | 6 | 0 | 5 | 1 |
| **Total** | **51** | **3** | **34** | **14** |

### Key findings for a hospital finance product owner

1. **Bahmni is a billing front end on a general-purpose ERP, not a hospital finance system.** Everything beyond patient invoicing comes from stock Odoo 16 Community or from two optional third-party add-ons. No Bahmni code adds fund, grant, budget-control, treasury, payroll, close, or church reporting features.
2. **As installed by default, you get a ledger but few accounting reports.** Odoo 16 Community has the chart of accounts, journals, invoices, bills, payments, taxes, currencies, and analytic accounts. Balance sheet, profit and loss, trial balance, aged balances, tax report, assets, budgets, bank-statement import, the bank reconciliation screen, three-way match, follow-ups, and consolidation are **Enterprise-only** in Odoo 16. Bahmni ships Cybrosys add-ons (KIT, BUD) that restore most reports, plus assets, budgets, and lock dates, but an implementer must choose to install them.
3. **Possible double-entry integrity risk.** `bahmni_account/models/account_invoice.py` overrides Odoo's `_check_balanced` on `account.move`. The override still collects the unbalanced entries but no longer raises Odoo's error, so posting no longer appears to stop on entries where debits differ from credits. The same file's `action_post` resets the receivable line to "total minus discount plus round-off". We found no code that posts the discount to the chosen "Discount Account Head" (`disc_acc_id`), which appears only in a report query (`bahmni_sale/models/sale_order.py`, `total_discount_heads`). **Check the trial balance in a running system before trusting Bahmni's ledger.**
4. **Revenue capture from clinical activity is the real strength.** Orders flow from OpenMRS into Odoo sale orders through `odoo-connect` (`openerp-atomfeed-service`, `bahmni_api_feed`). Settings can auto-invoice, auto-deliver, and redirect the cashier to payment (`bahmni_sale/models/res_config_settings.py`). One payment can be spread across many open invoices (`bahmni_auto_payment_reconciliation`). These are useful patterns for Elevate's "post from operations". Bahmni has no insurer or claims logic in the Odoo layer: a search for "insur", "claim", and "payer" in the Odoo modules found nothing.
5. **Faith-based hospital needs are entirely absent.** Restricted and donor funds, pledges, endowments, grants reporting, capital projects, and denominational (union, division, General Conference) reports have no Bahmni code. Odoo analytic accounts and plans can tag transactions by fund or project, but nothing enforces fund terms, releases restrictions, or produces fund statements.
6. **Fixed assets and budgets exist only through the optional Cybrosys add-ons.** Assets support linear and degressive depreciation and disposal, with no location field. Budgets compare planned against actual by analytic account, but do not check commitments and have no versions. Both are third-party, single-vendor modules with no Bahmni tests.
7. **No external GL integration exists, but the pieces for one do.** We found no SunSystems or SunPlus reference, no journal export, and no accounting API: `restful_api` only receives sale orders, customers, and drugs, and only returns stock levels. An integration with SunPlus would use Odoo's standard XML-RPC/JSON-RPC API (Odoo core, general knowledge), or SQL reports. `bahmni-reports` already has an `ERPGeneric` SQL report type that runs against the Odoo database (the "Odoo Invoicing Summary" in `standard-config`). If Elevate keeps SunPlus as the ledger, the simplest Bahmni-like design is billing plus summarized daily journals pushed to SunPlus, with Odoo's GL left unused.
8. **Offline: none for finance.** Odoo and Crater are server web apps. Bahmni's offline config (`default-config/offline`) covers only EMR apps. Atom-feed sync is pull-based, so orders wait in OpenMRS until the sync service catches up (Bahmni architecture, general knowledge), but cashiering itself needs the Odoo server.

---

## 2. Capability tables

Legend for Partial notes: **[default]** works with Bahmni's default Odoo install. **[KIT]** or **[BUD]** needs the optional community add-on. **[config]** works only by configuring general Odoo features. **[other]** needs an app that is not installed (Crater, which ships only in Bahmni Lite, or Odoo `hr_expense`).

### RF-FIN-01 General ledger

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Keep the chart of accounts | Has | DF (`l10n_generic_coa`, `bahmni_account` → `account`); Odoo core, general knowledge | Odoo's generic chart, editable and importable from CSV or XLSX. No IFRS or church chart is seeded; no chart-of-accounts seed data was found in `bahmni_seed_setup` or `bahmni_initializer`. |
| Post journals | Partial [default] | `bahmni_account/models/account_invoice.py` (`_check_balanced` override); Odoo core, general knowledge | Odoo core has manual journal entries. In Community, the menus need the "Show Full Accounting Features" group; KIT `security/security.xml` adjusts that. **Bahmni's override appears to stop Odoo from rejecting unbalanced entries.** |
| Post from operations | Partial [default] | `bahmni_sale/models/sale_order.py` (`action_confirm`, `validate_payment`); `bahmni_sale/models/res_config_settings.py` | OpenMRS orders become sale orders, then invoices and payments that post to the ledger. Shop analytic account → invoice lines. Discounts and waivers are "discount heads" (`disc_acc_id`), but they may not post (finding 3). Nothing stops posting on an unknown account; Odoo falls back to default accounts (general knowledge). Charity is not modeled separately. |

### RF-FIN-02 Accounts payable

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Enter supplier invoices | Has | DF (`purchase`); `bahmni_purchase/models/purchase_order.py` | Odoo core, general knowledge: bills are created from purchase orders, and Odoo 16 blocks a duplicate vendor reference for the same supplier. |
| Match invoices | Partial [default] | DF (`purchase`, `stock`) | Odoo core, general knowledge: Community's bill control "on received quantities" compares bill, order, and receipt per line. The formal three-way match status (`account_3way_match`) is Enterprise. |
| Approve invoices | No | Searched "approv", "hold", "partial" in `bahmni_*` and KIT | Community has purchase-order approval above a set amount, but no bill approval or partial hold with a reason. |
| Pay suppliers | Partial [default] | KIT `__manifest__.py` (depends `account_check_printing`); `bahmni_auto_payment_reconciliation/models/account_payment.py` | Odoo core, general knowledge: register payments for several bills, print checks (`account_check_printing` is Community but installed only via KIT). Batch payments and SEPA bank files are Enterprise. No dual approval or retentions; returned payments are handled by hand. |

### RF-FIN-03 Accounts receivable (non-patient)

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Age balances | Partial [KIT] | KIT `report/report_aged_partner.py`, `wizard/aged_partner.py` | The aged partner balance is Enterprise in core Odoo 16; KIT adds it. No insurer or employer contracts in Bahmni's Odoo layer ("insur", "claim", "payer" not found). |
| Match payments | Partial [default] | `bahmni_auto_payment_reconciliation/models/account_payment.py` (outstanding and credit invoice lines) | Bahmni spreads a payment across open invoices and shows current and outstanding balances. Unapplied payments show as outstanding credits (Odoo core). Nothing flags bills marked paid but not received. |
| Value receivables | No | Searched "doubtful", "allowance", "provision", "bad debt" | Only a manual journal is possible. |

### RF-FIN-04 Cash and bank

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Hold cash | Partial [default] | DF (`point_of_sale`); `bahmni_sale/models/pos.py` | Odoo core, general knowledge: POS sessions count opening and closing cash and record cash in and out with a reason. Cashier sales default to a cash journal (`validate_payment`). No two-signature control. |
| Load bank statements | Partial [default] | Odoo core, general knowledge; KIT `report/account_bank_book.py` | Statement lines are entered by hand in Community; CSV, OFX, and CAMT import and bank sync are Enterprise. The journal dashboard shows balances in each journal's currency. KIT adds bank and cash books. |
| Reconcile the bank | Partial [default] | Odoo core, general knowledge; KIT `static/src/xml/template.xml` (dashboard "Unreconciled items" only) | Odoo 16's bank reconciliation screen is Enterprise (`account_accountant`). KIT's description promises a "Reconciliation Widget", but this copy has none. No preparer or checker sign-off. |

### RF-FIN-05 Petty cash and expense claims

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Manage petty cash | Partial [config] | Searched "petty", "float", "imprest": none | A separate cash journal shows the float balance (Odoo core). No low-balance top-up request. |
| Claim expenses | Partial [other] | `crater/app/Http/Controllers/V1/Admin/Expense/UploadReceiptController.php`; DF (no `hr_expense`) | Crater (Lite only) records expenses with receipts. Odoo `hr_expense` (Community) is not installed. Neither enforces "receipt required above a set amount" (Crater: from code; Odoo: general knowledge). |

### RF-FIN-06 Currencies

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Set currencies | Has | DF (`account`); `crater/app/Models/ExchangeRateProvider.php` | Odoo core, general knowledge: company currency plus foreign currencies with manual rates. Automatic rate updates (`currency_rate_live`) are Enterprise. Crater has exchange-rate providers. |
| Revalue balances | Partial [default] | Odoo core, general knowledge; searched "revaluat", "unrealized" in Bahmni and KIT: none | Only realized exchange gains and losses, posted when items are reconciled. Month-end revaluation of open balances is Enterprise in Odoo 16. |

### RF-FIN-07 Budgeting and forecasting

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Prepare the budget | Partial [BUD] | BUD `models/account_budget.py` (`budget.budget`, `budget.lines`) | Budget lines by budgetary position (group of accounts) and analytic account, with date ranges. Monthly phasing means entering one line per month. No department requests, staff-cost builder, or income by payer. `account_budget` is Enterprise in core Odoo 16. |
| Approve budget versions | Partial [BUD] | BUD `models/account_budget.py` (states draft, confirmed, validated, done) | Workflow states only. No version comparison or board approval record. |
| Control spending | No | Searched BUD and `bahmni_purchase` for commitment and budget checks | "Practical amount" uses posted analytic lines only; purchase orders are not checked against budget. |
| Forecast the year | No | Searched "forecast" (only stock forecast in `bahmni_stock`) | |
| Report budget against actual | Partial [BUD] | BUD `budget.lines` (planned, practical, theoretical, achievement) | No prior-year comparison and no funder layout. |

### RF-FIN-08 Fixed asset accounting

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Register assets | Partial [KIT] | KIT `models/account_asset.py`; `models/product_template.py` (`asset_category_id`) | Asset categories with useful life; assets created from vendor bill lines. No location field (searched "location" in the asset model). `account_asset` is Enterprise in core Odoo 16. |
| Run depreciation | Partial [KIT] | KIT `models/account_asset.py` (`compute_depreciation_board`, `_get_disposal_moves`); `wizard/asset_depreciation_confirmation_wizard.py` | Linear or degressive, prorata, disposal entries. No IAS 16 revaluation model. |
| Plan replacements | No | Searched "replacement" | No link from assets to budget. |

### RF-FIN-09 Restricted and donor funds

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Hold funds | Partial [config] | Searched "fund", "donor", "restrict", "endow": none; Odoo core analytic plans, general knowledge | An analytic account per fund can tag transactions. There are no fields for purpose, terms, or restriction class. |
| Receive gifts and pledges | No | Same search | |
| Spend from a fund | No | Same search | No enforcement of fund terms, no automatic release, no control of borrowing between funds. |
| Watch fund balances | Partial [config] | Odoo core analytic reporting, general knowledge; BUD per analytic account | Balance per analytic account. No commitments or spending rate. |
| Report on funds | Partial [config] | Odoo core analytic plans, general knowledge | Analytic plan hierarchy can roll funds up. No donor fund statements. |
| Keep endowments | No | Same search | |

### RF-FIN-10 Grants

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Track grant spending | Partial [BUD] | BUD `budget.lines` (`analytic_account_id`) | Use one analytic account and budget per grant. |
| Report to funders | No | Searched "grant", "funder", "donor" across `bahmni-odoo-modules`, `crater/app` | The only report type that reaches both clinical and ERP data is `bahmni-reports` ERPGeneric SQL, which needs custom SQL. |

### RF-FIN-11 Cost accounting

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Charge costs to cost centers | Partial [default] | `bahmni_sale/models/shop.py` (`project_id` analytic account); `bahmni_sale/models/sale_order_line.py` (analytic distribution) | Revenue is tagged by shop's analytic account. Stock issues to departments are not charged to analytic accounts by Bahmni. Fuel and event costs: no. |
| Analyze costs | Partial [default] | `bahmni_sale/report/sale_report.xml`; Odoo core sales and analytic analysis, general knowledge | Income by customer or shop is possible. No payer dimension, no patient-day allocation of support costs. |

### RF-FIN-12 Tax

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Issue tax receipts | Partial [default] | `bahmni_auto_payment_reconciliation/views/account_report.xml` (Receipt, Receipt Summary); Odoo core taxes | Taxes on invoices plus printed receipts. No tax-authority receipt rules or electronic submission; only `l10n_generic_coa` is installed, not a country localization. |
| Withhold tax | Partial [config] | Searched "withhold": none | Odoo core, general knowledge: a negative tax on bills can withhold. No certificates. |
| Record statutory liabilities | Partial [config] | KIT `report/report_tax.py` (tax report) | Tax liabilities post through tax accounts (Odoo core). Insurance and pension contributions only through manual journals. The tax report is Enterprise in core and comes from KIT. |

### RF-FIN-13 Payroll journal interface

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Import payroll totals | Partial [config] | Searched "payroll", "salary": none; DF (no `hr` apps) | Only Odoo's generic CSV/XLSX import of journal entries (Odoo core, general knowledge). No mapping by department and account. |

### RF-FIN-14 Treasury and loans

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Forecast cash | No | Searched "cash forecast", "treasury"; KIT `report/cash_flow_report.py` is historical only | |
| Manage borrowing | No | Searched "loan", "overdraft", "borrow": none | |

### RF-FIN-15 Financial close

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Close the month | Partial [KIT] | KIT `wizard/account_lock_date.py` (`period_lock_date`, `fiscalyear_lock_date`); KIT `models/recurring_payments.py` | Lock dates and recurring entries for standing accruals. Odoo core has lock-date fields and an accrual-entry wizard on orders (general knowledge; check in a running system). No checklist or close sign-off. |

### RF-FIN-16 Financial statements and management accounts

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Produce financial statements | Partial [KIT] | KIT `data/account_financial_report_data.xml` (P&L, Balance Sheet); `report/report_trial_balance.py`, `report/cash_flow_report.py`, `report/general_ledger_report.py` | PDF statements from KIT. Core Odoo 16 Community has none (Enterprise `account_reports`). Stock valuation is Odoo core (`stock_account`, general knowledge). No consolidation (Enterprise). Spreadsheet export only through list-view export (core). Also `standard-config/openmrs/apps/reports/reports.json` ("Odoo Invoicing Summary"). |

### RF-FIN-17 Denominational reporting

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Produce church reports | No | Searched "church", "denomination", "tithe", "appropriation", "conference", "union" in all Bahmni repos | |
| Keep a reporting calendar | No | Same search; searched "calendar", "due" in reports | |

### RF-FIN-18 Capital projects and construction in progress

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Approve capital projects | No | Searched "capital", "project", "construction", "CIP": only analytic `project_id` on shop | |
| Plan the project budget | Partial [BUD] | BUD `budget.lines` (`analytic_account_id`) | Budget per project analytic account. No funding plan or milestones. |
| Commit spending | Partial [default] | DF (`purchase`); `bahmni_purchase/models/purchase_order.py` | Purchase orders act as commitments, with Odoo core purchase-order approval (general knowledge). No check against available money, tenders, contracts, or variations. |
| Record project costs | Partial [config] | Odoo core analytic distribution on bills, general knowledge | Costs can go to a construction-in-progress account plus a project analytic account. No contractor certificates or retention. |
| Report on projects | Partial [BUD] | BUD planned against practical per analytic account | No commitments or funding gaps. |
| Capitalize and close | Partial [KIT] | KIT `models/account_asset.py` | Assets created from bills or by hand. Moving construction-in-progress to assets is a manual journal. No retention release or final account. |

---

## 3. Bahmni finance extras not covered by any Elevate capability

| Extra | Evidence | Comment |
|---|---|---|
| Bill-level discount with a "Discount Account Head" (fixed or %) and Discount Head Statement report | `bahmni_sale/models/sale_order.py`; `bahmni_reports/report/sale_discount_head_statement.py` | Close to Elevate's waivers and charity, but see the posting concern in finding 3. |
| Round-off of bill totals to a company setting | `bahmni_account/models/rounding_off.py`, `res_company.py` (`round_off_by`) | Useful for cash-heavy sites. |
| Payment spread across all open invoices of a patient, with receipt and receipt summary (cashier name) | `bahmni_auto_payment_reconciliation/models/account_payment.py`, `views/account_report.xml` | Patient-side cashiering. |
| Auto invoice, auto delivery, and redirect to payment on order confirmation; outstanding balance shown on the order | `bahmni_sale/models/res_config_settings.py`, `sale_order.py` (`total_outstanding_balance`) | |
| Sale price markup table driven by cost price | `bahmni_purchase/models/price_markup_table.py` | Pharmacy pricing. |
| Purchase registers, vendor price comparison, purchase returns, discount statements (XLSX/PDF) | `bahmni_reports/report/*` | |
| Credit limit, post-dated checks (PDC), customer follow-ups, recurring entries, multiple invoice layouts, day, cash, and bank books, accounting dashboard | KIT `models/credit_limit.py`, `data/account_pdc_data.xml`, `models/account_followup.py`, `models/recurring_payments.py`, `report/account_day_book.py` | Optional. |
| Deferred revenue recognition | KIT `models/product_template.py` (`deferred_revenue_category_id`) | Optional. |
| SQL reports against the Odoo database from the Bahmni reports app | `bahmni-reports/src/main/java/org/bahmni/reports/template/ERPSqlReportTemplate.java`; `standard-config/openmrs/apps/reports/reports.json` | A simple route for extracts to an external ledger. |
| Crater (Bahmni Lite): invoices, estimates, recurring invoices, expenses with receipts, profit and loss, tax summary, exchange rates | `crater/app/Http/Controllers/V1/Admin/Report/`, `crater/app/Models/` | No ledger. Synced from OpenMRS by `crater-atomfeed`. |
| Data migration from OpenERP 7 and Odoo 10 | `bahmni-odoo-modules/odoo10_data_import/models/models.py` | Masters only (customers, suppliers, products, units). No balances or history. |

---

## 4. Check in a running Bahmni

1. Which modules are actually installed (Apps → Installed). In particular, check whether `base_accounting_kit` and `base_account_budget` were added by the implementer, and whether `stock_account` is present (it auto-installs, general knowledge).
2. Post a patient invoice with a discount and a round-off. Open the journal entry and confirm that debits equal credits and that the discount reaches the Discount Account Head. Then run a trial balance (with KIT). Also try saving an unbalanced manual journal entry.
3. Whether "Show Full Accounting Features" is on for finance users, and which accounting menus they see.
4. Bank: whether statement lines can be matched to payments without Enterprise, and how KIT's dashboard counts unreconciled items.
5. Lock dates: whether posting into a locked period is refused, both from the cashier flow and from sync.
6. Currencies: whether foreign-currency journals and rates are set up, and what happens on month-end without revaluation.
7. Analytic: whether shop analytic accounts flow to invoice lines and whether stock issues to wards carry any analytic tag.
8. POS: whether sites use POS cash control or only the sale-order cashier flow.
9. Odoo external API (XML-RPC/JSON-RPC) access for an integration user. Test reading `account.move.line` by date range for a SunPlus export.
10. Behavior during a network outage between OpenMRS and Odoo (sync backlog, duplicate orders, failed events in the `bahmni_api_feed` event records view).

---

## 5. Method and limits

**Repositories read** (last commit date from `git log -1`):

| Repo | Last commit |
|---|---|
| bahmni-odoo-modules (Odoo 16; README says "under development"; `package/.appversion` 1.1.0) | 2026-10-07 |
| bahmni-docker | 2026-11-04 |
| crater (Bahmni fork) | 2026-07-28 |
| openerp-atomfeed-service (odoo-connect) | 2026-12-03 |
| bahmni-reports | 2026-12-02 |
| standard-config | 2026-11-27 |
| default-config | 2026-05-26 |
| odoo-modules (legacy Odoo 10 add-ons, superseded) | 2023-03-29 |

**Method.** We established the install set from DF's start command, `community_modules/README.md`, and the bahmni-docker compose and `.env` files. We then read the manifests, models, wizards, reports, and views of every Bahmni and community module, and searched the code (`*.py`, `*.xml`, `*.csv`, and for Crater `*.php`) for: journal, chart of accounts, fiscal year, lock date, payable, vendor bill, three-way match, payment, bank statement, reconcile, petty cash, expense, currency, exchange rate, revaluation, budget, asset, depreciation, analytic, cost center, tax, withholding, payroll, loan, close, trial balance, balance sheet, profit and loss, cash flow, consolidation, fund, donor, grant, restricted, endowment, church, denomination, tithe, appropriation, project, construction, insurance, claim, SunSystems/SunPlus. No code was run, nothing was modified, and nothing was committed.

**Odoo core and the Enterprise boundary.** Odoo 16 core source was not available. Statements labeled "(Odoo core, general knowledge)" describe standard Odoo 16 **Community**. The evidence for them is that the relevant app is installed by DF. In Odoo 16 the following are **Enterprise-only** and not available to Bahmni: financial reports (`account_reports`: P&L, balance sheet, aged balances, tax report, unrealized currency revaluation), the bank reconciliation screen and accountant features (`account_accountant`), bank statement import and online sync, assets (`account_asset`), budgets (`account_budget`), three-way match (`account_3way_match`), follow-ups, batch payments and SEPA, consolidation, automatic currency rates, and payroll. KIT and BUD (Cybrosys, LGPL-3, third-party) replace the reports, assets, budgets, lock dates, and follow-ups, but they are optional and untested by Bahmni. Details of Odoo behavior (duplicate vendor reference check, accrual wizard, check printing as Community) should be confirmed in a running instance.

**Other limits.** Database images (`bahmni/odoo-16-db:1.0.0-standard`) and implementer configurations may add modules or data that the source does not show. The EMR side (OpenMRS, IPD) was not reviewed for billing beyond what reaches Odoo or Crater.
