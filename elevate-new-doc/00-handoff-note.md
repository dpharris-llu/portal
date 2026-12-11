![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Handoff Note

*For the project owner. Draft for review.*

## 1. Purpose

This note hands the Project Elevate document set to the project owner. The set is enough to start: it frames the project, proposes how it is organized, staffed, planned and paid for, and drafts the supporting documents. Almost every decision in it is a proposal for the teams to adopt, change or replace.

## 2. The Document Set

The files are numbered in the order to read them. Start with the main document, 01.

| Document | Purpose | Owner | Status |
|---|---|---|---|
| 01 Project Elevate | The main document: background, spark, project, scope, product team, decisions and timelines, maintenance and support, staffing, cost, risks, success measures | Mission | Draft for review |
| 02 Principles | The four commitments and thirteen draft design principles | Mission | Draft |
| 03 Governance | How the five teams make, record and escalate decisions | Mission | Draft |
| 04 Project Plan | The detailed plan for all five teams, with shared milestones and gates | Mission | Draft |
| 05 Staffing and Roles | A description of every role, and the commitment letter for hospitals | Mission | Draft |
| 06 Staffing Cost Model (spreadsheet) | Every role's FTE, where it is based, and its cash cost | Mission | Draft |
| 07 Institutional Readiness | Archetypes, network and technical capacity, and organizational, cultural, process and financial readiness, with a self-assessment | Implementation | Draft, not yet reviewed |
| 08 Personas | 132 personas in 17 groups, 5 of them candidates from the Bahmni comparison; 42 marked for the first roll-out | Product | Draft |
| 09 Product Catalog | 222 modules and 792 capabilities, by functional component, with sources | Product | Draft |
| 10 Data Model | 267 tables in 20 areas, with their sources | Technical | Draft |
| 11 Elevate Build Standards | The rules, patterns and shared libraries by which Elevate is built, for engineers and AI agents alike, with the technology decisions that set them | Technical, with Product | Template |
| Sample CLAUDE.md | The standing instructions every AI coding agent reads, drawn from the Build Standards, with placeholders for the team's decisions. It accompanies 11 and goes at the root of the code repository | Technical | Sample |
| Bahmni Comparison | Elevate's catalog compared with the Bahmni hospital system across 471 capabilities; evidence for the build-or-adopt question in 11 | Technical, with Product | Complete |

## 3. Positions Taken in This Draft

These are proposals, settled enough to plan around, for the steering committee to confirm:

- **Four functional components and a common digital foundation.** Financial Management and Accounting is its own component, because it is where SunPlus starts.
- **Archetypes A to E,** with the primary focus on B, C and D.
- **Five teams with go/no-go at each gate.** A Quality and Safety no-go cannot be overruled.
- **The plan.** Mission and technical foundations by the end of January 2027; implementation from July 2027; first go-lives in January 2028.
- **Product teams.** A product area moves forward only when it has a product team: a product owner and committed subject matter experts. Six product teams, three starting in February 2027 and three by April.
- **Product engineers.** With AI-assisted coding, each product team is led by a paid product engineer who owns the requirements and builds them, with guardrails. A hospital may instead commit a product owner, paired with an engineer.
- **Cost basis.** SunPlus Global staff are costed at $1,000 per FTE per month. US-based and hospital-based time is donated and counted in FTE only. On that basis Year 1 (December 2026 to December 2027) is about $188,000 in staff cash and about 20 FTE in all, of which about 6 FTE are donated.

**Build or adopt.** Elevate's catalog was compared with the source code of Bahmni, the open-source hospital system closest in scope, across 471 capabilities in nine areas (the Bahmni Comparison, in the bahmni-comparison folder). Bahmni fully provides 20, partly provides 231 and lacks 213. It is strongest in consultations, the laboratory and running on one hospital server; it is weakest in finance, insurance, bedside and theater safety, governance, privacy, offline working and operations. Its accounting add-on also appears to disable the ledger's balance check. The comparison supports building Elevate, keeping financial accounting on SunPlus, and borrowing Bahmni's best patterns, including the CIEL clinical vocabulary and its Form Builder. Fourteen features found in Bahmni were added to the catalog as candidates, and five roles it ships were added as candidate personas, each with an outline walkthrough. The decision itself belongs to the January gate.

## 4. Still Open

- **Costs other than staffing:** platform and tools, hosting, licenses, travel, country packs and contingency are still to be estimated (main document, section 9).
- **Funding:** the funding questions for Mission (section 9.4), including the share of partners such as Adventist Health International.
- **Proposed numbers to confirm:** service levels (section 7.2), success targets (section 11), staffing numbers and phasing (section 8).
- **Recruiting:** the five team leads, six product engineers and two platform engineers; and the subject matter experts, whose hospitals sign the commitment letter.
- **Supporting documents to review:** Institutional Readiness has not been reviewed. The Product Catalog has no applicability or priorities yet; the Product team sets them. The persona-to-component assignments and the data model questions need checking.
- **Not yet written:** an executive summary, a glossary and a communication plan.

## 5. How to Edit and Rebuild

Each document is written in a plain-text Markdown file (.md) and built into Word and a PDF preview. Choose one way of working and keep to it:

- **Edit in Word.** Simplest. The Word files become the master copies, and the Markdown files are no longer used.
- **Edit the Markdown and rebuild.** Keeps every document in the same format. Run `./update.sh` in the folder to rebuild every document, or `./update.sh 01-project-elevate` for one.

The staffing figures in sections 8.7 and 9.1 come from the Staffing Cost Model. After changing the spreadsheet, open and save it in Excel so its totals are calculated, then run `python3 sync-cost.py` and rebuild the main document.

The files are in the `elevate-new-doc` folder of the portal repository.
