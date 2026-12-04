# Project Elevate

Elevate is an offline-first hospital information system for Seventh-day Adventist hospitals and clinics outside the US, starting in Africa and Asia. It is being built by a General Conference development team, supported by LLUH. The pilot site is an Adventist hospital in Manila.

This folder holds the **first deliverable**:

1. **Architecture.** [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) covers the target design: on-premises, offline-first, FHIR, GDPR, multi-currency and multilingual. [`docs/MODULES.md`](docs/MODULES.md) is the module map. [`docs/PRINCIPLES.md`](docs/PRINCIPLES.md) states the ten design principles, [`docs/MODULE-CATALOG.md`](docs/MODULE-CATALOG.md) lists every module by product area and archetype, and [`docs/DECISIONS.md`](docs/DECISIONS.md) logs the decisions made so far and the questions still open.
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

Other commands: `npm test` runs the unit tests (the billing rules engine and country packs); `npm run demo` builds the whole prototype into one shareable HTML file (`demo/dist/index.html`).

## What to try

| Where | What it shows |
|---|---|
| **Search box** (or press `/` or Ctrl+K anywhere) | Find any patient by name, MRN, phone or ID, or jump to any screen. Recently opened patients appear as chips in the header and at the top of search. |
| **Connection indicator** (top right) | One status for the hospital server, the internet and the outbox. Open it to switch either link off: work continues, and changes queue and sync when the link returns. |
| **Language button** (文A, top right) | Six languages plus an Arabic right-to-left preview. Each language is listed in its own name, so anyone can find theirs whatever language the screen is in. |
| **User menu** (your name, top right) | Currency display, Day/Night theme, table density. Under **Demo controls**: the site and the role. |
| **Site** (demo controls) | Five fictional installations, one per institutional archetype: **A** a 12-bed rural clinic in Bouaké, Côte d'Ivoire (XOF, French, fewer screens); **B** a 90-bed mission hospital in Kisii, Kenya; **C** a 200-bed regional hospital in Kisumu, Kenya (KES, DHIS2); **D** a 320-bed tertiary hospital in Manila (PHP, PhilHealth/DOH; barcode medication checks); **E** a 600-bed academic medical center in Cebu, Philippines. |
| **Role** (demo controls) | Twelve roles. Each sees its own workspace: its everyday screens pinned under "Your work", and only the areas its role allows. On a phone, its top screens sit in the bottom bar. |

The menu follows the product structure: six families and 21 product areas (see `docs/MODULE-CATALOG.md`). Areas open and close; the one containing the current page opens automatically, and areas not yet in the prototype (Education, Research, Quality and patient safety) are marked *planned* for administrators.

The dashboard lists a short guided tour.

## Screens

| Module | Screens |
|---|---|
| EHR / clinical | Patient search (MPI), registration, patient chart, outpatient queue, consultation, emergency, wards & beds (ADT), nursing & MAR, maternity, operating room |
| Diagnostics & pharmacy | Laboratory, pharmacy, radiology |
| Whole-person care | Lifestyle medicine (NEWSTART), chaplaincy |
| Community & remote | Community outreach (offline capture), telemedicine |
| Patient accounting | Patient accounts, cashier, insurance claims |
| Financial accounting | General ledger, payables/receivables/bank, currencies & rates, budget |
| Materials · Fixed assets · HR | Inventory & purchasing; assets & biomedical maintenance; staff, credentials & rosters |
| Analytics | KPI dashboard, government reports (DOH/PIDSR, DHIS2) |
| System | Dashboard, sync & offline, privacy & audit, FHIR interoperability, settings, billing rules (country packs and hospital settings) |

## Code layout

```
src/
  app/            one folder per screen (Next.js App Router, static export)
  components/     Shell (navigation, top bar) and ui.tsx (shared building blocks)
  lib/            store (state, outbox, audit), sites, money, rbac, nav
  lib/billing/    billing rules engine, country packs, versioned hospital settings (with tests)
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
