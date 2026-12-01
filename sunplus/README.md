# SunPlus

SunPlus is an offline-first hospital information system for Seventh-day Adventist hospitals and clinics outside the US, starting in Africa and Asia. It is being built by a General Conference development team, supported by LLUH. The pilot site is an Adventist hospital in Manila.

This folder holds the **first deliverable**:

1. **Architecture.** [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) covers the target design: on-premises, offline-first, FHIR, GDPR, multi-currency and multilingual. [`docs/MODULES.md`](docs/MODULES.md) is the module map. [`docs/DECISIONS.md`](docs/DECISIONS.md) logs the decisions made so far and the questions still open.
2. **A clickable prototype.** About 35 screens across all seven modules, built with **synthetic data only**.

> No real patient data is used anywhere in this folder, and none may be added. All names, hospitals and numbers are invented.

## Run it

```bash
cd sunplus
npm install
npm run dev        # http://localhost:3000
```

Or build the static version, which any web server or laptop can serve with no backend:

```bash
npm run build      # writes out/
npx serve out
```

## What to try

The bar at the top of every screen controls the demo:

| Control | What it shows |
|---|---|
| **Site** | Three fictional installations: a 320-bed teaching hospital in Manila (PHP, PhilHealth/DOH), a 90-bed district hospital in Kisii, Kenya (KES, DHIS2) and a 12-bed clinic in Bouaké, Côte d'Ivoire (XOF, French, fewer modules). It is the same product at three sizes. |
| **Role** | Twelve roles. Opening a screen outside your role shows "Access denied", and the attempt is written to the audit trail. |
| **Language** | English, French, Spanish, Portuguese, Filipino and Kiswahili, plus an Arabic preview that shows the layout mirroring right-to-left. Coverage per language is under **Settings → Languages**. |
| **Show amounts in** | Each transaction's own currency, or everything converted to the site's base currency. |
| **Hospital server / Internet** pills | Click either to simulate losing that link. Work continues. Changes queue in the outbox (**Sync & offline**) and sync when the link returns. |

The dashboard lists a short guided tour.

## Screens

| Module | Screens |
|---|---|
| EHR / clinical | Patient search (MPI), registration, patient chart, outpatient queue, consultation, emergency, wards & beds (ADT), nursing & MAR, maternity, operating theatre |
| Diagnostics & pharmacy | Laboratory, pharmacy, radiology |
| Whole-person care | Lifestyle medicine (NEWSTART), chaplaincy |
| Community & remote | Community outreach (offline capture), telemedicine |
| Patient accounting | Patient accounts, cashier, insurance claims |
| Financial accounting | General ledger, payables/receivables/bank, currencies & rates, budget |
| Materials · Fixed assets · HR | Inventory & purchasing; assets & biomedical maintenance; staff, credentials & rosters |
| Analytics | KPI dashboard, government reports (DOH/PIDSR, DHIS2) |
| System | Dashboard, sync & offline, privacy & audit, FHIR interoperability, settings |

## Code layout

```
src/
  app/            one folder per screen (Next.js App Router, static export)
  components/     Shell (navigation, top bar) and ui.tsx (shared building blocks)
  lib/            store (state, outbox, audit), sites, money, rbac, nav
  i18n/           language list, lookup, and one message catalog per module
  data/           deterministic synthetic data generators and reference data
public/sw.js      service worker: keeps the app shell available offline
docs/             architecture, module map, decisions
```

Conventions for new screens:
- Wrap the page in `<Screen area=…>`, which handles access control, the audit entry and the heading.
- Take all visible text from `app.t()`, with keys in the module's catalog. English is required; other languages fall back to English.
- Format money with `app.money()`, and dates and numbers with `app.date()` and `app.num()`.
- Save through `app.save(collection, record, { kind, summary, target })`, so the change goes through the outbox and the audit trail.
- Generate synthetic data with `rng()` from `src/data/rng.ts`. Never use `Math.random()` while rendering.
