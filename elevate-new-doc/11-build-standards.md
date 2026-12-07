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

The **Options** column offers common starting choices for each question, with paid products marked. They are a prompt, not a short list: add, remove or replace them, noting each option's cost and whether it is already in the Adventist technology ecosystem. Then fill in the **recommendation** and the **rationale**, including why any paid or outside product is worth its cost. Where an answer names a product, give the product and, where it matters, its version.

**Every answer must work for the hardest case:** a small or regional hospital that is rarely or intermittently connected, with no IT staff. It must keep patients safe and their data private, be one product for every institution, and be supportable by a small central team (main document, section 3; 07 Institutional Readiness).

**GC standards in this draft.** The answers filled in this version come from the General Conference's own development standards and practice, so that Elevate starts where Adventist Technology already is. Each rationale says where its answer comes from. The first decision, the technology stack, has two GC paths, and a question to settle with it: whether to build on an existing open-source hospital system (1.1). SunPlus leadership decides both; hosting is also SunPlus leadership's decision. Questions left blank have no GC standard yet, and stay with the Technical team. The GC's digital sovereignty principle runs throughout: own the data, own the datacenter, own the platform.

### 1.1 First decision: the technology stack

The first decision for SunPlus leadership is the technology stack Elevate is built in. It sets the back end and the FHIR library (5.1), and it decides which GC engineer is assigned to work with the Technical team. The General Conference develops in two environments and has no administrative preference between them:

- **Path A, .NET.** C# with ASP.NET Core. The GC and SunPlus both have substantial experience with .NET on the back end and SQL Server providing database services. This path is closest to what Jonathan Brauer and the GC's .NET team would recommend.
- **Path B, Java with Spring Boot.** Healthcare more often builds on a Java back end: much of the open-source health software used in hospitals like Elevate's, such as OpenMRS and the HAPI FHIR server, is written in Java. The GC's most recent projects are written in Spring Boot, with Claude.
- **The front end is likely the same either way.** Angular or React. The GC is equally comfortable with both and has the most experience with Angular.
- **The database is PostgreSQL either way.** Patient data stays in country, so every hospital would have to license and maintain its own SQL Server, which is not sustainable for mission clinics. For support and license cost, the GC recommends PostgreSQL on both paths (5.3).

Both paths are open source, .NET included, and both run on Ubuntu in Docker containers with PostgreSQL, so neither carries a license fee. Whichever path SunPlus chooses, use it for the whole application, and record the choice in the decision log first.

**Build new, or build on an open-source base?** The main document sets Elevate apart from commercial systems, which were not built for mission conditions, and building on one would also put the ownership of the whole solution at risk. The question in 5.1 is whether to build on an open-source hospital system that already exists, such as OpenMRS. OpenMRS is written in Java and reports use in more than 8,000 health facilities in over 80 countries, many in settings like Elevate's. Building on it would give Elevate a working base from the start, and would settle the stack: Path B, with React for the screens. Its license (MPL 2.0 with a healthcare disclaimer) lets SunPlus keep its own modules closed, while changes to OpenMRS's own files stay open source. Whether to open source Elevate itself is a separate decision for SunPlus leadership. The GC has no preference here. Settle this question with the stack, before the January gate.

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

Elevate will be built by about ten engineers at once, most working with AI agents: six product engineers, two platform engineers, and engineers from church-affiliated teams, all paid staff. An agent writes code quickly, but it knows only what it is given, and it does not coordinate with other engineers' agents. These practices keep many engineers and their agents building one product. They are the starting point; the Technical team adopts or changes them in section 5.2.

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
- **The same environment for everyone.** Every engineer uses the same approved tools and a shared, reproducible working environment.
- **Learn once, teach every agent.** When a mistake is found, the fix goes into the shared instructions, so that no agent repeats it.
- **SunPlus owns the code.** The code, its history and the design system are held in an account SunPlus controls, with the primary copy, or a full mirror of every commit and branch, in the GC's central repository within Adventist.Cloud.

**GC additions:** the practices below come from the General Conference's agentic development standards and its teams' work.

- **Secrets never reach the repository.** A scanner checks for passwords and keys before every commit and again in the pipeline.
- **Business logic lives in the code.** No significant logic goes into database stored procedures, where people and agents cannot easily review it.
- **Every system has an MCP connection,** so AI services reach Elevate only through its own access and audit services.
- **An AI reviewer reads every change.** It takes its rules from the branch being merged into, so a change cannot rewrite its own reviewer.
- **Try to break it.** Agents attack risky changes before they merge, and each release is checked to be exactly the code that was tested.
- **Fix vulnerabilities on a clock.** Critical, exploitable flaws are fixed in production within 48 hours and high ones within 7 days. Nothing runs past its end of support.

## 5. Engineering Standards

How we engineer. Accountable: Technical.

### 5.1 Architecture and Technology Stack

The stack, structure and boundaries of Elevate; what the shared foundation owns and what modules may not change.

*Build or adopt: January gate, with Mission*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Does Elevate build new, or build on an existing open-source health system? Score each option against the hardest case: offline working, whole-hospital scope, integration with SunPlus financial accounting, safety governance, and support by a small central team. | Build new; build on OpenMRS with its O3 front end (a medical record widely used in Africa, including Kenya's national KenyaEMR); build on Bahmni (OpenMRS with Odoo for billing and the back office); build on OpenEMR (an outpatient record designed mainly for US clinics) | | |
| Whatever is chosen, what does Elevate borrow from existing systems? | The CIEL concept dictionary for clinical terms; FHIR compatibility with OpenMRS sites, so data can be exchanged; lessons from KenyaEMR's experience in the same country setting; none | | |

*Development tools: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Where is the code held, and under whose account (for example GitHub)? | GitHub, in an organization SunPlus owns; GitLab, hosted or self-hosted; Azure DevOps; the code host SunPlus already uses | The GC's central repository: self-hosted GitLab (free edition) in Adventist.Cloud, in a group SunPlus administers. A team that keeps another tool mirrors every commit and branch to it. | GC requirement: every Church-owned code base lives inside Adventist.Cloud, as the primary or as a full mirror. Self-hosted GitLab is the GC's preferred direction (June 2026). |
| Where is work planned and tracked: tasks, defects, specifications (for example GitHub Issues and Projects)? | GitHub Issues and Projects; Jira (paid); Azure Boards; the tracker SunPlus already uses | Issues and boards in the same GitLab instance. | Follows from the repository choice: specifications and decisions stay beside the code, inside Adventist.Cloud, at no license cost. |
| Which service runs the automatic checks and builds on every change (for example GitHub Actions)? | GitHub Actions; GitLab CI; Azure Pipelines; Jenkins, self-hosted | GitLab CI, with required checks that block a merge. | GC practice: a failed test or scan stops the merge instead of warning. Checks that only warn were one of the main gaps in our own work. |
| Which AI coding tools do engineers use (for example Claude Code or GitHub Copilot)? | Claude Code (paid); GitHub Copilot (paid); Cursor (paid); OpenAI Codex (paid); one standard tool, or a small approved set | Claude Code, used only under an enterprise data use agreement. Volunteers use the same covered accounts. | The GC's development teams build with Claude Code. Church content goes only into AI tools covered by an enterprise data use agreement, never consumer accounts. |
| Which code editor is standard (for example Visual Studio Code)? | Visual Studio Code; JetBrains editors such as PyCharm (paid); Cursor (paid); engineer's choice with shared settings | | |
| How does every engineer get the same working environment (for example development containers)? | Development containers (Docker); GitHub Codespaces (free hours, then paid); a scripted local setup; virtual machines | Development containers, with one isolated copy for every AI session: its own branch, ports and database. | GC practice: most of our teams already work this way, so several AI sessions run side by side without colliding. |

*The application: January gate*

The back end and FHIR library follow the technology stack chosen in 1.1. The front end is likely Angular or React, and the database PostgreSQL (5.3), on either path.

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which front-end framework builds the screens (for example Vue.js or React)? | Vue.js; React; Angular; Svelte | Angular or React, on either path. The GC is equally comfortable with both and has the most experience with Angular. | The good news: the front end is likely the same whichever stack SunPlus chooses (1.1). Both are open source and work well with .NET and with Spring Boot. |
| Which back-end language and framework (for example Python with Django or FastAPI, or another)? | Python with Django; Python with FastAPI; TypeScript with Node.js; Java with Spring Boot; C# with .NET; the stack SunPlus already uses | Two paths, and SunPlus leadership chooses one (1.1). Path A: C# with ASP.NET Core (.NET). Path B: Java with Spring Boot. | The GC's two development environments, with no administrative preference between them. Both are open source. Avoid adding a third language. |
| What style of programming interface between screens and server, and for outside systems (for example REST and FHIR)? | REST described with OpenAPI; FHIR REST for outside systems; GraphQL; REST inside and FHIR outside | REST with OpenAPI inside, FHIR R4 outside, plus an MCP server for AI services. | GC standard (December 2026): every system we develop has an MCP connection. Elevate's MCP server goes through the platform's access and audit services like any other interface. |
| Which library or server handles FHIR exchange (for example HAPI FHIR or a Python FHIR library)? | HAPI FHIR (Java server); Python FHIR libraries; a FHIR layer over Elevate's own tables; another open-source FHIR server | Follows the stack (1.1): HAPI FHIR on the Java path; the open-source Firely SDK on the .NET path. | HAPI FHIR, the best-known open-source FHIR server, is written in Java. Firely is the established open-source FHIR library for .NET. |
| How does decision support plug into the record: drug checks, alerts and reminders? | CDS Hooks, the standard Bahmni uses; rules built into Elevate; an external rules engine | | |

*Deployment: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Does each hospital run its own server, is it hosted centrally or regionally, or a mix by connectivity? | A server at every hospital; central or regional hosting with an on-site fallback; a mix by network level (N1 and N2 on site, N3 hosted); small sites sharing a regional server | Suggested: a server at the hospital where the network is poor; otherwise church-owned regional hosting in Adventist.Cloud, such as the SID data center. Not public cloud by default. Hosting is SunPlus leadership's decision. | GC digital sovereignty: own the data, own the datacenter, own the platform. Public cloud only for a specific use with a clear strategic advantage. |
| What server hardware does each archetype need, B to D, with power protection, and at what cost? | One small server with backup power; two servers for failover; a larger server for archetype D; existing hospital hardware where suitable; solar or inverter backup | | |
| How does the central team support and upgrade each installation over poor links? | Secure remote access when connected; updates downloaded in stages and applied when connected; physical media for rarely connected sites; a local person following a scripted procedure | Remote management over a connection reserved for the technology team, with a named account for each person. No shared passwords, and none sent by email. | GC practice for its own servers: named administrator accounts, a management-only VPN for the technology team, and credentials shared through a secure channel. |

*Offline working: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which work must continue with no internet, no hospital network or no server? | All clinical work; a defined essential set (registration, triage, orders, medicines, results); a list for each persona; reading records only | | |
| Where is data held offline: on the device, on the hospital server, or both? | On the hospital server only; on each device, synchronizing with the server; both, with the server as the hospital's source of truth | | |
| How are conflicting changes detected and resolved, and which go to a person to decide? | Last change wins, with history kept; merge field by field; flag for a person to decide; some records changed on only one device at a time | | |
| How will offline working be proved in the first months, before the build depends on it? | An early prototype tested under simulated outages; a pilot ward at a partner hospital; a test lab with interrupted networks | | |

*AI in the product: June 2027, with Quality and Safety*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Does the first release include any AI services for users? If so, which, where do they run, and how does a person check their output? | None in the first release; drafting aids a clinician reviews; translation aids; forecasting for stock and staffing, away from patient care | Only through providers under an enterprise data use agreement, and only after review by the privacy officer and Quality and Safety. Patient data never goes to consumer AI. | GC practice: even an AI review step in our own pipeline waits for security and data governance sign-off. The GC's AI agreements set where Church data may go. |

### 5.2 Development and AI-Assisted Engineering

Coding conventions, repositories, branching, review and documentation; the best practices in section 4; the standing instructions every agent reads.

A sample of those standing instructions accompanies this document: **CLAUDE.md**, the file AI coding agents read at the start of every session. It puts the Build Principles, the data rules, the use of the shared libraries and the best practices in section 4 into the agents' own instructions, with placeholders for the decisions below. The team completes it from the answers in this document and places it at the root of the code repository; tools other than Claude Code read the same content from a file named AGENTS.md.

*January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Adopt, change or add to the best practices in section 4? | Adopt as written; adopt with changes; adopt in stages | Adopt as written, with the GC additions at the end of section 4. | The practices match how the GC's teams already work. The additions close the gaps we found in our own work. |
| Do volunteers from church-affiliated teams use the same tools and rules as staff? | The same tools and rules as staff; the same rules with their own tools; a separate contribution route reviewed by staff | The same tools and rules as staff, in the same repository, each with a named account. | GC standard (June 2026): all development runs through one managed team and repository. Side arrangements with outside developers have left code the Church could not find or support. |
| How is every change reviewed by a second engineer, and safety-relevant changes flagged to Quality and Safety? | Repository rules requiring a reviewer and code owners; labels or code areas that trigger Quality and Safety review; a safety checklist in every change request | Branch rules that require a code owner's approval, an AI review of every change, and a safety label that routes the change to Quality and Safety. | GC practice: a person approves every merge. The AI reviewer takes its rules from the branch being merged into, so a change cannot rewrite its own reviewer. |
| How do product teams' specifications become code, tests and walkthroughs? | Specifications kept in the repository, which agents read; specifications in the tracker, linked to each change; acceptance tests written from each specification; a walkthrough recorded with each module | Clickable prototypes first, an approved design before any code, and acceptance tests written from the specification by a session that never sees the code. | GC practice in our agentic workflows; blind acceptance tests are just starting. |

### 5.3 Data and Interoperability

Use of the data model (10 Data Model), naming, code systems, validation and exchange with outside systems.

*Data: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which database at the hospital and centrally (for example PostgreSQL)? | PostgreSQL; MySQL or MariaDB; Microsoft SQL Server (paid); the database SunPlus already uses | PostgreSQL, at the hospital and centrally, on either path. | GC recommendation. Patient data stays in country, so the database runs on local servers. With SQL Server, each hospital would need its own licenses and someone to maintain them, which is not sustainable for mission clinics. For support and license cost, SQL Server is not the GC's preferred path. PostgreSQL has no license cost, works with .NET and Java, and already runs myGC. |
| Which storage on devices for offline work (for example the browser's own database, or SQLite)? | The browser's own database (IndexedDB); SQLite on the device; PouchDB; none, with the hospital server as the only store | | |
| What synchronizes devices, hospital servers and the center? Built, or an existing open-source engine? | Built in-house on the data model; CouchDB and PouchDB replication; PowerSync or ElectricSQL (open source, with paid services); RxDB | | |
| Which reporting and analytics tool (for example Metabase or Apache Superset)? | Metabase; Apache Superset; Grafana for operational dashboards; reports built into Elevate; Power BI (paid) | | |
| Which tool manages changes to the database structure at upgrade? | Alembic (Python); Django migrations; Flyway; Liquibase | | |
| Where does business logic live? | In the code base; in database stored procedures; split between them | In the code base. No significant logic in stored procedures. | GC standard (December 2026): logic in the code is easier for AI to work with, and both people and machines can review it. |

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Confirm or change the draft: Elevate's own tables for storage, FHIR R4 for exchange (10 Data Model). | Elevate's own tables for storage, FHIR for exchange; FHIR resources stored directly; tables shaped closely on FHIR | | |
| Answer the data model's open questions, in its section 24. | Answered question by question in 10 Data Model, section 24 | | |
| Which code systems for diagnoses, tests and medicines, supplied how by each country pack? | A shared clinical vocabulary, such as CIEL, that screens record in, mapped to ICD, LOINC and SNOMED CT, with national codes in each country pack; ICD-10 or ICD-11 for diagnoses; LOINC for tests; national medicine lists or the WHO ATC classification; SNOMED CT where licensed; code lists and mappings carried in each country pack | | |
| How are dates and times stored, calculated and shown? | Timestamps in UTC; dates as plain dates | **Timestamps** (when something happened or is booked for a set time): stored in UTC, and shown in the time zone of the site where the event happened, labeled when it differs from the viewer's. Intervals such as "every 4 hours" are calculated in UTC. **Dates** (birth, expected delivery, a follow-up or vaccination due, an appointment day): stored as plain dates with no time zone, and never converted. **Estimated dates**, such as "about 1980", are stored and marked as estimated | A timestamp means one moment everywhere. A date such as a birthday is the same day everywhere: converting it through UTC can move it by a day. The site's local time is the clinical truth for whoever reviews the record |
| How is money stored and calculated? | Whole numbers of the currency's smallest unit, with the currency; fixed-point decimals; floating-point numbers | **Exact, as whole numbers of the currency's smallest unit, always with the currency. Never floating-point numbers** | Floating-point numbers cannot hold most amounts exactly, so totals drift and ledgers stop agreeing. Bahmni's Odoo layer stores prices as floating-point numbers |

*Configuration: March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How are country and institution differences held as settings, without separate versions? | Layered settings: product, country pack, institution, role; versioned settings in the database; feature switches; one code base with no copies | | |
| How are a hospital's settings kept from becoming a separate version of the product? | One product with layered settings; a copy of the configuration for each hospital | **Every hospital runs the same product. Its differences are settings within declared limits, never a copy of the product's configuration or code** | Bahmni tells each site to copy its configuration and build its own, so sites drift apart and upgrades get harder |

*Connections: March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which outside systems does the first release exchange data with: national reporting, insurers, laboratory instruments, referral partners? | DHIS2 for national reporting; national insurance formats; HL7 version 2 or ASTM for laboratory instruments; FHIR for referral partners; SunPlus financial accounting | | |
| Does Elevate extend SunPlus financial accounting, integrate with it, or rebuild it, and how are postings reconciled? | Extend SunPlus; integrate with SunPlus through postings; rebuild within Elevate | | |
| How do charges and payments reach SunPlus? | Daily summary journals sent to SunPlus; each transaction posted as it happens; a monthly upload | | |
| How is the ledger kept balanced? | A balance check that cannot be switched off; a check that can be configured | **Every journal entry balances, debits equal credits, and the check is locked: no setting or add-on can switch it off** | Bahmni's accounting add-on appears to disable the ledger's balance check, which should never be possible |
| How do exchanges queue and retry over poor connections? | An outgoing queue that retries until delivered; a message broker such as RabbitMQ; scheduled batch exchange; export and import by hand for rarely connected sites | | |
| How does anyone know when a link to another system fails? | An alert to central support and the hospital's IT officer; a dashboard only; retry silently | **Failed exchanges are retried, and a failure that persists alerts central support and the hospital's IT officer, with what is waiting** | Bahmni retries failed messages but alerts no one, so a broken link can go unnoticed |
| How is data exported in bulk for analysis or a national repository? | FHIR Bulk Data export; database extracts; DHIS2 exchange | | |
| How are incoming results and messages from outside systems adapted before they reach the record? | Configurable mapping and transformation hooks, as Bahmni does for laboratory results; an adapter for each system; none | | |

### 5.4 Security and Privacy

Sign-in, permissions, audit, encryption and secrets, meeting Quality and Safety's privacy and safety requirements.

*January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which sign-in and identity service (for example Keycloak, or the framework's own)? | Keycloak; the framework's own sign-in; Authentik; Microsoft Entra ID where institutions already use it; a church single sign-on if one exists | Keycloak. | Open source, and the base of IAM Adventist, the GC's federated identity project, so Elevate can later accept church sign-in. |
| Where are secrets and keys kept, for development and at each hospital? | Files kept out of the repository; the pipeline's encrypted secrets; OpenBao or HashiCorp Vault; encrypted files (SOPS) | Never in the repository or in email. A secrets scanner runs before every commit and again in the pipeline, with a one-time scan of history. The Technical team chooses the vault. | GC standard: secrets detection is the next addition to our agentic development strategy. It was the largest shared gap across our own repositories. |
| Which tools scan code and its dependencies for vulnerabilities and license problems? | GitHub Dependabot and code scanning; OSV-Scanner; Trivy; OWASP Dependency-Check; Snyk (free tier, then paid) | A free scanner, such as Trivy or OSV-Scanner, that fails the build on critical findings. Critical, exploitable flaws fixed in production within 48 hours, high within 7 days. | From the VividFaith 2.0 design. Nothing runs past its end of support. |
| How is the audit trail recorded? | On the server, tamper-evident; in the application database; by the browser | **On the server, for every view and change of a patient's record, tamper-evident, and impossible to switch off from any setting** | Bahmni's audit events are sent by the browser, kept as ordinary records, and can be switched off by an administrator |
| What security does every installation have on day one? | Secure defaults enforced at installation; hardening left to each site | **No sample or shared passwords; secrets kept out of files and the repository; encrypted connections everywhere, including between services; installation refuses to finish until defaults are changed** | Bahmni ships sample passwords, plain-text secrets and unencrypted connections between its services |

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How do people sign in, including on shared computers, and how are passwords reset with no IT staff? | A username and password for each person; quick switching with a PIN or badge on shared computers; single sign-on; resets by a hospital administrator or by SunPlus support | | |
| How are roles, emergency access and auditing handled? | Roles drawn from the personas; emergency access with a reason and later review; an audit log of every view and change | | |
| How is data encrypted, stored and sent, and how do security updates reach rarely connected sites? | Encryption of the server's disk; encrypted connections (TLS) everywhere; signed updates delivered in stages or on physical media | | |
| Where is each hospital's data held, what leaves the hospital, and how is each country's law met? | All patient data on the hospital's own server; hosting in-country where the law requires; encrypted backups held off site; only anonymous figures leave the hospital | Patient data on the hospital's own server or in a church-owned regional data center. Classify and handle it on the model of the GC Data Classification Policy (30-02). | GC digital sovereignty, and the GC's data classification and handling standards. |

### 5.5 Quality and Testing

What is tested and how; the automatic checks every change must pass.

*Tools: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which test frameworks for the back end, the front end and end to end (for example pytest, Vitest and Playwright)? | Back end: pytest, JUnit or Jest; front end: Vitest or Jest; end to end: Playwright or Cypress | | |
| Which tools check style, formatting and types on every change? | Ruff and mypy (Python); ESLint, Prettier and TypeScript; checks before each commit; the same checks in the pipeline | | |
| How are slow and interrupted networks simulated in testing? | Network throttling in browser tests; Toxiproxy; Linux network emulation (netem); a test lab with a real poor link | | |
| How are outside systems simulated in testing: laboratory analyzers, the image archive, insurers, text messaging? | Simulators for each, as Bahmni provides for its image archive; recorded test messages; test copies of partner systems | | |

*Approach: March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| What is tested automatically, and what by hand, including on a slow network? | Automated unit, integration and end-to-end tests; exploratory testing by test engineers; user testing by SMEs; tests under simulated poor networks | Automated unit, real-database and browser tests on every change. AI attack testing of risky changes before merge, automated attack testing each release, and an outside penetration test each year. | GC practice and the VividFaith 2.0 design. Attacking a change, not just testing it, has caught real faults in our own work. |

### 5.6 Deployment and Maintenance

Packaging, versioning, upgrades, rollback, monitoring, backup and the software bill of materials.

*Tools: January gate*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which server operating system at the hospital (for example Ubuntu Server, long-term support)? | Ubuntu Server (long-term support); Debian; Rocky Linux or AlmaLinux; Windows Server (paid) | Ubuntu Server LTS, always within its support period. | What the GC runs today. Paid extended support is only a short bridge while moving to a supported release. |
| How is the application packaged and installed (for example Docker containers)? | Docker containers with Docker Compose; a light Kubernetes (k3s) for larger sites; native packages; a single installer | Docker containers with Docker Compose. | Already in use across the GC family: myGC, and Hope Channel's Jetstream on Ubuntu and Docker. |
| Where are central services and test environments hosted, and at what cost? | A cloud provider the church already uses; a non-profit cloud program; SunPlus's own servers; GitHub for test builds | Suggested: Adventist.Cloud, which runs either path. Hosting is SunPlus leadership's decision. | GC digital sovereignty. Public cloud only for a specific use with a clear strategic advantage. |
| Which tools monitor installations and collect errors (for example Prometheus and Grafana)? | Prometheus and Grafana; Sentry (open source or hosted); Uptime Kuma; Zabbix | Prometheus and Grafana, plus a daily AI read of overnight production errors that proposes a fix for a person to review, where logs carry no patient data. | Prometheus and Grafana already run in Hope Channel's Jetstream fleet. The morning error scan is a live GC practice. |
| Which tool takes and verifies backups? | pgBackRest; Barman; restic or BorgBackup; scheduled database copies sent off site | | |
| Which service sends text messages and email to patients and staff? | Africa's Talking (paid per message); Twilio (paid per message); local mobile network gateways; an email service; WhatsApp Business (paid) | Africa's Talking, where it serves the country. | The GC already holds a service order with Africa's Talking. Check whether Elevate can use it. |
| Which tool produces the release-level software bill of materials (SBOM) for the whole product, and in which format (SPDX or CycloneDX)? | Syft; the CycloneDX tools; GitHub's dependency graph export (SPDX); Trivy | | |

*Release and upgrade: March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How often is Elevate released, and for how long are older releases supported? | Monthly; quarterly; twice a year. Older releases supported for the last two releases, or for twelve months | | |
| How do upgrades reach rarely connected hospitals, and how are they rolled back? | Staged download when connected; physical media; a regional relay; rollback by restoring the previous version and a database snapshot | Before each release, confirm the released code is the tested code. Where a site allows it, release to an idle copy, check it, then switch over. | GC practice: release checks and blue/green releases in our live workflows. |

*Operations and performance: June 2027, with Implementation*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How is each installation set up, monitored, backed up and recovered, and in what time? | Scripted installation; installation on site by an implementation specialist; remote installation; recovery from backup within hours, or within a day | One recovery baseline for every site (how much data may be lost and how fast service returns), then adjusted by archetype. | The GC's own approach to recovery objectives: one baseline for all data, customized for specific data sets. |
| What daily checks can a hospital with no IT staff carry out? | One daily status screen; check the backup finished; check the server and power; check synchronization | | |
| What are the targets for speed, users at once, and data volume, by archetype? | Seconds to open a record and to save an entry; users at once for archetypes B, C and D; patients and visits a year; data after five years | | |

### 5.7 Definition of Done

*March 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| What must be true before a change, a module and a release are each complete? | Reviewed and tested; documented; accepted by the core SMEs; safety-relevant changes cleared by Quality and Safety; released with notes and an SBOM | Every required check passes, the secrets scan included; the AI review is read; a second engineer approves; the core SMEs accept; Quality and Safety clears safety-relevant changes; released with notes and an SBOM. | Adds the GC's blocking checks and AI review to the options listed. |

## 6. Design System

How users experience Elevate. Accountable: Product, through the user experience designer; implemented by Technical in the UI Component Library.

| Area | Covers |
|---|---|
| Visual language | Colors, type, icons, spacing |
| UI components | The catalog of approved components, matched one for one in the UI Component Library |
| Interaction patterns | Forms, searches, confirmations, alerts and errors |
| Workspaces and navigation | How each persona's workspace is arranged; where people land (section 6.1); menus, worklists, notices, moving between patients and tasks |
| Accessibility | For staff new to computers, low vision, and shared and small screens |
| Localization | Languages, numbers, currencies, names; dates and times in local formats, with timestamps shown in the site's time zone and dates shown as stored (section 5.3) |
| Responsive and offline behavior | Phones, tablets and computers; how working offline is shown |

*April 2027*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which component library or styling system carries the design system? | Vuetify or PrimeVue (Vue); MUI or Mantine (React); Tailwind CSS with headless components; Bootstrap | | |
| How do tablets and phones run Elevate: in the browser, as an installable web app, or as a native app? | In the browser only; an installable web app that works offline; a native Android app; a web app wrapped as an app (Capacitor) | | |
| How are languages, currencies and calendars handled? | Translation files for each language; currency and number formats in each country pack; the Gregorian calendar in local formats; another calendar where a country uses one, such as Ethiopia | | |
| Which devices, browsers and printers are supported, at what minimum specification? | Recent Chrome, Edge or Firefox; Android tablets; low-cost Windows or Linux computers; thermal printers for labels and receipts; laser printers for reports | | |
| How is the shared design system built into the code? | A component library in the repository; Storybook to show and test each component; design tokens shared by code and design tools; agent instructions that point to the components | A component library in the repository, with agent instructions that point to it. AI builds two clickable prototypes on it, and users choose one before the plan is locked. | GC practice: prototypes first, built on our own component library. |
| Which tool manages translations of the screens? | Weblate (open source); Tolgee (open source); Crowdin (paid); translation files edited in the repository | | |

### 6.1 Where People Land: My Work

A standard set for the Design System, for the team to confirm. Every person lands in their own workspace, never on an empty page or a news page. Clinical staff often sign in mid-task; nothing should stand between them and their first patient.

- **Land on My Work for the role you are signed in as.** It shows your worklist (the patients, tasks or items waiting for you now), anything left unfinished with a way to resume it, and, for ward and shift-based staff, the unit you work in today, remembered from last time and easy to change.
- **Important hospital notices appear as a strip at the top of My Work** (the notification banner pattern), for example an analyzer down, an outbreak in force or a medicine out of stock. Each is targeted by role or unit, and can be dismissed once read.
- **General news lives in a Notice board in the menu:** events, chapel times, training and mission stories, with an unread count. It is never in the way of work.
- **Must-read safety notices use an interruption page,** shown once after sign-in. The person reads and confirms it, and the hospital has a record of who has read it. Used rarely, so that it is not ignored.
- **People with more than one role** choose the role at sign-in; the last choice is remembered, and each role has its own My Work.
- **Shared computers:** quick switching brings each person to their own My Work, never the previous user's screen.
- **Offline:** My Work and the latest notices work offline, marked with when they were last updated.
- **Different landings for different users:** leaders land on a dashboard of the hospital's day, which is their My Work; patients land on their own home in the patient app (appointments, results, bills); kiosks and wall screens, such as a bed board or a queue display, open straight onto that one screen.

One My Work design serves every persona, differing by configuration, not by code (section 2).

### 6.2 Interaction Patterns: Page, Drawer, Modal or Accordion

Starting standards for the team to confirm. Each pattern tells the user something different about where they are and what they must do.

| Situation | Use |
|---|---|
| A substantial task: a consultation, an admission, a long form | A page of its own |
| Seeing or acting on details while keeping your place in a list or worklist | A drawer that slides in from the right, full screen on phones. Bahmni's consultation panel is a working example |
| A decision or safety stop that must happen before anything else, such as an allergy override, a second-person check or a signature | A modal: short, and rare. For most important warnings, use an interruption page instead |
| Optional detail or long content on the same page | An accordion or a details section |
| Anything safety-critical: allergies, alerts, critical results | Always visible. Never folded away, and never only in a drawer |

Four rules apply to all of them:

- **Never lose work.** A drawer or modal closed by accident, or interrupted by a power cut or a lost connection, keeps its draft.
- **Accessible.** Each opens and closes from the keyboard, Escape closes it, focus moves in when it opens and back when it closes, and screen readers announce it.
- **One way to do each job.** The same kind of interaction always uses the same pattern, implemented once in the UI Component Library.
- **Small screens.** On tablets and phones, drawers become full-screen panels, modals stay short, and accordions work as they are.

### 6.3 Clinical Display Rules

- **Two identifiers on every patient screen:** the full name and the hospital number with its check digit.
- **Allergy status always shown in the patient banner:** an allergy, no known allergies, or not yet asked.
- **Color has fixed meanings:** red only for allergies and hard stops; amber only for out-of-range or overdue; triage colors only for triage. Color is never the only signal, and an empty list is never shown in red.
- **Every measured value has its unit,** and medicine doses are structured: medicine and strength, dose with unit, route and frequency.
- **No diagnosis on lists seen by porters, kitchens, community workers or the public.**
- **Dates and times follow section 5.3,** in the site's local format, never a format that can be misread.

### 6.4 Screen Standards

- **Body text at 16 pixels or larger,** and hints at 14 pixels or larger.
- **No disabled buttons for errors.** Keep the action available and, when it is pressed, show an error summary at the top that links to each problem.
- **Status messages are announced** to screen readers when they change.
- **Important confirmations stay on screen** until read; brief messages are only for trivial saves.
- **Check answers** before signing substantial work, such as an admission, a discharge or a claim.
- **One visual generation at a time.** New and old screens are never mixed in the same workflow. Bahmni's mix of old and new screens shows the same patient with different layouts, date formats and allergy placement.

### 6.5 Reference Sources

- **Must meet:** WCAG 2.2 at level AA; the WAI-ARIA Authoring Practices for how each component behaves; EN 301 549 version 4.1.1 as the accessibility checklist for installed software.
- **Model the patterns on:** the NHS design system, which since 2026 also covers staff-facing services, and the GOV.UK Design System.
- **Keep design values in:** the Design Tokens format, version 2025.10, so that design tools, code and AI agents share the same values.
- **Borrow from:** Material 3 Expressive for adaptive layouts, IBM Carbon for dense screens, and the Apple Human Interface Guidelines if tablets from Apple are used.
- **Check against:** Nielsen Norman Group research.
- **For safety-relevant screens:** IEC 62366-1 usability engineering, and the NHS Digital Technology Assessment Criteria as a checklist, with Quality and Safety.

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
