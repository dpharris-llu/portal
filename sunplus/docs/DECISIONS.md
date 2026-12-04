# Decisions log

Each entry records what was decided, why, and whether it is **provisional** (made so work could start; open to review) or **confirmed** (agreed by the project team).

| # | Decision | Status | Reason | Revisit if |
|---|---|---|---|---|
| D1 | Code lives in `sunplus/` inside the `portal` repository | Provisional | Matches the existing layout (`orator-studio/`, `word-game/`). | The team wants a separate repository with its own issue tracker and access rights. A clinical system probably should have one before real data is involved. |
| D2 | Prototype is a Next.js 16 static export (TypeScript, React 19) with data in the browser | Provisional | Matches `orator-studio`; runs from plain files on any web server or laptop; no backend needed for clickable screens. | — (prototype only) |
| D3 | Production target: Next.js PWA client + Node.js/TypeScript modular-monolith server + PostgreSQL, packaged with Docker Compose, one installation per hospital | **Proposed** | Offline-first and on-premises; one language end to end; small operational footprint. See `ARCHITECTURE.md` §4. | Team prefers another server language (e.g. Java/Kotlin or .NET) for staffing reasons, or wants to build on an open-source HIS (OpenMRS, Bahmni, Odoo) instead of from scratch. |
| D4 | Supabase is **not** used for SunPlus | Proposed | Designed for hosted cloud; self-hosting adds many services; offline sync would still need custom work. | — |
| D5 | Offline sync uses an outbox of change records with per-type merge rules (append-only, state machine, movements, immutable money, field-level LWW) | Proposed | Avoids most conflicts by design instead of resolving them later. | A sync framework (e.g. PowerSync, ElectricSQL, CouchDB/PouchDB) proves mature enough on PostgreSQL to adopt. |
| D6 | Languages in the prototype: English, French, Spanish, Portuguese, Filipino, Kiswahili, plus Arabic as a right-to-left **preview** | Provisional | Covers the pilot (Philippines) and the two African examples; Arabic only to prove the layout mirrors. | Team confirms which local languages come first and whether RTL is required. |
| D7 | Three demo site profiles: Manila teaching hospital (PHP), Kisii district hospital (KES), Bouaké clinic (XOF) — all **fictional** names | Provisional | Shows the same product scaling down and up, with different currencies, languages and government reporting. | Pilot site wants its own (still synthetic) profile. |
| D8 | ICD-10 (WHO) for diagnoses, LOINC for tests, WHO EML/ATC for medicines, FHIR R4 for exchange | Proposed | Required or widely used in target countries. | A country mandates ICD-11 or a national drug code list. |
| D9 | Synthetic data only, deterministic, generated in code; never any real patient data in the repository | **Confirmed** (from brief) | Privacy. | Never. |
| D10 | Variation is configuration in four layers: core, country pack, hospital settings, local extensions (SMART on FHIR). No per-hospital code | Proposed | Insurance, billing and workflows differ by country and hospital; per-hospital code would make safe updates across 200+ installations impossible. See `ARCHITECTURE.md` §6. Shown in the prototype's Billing rules screen. | A need appears that configuration cannot meet for many hospitals; then extend the engines, not fork the code. |
| D11 | Billing is a rule pipeline run by one engine; country packs own tariffs, statutory discounts, tax and step order; hospitals own contracts and limits; every settings change is a versioned, audited, restorable record | Proposed | Keeps legal rules consistent within a country while letting each hospital manage its own contracts. | Pilot finance staff find the pipeline cannot express a real contract (e.g. per-day room limits, co-payments); add step kinds. |
| D12 | Consider making the clinical and patient-billing core FHIR-native (a FHIR server as the system of record), with finance, materials, assets and HR as ordinary database modules linked by ID | **Under consideration** | Standard data and two-way exchange from day one; hospital forms and order sets as Questionnaire and PlanDefinition; existing open-source servers (e.g. Medplum in TypeScript, HAPI FHIR in Java) could save months for a three-developer team. | Decide after a two-week spike: on-site performance on modest hardware, offline sync through the outbox, a PhilHealth claim round trip. |

## Open questions for the team

1. **Stack** — confirm D3, or name the preferred alternative.
2. **Repository** — keep in `portal/sunplus/` or move to a dedicated repository before backend work starts?
3. **Local languages** — which come first (e.g. Tagalog/Filipino, Cebuano, Kiswahili, Hausa, Amharic, Malagasy)? Is right-to-left needed anywhere?
4. **Pilot scope** — which modules go live first in Manila? Registration + billing + PhilHealth claims is suggested as the first slice because it replaces the most legacy pain with the least clinical risk.
5. **Legacy system** — name and access to an export of the Manila system, to plan migration.
6. **Hosting at the pilot** — what server hardware and IT staff does the Manila hospital have?
7. **Governance** — who signs off clinical content (triage scales, early-warning scores, partograph) and who owns translations?
8. **Country champions** — who maintains each country pack (tariffs, statutory rules, reports) when the law changes, starting with the Philippines?
9. **FHIR-native core** — approve the two-week spike for D12?
