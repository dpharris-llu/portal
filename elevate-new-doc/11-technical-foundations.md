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

## 2. Due at the January 2027 Gate

**1. Platform and technology stack**

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| What languages, frameworks and database is Elevate built with, at the hospital and on devices? | | | |
| Browser, installed application, or both? | | | |
| Is the stack well suited to AI-assisted coding, and easy to recruit for? | | | |
| What licenses are needed, and what do they cost per hospital? | | | |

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

**6. AI-assisted coding with many engineers**

Elevate will be built by about ten engineers at once, most working with AI agents: six product engineers, two platform engineers, and volunteers from church-affiliated teams. An agent writes code quickly, but it knows only what it is given, and it does not coordinate with the agents of other engineers. Without shared foundations, ten engineers and their agents produce ten styles, conflicting changes and code nobody fully understands. These questions set the foundations every engineer and agent works within.

*Shared context: what every agent knows*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Where do the standing instructions for every agent live (coding standards, architecture, data model, design system, what never to do), and who maintains them? | | | |
| How are specifications, the decision log and the data model kept in the repository, so that agents read the same source of truth as engineers? | | | |
| How are the instructions themselves changed: reviewed like code, and announced to every engineer? | | | |

*Dividing the work*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How is work cut into small tasks, each traceable from a product team's specification to code, tests and walkthrough? | | | |
| How do engineers and their agents work in parallel without overwriting each other: branches, separate working copies, ownership of areas of code? | | | |
| Which parts of the code may each engineer change? How are the platform engineers' shared foundation and each product team's area protected, for example by named code owners? | | | |

*Review and quality gates*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How is "every change reviewed by a second engineer" enforced by the tools, not by habit? | | | |
| What must pass automatically before a person reviews: build, tests, type checks, style, security and license scans? | | | |
| Are tests written with every change, and how is a test written by an agent checked to be meaningful? | | | |
| How large may a change be before it must be split, so that a reviewer can understand it? | | | |
| With agents producing code faster than people can review it, how is review time planned so that it does not become the bottleneck? | | | |

*Safety, security and accountability*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| How are safety-relevant changes recognized and sent to Quality and Safety: by label, by area of code, or by the agent flagging them? | | | |
| What may an agent do on its own (run tests, open a pull request), and what never (merge, change the pipeline, touch secrets or production)? | | | |
| How are secrets, real patient data and outside code kept away from agents? Synthetic data only. | | | |
| Who is accountable for code an agent wrote: the engineer who accepted it? | | | |

*Tools, environment and cost*

| Question | Options | Recommendation | Rationale |
|---|---|---|---|
| Which AI coding tools are approved, at what cost per engineer, and do volunteers use the same tools? | | | |
| How does every engineer get the same working environment, so that code that works for one works for all? | | | |
| Where are the code and design system held (for example GitHub), so that SunPlus owns and controls them? | | | |
| How is a new engineer, or a volunteer, brought up to speed in their first week? | | | |

## 3. Due in March 2027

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

## 4. Due in June 2027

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

## 5. Sign-off

| Role | Decision | Date | Notes |
|---|---|---|---|
| Technical lead | [Agreed] | [Date] | |
| Product lead | [Reviewed] | [Date] | |
| Quality and Safety lead | [Reviewed] | [Date] | |
| Implementation lead | [Reviewed] | [Date] | |
| Executive steering committee | [Confirmed at the January gate] | [Date] | |
