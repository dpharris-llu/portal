![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Elevate Build Standards

*Supporting document to Project Elevate. Template to be completed by the Technical team, with Product for the Design System. Owner: Technical.*

## 1. Purpose

The Elevate Build Standards are the common rules, patterns and practices by which Elevate is built, by human engineers and AI agents alike. They come with shared libraries: reusable code that engineers and agents use directly.

Each standard begins with the decisions that set it. The Technical team answers the questions in each section, led by the technical lead with the platform engineers; the Product team answers those for the Design System. Questions marked **January gate** are due by the end of January 2027 (main document, section 6.3); the others by the dates shown. Each agreed answer is entered in the decision log, and the standard is then written from it.

**Preferences for every choice.** Prefer, in this order:

- **No-cost solutions,** such as open-source software with no license fee.
- **Products already in the Adventist technology ecosystem,** such as SunPlus.
- **Industry standards and best practices,** such as GitHub, considered as exceptions where they are clearly the better choice.

For each question, fill in the **options** considered, with their cost and whether they are already in the Adventist technology ecosystem; the **recommendation**; and the **rationale**, including why any paid or outside product is worth its cost. Where an answer names a product, give the product and, where it matters, its version.

**Every answer must work for the hardest case:** a small or regional hospital that is rarely or intermittently connected, with no IT staff. It must keep patients safe and their data private, be one product for every institution, and be supportable by a small central team (main document, section 3; 07 Institutional Readiness).

## 2. Elevate Build Principles

Elevate is one shared product, built upon a Common Digital Foundation and configurable to meet the needs of diverse healthcare institutions. It is one product, made of many modules, configured for each institutional archetype.

All development, whether by human engineers or AI agents, follows the Elevate Build Standards and uses the approved shared libraries.

- **Reuse before extending.** Use existing components and capabilities wherever they meet the requirement.
- **Extend before creating.** Enhance a shared capability when it does not fully meet the requirement.
- **Create deliberately.** Introduce a new component only when existing capabilities cannot reasonably meet the requirement.
- **Contribute back.** Make generally useful enhancements available to the whole product.
- **Differentiate by purpose, not by implementation.** Accommodate real differences between institutions and workflows through configuration, without duplicating functionality.
- **Make conformance verifiable.** Build the standards into the development tools, automated tests, AI agent instructions and release process wherever possible.

An AI agent asked to show a patient banner, a date picker or a menu uses the approved implementation from the shared libraries. It does not write its own from a description. Ten engineers and their agents each interpreting a written standard would produce ten patient banners; one shared implementation produces one.

**The standards are the rules. The libraries are the building blocks. The development environment reinforces both.**

## 3. Five Related Artifacts

| Artifact | Governing question | Where it lives |
|---|---|---|
| Foundation decisions | What foundational decisions have we made? | The answers to the questions in sections 5 and 6, and the decision log |
| Build Standards | What rules and patterns govern how we build? | This document: 5 Engineering Standards and 6 Design System |
| Shared Libraries | What reusable assets do we build with? | The Engineering Library and the UI Component Library, maintained in the code repository |
| Module Specifications | What do we intend to build? | The product teams' specifications for each module, starting from 09 Product Catalog |
| Bill of Materials | What did we actually build with? | The software bill of materials (SBOM) produced with every release |

## 4. AI-Assisted Coding: Best Practices

Elevate will be built by about ten engineers at once, most working with AI agents: six product engineers, two platform engineers, and volunteers from church-affiliated teams. An agent writes code quickly, but it knows only what it is given, and it does not coordinate with other engineers' agents. These practices keep many engineers and their agents building one product. They are the starting point; the Technical team adopts or changes them in section 5.2.

- **One set of instructions for every agent.** A single file in the repository tells every agent the coding standards, the architecture, the data model, the design system and what never to do. It is changed only by review, like code, and every engineer is told when it changes.
- **The repository is the source of truth.** Specifications, the decision log and the data model live beside the code, so that agents and engineers read the same thing.
- **Small tasks, traced end to end.** Each task comes from a product team's specification and is traced to its code, tests and walkthrough. Small changes are easier to review and less likely to collide.
- **One task, one branch, one working copy.** Engineers and agents working in parallel never share a working copy, and merge only through review.
- **Clear ownership.** The platform engineers own the shared foundation; each product engineer owns their area. Named code owners must approve changes in their area, and the tools enforce it.
- **Tests with every change.** An agent writes tests with its code, and the reviewer checks that they test something real.
- **Automatic checks before a person looks.** Build, tests, type checks, style, and security and license scans run on every change, and a change that fails does not reach review.
- **A second engineer reviews every change.** The repository is set so that nothing merges without it. Agents never merge.
- **The engineer is accountable.** Whoever accepts an agent's code answers for it as if they wrote it.
- **Agents get the least access they need.** No secrets, no production systems, no changes to the pipeline, and synthetic data only, never real patient data.
- **Safety-relevant changes are flagged.** Changes in safety-relevant areas are labeled automatically and go to Quality and Safety.
- **Plan for review.** Agents write code faster than people can review it. Review time is planned into every engineer's week.
- **The same environment for everyone.** Staff and volunteers use the same approved tools and a shared, reproducible working environment.
- **Learn once, teach every agent.** When a mistake is found, the fix goes into the shared instructions, so that no agent repeats it.
- **SunPlus owns the code.** The code, its history and the design system are held in an account SunPlus controls, for example on GitHub.

## 5. Engineering Standards

How we engineer. Accountable: Technical.

### 5.1 Architecture and Technology Stack

The stack, structure and boundaries of Elevate; what the shared foundation owns and what modules may not change.

*Development tools: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Where is the code held, and under whose account (for example GitHub)? | | | |
| Where is work planned and tracked: tasks, defects, specifications (for example GitHub Issues and Projects)? | | | |
| Which service runs the automatic checks and builds on every change (for example GitHub Actions)? | | | |
| Which AI coding tools do engineers use (for example Claude Code or GitHub Copilot)? | | | |
| Which code editor is standard (for example Visual Studio Code)? | | | |
| How does every engineer get the same working environment (for example development containers)? | | | |

*The application: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which front-end framework builds the screens (for example Vue.js or React)? | | | |
| Which back-end language and framework (for example Python with Django or FastAPI, or another)? | | | |
| What style of programming interface between screens and server, and for outside systems (for example REST and FHIR)? | | | |
| Which library or server handles FHIR exchange (for example HAPI FHIR or a Python FHIR library)? | | | |

*Deployment: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Does each hospital run its own server, is it hosted centrally or regionally, or a mix by connectivity? | | | |
| What server hardware does each archetype need, B to D, with power protection, and at what cost? | | | |
| How does the central team support and upgrade each installation over poor links? | | | |

*Offline working: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which work must continue with no internet, no hospital network or no server? | | | |
| Where is data held offline: on the device, on the hospital server, or both? | | | |
| How are conflicting changes detected and resolved, and which go to a person to decide? | | | |
| How will offline working be proved in the first months, before the build depends on it? | | | |

*AI in the product: June 2027, with Quality and Safety*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Does the first release include any AI services for users? If so, which, where do they run, and how does a person check their output? | | | |

### 5.2 Development and AI-Assisted Engineering

Coding conventions, repositories, branching, review and documentation; the best practices in section 4; the standing instructions every agent reads.

*January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Adopt, change or add to the best practices in section 4? | | | |
| Do volunteers from church-affiliated teams use the same tools and rules as staff? | | | |
| How is every change reviewed by a second engineer, and safety-relevant changes flagged to Quality and Safety? | | | |
| How do product teams' specifications become code, tests and walkthroughs? | | | |

### 5.3 Data and Interoperability

Use of the data model (10 Data Model), naming, code systems, validation and exchange with outside systems.

*Data: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which database at the hospital and centrally (for example PostgreSQL)? | | | |
| Which storage on devices for offline work (for example the browser's own database, or SQLite)? | | | |
| What synchronizes devices, hospital servers and the center? Built, or an existing open-source engine? | | | |
| Which reporting and analytics tool (for example Metabase or Apache Superset)? | | | |
| Which tool manages changes to the database structure at upgrade? | | | |

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Confirm or change the draft: Elevate's own tables for storage, FHIR R4 for exchange (10 Data Model). | | | |
| Answer the data model's open questions, in its section 24. | | | |
| Which code systems for diagnoses, tests and medicines, supplied how by each country pack? | | | |
| How are dates and times stored, calculated and shown? | Timestamps in UTC; dates as plain dates | **Timestamps** (when something happened or is booked for a set time): stored in UTC, and shown in the time zone of the site where the event happened, labeled when it differs from the viewer's. Intervals such as "every 4 hours" are calculated in UTC. **Dates** (birth, expected delivery, a follow-up or vaccination due, an appointment day): stored as plain dates with no time zone, and never converted. **Estimated dates**, such as "about 1980", are stored and marked as estimated | A timestamp means one moment everywhere. A date such as a birthday is the same day everywhere: converting it through UTC can move it by a day. The site's local time is the clinical truth for whoever reviews the record |

*Configuration: March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How are country and institution differences held as settings, without separate versions? | | | |

*Connections: March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which outside systems does the first release exchange data with: national reporting, insurers, laboratory instruments, referral partners? | | | |
| Does Elevate extend SunPlus financial accounting, integrate with it, or rebuild it, and how are postings reconciled? | | | |
| How do exchanges queue and retry over poor connections? | | | |

### 5.4 Security and Privacy

Sign-in, permissions, audit, encryption and secrets, meeting Quality and Safety's privacy and safety requirements.

*January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which sign-in and identity service (for example Keycloak, or the framework's own)? | | | |
| Where are secrets and keys kept, for development and at each hospital? | | | |
| Which tools scan code and its dependencies for vulnerabilities and license problems? | | | |

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How do people sign in, including on shared computers, and how are passwords reset with no IT staff? | | | |
| How are roles, emergency access and auditing handled? | | | |
| How is data encrypted, stored and sent, and how do security updates reach rarely connected sites? | | | |
| Where is each hospital's data held, what leaves the hospital, and how is each country's law met? | | | |

### 5.5 Quality and Testing

What is tested and how; the automatic checks every change must pass.

*Tools: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which test frameworks for the back end, the front end and end to end (for example pytest, Vitest and Playwright)? | | | |
| Which tools check style, formatting and types on every change? | | | |
| How are slow and interrupted networks simulated in testing? | | | |

*Approach: March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| What is tested automatically, and what by hand, including on a slow network? | | | |

### 5.6 Deployment and Maintenance

Packaging, versioning, upgrades, rollback, monitoring, backup and the software bill of materials.

*Tools: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which server operating system at the hospital (for example Ubuntu Server, long-term support)? | | | |
| How is the application packaged and installed (for example Docker containers)? | | | |
| Where are central services and test environments hosted, and at what cost? | | | |
| Which tools monitor installations and collect errors (for example Prometheus and Grafana)? | | | |
| Which tool takes and verifies backups? | | | |
| Which service sends text messages and email to patients and staff? | | | |
| Which tool produces the release-level software bill of materials (SBOM) for the whole product, and in which format (SPDX or CycloneDX)? | | | |

*Release and upgrade: March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How often is Elevate released, and for how long are older releases supported? | | | |
| How do upgrades reach rarely connected hospitals, and how are they rolled back? | | | |

*Operations and performance: June 2027, with Implementation*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How is each installation set up, monitored, backed up and recovered, and in what time? | | | |
| What daily checks can a hospital with no IT staff carry out? | | | |
| What are the targets for speed, users at once, and data volume, by archetype? | | | |

### 5.7 Definition of Done

*March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| What must be true before a change, a module and a release are each complete? | | | |

## 6. Design System

How users experience Elevate. Accountable: Product, through the user experience designer; implemented by Technical in the UI Component Library.

| Area | Covers |
|---|---|
| Visual language | Colors, type, icons, spacing |
| UI components | The catalog of approved components, matched one for one in the UI Component Library |
| Interaction patterns | Forms, searches, confirmations, alerts and errors |
| Workspaces and navigation | How each persona's workspace is arranged; menus, worklists, moving between patients and tasks |
| Accessibility | For staff new to computers, low vision, and shared and small screens |
| Localization | Languages, numbers, currencies, names; dates and times in local formats, with timestamps shown in the site's time zone and dates shown as stored (section 5.3) |
| Responsive and offline behavior | Phones, tablets and computers; how working offline is shown |

*April 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which component library or styling system carries the design system? | | | |
| How do tablets and phones run Elevate: in the browser, as an installable web app, or as a native app? | | | |
| How are languages, currencies and calendars handled? | | | |
| Which devices, browsers and printers are supported, at what minimum specification? | | | |
| How is the shared design system built into the code? | | | |
| Which tool manages translations of the screens? | | | |

## 7. Shared Libraries

The shared libraries are living code, maintained in the development environment, not documents.

| Library | Contains |
|---|---|
| Engineering Library | Shared services, utilities, programming interfaces, frameworks, templates and scaffolding for new modules |
| UI Component Library | Implemented components, layouts and patterns, such as the patient banner, date and dose entry, worklists, alerts and offline indicators |

## 8. Ownership

| Deliverable | Accountable | Key contributors |
|---|---|---|
| Foundation decisions | Technical | Product; Quality and Safety |
| Engineering Standards | Technical | Quality and Safety |
| Design System | Product | Technical; Quality and Safety |
| Privacy and safety requirements | Quality and Safety | Technical; Product |
| Engineering Library | Technical | Product |
| UI Component Library | Technical | Product |
| Module specifications | Product | Technical; Quality and Safety |
| Release artifacts and SBOM | Technical | Quality and Safety |

## 9. Software Bill of Materials

Every release of Elevate has one release-level SBOM covering the whole product. Components may have their own SBOMs, which roll up into it. It is produced automatically by the release process, in a standard format (section 5.6).

## 10. How the Standards Are Kept

- **In the repository.** The standards, the shared libraries and the agents' standing instructions live together in the code repository, so that engineers and agents read the same thing.
- **Changed by review.** A change to a standard or a shared library is reviewed like code by its accountable team, and announced to every engineer.
- **Enforced by tools.** Automatic checks flag code that bypasses a shared component or breaks a convention.
- **Learned once.** When a mistake is found, the fix goes into the standards and the agents' instructions, so that it is not repeated.

## 11. Timeline

| Due | Deliverable |
|---|---|
| January 2027 | Foundation decisions marked January gate agreed and recorded |
| March 2027 | Engineering Standards written; first Engineering Library, before the build begins |
| April 2027 | Design System written; first UI Component Library |
| June 2027 | Remaining decisions: operations, performance and AI in the product |
| Each release | Standards and libraries updated; release-level SBOM produced |

## 12. Sign-off

| Role | Decision | Date | Notes |
|---|---|---|---|
| Technical lead | [Agreed] | [Date] | |
| Product lead | [Agreed for the Design System; reviewed] | [Date] | |
| Quality and Safety lead | [Reviewed] | [Date] | |
| Implementation lead | [Reviewed] | [Date] | |
| Executive steering committee | [Confirmed at the January gate] | [Date] | |
