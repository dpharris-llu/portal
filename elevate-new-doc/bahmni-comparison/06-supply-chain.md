# Bahmni vs. Elevate supply chain (IO-SUP-01..09): coverage report

Yardstick: `elevate-sup.md` (9 modules, 33 capabilities). Bahmni source read from `scratchpad/bahmni-src/` (read-only; nothing was run). Paths below are relative to that folder.

## 1. Summary

**Overall (33 capabilities): Has 4 · Partial 22 · No 7 · Unclear 0**

| Module | Caps | Has | Partial | No | Unclear |
|---|---|---|---|---|---|
| IO-SUP-01 Item master | 1 | 0 | 1 | 0 | 0 |
| IO-SUP-02 Inventory and stores | 7 | 0 | 6 | 1 | 0 |
| IO-SUP-03 Requisitions and distribution | 6 | 2 | 4 | 0 | 0 |
| IO-SUP-04 Purchasing | 4 | 1 | 3 | 0 | 0 |
| IO-SUP-05 Suppliers | 3 | 0 | 2 | 1 | 0 |
| IO-SUP-06 Tenders and supply contracts | 2 | 0 | 1 | 1 | 0 |
| IO-SUP-07 Expiry and recalls | 4 | 1 | 3 | 0 | 0 |
| IO-SUP-08 Donated goods | 3 | 0 | 2 | 1 | 0 |
| IO-SUP-09 Demand forecasting | 3 | 0 | 1 | 2 | 0 |

Many "Partial" ratings mean "standard Odoo 16 Community can do most of it if someone configures it." Bahmni does not add hospital-specific workflow on top for those areas.

**Key findings for a hospital supply-chain product owner**

1. **Bahmni's supply chain is Odoo 16 Community, only in Bahmni Standard.** The Odoo image installs `stock`, `purchase`, `sale_management`, `point_of_sale` and accounting, plus Bahmni add-ons. `product_expiry` comes in as a dependency. Bahmni Lite has no stock module; its billing app (Crater) has only items and units. No other stores app is in the Docker stack.
2. **The pharmacy is strong; the wider hospital stores are not.** Bahmni adds batch-level cost, sale price and maximum retail price (MRP). It adds a markup table, earliest-expiry batch choice when billing a drug order, a warning when received stock expires within 30 days, and checks on batch quantity for transfers. It also adds about 10 Excel/PDF registers: stock statement, expiry register, expired list, reorder list, vendor price comparison, purchase and return registers, and location-wise movement. The setup assumes one "Pharmacy" shop.
3. **Wards cannot ask for supplies.** No Bahmni or OpenMRS screen lets a ward or theater request supplies, see what is coming, or confirm receipt. A ward needs an Odoo login, and Odoo internal transfers and min/max resupply rules have to be set up. Clinicians' drug orders do flow into Odoo as sale orders and take stock out at a mapped location.
4. **Purchasing is standard Odoo: RFQ, purchase order, receipt and vendor bill.** It has one amount-based approval step. Tenders (`purchase_requisition`, Community) are **not installed**. Bids, scoring, committee records, formulary checks and supplier licenses are all missing.
5. **Expiry is Bahmni's best area.** It has aging buckets (30, 60 and 90 days), an expired-stock list with value, and dispensing that skips expired batches. The batch is stored on the patient's bill line, so you can trace a batch to a patient. There is **no recall workflow**: no one-step quarantine, patient contact list or regulator report. Destruction is plain Odoo scrap with no witness record.
6. **Bahmni has no donations, program stock or forecasting.** Nothing handles donor goods, program stock separation or program order formats. A DHIS2 stock export exists only in the legacy Odoo 10 add-ons. The Odoo 16 add-ons keep the `dhis2_code` fields but have no export. Nothing forecasts use. Reorder suggestions come only from fixed min/max rules. A "batch future forecast" report is in the code but switched off.
7. **No offline stock work.** Odoo's back office needs a live server. Only Odoo Point of Sale (sales) has a Community offline mode. Bahmni's offline configuration covers patient registration only.
8. **Lab stock is switched off.** OpenELIS has its own test-kit inventory, with lot, expiry and receipt records. Bahmni's OpenELIS setup deletes that menu, so lab reagents would have to be managed in Odoo.

## 2. Coverage by module

Evidence labeled "(Odoo core, general knowledge)" is standard Odoo 16 Community behavior. Odoo core source was not downloaded. For those rows, the Bahmni path shows that the app is installed. Paths starting `bahmni-odoo-modules/` are the Odoo 16 add-ons.

The main install evidence is `bahmni-odoo-modules/package/docker/odoo/Dockerfile`, whose install list (`-i`) includes `sale_management,purchase,stock,point_of_sale,l10n_generic_coa` and Bahmni modules. `bahmni_product/__manifest__.py` depends on `product_expiry`. Odoo installs `purchase_stock` and `stock_account` automatically once purchase, stock and accounting are present (Odoo core, general knowledge).

### IO-SUP-01 Item master

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Add items with approval | Partial | `bahmni_api_feed/models/drug_data_service.py` (drugs and categories synced from OpenMRS into Odoo products); `bahmni_initializer/data/uom_seed.xml`, `bahmni_product/data/product_category.xml` | One catalog is shared by clinical, stock and billing: drugs, lab tests and radiology tests come from OpenMRS by feed. Odoo handles units of measure and purchase units, i.e. pack sizes (Odoo core, general knowledge). **No approval step** for new items; product creation is controlled by Odoo access rights only. Searched: approv, state, validate in `bahmni_product`. |

### IO-SUP-02 Inventory and stores

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Keep stock records | Partial | Odoo stock quantities by location, scrap and done moves that can't be edited (Odoo core, general knowledge); `bahmni_reports/report/stock_report.py` (opening, purchase, return, inward, adjustment, issue, closing) | Records quantities by store and keeps corrections in the audit trail. Waste goes through scrap. Min/max levels come from reordering rules (core). **No cold-chain fields.** Searched: cold, temperature, fridge. |
| Manage department stores | Partial | Multi-warehouse and locations (Odoo core, general knowledge); `bahmni_api_feed/models/order_type_shop_map.py`, `package/resources/data/order_type.xml` (OpenMRS location "General Ward" mapped to stock location) | Departments can be modeled as Odoo locations, and drug orders draw from the mapped location. The seed data has a single "Pharmacy" shop (`package/resources/data/sale_shop.xml`). Departments have no stock view inside Bahmni EMR. |
| Count stock | Partial | Odoo 16 Physical Inventory (counted quantity, apply, request a count) (Odoo core, general knowledge); adjustments appear in `bahmni_reports/report/stock_report.py` | **No blind count mode and no approval of large adjustments.** Searched: blind, count, adjust, threshold in Bahmni add-ons. |
| Track implants | Partial | Lot and serial tracking (Odoo core, general knowledge); `bahmni_sale/models/sale_order_line.py` (`lot_id` on the patient bill line) | Serials can be tracked, and a batch is linked to the patient through the bill. **No implant record and no link to theater.** Searched: implant, consumable in `openmrs-module-operationtheater`, `ui/app/ot`, IPD. |
| Value stock | Partial | `stock_report.py` ("Total Value" per movement column); `stock_account` valuation (Odoo core, general knowledge) | Values for stock issued and received appear in the stock statement. Posting to the ledger needs automated valuation set per product category; by default valuation is periodic. |
| Work offline | No | `default-config/offline/openmrs/apps/registration/app.json` (only offline configuration) | Odoo back office needs a live server. Only Odoo Point of Sale (sales) has an offline mode (core). Searched: offline in `bahmni-odoo-modules`, `default-config/offline`. |
| Forecast stock by batch | Partial | `bahmni_stock/models/stock_production_lot.py` (`stock_forecast` per lot); `bahmni_stock/report/batch_stock_future_forecast.py` | The batch forecast report is **switched off**: its import is commented out in `bahmni_stock/report/__init__.py` and its view is not in the manifest. The expiry register shows what expires in 30, 60 or 90 days, but not "expires before use", which would need use rates. |

### IO-SUP-03 Requisitions and distribution

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Request supplies | Partial | Reordering rules with resupply-from-warehouse routes, and transfer priority (Odoo core, general knowledge) | **No requisition or indent app.** Odoo Community has no internal request form, and `purchase_requisition` is about tenders, not ward requests. No urgent/one-patient flags and no check against usual use. Searched: requisition, indent, request, par in all repos. |
| Issue supplies | Partial | `bahmni_sale/models/sale_order_line.py` (batch chosen in `expiration_date asc` order); `bahmni_stock/models/stock_picking.py` (`validate_batch_quantity_for_internal_transfer`); FEFO removal and backorders from `product_expiry` (Odoo core, general knowledge) | Issues by batch, earliest expiry first, and allows part issues. **The person receiving is not recorded.** |
| Move stock between stores | Has | `bahmni_stock/models/stock_picking.py` (batch check on internal transfers); `bahmni_reports/report/location_wise_drug_movement.py` | Internal transfers are core Odoo. Bahmni adds batch checks and a movement register by location. Oxygen and after-hours cupboards are just locations. |
| Receive on the ward | Partial | Two-step resupply through a transit location (Odoo core, general knowledge) | Only by configuration in Odoo. **No ward receipt screen in Bahmni EMR or IPD.** Searched: stock, supply, receive in `openmrs-module-ipd*`, `ui/app/adt`, micro-frontends. |
| Record supplies used | Has | `bahmni_api_feed/models/order_save_service.py` (drug orders become sale orders at the shop location, using non-expired batches); `bahmni_sale/models/sale_order_line.py` (price from batch or price list) | Dispensed items leave stock and are charged to the patient. Ward consumables not ordered as drugs need manual sale orders. |
| Report on use | Partial | `stock_report.py` (issue quantity and value per location and period); `location_wise_drug_movement.py` | Use and cost by location exist. **No request-to-delivery time** because there are no requests. |

### IO-SUP-04 Purchasing

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Raise orders | Partial | Reordering rules create RFQs automatically (Odoo core, general knowledge); `bahmni_reports/report/product_reorder_list.py` (reads `stock.warehouse.orderpoint`) | Low-stock warnings can become purchase orders. Approved requests and work orders can't, because they don't exist. |
| Approve orders | Partial | Purchase "Order Approval" setting with a minimum amount (Odoo core, general knowledge); `purchase` in Dockerfile install list | One amount-based approval level only. **No approval routing and no emergency-purchase record.** Searched: approv, emergency in `bahmni_purchase`. |
| Receive goods | Partial | `bahmni_stock/models/stock_move_line.py` (cost, sale price, MRP and expiry per line; `is_lot_expiring_soon` < 30 days); `bahmni_stock/wizard/stock_picking_validate_wizard.py` (confirm screen) | Line-by-line receipt against the purchase order, with a short-expiry warning. **No offline receipt.** |
| Compare supplier prices | Has | `bahmni_reports/report/vendor_price_comparison_list.py`; `purchase_order_register.py`, `purchase_return_register.py` | Matches the capability directly. This capability came from an earlier Bahmni comparison. |

### IO-SUP-05 Suppliers

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Keep supplier records | Partial | Vendor contacts with tax ID, payment terms and bank accounts (Odoo core, general knowledge); `bahmni_product/models/res_partner.py` (manufacturer flag), `product_supplierinfo.py` | **No license or registration fields and no separation of duties** beyond Odoo user groups. Searched: licen, permit, registration. |
| Prevent supplier fraud | No | Searched: bank, fraud, verify in `bahmni-odoo-modules` | No independent check of bank-detail changes and no fraud log. Odoo core may have a "trusted account" toggle on bank accounts; check that in a running system. |
| Measure supplier performance | Partial | Vendor on-time delivery rate in `purchase_stock` (Odoo core, general knowledge); `purchase_order_inward_list.py` | On-time rate only. **No completeness or damage reporting and no record of agreements.** |

### IO-SUP-06 Tenders and supply contracts

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Run tenders | Partial | `purchase_requisition` (Community: calls for tenders, blanket orders, alternative RFQs) is **not** in the Dockerfile install list and no Bahmni module depends on it | It could be installed, but it would only record bids as RFQs. **No scores, committee decision or member declarations.** Searched: requisition, tender, agreement, bid in all repos. |
| Evaluate offers | No | Searched: formulary, quality, tender in `bahmni-odoo-modules`, `bahmni-core` | Quality is an Enterprise app, and it would not check offers against a formulary anyway. |

### IO-SUP-07 Expiry and recalls

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Watch expiry | Partial | `bahmni_reports/report/product_expiration_register.py` (expired, 30, 60, 90 and 91+ days); `expired_product_list.py` (expired stock by location with value); `bahmni_stock/models/product_inventory_service.py` (expired batches excluded) | Shows soon-to-expire stock and values the losses, and stock can be returned to the vendor. Dispensing skips expired batches, but other transfers only warn (core `product_expiry`). Also, `expired_product_list.py` hard-codes India time (+5:30). |
| Recall a batch | Partial | Batch-to-patient link via `bahmni_sale/models/sale_order_line.py` (`lot_id`) | You can find the patients by hand. **No one-step quarantine, patient contact or regulator report.** Searched: recall, quarantine, hold, block. |
| Trace batches | Has | Lot traceability report, upstream and downstream (Odoo core, general knowledge); `sale_order_line.py` `lot_id`; `location_wise_drug_movement.py` (batch column) | Tracks batch movement from receipt through transfers to the patient's bill. |
| Write off and destroy stock | Partial | Scrap orders (Odoo core, general knowledge); `expired_product_list.py`; optional `community_modules/stock_picking_filter_lot/views/stock_scrap_view.xml` (not installed) | Expired stock can be listed and scrapped. **No witnessed-destruction record.** Searched: destroy, destruction, witness. |

### IO-SUP-08 Donated goods

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Accept donations | No | Searched: donat, donor, gift, offer in all repos | No feature for offering or deciding on donations. |
| Receive donated goods | Partial | Odoo stock "Consignment" owner on stock and zero-price receipts (Odoo core, general knowledge) | Only by configuration. **No donor, value or condition fields and no separate accounting.** |
| Manage program stock | Partial | `bahmni_product/models/product.py`, `bahmni_api_feed/models/res_company.py` (`dhis2_code` fields); legacy `odoo-modules/bahmni_atom_feed/wizard/stock_location_product_dhis2.py` (Odoo 10 only) | Program stock can be kept apart by warehouse or owner (core). The DHIS2 stock export exists only in the legacy Odoo 10 add-ons, not in Odoo 16. No program order formats. |

### IO-SUP-09 Demand forecasting

| Capability | Bahmni | Evidence | Notes |
|---|---|---|---|
| Forecast use | No | Searched: forecast, consumption, AMC, days of stock in all repos | Odoo "Forecasted" quantity is on-hand plus incoming minus outgoing, not a forecast of use. Enterprise Master Production Schedule (MPS) is for manufacturing. |
| Suggest orders | Partial | `bahmni_reports/report/product_reorder_list.py` ("Order To Be Placed", `qty_to_order`); Odoo Replenishment screen (Odoo core, general knowledge) | Suggestions come from fixed min/max rules only. **They don't use consumption or unmet demand.** |
| Plan purchases | No | `community_modules/base_account_budget` (bundled, **not installed**, accounting budgets only) | No purchase plan from a forecast and no comparison with the budget. |

## 3. Bahmni extras (supply-chain features with no Elevate capability)

- **Batch-level pricing:** cost, sale price and MRP on every batch, with a check that sale price does not exceed MRP (`bahmni_stock/models/stock_move_line.py`, `stock_production_lot.py`).
- **Markup table:** sale price is calculated from cost by price band (`bahmni_purchase/models/price_markup_table.py`). A setting updates product and vendor prices when a purchase order is confirmed (`bahmni_purchase/models/purchase_order.py`, `res_config_settings.py`).
- **Manufacturer tracking:** on products, vendor price lines and purchase order lines (`bahmni_product/models/product.py`, `bahmni_purchase/models/purchase_order_line.py`).
- **Stock visible to prescribers:** Odoo `/api/get-available-stocks` (`restful_api/controllers/product_inventory_controller.py`) returns non-expired batches, earliest expiry first. OpenMRS passes it through as `/rest/v1/availableStocks` (`bahmni-core/.../controller/InventoryStockController.java`, Dec 2026). No consuming screen was found in the frontends downloaded here.
- **Drug-order to pharmacy bill:** OpenMRS orders map to a shop and stock location by order type and ordering location (`bahmni_api_feed/models/order_save_service.py`, `order_type_shop_map.py`), with optional auto-confirm and invoice of dispensed orders.
- **Pharmacy over-the-counter sales:** Odoo Point of Sale is installed and linked to the Bahmni shop (`bahmni_sale/models/pos.py`).
- **Patient (customer) returns** back into stock: `bahmni_customer_return`. It is bundled but **not** in the install list.
- **Extra registers:** Active Product Statement, Purchase Order Inward Batch List, Sales Discount Statement (`bahmni_reports/report/`).
- **Optional community modules:** budgets, an accounting kit, and a lot filter by location (`community_modules/README.md` says these are left for implementers to choose).
- **OpenELIS lab inventory:** test kits with lot, expiry, receipts and source, tied to results (`OpenElis/openelis/src/us/mn/state/health/lims/inventory/`). Bahmni removes its menu (`OpenElis/liquibase/Bahmni/BahmniConfig.xml` changeset 39).

## 4. Check in a running Bahmni

1. In Odoo, open Apps. Confirm which of these are installed: Inventory, Purchase, `product_expiry`, `stock_account`, `purchase_stock`. Confirm that Purchase Agreements (`purchase_requisition`) and Bahmni Customer Return are absent.
2. In Inventory settings, check multi-location, multi-step routes, lots and serials, expiration dates, consignment and the removal strategy (FEFO) on the main stock location or product categories.
3. In Purchase settings, check whether order approval is on and at what amount. On a vendor, check whether an on-time delivery rate shows and whether bank accounts have a "trusted" or send-money toggle.
4. Receive a purchase order with a batch expiring within 30 days. Confirm the warning, and that cost, sale price and MRP are saved on the batch.
5. Place a drug order in Bahmni EMR for a ward patient. Check which stock location the sale order uses and which batch it picks.
6. Try an internal transfer of more than a batch holds. Confirm it is blocked.
7. Open Inventory, then Reporting, then Traceability for one batch. Confirm the patient's sale order appears.
8. Open the Bahmni reports menu. Confirm the about 10 registers run, and see if a "Stock Batch Forecast" menu exists. The code suggests it does not.
9. Check the Odoo version and edition (Community vs Enterprise) at Settings, then About.
10. In OpenELIS, confirm the Inventory menu is missing.

## 5. Method and limits

- **Method:** read manifests, the Odoo Dockerfile and docker-compose to see which apps get installed. Then read the Bahmni add-on models, reports, wizards and data. Searched all repos for the yardstick keywords (product, unit of measure, category, warehouse, location, store, transfer, picking, requisition, indent, receipt, reorder, purchase, RFQ, tender, agreement, supplier, vendor, pricelist, lot, batch, expiry, FEFO, recall, quarantine, scrap, donation, forecast, consumption, AMC, stock-out, offline, implant, dhis2). No code was run.
- **Rating rule:** "Has" only where a Bahmni path, or an installed core Odoo app plus a Bahmni path proving installation, covers the whole capability. Anything that relies on configuration, an add-on not installed, or covers only part of the capability is "Partial."
- **Odoo core caveat:** Odoo 16 core and Enterprise source were **not** downloaded. Core behavior marked "(Odoo core, general knowledge)" should be confirmed in a running system (section 4). The image is `odoo:16.0`, the Community Docker image, so Enterprise apps are not available: barcode, quality, PLM, MPS and Studio. `purchase_requisition` is Community but not installed.
- **Dead or legacy code:** `bahmni_stock/models/stock_picking.py` still contains Odoo 10-era methods (`do_prepare_partial`, `_prepare_pack_ops`, `pack_operation_ids`) that are not called in Odoo 16. The batch forecast view uses old table names and is switched off. `odoo-modules/` is the legacy Odoo 10 add-on set, shipped only under the `odoo-10` Docker profile for backward compatibility.
- **Bahmni Lite:** no Odoo. Crater (`crater/app/Models/Item.php`, `Unit.php`) has items and units for invoicing only, with no stock. Searched: stock, inventory, warehouse.
- **Repos and last commit dates:** OpenElis 2026-10-07; bahmni-core 2026-12-04; bahmni-docker 2026-11-04; bahmni-odoo-modules 2026-10-07; odoo-modules 2023-03-29; openerp-atomfeed-service 2026-12-03; openmrs-module-bahmniapps 2026-11-29; openmrs-module-ipd 2026-11-30; openmrs-module-ipd-frontend 2026-11-27; openmrs-module-operationtheater 2024-05-15; crater 2026-07-28; default-config 2026-05-26; standard-config 2026-11-27 (its only Odoo-backed report is invoicing). The other repos in the folder were glanced at only: bahmni-reports, bahmni-mart, bahmni-metabase, clinic-config.
