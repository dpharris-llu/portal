![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Technical Foundations

*Supporting document to Project Elevate. Template to be completed by the Technical team. Owner: Technical.*

## 1. Purpose

The Technical team answers the questions below, led by the technical lead with the platform engineers. The first six are due at the January 2027 gate (main document, section 6.3). Each agreed answer is entered in the decision log. Product, Quality and Safety and Implementation review the answers.

**Preferences for every choice.** Prefer, in this order:

- **No-cost solutions,** such as open-source software with no license fee.
- **Products already in the Adventist technology ecosystem,** such as SunPlus.
- **Industry standards and best practices,** such as GitHub, considered as exceptions where they are clearly the better choice.

For each question, fill in the **options** considered, with their cost and whether they are already in the Adventist technology ecosystem; the **recommendation**; and the **rationale**, including why any paid or outside product is worth its cost.

**Every answer must work for the hardest case:** a small or regional hospital that is rarely or intermittently connected, with no IT staff. It must keep patients safe and their data private, be one product for every institution, and be supportable by a small central team (main document, section 3; 07 Institutional Readiness).

## 2. AI-Assisted Coding: Best Practices

Elevate will be built by about ten engineers at once, most working with AI agents: six product engineers, two platform engineers, and volunteers from church-affiliated teams. An agent writes code quickly, but it knows only what it is given, and it does not coordinate with other engineers' agents. These practices keep many engineers and their agents building one product. They are the starting point; the Technical team adopts or changes them in question 6.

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
- **Use what has already been built.** Extend what exists when necessary. Create something new only when the existing foundation cannot meet the requirement. Agents use the approved shared implementations, such as the patient banner or date entry, rather than writing their own (12 Elevate Build Standards).
- **SunPlus owns the code.** The code, its history and the design system are held in an account SunPlus controls, for example on GitHub.

## 3. Due at the January 2027 Gate

**1. Technology stack**

Each answer names a product, for example GitHub, Vue.js or React, Python, PostgreSQL, Claude Code or Visual Studio Code. Name the version where it matters, and note its cost and whether it is already used in the Adventist technology ecosystem.

*Development tools*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Where is the code held, and under whose account (for example GitHub)? | | | |
| Where is work planned and tracked: tasks, defects, specifications (for example GitHub Issues and Projects)? | | | |
| Which service runs the automatic checks and builds on every change (for example GitHub Actions)? | | | |
| Which AI coding tools do engineers use (for example Claude Code or GitHub Copilot)? | | | |
| Which code editor is standard (for example Visual Studio Code)? | | | |
| How does every engineer get the same working environment (for example development containers)? | | | |

*The application*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which front-end framework builds the screens (for example Vue.js or React)? | | | |
| Which component library or styling system carries the design system? | | | |
| How do tablets and phones run Elevate: in the browser, as an installable web app, or as a native app? | | | |
| Which back-end language and framework (for example Python with Django or FastAPI, or another)? | | | |
| What style of programming interface between screens and server, and for outside systems (for example REST and FHIR)? | | | |
| Which library or server handles FHIR exchange (for example HAPI FHIR or a Python FHIR library)? | | | |

*Data*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which database at the hospital and centrally (for example PostgreSQL)? | | | |
| Which storage on devices for offline work (for example the browser's own database, or SQLite)? | | | |
| What synchronizes devices, hospital servers and the center? Built, or an existing open-source engine? | | | |
| Which reporting and analytics tool (for example Metabase or Apache Superset)? | | | |
| Which tool manages changes to the database structure at upgrade? | | | |

*Security and identity*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which sign-in and identity service (for example Keycloak, or the framework's own)? | | | |
| Where are secrets and keys kept, for development and at each hospital? | | | |
| Which tools scan code and its dependencies for vulnerabilities and license problems? | | | |
| Which tool produces the release-level software bill of materials (SBOM) for the whole product, and in which format (SPDX or CycloneDX)? | | | |

*Testing*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which test frameworks for the back end, the front end and end to end (for example pytest, Vitest and Playwright)? | | | |
| Which tools check style, formatting and types on every change? | | | |
| How are slow and interrupted networks simulated in testing? | | | |

*Running it*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which server operating system at the hospital (for example Ubuntu Server, long-term support)? | | | |
| How is the application packaged and installed (for example Docker containers)? | | | |
| Where are central services and test environments hosted, and at what cost? | | | |
| Which tools monitor installations and collect errors (for example Prometheus and Grafana)? | | | |
| Which tool takes and verifies backups? | | | |
| Which service sends text messages and email to patients and staff? | | | |
| Which tool manages translations of the screens? | | | |

**2. Deployment**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Does each hospital run its own server, is it hosted centrally or regionally, or a mix by connectivity? | | | |
| What server hardware does each archetype need, B to D, with power protection, and at what cost? | | | |
| How does the central team support and upgrade each installation over poor links? | | | |

**3. Offline working**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which work must continue with no internet, no hospital network or no server? | | | |
| Where is data held offline: on the device, on the hospital server, or both? | | | |
| How are conflicting changes detected and resolved, and which go to a person to decide? | | | |
| How will offline working be proved in the first months, before the build depends on it? | | | |

**4. Data**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Confirm or change the draft: Elevate's own tables for storage, FHIR R4 for exchange (10 Data Model). | | | |
| Answer the data model's open questions, in its section 24. | | | |
| Which code systems for diagnoses, tests and medicines, supplied how by each country pack? | | | |

**5. Security and privacy**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How do people sign in, including on shared computers, and how are passwords reset with no IT staff? | | | |
| How are roles, emergency access and auditing handled? | | | |
| How is data encrypted, stored and sent, and how do security updates reach rarely connected sites? | | | |
| Where is each hospital's data held, what leaves the hospital, and how is each country's law met? | | | |

**6. Development practice with AI**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Adopt, change or add to the best practices in section 2? | | | |
| Do volunteers from church-affiliated teams use the same tools and rules as staff? | | | |
| How is every change reviewed by a second engineer, and safety-relevant changes flagged to Quality and Safety? | | | |
| How do product teams' specifications become code, tests and walkthroughs? | | | |

## 4. Due in March 2027

**7. Connections**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which outside systems does the first release exchange data with: national reporting, insurers, laboratory instruments, referral partners? | | | |
| Does Elevate extend SunPlus financial accounting, integrate with it, or rebuild it, and how are postings reconciled? | | | |
| How do exchanges queue and retry over poor connections? | | | |

**8. Configuration and devices**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How are country and institution differences held as settings, without separate versions? | | | |
| How are languages, currencies and calendars handled? | | | |
| Which devices, browsers and printers are supported, at what minimum specification? | | | |
| How is the shared design system built into the code? | | | |

**9. Testing and release**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| What is tested automatically, and what by hand, including on a slow network? | | | |
| How often is Elevate released, and for how long are older releases supported? | | | |
| How do upgrades reach rarely connected hospitals, and how are they rolled back? | | | |

## 5. Due in June 2027

**10. Operations and performance**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How is each installation set up, monitored, backed up and recovered, and in what time? | | | |
| What daily checks can a hospital with no IT staff carry out? | | | |
| What are the targets for speed, users at once, and data volume, by archetype? | | | |

**11. AI in the product**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Does the first release include any AI services for users? If so, which, where do they run, and how does a person check their output? | | | |

## 6. What Follows

The agreed answers become the Elevate Build Standards (12): 12A Engineering Standards and 12B Design System, with the Engineering Library and UI Component Library that implement them.

## 7. Sign-off

| Role | Decision | Date | Notes |
|---|---|---|---|
| Technical lead | [Agreed] | [Date] | |
| Product lead | [Reviewed] | [Date] | |
| Quality and Safety lead | [Reviewed] | [Date] | |
| Implementation lead | [Reviewed] | [Date] | |
| Executive steering committee | [Confirmed at the January gate] | [Date] | |
