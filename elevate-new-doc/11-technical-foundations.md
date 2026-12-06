![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Technical Foundations

*Supporting document to Project Elevate. Template to be completed by the Technical team. Owner: Technical.*

## 1. Purpose

This document records how Project Elevate will be built and run. The Technical team completes it, led by the technical lead with the platform engineers. Product, Quality and Safety and Implementation review it, and Mission confirms the decisions that affect scope or cost.

The decisions marked **Gate 1** must be agreed and written down by the end of January 2027. They are the technical half of the first gate in the main document (section 6.3). The other decisions are due by the dates shown, as the detailed architecture is worked out with Product.

Each section sets out the question, what the answer must meet, the questions to answer, the options considered and the decision. The "must meet" lists are filled in from the other documents. Everything in square brackets is for the Technical team to complete.

## 2. How to Complete This Document

- **Consider real options.** List at least two options for each decision, including any the team rejects, and why.
- **Show the cost.** Note the cost and effort of each option: licenses, hosting, hardware at the hospital, and engineering time. Staff are costed at $1,000 per FTE per month (Staffing Cost Model).
- **Test against the hospitals.** Check each option against the hardest case in the first focus: a regional or small mission hospital that is rarely or intermittently connected, with no dedicated IT staff (readiness profile B-N1-T1 or C-N2-T1).
- **Record it.** When a decision is agreed, fill in its decision block and record it in the decision log, with its reason.
- **Revisit with care.** A Gate 1 decision changes later only through the decision log, with Mission informed if it changes cost or the plan.

## 3. Inputs and Constraints

These come from the main document and the other supporting documents. Every decision must respect them.

- **Built for mission conditions.** Unreliable internet, few IT staff and small budgets (main document, section 3).
- **Safe and private,** under each country's law. Quality and Safety's mandatory safeguards are agreed by March 2027 and bind every design.
- **One shared product.** One code base for every institution. Differences are held in configuration and country packs, never in separate versions.
- **Sustainable.** It can be supported for the long term by a small central team and each hospital's own staff.
- **Archetypes.** A to E, with the primary focus on B, C and D (07 Institutional Readiness).
- **Network.** N1 rarely connected: the hospital's own installation runs fully on its own. N2 intermittent: it runs on its own and catches up. N3 reliable: hosted deployment is possible, still keeping essential work going if the connection fails.
- **Technical capacity.** T1 no dedicated IT staff; T2 a single technician; T3 an established IT team.
- **Principles.** In particular offline resilience, local by configuration, interoperable by default, secure by default, and unified product (02 Principles).
- **Data model.** The draft of 267 tables in 20 areas, modeled on FHIR R4, with its open questions (10 Data Model, section 24).
- **Team.** A technical lead, two platform engineers, an infrastructure and security engineer, test engineers, and six product engineers who build with AI-assisted coding on the shared foundation (05 Staffing and Roles).
- **Plan.** Build from March to November 2027; release in November and December 2027; first go-lives in January 2028 (04 Project Plan).
- **Financial accounting.** SunPlus's financial accounting is the starting point for the Financial Management and Accounting component.

## 4. Summary of Decisions

| Decision | Due | Status |
|---|---|---|
| TF-01 Platform and technology stack | Gate 1, January 2027 | [Open] |
| TF-02 Deployment model | Gate 1, January 2027 | [Open] |
| TF-03 Offline working and synchronization | Gate 1, January 2027 | [Open] |
| TF-04 Data standard and storage | Gate 1, January 2027 | [Open] |
| TF-05 Security baseline | Gate 1, January 2027 | [Open] |
| TF-06 Development environment and AI-assisted coding practice | Gate 1, January 2027 | [Open] |
| TF-07 Privacy and data residency | March 2027, with Quality and Safety | [Open] |
| TF-08 Interoperability | March 2027 | [Open] |
| TF-09 Integration with SunPlus financial accounting | March 2027 | [Open] |
| TF-10 Configuration, country packs and localization | March 2027 | [Open] |
| TF-11 Devices, printing and the user interface | March 2027, with the user experience designer | [Open] |
| TF-12 Testing, release and upgrade | March 2027 | [Open] |
| TF-13 Installation, monitoring, backup and recovery | June 2027, with Implementation | [Open] |
| TF-14 Performance and capacity targets | June 2027 | [Open] |
| TF-15 AI services in the product | June 2027, with Quality and Safety | [Open] |

## 5. The Decision Block

Every decision ends with the same block:

| Field | Entry |
|---|---|
| Decision | [What was decided, in one or two sentences] |
| Rationale | [Why this option, against the must-meet list and the options considered] |
| Consequences | [What this commits the project to, including cost and skills] |
| Risks and mitigations | [What could go wrong, and what is done about it] |
| Proposed by | [Role] |
| Reviewed by | [Product lead; Quality and Safety lead; Implementation lead, as relevant] |
| Agreed | [Date; decision log reference] |

## 6. TF-01 Platform and Technology Stack

**Question.** What languages, frameworks, database and tools is Elevate built with?

**Must meet**

- Runs on modest hardware at the hospital, and on the devices staff already use.
- Works offline (TF-03) and supports the data model (TF-04).
- Well suited to AI-assisted coding: widely used, well documented, with strong typing and testing tools.
- Mature and widely known, so that engineers can be recruited and the product maintained for many years.
- Open-source or affordable licensing at every hospital.

**Questions to answer**

- [Server language and framework]
- [Client technology: browser, installed application, or both]
- [Database at the hospital, and on devices working offline]
- [Reporting and analytics tools]
- [What licenses are needed, and what they cost per hospital]

**Options considered**

| Option | Strengths | Weaknesses | Cost and effort |
|---|---|---|---|
| [Option A] | | | |
| [Option B] | | | |
| [Option C] | | | |

**Decision.** [Complete the decision block from section 5.]

## 7. TF-02 Deployment Model

**Question.** Where does Elevate run for each hospital: on a server at the hospital, hosted centrally or regionally, or a mix?

**Must meet**

- An N1 hospital runs fully on its own installation. An N2 hospital runs on its own and catches up. An N3 hospital may be hosted, but keeps essential work going if the connection fails.
- A T1 hospital, with no IT staff, can run it with remote support and simple daily checks.
- Upgrades and support for many hospitals by a small central team.
- Data stays where each country's law requires (TF-07).

**Questions to answer**

- [Deployment pattern for each network level, N1 to N3]
- [Server hardware for each archetype, B to D, with power protection, and its cost]
- [How the central team reaches each installation for support and upgrades over poor links]
- [Whether small sites can share a regional installation]

**Options considered**

| Option | Strengths | Weaknesses | Cost and effort |
|---|---|---|---|
| [On-site server at every hospital] | | | |
| [Hosted, with an on-site fallback] | | | |
| [Mixed, by network level] | | | |

**Decision.** [Complete the decision block from section 5.]

## 8. TF-03 Offline Working and Synchronization

**Question.** How does work continue when the internet, the hospital network or the server fails, and how is data brought back together?

**Must meet**

- Essential clinical work continues through internet outages, and through server and network outages within the hospital.
- No record is lost or silently overwritten.
- Conflicting changes are detected. Those that matter clinically go to a person to decide.
- Device clocks are checked, and records from a device with a wrong clock are flagged.

**Questions to answer**

- [Which work must continue with no server, no network and no internet; which may wait]
- [Where data is held offline: on the device, on the hospital server, or both]
- [How conflicts are detected and resolved; which records may never be changed on two devices at once]
- [How far a device clock may be wrong before its records are flagged]
- [How offline working is proved in the first months, before the build depends on it]

**Options considered**

| Option | Strengths | Weaknesses | Cost and effort |
|---|---|---|---|
| [Option A] | | | |
| [Option B] | | | |

**Decision.** [Complete the decision block from section 5.]

## 9. TF-04 Data Standard and Storage

**Question.** Which data standard does Elevate follow, and how is data stored?

**Must meet**

- Starts from the draft data model: 267 tables in 20 areas, modeled on FHIR R4, with R5 where R4 has nothing suitable (10 Data Model).
- Data can be exchanged in FHIR with little translation.
- Every change keeps its history, nothing is deleted, money is exact and times are stored in universal time.

**Questions to answer**

- [Confirm or change: Elevate's own tables for storage, FHIR R4 for exchange]
- [Answers to the data model's open questions: storage, offline sync, device clocks, stubs, codes, finance, validation and data migration]
- [Code systems for diagnoses, tests and medicines, and how each country pack supplies them]
- [How the data model is kept in step with the product catalog]

**Options considered**

| Option | Strengths | Weaknesses | Cost and effort |
|---|---|---|---|
| [Option A] | | | |
| [Option B] | | | |

**Decision.** [Complete the decision block from section 5.]

## 10. TF-05 Security Baseline

**Question.** What security does every installation have from the first day?

**Must meet**

- Secure by default: every installation starts secure without local expertise.
- Every person signs in as themselves, with access set by role, and emergency access that is recorded and reviewed.
- Every access to a patient's record is audited.
- Data is encrypted when stored and when sent.
- Security updates can reach every installation, including rarely connected ones.

**Questions to answer**

- [Sign-in method, including on shared computers, and how passwords are reset at a hospital with no IT staff]
- [Roles and permissions model, and emergency access]
- [Encryption of data stored and sent, and how keys are managed]
- [Audit: what is recorded, where, and for how long]
- [How security updates are delivered and confirmed]
- [Security testing before every release]

**Options considered**

| Option | Strengths | Weaknesses | Cost and effort |
|---|---|---|---|
| [Option A] | | | |
| [Option B] | | | |

**Decision.** [Complete the decision block from section 5.]

## 11. TF-06 Development Environment and AI-Assisted Coding Practice

**Question.** How do engineers and AI agents work together to build Elevate safely?

**Must meet**

- Every change is reviewed by an engineer other than its author.
- Product engineers build on the shared foundation and do not change it. Changes to the foundation are made by the platform engineers.
- Safety-relevant changes are recognized and sent to Quality and Safety.
- Tests are written with each change, and reviewed like the code.
- The code, its history and the design system are held where SunPlus controls them.

**Questions to answer**

- [Code repository, branching and review process]
- [AI coding tools and agents to be used, and the rules they work under: standards, prompts, guardrails]
- [How specifications from the product teams become code, tests and walkthroughs]
- [How safety-relevant changes are flagged]
- [Handling of secrets, test data (synthetic only) and third-party licenses]
- [Ownership and licensing of the code]

**Options considered**

| Option | Strengths | Weaknesses | Cost and effort |
|---|---|---|---|
| [Option A] | | | |
| [Option B] | | | |

**Decision.** [Complete the decision block from section 5.]

<!-- page break -->
## 12. TF-07 Privacy and Data Residency

**Question.** Where is each hospital's data held, who can see it, and how is each country's privacy law met?

**Must meet**

- Each country's data protection law, identified with local advisers by June 2027.
- Each institution owns its data.
- Central support staff see patient data only when they must, and every such access is recorded.

**Questions to answer**

- [Where data is held for each deployment pattern, and where backups are held]
- [What data, if any, leaves the hospital, and in what form]
- [How central support works without routine access to patient data]

**Decision.** [Complete the decision block from section 5.]

## 13. TF-08 Interoperability

**Question.** Which outside systems does Elevate exchange data with, and how?

**Must meet**

- Interoperable by default: exchange uses published standards, with FHIR as the starting point.
- Works when outside systems are unavailable, and catches up later.

**Questions to answer**

- [Exchanges needed for the first release: national reporting, insurers, laboratory instruments, referral partners, SunPlus financial accounting]
- [Standards for each: FHIR, HL7 version 2, national formats]
- [How exchanges queue and retry over poor connections]

**Decision.** [Complete the decision block from section 5.]

## 14. TF-09 Integration with SunPlus Financial Accounting

**Question.** How does the Financial Management and Accounting component relate to SunPlus's existing financial accounting?

**Must meet**

- Charges, payments, purchases, stock movements and payroll totals from the other components reach the ledger.
- Statutory and church reporting continue without interruption at hospitals that already use SunPlus.

**Questions to answer**

- [Extend SunPlus, integrate with it, or rebuild it within Elevate, and why]
- [What is posted, how often, and how differences are reconciled]
- [How hospitals that do not use SunPlus today are served]

**Options considered**

| Option | Strengths | Weaknesses | Cost and effort |
|---|---|---|---|
| [Extend SunPlus] | | | |
| [Integrate with SunPlus] | | | |
| [Rebuild within Elevate] | | | |

**Decision.** [Complete the decision block from section 5.]

## 15. TF-10 Configuration, Country Packs and Localization

**Question.** How are differences between countries and institutions held, without separate versions of the product?

**Must meet**

- One product, many configurations.
- Every setting declares who may set it and when it may change, and changes are versioned.
- Country packs hold national codes, reports, tax rules, forms and languages, and are updated when regulations change.

**Questions to answer**

- [Layers of configuration: product, country pack, institution, role, person]
- [How settings are tested, so that each new setting does not multiply the testing]
- [Languages, currencies, calendars and number formats]

**Decision.** [Complete the decision block from section 5.]

## 16. TF-11 Devices, Printing and the User Interface

**Question.** Which devices does Elevate support, and how are its screens built consistently?

**Must meet**

- Works on low-cost computers and tablets, often shared, with interrupted power.
- Usable by staff who are new to computers.
- Every team's screens follow one shared design system.

**Questions to answer**

- [Supported browsers, operating systems and minimum device specifications]
- [Printing: wristbands, labels, receipts, prescriptions, reports]
- [Barcode and other scanners]
- [How the design system is built into the code, so that product engineers and AI agents follow it]

**Decision.** [Complete the decision block from section 5.]

## 17. TF-12 Testing, Release and Upgrade

**Question.** How is Elevate tested, released and upgraded at every hospital?

**Must meet**

- Every release passes the release go/no-go (main document, section 5.1).
- Safety-relevant capabilities have tests that Quality and Safety can rely on.
- Each institution can validate a release before adopting it, and its configuration carries forward.

**Questions to answer**

- [Automated testing at each level, and what is tested by hand]
- [Test environments, including a slow and interrupted network]
- [Release calendar, versioning, and how long older releases are supported]
- [How upgrades reach rarely connected hospitals, and how they are rolled back]

**Decision.** [Complete the decision block from section 5.]

## 18. TF-13 Installation, Monitoring, Backup and Recovery

**Question.** How is each installation set up, watched, backed up and recovered?

**Must meet**

- Data is backed up daily or more often, with a copy held away from the hospital, and restores are tested.
- Each installation has a written recovery plan, with targets for how quickly service returns and how much data may be lost.
- A hospital with no IT staff can carry out the daily checks.

**Questions to answer**

- [Installation steps and the time they take]
- [Monitoring: what is watched, and how alerts reach central support]
- [Backup method and off-site copy for each network level]
- [Recovery time and data-loss targets for each archetype]

**Decision.** [Complete the decision block from section 5.]

## 19. TF-14 Performance and Capacity Targets

**Question.** How fast must Elevate be, and how much must it handle?

**Must meet**

- Fast enough for busy clinics and wards, on the hospital's own network and devices.

**Targets**

| Measure | Target |
|---|---|
| Time to open a patient's record | [Seconds] |
| Time to save a typical entry | [Seconds] |
| Users working at once, by archetype B, C and D | [Number] |
| Patients and visits a year, by archetype | [Number] |
| Data volume after five years, by archetype | [Size] |
| Bandwidth needed for synchronization and support | [Amount] |

**Decision.** [Complete the decision block from section 5.]

## 20. TF-15 AI Services in the Product

**Question.** Does the first release include any AI services for users, and if so, under what safeguards?

**Must meet**

- Quality and Safety decides whether any AI service is safe, and on what conditions.
- Nothing depends on an AI service to keep essential work going offline.
- Patient data is not sent outside the agreed boundary (TF-07).

**Questions to answer**

- [AI services proposed for the first release, if any, and for which personas]
- [Where they run, and what data they use]
- [How their output is checked by a person]

**Decision.** [Complete the decision block from section 5.]

## 21. Sign-off

| Role | Decision | Date | Notes |
|---|---|---|---|
| Technical lead | [Agreed] | [Date] | |
| Product lead | [Reviewed] | [Date] | |
| Quality and Safety lead | [Reviewed] | [Date] | |
| Implementation lead | [Reviewed] | [Date] | |
| Executive steering committee | [Confirmed at Gate 1] | [Date] | |
