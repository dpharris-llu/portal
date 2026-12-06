# Project Elevate: founding pack

*Draft for the founding group. December 6, 2026.*

> **Editor's notes: delete this box before sharing.**
>
> This pack is for a new group to set up the project and its leaders and make the decisions themselves. It includes the catalog, data model, personas, principles, institutional profiles and governance design **as drafts the group may adopt, change or replace**. The walkthroughs and the mock-ups are left out.
>
> Removed from the included material so it does not read as decided:
> - **Decision numbers** (D1 to D31) and every link to a walkthrough or mock-up.
> - **Names** of the steering committee members and the product owner in the governance design, replaced by role titles. Put them back if you want the group to see them.
> - The demonstration hospitals (Demonstration Mission Hospital, Lusaka Eye Hospital).
> - **The locked rules**: the governance design mentions them as examples. The rule list itself is not included.
>
> Kept as written, though each embodies earlier choices: the first roll-out (the 40 starred personas, presented as a draft); the module list and its archetype marks; the data model's tables and their FHIR basis; the personas; the twelve principles (you said you do not agree with all of them); the institutional profile; the five-authority governance design.
>
> The decision agenda (part 6) turns each earlier decision back into an open question with its options, and marks no option as preferred.

## Contents

1. Charter
2. The givens
3. The problem and the context
4. The stakeholders
5. Founding roles
6. The decision agenda
7. The first 90 days
8. Templates
9. Source library
10. Draft: design principles
11. Draft: institutional profiles
12. Draft: governance design
13. Draft: personas
14. Draft: product catalog (222 modules)
15. Draft: data model (267 tables)

# 1. Charter

**Name.** Project Elevate.

**Purpose.** To give Seventh-day Adventist healthcare institutions a dependable, affordable and sustainable information system that helps them provide safe, whole-person care, steward their resources and serve their communities.

**Sponsor.** SunPlus.

**First focus.** The hospitals and clinics outside the United States supported by Adventist Health International (AHI).

**What this group is asked to do.** Decide what Elevate is, for whom, in what order, how it is governed, how it is built and how institutions adopt it, and set up the people who will lead it. The group works from the givens (part 2) and the decision agenda (part 6). The drafts in parts 10 to 15 are starting material, not decisions: the group may adopt them, change them or replace them.

**Authority.** Within the givens, the group's decisions stand once recorded in the decision log, subject to the sponsor's approval of investment, scope and the appointment of leaders.

**What success looks like.**
- Clinicians spend less time on paperwork and more with patients, and care is safer because the right information is in front of them at the right moment.
- Institutions understand their finances, get paid by insurers and government schemes, and meet their reporting duties.
- Leaders can see how their institution is doing, including how it is fulfilling its mission.
- A new institution can go live in weeks, and its own staff can run the system day to day.
- The cost of owning the system is within reach of a small mission hospital.

**Timeline.** [To set: the date by which the founding decisions in part 6 are made, and the date of the first release.]

**Budget.** [To set by the sponsor.]

# 2. The givens

These are settled before the group begins. Everything else is the group's to decide.

| # | Given | Why |
|---|---|---|
| 1 | SunPlus owns the project. Its first focus is the Adventist institutions outside the United States supported by AHI | The sponsor's mission and the institutions it serves |
| 2 | It must serve hospitals and clinics with unreliable internet, little IT staff and small budgets | These are the conditions of the institutions it is for; most commercial systems were not built for them |
| 3 | It must keep patients safe and protect their privacy, under each country's law | A hospital system that harms patients or exposes their information fails, however well it does everything else |
| 4 | It is one shared product for many institutions, not a separate system for each hospital | Few institutions could build and maintain a system alone; sharing is the reason for the project |

# 3. The problem and the context

**The situation.** Many Adventist hospitals and clinics outside the United States work with unreliable internet, limited technical staff and tight budgets. Some use paper registers; some use systems built locally by a hospital or a small team; a few use commercial or open-source systems adapted for them. Over the years, individual institutions and dedicated teams have worked on these needs independently.

**What the group should gather before deciding** (evidence, not solutions):

| Question | Source | Status |
|---|---|---|
| How many institutions are in scope, by size, country and setting? | AHI, church health departments | [To gather] |
| What do they use today: paper, local systems, commercial or open-source systems? | Site surveys | [To gather] |
| How reliable are their internet and power? Who looks after their IT? | Site surveys | [To gather] |
| What must they report, and to whom (ministries of health, insurers, church)? | Country regulations, institutions | [To gather] |
| What has been tried before, and why did it last or fail? | Past projects, interviews | [To gather] |
| What can an institution afford for software, hardware, training and support? | Institution finance leads | [To gather] |
| What do staff and patients say gets in the way of care today? | Interviews, site visits | [To gather] |

# 4. The stakeholders

| Group | Who | Interest |
|---|---|---|
| Sponsor | SunPlus | Owns and funds the project |
| Partner | Adventist Health International | Supports the institutions in the first focus |
| Church | The Seventh-day Adventist Church, its health ministries and its institutions' boards | Mission, reporting and stewardship |
| Institutions | Hospitals and clinics, from rural clinics to academic medical centers | Use the system; may also contribute expertise and development |
| Institution leaders | Administrators, medical superintendents, matrons, finance and IT leads | Adoption, cost, staff time, risk |
| Staff | Clinicians, nurses, midwives, pharmacists, laboratory and radiology staff, front desk, billing, finance, stores, facilities, IT, chaplains, community health workers | Do their work with it every day |
| Patients and families | The people whose care and information it holds | Safety, privacy, access to their own information, cost of care |
| Communities | Households and community health workers | Outreach, prevention, follow-up |
| Governments and regulators | Ministries of health, data protection authorities, pharmacy, radiation and tax authorities | Reporting, licensing, law |
| Payers | National health insurance funds, private insurers, employers | Eligibility, claims, payment |
| Donors | Individuals, churches, foundations | Funding care and the project; reports on its impact |
| Suppliers and partners | Mobile money providers, laboratories, equipment makers, hosting and connectivity providers | Exchange of data and services |

# 5. Founding roles

The roles needed to convene the work. The permanent governance is for the group to decide (part 6, section G); a draft is in part 12.

| Role | Responsibilities | Time | Look for |
|---|---|---|---|
| **Sponsor representative** | Holds the givens, the budget and the appointment of leaders; unblocks decisions | A few hours a month | A SunPlus executive with authority to commit funds |
| **Project lead** | Runs the founding process: agenda, workshops, decision log, communication | Half to full time | Organized, trusted by institutions, neutral on the answers |
| **Clinical lead** | Speaks for patient safety and clinical practice; validates clinical facts | A day a week | A practicing clinician with experience in mission hospitals |
| **Product lead** | Shapes what the system does and in what order, with users | Half to full time | Experience of hospital workflows and of turning needs into a product |
| **Technical lead** | Proposes how it is built, run offline, secured and supported | Half to full time | Architecture experience in low-resource settings |
| **Implementation lead** | Speaks for how institutions adopt it: training, deployment, support | A day or two a week | Has taken a hospital live on a new system |
| **Finance lead** | Speaks for cost of ownership, sustainability and the financial modules | A day a week | A hospital or church finance officer |
| **Privacy and safety adviser** | Advises on data protection law and safety assurance until permanent roles exist | As needed | Health data protection or clinical safety background |

Each founding role should also have a deputy, so that no decision waits on one person.

# 6. The decision agenda

The decisions this group must make, as open questions. The order is a suggestion. Where a draft exists in parts 10 to 15, the question is whether to adopt it, change it or replace it. No option is marked as preferred.

**A. Purpose and principles**
1. What are the design principles? Draft: part 10. Adopt, change or replace?
2. What does Elevate promise every institution, whatever its size: for example ownership of its data, working without internet, multiple languages and currencies, standards-based exchange?
3. Is whole-person care (physical, mental, social, spiritual) a design requirement or a module?

**B. Whom it serves**
4. How are institutions described? Draft: part 11 (complexity, network, IT capacity). Adopt, change or replace?
5. Is a specialty hospital (for example an eye hospital) its own kind of institution, or a profile of the same product?
6. Which institutions take part in development, and how?
7. Which countries come first?
8. Who are the users? Draft: part 13 (personas). Adopt, change or replace? Which share a workspace?

**C. Scope**
9. What is in scope? Draft: part 14 (222 modules). Adopt, change or replace?
10. What test decides whether a module stays in scope? Options: every module any institution asks for; only what a clinical or financial record depends on; only what the law requires; another test.
11. How far does each area go? For example human resources (records only, or payroll and recruitment too), facilities, education, research, governance (in Elevate, or left to other systems).
12. What is the first release for: which kinds of institution, which users, which path through the hospital? Draft: the starred personas in part 13. Adopt, change or replace?
13. Is there a single pilot path to build first, and which?

**D. Safety and privacy**
14. Which rules can no institution switch off (for example allergy stops, patient identification, units with every value)? Who may change them, and how?
15. What does the safety assurance process look like before a release and before an institution goes live?
16. How are patient identity and duplicate records handled where national IDs are unreliable?
17. How is restricted information (HIV, mental health, minors) protected?

**E. Technology and data**
18. How is each institution deployed: its own server, a regional server, hosted, or a choice?
19. How does it work offline, and how does data catch up?
20. What standard models the data? Draft: part 15 (HL7 FHIR R4 as the model, with Elevate's own tables). Options: FHIR resources as storage, openEHR, own tables mapped to FHIR, another.
21. What technology is the first code built on?
22. How are hospital and receipt numbers made so they never clash, even offline?
23. How is money stored and accounted for across countries and currencies?

**F. Configuration**
24. What can each country change, each institution change, and nobody change?
25. Is there a country pack per country? Is there a church (denominational) pack for church reporting?
26. Are menus designed per hospital, or worked out from configuration?

**G. Governance**
27. How are decisions made and recorded? Draft: part 12. Adopt, change or replace?
28. Who are the permanent leaders, and how are they appointed?
29. How are approvals kept in proportion to risk, so the project does not stall?
30. What happens in an emergency: a dangerous fault, a data breach?
31. How do institutions request changes, and how is one product kept without local versions?
32. Licensing and intellectual property: who owns what, and on what terms do institutions use it?

**H. Implementation and sustainability**
33. How does an institution adopt Elevate: readiness, training, data migration, go-live?
34. Does a clinic run its own installation, or share its parent hospital's?
35. How is Elevate paid for over time: development, hosting, support, training?
36. What are the main risks, and who owns each?

# 7. The first 90 days

| Weeks | Workshop | Who | Must produce |
|---|---|---|---|
| 1 | Founding meeting | Sponsor, all founding roles | Agreement on the charter and the givens; this agenda accepted or changed |
| 2 to 3 | Gather the evidence | Project lead, institution contacts | Answers to the questions in part 3 |
| 3 | Purpose and principles | All founding roles, two institution leaders | Decisions A1 to A3 |
| 4 to 5 | Whom it serves | All, plus staff from two or three institutions | Decisions B4 to B8 |
| 6 to 7 | Scope and the first release | All, plus domain experts | Decisions C9 to C13 |
| 8 | Safety and privacy | Clinical lead, privacy adviser, technical lead, domain experts | Decisions D14 to D17 |
| 9 | Governance | All founding roles, sponsor | Decisions G27 to G32; permanent leaders proposed |
| 10 to 11 | Technology, data and configuration | Technical lead, product lead, implementation lead | Decisions E18 to E23, F24 to F26 |
| 12 | Implementation, sustainability and the plan | All founding roles, sponsor | Decisions H33 to H36; a roadmap for the first release |

# 8. Templates

**Decision record** (one row per decision in the decision log)

| # | Date | Area | Decision | Why | Owner | Consulted | Approved by | Applies to |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |

**Risk register**

| # | Risk | Likelihood | Impact | Response | Owner |
|---|---|---|---|---|---|
| R1 | | | | | |

**Open questions**

| # | Question | Raised by | Due |
|---|---|---|---|
| Q1 | | | |

**Glossary**

| Term | Meaning |
|---|---|
| AHI | Adventist Health International |
| FHIR | HL7 Fast Healthcare Interoperability Resources, a standard for exchanging health data |

# 9. Source library

Inputs the group may consult. They are evidence, not decisions.

| Source | What it offers |
|---|---|
| AHI's 2016 software requirements specification for hospital information systems | Requirements gathered from Adventist hospitals |
| HL7 FHIR R4 | The international standard for health data exchange |
| WHO guidance (Surgical Safety Checklist, emergency triage for children, essential medicines, vision and other classifications) | International clinical standards |
| ICD-10 and ICD-11, LOINC, SNOMED CT, UCUM | Code systems for diagnoses, tests, clinical terms and units |
| Existing open-source and commercial hospital systems used in similar settings | What others have built, and what has lasted |
| Country regulations of the first countries | Reporting, data protection, insurance and tax rules |
| The drafts in parts 10 to 15 | Earlier exploratory work, offered as one input |
# 10. Draft: design principles

*Starting material for decision A1. The group may adopt, change or replace each principle.*

Every design decision is tested against these twelve principles.

| # | Principle | What it means |
|---|---|---|
| 1 | **Modular by design** | Institutions deploy only what they need. |
| 2 | **Progressive sophistication** | Capabilities grow with institutional maturity. |
| 3 | **Offline resilience** | Essential clinical workflows survive connectivity interruptions. |
| 4 | **Local by configuration** | Languages, currencies, taxation, regulations, formularies and clinical protocols are configurable. |
| 5 | **Interoperable by default** | External systems can participate without requiring replacement. |
| 6 | **Whole-person by design** | Physical, mental, social and spiritual care are intentionally supported. |
| 7 | **Affordable and sustainable by design** | Implementation, infrastructure, training and ongoing support are all considered, not simply licensing. Institutions can maintain, update, recover and operate the system throughout its useful life. |
| 8 | **Secure by default** | Privacy, security, auditability and patient safety are foundational. |
| 9 | **Longitudinal patient record** | Information follows the patient across the continuum of care. |
| 10 | **Locally operated, globally supported** | Institutions retain appropriate autonomy while benefiting from a shared product ecosystem. |
| 11 | **Simple by design** | Common tasks are intuitive and require minimal training and technical expertise. |
| 12 | **Unified product, configurable implementation** | Institutional differences are accommodated through configuration and modularity, never through separate versions of the code. |



# 11. Draft: institutional profiles

*Starting material for decisions B4 and B5.*

Three independent dimensions describe each institution and set its starting configuration. The institution can adjust from there. The profile also guides infrastructure requirements, implementation plans, training and support arrangements.

**Institutional complexity**

| | Archetype | Typical scope |
|---|---|---|
| **A** | Rural clinic | Primary care, basic diagnostics, dispensing, maternal health, community outreach |
| **B** | Small mission hospital | Ambulatory and basic inpatient care, maternity, emergency, laboratory, pharmacy, basic surgery |
| **C** | Regional hospital | Several specialties, inpatient departments, surgery, advanced diagnostics, full business operations |
| **D** | Urban tertiary hospital | Complex and specialized care, intensive care, sophisticated revenue cycle, advanced operations |
| **E** | Academic medical center | Tertiary care with health professions education, clinical research and advanced analytics |

**Network connectivity**

| | Connectivity |
|---|---|
| **N1** | Rarely connected |
| **N2** | Intermittent |
| **N3** | Reliable |

**Technical capacity**

| | Local IT capacity |
|---|---|
| **T1** | No dedicated IT staff |
| **T2** | A single technician |
| **T3** | An established IT team |

The dimensions vary independently. An urban hospital may have worse internet than a rural clinic elsewhere. Examples:

| Profile | Meaning |
|---|---|
| **A-N2-T1** | Rural clinic, intermittent connectivity, no IT staff |
| **C-N1-T2** | Regional hospital, rarely connected, one IT technician |
| **E-N3-T3** | Academic medical center, reliable connectivity, established IT team |

This gives 45 possible profiles from one product.


## Offline resilience

Offline resilience covers four different situations, each with its own requirement.

| Situation | Required capability |
|---|---|
| The internet connection is lost | The institution continues operating on its local installation. |
| The local server or network is lost | Defined critical workflows continue, with recovery when service returns. |
| A community worker is away from the institution | Selected mobile workflows work offline and synchronize later. |
| Connectivity is restored | Queued exchanges resume, with reconciliation and an audit trail. |

## Specialty hospitals

*Added December 6, 2026.*

A specialty hospital, such as an eye hospital, is not a sixth archetype. It is classified like any institution, by complexity, network and technical capacity, and then a specialty module is switched on at full depth. The same module runs at a lighter depth in a general hospital's specialty clinic.



# 12. Draft: governance design

*Starting material for decisions G27 to G30. Names have been replaced by role titles.*

## Governing principles

- **Mission directs the product.**
- **Quality and Safety establishes its non-negotiable boundaries.**
- **Product defines its capabilities and experience.**
- **Technical determines its architecture and engineering.**
- **Implementation adapts the product to each institution.**

Together, these authorities steward one globally shared, locally adaptable healthcare technology ecosystem: one product, many configurations, never many versions of the product.

**Globally governed. Locally configured. Institutionally operated.**

**Delegated authority.** Decisions are made at the lowest authorized level, within the boundaries set by Mission, Quality and Safety, Product and Technical. A decision is escalated when it exceeds those boundaries, not simply because it matters a great deal to the local institution. This protects each institution's autonomy while keeping the product whole.

**One shared product release, governed institutional adoption.** SunPlus releases one product to everyone; each institution adopts a release when it is ready, after its own validation and go-live clearance. A release can be safe to distribute before a particular hospital is ready to deploy it.

Governance is organized around **decision rights, not hierarchy**. The five authorities are complementary, not five layers of management. Quality and Safety is drawn as a **boundary around the other four**, including Mission, rather than as another approval step in a sequence.

## The five decision authorities

| Authority | Governing question | Owns | Accountable owner |
|---|---|---|---|
| **Mission** | Why and where? | Purpose, scope, investment, participating institutions, strategic priorities | SunPlus executive steering committee (members to be named) |
| **Quality and Safety** | Is it safe and responsible? | Safety standards, privacy, risk controls, release assurance, interpretation of legal requirements with qualified local experts | Elevate's clinical safety officer; privacy officer; each institution's clinical safety lead for its own site |
| **Product** | What should it do? | Capabilities, workflows, user experience, configurability, country packs as product deliverables, roadmap sequencing | Product owner (to be appointed) |
| **Technical** | How should it be built? | Architecture, standards, engineering, reliability, technical sustainability | Technical lead or chief architect |
| **Implementation** | How should it work here? | Deployment, installation, localization, configuration, training and adoption | Implementation lead, or the institution's designated owner |

Product comes before Technical: Product establishes what needs to be accomplished; Technical determines how. Each informs the other.


**No single point of failure.**

- **Interim approvers.** For each vacant role, the steering committee names an interim approver and records it in the decision log. The interim approver for Quality and Safety is a clinician who is not on the steering committee, so that safety-relevant changes can be approved now rather than waiting for the appointment.
- **Recusal.** Anyone who holds two roles in a decision (for example a steering committee member who also proposes a product change) takes part in only one of them, and the decision log says which.
- **Deputies.** Each group names a deputy who can act when the owner is away, so that no single person blocks a decision.

**Strategic priorities and roadmap sequencing are different decisions.** Mission sets strategic priorities (which countries, which kinds of institution, which outcomes first). Product sequences the roadmap within them and informs Mission.

## Approvals in proportion to risk

Governance rigor follows risk, so that a large product can evolve without an approval bottleneck.

- **Quality and Safety approves only safety-relevant changes.** A change is safety-relevant when it touches a locked or controlled rule; a hazard in the hazard log; patient identification; medicines (ordering, dispensing, giving); results, alerts or clinical decision support; or privacy. Quality and Safety is consulted on other clinical changes and informed of the rest.
- **Product approves architecture only when it changes product commitments** (what institutions can do, cost of ownership, offline behavior, performance targets). Otherwise Product is consulted.
- **Safety-critical user experience** (patient identification, medication ordering, results and alerts) is safety-relevant and needs Quality and Safety's approval.
- **When in doubt, ask Quality and Safety** whether a change is safety-relevant; the answer is recorded with the decision.

## Emergencies

Some decisions cannot wait for a forum. The emergency path is:

1. **Stop locally, at once.** Any institution's clinical safety lead may suspend a module at their own site immediately, with no other approval, and staff switch to the downtime procedure (`module_suspension` in the data model). Elevate's clinical safety officer is informed the same day.
2. **Stop everywhere.** Elevate's clinical safety officer may issue a **stop notice** to every institution, which takes effect at each site's next sync and cannot be dismissed locally until acknowledged.
3. **Fix fast, review fully.** An urgent fix ships after a fast safety check by the clinical safety officer (or the interim approver), and receives the full review within ten working days.
4. **On call.** Each group names an on-call contact for urgent decisions, and the list is kept with the forums below.

A **security or privacy breach** follows the same path: Quality and Safety decides the response and the notifications (to institutions, regulators and the people affected, often within 72 hours by law), with Technical and Implementation consulted and Mission informed.

## Disagreements and escalation

- **Safety disagreements** go to Quality and Safety, whose ruling stands.
- **Other product disagreements** (for example between domain experts and the product owner) go to the product council, then, if unresolved, to the steering committee.
- **An established clinical or professional fact cannot be overruled** by anyone; it is validated by domain experts (see below).

## Time limits on approvals

"Approves" can never silently mean "never". An approver answers within **five working days**, or **two working days** for an urgent item; after that, the request goes to the approver's deputy and then to the forum above. The decision log records when an approval was requested and when it was given.

## Legal deadlines

A regulatory deadline (for example a new claims format required by law by a set date) **outranks roadmap sequencing**. Product schedules it to meet the deadline, and Mission is informed when it displaces a strategic priority.

## Forums

| Forum | Cadence | Purpose | Chair |
|---|---|---|---|
| Executive steering committee | Quarterly | Direction, funding and strategic priorities | Steering committee |
| Quality and Safety board | Monthly, and at each release gate | Risk, hazards, safety and privacy assurance | Clinical safety officer (to be appointed) |
| Product council | Weekly | Product decisions and roadmap sequencing | Product owner (to be appointed) |
| Architecture review | As needed | Significant technical decisions | Technical lead (to be appointed) |
| Engineering review | Each pull request | Code quality and engineering standards | Development team |
| Implementation council | Weekly during rollout | Readiness and institutional needs | Implementation lead (to be appointed) |
| Local clinical safety review | Before go-live, then monthly | Site-specific clinical safety | Each institution's clinical safety lead |

## Every decision record

Each entry in the decision log records:

| Field | Meaning |
|---|---|
| **Group** | The authority the decision falls under |
| **Owner** | The one accountable role (later, a named person) who reaches and documents the decision |
| **Consulted** | Whose expertise or interests must be considered. A consultee gives input |
| **Approved by** | Whose concurrence is mandatory. An approver can withhold authorization |
| **Applies to** | Global product, country, institution, department or individual |

## Who validates and who decides

| Participant | Authority |
|---|---|
| Domain expert (clinician, nurse, midwife, pharmacist, accountant, chaplain) | **Validates** the correctness of domain knowledge. A product owner cannot override established clinical or professional facts |
| User | **Validates** usability and practical relevance |
| Product owner | **Decides** product behavior and functionality |
| Technical lead | **Validates** feasibility and **decides** the technical design |
| Quality and Safety | **Validates** that safety and privacy risk is acceptable, and **approves** where its approval is required |

## Control classes

Every rule and setting has a control class, which says how far it may be changed locally. (When it may change is a separate property: at will, from a date, at installation, immutable once used; see 05, Configuration Model.)

| Class | Local authority | Examples |
|---|---|---|
| **Locked** | Cannot be weakened locally. Changing it needs a global product decision with Quality and Safety's authorization | The rules in the product policy: allergy hard stop, two identifiers, nothing deleted, units stored with data; a country's triage scales |
| **Controlled** | May be adjusted within approved bounds. Tightening is the institution's ordinary decision; loosening, even within bounds, needs the institution's clinical safety lead | The high-risk medicines list (cannot drop the national or WHO core list); order sentences (within formulary dose limits); free-text doses (never at archetype A) |
| **Configurable** | May be adjusted by authorized institutional staff within established limits | Menus, prices, approval limits, number prefixes before first use |

The configuration register gives each setting's class and, for controlled settings, its bounds.

## Country requirements and country packs

A country pack is a **product deliverable, not a decision authority**.

| Aspect | Authority |
|---|---|
| Interpreting the country's legal requirements | Quality and Safety, with qualified local legal and compliance experts |
| Privacy and safety requirements | Quality and Safety |
| Country-specific functionality (the pack) | Product |
| Technical realization | Technical |
| Local activation and configuration | Implementation |

## The boundary between Product and Implementation

An institution identifies a need. **Can it be met through approved configuration?**

- **Yes:** Implementation configures, validates and deploys it locally.
- **No:** Product evaluates it as a product enhancement or a governed extension.

Quality and Safety applies to both paths. Neither path permits unauthorized local modification of the core product.

## Product governance and institutional governance

| Elevate product governance | Each institution's governance |
|---|---|
| Maintains the shared product | Operates its local implementation |
| Defines supported capabilities | Selects enabled capabilities |
| Establishes global safety boundaries | Enforces local safety requirements |
| Maintains default configurations | Maintains local configurations |
| Determines the product roadmap | Determines institutional adoption priorities |
| Releases software, one release for everyone | Decides when to adopt each release, and authorizes local go-live |
| Provides implementation tools | Manages organizational change |

Both work within the five authorities; every decision records which scope it applies to.

## Safety at every level

Quality and Safety's responsibility is held at several levels, following the UK's health software safety standards: **DCB0129** for the maker of the software and **DCB0160** for the organization that deploys it, each with its own clinical safety officer.

| Level | Safety owner | Responsibility |
|---|---|---|
| **Product** (Elevate as maker) | Elevate's clinical safety officer | The hazard log (06, Clinical Safety); locked rules; safety review of every release; telling institutions about known hazards |
| **Country** | National regulators and advisers, interpreted with Quality and Safety | The rules each country pack enforces |
| **Institution** (as deployer) | The institution's clinical safety lead, within its clinical governance | Go-live clearance; local hazards (downtime, power, scanners); controlled settings; training; incident reporting and learning; stopping use of a module that is unsafe there |
| **Department and individual** | Nurses in charge; every clinician | Using Elevate as trained; reporting near misses; overriding a suggestion when that is clinically right |

## Worked examples

| Decision | Group | Consulted or approving |
|---|---|---|
| Expand Elevate to another hospital network | Mission | Product, Quality and Safety, Technical |
| Establish supported countries and deployment priorities | Mission | Product, Technical, Implementation |
| Define the institutional archetypes and what each means | Mission | Product, Implementation |
| Define each archetype's default configuration | Product | Mission, Implementation |
| Suspend the medication module at one hospital after a dangerous error | Implementation (the hospital) | Its clinical safety lead (approves, at once); Elevate's clinical safety officer (informed) |
| Respond to a data breach | Quality and Safety | Technical, Implementation; Mission (informed) |
| Set how long an older release is supported | Product | Mission (approves), Implementation |
| Price Elevate for a new institution | Mission | Product, Implementation |
| Introduce AI-assisted clinical documentation | Product | Quality and Safety (approves), Technical, clinicians |
| Define how nurses document patient assessments | Product | Nursing experts (validate), Quality and Safety |
| Create the adaptive menu architecture | Product | Technical, Implementation |
| Determine mandatory prescribing safety controls | Quality and Safety | Product, Technical, pharmacists |
| Change a locked medication safety rule | Quality and Safety | Product, Technical, clinical experts |
| Select the database architecture | Technical | Product, Quality and Safety (approve) |
| Establish a hospital's base currency | Implementation | Local finance leadership |
| Configure department menus | Implementation | Department leadership |
| Authorize a hospital's operational go-live | Implementation | Quality and Safety clearance (approves) |

A one-page decision matrix (who decides, approves, is consulted and is informed) can be kept in step with this section for the steering committee.

**Open question:** the release support window itself (how many releases behind an institution may be, and for how long SunPlus supports an older release) is a Product decision with Mission's approval; its length is still to be set.



# 13. Draft: personas

*Starting material for decision B8. The people Elevate would serve, grouped by where they work; each would get a workspace. Titles are widely used terms; each country would supply local job titles.*

**\* Draft first roll-out.** A star marks the personas proposed for a first release for small mission, regional and urban hospitals: the typical core of a hospital information system at that level (registration and the outpatient flow, billing, cashier and insurance claims, pharmacy and laboratory, basic inpatient care, maternal and child health, surgery, stores and government reporting), the patient and the chaplain, and the people needed to configure the system, keep it running and clear it safely for go-live. Starting material for decision C12.

## Patient

1. Patient \*
2. Family
3. Guardian or legal proxy

## Community

4. Public
5. Community health worker
6. Rural dispensary nurse
7. Outreach coordinator
8. Public health officer

## Patient access and revenue cycle

9. Registration clerk \*
10. Appointment scheduler
11. Referral coordinator
12. Cashier \*
13. Billing clerk \*
14. Insurance claims officer \*
15. Revenue cycle manager
16. Clinical coder
17. Health records officer \*

## Clinical care: outpatient

18. Outpatient clinician \*
19. Outpatient nurse \*
20. Child health nurse \*
21. Specialist physician
22. Mental health counselor
23. Psychiatrist
24. Psychologist

## Dental care


25. Dental officer
26. Community oral health officer
27. Dental assistant

## Eye care


28. Eye clinic officer
29. Ophthalmic nurse
30. Optometrist
31. Ophthalmologist
32. Cataract surgeon
33. Retina specialist
34. Ophthalmic imaging technician
35. Optical dispenser
36. Community eye screener

## Clinical care: inpatient

37. Physician \*
38. Resident physician
39. Intensivist
40. Ward nurse \*
41. Nurse in charge \*
42. Nursing assistant
43. Pediatric ward nurse \*
44. Intensive care nurse

## Maternal and newborn care

45. Obstetrician-gynecologist
46. Antenatal and postnatal nurse-midwife \*
47. Labor ward midwife \*
48. Neonatal nurse

## Emergency

49. Triage nurse \*
50. Emergency clinical officer \*
51. Emergency physician
52. Emergency nurse
53. Paramedic

## Surgery

54. Surgeon \*
55. Anesthesiologist \*
56. Nurse anesthetist \*
57. Theater nurse in charge \*
58. Circulating nurse \*
59. Scrub nurse \*
60. Recovery room nurse \*

## Clinical support

61. Laboratory technologist \*
62. Laboratory technician \*
63. Phlebotomist
64. Blood bank technologist
65. Pathologist
66. Radiographer
67. Radiologist
68. Sonographer
69. Pharmacist \*
70. Pharmacy technician \*
71. Physiotherapist
72. Occupational therapist
73. Speech therapist
74. Respiratory therapist
75. Dietitian
76. Mortuary attendant

## Patient support

77. Chaplain \*
78. Medical social worker
79. Lifestyle medicine practitioner
80. Patient relations officer

## Finance and supply chain

81. Finance director
82. Accountant
83. Accounts payable clerk
84. Supply chain manager
85. Procurement officer
86. Storekeeper \*

## Operations and support

87. Support services supervisor
88. Housekeeper
89. Porter
90. Laundry attendant
91. Food service worker
92. Estates and maintenance manager
93. Maintenance technician
94. Groundskeeper
95. Biomedical engineer
96. Sterile processing technician
97. Security officer
98. Transport officer
99. Ambulance driver
100. Waste management officer

## Information technology

101. IT officer \*
102. Systems administrator \*
103. Network administrator
104. Help desk agent
105. IT support technician
106. Information security officer
107. Application analyst \*
108. Integration analyst

## Management and oversight

109. Hospital administrator \*
110. Medical superintendent \*
111. Matron \*
112. Night supervisor
113. Human resources officer
114. Nurse educator
115. Quality officer
116. Infection prevention nurse
117. Risk manager
118. Clinical safety lead \*
119. Privacy officer \*
120. Data analyst
121. Internal auditor
122. Research coordinator
123. Mission director
124. Development officer

## SunPlus (central)

125. Product owner
126. Elevate clinical safety officer \*
127. SunPlus support agent \*

## Not listed as personas

- **Merged into another persona:** patient navigator (patient relations officer or medical social worker); financial counselor (medical social worker, who does charity assessment and payment plans); inventory controller (storekeeper); database administrator (SunPlus and the systems administrator, since Elevate is a managed product).
- **Outside Elevate:** compliance officer and board member, whose work is in external systems (: the compliance register and the board's own portal); denominational oversight officer, an outside party who receives church returns.



# 14. Draft: product catalog

*Starting material for decisions C9 to C11. Eight domains, 31 product areas, 222 modules. The A to E columns are the default for each kind of institution (part 11); each institution could change it.*


| # | Domain | Focus | Product areas | Modules |
|---|---|---|--:|--:|
| 1 | Patient and Community | Connecting people, families and communities to care. | 3 | 23 |
| 2 | Clinical Care | Safe, coordinated, whole-person care across every setting. | 10 | 51 |
| 3 | Clinical Ancillary Services | Diagnostic, pharmacy and therapeutic services. | 3 | 16 |
| 4 | Revenue and Finance | Financial viability and stewardship. | 3 | 34 |
| 5 | Institutional Operations | The people, materials and facilities that make care possible. | 3 | 32 |
| 6 | Education and Research | Learning, discovery and knowledge. | 2 | 13 |
| 7 | Intelligence and Governance | Quality, accountability and mission outcomes. | 3 | 27 |
| 8 | Digital Foundation | Shared services every part of Elevate runs on. | 4 | 26 |
| | **Total** | | **31** | **222** |

**Archetype columns** (the default when an institution starts; each institution can change it): ● core, on by default · ◐ simplified version · ○ optional · — not typical.

★ especially important for Adventist institutions.



## Domain 1: Patient and Community


### 1. Patient access and records

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| PC-ACC-01 | Registration and master patient index | One record per person; duplicate detection, merge and unmerge; consent at registration | ● | ● | ● | ● | ● |
| PC-ACC-02 | Patient appointments | Clinic schedules, booking, reminders by SMS | ◐ | ● | ● | ● | ● |
| PC-ACC-03 | Referrals | Incoming and outgoing referrals, referral letters, feedback to the referrer | ● | ● | ● | ● | ● |
| PC-ACC-04 | Health information management | Chart tracking, record requests, release of information, retention and destruction | ◐ | ● | ● | ● | ● |
| PC-ACC-05 | Clinical coding | ICD-10 coding workbench, coding queues | — | ○ | ● | ● | ● |
| PC-ACC-06 | Document scanning | Scanned forms and outside records attached to the chart | ○ | ● | ● | ● | ● |
| PC-ACC-07 | National ID and insurer lookup | Verify identity and membership online when connected | — | — | ○ | ○ | ○ |
| PC-ACC-08 | Visitor management | Visitor passes and visiting rules, e.g. for isolation wards | — | — | ○ | ● | ● |
| PC-ACC-09 | Queue management | Walk-in queues and calling patients by number or name, on screens and by SMS | ● | ● | ● | ● | ● |

### 2. Patient engagement and virtual care

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| PC-ENG-01 | Patient portal and app | Results, appointments, bills and payments for patients | — | — | ○ | ● | ● |
| PC-ENG-02 | Telemedicine | Teleconsultations, specialist referral, store-and-forward images | ● | ● | ● | ● | ● |
| PC-ENG-03 | Asynchronous specialist consultation | Send a case with photos and results to a specialist elsewhere; the answer arrives later. Works on low bandwidth | ○ | ● | ● | ● | ● |
| PC-ENG-04 | Remote patient monitoring | Readings from home devices or community workers reviewed by the care team | — | ○ | ○ | ○ | ● |
| PC-ENG-05 | Patient messages and reminders | Appointment, medication and follow-up messages by SMS or app, in the patient's language | ◐ | ● | ● | ● | ● |

### 3. Community and population health ★

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| PC-COM-01 | Community outreach and mobile clinics | Camps, offline screening on tablets, referrals | ● | ● | ● | ● | ● |
| PC-COM-02 | Community health workers | Household visits, follow-up lists, simple mobile forms | ● | ● | ○ | ○ | ○ |
| PC-COM-03 | Home-based care | Home visits and follow-up after discharge | ○ | ○ | ● | ● | ● |
| PC-COM-04 | Health education and wellness | Classes, cooking schools, stop-smoking programs, health expos | ● | ● | ● | ● | ● |
| PC-COM-05 | Chronic disease programs | HIV treatment, TB treatment, hypertension and diabetes follow-up | ● | ● | ● | ● | ● |
| PC-COM-06 | Household registry | Households and family members in the catchment area, for outreach and home visits | ● | ● | ○ | ○ | ○ |
| PC-COM-07 | Disease registries | Patients with a condition (diabetes, HIV, TB, hypertension) followed over time | ◐ | ● | ● | ● | ● |
| PC-COM-08 | Care gaps and recall | Who is overdue for screening, immunization or follow-up, and calling them back | ◐ | ● | ● | ● | ● |
| PC-COM-09 | Risk stratification | Finding the patients most likely to need help soon | — | ○ | ○ | ● | ● |

## Domain 2: Clinical Care


### 4. Clinical record

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-REC-01 | Clinical documentation | Notes, templates, structured forms per specialty | ● | ● | ● | ● | ● |
| CC-REC-02 | Orders | Lab, imaging, medicine, diet and nursing orders, order sets | ◐ | ● | ● | ● | ● |
| CC-REC-03 | Results review | Acknowledging results, abnormal and critical values | ◐ | ● | ● | ● | ● |
| CC-REC-04 | Clinical decision support | Allergy, interaction and dose-range checks, reminders, alerts | ◐ | ◐ | ● | ● | ● |
| CC-REC-05 | Problems, allergies and medicines list | The patient's lasting clinical summary | ● | ● | ● | ● | ● |
| CC-REC-06 | Care plans and clinical pathways | Standard pathways, e.g. pneumonia or stroke | — | ○ | ● | ● | ● |
| CC-REC-07 | Restricted records | Extra protection for staff-as-patients and sensitive records; reason required, every view audited | ○ | ● | ● | ● | ● |

### 5. Ambulatory care

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-AMB-01 | Outpatient clinics | Queues, consultations, order sets, prescriptions, charges | ● | ● | ● | ● | ● |
| CC-AMB-02 | Day procedures | Minor procedures and day cases without admission | — | ○ | ● | ● | ● |

### 6. Emergency care

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-EMR-01 | Triage | Triage scale, target times, re-triage | ◐ | ● | ● | ● | ● |
| CC-EMR-02 | Emergency department board | Live board by triage category, time in department, disposition | — | ● | ● | ● | ● |
| CC-EMR-03 | Unidentified patients | Quick registration and later identity merge | ○ | ● | ● | ● | ● |
| CC-EMR-04 | Resuscitation record | Time-stamped events, medicines and procedures during resuscitation | — | ○ | ● | ● | ● |
| CC-EMR-05 | Pre-hospital handover | Ambulance arrival notice and handover | — | — | ○ | ● | ● |
| CC-EMR-06 | Mass-casualty mode | Simplified registration and tracking for disasters | — | ○ | ● | ● | ● |
| CC-EMR-07 | Emergency observation | Short-stay observation before admit or discharge | — | ○ | ● | ● | ● |

### 7. Inpatient care

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-INP-01 | Admission, transfer and discharge | Admissions, internal transfers, discharges with Undo | ○ | ● | ● | ● | ● |
| CC-INP-02 | Nursing documentation | Observations, early-warning scores, nursing notes, handover | ○ | ● | ● | ● | ● |
| CC-INP-03 | Medication administration record | Scheduled doses, double checks for high-risk medicines, Undo | ○ | ● | ● | ● | ● |
| CC-INP-04 | Intensive care | Hourly charting, ventilator and infusion records | — | — | ○ | ● | ● |
| CC-INP-05 | Discharge planning and summaries | Checklist, summary, follow-up appointments | ○ | ● | ● | ● | ● |
| CC-INP-06 | Palliative care | Symptom control, family support, end-of-life planning | ○ | ○ | ○ | ● | ● |
| CC-INP-07 | Death and mortuary | Death records, cause of death (ICD-10), body tracking, certificates | ◐ | ● | ● | ● | ● |

### 8. Perioperative care

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-PER-01 | Operating room scheduling | Lists by room and day, case status | — | ◐ | ● | ● | ● |
| CC-PER-02 | WHO Surgical Safety Checklist | Sign in, time out, sign out | — | ● | ● | ● | ● |
| CC-PER-03 | Anesthesia record | Pre-operative assessment, intra-operative chart, recovery | — | ◐ | ● | ● | ● |
| CC-PER-04 | Recovery room | Post-anesthesia observations and discharge criteria | — | ◐ | ● | ● | ● |

### 9. Maternal and child health

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-MCH-01 | Antenatal care | Visits, risk screening, ultrasound, education | ● | ● | ● | ● | ● |
| CC-MCH-02 | Labor and delivery | Labor board, partograph, delivery record | ● | ● | ● | ● | ● |
| CC-MCH-03 | Postnatal care | Mother and baby checks, family planning | ● | ● | ● | ● | ● |
| CC-MCH-04 | Newborn and neonatal care | Newborn registration, neonatal unit charting, kangaroo care | ◐ | ● | ● | ● | ● |
| CC-MCH-05 | Pediatrics and growth | WHO growth charts, nutrition screening (MUAC), milestones | ● | ● | ● | ● | ● |
| CC-MCH-06 | Immunization | National schedule, reminders, reports | ● | ● | ● | ● | ● |

### 10. Specialty care

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-SPC-01 | Specialty clinics | Dental, eye care, physiotherapy, mental health, dialysis sessions | — | ○ | ● | ● | ● |
| CC-SPC-02 | Dental care | Dental chart, procedures and dental imaging | ○ | ● | ● | ● | ● |
| CC-SPC-03 | Eye care | Eye examinations, refraction, cataract surgery and eye camps | ○ | ● | ● | ● | ● |
| CC-SPC-04 | Cardiology | Cardiac assessments, procedures and follow-up | — | ○ | ● | ● | ● |
| CC-SPC-05 | Oncology | Cancer care plans, chemotherapy protocols and treatment cycles | — | — | ○ | ● | ● |
| CC-SPC-06 | Dialysis | Dialysis schedules, sessions, machines and monitoring | — | — | ○ | ● | ● |

### 11. Behavioral and mental health

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-MHL-01 | Mental health screening | Standard screening questionnaires for depression, anxiety and risk of self-harm | ● | ● | ● | ● | ● |
| CC-MHL-02 | Counseling | Counseling sessions and treatment plans, with protected notes | ◐ | ● | ● | ● | ● |
| CC-MHL-03 | Psychiatric care | Outpatient and inpatient psychiatry, including legal forms for involuntary care | — | ○ | ● | ● | ● |
| CC-MHL-04 | Substance use care | Assessment, treatment and follow-up for alcohol, tobacco and drug use | ○ | ○ | ● | ● | ● |

### 12. Rehabilitation and allied health

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-REH-01 | Physiotherapy | Assessments, treatment plans and sessions | ○ | ● | ● | ● | ● |
| CC-REH-02 | Occupational therapy | Assessments, treatment plans and sessions | — | ○ | ● | ● | ● |
| CC-REH-03 | Speech and language therapy | Assessments, treatment plans and sessions | — | — | ○ | ● | ● |
| CC-REH-04 | Respiratory therapy | Ventilation, oxygen and respiratory treatments | — | — | ○ | ● | ● |
| CC-REH-05 | Prosthetics and orthotics | Fitting and follow-up of limbs, braces and aids | — | — | ○ | ○ | ● |

### 13. Whole-person care ★

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| CC-WPC-01 | Lifestyle medicine | NEWSTART-based plans, group programs, outcome tracking | ● | ● | ● | ● | ● |
| CC-WPC-02 | Chaplaincy and spiritual care | Consent-based referrals, visits, spiritual-needs screening | ● | ● | ● | ● | ● |
| CC-WPC-03 | Social work and charity assessment | Means testing and assessment for charity care | ◐ | ● | ● | ● | ● |

## Domain 3: Clinical Ancillary Services


### 14. Diagnostics

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| AS-DXS-01 | Laboratory | Specimens, worklists, results, verification, LOINC codes | ◐ | ● | ● | ● | ● |
| AS-DXS-02 | Lab analyzer interfaces | Results straight from analyzers (HL7 v2, ASTM) | — | ○ | ● | ● | ● |
| AS-DXS-03 | Microbiology | Cultures, sensitivities, antimicrobial resistance reports | — | — | ○ | ● | ● |
| AS-DXS-04 | Blood bank and transfusion | Donors, blood units, crossmatch, transfusion reactions | — | ◐ | ● | ● | ● |
| AS-DXS-05 | Pathology | Histology and cytology reports | — | — | ○ | ● | ● |
| AS-DXS-06 | Radiology | Worklists, structured reports | — | ● | ● | ● | ● |
| AS-DXS-07 | Imaging archive (PACS) link | Images in a PACS such as Orthanc, viewed from the chart | — | ○ | ● | ● | ● |
| AS-DXS-08 | Point-of-care testing | Bedside test devices and results | ● | ● | ● | ● | ● |
| AS-DXS-09 | Cardiopulmonary tests | ECG, echocardiography, lung function and stress tests, with reports | ○ | ● | ● | ● | ● |

### 15. Pharmacy

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| AS-PHA-01 | Dispensing | Prescriptions to dispense, allergy hard stops, labels | ● | ● | ● | ● | ● |
| AS-PHA-02 | Pharmacy stock | Batches, expiry, first-expiry-first-out, reorder levels | ● | ● | ● | ● | ● |
| AS-PHA-03 | Formulary | The hospital's medicine list, substitutions, restrictions | ◐ | ● | ● | ● | ● |
| AS-PHA-04 | Controlled drugs register | Legal register for controlled medicines | ◐ | ● | ● | ● | ● |
| AS-PHA-05 | Antimicrobial stewardship | Restricted antibiotics, approvals, usage reports | — | — | ○ | ● | ● |

### 16. Therapeutic support services

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| AS-TSS-01 | Dietetics and nutrition | Therapeutic diets, diet orders to the kitchen | — | ○ | ● | ● | ● |
| AS-TSS-02 | Sterile supplies (CSSD) | Instrument set tracking and sterilization records | — | ○ | ● | ● | ● |

## Domain 4: Revenue and Finance


### 17. Revenue cycle (patient accounting)

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| RF-REV-01 | Price list and charge capture | Prices per hospital; charges created automatically from care | ● | ● | ● | ● | ● |
| RF-REV-02 | Patient accounts and billing | Charges, VAT, payer split, deposits, balance | ◐ | ● | ● | ● | ● |
| RF-REV-03 | Billing rules and contracts | Country packs plus each hospital's contracts, versioned | ◐ | ● | ● | ● | ● |
| RF-REV-04 | Cashier and receipts | Payments in several currencies, numbered receipts, shift close | ● | ● | ● | ● | ● |
| RF-REV-05 | Mobile money | GCash, M-Pesa, Orange Money integrations | ● | ● | ● | ● | ● |
| RF-REV-06 | Eligibility and pre-authorization | Check coverage and get insurer approval before treatment | — | ○ | ● | ● | ● |
| RF-REV-07 | Claims | National insurer and private claims, validation, batch submission | ◐ | ● | ● | ● | ● |
| RF-REV-08 | Denials and collections | Denied claims and unpaid patient balances, aging, follow-up | — | ◐ | ● | ● | ● |
| RF-REV-09 | Packages | Fixed-price packages, e.g. normal delivery or cesarean | — | ● | ● | ● | ● |
| RF-REV-10 | Corporate and employer accounts | Credit limits, monthly statements | — | ○ | ● | ● | ● |
| RF-REV-11 | Charity, discounts and write-offs | Discount rules, charity approvals with limits | ● | ● | ● | ● | ● |

### 18. Finance (complete financial accounting)

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| RF-FIN-01 | General ledger | IFRS chart of accounts, journals, accounting periods | ◐ | ● | ● | ● | ● |
| RF-FIN-02 | Accounts payable | Supplier invoices, three-way match, payment runs | — | ● | ● | ● | ● |
| RF-FIN-03 | Accounts receivable (non-patient) | Insurer, employer and other balances posted from revenue cycle; aging | — | ● | ● | ● | ● |
| RF-FIN-04 | Cash and bank | Bank accounts in several currencies, reconciliation | ● | ● | ● | ● | ● |
| RF-FIN-05 | Petty cash and expense claims | Cash floats, staff expense claims and reimbursements | ● | ● | ● | ● | ● |
| RF-FIN-06 | Currencies | Exchange rates, month-end revaluation (IAS 21) | — | ○ | ● | ● | ● |
| RF-FIN-07 | Budgeting and forecasting | Operating and capital budgets, budget versus actual, forecasts | ◐ | ● | ● | ● | ● |
| RF-FIN-08 | Fixed asset accounting | Capitalization, depreciation (IAS 16), disposals, revaluation | — | ● | ● | ● | ● |
| RF-FIN-09 | Restricted and donor funds | Fund accounting for donor and denominational gifts | ◐ | ● | ● | ● | ● |
| RF-FIN-10 | Grants | Grant budgets, spending, donor reports | ○ | ○ | ○ | ● | ● |
| RF-FIN-11 | Cost accounting | Cost per department, service and patient | — | — | ○ | ● | ● |
| RF-FIN-12 | Tax | VAT/TVA and withholding tax returns per country | ◐ | ● | ● | ● | ● |
| RF-FIN-13 | Payroll journal interface | Imports payroll totals into the ledger (payroll itself is out of scope) | ◐ | ● | ● | ● | ● |
| RF-FIN-14 | Treasury and loans | Cash forecasting, investments, loans and repayments | — | — | ○ | ● | ● |
| RF-FIN-15 | Financial close | Month-end and year-end checklist, accruals, close sign-off | ◐ | ● | ● | ● | ● |
| RF-FIN-16 | Financial statements and management accounts | IFRS statements, monthly management accounts, board financial pack | ◐ | ● | ● | ● | ● |
| RF-FIN-17 | Denominational reporting | Reports required by the union, division and General Conference | ● | ● | ● | ● | ● |
| RF-FIN-18 | Capital projects and construction in progress | Approved capital projects: budget, funding sources, commitments, costs held as construction in progress, then capitalized into fixed assets | — | ◐ | ● | ● | ● |

### 19. Advancement and development

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| RF-ADV-01 | Donor relationships | Donors, churches and partner organizations, with their history of giving | ○ | ● | ● | ● | ● |
| RF-ADV-02 | Gifts and acknowledgments | Recording gifts, receipts and thank-you letters, linked to restricted funds | ○ | ● | ● | ● | ● |
| RF-ADV-03 | Campaigns and appeals | Fundraising campaigns and their results | — | ○ | ● | ● | ● |
| RF-ADV-04 | Sponsored patient care | Sponsors who fund a patient's surgery or treatment, with reports back to them | ○ | ● | ● | ● | ● |
| RF-ADV-05 | Donor impact reporting | Showing donors what their gifts achieved, without identifying patients | ○ | ● | ● | ● | ● |

## Domain 5: Institutional Operations


### 20. Human resources

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| IO-HRM-01 | Staff records | Employees, contracts, departments (separate from patient records) | ● | ● | ● | ● | ● |
| IO-HRM-02 | Licenses and credentials | Professional licenses, certificates, expiry alerts | ● | ● | ● | ● | ● |
| IO-HRM-03 | Medical staff privileges | What each doctor is approved to do | — | ○ | ● | ● | ● |
| IO-HRM-04 | Workforce scheduling | Duty rosters, on-call, shift coverage, swaps | ◐ | ● | ● | ● | ● |
| IO-HRM-05 | Time and attendance | Clock-in and clock-out. Out of scope for now; sickness absence is under Leave, extra shifts under the roster | — | — | — | — | — |
| IO-HRM-06 | Leave | Requests, approvals and balances, and unplanned absence such as sickness | ◐ | ● | ● | ● | ● |
| IO-HRM-07 | Recruitment and onboarding | Vacancies, applicants, orientation. Out of scope | — | — | — | — | — |
| IO-HRM-08 | Performance appraisal | Goals and reviews. Out of scope | — | — | — | — | — |
| IO-HRM-09 | Occupational health | Staff immunizations, needle-stick injuries, fitness to work | — | ○ | ● | ● | ● |
| IO-HRM-10 | Volunteers and mission teams | Visiting medical teams and volunteers: credentials, schedules, licenses | ○ | ● | ● | ● | ● |
| IO-HRM-11 | Staff housing | Housing on mission compounds | ○ | ● | ● | ○ | ○ |
| IO-HRM-12 | Payroll inputs | Monthly changes for the payroll bureau or system: starters, leavers, unpaid leave, extra hours, allowances, rent. Payroll itself is out of scope | ◐ | ● | ● | ● | ● |

### 21. Supply chain

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| IO-SUP-01 | Item master | One catalog of items, units, pack sizes, codes | ◐ | ● | ● | ● | ● |
| IO-SUP-02 | Inventory and stores | Stock by store, reorder levels, stock counts | ◐ | ● | ● | ● | ● |
| IO-SUP-03 | Requisitions and distribution | Ward and department requests, issues, transfers between stores | — | ● | ● | ● | ● |
| IO-SUP-04 | Purchasing | Purchase orders, approvals, goods received | ◐ | ● | ● | ● | ● |
| IO-SUP-05 | Suppliers | Supplier records, terms, performance | ◐ | ● | ● | ● | ● |
| IO-SUP-06 | Tenders and supply contracts | Quotations, tenders, framework contracts | — | — | ○ | ● | ● |
| IO-SUP-07 | Expiry and recalls | Near-expiry alerts, product recalls, destruction records | ● | ● | ● | ● | ● |
| IO-SUP-08 | Donated goods | Receiving and valuing donated supplies and medicines | ● | ● | ● | ● | ● |
| IO-SUP-09 | Demand forecasting | Forecasting use and planning purchases to avoid stock-outs | — | ○ | ● | ● | ● |

### 22. Facilities and support services

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| IO-FAC-01 | Bed management | Bed board, bed status, transfers, isolation, discharge-today list | ○ | ● | ● | ● | ● |
| IO-FAC-02 | Biomedical engineering | Equipment register, preventive maintenance, breakdown work orders, service contracts | — | ○ | ● | ● | ● |
| IO-FAC-03 | Facilities, estates and grounds | Building and grounds maintenance: requests, planned maintenance | — | ○ | ● | ● | ● |
| IO-FAC-04 | Power and water | Generator, solar and water-supply monitoring | ○ | ○ | ● | ● | ● |
| IO-FAC-05 | Housekeeping, linen and porters | Cleaning schedules, bed turnaround (linked to bed management), laundry, porter jobs | — | ○ | ● | ● | ● |
| IO-FAC-06 | Food service | Patient meals from diet orders. Cafeteria sales are simple charges at the cashier | — | ○ | ○ | ● | ● |
| IO-FAC-07 | Transport and ambulance | Ambulance readiness, requests and trips. Fleet details (fuel, servicing) out of scope | ○ | ○ | ● | ● | ● |
| IO-FAC-08 | Waste management | Medical waste tracking and disposal records | ◐ | ● | ● | ● | ● |
| IO-FAC-09 | Security and access | Badges and access control. Out of scope; security incidents are reported as incidents (IG-QPS-01) | — | — | — | — | — |
| IO-FAC-10 | Space and rooms | Bookings for meeting and teaching rooms. Out of scope; rooms themselves are locations | — | — | — | — | — |
| IO-FAC-11 | Service desk and work orders | Requests for repairs and services, assigned, tracked and closed | ◐ | ● | ● | ● | ● |

## Domain 6: Education and Research


### 23. Education

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| ER-EDU-01 | Students and rotations | Medical, nursing and allied health students, placements, supervisors, countersignature. Evaluations are in the school's system | — | ○ | ○ | ● | ● |
| ER-EDU-02 | Competencies and logbooks | Competencies signed off, and the tasks they unlock | — | ○ | ○ | ○ | ● |
| ER-EDU-03 | Continuing professional development | Required training with due dates, and training completed. CPD credits are tracked in the council's or learning system | ◐ | ● | ● | ● | ● |
| ER-EDU-04 | Simulation and skills training | Skills lab scenarios and scoring. External system; completed drills are training records | — | — | — | — | — |
| ER-EDU-05 | Library and learning resources | E-learning, guidelines, reference materials. External system; Elevate links to them | — | — | — | — | — |
| ER-EDU-06 | Graduate medical education | Residents and fellows: placements, supervision, duty hours and countersignature. Evaluations are in the training program's system | — | — | ○ | ○ | ● |
| ER-EDU-07 | Learning management link | Course completions received from the hospital's learning system, which is external | ○ | ○ | ○ | ● | ● |

### 24. Research

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| ER-RES-01 | Study register | Studies, investigators, status | — | — | ○ | ○ | ● |
| ER-RES-02 | Ethics review | Ethics approvals and permits, with their dates and conditions. The committee's submissions, meetings and letters are an external system | — | — | ○ | ○ | ● |
| ER-RES-03 | Research consent | Study consent, linked to the patient's consent record | — | — | ○ | ○ | ● |
| ER-RES-04 | Research data extracts | De-identified data sets with approval and audit | — | — | ○ | ○ | ● |
| ER-RES-05 | Research grants | Research budgets and reporting, through grants in finance | — | — | ○ | ○ | ● |
| ER-RES-06 | Clinical trial management | Screening logs, participants, safety reports, deviations and monitors' access. Study data capture is an external system | — | — | — | ○ | ● |

## Domain 7: Intelligence and Governance


### 25. Quality and patient safety

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| IG-QPS-01 | Incident reporting | Adverse events and near misses, investigation, learning | ● | ● | ● | ● | ● |
| IG-QPS-02 | Patient safety alerts | Alerts to staff, acknowledgment | — | ○ | ● | ● | ● |
| IG-QPS-03 | Infection prevention and control | Surveillance, isolation, outbreak tracking, hand-hygiene audits | ◐ | ● | ● | ● | ● |
| IG-QPS-04 | Clinical audit | Audit tools, findings, actions | — | ○ | ● | ● | ● |
| IG-QPS-05 | Morbidity and mortality reviews | Case reviews and actions | — | ○ | ● | ● | ● |
| IG-QPS-06 | Patient feedback and complaints | Surveys, complaints, response tracking | ● | ● | ● | ● | ● |
| IG-QPS-07 | Quality indicators | Indicator definitions, targets, trends | ◐ | ● | ● | ● | ● |
| IG-QPS-08 | Accreditation | Evidence and readiness for national insurer accreditation (such as PhilHealth), SafeCare and JCI | — | ○ | ● | ● | ● |

### 26. Governance, risk and compliance

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| IG-GRC-01 | Board and committees | Agendas, papers, minutes, decisions, action tracking. External system; Elevate supplies the board pack | — | — | — | — | — |
| IG-GRC-02 | Policies and documents | Version-controlled policies and procedures. External system; safety alert acknowledgment stays in Elevate | — | — | — | — | — |
| IG-GRC-03 | Risk register | Organizational risks, owners, mitigations | — | ○ | ● | ● | ● |
| IG-GRC-04 | Compliance register | Licenses, permits, inspections, statutory deadlines. External system | — | — | — | — | — |
| IG-GRC-05 | Contracts register | Insurer and supplier contracts, renewal dates. Other contracts are an external system | — | ○ | ● | ● | ● |
| IG-GRC-06 | Privacy program | Data protection officer work: data-subject requests, impact assessments, breach log | ◐ | ● | ● | ● | ● |
| IG-GRC-07 | Internal audit | Audit plans, findings, follow-up. External system; Elevate supplies reports and exports | — | — | — | — | — |
| IG-GRC-08 | Delegation of authority | Who may approve what, and up to what amount | ◐ | ● | ● | ● | ● |
| IG-GRC-09 | Clinical ethics committee | Ethics consultations and decisions. External system; a consultation about a patient is a clinical note | — | — | — | — | — |
| IG-GRC-10 | Mission integration | Mission goals for the board. External system; mission indicators are measured in Elevate (IG-ANL-07) | — | — | — | — | — |

### 27. Analytics and intelligence

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| IG-ANL-01 | KPI dashboards | Indicators for administrators and the board | ◐ | ● | ● | ● | ● |
| IG-ANL-02 | Bed capacity dashboard | Hospital-wide occupancy and flow | — | ● | ● | ● | ● |
| IG-ANL-03 | Government reports | DOH and PIDSR (Philippines), DHIS2 datasets (Africa) | ● | ● | ● | ● | ● |
| IG-ANL-04 | Disease surveillance | Notifiable-disease alerts | ● | ● | ● | ● | ● |
| IG-ANL-05 | Report builder and data warehouse | Ad-hoc reports and exports | — | ○ | ● | ● | ● |
| IG-ANL-06 | Board reporting | Monthly board pack | — | ○ | ● | ● | ● |
| IG-ANL-07 | Mission intelligence | Community benefit, access for the poor, charity care, whole-person care and lifestyle outcomes. Never a measure of a patient's religious participation | ● | ● | ● | ● | ● |
| IG-ANL-08 | Network comparisons | Comparing indicators across participating institutions, with each institution's agreement | ○ | ○ | ● | ● | ● |
| IG-ANL-09 | Predictive analytics | Forecasts such as readmission risk or bed demand. Out of scope for now | — | — | — | — | — |

## Domain 8: Digital Foundation


### 28. Core platform

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| DF-PLT-01 | Sign-in, roles and permissions | Accounts, roles, access control, break-the-glass | ● | ● | ● | ● | ● |
| DF-PLT-02 | Person identity | One identity linking a person's patient record and staff record, without merging them | ● | ● | ● | ● | ● |
| DF-PLT-03 | Audit trail | Every view and change recorded, tamper-proof | ● | ● | ● | ● | ● |
| DF-PLT-04 | Configuration | Country packs, hospital settings, versions | ● | ● | ● | ● | ● |
| DF-PLT-05 | Master data | Shared lists: departments, locations, services | ● | ● | ● | ● | ● |
| DF-PLT-06 | Terminology | ICD-10, LOINC, medicine codes, translations of codes | ● | ● | ● | ● | ● |
| DF-PLT-07 | Languages and translation | Message catalogs, translation workflow, coverage | ● | ● | ● | ● | ● |
| DF-PLT-08 | Themes and accessibility | Day, Night and High contrast themes; contrast checks | ● | ● | ● | ● | ● |
| DF-PLT-09 | Notifications | SMS, e-mail and messaging-app reminders and alerts | ● | ● | ● | ● | ● |
| DF-PLT-10 | Printing, labels and barcodes | Wristbands, specimen labels, receipts, documents | ◐ | ● | ● | ● | ● |
| DF-PLT-11 | Scheduling engine | One engine for patient appointments, staff rosters and room bookings | ◐ | ● | ● | ● | ● |
| DF-PLT-12 | Form and workflow designer | Forms (FHIR Questionnaire), order sets, workflow steps | — | ○ | ● | ● | ● |
| DF-PLT-13 | Mobile apps | Tablet and phone apps for wards and outreach | ● | ○ | ● | ● | ● |
| DF-PLT-14 | Consent and privacy controls | Patient consent, sensitive-record restrictions and a record of every disclosure | ● | ● | ● | ● | ● |

### 29. Integration and data

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| DF-INT-01 | Interoperability | FHIR R4 API, HL7 v2 and DICOM gateways, insurer and government adapters | ◐ | ● | ● | ● | ● |
| DF-INT-02 | Offline sync | Device outbox, merge rules, hospital server sync | ● | ● | ● | ● | ● |
| DF-INT-03 | Medical device integration | Readings from monitors, analyzers and pumps into the record | — | ○ | ○ | ● | ● |
| DF-INT-04 | Documents and media | Storage of scans, photographs and attachments, linked to the record | ● | ● | ● | ● | ● |
| DF-INT-05 | Data governance and lifecycle | Data definitions, quality checks, retention, archiving and export | ◐ | ● | ● | ● | ● |

### 30. Deployment, lifecycle and enablement

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| DF-DLE-01 | Backup and monitoring | Backups, restore drills, system health | ● | ● | ● | ● | ● |
| DF-DLE-02 | Upgrades and configuration migration | Installing new versions while keeping each institution's configuration | ● | ● | ● | ● | ● |
| DF-DLE-03 | Extensions and developer kit | Adding local features through supported extension points and APIs | ○ | ○ | ○ | ● | ● |
| DF-DLE-04 | Implementation tools | Data migration, validation, training environments and go-live checklists | ● | ● | ● | ● | ● |

### 31. AI services

| ID | Module | What it does | A | B | C | D | E |
|---|---|---|:-:|:-:|:-:|:-:|:-:|
| DF-AIS-01 | Documentation assistance | Drafting notes, letters and summaries for a clinician to check and sign | ○ | ○ | ○ | ● | ● |
| DF-AIS-02 | Search and summaries | Finding information in the record and summarizing a patient's history | ○ | ○ | ● | ● | ● |
| DF-AIS-03 | AI oversight | Approved models, logging of AI use, evaluation and human sign-off | ● | ● | ● | ● | ● |

# 15. Draft: data model

*Starting material for decision E20. 267 tables in 20 groups, modeled on HL7 FHIR R4: each table follows a FHIR resource where one exists (its name in the FHIR column), or is Elevate's own. Every table also records who created and changed each row, on which device and at which site, so records can be made offline. The full field lists are in the repository's data model files.*


## 01 Foundation

| Table | FHIR | Purpose |
|---|---|---|
| `organization` | Organization | Organizations: the institution, its departments, insurers, suppliers, employers, the church bodies it reports to |
| `location` | Location | Places: sites, buildings, wards, rooms, beds, clinics and stores, with bed state and the site's time zone |
| `practitioner` | Practitioner | Staff who provide care or services |
| `practitioner_qualification` | Practitioner.qualification | A staff member's licenses, registrations and certificates issued by outside bodies, with number and expiry |
| `practitioner_role` | PractitionerRole | What a staff member does, where and for whom |
| `user_account` | Elevate's own | Sign-in accounts and their roles |
| `device` | Device | Tablets, laptops and servers that run Elevate, with sync state and clock offset |
| `audit_event` | AuditEvent | Every action on a record: who, what, when, from which device (append-only) |
| `consent` | Consent | A patient's consents: privacy, SMS, research, procedures, spiritual care |
| `code_system` | CodeSystem | Code systems in use: ICD, LOINC, country and hospital lists |
| `code_system_concept` | CodeSystem.concept | The codes in each code system, with translations; retired codes stay readable |
| `concept_map` | ConceptMap | Mappings between codes (ICD-10 to ICD-11, price codes to insurer tariffs) |
| `number_block` | Elevate's own | Reserved number ranges held by each device, so permanent numbers can be given offline |
| `sync_change` | Elevate's own | The offline outbox: each change waiting to sync, and any conflict and its resolution |

## 02 Patients and visits

| Table | FHIR | Purpose |
|---|---|---|
| `patient` | Patient | The person receiving care: one record per person |
| `patient_identifier` | Patient.identifier | A patient's numbers: hospital number (Damm check digit), national ID, insurer numbers |
| `patient_name` | Patient.name | A patient's names, including former and alternative names |
| `patient_telecom` | Patient.telecom | A patient's phone numbers and email |
| `patient_address` | Patient.address | A patient's addresses, in the country's address structure |
| `patient_contact` | Patient.contact | Next of kin and emergency contacts |
| `patient_link` | Patient.link | Merges and unmerges of duplicate patient records, and their history |
| `related_person` | RelatedPerson | People who act for or accompany the patient: guardians, the person who brought them |
| `coverage` | Coverage | Who pays for a patient: insurer, employer, scheme or self-pay, with membership details |
| `schedule` | Schedule | A clinician's or service's bookable calendar |
| `slot` | Slot | A bookable time within a schedule |
| `appointment` | Appointment | A booked visit |
| `encounter` | Encounter | A visit or a hospital stay: outpatient, emergency or inpatient |
| `encounter_participant` | Encounter.participant | Staff taking part in an encounter (the care team) |
| `encounter_location` | Encounter.location | Where the patient was during an encounter: wards, beds, transfers |
| `encounter_diagnosis` | Encounter.diagnosis | The diagnoses for an encounter, with their order and coding |
| `episode_of_care` | EpisodeOfCare | A longer course of care across visits (a pregnancy, a chronic disease program) |
| `queue_ticket` | Elevate's own | A place in a queue: registration, triage, clinic, laboratory, pharmacy, cashier |
| `flag` | Flag | Alerts shown on a patient's record (falls risk, infection, safeguarding, billing) |

## 03 Clinical record

| Table | FHIR | Purpose |
|---|---|---|
| `condition` | Condition | Diagnoses and problems |
| `allergy_intolerance` | AllergyIntolerance | Allergies and intolerances, including the statement 'no known allergies' |
| `allergy_intolerance_reaction` | AllergyIntolerance.reaction | Each recorded reaction to an allergen |
| `observation` | Observation | Measurements and findings: vital signs, triage, scores, lab values; each value stored with its unit |
| `observation_component` | Observation.component | Parts of a multi-part observation (systolic and diastolic blood pressure) |
| `procedure` | Procedure | Procedures done to a patient, including operations |
| `clinical_note` | Elevate name → DocumentReference and Composition | Clinical notes and documents: consultation notes, discharge summaries, scanned documents |
| `care_plan` | CarePlan | A plan of care, such as a nursing plan or chronic disease plan |
| `care_plan_activity` | CarePlan.activity | The activities in a care plan, and their outcomes |
| `immunization` | Immunization | Vaccines given |
| `family_member_history` | FamilyMemberHistory | Health conditions in the patient's family |
| `questionnaire_response` | QuestionnaireResponse | Completed forms and assessments (falls risk, screening tools, charity assessment) |

## 04 Orders and diagnostics

| Table | FHIR | Purpose |
|---|---|---|
| `service_request` | ServiceRequest | Orders for tests, imaging and services |
| `specimen` | Specimen | Samples taken for the laboratory |
| `diagnostic_report` | DiagnosticReport | A laboratory or imaging report, held until verified |
| `diagnostic_report_result` | DiagnosticReport.result | Links a report to each result it contains |
| `critical_result_notification` | Elevate name → Communication | Who was told about a critical result, and when, with escalation |
| `imaging_study` | ImagingStudy | An imaging examination and its images |
| `task` | Task | A piece of work to do: nursing tasks, specimen recollection, follow-ups |
| `biologically_derived_product` | BiologicallyDerivedProduct | A unit of blood or blood product, from receipt to issue |
| `transfusion` | Elevate's own | A transfusion: checks, observations and any reaction |

## 05 Medicines and supply

| Table | FHIR | Purpose |
|---|---|---|
| `medication` | Medication | Medicines in the formulary: form, strength, and how they are supplied |
| `medication_ingredient` | Medication.ingredient | The active ingredients of a medicine, used for allergy and duplicate checks |
| `medication_batch` | Medication.batch | Batches of a medicine, with expiry and supplier |
| `medication_request` | MedicationRequest | A prescription or medicine order, structured (dose and unit, route, frequency, duration) |
| `medication_dispense` | MedicationDispense | Medicine handed out by the pharmacy or ward |
| `medication_administration` | MedicationAdministration | Each dose given, held or refused, with identity and safety checks |
| `medication_statement` | MedicationStatement | Medicines the patient takes from elsewhere, recorded at reconciliation |
| `inventory_item` | R5 InventoryItem | An item kept in a store, with its level and reorder point |
| `stock_movement` | Elevate's own | Every stock change: receipt, issue, dispense, transfer, adjustment |
| `stock_count` | R5 InventoryReport | A stock count of a store |
| `stock_count_line` | R5 InventoryReport | Each item counted, with any difference and adjustment |
| `supply_request` | SupplyRequest | A request for stock (ward to pharmacy, store to supplier) |
| `supply_request_line` | Elevate name → SupplyRequest.item and quantity | Each item requested |
| `supply_delivery` | SupplyDelivery | A delivery of stock, sent and received with witnesses |
| `supply_delivery_line` | Elevate name → SupplyDelivery.suppliedItem | Each item delivered, with batch and expiry |
| `controlled_drug_entry` | Elevate's own | The controlled drugs register: every movement, witnessed |

## 06 Billing and payment

| Table | FHIR | Purpose |
|---|---|---|
| `charge_item_definition` | ChargeItemDefinition | The price list: each price version with its effective dates |
| `charge_item` | ChargeItem | A charge created from care, at the price in force on the day |
| `account` | Account | A patient's, employer's or fund's account that charges and payments go to |
| `account_coverage` | Account.coverage | Who pays what on an account: insurer, employer, charity, the patient |
| `invoice` | Invoice | A bill issued to a patient or payer |
| `invoice_line_item` | Invoice.lineItem | The lines on a bill |
| `payment` | Elevate name → PaymentReconciliation and PaymentNotice | A payment, deposit or refund, with its numbered receipt |
| `payment_allocation` | Elevate name → PaymentReconciliation.detail | How a payment is applied to bills, bill lines or claims |
| `claim` | Claim | A claim sent to an insurer |
| `claim_item` | Claim.item | The items on a claim |
| `claim_response` | ClaimResponse | The insurer's answer: paid, part-paid or denied |
| `coverage_eligibility_request` | CoverageEligibilityRequest | A check of a patient's insurance coverage |
| `coverage_eligibility_response` | CoverageEligibilityResponse | The answer to a coverage check |
| `charity_assessment` | Elevate's own | A social worker's assessment for charity care, and its approval |
| `payment_tender` | Elevate's own | How a payment was made: each currency or method, with the exchange rate |
| `cashier_shift` | Elevate's own | A cashier's shift, from opening to close and count |

## 07 Configuration

| Table | FHIR | Purpose |
|---|---|---|
| `setting_definition` | Elevate's own | Every setting the product knows: layer, when it may change, control class, bounds |
| `setting_value` | Elevate's own | Each version of a setting's value, with effective dates, reason and sign-offs |
| `release_installation` | Elevate's own | Each release installed or rolled back, with its verified backup |
| `go_live` | Elevate's own | The moment an installation went live, after which installation settings lock |

## 08 Finance

| Table | FHIR | Purpose |
|---|---|---|
| `ledger_account` | Elevate's own | The chart of accounts: each natural account, from the country pack's template, with the hospital's own sub-accounts |
| `standard_account_class` | Elevate's own | Elevate's standard account classes, so hospitals in different countries can be compared |
| `statement_mapping` | Elevate's own | Where each account appears in each set of financial statements the hospital produces: statutory, denominational and donor |
| `fund` | Elevate's own | Pots of money with their own purpose and balance: the general fund, restricted gifts and grants, board-designated reserves, endowments |
| `cost_center` | Elevate's own | Departments and services that income and costs are charged to, and that budgets are held by |
| `project` | Elevate's own | Grants, capital projects and programs that income and costs are tracked against |
| `accounting_period` | Elevate's own | The months of each fiscal year, and whether each is open or closed |
| `journal_entry` | Elevate's own | One balanced double-entry posting, from a subledger event or entered by the accountant |
| `journal_line` | Elevate's own | One line of a journal entry: the account string, the party, and the amounts in both currencies |
| `exchange_rate` | Elevate's own | Exchange rates between other currencies and the base currency, by day |
| `posting_rule` | Elevate's own | Which accounts each kind of event posts to, so charges, payments and stock movements reach the ledger automatically |
| `budget_version` | Elevate's own | A version of a year's operating or capital budget, from draft to approved |
| `budget_line` | Elevate's own | One budgeted amount for one account string and one month |
| `budget_transfer` | Elevate's own | Money moved from one budget line to another during the year, with its approval |
| `commitment` | Elevate's own | Money promised but not yet spent, such as an approved order or contract, counted against the budget when it is made |
| `capital_project` | Elevate's own | An approved capital project, from approval to close-out |
| `capital_project_funding` | Elevate's own | Each source paying for a capital project, with its conditions and the order costs are charged to it |
| `project_variation` | Elevate's own | A change to a capital project's scope or price, approved before it is committed |
| `progress_certificate` | Elevate's own | A contractor's certified progress on a capital project, with the retention held back |
| `fixed_asset` | Elevate's own | Buildings, equipment, vehicles and other assets the hospital owns, with their cost and funding |
| `asset_component` | Elevate's own | The parts of an asset that wear out at different rates, each depreciated on its own |
| `depreciation_run` | Elevate's own | A month's depreciation, calculated for every component and posted as one journal entry |
| `depreciation_line` | Elevate's own | One component's depreciation in a run |
| `bank_account` | Elevate's own | Bank accounts, mobile money wallets, cash floats and safes, each tied to its ledger account |
| `bank_statement_line` | Elevate's own | Lines from a bank or mobile money statement, matched to the books |
| `bank_reconciliation` | Elevate's own | A month's reconciliation of one bank account: the bank's balance against the books |
| `supplier_invoice` | Elevate's own | A bill from a supplier or contractor, matched to what was ordered and received before it is paid |
| `supplier_invoice_line` | Elevate's own | One line of a supplier invoice, with the account string it is charged to |
| `supplier_payment` | Elevate's own | A payment to a supplier, approved and signed as the bank requires |

## 09 Quality and safety

| Table | FHIR | Purpose |
|---|---|---|
| `adverse_event` | AdverseEvent | Incidents and near misses: what happened, to whom, where, and how much harm |
| `adverse_event_contributor` | AdverseEvent.contributor | Staff, devices and others involved in an incident, seen only by its reviewers |
| `adverse_event_grade_change` | Elevate's own | Each change to an incident's grade of harm, so the first, provisional grade stays in the history |
| `adverse_event_disclosure` | Elevate name → Communication | Telling the patient or family what happened: who told them, when, and what was said |
| `case_review` | Elevate's own | A review of an incident, a death or a major event: incident review, root cause analysis, mortality screening, morbidity and mortality review, or debrief |
| `case_review_finding` | Elevate's own | A finding from a review, recorded as a system cause rather than blame |
| `quality_action` | Elevate name → Task | An action from a review, audit, complaint, risk, accreditation gap or safety huddle, with an owner, a date and a way to check it worked |
| `quality_meeting` | Elevate's own | Safety huddles, morbidity and mortality meetings, debriefs and quality committee meetings, with what was raised |
| `safety_alert` | Elevate name → Communication | Safety alerts and stop notices to staff, from Elevate, the country, the hospital or a department, with acknowledgment |
| `safety_alert_acknowledgment` | Elevate's own | Who has read a safety alert, and when |
| `module_suspension` | Elevate's own | A module switched off at one site for safety, at once, by the hospital's clinical safety lead, or by an Elevate stop notice |
| `hazard` | Elevate's own | The hazard log: what could harm patients, its causes, the controls, and the risk before and after them |
| `infection_case` | Elevate name → Condition and Observation | Surveillance cases of infection, especially those acquired in the hospital, with the organism and any device involved |
| `outbreak` | Elevate's own | A suspected or confirmed outbreak, from the first alert to its end |
| `clinical_audit` | Elevate's own | An audit tool: the standard, the criteria checked, and how cases are chosen |
| `clinical_audit_round` | Elevate's own | One round of an audit: the period, the cases checked and the compliance found |
| `clinical_audit_case` | Elevate's own | One case in an audit round, with whether each criterion was met |
| `complaint` | Elevate's own | Complaints and compliments from patients and families, from any channel, in one register |
| `measure` | Measure | Quality indicators: their definition, target and owner, the same every month |
| `measure_report` | MeasureReport | An indicator's value for one period |
| `accreditation_standard` | Elevate's own | The standards of each accreditation scheme the hospital works toward |
| `accreditation_evidence` | Elevate's own | The evidence the hospital holds for each standard, preferably drawn from the record rather than paper copies |
| `risk` | Elevate's own | The hospital's risk register: each risk with its owner, likelihood, impact, controls and review date |
| `quality_link` | Elevate's own | Links between quality records: an incident and a complaint about the same event, a risk and the incidents that show it, an equipment fault and the incident it caused |
| `downtime_event` | Elevate's own | A system failure or planned downtime, with its duration and effects |

## 10 People

| Table | FHIR | Purpose |
|---|---|---|
| `employment` | Elevate's own | A staff member's contract: post, department, dates, grade and the cost center that pays for them |
| `practitioner_role_privilege` | Elevate | What a clinician is approved to do here, by whom, and until when, so ordering screens can check it |
| `roster_shift` | Elevate's own | Who is on duty or on call, where and when: the duty roster, one row per person per shift |
| `leave_entitlement` | Elevate's own | How many days of each kind of leave a person has in a leave year |
| `leave_request` | Elevate's own | A request for leave, its approval, and its effect on the roster |
| `staff_absence` | Elevate's own | Unplanned absence, recorded once from the ward: sickness, family emergency, absence without leave, or exclusion from work for infection |
| `occupational_exposure` | Elevate's own | An injury or exposure at work, such as a needle-stick, recorded fast so treatment is not delayed |
| `staff_immunization` | Elevate name → Immunization | Staff vaccinations, such as hepatitis B, with reminders when a dose is due |
| `fitness_to_work` | Elevate's own | Whether a staff member is fit to work, with any restriction, as HR and managers may see it |
| `visiting_team` | Elevate's own | A mission team or group of visiting volunteers: who sends them, when they come, and who supervises them here |
| `visiting_team_member` | Elevate's own | Each member of a visiting team, with what is still missing before they may work |
| `housing_unit` | Elevate name → Location | Staff houses and guest houses on the compound |
| `housing_assignment` | Elevate's own | Who lives in each house, from when to when, and the waiting list |
| `payroll_input_batch` | Elevate's own | The month's changes for the payroll bureau or system, checked by a second person and kept as sent |
| `payroll_input_line` | Elevate's own | One change for one person, drawn from the records rather than retyped |
| `attendance_punch` | Elevate's own | Stub, not built: a clock-in or clock-out at a punch point, stored offline with the time it was made |
| `vacancy` | Elevate's own | Stub, not built: an approved post to fill, with its budget line |
| `job_application` | Elevate's own | Stub, not built: an applicant for a vacancy, kept only as long as law and policy allow |
| `orientation_checklist` | Elevate's own | Stub, not built: a new staff member's orientation items and who signed each off |
| `appraisal` | Elevate's own | Stub, not built: a performance review with its goals |
| `payroll_run` | Elevate's own | Stub, not built: calculating pay itself. Elevate sends payroll inputs and receives payroll totals instead |

## 11 Supply chain

| Table | FHIR | Purpose |
|---|---|---|
| `supply_item` | Elevate name → R5 InventoryItem | The item list for everything the hospital stocks other than medicines: consumables, reagents, linen, food stores, spare parts |
| `supplier` | Elevate | A supplier the hospital buys from, with its terms, and how well it delivers |
| `supplier_item` | Elevate's own | What a supplier sells: its price, pack, and how long delivery takes |
| `purchase_order` | Elevate name → SupplyRequest | An order to a supplier, approved by amount and turned into a commitment against the budget |
| `purchase_order_line` | Elevate's own | One item on a purchase order |
| `tender` | Elevate's own | A request for quotations or a tender, and the decision |
| `tender_bid` | Elevate's own | A supplier's quotation or bid |
| `contract` | Contract | An agreement prices or payments depend on: a supply or service contract with a supplier, or an agreement with an insurer or employer |
| `product_recall` | Elevate's own | A recall of a medicine or supply batch: where it is, what was used and on whom, and what was returned |
| `stock_destruction` | Elevate's own | Destroying expired, damaged or recalled stock, with witnesses and the method |
| `goods_donation` | Elevate's own | Donated supplies, medicines or equipment: who gave them, their value for the books, and whether they were accepted |
| `demand_forecast` | Elevate's own | A suggestion of what to order and how much, from use, stock, unmet demand and orders already on the way |

## 12 Facilities and support services

| Table | FHIR | Purpose |
|---|---|---|
| `bed_status_change` | Elevate's own | Each change of a bed's state, so turnaround times are measured and cleaning comes first where a patient is waiting |
| `equipment` | Elevate | The medical equipment register: every machine, bought or donated, its risk to patients, and whether it may be used |
| `work_order` | Elevate name → Task | A request for repair or service, from any ward, sent to the right team, assigned, tracked and closed: buildings, equipment, grounds, vehicles and IT |
| `maintenance_plan` | Elevate's own | Planned maintenance for a machine, a building or a grounds area, with its checklist and how often it is due |
| `monitoring_reading` | Elevate name → Observation | Readings of power, water and temperature: generator hours and fuel, water tank level, fridge and cold room temperatures |
| `cleaning_schedule` | Elevate's own | Routine cleaning for each area: what, how often, and the method, including isolation rooms |
| `cleaning_task` | Elevate name → Task | One cleaning job, from a bed after discharge to a theater between cases, marked done from a phone so the ward sees the bed ready |
| `porter_job` | Elevate name → Task | Moving a patient, a specimen, a blood unit or equipment: from where, to where, how urgent, and what is needed |
| `linen_movement` | Elevate's own | Linen sent to and returned from the laundry by ward and item, with soiled and infectious linen kept apart |
| `nutrition_order` | NutritionOrder | A patient's diet order: diet, texture, fasting, nothing by mouth or tube feeds, which builds the kitchen's list for each meal |
| `meal_service` | Elevate's own | Each tray for each patient at each meal, checked against allergies, delivered, and how much was eaten for patients at risk |
| `waste_record` | Elevate's own | Waste by ward, category and weight, and how it was destroyed, for the environmental regulator's registers |
| `vehicle` | Elevate | The ambulance and other vehicles, whether each is ready, and why not |
| `vehicle_trip` | Elevate's own | An ambulance trip: who asked, for which patient, from where to where, who traveled, and the times |
| `fuel_log` | Elevate's own | Stub, not built: fuel bought for each vehicle |
| `access_badge` | Elevate's own | Stub, not built: staff badges and the doors they open, usually kept by the access control vendor's system |
| `room_booking` | Elevate's own | Stub, not built: bookings of meeting and teaching rooms |
| `sterilizer_cycle` | Elevate's own | Each run of a sterilizer (autoclave): a test or a load, its readings, its indicator results, and whether its packs may be used |
| `instrument_pack` | Elevate's own | A wrapped instrument pack, from the cycle that sterilized it to the patient it was used on |

## 13 Authorization

| Table | FHIR | Purpose |
|---|---|---|
| `access_role` | Elevate's own | A named bundle of permissions, such as "Ward nurse" or "Cashier", assigned to people instead of listing permissions one by one |
| `access_role_assignment` | Elevate's own | Who holds which access role, where, and for how long |
| `access_review` | Elevate's own | A periodic check, by each department head, that everyone still needs the access they have |
| `record_restriction` | Elevate name → the security labels in Resource.meta.security | A patient's record, or part of it, restricted to fewer people: a staff member's own care, mental health, HIV, sexual violence, or a well-known patient |
| `emergency_access` | Elevate's own | "Breaking the glass": opening a restricted record in an emergency, with a reason, reviewed afterward |
| `delegation_of_authority` | Elevate's own | Who may approve or decide what, up to what amount, for which department and fund, under the board's policy |
| `acting_appointment` | Elevate's own | Authority handed to someone for a time, for example the acting medical superintendent while the superintendent is away |
| `disclosure` | Elevate name → AuditEvent | A record of every time a patient's information leaves the hospital: to an insurer, a referral hospital, a court, the police, a researcher or the patient |
| `privacy_request` | Elevate's own | A request from a patient or staff member about their own information: to see it, correct it, restrict it, or object to its use |
| `privacy_impact_assessment` | Elevate's own | An assessment, before a new use of personal information starts, of its risks and how they are reduced |
| `privacy_breach` | Elevate's own | The breach log: what was exposed, how many people, how it was contained, and when the regulator and the people affected were told |

## 14 Community health

| Table | FHIR | Purpose |
|---|---|---|
| `household` | Elevate name → Group | A household in the catchment area: where it is, who answers for it, and which worker visits |
| `household_member` | Elevate name → Group.member | Who lives in a household, with their relationship to its head |
| `community_area_assignment` | Elevate's own | Which community health worker covers which village or area, and who supervises them |
| `household_visit` | Elevate name → Encounter | A visit to a household: routine, follow-up, or door to door in an outbreak, with what was found and given |
| `follow_up_item` | Elevate name → Task | Someone to see and why: a defaulter, a missed vaccine, an antenatal visit, a check after discharge or a referral, in plain words for the worker |
| `care_gap_rule` | Elevate name → PlanDefinition | A rule that finds who is overdue, such as a vaccine by the national schedule or a refill not collected, and adds them to the follow-up list |
| `community_referral` | Elevate | A referral from the community to the dispensary or hospital, with a short code for the paper slip, and the loop back to the worker |
| `surveillance_signal` | Elevate's own | An unusual event reported from the community in a few taps, such as several cases of the same illness, sent ahead of the monthly report |
| `outreach_event` | Elevate's own | An outreach camp, mobile clinic or health education session: where, when, who ran it, and how many came |
| `outreach_attendance` | Elevate's own | Who came to an outreach event or a course of sessions, if they agree to be named |
| `disease_registry` | Elevate's own | A registry of patients with one condition, such as diabetes or hypertension, with the measures followed over time |
| `registry_entry` | Elevate's own | A patient on a registry, with their latest values and when they were last reviewed |
| `risk_score` | Elevate name → RiskAssessment | A patient's score from a stated model, for finding those most likely to need help soon |
| `community_report` | Elevate name → MeasureReport | The monthly community health report for the Ministry, produced from the visits recorded, in the country pack's format |
| `community_resource` | Elevate name → HealthcareService | The directory of help outside the hospital, such as food programs, church relief, government cash transfers, shelters and transport, for social referrals |

## 15 Analytics

| Table | FHIR | Purpose |
|---|---|---|
| `report_definition` | Elevate name → Library | A report, dashboard tile, government dataset or export, built in the report builder or shipped with the product or country pack |
| `dashboard` | Elevate's own | A screen of indicators for a role, such as the administrator's daily view, the bed capacity board or the mission dashboard |
| `report_run` | Elevate name → AuditEvent | Each run of a report or export: who ran it, with which parameters, why, and where the output went |
| `government_submission` | Elevate name → MeasureReport | A government report for one period, such as a DHIS2 dataset or a Philippine DOH form: the values sent, when, and the reply |
| `board_pack` | Elevate's own | The monthly board pack: its sections, produced from reports, approved and issued to the board's own system |
| `data_sharing_agreement` | Elevate name → Contract and Consent | A hospital's agreement to share chosen indicators with other hospitals or SunPlus, for comparisons across the network |
| `forecast_model` | Elevate's own | Stub, not built: a forecasting model, such as bed demand or readmission risk, with its validation. Not built until models are validated for the populations Elevate serves |

## 16 Advancement

| Table | FHIR | Purpose |
|---|---|---|
| `donor` | Elevate's own | A person, church, business, foundation or partner organization that gives, with how they want to be thanked and contacted |
| `campaign` | Elevate's own | A fundraising campaign or appeal, with its target, its fund, and the code donors use when they give |
| `pledge` | Elevate's own | A promised gift, with its schedule and what has been paid against it |
| `gift` | Elevate's own | A gift of money, recorded once: donor, amount, purpose and restriction, shared with finance so the ledger and the fund come from the same record |
| `gift_acknowledgment` | Elevate's own | The receipt and thanks for a gift: how, when, and the receipt number, which is never reused |
| `sponsorship` | Elevate's own | A sponsor's commitment to pay for patients' care, such as children's surgery, with its balance and what it has done |
| `sponsored_care` | Elevate's own | One patient's care paid by a sponsor: the amount, date and kind of care, without the clinical record |
| `impact_story` | Elevate's own | A patient's story or photograph for donors, kept with the consent that limits its use, and where it has been used |
| `donor_report` | Elevate's own | A report sent to a donor or grant-maker, kept as sent: what their gifts achieved, with counts, not names |

## 17 Education

| Table | FHIR | Purpose |
|---|---|---|
| `placement` | Elevate name → PractitionerRole | A student or resident placed on a ward or service for a period, with the school, the year of training and the supervisor |
| `placement_shift` | Elevate's own | Each shift a trainee works on placement, with the supervisor on duty, for the hours the school requires |
| `countersignature` | Elevate name → Provenance | An entry that needs a qualified person's signature, such as a student's note or a junior's order, and whether it has been signed |
| `competency` | Elevate's own | A skill a person can be signed off for, and the permissions or tasks it unlocks |
| `competency_signoff` | Elevate's own | A person signed off for a competency, at a level, by whom and when: the logbook |
| `required_training` | Elevate's own | Training the hospital requires of some roles, and how often: life support, infection control, fire safety, emergency drills |
| `training_record` | Elevate's own | Training a person completed, from a session, a drill or the learning system, with hours and the next due date |

## 18 Research

| Table | FHIR | Purpose |
|---|---|---|
| `research_study` | ResearchStudy | The study register: each study, its investigator, sponsor, status and recruitment against target |
| `ethics_approval` | Elevate's own | An approval or permit a study needs, with its dates and conditions: the ethics committee's approval, a national research permit, or a regulator's trial authorization |
| `consent_form_version` | Elevate's own | Each approved version of a study's consent form, in each language, with the dates it may be used |
| `research_participant` | ResearchSubject | A patient enrolled in a study: consent, study code, status, and what they still allow after withdrawal |
| `screening_log` | Elevate's own | Who was considered for a study, eligible or not and why, and whether they were approached, without adding them to the study |
| `study_safety_report` | Elevate's own | A serious adverse event in a participant, reported to the sponsor, the ethics committee and the regulator within the deadlines |
| `protocol_deviation` | Elevate's own | Something done differently from the approved protocol, and what was done about it |
| `data_request` | Elevate's own | A request for patient data for research, audit or service evaluation: approved fields, how identifiers are removed, and every extract run |
| `monitor_access` | Elevate's own | A study monitor's time-limited, read-only access to named participants' records, and nothing else |

## 19 Platform services

| Table | FHIR | Purpose |
|---|---|---|
| `stored_file` | Elevate name → Binary, with the metadata of an Attachment | Every scanned form, photograph, letter, image, report and export the system keeps, with its owner, sensitivity and retention |
| `exchange_partner` | Elevate name → Endpoint | Each outside system Elevate exchanges data with: an insurer, the national health insurance, DHIS2, a reference laboratory, an SMS gateway, a payment provider |
| `exchange_message` | Elevate name → MessageHeader and AuditEvent | The exchange log: every message sent to or received from an outside system, its status and any error, so nothing is lost or sent twice |
| `message_template` | Elevate's own | The wording of each message, in each language, checked so it never reveals what it must not |
| `notification` | Elevate name → Communication | Each message or alert to a staff member, patient, family member or donor: why, by which channel, and whether it arrived |
| `print_job` | Elevate's own | Each wristband, label, receipt, prescription or document printed, on which printer, and each reprint with its reason |
| `ai_model` | Elevate name → Device | The register of approved AI models: what each may be used for, where it runs, and whether data leaves the hospital |
| `ai_interaction` | Elevate name → AuditEvent and Provenance | The AI activity log: each use of AI, by whom, for which patient, what it produced, and what the person did with it |

## 20 Specialty care

| Table | FHIR | Purpose |
|---|---|---|
| `vision_prescription` | VisionPrescription | A prescription for glasses or contact lenses, written after refraction |
| `vision_prescription_lens_specification` | VisionPrescription.lensSpecification | The lens for one eye: sphere, cylinder, axis, prism and reading addition |
| `device_request` | DeviceRequest | The implant planned for an operation, such as the lens for cataract surgery, with how it was worked out |
| `spectacle_order` | Elevate's own | An order from the optical shop: lenses, frame, measurements, the laboratory, and when the glasses are ready |
| `dental_lab_order` | Elevate's own | Dentures, crowns and similar work made by a dental laboratory: what was sent, when it is due back, and its cost |
