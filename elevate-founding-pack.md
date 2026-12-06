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
>
> The feature list (part 16) gathers every feature drafted in the earlier work, including the walkthroughs, but as features only: no scripts, patients or scenes. Each is tagged with its source: the 2016 AHI specification, FHIR, an accounting or clinical standard, law, or Elevate's exploratory work.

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
16. Feature list, with sources

# 1. Charter

**Name.** Project Elevate.

**Purpose.** To give Seventh-day Adventist healthcare institutions a dependable, affordable and sustainable information system that helps them provide safe, whole-person care, steward their resources and serve their communities.

**Sponsor.** SunPlus.

**First focus.** The hospitals and clinics outside the United States supported by Adventist Health International (AHI).

**What this group is asked to do.** Decide what Elevate is, for whom, in what order, how it is governed, how it is built and how institutions adopt it, and set up the people who will lead it. The group works from the givens (part 2) and the decision agenda (part 6). The drafts in parts 10 to 16 are starting material, not decisions: the group may adopt them, change them or replace them.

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

The decisions this group must make, as open questions. The order is a suggestion. Where a draft exists in parts 10 to 16, the question is whether to adopt it, change it or replace it. No option is marked as preferred.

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
| The drafts in parts 10 to 16 | Earlier exploratory work, offered as one input |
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
# 16. Feature list

*Every feature drafted so far, by module: 2,629 features in 209 of the 222 modules. Starting material for decisions C9 to C12: the group may keep, change or drop any feature.*

**Where the features came from.** They were gathered from the earlier exploratory work: day-in-the-life scripts of hospital roles (each requirement marked with its source when it was written) and the 30 catalog entries written so far. Duplicates were merged, and each feature was placed under its module and tagged with its sources. The source tags for standards and law were added in a first pass and are deliberately conservative; check them before relying on them.

| Source tag | Meaning | Features |
|---|---|--:|
| AHI 4.5.11 | In the 2016 AHI software requirements specification, at that section | 248 |
| FHIR Resource | Records or exchanges data that the named HL7 FHIR R4 resource defines | 611 |
| Accounting: … | Implements an accounting standard: IFRS, IPSAS or double-entry bookkeeping | 26 |
| Clinical standard: … | Implements a named clinical or technical standard (WHO, ICD, LOINC, UCUM, DICOM and others) | 41 |
| Law: … | Exists because law commonly requires it; the topic is named, not a country | 167 |
| Elevate exploratory work | Drafted during the earlier design work; no source document has it | 1,701 |

A feature can carry several tags, so the counts add up to more than the total. **Elevate change** notes where the earlier work deliberately differs from a source, and why. **A to E** marks (● core, ◐ simplified, ○ optional, — not typical) appear where a catalog entry set them for that feature; each module heading gives the module's own defaults.


## Domain 1: Patient and Community


### 1. Patient access and records


#### PC-ACC-01 Registration and master patient index

*One record per person; duplicate detection, merge and unmerge; consent at registration. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change | A to E |
|---|---|---|---|---|
| Complete and update records | List quick registrations and other incomplete records with what is missing, who made them and when, on the registration desk's list. | Elevate exploratory work |  |  |
|  | Let the clerk mark a record to be completed at the patient's next visit, and prompt for it at that visit. | Elevate exploratory work |  |  |
|  | Show the registration desk's daily counts by desk and clerk, and what is left to do, including at shift handover. | Elevate exploratory work |  |  |
| Consent and preferences | Record the privacy notice and consent at registration, with wording set by country law. | FHIR Consent; Law: data protection |  | ● ● ● ● ● |
|  | Record consent for SMS reminders. | FHIR Consent |  | ● ● ● ● ● |
|  | Show whether a patient has agreed to share information with family, and with whom. | FHIR Consent; Law: data protection |  |  |
|  | Record consent from a parent or guardian for a child, as set in the patient's guardian record. | FHIR Consent |  |  |
|  | Record an optional spiritual care preference, at the patient's choice, used only for chaplaincy referrals. | FHIR Consent |  | ● ● ● ● ● |
| Family | Link family members and households, such as mother and baby or a household for outreach. | FHIR RelatedPerson |  | ● ● ● ● ● |
|  | Register a child from a parent's record, copying the address and phone and linking them as a family. | FHIR Patient |  |  |
|  | Register a newborn from the mother's record, on the labor ward or at the registration desk, linking mother and baby. | FHIR Patient |  | ● ● ● ● ● |
|  | Give a newborn a temporary name that cannot be mistaken for another baby's, even for two mothers with the same name, and let the clerk change it once the baby is named. | FHIR Patient |  |  |
|  | Show the next of kin and family contacts on the patient's record, and record contacts with family members who are not patients. | FHIR RelatedPerson |  |  |
| Find before registering | Search by name, date of birth or age, phone, hospital number or national ID, alone or together, and show the search before a new record can be created. | AHI 4.1.1.2; FHIR Patient |  | ● ● ● ● ● |
|  | Find names that are spelled differently, such as "Anne" for "Ann", with spelling-tolerant search. | FHIR Patient |  |  |
|  | Search by sounds-alike names in local languages, with the matching rules set per country pack. | FHIR Patient |  | ○ ● ● ● ● |
|  | Scan a patient card barcode or QR code to find the patient. | FHIR Patient |  | ○ ● ● ● ● |
|  | When names match, show enough to tell people apart (age, village, phone, photo, last visit) without opening each record. | FHIR Patient |  |  |
|  | Keep old identifiers, such as an old paper number or an old hospital card, searchable as extra identifiers on the record. | AHI 4.1.1.3; FHIR Patient |  |  |
|  | Find an old paper folder from the patient's record, by the old number or the old spelling of the name. | AHI 4.1.1.3 |  |  |
| Identify | Assign a permanent hospital number automatically, even offline. | FHIR Patient |  | ● ● ● ● ● |
|  | Show at sign-in whether the device is online and how many hospital numbers it holds, and warn before the block runs low. | Elevate exploratory work |  |  |
|  | Record national ID and insurer numbers with format checks, and add new identifier types and their checks from the country pack without changes for each hospital. | FHIR Patient |  | ○ ● ● ● ● |
|  | Print patient cards and wristbands. | Elevate exploratory work |  | ◐ ● ● ● ● |
| Keep one record per person | Flag possible duplicates at registration, and let the person registering refer one to the health records officer without stopping care. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Give the health records office a duplicate review worklist. | Elevate exploratory work |  | ◐ ● ● ● ● |
|  | Show possible duplicates side by side, with what matches and what differs, and require two matching identifiers before a merge. | Elevate exploratory work |  |  |
|  | Resolve each possible duplicate as merge, "not the same person" or leave for later, with a reason, and never flag a pair marked "not the same person" again. | Elevate exploratory work |  |  |
|  | Let only authorized staff merge and unmerge records, with a reason and full history, so every merge can be reversed. | FHIR Patient |  | ◐ ● ● ● ● |
|  | Merge a temporary record into the patient's real record, keeping everything from both, including orders, images and bookings, and show both numbers. | FHIR Patient |  |  |
|  | After a merge, show clinicians what came from the old record, and alert them to allergies and medicines new to them. | Elevate exploratory work |  |  |
|  | Record a death on the patient record, from the death record or as reported. | FHIR Patient |  | ● ● ● ● ● |
| One record | Show the patient's hospital record at the dispensary as the same single record, not a copy. | Elevate exploratory work |  |  |
| Payment category | Record at registration whether the patient pays cash or is covered by an insurer, employer or charity, and pass it to billing. | FHIR Coverage |  | ● ● ● ● ● |
|  | Keep a payer record for each cover: payer type, billing address, insurer, policy holder, policy number and end date, employer, and type of claim. | AHI 4.1.1.8; FHIR Coverage |  |  |
|  | Update a patient's payer details when cover changes, keeping the old details in the history. | AHI 4.1.1.6; FHIR Coverage |  |  |
|  | Never show a patient's ability to pay on clinical screens. | Elevate exploratory work |  |  |
| Register | Save a quick registration with only name, sex, age or date of birth, and phone, listing what is still missing instead of blocking the save. | AHI 8.8.1.1; FHIR Patient | A quick registration saves with the minimum fields and is completed later. | ● ● ● ● ● |
|  | Hold a full registration: name, address, date of birth, sex, hospital number, home, mobile and work phones, occupation, employer, marital status and spouse, next of kin, guardian, language, identifiers and any old paper number, with required fields set by the country pack. | AHI 4.1.1.5; FHIR Patient | Religion is optional and restricted. | ● ● ● ● ● |
|  | Record an estimated date of birth when the real one is unknown, marked as estimated. | FHIR Patient |  | ● ● ● ● ● |
|  | Check dates as they are typed, refusing a date of birth in the future and warning about an unlikely age. | AHI 8.8.3 |  |  |
|  | Keep a photo of the patient on the record, so staff can confirm identity at later visits without asking aloud. | AHI 4.1.1.1; FHIR Patient | Fingerprints are allowed only where national law permits them. | ○ ◐ ● ● ● |
|  | Offer fingerprint or other biometric identification only where the country pack allows it, with devices and consent. | Law: data protection | Fingerprints are allowed only where national law permits them. | — — ○ ○ ○ |
|  | Let community health workers register people in the field on a phone or tablet, offline. | FHIR Patient |  | ● ● ○ ○ ○ |
|  | Record the guardian of a child or dependent adult, who may consent for them, who brought them, and whether the guardian has been told. | FHIR RelatedPerson |  | ● ● ● ● ● |
|  | Record a child who arrives without a guardian, and who is responsible for the child until one comes. | FHIR RelatedPerson |  |  |
|  | Let the clerk confirm identity from what the patient shows or says quietly, without reading details out loud. | Elevate exploratory work |  |  |
|  | Keep search and registration working with no network, using the patients stored on the device and a block of reserved hospital numbers, including at outlying dispensaries. | Elevate exploratory work |  |  |
| Register a patient | Let a nurse with the right role make a quick registration, using a hospital number from the device's reserved block. | FHIR Patient |  |  |
|  | Make phone numbers and other contact details optional, with consent recorded. | FHIR Consent |  |  |
| Update | Keep a change history for every field, with the old values shown, such as an old phone number. | AHI 4.1.1.6; FHIR AuditEvent |  | ● ● ● ● ● |
|  | Correct a name with a reason, keeping the old spelling as a name the patient was known by. | FHIR Patient |  |  |
|  | Correct a date of birth with a reason, keeping the old value in the history, and warn when the age change may affect earlier doses and results. | Elevate exploratory work |  |  |
|  | Let staff such as the social worker update next of kin and contacts with the patient's agreement, keeping the old values in the history. | FHIR Patient |  |  |

#### PC-ACC-02 Patient appointments

*Clinic schedules, booking, reminders by SMS. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Book appointments | Show each clinic's and doctor's sessions for the day, with booked and free times. | AHI 4.2.1.1; FHIR Schedule; FHIR Slot |
|  | Book a follow-up appointment at a clinic, including from the ward or from a referral, for a future date. | FHIR Appointment |
|  | Book the follow-up appointment and send an SMS reminder if the patient agreed to SMS, including linked visits for a mother and her baby. | FHIR Appointment |
|  | Book a schedule of follow-up visits from one order, with the dates worked out from today. | FHIR Appointment |
|  | Let only staff allowed to book make, change or cancel appointments, and record each change. | AHI 4.2.1.3; AHI 4.2.1.4; FHIR Appointment |
|  | Let the patient see his next appointments and where they are, on paper or in the portal. | FHIR Appointment |
| Check in | Show today's appointments and check a patient in with one action, which places them in the clinic's queue. | FHIR Appointment |
|  | Open a visit record at check-in with the date, the reason for the visit, the clinic or doctor, who referred the patient, and remarks. | AHI 4.1.1.7; FHIR Encounter |
| Missed appointments | Show patients who missed a booked return on the same day. | FHIR Appointment |
| Report on appointments | Show the waiting time to a first appointment. | Elevate exploratory work |
|  | Count sessions by ward, condition and staff member, and the missed appointments. | Elevate exploratory work |

#### PC-ACC-03 Referrals

*Incoming and outgoing referrals, referral letters, feedback to the referrer. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Close the loop | Receive the specialist's reply or letter and file it on the patient's record. | FHIR DocumentReference |  |
|  | Close a referral with its outcome, including a result typed in from the other hospital's letter. | FHIR ServiceRequest |  |
|  | Send a counter-referral to the referring clinic or nurse saying what was found and done, including from the procedure record. | Elevate exploratory work |  |
|  | Send a short status message back about a referral (arrived, admitted, sent home) when the line works, and show the referring worker what was done. | Elevate exploratory work |  |
| Follow up referrals | Let the clinic check later whether a referred patient was seen, and record what was found. | Elevate exploratory work |  |
| Make referrals | Send referrals made offline as soon as the ward device reconnects. | FHIR ServiceRequest |  |
| Refer in | Let a referring clinic send its referral before the patient arrives, when there is a connection. | FHIR ServiceRequest |  |
|  | Show a referral from one of the hospital's own dispensaries as an incoming referral, with the reason and the dispensary's notes, once synced. | FHIR ServiceRequest |  |
|  | Show referrals in and out, linked to the patients' records, with the referring clinician's note. | FHIR ServiceRequest |  |
| Refer out | Write a referral letter from the record, with what was found and given, and arrange transport. | AHI 5.6.2; FHIR ServiceRequest |  |
|  | Print a referral letter, a record summary or a full referral pack (letter, summary, results, images and photographs) for the patient to take to another hospital, and record the appointment given. | AHI 3.2.3.2; FHIR ServiceRequest | Records are not shared remotely, so the referral travels as a printed summary. |
|  | Send a referring doctor a printed or scanned summary of their patient's care, with the patient's consent, instead of remote access to the record. | AHI 3.2.3.2; Law: data protection | No remote access to the record for outside doctors. |
|  | Record the time of referral, so the delay to treatment can be seen later. | FHIR ServiceRequest |  |
|  | Record a decision not to refer, and the reason. | Elevate exploratory work |  |
|  | Flag findings that need urgent referral, with the guideline's time limit, and show the pre-referral treatment the guideline recommends for danger signs. | Elevate exploratory work |  |
|  | Make an urgent referral without a signal: a printed or handwritten slip with a short code, the record carried on the device and sent when it next syncs, and the referral found later by its code. | FHIR ServiceRequest |  |
| Refer within the hospital | Refer a patient within the hospital to another clinic, with the reason. | FHIR ServiceRequest |  |
|  | Show the referring clinic what happened to a patient sent to another department. | Elevate exploratory work |  |
|  | Refer to another clinic of the same hospital in a few clicks, with the reason and urgency, placing the patient in that clinic's queue or booking the clinic date. | FHIR ServiceRequest |  |
|  | Show an urgent internal referral at the top of the receiving clinic's queue, with why the patient was sent and what the referring clinician already found. | FHIR ServiceRequest |  |
| Referrals | List outgoing referrals that have no reply. | FHIR ServiceRequest |  |
|  | Show referrals expected from today's operations, so the next morning can be planned. | Elevate exploratory work |  |
|  | Tell the referring nurse when a referred patient's discharge summary arrives. | Elevate exploratory work |  |
| Report on referrals | Show by month how many patients were referred elsewhere for a service the hospital does not offer, such as imaging, as evidence for planning. | Elevate exploratory work |  |

#### PC-ACC-04 Health information management

*Chart tracking, record requests, release of information, retention and destruction. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Complete records | Show unfinished records by doctor and age, with the reason each matters (a claim, a code, a notification), and remind doctors on their own work list, not only by a printed list. | Elevate exploratory work |
|  | Report the share of records completed within the hospital's time limit. | Elevate exploratory work |
|  | Show each doctor their unfinished records, oldest first, with why each matters, such as a claim waiting or a code missing. | Elevate exploratory work |
| Records office work list | Give the records office one work list of records to code, unfinished records, record requests, possible duplicates and deaths, each with its age and who must act. | Elevate exploratory work |
|  | Show the records office's own staff on duty, and let one hand over part of his work list to a colleague for a time and see what was done. | Elevate exploratory work |
|  | Let the health records officer work as a registration clerk under his own sign-in, and return to his own work list without losing his place. | Elevate exploratory work |
| Release information | Record every request for a patient's information: who asked, on what authority and consent, what they asked for, and the answer, in the restricted record where the patient's record is restricted. | FHIR AuditEvent; Law: data protection |
|  | Prepare a copy of only the parts requested, leaving out information about other people, and record what was sent, to whom and why. | FHIR AuditEvent; Law: data protection |
|  | Never release anything without a recorded reason and approval, log each release on the record, and never let the audit trail be turned off. | FHIR AuditEvent; Law: data protection |
|  | Release information to the police only through the process the country pack and the hospital set, recording who asked, what for, and what was given. | FHIR AuditEvent; Law: data protection |
|  | Show the rules for each kind of requester (the patient, family, insurer, police, court), set by the country pack. | Law: data protection |
|  | Show the rules for each kind of requester, with the legal bases the country pack allows. | Law: data protection |
|  | Let a patient ask for a copy of their record, or consent to a family member getting it, and record the request. | FHIR Consent; Law: data protection |
| Retention and destruction | List folders and records past their retention date, and never destroy them without approval. | Law: medical record retention |
|  | Record what was destroyed, when, how and by whom, and keep that record. | Law: medical record retention |
| Track charts | List the paper folders needed for each clinic from the day's appointments, and show the clinic when one is missing. | Elevate exploratory work |
| Track paper charts | Track where each paper folder is, who took it and when, and flag folders not returned. | Elevate exploratory work |

#### PC-ACC-05 Clinical coding

*ICD-10 coding workbench, coding queues. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Code deaths | Code the underlying cause of death, showing the certificate's causes in order and helping the coder choose by the national rules. | Clinical standard: ICD-10 | ◐ ● ● ● ● |
| Code records | Record who coded what and when. | FHIR AuditEvent |  |
|  | Let the health records officer code when the coder is away, with the same checks. | Elevate exploratory work |  |
|  | Let billing ask for a record to be coded urgently, moving it to the top of the coding queue. | Elevate exploratory work |  |
|  | Let the coder ask the doctor a question about a diagnosis, and record the answer. | Elevate exploratory work |  |
|  | Suggest codes from the diagnosis list but never code silently: the coder accepts or changes each one. | Elevate exploratory work |  |
|  | Send the codes to the claim as soon as the coder saves them. | Elevate exploratory work |  |
|  | Keep the coding workbench working offline for records already on the device, with the code lists stored locally. | Elevate exploratory work |  |
| Coding queries | Let the coder send a question to the doctor, and show the doctor and billing that the record is waiting. | Elevate exploratory work |  |
| Coding queue | Show a coding queue of discharges and deaths, oldest first, with the summary, diagnoses and key results on one screen. | Elevate exploratory work |  |

#### PC-ACC-06 Document scanning

*Scanned forms and outside records attached to the chart. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Missing documents | Let the clerk flag a missing document without stopping the visit. | Elevate exploratory work |
| Scan documents | Scan pages into the patient's record, labeled by type and date, so the ward and theater team see them at once, such as a signed consent. | FHIR DocumentReference |
|  | Read a label's barcode to file a scanned document on the right record, even when the label shows a number from before a merge. | FHIR DocumentReference |
|  | Warn when a scanned page cannot be matched to a patient, and never guess. | Elevate exploratory work |
|  | Let a paper label be scanned onto the record as a stopgap. | Elevate exploratory work |
|  | Let a hand drawing, such as a drawing of the eye with its notes, be scanned into the record of the visit. | AHI 7.7.1.1; FHIR DocumentReference |
|  | Record that a folder was scanned, so it is not pulled again for the same pages. | Elevate exploratory work |
|  | Attach scanned paper charts to each patient's record for the time a module was suspended. | FHIR DocumentReference |

#### PC-ACC-07 National ID and insurer lookup

*Verify identity and membership online when connected. Defaults: A — · B — · C ○ · D ○ · E ○.*

| Capability | Feature | Sources |
|---|---|---|
| Verify membership | Check a patient's insurer membership at the desk, online when connected, show its start and end dates, and record the answer with the time. | AHI 4.1.1.8; AHI 4.1.1.9; FHIR CoverageEligibilityRequest; FHIR CoverageEligibilityResponse |
|  | Show when a patient is not on the member's list of dependants, and what the fund needs to add them. | FHIR Coverage |

#### PC-ACC-08 Visitor management

*Visitor passes and visiting rules, e.g. for isolation wards. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Direct visitors | Let the gate officer direct a relative to the right place without seeing the patient's details. | Elevate exploratory work |
| Inform families | Give families one information point, where a named person sees each patient's two identifiers, ward and bed, and whether the patient can talk, but not the clinical record. | Elevate exploratory work |
| Manage visitors | Record the patient's own wishes about visitors. | Elevate exploratory work |
|  | Let the officer issue a visitor pass on paper when the tablet does not know the patient, and enter it afterward. | Elevate exploratory work |
| Visiting rules | Let the ward set a visiting rule for a patient ("check with the ward", "no visitors", "named visitors only"), seen by security and at the gate without the reason. | Elevate exploratory work |
|  | Show an isolation visiting rule at the gate, set by the ward or infection prevention, without the diagnosis, and remove it when isolation ends. | Elevate exploratory work |
|  | Show the visiting rules in the languages the hospital sets. | Elevate exploratory work |
|  | Show visiting rules for patients in isolation. | Elevate exploratory work |
| Visitor log | Record visitors to clinical areas, and who accompanied them. | Elevate exploratory work |
|  | Make the visitor's name and phone required while an isolation rule is on, and offer the village from a pick list. | AHI 8.8.1; AHI 8.8.2 |
|  | Record a visit to a patient with a restricted record in the nursing notes, under the same restriction. | Elevate exploratory work |
|  | Record visitors' names and contacts for a patient, available to infection prevention for follow-up. | Elevate exploratory work |
| Visitor passes | Let the ward approve a visitor by phone or from the ward screen, so the gate can issue a pass. | Elevate exploratory work |
|  | Let the ward issue an overnight companion pass that the gate can check. | Elevate exploratory work |
|  | Show the gate only that a person has a valid pass and for which ward, not why the patient is there. | Elevate exploratory work |
|  | Show how many visitors each patient has now against the limit set by the ward, with passes synced between the gate and the wards. | Elevate exploratory work |
|  | Keep the gate's visitor passes, visiting rules and security log working with no network. | Elevate exploratory work |

#### PC-ACC-09 Queue management

*Walk-in queues and calling patients by number or name, on screens and by SMS. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Call | Call the next patient from a desk or room. | Elevate exploratory work | ● ● ● ● ● |
|  | Show the numbers called and where to go on a display screen. | Elevate exploratory work | ○ ● ● ● ● |
|  | Announce calls aloud in the hospital's languages. | Elevate exploratory work | — ○ ○ ● ● |
|  | Send an SMS when the patient's turn is near, only with consent for SMS. | FHIR Consent | ○ ◐ ● ● ● |
|  | Mark a patient absent after a set number of calls, and put them back when they return. | Elevate exploratory work | ● ● ● ● ● |
|  | Show whether the queue display is working, and let the desk call patients by name when it is not. | Elevate exploratory work |  |
|  | Call patients by number, or by first name if the hospital prefers, never by full name together with a service or medicine. | Elevate exploratory work |  |
|  | Show other staff only what they need to manage the room and the queue, not which sensitive service, such as counseling, a person is waiting for. | Elevate exploratory work |  |
| Call patients | Let a nurse mark a waiting patient for infection precautions without showing a diagnosis on the queue screen. | FHIR Flag |  |
| Clinic waiting lists | Give each outpatient clinic its own waiting list, sortable by name, hospital number, age, sex, arrival time, status, reason for the visit or urgency. | AHI 4.5.1 |  |
|  | Show a clinic's booked list and its walk-in queue on one screen. | AHI 4.5.1 |  |
| Join | Add the patient to the right queue at registration, check-in or triage. | AHI 4.4.5 | ● ● ● ● ● |
|  | Move a patient from queue to queue (triage, clinic, laboratory, back to the clinic, pharmacy, cashier) without entering them again. | Elevate exploratory work | ● ● ● ● ● |
|  | Move patients between queues keeping their triage category, arrival time and vital signs. | Elevate exploratory work |  |
|  | Give each patient a queue ticket, printed or by SMS. | Elevate exploratory work | ○ ◐ ● ● ● |
|  | Give the patient a slip that says where to go next and roughly how long it will take. | Elevate exploratory work |  |
| Leave | Record each patient as served, moved, absent or left without being seen. | Elevate exploratory work | ● ● ● ● ● |
| Order | Order each queue by arrival, appointment time or triage category, with triage category always first. | Elevate exploratory work | ● ● ● ● ● |
|  | Give priority to groups set by the hospital, such as the elderly, pregnant women and people with disabilities. | Elevate exploratory work | ◐ ● ● ● ● |
| Report | Report waiting times by queue, day and hour, and patients who left, kept for the monthly report and staffing plans. | Elevate exploratory work | ● ● ● ● ● |
|  | Measure each outpatient's time from registration to leaving, so management can set a target and see whether waits get shorter. | AHI 3.2.1.1 |  |
|  | Count a visit for the clinic that saw the patient, not the one where they arrived. | Elevate exploratory work |  |
| Watch | Show waiting time for each patient and each queue, to staff and on the display. | Elevate exploratory work | ● ● ● ● ● |
|  | Give a supervisor a view of all queues, with how many wait at each step and for how long, and an alert when a wait passes a set time. | Elevate exploratory work | ○ ● ● ● ● |
|  | Let staff open or close a desk under their own sign-in, with several desks sharing one queue. | Elevate exploratory work | ○ ● ● ● ● |

### 2. Patient engagement and virtual care


#### PC-ENG-01 Patient portal and app

*Results, appointments, bills and payments for patients. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Portal notices | Tell portal users when the hospital's systems are down, and that their results are safe. | Elevate exploratory work |
| Proxy access | Offer family (proxy) access to an adult patient's record only with the patient's own recorded consent, limited to what he chose and withdrawn whenever he wants, never because a relative asks or pays. | FHIR Consent; Law: data protection |
| Results in the portal | Release results to the portal by the hospital's rules, for example after the clinician has seen them. | FHIR DiagnosticReport |

#### PC-ENG-02 Telemedicine

*Teleconsultations, specialist referral, store-and-forward images. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Teleconsultation | Record a video consultation with an outside specialist. | FHIR Encounter |

#### PC-ENG-03 Asynchronous specialist consultation

*Send a case with photos and results to a specialist elsewhere; the answer arrives later. Works on low bandwidth. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Ask a specialist | Send a question with a clinician-chosen summary, photographs, images or an ECG to a specialist at another hospital, with the patient's consent where he can give it, and record the answer. | FHIR Consent |

#### PC-ENG-04 Remote patient monitoring

*Readings from home devices or community workers reviewed by the care team. Defaults: A — · B ○ · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Home readings | Record blood pressure and other readings taken at home, visible to the clinic with the time and who took them. | FHIR Observation |
|  | Flag a reading above the program's limit to the clinician, without the community worker changing any treatment. | Elevate exploratory work |

#### PC-ENG-05 Patient messages and reminders

*Appointment, medication and follow-up messages by SMS or app, in the patient's language. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Appointment reminders | Send reminders for follow-up checks, next due dates, group sessions and program sessions when the patient agreed to them, and record that each was sent. | FHIR Communication |
| Consent and language | Record consent for SMS reminders and the language for them, and send reminders only to patients who agreed, in the language they chose at registration. | FHIR Communication; FHIR Consent |
| Medicine reminders | Offer medicine reminders by SMS, including a reminder before long-term medicines run out. | FHIR Communication |
|  | Tell the patient by SMS when medicines are ready to collect, without naming them. | FHIR Communication |
| Message content | Keep diagnosis, treatment, medicine names and the service out of reminder wording. | Law: data protection |
|  | Let the hospital decide which messages it sends, and test their wording with patients. | Elevate exploratory work |
|  | Name the right place in each reminder, such as refills at the dispensary and review at the hospital. | Elevate exploratory work |
| Other messages | Remind the patient when a loaned item is due back. | FHIR Communication |
|  | Let patients without smartphones receive a short result message by SMS, if the hospital allows it and the patient agreed. | FHIR Communication |
|  | Tell a patient when his insurance cover ends, if the insurer or employer tells the hospital. | FHIR Communication |
| Respect message consent | Record each patient's agreement to messages, by clinic, and stop queued messages at once when they withdraw it. | FHIR Consent |
| Stop reminders | Stop reminders when a plan changes. | Elevate exploratory work |
|  | Cancel future appointments and stop all reminders when a patient dies, so the family is not sent messages. | Elevate exploratory work |

### 3. Community and population health


#### PC-COM-01 Community outreach and mobile clinics

*Camps, offline screening on tablets, referrals. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Report on outreach | Count outreach screenings for the government report. | Elevate exploratory work |
| Screening camps | Run a screening day or school screening offline on a tablet: register, measure (for example vision), record findings, refer, and add people to a waiting list. | Elevate exploratory work |
|  | Keep the consent given through a school for school screening. | FHIR Consent |
|  | Put children referred from screening on the clinic's list of expected patients. | Elevate exploratory work |

#### PC-COM-02 Community health workers

*Household visits, follow-up lists, simple mobile forms. Defaults: A ● · B ● · C ○ · D ○ · E ○.*

| Capability | Feature | Sources |
|---|---|---|
| Follow-up lists | Send follow-up requests from the hospital clinic and the dispensary to the community health worker for the patient's area, with the patient's agreement and only the information needed. | FHIR Task |
|  | Show the worker why each person is on her list in plain words, with the patient's current phone number, and without the diagnosis. | Elevate exploratory work |
|  | Build the day's follow-up list on the phone from what it holds, ordered by urgency. | Elevate exploratory work |
|  | Add a pregnant woman to the follow-up list for antenatal visits, with the next date. | Elevate exploratory work |
| Refer from the community | Take community health workers' referrals into the dispensary's list for the day they are due. | Elevate exploratory work |
|  | Refer to help outside the hospital from a directory of community resources by need and area, showing when each entry was last checked. | FHIR HealthcareService |
|  | Record whether each referral to outside help worked, and keep the need open until it is met. | Elevate exploratory work |
| Supervise and report | Show the worker her own daily summary, so she no longer needs a notebook. | Elevate exploratory work |
|  | Show a supervisor each worker's activity, follow-ups done and missed, referral times, and numbers next to the dispensary's, pointing out missing data without making the worker feel watched. | Elevate exploratory work |
|  | Produce the Ministry's community health report from the visits recorded, in the country pack's format. | FHIR MeasureReport |
| Visit and assess | Guide the danger-sign check step by step, with a breathing timer, and give one clear answer. | Elevate exploratory work |
|  | Offer the same short screening questions as the hospital, so the answers can be compared. | FHIR QuestionnaireResponse |
|  | Let the worker see what the patient was prescribed and record what he really has at home. | FHIR MedicationStatement |
|  | Show the worker's kit stock, counted down as she gives things out. | Elevate exploratory work |
| Visit and follow up | Send a community health worker's reading and visit to the clinic, with any medicine problem flagged for the clinician. | FHIR Observation |

#### PC-COM-03 Home-based care

*Home visits and follow-up after discharge. Defaults: A ○ · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Refer to home-based care | Refer a patient to home-based care with the care plan, the equipment and what the family has been taught. | FHIR CarePlan |
| Support home care | Record who in the community is helping, with the patient's agreement. | FHIR Consent |

#### PC-COM-04 Health education and wellness

*Classes, cooking schools, stop-smoking programs, health expos. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Invite participants | Let the worker invite people from her lists without printing a list of their conditions. | Elevate exploratory work |
| Record health education | Record a health talk or education session: topic, language, place, date, who gave it and how many attended, naming attendees only if they agree. | Elevate exploratory work |
| Teach health | Offer a library of approved health talks in local languages. | Elevate exploratory work |

#### PC-COM-05 Chronic disease programs

*HIV treatment, TB treatment, hypertension and diabetes follow-up. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Enroll and follow up | Enroll a patient in a chronic disease program and register, book the follow-up, and send a home-visit request to the community health worker. | FHIR EpisodeOfCare |
|  | Refer a patient to an outpatient program with the reason, and show the referral to the clinic. | FHIR ServiceRequest |
|  | Show the chronic disease history: readings such as blood pressure and blood sugar over time, medicines, and overdue tests. | FHIR Observation |
|  | Record that a long-term medicine was not taken, and why, for the clinic's follow-up. | FHIR MedicationStatement |
| Report on programs | Count program activity, such as diabetic eye screening, for the chronic disease program. | Elevate exploratory work |

#### PC-COM-06 Household registry

*Households and family members in the catchment area, for outreach and home visits. Defaults: A ● · B ● · C ○ · D ○ · E ○.*

| Capability | Feature | Sources |
|---|---|---|
| Protect household data | Let the county team and the worker see the same lists without sharing patient names. | Elevate exploratory work |
|  | Keep a person's religion, if given, out of community worker lists, and hold no religious participation on household records. | Law: data protection |
|  | Show the worker training material in the app on what she may and may not share. | Elevate exploratory work |
| Register households | Register a household with its members, a location from the phone or a landmark, and who answers for the household. | FHIR Group |
|  | Record household facts such as the water source once, for every member. | Elevate exploratory work |
| Visit households | Give the worker a list of the village's households for door-to-door visits, and record each one: visited, anyone sick, chlorine given. | FHIR Encounter |

#### PC-COM-07 Disease registries

*Patients with a condition (diabetes, HIV, TB, hypertension) followed over time. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Keep registries | Register a patient in a national program's register in the format the country pack requires. | Elevate exploratory work |
|  | Add each reading, such as blood pressure, to the patient's record and to the program's registry. | FHIR Observation |

#### PC-COM-08 Care gaps and recall

*Who is overdue for screening, immunization or follow-up, and calling them back. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Call back | Record each call or attempt to reach the patient and its outcome, and book the visit from the same screen. | FHIR Communication |
|  | Record the outcome of each tracing (will come, moved, refused, vaccinated elsewhere) and the reason someone stopped, from a short list or in words. | Elevate exploratory work |
|  | Track each call-back until the patient is seen, tell the dispensary when the person comes back, and remove them from the list. | Elevate exploratory work |
|  | Show a follow-up with the hospital's reason in plain words, without the diagnosis. | Elevate exploratory work |
|  | Remove children who moved away from the clinic's list, so coverage figures are fair. | Elevate exploratory work |
|  | Put patients on a call-back list by the hospital's rule, and count them for the monthly report. | Elevate exploratory work |
| Call patients back | Give the nurse a call list of patients overdue for follow-up, with their phone numbers and the person they allow to be told, and record each call made from the record. | FHIR Task |
| Find who is overdue | List people overdue for refills, visits or follow-up, from the dispensary's and the hospital's records, with the date due and their last readings. | FHIR Task |
|  | List children and pregnant women overdue for a visit, by village, with what is missing. | FHIR Task |
|  | List household contacts to screen, and track whether they come. | Elevate exploratory work |
|  | Show missed appointments with the client's last risk level, and put a client at risk who misses one on the recall list at once. | Elevate exploratory work |
| Trace defaulters | Remove a woman from the antenatal clinic's due list when she is admitted in labor, so she is not traced as a defaulter. | Elevate exploratory work |

#### PC-COM-09 Risk stratification

*Finding the patients most likely to need help soon. Defaults: A — · B ○ · C ○ · D ● · E ●.*

No features drafted yet.


## Domain 2: Clinical Care


### 4. Clinical record


#### CC-REC-01 Clinical documentation

*Notes, templates, structured forms per specialty. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Correct a note | Send a request to correct a note to the clinician who wrote it, and attach the patient's statement of disagreement wherever the note is shown or copied when the clinician does not agree. | Law: data protection |  |
| Drafted from the record | Draft the discharge summary, referral letter and handover from the record (diagnosis, results, procedures, medicines) for the doctor to edit. | AHI 5.7.2; FHIR Composition | ● ● ● ● ● |
| Handover | Build the handover between doctors from their patients, results still pending and today's plans, with what to watch and when to call the senior. | Elevate exploratory work | ○ ● ● ● ● |
|  | Let the doctor on call write a short handover for each patient that needs it, which the day team sees on their lists. | Elevate exploratory work |  |
|  | Produce a morning meeting summary of the night's admissions, transfers and deaths. | Elevate exploratory work | ○ ○ ● ● ● |
| Late entries | Let a paper note written during an outage be entered later as a late entry, linked to the right patient. | Elevate exploratory work |  |
| Notes | Record the ward round note for each patient: symptoms, laboratory and imaging results, examination, the nurses' advice, assessment, plan, and fluid intake and output. | AHI 5.5.3; FHIR Composition |  |
|  | Record that the family was told, by whom, when, and what was said. | Elevate exploratory work |  |
| Operation note | Fill the operation record from what theater already holds (times, room and table, surgeon, anesthetist, technique, nurses, implants and batch numbers), leaving the surgeon to add the diagnosis, findings, risk factors and operation done. | AHI 7.10.1; FHIR Procedure |  |
|  | Offer operation note templates by procedure, which the surgeon can change for each patient. | Elevate exploratory work |  |
| Record decisions | Record a decision not to refer, with the reasons, so it can be reviewed if the patient gets worse. | Elevate exploratory work |  |
|  | Record advice given by phone, with who gave it and who wrote it down, by the clinician who received it, for the advising clinician to confirm later. | Elevate exploratory work |  |
| Record diagnoses | Record a preliminary and a final diagnosis, each as text and with a code picked from a list, for each eye where relevant, marked preliminary until confirmed. | AHI 4.5.10; AHI 4.5.9; AHI 5.5.4; AHI 5.5.5; FHIR Condition; Clinical standard: ICD-10/ICD-11 |  |
| Record procedures | Record a procedure done on the ward or in the clinic with its name and code, the order it came from, when it was done, who did it and remarks, with a short structured note where useful (wound, length, repair, materials used). | AHI 4.5.11; AHI 4.9.1; AHI 5.4.3; FHIR Procedure |  |
|  | Record a procedure's name and code, the order it came from if any, and when it was done, with the time and person stamped by the system. | AHI 4.5.11; FHIR Procedure |  |
| See the patient | Show each patient's summary on one screen: problems, observations and early warning score, medicines, results and the nurses' notes. | Elevate exploratory work | ● ● ● ● ● |
|  | Show each doctor "my patients" across wards, the emergency department and the clinic, with overnight events, new and pending results, nurses' notes and calls waiting. | Elevate exploratory work | ○ ● ● ● ● |
| Sign | Keep addenda and "entered in error" entries with the original note. | Elevate exploratory work | ● ● ● ● ● |
|  | Let interns and students write notes and orders for their supervisor to review and sign. | AHI 5.5.1; AHI 5.5.2; FHIR Provenance | — ○ ● ● ● |
|  | Show each clinician their unsigned notes, orders and verbal advice to confirm, and unseen results at the end of a session, and let them sign several at once after reading them. | Elevate exploratory work |  |
| Sign entries | Show each doctor their unsigned entries and advice to confirm. | Elevate exploratory work |  |
| Write | Offer note templates by specialty. | Elevate exploratory work | ○ ○ ● ● ● |
|  | Record an admission history and examination. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Record a clinic visit note with coded diagnoses. | AHI 4.5.8; FHIR Composition | ● ● ● ● ● |
|  | Record a short ward round note for each patient, by problem. | Elevate exploratory work | ○ ● ● ● ● |
|  | Let clinicians write on a phone or tablet at the bedside, with the same safety checks as on a computer. | Elevate exploratory work | ○ ● ● ● ● |
|  | Record each test or assessment with its result, who did it and the conclusion. | Elevate exploratory work |  |
| Write certificates | Write a medical certificate from the visit, dated by the system, with the clinician's name and license number, never starting before the patient was seen unless the clinician records a reason that is audited. | Elevate exploratory work |  |
| Write notes | Let the surgeon write and sign an operation note offline, and sync it later with its true time. | Elevate exploratory work |  |

#### CC-REC-02 Orders

*Lab, imaging, medicine, diet and nursing orders, order sets. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Change | Cancel, change or correct an order with a reason, keeping the original, the query, the correction and who did each; corrections never delete, and this is locked in the core. | Elevate exploratory work | ● ● ● ● ● |
|  | Change a medication schedule by keeping the old order on record and stopping its future doses. | FHIR MedicationRequest |  |
|  | Record the decision to stop or continue an order, with the reason. | Elevate exploratory work |  |
|  | Record an item the patient declines for cost as declined, not cancelled, and tell the prescriber. | AHI 4.6.2 |  |
| Charge | Create the charge for each ordered item automatically. | FHIR ChargeItem | ● ● ● ● ● |
|  | Flag items the hospital requires to be paid before the service. | Elevate exploratory work | ● ● ● ● ● |
| Check privileges | Let an order outside a clinician's privileges go ahead only with a recorded approval from someone who holds them. | Elevate exploratory work |  |
|  | Show an intern's orders as waiting for a senior's agreement where the hospital requires it, and record a phone agreement with who gave it. | Elevate exploratory work |  |
| Enter orders anywhere | Let the doctor see the patient's summary and write orders at the bedside or on a phone, so a telephone order becomes a written one at once. | Elevate exploratory work |  |
|  | Turn the instructions in a note and the round's decisions (orders, referrals, expected discharges with dates) into orders and tasks the ward can see, which the senior confirms. | AHI 5.4.2 |  |
|  | Put each new order on the nurse's task list at once with the patient's allergies, and turn nursing orders (daily weight, fluid balance, nothing by mouth) into tasks at the right frequency. | FHIR Task |  |
| Order from notes | Turn instructions written in a note into draft orders and referrals, such as physiotherapy, for the surgeon to confirm. | FHIR ServiceRequest |  |
| Order imaging | Let the clinician pick imaging studies from the list the hospital offers, with the cost of each. | AHI 4.5.6; FHIR ServiceRequest |  |
| Order medicines | Record each prescription with its strength, dose, units, route, frequency and start time. | AHI 4.5.4.2; FHIR MedicationRequest |  |
| Order sets | Offer groups of tests and medicines for common conditions, and treatment regimens (malaria, pneumonia, HIV, TB) where one choice fills every dose. | Elevate exploratory work | ○ ● ● ● ● |
| Order tests | Pick lab tests from the list the hospital offers, with the cost of each. | AHI 4.5.5; AHI 4.5.6; FHIR ServiceRequest | ● ● ● ● ● |
|  | Record the urgency (routine or urgent) and the reason for each order. | FHIR ServiceRequest | ● ● ● ● ● |
|  | Print specimen labels with patient identifiers and a barcode when a lab order is sent. | FHIR Specimen | ○ ● ● ● ● |
| Other orders | Order imaging, diet, nursing and procedures. | FHIR ServiceRequest | — ○ ● ● ● |
|  | Order medicines, tests, imaging and procedures from the hospital's lists, showing stock and cost (always for cash patients), with a procedure written in free text when it is not listed. | AHI 4.5.4.1; AHI 4.5.5.2; AHI 4.5.7; AHI 5.5.1; FHIR ServiceRequest |  |
| Place orders | Accept paper requests and enter them as orders, joined to the electronic order if one arrives later. | FHIR ServiceRequest |  |
|  | Let a nurse add a test the clinician is likely to need, marked as done on standing instructions, where the hospital allows it. | FHIR ServiceRequest |  |
| Post-operative orders | Let the surgeon order a check X-ray after the operation, for the next morning. | FHIR ServiceRequest |  |
| Prescribe medicines | Record each medicine as a structured order: medicine and strength from the formulary, dose amount with its unit, form, route, frequency as a code, duration and start date and time. | AHI 4.5.4.2; FHIR MedicationRequest | ● ● ● ● ● |
|  | Offer order sentences, ready-made complete orders for each medicine picked in one tap and edited if needed. | FHIR MedicationRequest | ● ● ● ● ● |
|  | Allow a free-text dose only as an exception: it needs a reason, is shown as unchecked, and must be converted to a structured order by a pharmacist before it is dispensed or given. | Elevate exploratory work | — ○ ○ ○ ○ |
|  | Offer the prescriber's recent and favorite orders, with common prescriptions as one-click favorites. | Elevate exploratory work | ● ● ● ● ● |
|  | Calculate the quantity to dispense from dose, frequency and duration, never typed. | Elevate exploratory work | ● ● ● ● ● |
|  | Record as-needed (PRN) orders with the reason, minimum interval and maximum per 24 hours. | FHIR MedicationRequest | ● ● ● ● ● |
|  | Repeat the last prescription for a patient on long-term treatment, reviewed before signing. | Elevate exploratory work | ● ● ● ● ● |
|  | Always allow free-text instructions for the patient ("take with food") beside the structured dose. | Elevate exploratory work | ● ● ● ● ● |
|  | Calculate weight-based doses in mg per kg from a recent weight, show the dose in mg and in mL for the strength on the ward with the weight used and its date, and round to an amount that can be given (half tablet, 2.5 mL). | FHIR MedicationRequest | ● ● ● ● ● |
|  | Print a prescription, with generic name, strength and dose, for a pharmacy outside the hospital when the medicine is out of stock. | Elevate exploratory work | ● ● ● ● ● |
| Request a review | Let a clinician request a review by another clinician in the record, with the reason and urgency, and see when it is acted on, so the request is not lost in a phone call. | FHIR ServiceRequest |  |
|  | Let a doctor or nurse refer a patient to the dietitian as an order, with the question they want answered. | FHIR ServiceRequest |  |
| Track | Show the clinician each order's status: ordered, in progress, done. | Elevate exploratory work | ● ● ● ● ● |
|  | Send each order to the department that does it and build its worklist (laboratory, imaging, pharmacy). | FHIR ServiceRequest | ● ● ● ● ● |
|  | Show which orders changed today and why. | Elevate exploratory work |  |
|  | Show the clinician that an order is held, and by whom. | Elevate exploratory work |  |
|  | Let the nurse review all current orders for each patient in one place: medicines, tests, procedures and nursing orders. | AHI 5.4.2 |  |
| Use order sets | Let an order set be built quickly from the country pack's treatment guidelines, within formulary limits. | Elevate exploratory work |  |
| Work through downtime | Show which orders have not reached the laboratory or pharmacy, print them as paper slips while they cannot be received, and stop the same order being sent twice when the network returns. | Elevate exploratory work |  |

#### CC-REC-03 Results review

*Acknowledging results, abnormal and critical values. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Act | Link a result to the action taken. | Elevate exploratory work | ○ ● ● ● ● |
| After discharge | Send results that arrive after discharge to a named clinician, and tell the patient when needed. | Elevate exploratory work | ○ ● ● ● ● |
| Audit | Report results never acknowledged, by ward and doctor. | Elevate exploratory work | — ○ ● ● ● |
| Critical results | Alert the clinician responsible, the ordering clinician and the nurse in charge at once to a result outside safe limits, repeating until someone acts, and leave other results for the next visit. | Elevate exploratory work | ● ● ● ● ● |
|  | Pass the alert to the doctor on call when the responsible doctor is off duty. | Elevate exploratory work | ○ ● ● ● ● |
|  | Record a result given by phone, with who phoned, who received it and the read-back, and match it to the laboratory's own result when it arrives. | Elevate exploratory work | ● ● ● ● ● |
|  | Tell the clinician about a dangerous result at once, and the patient by phone if action is needed. | FHIR Communication |  |
| Imaging | Show imaging reports, with images where the hospital keeps them. | FHIR DiagnosticReport | — ○ ● ● ● |
| Notify results | Notify the clinician who was waiting for a result when it is released. | Elevate exploratory work |  |
| Pending | Show results still pending at handover and at discharge. | Elevate exploratory work | ● ● ● ● ● |
| Review | Return results to the clinician who ordered them, with abnormal values highlighted, and let them mark each as seen, recording who and when. | FHIR DiagnosticReport | ● ● ● ● ● |
|  | Show each clinician the new results for their patients since they last looked, abnormal first, including patients who have left. | Elevate exploratory work | ○ ● ● ● ● |
|  | Show results with the reason for the test and the trend. | Elevate exploratory work | ● ● ● ● ● |
|  | Show overnight changes in each patient's observations and oxygen beside the results. | Elevate exploratory work |  |
|  | Let a clinician follow the patients they recently saw, for learning. | Elevate exploratory work |  |

#### CC-REC-04 Clinical decision support

*Allergy, interaction and dose-range checks, reminders, alerts. Defaults: A ◐ · B ◐ · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change | A to E |
|---|---|---|---|---|
| Audit checks | Show what a safety check did at the moment of the order: whether it ran, and what the prescriber saw. | Elevate exploratory work |  |  |
| Check allergies | Stop an order for a medicine the patient is allergic to, or for another medicine in the same group, and ask for the allergy status first if it is not yet known; the stop is locked in the core and cannot be turned off for a site or for a nurse working alone. | AHI 4.5.3.4; FHIR AllergyIntolerance | The allergy check is a hard stop, locked in the core. | ● ● ● ● ● |
|  | Re-check every active and pending order against the allergies and medicines of a joined record, and stop any that now conflict; this check is locked in the core. | FHIR AllergyIntolerance |  |  |
| Check doses | Warn of doses outside the usual range and of duplicate therapy. | Elevate exploratory work |  | ◐ ● ● ● ● |
|  | Show the child's weight and age on the prescription, calculate the dose per kg as the clinician types, warn when it is far outside the range for the weight and stop doses far beyond it, recording any override with a reason. | Elevate exploratory work |  |  |
|  | When a measured weight replaces an old weight or an estimate, list every active order written on it, show doses already given against the true weight, and ask the prescriber to review and record a judgment; never change a dose automatically. | Elevate exploratory work |  |  |
|  | Calculate magnesium doses from the hospital's protocol, require a second check, and schedule each dose with its safety checks. | Elevate exploratory work |  |  |
|  | Show the last breathing rate, reflexes and urine output before each magnesium dose, warn when they are outside the safe range, and block the next dose until a doctor reviews it. | Elevate exploratory work |  |  |
| Check pregnancy | Prompt for a pregnancy check before medicines that are unsafe in pregnancy. | Elevate exploratory work |  |  |
|  | Require the clinician's recorded confirmation before X-raying a woman who may be pregnant. | Law: radiation safety |  |  |
| Configure rules | Let the hospital add a rule, such as weighing before the second dose, as a reminder without code changes, while the blocks themselves stay locked in the core. | Elevate exploratory work |  |  |
| Dose by weight | Calculate children's doses from a weight recorded on the day, entered once and shown with its date on the prescribing screen, so the clinician never has to ask again. | FHIR Observation |  |  |
| Dose calculations | Calculate the volume of glucose to give from the patient's measured weight. | Elevate exploratory work |  |  |
| Respond to alerts | Let the clinician change the medicine in one step from an alert, or override it with a reason that is recorded and reviewed. | Elevate exploratory work |  |  |
| Suggest care | Suggest the national treatment and a dose by weight, and check it. | Elevate exploratory work |  |  |
|  | Suggest a tuberculosis screen when a cough has lasted two weeks or more, as the country's guideline says. | Elevate exploratory work |  |  |
|  | Suggest the checks the hospital's guideline requires for a patient on a blood thinner, and record the result. | Elevate exploratory work |  |  |
|  | Flag a low glucose at once, by the child's age, and show the hospital's treatment for it. | Elevate exploratory work |  |  |
|  | Look up a medicine taken in overdose and show what to watch for and for how long. | Elevate exploratory work |  |  |
| Work offline | Keep the clinician's patients, notes, orders and safety checks (allergies, dose ranges) working on the device with no network. | Elevate exploratory work |  |  |

#### CC-REC-05 Problems, allergies and medicines list

*The patient's lasting clinical summary. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Alerts | Record a lasting clinical alert such as a difficult airway, shown on every screen and every future admission like an allergy. | FHIR Flag |  |
| Allergies | Show an allergy banner, including allergies to medicines, on every patient screen. | AHI 4.4.2.2; FHIR AllergyIntolerance | ● ● ● ● ● |
|  | Record an allergy with substance (from a list or free text), reaction and severity, including one confirmed by the patient to the nurse. | FHIR AllergyIntolerance | ● ● ● ● ● |
|  | Record an allergy to a medicine class, such as all penicillins. | FHIR AllergyIntolerance | ○ ● ● ● ● |
|  | Keep "no known allergies" and "not yet asked" as explicit statuses shown as clearly as a known allergy, never blank, and keep the earlier status in the history when an allergy replaces it. | FHIR AllergyIntolerance | ● ● ● ● ● |
|  | Mark an allergy "entered in error" with a reason, never deleting it. | FHIR AllergyIntolerance | ● ● ● ● ● |
| Join records | After records are joined, show what the old record adds (allergies, medicines, problems, earlier anesthetics, past results), with allergies from it as clear as any other. | AHI 4.5.3 |  |
|  | Keep everything from both joined records, never dropping an allergy, and ask the clinical team to confirm an allergy list that is old or comes from a join. | FHIR AllergyIntolerance |  |
| Keep allergies at hand | Hold allergies recorded anywhere in the hospital's record on a satellite dispensary's laptop, offline. | FHIR AllergyIntolerance |  |
| Medicines | Keep the current medicines list up to date from prescriptions and dispensing. | FHIR MedicationRequest | ● ● ● ● ● |
|  | Show the patient's long-term medicines and when a clinician last reviewed them. | Elevate exploratory work |  |
|  | Record medicines the patient takes from outside the hospital, reported by the patient, a clinician, a pharmacist or a community health worker. | FHIR MedicationStatement | ● ● ● ● ● |
|  | Let the nurse update the medicines the patient takes and the allergies, and add details of the reason for the visit. | AHI 4.4.4.1; AHI 4.4.4.2; AHI 4.4.4.3; FHIR AllergyIntolerance; FHIR MedicationStatement |  |
|  | Reconcile medicines at admission and discharge. | FHIR MedicationStatement | — ○ ● ● ● |
|  | Record a medicine prescribed but not supplied, show what was prescribed, supplied and still owed on the medicines list, and tell the prescriber, so the next clinician knows the patient may not have it. | Elevate exploratory work |  |
|  | Let the patient or a community health worker record later that the medicine was obtained elsewhere. | Elevate exploratory work |  |
| Patient history | Show the patient's history from earlier visits: active and past problems, medicines, allergies, immunizations, family and social history, and past visits and admissions with their diagnoses, readings, medicines, procedures, tests and images. | AHI 4.5.3; FHIR AllergyIntolerance; FHIR Condition |  |
| Problems | Keep an active problems list from diagnoses, with onset and status, kept up to date from the ward round. | FHIR Condition | ● ● ● ● ● |
|  | Resolve a problem, keeping its history. | FHIR Condition | ● ● ● ● ● |
|  | Flag long-term conditions for chronic disease programs. | FHIR Condition | ○ ● ● ● ● |
| See the history | Show the patient's history on request: active and past problems, current medicines with dose, route and quantity, allergies, immunizations, family and social history, and each past visit or admission with its diagnoses, readings, medicines, procedures, tests and images. | AHI 4.4.2; AHI 4.5.3 |  |
| Share | Print a patient summary or send it with a referral to another hospital. | Elevate exploratory work | ● ● ● ● ● |
|  | Give the patient a printed list of current medicines, and of medicines to stop, after each visit. | Elevate exploratory work |  |

#### CC-REC-06 Care plans and clinical pathways

*Standard pathways, e.g. pneumonia or stroke. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Care plans | Keep one care plan, with goals, that the whole team sees, such as neurological observations every 30 minutes and surgery deferred. | FHIR CarePlan | — — ○ ● ● |
|  | Record a care plan shared with another facility, such as the referring dispensary: who reviews, who supplies and when, sent with the counter-referral. | FHIR CarePlan |  |
| Escalation and resuscitation | Record the treatment escalation plan and the resuscitation decision. | Elevate exploratory work | ○ ● ● ● ● |
|  | Record the patient's wishes, who took part in the decision and a review date. | Elevate exploratory work | ● ● ● ● ● |
|  | Show the escalation plan and resuscitation decision on the ward board, the bedside screen, handover and every screen for the patient, to every nurse and doctor including the night team. | Elevate exploratory work | ● ● ● ● ● |
| Governance | Approve, version and review order sets and pathways through a committee. | Elevate exploratory work | — ○ ● ● ● |
|  | Let the committee chair approve an urgent order set alone, with the full committee reviewing it later. | Elevate exploratory work |  |
| Order sets | Offer hospital order sets for common admissions (severe anemia, pneumonia, severe malaria, pre-eclampsia), which the doctor changes before signing. | Elevate exploratory work | — ○ ● ● ● |
|  | Run allergy and dose checks on every order set item; this is locked. | Elevate exploratory work | ● ● ● ● ● |
| Pathways | Offer pathways with stages and targets, such as stroke or sepsis in the first hour. | Elevate exploratory work | — ○ ○ ● ● |
|  | Record steps not followed, with the reason. | Elevate exploratory work | — — ○ ● ● |
|  | Offer the fluid plan for severe dehydration, calculated on the patient's weight, with times for review. | Elevate exploratory work |  |
|  | Let the nurse give an emergency treatment from a standing order, recorded and sent to the doctor to sign. | Elevate exploratory work |  |

#### CC-REC-07 Restricted records

*Extra protection for staff-as-patients and sensitive records; reason required, every view audited. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Break the glass | Let someone outside the care team open a restricted record in an emergency only with a recorded reason. | FHIR AuditEvent |  |
|  | Alert the privacy officer and the person's supervisor at once when someone outside the care team or assignment opens a restricted record, with who, when and what they saw, without showing the content. | FHIR AuditEvent |  |
|  | Show where staff break the glass to do their ordinary work, so the care team rules can be fixed. | Elevate exploratory work |  |
| Care team | Make the care team for a restricted record follow the patient's ward, so staff now caring for the patient need not break the glass, and limit former carers to a summary except to finish their own notes. | Elevate exploratory work |  |
|  | Let the nurse in charge decide whether a student on the ward is part of the care team for a restricted record. | Elevate exploratory work |  |
| Hide on lists | Never show a diagnosis or reason for admission on lists, boards, wristbands, tray tickets or the kitchen's list, and never on a lock screen or notification. | Elevate exploratory work |  |
| Protect copies | Keep restricted notes encrypted on phones and laptops, so no other user of the device can open them, online or offline. | Law: data protection |  |
|  | Keep restricted parts of a record, such as counseling notes, out of any copy unless the patient agreed to them separately. | Law: data protection |  |
|  | Never send restricted records to an AI tool. | Elevate exploratory work |  |
| Protect staff health | Leave staff health information out of summaries unless the reader is allowed to see it. | Elevate exploratory work |  |
| Report without exposing | Show administrators counts and serious events, including staff support sessions, without names or opening restricted records. | Elevate exploratory work |  |
| Restrict access | Show a restricted record, such as the reason for a sensitive visit and its notes, only to the staff caring for the patient, and audit every view. | Elevate exploratory work |  |
|  | Restrict notes that only some staff may read, such as mental health and chaplaincy notes, and never show mental health information on the chaplain's list. | Elevate exploratory work | ○ ● ● ● ● |
|  | Keep HIV counseling, consent and result in a restricted part of the record from the moment they are entered, in the lab as on the ward; general summaries show that the test was done, not the result, unless the viewer needs it. | Elevate exploratory work |  |
|  | Keep a staff member's own care (counseling, staff health tests and treatment) in a restricted record seen only by the counselor or staff health team, hidden from colleagues' searches and out of staff records, managers and human resources. | Elevate exploratory work |  |
|  | Keep counseling and social work notes, including a minor's assessment, separately restricted, with a joint plan recording each person's part. | Elevate exploratory work |  |
|  | Show the counselor the client's medicines, allergies and problems without the rest of the medical record unless needed. | Elevate exploratory work |  |
|  | Record the reason for missed care without exposing the diagnosis. | Elevate exploratory work |  |
| Tell the patient | Let the patient, or their guardian, be told who looked at their record, as the country's law requires. | Law: data protection |  |

### 5. Ambulatory care


#### CC-AMB-01 Outpatient clinics

*Queues, consultations, order sets, prescriptions, charges. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change | A to E |
|---|---|---|---|---|
| Consult | Record the reason for the visit, the history and the examination, in free text or with templates. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Offer note templates for each clinic, such as general, antenatal and chronic disease. | Elevate exploratory work |  | ◐ ● ● ● ● |
|  | Search the full diagnosis code list. | FHIR Condition; Clinical standard: ICD-10/ICD-11 |  | ○ ● ● ● ● |
|  | Let the clinician pick diagnoses from a short local list that is coded behind the scenes to the country's code system, so reports need little work. | AHI 4.5.10; FHIR Condition | Diagnoses come from a short local list mapped to the country's codes. | ● ● ● ● ● |
| Consultation | Show the patient's last readings and medicines next to today's. | AHI 4.4.2.1; AHI 4.4.2.3; FHIR Observation |  |  |
|  | Show the outpatient clinic when results are delayed, so patients can be told. | Elevate exploratory work |  |  |
| Finish the visit | Create the consultation charge automatically. | FHIR ChargeItem |  | ● ● ● ● ● |
|  | Record the visit outcome (home, follow-up date and booked next visit, admitted, referred). | AHI 4.5.1; FHIR Encounter |  | ● ● ● ● ● |
|  | Print or send the patient a short summary in their language: the diagnosis, what was found, what to take and when to come back. | Elevate exploratory work |  | ◐ ● ● ● ● |
|  | Show the clinician their visits with vague or missing diagnoses. | Elevate exploratory work |  |  |
| Manage the waiting list | For each waiting patient, show the name, hospital number, age, sex, arrival time, status, reason for the visit and urgency, and let the clinician sort the list by any of them. | AHI 4.5.1 |  |  |
|  | Let the hospital choose which departments have a waiting list. | AHI 4.5.2 |  |  |
| Order | Order lab tests and medicines from within the consultation. | FHIR MedicationRequest; FHIR ServiceRequest |  | ● ● ● ● ● |
|  | Offer order sets for common outpatient conditions, such as malaria or a diabetes and hypertension review, which the clinician can change. | Elevate exploratory work |  | ○ ● ● ● ● |
| Prepare | Record vital signs taken by a nurse before the consultation. | FHIR Observation |  | ● ● ● ● ● |
|  | Open the consultation on a patient summary: problems, allergies, current medicines and the last visits. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Show the patient's last readings and medicines next to today's, with the trend of weight and blood pressure across recent visits. | AHI 4.4.2.1; AHI 4.4.2.3; AHI 4.5.3.8; FHIR Observation |  |  |
|  | Show any check the clinic's doctor asked the nurse to do before the visit, such as a glucose for every patient with diabetes, with a place to record it. | AHI 4.4.4.4; FHIR Observation |  |  |
|  | Flag abnormal readings for the clinician without changing the triage category automatically. | Elevate exploratory work |  |  |
| Report | Report waiting times and workload for each clinic. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Count visits and diagnoses for government reports. | Elevate exploratory work |  | ● ● ● ● ● |
| Returning patients | Show a clinic's list of medicines and procedures due for patients coming back, by day. | Elevate exploratory work |  |  |
| Review | Return the results of the visit's tests to the clinician who ordered them. | Elevate exploratory work |  | ● ● ● ● ● |
| See who is waiting | Show the clinic queue in arrival or triage order, as the hospital chooses, with each patient's triage category, vital signs and waiting time. | AHI 4.5.1 |  | ● ● ● ● ● |
|  | Call the next patient on a screen or by SMS. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Let the nurse move a patient up the queue, with a recorded reason, and tell the clinician. | Elevate exploratory work |  |  |
|  | Show each clinic's doctors, whether they are available and how many patients wait for each, so the nurse can send a patient to the doctor who can see them soonest. | AHI 4.4.5 |  |  |
|  | Show the clinic when its doctor has been called away. | Elevate exploratory work |  |  |
|  | Show the clinic tomorrow's booked returns and the samples still expected from patients, such as a sputum sample due the next day. | Elevate exploratory work |  |  |
| Small-site workflow | Combine registration, a short triage and the consultation on one screen for one person doing all three. | Elevate exploratory work |  |  |
| Work offline | Keep the whole consultation working offline, including notes, diagnoses, orders and prescriptions. | Elevate exploratory work |  |  |
|  | Keep the clinic's procedure list, nursing records and medicines given working with no network. | Elevate exploratory work |  |  |

#### CC-AMB-02 Day procedures

*Minor procedures and day cases without admission. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Record a day procedure | Record a procedure as a day procedure, with the warning signs given to the patient in writing in their language. | FHIR Procedure |

### 6. Emergency care


#### CC-EMR-01 Triage

*Triage scale, target times, re-triage. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Assign a triage category | Use the adult triage scale set by the country pack, such as SATS, Manchester or ESI. | Elevate exploratory work | ● ● ● ● ● |
|  | Use the child triage scale set by the country pack, such as WHO ETAT or SATS junior. | Clinical standard: WHO ETAT | ● ● ● ● ● |
|  | Choose the adult or child scale automatically from the patient's age, at the country pack's cut-off, and show the child scale's emergency and priority signs as a checklist; the nurse may override with a reason when the age is unknown. | Clinical standard: WHO ETAT | ● ● ● ● ● |
|  | Suggest a category from the scale's warning signs and the vital signs, for the nurse to confirm or change. | FHIR Observation | ◐ ● ● ● ● |
|  | Triage a patient who is too ill to wait before registration, with no delay even when unidentified. | Elevate exploratory work | ● ● ● ● ● |
|  | Let the nurse record a triage category during the visit without a separate step. | Elevate exploratory work |  |
|  | Triage without any sign of whether the patient can pay. | Elevate exploratory work |  |
|  | Record a triage done after treatment with the real time it happened, marked as recorded late. | Elevate exploratory work | — ● ● ● ● |
|  | Prompt a safety check for a patient at risk, such as someone staying with them so they are not left alone in the waiting area. | Elevate exploratory work |  |
|  | Let the hospital add screening questions to triage during an outbreak and remove them afterward. | Elevate exploratory work |  |
| Re-triage | Prompt re-triage at the interval set by the country pack. | Elevate exploratory work | ● ● ● ● ● |
|  | Prompt re-triage early when vital signs worsen. | Elevate exploratory work | ○ ● ● ● ● |
|  | Keep every re-triage as a new event beside the first, with the time between them and the history visible. | FHIR Observation | ● ● ● ● ● |
|  | Show the nurse how old each waiting patient's last vital signs are. | Elevate exploratory work |  |
| Report | Report time to triage and time to treatment by category, month and time of day. | Elevate exploratory work | ○ ● ● ● ● |
| Review triage | Pick a sample of triage decisions for under- and over-triage review, with the signs, vital signs and what happened to the patient. | Elevate exploratory work | — ○ ○ ● ● |
|  | Let staff mark a case for review, such as under-triage or a missed re-triage, and record the review's findings and the action agreed. | Elevate exploratory work |  |
| Triage | Show what changed in a triage scale when the country pack is updated. | Elevate exploratory work |  |
| Watch waiting times | Set a target time for each triage category from the country pack. | Elevate exploratory work | ● ● ● ● ● |
|  | Show each waiting patient's name, sex, age, reason for the visit, arrival time, triage category, waiting time and target time, with a countdown and who is past target. | AHI 4.4.1.1; AHI 4.4.1.2; AHI 4.4.1.3; AHI 4.4.1.4; AHI 4.4.1.6; AHI 4.4.1 | ● ● ● ● ● |
|  | Alert the nurse in charge actively when a patient passes the target time. | Elevate exploratory work | ○ ○ ● ● ● |
| Work offline | Keep triage working with no network, including the scales, target times and the triage desk's own waiting list when the board cannot update. | Elevate exploratory work |  |

#### CC-EMR-02 Emergency department board

*Live board by triage category, time in department, disposition. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Assign | Assign a nurse and a clinician to each patient. | Elevate exploratory work | — ◐ ● ● ● |
|  | Move a patient between areas of the department, including isolation. | Elevate exploratory work | — ● ● ● ● |
| Busy times | Let a second nurse work the same board from another device. | Elevate exploratory work | — ● ● ● ● |
|  | Show the nurse in charge how many patients are past target, by category. | Elevate exploratory work | — ● ● ● ● |
| Decide | Record the decision to admit, discharge, refer or transfer, with its time. | FHIR Encounter | — ● ● ● ● |
|  | Send a bed request to the ward and show the time from decision to leaving the department. | Elevate exploratory work | — ○ ● ● ● |
| Department board | Show a patient's move from the emergency department to theater on the board. | Elevate exploratory work |  |
| Hand over shifts | Show the incoming shift each patient still in the department, what is pending and what is due next. | Elevate exploratory work |  |
|  | Let the incoming clinician accept responsibility for each patient, recorded with the time. | Elevate exploratory work |  |
| Leave | Record patients who left without being seen (with how long they had waited), left against advice or died, with the time. | FHIR Encounter | — ● ● ● ● |
|  | List patients to call back, by the hospital's rule. | Elevate exploratory work | — ○ ● ● ● |
| Report | Report time to triage, to be seen, to decision and in total, and patients who left without being seen, by category, hour and day. | Elevate exploratory work | — ● ● ● ● |
|  | Show the day's figures by category, with the cases marked for review. | Elevate exploratory work |  |
|  | Report time to ECG and time to clot-dissolving medicine for patients with a heart attack. | Elevate exploratory work |  |
| See everyone | Show the whole department on one board by area and triage category, including the resuscitation room: who is where, time in the department, time to target, the clinician responsible and what each patient is waiting for. | AHI 4.5.1 | — ● ● ● ● |
|  | Show the waiting room on the same board as the patients inside. | Elevate exploratory work | — ● ● ● ● |
|  | Show patients triaged before registration under their temporary name. | Elevate exploratory work | — ● ● ● ● |
|  | Show only a number or initials on a wall display, never a patient's triage color or readings. | Elevate exploratory work | — ○ ● ● ● |
| Time | Always show re-triage as due or overdue, on the board and the triage screen. | Elevate exploratory work | — ● ● ● ● |
|  | Tell the clinician when a high-priority patient is waiting, and record the time first seen by a clinician against the triage target. | Elevate exploratory work | — ● ● ● ● |
|  | Show a patient's whole time in the department as one timeline, from arrival to leaving. | Elevate exploratory work |  |
| Work | Call the doctor on call from the triage screen or the board. | Elevate exploratory work | — ● ● ● ● |
|  | Show orders waiting and results ready, with an alert to the clinician. | Elevate exploratory work | — ● ● ● ● |
|  | Pass everything recorded at triage and in the department to the treating clinician and the admitting team, so nothing is asked twice. | Elevate exploratory work |  |
| Work offline | Bring the board up to date when the network returns. | Elevate exploratory work |  |

#### CC-EMR-03 Unidentified patients

*Quick registration and later identity merge. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Death | Record the death of an unidentified patient and tell the police as the country requires. | Law: death registration and reporting | ● ● ● ● ● |
| Describe | Take a photo of an unidentified patient. | Elevate exploratory work | ○ ◐ ● ● ● |
|  | Record a description, belongings, who brought the patient and how to reach them. | FHIR RelatedPerson | ◐ ● ● ● ● |
| Find | Alert the social worker or security when a patient is still unidentified after a set time, and show temporary records still to be joined as a safety risk. | Elevate exploratory work | ○ ○ ● ● ● |
|  | Give staff answering families, the police and the information desk a restricted list of unidentified patients, with temporary names and photos. | Elevate exploratory work | ○ ● ● ● ● |
|  | Never show the gate a list of patients. | Elevate exploratory work |  |
|  | Record a police arrival: officer, station, vehicle, time and the patient's temporary number. | Elevate exploratory work |  |
| Identify | Search for an existing record first, then join the temporary record to it or complete it as a new patient. | FHIR Patient | ● ● ● ● ● |
|  | Record who identified the patient, how and when. | Elevate exploratory work | ● ● ● ● ● |
|  | Restrict joining to authorized staff and keep a history that lets a join be undone. | FHIR Patient | ◐ ● ● ● ● |
|  | Print a new wristband after identification. | Elevate exploratory work | ○ ● ● ● ● |
|  | Keep the temporary number as an extra number on the patient's record, so wristbands, labels and requests already printed still find the patient, and say clearly that it belongs to the joined record. | FHIR Patient | ● ● ● ● ● |
|  | Move everything recorded under a temporary record (timeline, results, specimens, images, orders) to the joined record, still found by searching the temporary number. | Elevate exploratory work |  |
| Keep belongings | Record a patient's belongings with two signatures, kept with the temporary record and moved with it when it is joined. | Elevate exploratory work |  |
|  | Release belongings to the patient or, with the patient's agreement, to a named relative, with a signature, and show the list to the staff who need it when the patient is identified or leaves. | Elevate exploratory work |  |
| Many at once | Create temporary records for many patients in a mass-casualty event. | Elevate exploratory work | ○ ● ● ● ● |
| Merge identity | Join a temporary identity to the person's existing record, keeping both histories and any police hold. | Elevate exploratory work |  |
| Start care | Create a temporary record in seconds, with a system-made name that cannot be mistaken for a real one and that tells two unknown patients apart. | FHIR Patient | ● ● ● ● ● |
|  | Print a wristband at once for a temporary record. | Elevate exploratory work | ○ ● ● ● ● |
|  | Accept orders, specimens, images, medicines and blood requests on a temporary record with no name, using the same two-identifier rule. | FHIR ServiceRequest | ● ● ● ● ● |
|  | Let triage and treatment start on a temporary record before registration, then join it to the patient's own record when the clerk finds it. | Elevate exploratory work | ● ● ● ● ● |
|  | Show clearly on every worklist that a patient is unidentified. | Elevate exploratory work |  |
| Trace relatives | Let the gate pass a message about a possible relative to the department caring for unidentified patients, without seeing the list of unidentified patients. | Elevate exploratory work |  |

#### CC-EMR-04 Resuscitation record

*Time-stamped events, medicines and procedures during resuscitation. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Record emergency care | Let the clinician record emergency treatment quickly on a short form and complete the full note afterward. | Elevate exploratory work |
| Record the resuscitation | Record a resuscitation as a timeline of time-stamped events, medicines and procedures, with several clinicians entering at once and each entry signed by its author. | FHIR MedicationAdministration; FHIR Procedure |
|  | Let the clinician record a resuscitation afterward on a timeline, each entry marked as recorded late with the time it was written. | Elevate exploratory work |

#### CC-EMR-05 Pre-hospital handover

*Ambulance arrival notice and handover. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Expect the arrival | Show the emergency department how many patients are on the way, in which vehicle, and the expected arrival time. | Elevate exploratory work |
|  | Let the escort nurse record vital signs and care on the road with no network, on the record made from the referral, and send it as soon as there is a signal. | FHIR Observation |
|  | Let the gate send an "emergency arriving on foot" alert to the department with one tap. | Elevate exploratory work |
| Hand over | Give the receiving nurse the handover on one screen: the story, the care given and the times. | Elevate exploratory work |
|  | Record how the patient arrived, who traveled with them (including family) and what the person who brought them saw. | Elevate exploratory work |
|  | Record the time of arrival and of handover, for response times. | Elevate exploratory work |
|  | Never require the gate officer to record anything about the patient. | Elevate exploratory work |
| Pre-hospital handover | Join the record made on the road to the patient's hospital record, never making a second record. | Elevate exploratory work |
| Receive ambulances | Show the gate whether an ambulance is on its way, when the department or the ambulance service has said so. | Elevate exploratory work |

#### CC-EMR-06 Mass-casualty mode

*Simplified registration and tracking for disasters. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Close the event | Close the event and list what is left: temporary records to join, bills to open and staff hours to record. | Elevate exploratory work |
|  | Record who worked where during the event, for pay and for the review. | Elevate exploratory work |
|  | Produce a timeline of the event from the record for the review: arrivals, triage categories, theater and blood used. | Elevate exploratory work |
| End mass-casualty mode | Switch back when a mass-casualty event is over, joining every temporary record to the right patient. | FHIR Patient |
| Event board | Show the whole mass-casualty event: each patient, category, location and next step, and theater's queue. | Elevate exploratory work |
|  | Show the anesthesiologist every injured patient with an airway or breathing problem, and where they are. | Elevate exploratory work |
| Inform families | Record which families have been told where their relative is, by whom and when, and let the chaplain see this without clinical details. | Elevate exploratory work |
| Keep safety checks | Keep the identity check, the surgical checklist and the counts for every case in mass-casualty mode; the mode shortens forms but never removes them. | Clinical standard: WHO Surgical Safety Checklist |
|  | Keep allergy stops and dose checks working in mass-casualty mode; they are locked. | Elevate exploratory work |
|  | Keep the rule that only named staff give news about patients, even in mass-casualty mode. | Elevate exploratory work |
| Prioritize surgery | Show theater the mass-casualty patients who may need surgery, in order of urgency, and let the surgeon set the order of cases, visible to theater and the anesthetist. | Elevate exploratory work |
| Register arrivals | Let the gate log the vehicles bringing casualties and the number of patients each brings. | Elevate exploratory work |
|  | Record each patient carried from the scene with their tag number, so the hospital can match them to their temporary record. | Elevate exploratory work |
| Shorten forms | Allow a short operation note during a mass-casualty event, flagged to be completed later. | Elevate exploratory work |
|  | Keep a shorter anesthesia record in a mass-casualty event, always recording the drugs and vital signs. | Elevate exploratory work |
|  | Let a clinician called in for the emergency write on a temporary record made in mass-casualty mode. | Elevate exploratory work |
|  | Admit a patient on a temporary record from mass-casualty mode, and let the nurse add what the patient says about themselves. | Elevate exploratory work |
|  | Let the counselor record many short contacts quickly during a mass-casualty event, linked to the event and the person. | Elevate exploratory work |
| Switch modes | Switch to mass-casualty mode: quick triage, temporary numbers and tags, a short note per patient, and tracking of where each patient is. | Elevate exploratory work |
|  | Send the mass-casualty alert to the gate, with what the gate must do (lanes, closures). | Elevate exploratory work |
| Track patients | Show every mass-casualty patient on one board with their triage category, observations, current location, where they are going next and the number of patients by category. | Elevate exploratory work |
|  | Show the administrator the event board (patients by triage category, location and status) without clinical details. | Elevate exploratory work |
|  | Keep isolation rooms and their patients visible on the mass-casualty board, so they are not used by mistake. | Elevate exploratory work |
|  | Include the mortuary in mass-casualty mode, with its free spaces on the event's screen. | Elevate exploratory work |

#### CC-EMR-07 Emergency observation

*Short-stay observation before admit or discharge. Defaults: A — · B ○ · C ● · D ● · E ●.*

No features drafted yet.


### 7. Inpatient care


#### CC-INP-01 Admission, transfer and discharge

*Admissions, internal transfers, discharges with Undo. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Admit | Accept an admission only on an order from someone allowed to admit. | AHI 5.1.1.1 |  |
|  | Move a patient from the emergency department to the ward, keeping everything already recorded. | FHIR Encounter |  |
|  | Admit from the clinic queue, the emergency department or directly, reusing the open visit so nothing is retyped and the patient leaves the clinic queue. | FHIR Encounter | ● ● ● ● ● |
|  | Accept an admission, a transfer or a discharge only on an order from staff whose role allows them to give it. | AHI 5.1.1.1; AHI 5.6.1; AHI 5.7.1; FHIR Encounter |  |
|  | Offer only free beds when admitting, showing the ward and the bed. | FHIR Location | ● ● ● ● ● |
|  | Allocate a nurse to the patient at admission. | Elevate exploratory work | ○ ● ● ● ● |
|  | Print a wristband with two identifiers at admission, while letting the ward keep working if the printer is down. | Elevate exploratory work | ○ ● ● ● ● |
|  | Record the weight on admission and when it was taken, so weight-based doses can show the weight they used. | FHIR Observation | ● ● ● ● ● |
|  | Ask allergy status on admission and keep "Ask about allergies" as the first task until it is recorded, with no dose allowed before then. | FHIR AllergyIntolerance; FHIR Task | ● ● ● ● ● |
|  | Record that the ward nurse accepted the patient, and when. | FHIR Encounter |  |
|  | Hand a patient to the ward with a short structured summary (what happened, what was given and when, what is due next, what is still estimated) and tell the ward the patient is on the way. | Elevate exploratory work |  |
| Admit, transfer and discharge | Accept transfer and discharge orders only from staff whose role allows them to write one. | AHI 5.6.1; AHI 5.7.1 |  |
| Correct a mistake | Undo an admission, move or discharge as a recorded correction, keeping the original. | Elevate exploratory work | ● ● ● ● ● |
| Count the census | Produce the daily census from admissions, transfers and discharges, counting a patient in theater or in transfer once, on the ward where they will be at midnight. | FHIR Encounter |  |
| Discharge | Close the visit at discharge, stopping active orders and freeing the bed. | FHIR Encounter | ● ● ● ● ● |
|  | Record a patient who leaves against medical advice, absconds or dies (handled in death records), and tell the ward at once. | FHIR Encounter | ● ● ● ● ● |
|  | Record the time a child left the ward, and how. | Elevate exploratory work |  |
| Hand over | Show the night's calls and admissions at the morning meeting. | Elevate exploratory work |  |
| Move | Move a patient to another bed on the same ward with one action, keeping every order and record, for example to bring a deteriorating patient closer to the nurses' station. | FHIR Encounter | ● ● ● ● ● |
|  | Transfer a patient to another ward, including a step-down from the high-dependency unit, with a handover to the receiving nurse. | FHIR Encounter | — ● ● ● ● |
|  | Transfer a patient to another hospital with a referral letter, allowing it only from staff whose role permits it and requiring the facts the receiving hospital needs before the order is complete. | AHI 5.6.1; AHI 5.6.3; FHIR Encounter | ○ ● ● ● ● |
|  | Keep a patient on the ward list while temporarily away, so the bed stays held. | FHIR Encounter |  |
| See the ward | Show a ward board with every bed, its patient and nurse, the early warning score and flags (escalate, overdue, nothing by mouth, for the doctor, discharge today, allergy). | FHIR Flag | ● ● ● ● ● |
|  | Show a one-page ward summary with each bed, its early warning score and flags, expected admissions and discharges, and free beds. | Elevate exploratory work |  |
|  | Let the nurse in charge allocate patients to nurses for the shift from the ward board, and change the allocation during the shift with the change recorded. | Elevate exploratory work | ○ ● ● ● ● |
|  | Refuse to allocate patients to a student unless a named qualified nurse is responsible. | Elevate exploratory work |  |
|  | Show a department the night's admissions, transfers and deaths, with the on-call doctor's notes. | Elevate exploratory work |  |

#### CC-INP-02 Nursing documentation

*Observations, early-warning scores, nursing notes, handover. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Assess risk | Record risk assessments such as falls and pressure sores, and schedule the next one. | FHIR QuestionnaireResponse |  |
|  | Raise how often observations are due when the escalation rules require it. | Elevate exploratory work |  |
| Assign nursing work | Let the nurse in charge assign patients to nurses for the shift, so each nurse's task list shows only their patients. | FHIR Task |  |
|  | Let a nurse ask the clinician to see a patient, from the record, with the reason. | FHIR Task |  |
| Chart nursing care | Record turning, hygiene and feeding care, and fluid intake and output, without slowing the nurse down. | AHI 5.4.3 |  |
|  | Record wound care with photographs attached to the record, and show wound photos side by side by date. | AHI 5.4.3; FHIR DocumentReference |  |
| Escalate | Show the trend in observations and the escalations that led to a call. | Elevate exploratory work |  |
|  | Raise an "Escalate" task and banner when the band requires it, which cannot be dismissed until the nurse records who was called, when they came, what was done, and any move to a closer bed. | FHIR Task | ● ● ● ● ● |
|  | Alert the nurse in charge and the doctor when the score crosses the escalation threshold, by phone when there is no network, with who is alerted and how set by the hospital. | Elevate exploratory work | ○ ● ● ● ● |
|  | Tell the nurse whom to call at each score, and record the call: who, when and the advice given. | Elevate exploratory work |  |
|  | Let a doctor set limits for a patient that the nursing chart checks, and call that doctor when one is crossed. | FHIR Observation |  |
|  | Show the nurse in charge every patient whose score needs action, and whether the action has happened. | Elevate exploratory work |  |
| Fluid balance | Show the blood loss, the fluids given and the blood held for the patient, each with its units. | FHIR Observation |  |
| Handover | Give and receive handover per patient, with a short note, marking it given and leaving "to receive" until the receiving nurse confirms it. | Elevate exploratory work | ● ● ● ● ● |
|  | Write the handover from the record (reason, day of stay, diagnosis, weight and its date, score and change, escalations, doses due, missed, held or refused, new and stopped orders, nothing by mouth, fluid balance, pending results, discharge today, family at the bedside), so the nurse adds only what the record cannot say. | Elevate exploratory work | ● ● ● ● ● |
|  | Produce a ward handover sheet for the nurse in charge. | Elevate exploratory work | ○ ● ● ● ● |
|  | Give a handover screen for each patient, including mothers and babies, showing tests pending, blood units held and where, doses due and critical results not yet acknowledged. | Elevate exploratory work |  |
| Know what to do next | Show one bedside screen per patient with what is due now first. | FHIR Task | ● ● ● ● ● |
|  | Give each nurse a "My shift" task list (needs you now, due now, next 2 hours, later this shift) for their patients or the whole ward. | FHIR Task | ○ ● ● ● ● |
|  | Mark tasks due and overdue by windows the hospital sets, for example due 30 minutes early and overdue 60 minutes late. | Elevate exploratory work | ● ● ● ● ● |
|  | Show anything not done on the ward: missed or late doses, overdue observations and results not yet looked at. | Elevate exploratory work |  |
| Notes | Record nursing notes, correcting them as "entered in error" with the original kept struck through, never deleted. | Elevate exploratory work | ● ● ● ● ● |
|  | Let nurses raise "for the doctor" notes, shown on the board, in handover and beside the results, and let the doctor answer them. | Elevate exploratory work | ● ● ● ● ● |
|  | Show each nurse their notes still unsigned. | Elevate exploratory work |  |
|  | Show the family's questions and worries in the nursing notes for the next shift. | Elevate exploratory work |  |
| Nursing care | Turn nursing orders from the ward round into recurring tasks with their times (daily weight, fluid balance, turns, glucose, wound dressing, neurological checks). | FHIR Task | ● ● ● ● ● |
|  | Present the nursing admission assessment as one form, not several. | FHIR QuestionnaireResponse |  |
|  | Record risk assessments for falls, pressure injury and nutrition (for example Morse Fall Scale and Braden Scale), with reassessment due by risk. | FHIR QuestionnaireResponse; Clinical standard: Braden Scale; Clinical standard: Morse Fall Scale | ○ ● ● ● ● |
|  | Share a patient's fall risk with the whole ward, so everyone sees the same rating. | FHIR Flag |  |
|  | Show nothing by mouth on the board, at the bedside and on every oral dose. | FHIR Flag | ● ● ● ● ● |
|  | Keep the day's fluid balance with running totals. | FHIR Observation | ○ ● ● ● ● |
|  | Flag a weight change of 1 kg or more against the previous day's weight, with the threshold set by the hospital. | FHIR Observation | ○ ● ● ● ● |
|  | Take wound photographs with permission asked each time, resized on the device and kept with the record. | Elevate exploratory work | — ○ ○ ● ● |
|  | Record each treatment or procedure with the date, time, nurse, the order that asked for it if any, and a remark. | AHI 5.4.3; FHIR Procedure |  |
|  | Warn when a close observation order has no named person against it, and count such orders. | Elevate exploratory work |  |
|  | Record the emergency trolley check. | Elevate exploratory work |  |
|  | Show a patient's referral, diagnosis, precautions (nothing by mouth, feeding tube, fall risk) and turning chart on one screen. | Elevate exploratory work |  |
| Nursing workload | Show each nurse's load: number of patients, how much care they need, and what is due. | Elevate exploratory work |  |
|  | Show when a new admission needs frequent observations, so the matron sees the ward's load rising. | Elevate exploratory work |  |
| Observations | Record a full set of observations quickly at the bedside on a tablet or phone, each value with its unit and each set stamped with the date, time and person, including oxygen saturation, weight, height and a remark, by nurses or by doctors during the round. | AHI 4.4.3; AHI 5.4.1; AHI 5.5.6; FHIR Observation | ● ● ● ● ● |
|  | Calculate the early warning score in the core as observations are entered, showing the score, its color band and the action the hospital's escalation rules require, and recalculate it whenever new observations arrive. | FHIR Observation |  |
|  | Set when observations are next due by the early warning band, for example NEWS2 bands from every 30 minutes to every 12 hours, within any national rule. | FHIR Task; Clinical standard: NEWS2 | ● ● ● ● ● |
|  | Show the trend of recent observations and the score, so a change is seen at once. | FHIR Observation | ● ● ● ● ● |
|  | Chart each vital sign separately over time. | FHIR Observation | ○ ● ● ● ● |
|  | Use pediatric and obstetric early warning scores on those wards, with the children's score using normal values for the child's age. | FHIR Observation | ○ ○ ● ● ● |
|  | Record neurological observations with the vital signs: the coma score with its parts, pupil size in mm and reaction. | FHIR Observation; Clinical standard: Glasgow Coma Scale |  |
|  | Show patients coming from theater with their observation plans, and start the ward observation chart at the frequency the anesthetist ordered. | FHIR Task |  |
|  | Show a patient's early warning score before theater next to the score now. | Elevate exploratory work |  |
|  | Let the intern or nurse record observations during the round on the same chart, stamped with who took them and when. | AHI 5.5.6; FHIR Observation |  |
| Plan nursing checks | Set the next checks on the nurse's task list. | FHIR Task |  |
| Record observations | Record pulse, blood pressure, breathing rate, temperature, oxygen saturation, height, weight and remarks on one shared chart that doctors and nurses both write to, each stamped with the time and who entered it. | AHI 4.4.3; AHI 5.5.6; FHIR Observation |  |
|  | Chart the coma score and pupils as a trend, and alert the clinician if the score drops. | FHIR Observation; Clinical standard: Glasgow Coma Scale |  |
|  | Show urine output over the last hours, not just the last value. | FHIR Observation |  |
| Supervisor's report | Build the nursing supervisor's report from the shift's records (ward reports, deaths, admissions, incidents, staffing), so the supervisor adds only what the record cannot say. | Elevate exploratory work |  |
|  | Let the supervisor add free text and send each part of the report to the right person, for example staffing to the matron and family concerns to the social worker. | Elevate exploratory work |  |
|  | Keep the sent report as a record, with the time it was sent and who read it. | Elevate exploratory work |  |
|  | Carry open problems (a boarder, a staffing gap, a family concern) from one report to the next until someone closes them. | Elevate exploratory work |  |
|  | Let the supervisor open a patient's summary from the hospital view without searching ward by ward. | Elevate exploratory work |  |
| Teach patient and family | Record what the patient or family was taught, in which language, and that they understood or showed it back, and show this to other staff later. | Elevate exploratory work |  |

#### CC-INP-03 Medication administration record

*Scheduled doses, double checks for high-risk medicines, Undo. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Change an order | Apply a changed order (for example a diuretic moved to the afternoon) by stopping and keeping the old order and moving the new one into the task list at once, and show the change took effect. | AHI 5.4.2; FHIR MedicationRequest | ● ● ● ● ● |
|  | Record a switch from injection to tablets and the course to finish at home. | FHIR MedicationRequest |  |
|  | Keep an order valid for the doses still to give, and stop it after the last one. | FHIR MedicationRequest |  |
| Check before giving | Stop a dose with a hard stop when the patient is allergic to the medicine. | FHIR AllergyIntolerance | ● ● ● ● ● |
|  | Require allergy status to be recorded before the first dose. | FHIR AllergyIntolerance | ● ● ● ● ● |
|  | Confirm the patient's identity with two identifiers before each dose, with the identity and allergy checks locked in the core. | Elevate exploratory work | ● ● ● ● ● |
|  | Check the wristband and the medicine by barcode, recording any "scanner not working" override. | Elevate exploratory work | — ○ ○ ● ● |
|  | Warn on an oral dose when the patient is nothing by mouth. | Elevate exploratory work | ● ● ● ● ● |
|  | Show the weight a weight-based dose was calculated from, and when it was taken. | FHIR Observation | ● ● ● ● ● |
|  | Require a second-person check for high-risk medicines such as insulin, heparin, opioids and streptokinase, covering the dose and any infusion. | FHIR MedicationAdministration | ○ ● ● ● ● |
|  | Show which nurses on duty may act as second checker. | Elevate exploratory work |  |
|  | Record a second check by a nurse from another ward, signed in on the same device. | Elevate exploratory work |  |
|  | Show the nurse in charge which doses are waiting for a second check, at which bed, and since when. | Elevate exploratory work |  |
| Complex medicines | Calculate insulin sliding-scale doses and infusion rates from the hospital's approved scale, showing "call the doctor" outside its limits. | Elevate exploratory work | — ○ ● ● ● |
|  | Support chemotherapy and other protocol-based regimens, under pharmacist and protocol governance. | Elevate exploratory work | — — ○ ● ● |
|  | Require a checklist before a clot-dissolving medicine is given, with each answer recorded. | FHIR QuestionnaireResponse |  |
| Correct a mistake | Undo a mistaken entry as a recorded correction by someone allowed to make it, keeping both records and the reason. | Elevate exploratory work | ● ● ● ● ● |
| Devices | Keep the task list, observations, doses, allergy checks, dose checks and second checks working with no network, with patients' weights stored on the device. | Elevate exploratory work |  |
|  | Warn the nurse in charge when a device's records have not been sent, so doses are not given twice. | Elevate exploratory work |  |
| Double checks | Calculate insulin from the sliding scale and today's glucose, and require a second nurse to confirm. | FHIR MedicationAdministration |  |
| Give medicines | Check two identifiers and the allergies before each dose, and the dose against the order, the limit and the time since the last dose; stop the nurse if the medicine is in the same group as a recorded allergy, a check locked in the core. | FHIR MedicationAdministration |  |
|  | Record each dose as given, held or refused, with a reason for held or refused. | FHIR MedicationAdministration |  |
|  | Show the nurse which orders a pharmacist has reviewed, and when a dose is due before the review is done. | Elevate exploratory work |  |
|  | Warn when a dose due soon cannot be given from the stock on the ward. | Elevate exploratory work |  |
| Record a dose | Record each dose given with the time and the nurse, create its charge, and take the issue off the ward cupboard's stock. | FHIR MedicationAdministration |  |
|  | Record a dose as given, held, refused or late, with a reason when it is not given on time. | FHIR MedicationAdministration | ● ● ● ● ● |
|  | Record "as needed" doses with the reason given, enforcing the minimum time between doses and showing the next allowed time. | FHIR MedicationAdministration | ● ● ● ● ● |
|  | Raise a "for the doctor" note on a second refusal in a row of the same medicine, counting across a change of times, so the doctor is told and not just the record. | Elevate exploratory work | ● ● ● ● ● |
|  | Show the pain score before and after each pain dose. | FHIR Observation |  |
|  | Let a student give a dose under supervision, recorded with both names. | FHIR MedicationAdministration |  |
|  | Record doses given during transport against a prescription, as on a ward. | FHIR MedicationAdministration |  |
| Review | Show the administration history on the patient's chart. | FHIR MedicationAdministration | ● ● ● ● ● |
|  | Report late, missed and refused doses and overrides for the ward, with reasons, for nurse managers and incident review. | Elevate exploratory work | ○ ● ● ● ● |
|  | Let the nurse in charge record what she found on review and what she will do about it. | Elevate exploratory work |  |
| See what is due | Show a ward list of doses due, overdue and given, by patient and time, and for each nurse's own patients. | FHIR MedicationAdministration | ● ● ● ● ● |
|  | Put doses in the nurse's task list with observations and nursing care, not on a separate screen. | FHIR Task | ● ● ● ● ● |
|  | Set standard dose times for each frequency, for example twice daily at 08:00 and 20:00. | Elevate exploratory work | ● ● ● ● ● |
|  | Take dose amounts, routes and times from the structured order, and keep a free-text order off the round until a pharmacist has converted it. | FHIR MedicationRequest | ● ● ● ● ● |
|  | Alert the nurse in charge to overdue doses. | Elevate exploratory work | ○ ● ● ● ● |

#### CC-INP-04 Intensive care

*Hourly charting, ventilator and infusion records. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Handover | Produce a unit handover for each patient (the plan, pain medicines, what to watch and the limits that should make the nurse call) and use it when the patient moves to the ward. | Elevate exploratory work |
| Request a unit bed | Let a ward ask for a high-dependency or intensive care bed, and show the answer. | Elevate exploratory work |
|  | Show high-dependency and intensive care beds across the hospital with each patient's latest early warning score, and who is waiting for them. | FHIR Location |
|  | Show which patients in high-dependency beds could safely move out. | Elevate exploratory work |
|  | Record who decided who gets a bed and why, when two patients need it. | Elevate exploratory work |
|  | Record patients whose early warning score needed a higher level of care and did not get it, and whether a bed was found, for the monthly report. | Elevate exploratory work |
| Unit charting | Show the unit's patients on one screen: observations, fluids in and out with running totals, infusions and early warning scores, each value with its unit. | FHIR Observation |
|  | Show which anesthetist cared for the patient in theater, and link the unit's record to the anesthesia record. | Elevate exploratory work |

#### CC-INP-05 Discharge planning and summaries

*Checklist, summary, follow-up appointments. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Checklist | Keep a discharge checklist: medicines sent, teaching given, follow-up booked and summary done. | Elevate exploratory work | ● ● ● ● ● |
|  | Show the nurse in charge the discharge checklist, the bill and the hospital's rule on unpaid bills, recording the balance without holding the patient by default. | Elevate exploratory work | ● ● ● ● ● |
|  | Refer the family to the social worker when they cannot pay. | Elevate exploratory work | ○ ● ● ● ● |
| Decide | Let the doctor decide "discharge today", show it on the ward, and let billing and the pharmacy start preparing. | FHIR Encounter | ● ● ● ● ● |
| Discharge checklist | Show a discharge checklist: medicines to take home, teaching given, follow-up booked and summary written. | Elevate exploratory work |  |
| Follow-up | Book the follow-up appointment from the discharge plan. | FHIR Appointment | ● ● ● ● ● |
|  | Send a reminder message before the follow-up appointment. | Elevate exploratory work | ○ ● ● ● ● |
| Measure discharge delays | Record when the discharge was ordered and when the papers and the bill were ready, and report the time from discharge to ready by ward each month. | AHI 3.2.1.2 |  |
| Medicines | Show the take-home prescription beside the inpatient medicines, so a medicine stopped or forgotten is visible. | FHIR MedicationRequest | ○ ● ● ● ● |
| Pending results | Name a responsible person for each result still pending at discharge. | Elevate exploratory work | ● ● ● ● ● |
| Plan | Record the expected discharge date from the ward round, including when it depends on a family arriving, seen by the ward and the bed manager. | FHIR Encounter | ○ ● ● ● ● |
|  | Let the medical superintendent ask a team to review its expected discharges, and see the answers. | Elevate exploratory work |  |
|  | Record that a patient is safe for discharge from the therapists' side, as part of the discharge plan. | Elevate exploratory work |  |
| Records | List unsigned discharge summaries for each doctor, oldest first. | Elevate exploratory work | — ○ ● ● ● |
| Summary | Draft the discharge summary from the record for the doctor to edit and sign. | FHIR Composition | ● ● ● ● ● |
|  | Give the patient or family a copy of the discharge summary in their language, with the medicines, each dose in a form they can give, and when to come back. | AHI 5.7.2; FHIR Composition | ◐ ● ● ● ● |
|  | Send a copy of the discharge summary and the follow-up need to the patient's own clinic or referring health center. | AHI 5.7.2; FHIR Composition | ○ ● ● ● ● |
|  | Include advice from the dietitian and therapists (diet, home exercise program, equipment on loan) in the discharge summary, in the patient's language. | Elevate exploratory work |  |

#### CC-INP-06 Palliative care

*Symptom control, family support, end-of-life planning. Defaults: A ○ · B ○ · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Support the family | Restrict end-of-life arrangements to the service the family chose. | Elevate exploratory work |

#### CC-INP-07 Death and mortuary

*Death records, cause of death (ICD-10), body tracking, certificates. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Belongings | Record the patient's belongings and to whom they were given, with a signature, and show the mortuary what was recorded on the ward. | Elevate exploratory work |  |
|  | Record belongings found after a patient has gone, and who received them. | Elevate exploratory work |  |
| Care for the body | Print a body tag with two identifiers from the record. | Elevate exploratory work |  |
|  | Print a short guide for the family: the documents they need, the fees by day and the opening hours. | Elevate exploratory work |  |
| Certify | Produce the death certificate in the country's form from the record, with the causes of death in order and coded for national reporting. | Clinical standard: ICD-10; Law: death registration | ● ● ● ● ● |
|  | Notify the registrar of each death in the country's form, blocking the notification until the certificate is signed and showing the doctor what is waiting. | Law: death registration | ● ● ● ● ● |
|  | Show the mortuary and billing when the certificate and other documents are complete, or why not, without a phone call. | Elevate exploratory work |  |
|  | List deaths since the last working day, and whether each certificate is written and signed. | Elevate exploratory work |  |
| Confirm | Record the confirmation of death, who confirmed it and the time, only after the patient's two identifiers are checked, with the check locked in the core. | Elevate exploratory work | ● ● ● ● ● |
|  | Close the admission at death, stop all orders and cancel tasks at once, and tell the ward, billing, the mortuary and the supervisor. | FHIR Encounter | ● ● ● ● ● |
|  | Show the mortuary every death recorded on the wards as soon as it is recorded, with the time of death. | Elevate exploratory work |  |
|  | Record a death before arrival through the emergency department, with a temporary identity. | Elevate exploratory work |  |
| Family | Record who in the family was told and when, and call the chaplain at the family's request. | Elevate exploratory work | ● ● ● ● ● |
|  | Record an identification by a relative: who identified the body, the police officer present and the time. | Elevate exploratory work |  |
|  | Record a viewing: who came, and when. | Elevate exploratory work |  |
|  | Show the chaplain the planned release time from the mortuary record. | Elevate exploratory work |  |
| Mortuary | Receive the body after checking its two identifiers against the record, recording who brought it, who received it, when, and its tag and space in the cold room. | Elevate exploratory work | — ● ● ● ● |
|  | Let the attendant record the condition of the body on arrival, including devices left in place. | Elevate exploratory work |  |
|  | Record every move inside the mortuary by scanning the tag, warning when the tag does not match the expected space. | Elevate exploratory work |  |
|  | Correct a body's location with a reason, never deleting the old one, with this rule locked in the core. | Elevate exploratory work |  |
|  | List every body held, with days held, certificate status, permit status, any police hold and free spaces. | Elevate exploratory work |  |
|  | Record mortuary procedures with the supplies used. | Elevate exploratory work |  |
|  | Record staff called in to the mortuary, when they arrived and when they stood down. | Elevate exploratory work |  |
|  | Charge mortuary fees daily and stop them when the mortuary record is closed at release. | FHIR ChargeItem | — ○ ● ● ● |
|  | Record samples sent from the mortuary to an outside laboratory, with their chain of custody. | Elevate exploratory work |  |
|  | Record that a post-mortem was done, by whom, and that the report went to the police. | Elevate exploratory work |  |
| Police cases | Flag deaths that must be reported to the police or a coroner under the country pack's rules, and place a hold on release. | Law: reportable deaths | ● ● ● ● ● |
|  | Keep the release blocked until the police clearance is recorded, and let only named staff lift the hold. | Law: reportable deaths |  |
|  | Record the police officer's details and the case number. | Elevate exploratory work |  |
| Release | Release a body only after the tag, the record and the permit match on two identifiers and the collector's identity is checked, recording who collected, their ID number, relationship, vehicle and time, with a signature. | Elevate exploratory work | — ● ● ● ● |
|  | Never let an unpaid bill delay the release of a body unless the hospital's rule says so, and show the release as "released" without the family's bill. | Elevate exploratory work |  |
|  | Keep the mortuary list and next-of-kin details on the mortuary computer, so a release can be checked and recorded offline and synced after. | Elevate exploratory work |  |
|  | Show billing that it has not yet seen a release until the release syncs. | Elevate exploratory work |  |
|  | Show the mortuary gate that a body has been released, to whom and in which vehicle, so no body leaves without a release. | Elevate exploratory work |  |
| Review | Report mortuary use: bodies received, days held, releases, police cases and fees waived. | Elevate exploratory work |  |
| Track bodies | Show bodies held longer than the hospital's limit, and tell the social worker. | Elevate exploratory work |  |

### 8. Perioperative care


#### CC-PER-01 Operating room scheduling

*Lists by room and day, case status. Defaults: A — · B ◐ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Book operations | Book the next operation from the clinic. | Elevate exploratory work |
| Build the theater list | Show the day's list by room, with each patient's ward, operation, surgeon, anesthesia type and readiness. | AHI 4.2.1.2; FHIR Appointment |
|  | Show tomorrow's list with each patient's readiness: consent, tests, fasting instructions and anesthetic review. | Elevate exploratory work |
|  | Add an emergency case to the list with its urgency, and show what it displaces. | Elevate exploratory work |
|  | Block a room while it is closed for repair or service, and show the cases booked in it. | AHI 4.2.1.2 |
|  | Mark a case "anesthesiologist to give" so it is not given to a nurse anesthetist by mistake, and remind the anesthesiologist when the patient is called to theater. | Elevate exploratory work |
|  | Warn when a case marked for the anesthesiologist is listed on a day she is off. | Elevate exploratory work |
|  | Show theater the store's stock of each implant before the operation is booked. | Elevate exploratory work |
|  | Book theater time for a surgical camp. | Elevate exploratory work |
|  | Check each camp patient against a list of what must be ready, and show what is missing. | Elevate exploratory work |
| Keep the waiting list | Add a patient to the surgical waiting list with the date added and the priority, and show the list by procedure with how long patients have waited. | FHIR ServiceRequest |
| Plan the list | Suggest placing contaminated cases last on the list, and record the cleaning of the room after them. | Elevate exploratory work |
| Prepare for surgery | Print fasting instructions for the ward and the family, in their language. | Elevate exploratory work |
| Prepare the patient | Show a pre-operation checklist that the ward or department completes and theater sees on one screen: consent, results, blood, allergies, fasting time and site marked. | Elevate exploratory work |
| Record the operation | Record for each operation the start and finish times, the room and table, the surgeon, the anesthetist, the anesthesia technique, the scrub and circulating nurses and the operation done, chosen from lists, linked to the request and stamped with who made each entry. | AHI 4.9.1; AHI 7.10.1; FHIR Procedure |
|  | Produce the theater register from the day's cases, with nothing typed twice. | Elevate exploratory work |
|  | Record a delay against a case, with a reason from a list. | Elevate exploratory work |
| Report theater activity | Count operations, emergencies, cancellations and their reasons (including anesthesia reasons) from the list and the register. | Elevate exploratory work |
|  | Show late starts and turnaround times between cases. | Elevate exploratory work |
|  | Show the day's delays, discrepancies and incidents. | Elevate exploratory work |
| Request theater | Let the surgeon request theater from the ward round or the emergency department, with the reason, the urgency and any conditions, including for an unidentified patient. | AHI 4.2.1.2; FHIR ServiceRequest |
| Work offline | Store today's list, each patient's record summary, the checklist, the counts, the theater register and the recovery record on the theater devices, so they work with no network. | Elevate exploratory work |

#### CC-PER-02 WHO Surgical Safety Checklist

*Sign in, time out, sign out. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Briefing | Show the briefing points for each case on one screen: allergies, blood available, special equipment and expected length. | Clinical standard: WHO Surgical Safety Checklist |
| Checklist rules | Allow "not applicable" for an item, with a reason, where the hospital allows it. | Elevate exploratory work |
|  | Add a late checklist item as a new entry with its time, never by changing an earlier one. | Elevate exploratory work |
| Count instruments and swabs | Record items added during the case (more swabs, more sutures) as new lines with their time, never by changing the first count. | Elevate exploratory work |
|  | Never let a count be edited after it is recorded: a recount or correction is a new entry, with its time and reason. | Elevate exploratory work |
|  | Show the running count by item with what is still out, so a missing item is clear at once and at the closing count. | Elevate exploratory work |
|  | Record an instrument removed from the field as part of the count, so the closing count still adds up. | Elevate exploratory work |
| Report compliance | Show checklist completion by item and by time of day, and which items are most often missed. | Clinical standard: WHO Surgical Safety Checklist |
| Sign in | Stop the sign in if any item is missing, and record who confirmed each item. | Clinical standard: WHO Surgical Safety Checklist |
|  | Record that the team briefing took place, and who attended. | Elevate exploratory work |
|  | Record that the site mark was seen after the skin was prepared, as a separate tick. | Clinical standard: WHO Surgical Safety Checklist |
|  | Show the consent, the site and side from the consent, the allergies and the fasting time on one screen, and record who confirmed each. | Clinical standard: WHO Surgical Safety Checklist |
| Sign out | Record the sign out with the specimen, the final count, any equipment problems and the instructions for the ward taken from the operation note. | Clinical standard: WHO Surgical Safety Checklist |
|  | Show what is still missing from the case record before sign out. | Elevate exploratory work |
|  | Refuse to complete the sign out while a count does not match, unless the surgeon records a reason. | Clinical standard: WHO Surgical Safety Checklist |
| Sterile field | Record a breach of the sterile field on the case record: what happened, what was done, and who saw it. | Elevate exploratory work |
|  | Count sterile-field breaches for the month without treating each one as an incident. | Elevate exploratory work |
| Time out | Show the time out as a short script the team reads, with the expected blood loss and the antibiotic time filled from the anesthesia record. | Clinical standard: WHO Surgical Safety Checklist |
|  | Show the time out with the X-ray and the side, and stop if the side does not match the consent. | Clinical standard: WHO Surgical Safety Checklist |
|  | Refuse to mark the time out complete before the patient's check is complete. | Clinical standard: WHO Surgical Safety Checklist |
|  | Use the checklist for each eye operation, with the eye and the lens checked against the plan, locked in the core. | Clinical standard: WHO Surgical Safety Checklist |
| Work offline | Keep the checklist, the counts and the theater register working on the device with no network. | Clinical standard: WHO Surgical Safety Checklist |

#### CC-PER-03 Anesthesia record

*Pre-operative assessment, intra-operative chart, recovery. Defaults: A — · B ◐ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Anesthesia machines | Record the anesthetist's daily pre-use check of each anesthesia machine by item, and raise a work order to biomedical engineering from a failed check. | Elevate exploratory work |
|  | Link the anesthesia machine used to the anesthesia record. | Elevate exploratory work |
| Difficult airway | Record the airway: the device, the size, the number of attempts and any difficulty, so a later anesthetist finds it. | Elevate exploratory work |
|  | Show a difficult airway alert at sign in and on the anesthesia record. | FHIR Flag |
|  | Print a difficult airway letter for the patient from the record. | Elevate exploratory work |
| Intra-operative chart | Record the anesthetist's name and the anesthesia technique chosen from lists, with the start and finish times, shared with theater's record of the operation. | AHI 7.10.1.2; AHI 7.10.1.3; AHI 7.10.1.7; AHI 7.10.1.8 |
|  | Record the induction, the airway, each drug and each event on a timeline, with the monitor's values. | AHI 7.10.1.14; FHIR Observation |
|  | Record each drug, dose, route and time with as few touches as possible, from a short list of theater drugs. | FHIR MedicationAdministration |
|  | Show ward medicines due during the operation from the patient's medication record, and record them as given in theater. | FHIR MedicationAdministration |
|  | Record blood loss as it is measured and fluids given, with running totals. | FHIR Observation |
|  | Show trends on the chart so a falling blood pressure is seen at once. | FHIR Observation |
|  | Let the anesthetist set target ranges for a patient (for example blood pressure), agreed with the surgeon where needed, show them on the chart and highlight values outside them. | FHIR Observation |
| Post-operative orders | Turn the anesthetist's post-operative orders and pain plan into orders that recovery and the ward can give from, with the dose, interval, limit and reasons. | FHIR MedicationRequest |
| Pre-anesthesia assessment | Record the pre-anesthesia assessment: airway, history, medicines, allergies, fasting, tests, physical status grade and the plan. | Elevate exploratory work |
|  | Let the anesthetist start a pre-anesthesia assessment on a temporary record, with "unknown" as a real answer for allergies and fasting, and keep it with the patient when the temporary record is merged. | Elevate exploratory work |
|  | Record the airway assessment in set fields (mouth opening, neck movement, the hospital's chosen airway grade) and the plan. | Elevate exploratory work |
|  | Record the anesthesia plan: type of anesthesia, airway plan and the reason for a rapid sequence induction. | Elevate exploratory work |
|  | Show the results the anesthetist needs (hemoglobin, glucose, kidney tests) next to the assessment. | Elevate exploratory work |
|  | Record the physical status grade with the reasons, and the patient's agreement to the anesthetic, with the language used and who was present. | FHIR Consent |
|  | Record the patient's risk factors for the operation (for example a full stomach or a head injury) where the surgeon and theater team see them too. | AHI 7.10.1.11 |
|  | Let the anesthesiologist mark a case "not fit yet" with the reason, send a referral, and tell the surgeon and the waiting list. | Elevate exploratory work |
|  | Let the surgeon ask the anesthetist for a review, with the case attached. | Elevate exploratory work |
| Pre-operative assessment | Show results with their units and dates next to the pre-operative assessment, and flag a value outside the range the hospital sets for surgery. | Elevate exploratory work |
| Record anesthesia | Record who was present at induction and in what role (giving, supervising, standing by), and when each person left. | Elevate exploratory work |
|  | Take vital signs from the monitor into the anesthesia record where the monitor allows, and let the anesthetist enter them by hand where it does not. | FHIR Observation |
|  | Record the patient's agreement to the anesthetic, separately or as part of the surgical consent. | FHIR Consent |
| Recovery handover | Show the anesthesia record's summary as a handover: technique, drugs, fluids, blood loss, problems and the plan for pain. | Elevate exploratory work |
| Report anesthesia activity | Count anesthetics by type and grade, and complications from the record (low blood pressure, difficult airway, reintubation, unplanned unit stay, return to theater). | Elevate exploratory work |
| Supervise anesthesia | Show the supervising anesthesiologist the coming cases with each nurse anesthetist's assessment, review status, grade, alerts, plan and assigned anesthetist, including which patients on the next day's list still need a review. | Elevate exploratory work |
|  | Let the supervising anesthesiologist mark a plan as reviewed or add a comment, without changing what the nurse anesthetist wrote. | Elevate exploratory work |
|  | Record advice from the supervising anesthesiologist on the anesthesia record: who gave it, when, and by phone or in person. | Elevate exploratory work |
|  | Record what each nurse anesthetist may do alone, and warn when a case falls outside it. | Elevate exploratory work |
|  | Show a consulted anesthesiologist the live chart of a case on her phone. | Elevate exploratory work |
|  | Let a second anesthetist be called in and see the cases waiting. | Elevate exploratory work |

#### CC-PER-04 Recovery room

*Post-anesthesia observations and discharge criteria. Defaults: A — · B ◐ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Discharge from recovery | Score the hospital's chosen discharge criteria from the recorded observations, and record who decided the patient could leave. | Elevate exploratory work |
|  | Let a patient leave recovery when a criterion is judged against the patient's own baseline, with the reason and who decided. | Elevate exploratory work |
| Hand over to the ward | Send the anesthetist's call criteria with the patient to the ward and to the doctor on call. | Elevate exploratory work |
|  | Send the recovery summary to the ward with the patient: anesthetic, operation note, observations, pain, drugs given in recovery, the surgeon's and anesthetist's orders and what to watch. | Elevate exploratory work |
|  | Print a recovery summary for the ward from the device when the ward cannot see it. | Elevate exploratory work |
| Observe | Record recovery observations and pain scores. | FHIR Observation |
|  | Record oxygen with its flow and unit. | FHIR Observation |
|  | Record neurological observations in recovery as well as vital signs. | FHIR Observation |
|  | Record how far a spinal anesthetic has worn off, for example whether the patient can lift the knees. | FHIR Observation |
|  | Record agitation on waking as an event, for the anesthesia audit. | Elevate exploratory work |
|  | Let recovery give ward medicines when a patient waits, from the same medication record. | FHIR MedicationAdministration |
|  | Show controlled drugs given in recovery against the register, by patient. | Law: controlled drugs |
| Prepare the bays | Record each recovery bay's check by item, with who checked and when. | Elevate exploratory work |
| Receive from theater | Hand the patient to the recovery room with the anesthesia record and the surgeon's instructions, without retyping. | Elevate exploratory work |
|  | Show recovery the day's theater list, so it knows who is coming and when. | Elevate exploratory work |
| Report recovery activity | Count from the recovery record: time in recovery, pain on arrival and on leaving, temperature, escalations, and waits for a porter or a bed. | Elevate exploratory work |
| Waiting for a bed | Show patients waiting in recovery for a bed, and for how long. | Elevate exploratory work |

### 9. Maternal and child health


#### CC-MCH-01 Antenatal care

*Visits, risk screening, ultrasound, education. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Flag danger signs | Flag danger signs in pregnancy from the readings and answers, show what the national guideline advises, and block closing the visit until an action is recorded. | Elevate exploratory work |
| Prepare for birth | Record the birth companion and the mother's wishes for the birth. | Elevate exploratory work |
| Report antenatal coverage | Count antenatal contacts per woman, linked to her delivery, against the national target. | Elevate exploratory work |
|  | Show on a map where women with few antenatal contacts live. | Elevate exploratory work |
| Report ultrasounds | Hide the baby's sex in the report where the country or hospital rule says so. | Law: prenatal sex determination |
| Run antenatal visits | Open an antenatal record with the due date, risk screening and the national schedule of contacts. | FHIR EpisodeOfCare |
|  | Record the first-visit tests, done in the clinic as rapid tests, with their results on the antenatal record. | FHIR Observation |
|  | Book the next contact and print or fill in the woman's own antenatal booklet. | FHIR Appointment |
|  | Let the midwife add visits recorded only in the paper booklet, marked as copied from paper. | Elevate exploratory work |
| Share the antenatal record | Show on any screen that the patient is pregnant, and the week of pregnancy, from the antenatal record. | Elevate exploratory work |
|  | Mark findings the referring clinic must act on, show them on the antenatal record, and send the clinic a short reply. | Elevate exploratory work |

#### CC-MCH-02 Labor and delivery

*Labor board, partograph, delivery record. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Admit in labor | Show the labor ward the summary it needs: blood group, last hemoglobin, test results it may see, risk factors and the due date. | Elevate exploratory work |
| Admit to the labor ward | Send a woman in labor from triage to the labor ward rather than the emergency queue, with the triage recorded, and tell the labor ward she is coming. | Elevate exploratory work |
|  | Make the woman's antenatal and triage records available on the labor ward as soon as she arrives, so nothing is asked twice or retyped. | Elevate exploratory work |
| Care after a stillbirth | Record a stillbirth with its type and known causes, and keep the baby's name if the parents give one. | Elevate exploratory work |
|  | Follow the country pack's rules for registering and notifying stillbirths, which differ from other deaths. | Law: birth and death registration |
|  | Mark the mother's record so no one congratulates her or sends her baby reminders. | FHIR Flag |
| Chart labor | Admit the woman to the labor ward and start the partograph from the admission examination. | Clinical standard: partograph |
|  | Show the partograph as the paper form looks, with the alert and action lines, filled in from the midwife's entries. | AHI 7.4.1; Clinical standard: partograph |
|  | Warn when the cervical dilation crosses the alert line or the baby's heart rate is outside the normal range. | Clinical standard: partograph |
|  | Give the obstetrician a note in the same maternity record the midwife uses, not a separate form. | AHI 7.6.1 |
|  | Keep the partograph, medicine records and observations working on the device with no network. | Elevate exploratory work |
| Delivery record | Record oxytocin given at the birth, with the time, as a medicine given. | FHIR MedicationAdministration |
| Labor board | Remind the midwife on one screen when the next check is due for each woman. | Elevate exploratory work |
| Prepare the labor ward | Give a start-of-shift checklist for the labor ward's emergency trays, signed by the midwife. | Elevate exploratory work |
| Record obstetric emergencies | Offer the hospital's bleeding steps on one screen when heavy bleeding is recorded, with each step ticked and timed, and keep the steps in the delivery record. | AHI 4.9.1 |
|  | Let one person record the times while others act, and add estimated or weighed blood loss as it rises. | Elevate exploratory work |
|  | Let the midwife record events afterward with the time they happened, marked as recorded late. | Elevate exploratory work |
| Record the birth | Record the birth in a few taps: time, sex, mode of birth, Apgar scores, weight and the third stage. | FHIR Observation; Clinical standard: Apgar |
|  | Close the partograph and start the immediate postnatal observations for mother and baby. | Elevate exploratory work |
|  | Fill the delivery register from the delivery records, so nothing is written twice. | Elevate exploratory work |
| Record the delivery | Alert the doctor and a second midwife at once from the ward. | FHIR Communication |
|  | Record each placenta: from whom, the family's choice and where it went, respecting the family's wishes. | Elevate exploratory work |
| Register and notify births | Show the shift's births with outstanding tasks, such as a baby not yet registered or a notification not yet printed, before the shift ends. | Law: birth and death registration |
|  | List births and deaths not yet notified, and those notified with the date. | Law: birth and death registration |
| Run the labor board | Show a labor board with each woman, where she is, her stage of labor, her risks and what is due next. | AHI 7.4.1 |
|  | Show the midwife everything due in the next hour across all her patients. | FHIR Task |
|  | Show the nurse in charge the ratio of midwives to women in labor, so a shortage is seen. | Elevate exploratory work |
|  | Give a handover summary for each woman and each baby, drawn from the record, that the midwife can add to. | Elevate exploratory work |

#### CC-MCH-03 Postnatal care

*Mother and baby checks, family planning. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Discharge mother and baby | Show a postnatal discharge checklist for mother and baby together. | Elevate exploratory work |
|  | Show the ward when the bill is settled, without ever holding the mother and baby for it. | Elevate exploratory work |
| Family planning | Show the last family planning visit, the method and the date the next is due. | Elevate exploratory work |
|  | Record family planning counseling and the method chosen on the mother's record, kept private to her. | Elevate exploratory work |
|  | Show the family planning method, when the next dose is due, and when the woman is late. | Elevate exploratory work |
|  | Show family planning stock, and record a method wanted but not available. | Elevate exploratory work |
|  | Keep a young person's reproductive health visit confidential: not shown to family members and not on any family-linked summary. | Elevate exploratory work |
|  | Keep a list of women waiting for a contraceptive method, and call them when stock arrives. | Elevate exploratory work |
|  | Prompt a pregnancy test when a woman comes late for her contraceptive method. | Elevate exploratory work |
| Teach mothers | Print or show the danger signs in the mother's language. | Elevate exploratory work |
|  | Record the teaching given, with the mother's show-back. | Elevate exploratory work |

#### CC-MCH-04 Newborn and neonatal care

*Newborn registration, neonatal unit charting, kangaroo care. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Care for the newborn | Show the newborn's first-day checklist: vitamin K, eye care, examination, first feed and birth vaccines. | Elevate exploratory work |
| Newborn registration | Show the front desk which newborns still need registration details, and which birth notifications are due. | Law: birth and death registration |
| Register the newborn | Link a newborn to the mother's cover, and remind the family to register the baby with the fund. | FHIR Coverage |
|  | Print matching identity bands for mother and baby, with both names and the time of birth. | Elevate exploratory work |
|  | Let a baby's name be added after the birth notification, and print a correction if the country requires one. | Law: birth and death registration |

#### CC-MCH-05 Pediatrics and growth

*WHO growth charts, nutrition screening (MUAC), milestones. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Follow up children | Set a follow-up date for a child from the schedule, remind the clinic of children due for nutrition follow-up, and show those who did not come. | FHIR Appointment |
| Measure growth | Record a weight with its date and how it was measured, calculate weight-for-length, and plot both on the WHO growth chart with the MUAC band. | AHI 5.4.1.6; FHIR Observation; Clinical standard: WHO child growth standards |
|  | Warn on the growth chart when weight has stopped rising or crosses a line. | Clinical standard: WHO child growth standards |
|  | Accept an estimated weight, mark it as estimated on every screen and on the handover, and remind staff to weigh the child. | Elevate exploratory work |
|  | Show which children on the ward are due to be weighed. | Elevate exploratory work |
| Nutrition programs | Enroll a child in a feeding program, with the food supplies given from program stock. | Elevate exploratory work |
| Report nutrition outcomes | Show outcomes for malnourished children: weight gain per day, length of stay, and whether they recovered. | Elevate exploratory work |
| Screen nutrition | Classify MUAC by the national cut-offs, and suggest the next step. | FHIR Observation |
| Treat malnutrition | Show the weight gain or loss since the last weight, in grams per kilogram per day for a malnourished child. | Elevate exploratory work |
|  | Recalculate feed volumes from the new weight and show them to the dietitian and the nurse. | FHIR NutritionOrder |

#### CC-MCH-06 Immunization

*National schedule, reminders, reports. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Follow the schedule | Show a child's vaccines against the national schedule, with what is overdue. | AHI 4.5.3.5; FHIR Immunization |  |
|  | Add missed vaccines to the follow-up list automatically, by the national schedule from the country pack. | Elevate exploratory work |  |
| Immunization reports | Calculate immunization coverage and drop-out rates for the clinic's catchment population. | Elevate exploratory work |  |
| Keep the cold chain | Record the vaccine fridge temperature twice a day, with a warning outside 2 to 8 °C. | Elevate exploratory work |  |
|  | Record a cold chain break, the advice received, and the decision for each batch. | Elevate exploratory work |  |
| Manage vaccine stock | Apply each vaccine's open-vial rule from the country pack, compare doses given with vials opened, and record vials discarded with the reason. | Elevate exploratory work |  |
| Newborn vaccines | Start the baby's schedule from the birth doses recorded on the labor ward, show them to the maternal and child health clinic, flag any missing, and book the first clinic visit. | AHI 4.5.3.5; FHIR Immunization |  |
| Record a dose | Record a vaccine given on the ward on the child's immunization record and in the national report. | FHIR Immunization |  |
| Record vaccines | Record each vaccine given and recalculate the child's schedule from the dose actually given. | FHIR Immunization |  |
|  | Record each vaccine with its batch and expiry, and refuse an expired batch. | FHIR Immunization |  |
|  | Record the birth vaccines on the baby's record from the national schedule, ready for the child health clinic. | FHIR Immunization |  |
|  | Record a vaccine that was due but not given, with a neutral reason (postponed for illness, refused, out of stock), and set a new due date; never record religious reasons beyond "refused" or use refusals as a measure. | FHIR Immunization |  |
|  | Record vaccines given elsewhere from the patient's booklet, marked as "from the card". | AHI 4.5.3.5; FHIR Immunization | History includes doses from before go-live and from elsewhere. |
|  | Record each dose with batch number and expiry, scanned or picked from the batches in the fridge, and the injection site. | FHIR Immunization; Clinical standard: GS1 barcodes |  |
|  | Record vaccines given at another hospital from the patient's booklet, with where and when. | FHIR Immunization |  |
| Track the schedule | Show each child's vaccines from the immunization record against the national schedule, including those given at the hospital or its dispensaries, with any due, overdue or missed, even if the card is lost. | AHI 4.5.3.5; FHIR Immunization |  |
|  | Show the vaccine history with the rest of the medical history to every clinician, not only in the immunization clinic, so a missed dose is noticed at any visit. | AHI 4.5.3.5; FHIR Immunization |  |
|  | Remind the ward to give due vaccines before discharge, when the child is well enough. | Elevate exploratory work |  |
|  | Show tomorrow's expected visits from the schedule. | Elevate exploratory work |  |
| Work offline | Keep immunization, growth and antenatal visits working offline, including the schedule and the batch list. | Elevate exploratory work |  |
|  | Count doses on the device and add them to the clinic's tally when the network returns. | Elevate exploratory work |  |

### 10. Specialty care


#### CC-SPC-01 Specialty clinics

*Dental, eye care, physiotherapy, mental health, dialysis sessions. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Review in clinic | Show the clinic the operation note, the implants and the latest X-rays together. | Elevate exploratory work |
| Session safety | Show the latest observations and early warning score before a treatment session, and warn if they are out of range. | FHIR Observation |

#### CC-SPC-02 Dental care

*Dental chart, procedures and dental imaging. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Chart | Chart the state of each tooth and each surface by FDI number, and keep the history of what was found, planned and done, and when. | Clinical standard: FDI tooth numbering | — ● ● ● ● |
|  | Record the diagnosis as text and code, linked to the tooth. | AHI 4.5.9; FHIR Condition | — ● ● ● ● |
| Dental chart | Show the dental chart with tooth numbers, the X-ray of that tooth and the planned procedure on the same screen. | Elevate exploratory work |  |
| Dental procedures | Record each dental procedure with its name and code, the plan or order it came from, when it was done, remarks and who did it, stamped by the system. | AHI 4.5.11; AHI 4.9.1; FHIR Procedure |  |
| Image teeth | Save dental X-ray images on the clinic computer, and attach them to the record when the network returns. | Elevate exploratory work |  |
| Laboratory work | Record work sent to an outside dental laboratory, with what was sent, when it is due back, and its cost. | Elevate exploratory work | — ○ ● ● ● |
| Outreach | Run school screening offline, with consent through the school, and expect referred children at the clinic. | Elevate exploratory work | ○ ● ● ● ● |
| Plan and pay | Hold a treatment plan over several visits, with what is done and what is left. | FHIR CarePlan | — ● ● ● ● |
|  | Price the plan, show what the insurer pays and what the patient pays, and print a quotation. | AHI 4.5.7.2 | — ● ● ● ● |
|  | Apply the hospital's free care rules, such as free dental care in pregnancy, and charge the care to the charity fund. | Elevate exploratory work | — ○ ● ● ● |
|  | Require pre-authorization before dentures or other work that needs the insurer's approval. | Elevate exploratory work | — ○ ● ● ● |
|  | Flag procedures not yet paid for, and pass them to billing. | Elevate exploratory work |  |
| Record dental care | Record dental procedures done outside the clinic, and their charges, on the right patient. | FHIR Procedure |  |
| Report | Produce the government oral health report, and the clinic's income and costs by payer. | Elevate exploratory work | — ● ● ● ● |
|  | Show the day's procedures and their charges, matched with payments. | Elevate exploratory work |  |
|  | List procedures with incomplete notes or charts. | Elevate exploratory work |  |
| Sterilize | Record sterilizer cycles with their readings and indicators, and trace each pack to the patients it was used on. | Elevate exploratory work | ○ ● ● ● ● |
|  | Hold a failed cycle and find every pack and patient it affects in minutes. | Elevate exploratory work | ○ ● ● ● ● |
| Treat | Record a procedure note with the code, tooth, materials, and the anesthetic given with its batch and number of cartridges. | AHI 4.5.11; FHIR Procedure | — ● ● ● ● |
|  | Ask for a short check before an extraction (patient, tooth number, side, confirmed with the patient), and refuse to record the procedure until it is done; the check is locked in the core. | Elevate exploratory work | ● ● ● ● ● |
|  | Calculate the maximum local anesthetic for a child's weight, in cartridges, with a warning. | Elevate exploratory work | ● ● ● ● ● |
|  | Highlight blood thinners and heart valve conditions, with guideline checks such as INR. | Elevate exploratory work | — ● ● ● ● |
|  | Show danger signs of a spreading infection, with a prompt to admit. | Elevate exploratory work | ● ● ● ● ● |
|  | Let a senior countersign a plan or procedure where the hospital requires it. | FHIR Provenance | — ○ ● ● ● |
|  | Record a referral that names a different tooth as a near miss. | FHIR AdverseEvent | — ● ● ● ● |
| Treat safely | Show the patient's medicines and allergies before any dental procedure, highlighting blood thinners and heart valve conditions. | AHI 4.5.3.3; AHI 4.5.3.4 |  |
|  | Prompt for the danger signs of a spreading dental infection, and suggest admission when they are present. | Elevate exploratory work |  |
|  | Show the maximum safe dose of local anesthetic for a child's weight, in cartridges, and warn before it is exceeded. | Elevate exploratory work |  |
| Work offline | Keep the dental chart, notes and procedures working offline. | Elevate exploratory work |  |
| X-rays | Ask about pregnancy before a dental X-ray for women of childbearing age and record the answer, keep an exposure register, and show when the X-ray unit's license and safety check are due. | Law: radiation safety | — ● ● ● ● |

#### CC-SPC-03 Eye care

*Eye examinations, refraction, cataract surgery and eye camps. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change | A to E |
|---|---|---|---|---|
| Cataract surgery | Record the eye measurements from the device, and calculate the lens power with the formula the surgeon chooses, with re-measure checks. | FHIR DeviceRequest |  | — ○ ● ● ● |
|  | Record a substitute lens with its predicted refraction. | FHIR DeviceRequest |  | — ○ ● ● ● |
|  | Check fitness for surgery against blood pressure and glucose limits, with a recheck. | Elevate exploratory work |  | — ● ● ● ● |
|  | Run a time out that checks the eye and the lens, locked in the core. | Clinical standard: WHO Surgical Safety Checklist |  | — ● ● ● ● |
|  | Record the operation note in under a minute, with complications recorded so they are counted and fed to the incident register. | FHIR Procedure |  | — ● ● ● ● |
|  | Record the operation and any postponements, with reasons. | FHIR Procedure |  |  |
|  | Show the operation on the patient's record: date, eye, surgeon, lens, and the camp it was part of. | AHI 4.5.3.8; FHIR Procedure |  |  |
|  | Record the day-1 check and the vision at four weeks, linked to the operation and the surgeon, with the WHO cause of a poor result. | FHIR Observation |  | — ● ● ● ● |
|  | Record a possible infection after surgery, linked to the operation, so infection rates per camp are counted. | Elevate exploratory work |  |  |
| Cataract waiting list | Keep a waiting list for eye surgery by eye, with the date added and the vision. | Elevate exploratory work |  |  |
| Examine eyes | Record with one tick whether the pupils were dilated. | AHI 7.7.1.2 |  |  |
|  | Store photographs from the eye camera on the patient's record, labeled by eye and date. | FHIR DocumentReference |  |  |
|  | Hold the country's vision standards for driving licenses in the country pack, and show whether the patient meets them. | Law: driver vision standards |  |  |
| Minor procedures and certificates | Record a minor eye procedure and its charge. | AHI 4.9.1; FHIR Procedure |  |  |
|  | Record a refused certificate and the reason. | Elevate exploratory work |  |  |
| Optical shop | Compare the lens powers needed with lens stock, by power. | Elevate exploratory work |  |  |
|  | Sell ready-made glasses from the optical shop's stock, with a receipt. | Elevate exploratory work |  |  |
|  | Report the optical shop's income, costs and stock. | Elevate exploratory work |  |  |
| Outreach | Run eye camps: screen offline, book patients for surgery onto a camp list with the eye to operate on and the lens power, and plan transport and theater days. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Follow up camp patients by phone at four weeks. | Elevate exploratory work |  | — ○ ● ● ● |
| Refraction and glasses | Record the spectacle prescription for each eye in the standard format (sphere, cylinder, axis, add). | FHIR VisionPrescription |  | ○ ● ● ● ● |
|  | Require cycloplegia for children, and refer when best corrected vision is poor. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Give ready-made reading glasses at camps. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Take optical shop orders (lenses, frame, pupil distance, laboratory, ready date), take a deposit, and tell the patient when the glasses arrive. | Elevate exploratory work |  | — ○ ● ● ● |
| Report | Report cataract outcomes by camp and surgeon against the WHO targets, with volumes and the complication rate. | Elevate exploratory work |  | — ● ● ● ● |
|  | Show the day's counts by type of visit, procedure and glasses. | Elevate exploratory work |  |  |
| Retina | Record retinal photos and scans by eye, and grade diabetic eye disease on the national or WHO scale, with the referral time and next screening date. | Elevate exploratory work |  | — ○ ● ● ● |
|  | Record laser sessions, with totals by eye. | FHIR Procedure |  | — — ○ ● ● |
|  | Record injections into the eye with a checklist, and treat-and-extend intervals. | FHIR Procedure |  | — — ○ ● ● |
| Run eye camps | Keep the eye clinic's records, images and camp list working offline. | Elevate exploratory work |  |  |
| Test vision and pressure | Record vision for each eye before any treatment, presenting and with pinhole, with or without glasses, show the WHO vision category, and prompt if it is missing. | FHIR Observation; Clinical standard: WHO vision categories |  | ● ● ● ● ● |
|  | Record eye pressure for each eye, flagged above the hospital's limit. | FHIR Observation |  | ○ ● ● ● ● |
|  | Show pressure and vision for each eye over time, as a trend. | Elevate exploratory work |  |  |
|  | Treat an eye emergency first: irrigate a chemical injury until the pH is normal, before registration, on a temporary record joined later. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Mark where an eye injury is on a simple eye drawing, drawn on screen or scanned. | AHI 7.7.1.1 | The eye drawing can be made on screen as well as scanned. |  |
| Treat eyes | Give each patient a printed plan for their eye drops in their language. | Elevate exploratory work |  |  |

#### CC-SPC-04 Cardiology

*Cardiac assessments, procedures and follow-up. Defaults: A — · B ○ · C ● · D ● · E ●.*

No features drafted yet.


#### CC-SPC-05 Oncology

*Cancer care plans, chemotherapy protocols and treatment cycles. Defaults: A — · B — · C ○ · D ● · E ●.*

No features drafted yet.


#### CC-SPC-06 Dialysis

*Dialysis schedules, sessions, machines and monitoring. Defaults: A — · B — · C ○ · D ● · E ●.*

No features drafted yet.


### 11. Behavioral and mental health


#### CC-MHL-01 Mental health screening

*Standard screening questionnaires for depression, anxiety and risk of self-harm. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Assess risk | Record a risk assessment in a standard form, with the level of risk and the reasons. | FHIR QuestionnaireResponse |  |
|  | Send a positive answer on a self-harm question straight to the counselor as an urgent referral, the same day. | FHIR ServiceRequest |  |
| Protect mental health information | Restrict mental health answers and notes to the treating team, and log every look at them. | AHI 10.7.4; FHIR AuditEvent | Every look at the notes is logged, and the logging cannot be limited. |
|  | Keep the reason for close observation off staffing screens, so mental health details stay with the clinical team. | Elevate exploratory work |  |
| Screen for mental health | Offer standard questionnaires in the client's language, scored automatically, with the score trend over visits. | FHIR QuestionnaireResponse |  |
|  | Offer a short mental health screening with a clear next step, linked to the screening and counseling services for follow-up, and a warning if the patient talks of harming herself. | FHIR QuestionnaireResponse |  |
|  | Offer questionnaires made for adolescents, including substance use questions, and a risk assessment. | FHIR QuestionnaireResponse |  |

#### CC-MHL-02 Counseling

*Counseling sessions and treatment plans, with protected notes. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Caseload | Show each counselor their own caseload figures. | Elevate exploratory work |
| Hold sessions | Hold two parts for each session, protected notes and a short summary shared with the treating clinician, with the client's agreement to share recorded. | FHIR Consent |
|  | Show the counselor who has read each shared summary. | Elevate exploratory work |
|  | Link counseling to the postnatal record, so the clinic knows the mother was seen, without the details. | Elevate exploratory work |
|  | Keep the counselor's list, notes and questionnaires working with no network. | Elevate exploratory work |
| Manage referrals | Show the counselor her appointments and open referrals, with who referred, why and how urgent. | Elevate exploratory work |
|  | Show referrals that have waited longer than the hospital's target. | Elevate exploratory work |
|  | Send an urgent referral to counseling or social work with the reason and the risk in the restricted part of the record, visible to the counselor, and record a safety check that the patient is not left alone. | FHIR ServiceRequest |
|  | Record interim safety measures agreed by phone on the referring team's task list. | FHIR Task |
|  | Book the counselor's assessment wherever the patient will be, following the patient if she moves. | FHIR Appointment |
| Manage the caseload | Show the counselor's caseload: open clients, last contact, risk level, and anyone not seen for too long. | Elevate exploratory work |
| Plan for safety | Record a safety plan the client can take home: warning signs, who to call, and what to remove. | FHIR CarePlan |
|  | Share with the ward only the risk level and what staff should do, from the counselor's latest safety plan, and keep the counseling notes in the protected record. | Elevate exploratory work |
| Protect counseling | Record a minor's own agreement to counseling and the limits of confidentiality explained to her. | FHIR Consent |
|  | Let the counselor record a concern for the client's safety at home, with access limited like the notes. | Elevate exploratory work |
| Protect counseling records | Keep counseling for staff confidential, and not visible to human resources or managers. | Elevate exploratory work |

#### CC-MHL-03 Psychiatric care

*Outpatient and inpatient psychiatry, including legal forms for involuntary care. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Safety plan | Record a ward safety plan for a patient at risk (who stays with the patient, what was removed and where it is kept) and put its checks, for example every 15 minutes, on the ward task list. | FHIR CarePlan; FHIR Task |

#### CC-MHL-04 Substance use care

*Assessment, treatment and follow-up for alcohol, tobacco and drug use. Defaults: A ○ · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Screen and intervene | Record a substance use screening and a brief intervention, with the plan. | FHIR QuestionnaireResponse |
| Withdrawal care | Show ward nurses the signs of alcohol withdrawal to watch from the counselor's plan, without the session notes. | Elevate exploratory work |

### 12. Rehabilitation and allied health


#### CC-REH-01 Physiotherapy

*Assessments, treatment plans and sessions. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Assess | Show precautions from the operation note, such as weight-bearing and movements to avoid, at the top of the physiotherapy record, and warn if the weight-bearing instruction is missing. | Elevate exploratory work |
|  | Prompt the physiotherapist to ask about warning signs ("red flags") at each back pain session, from a short checklist. | Elevate exploratory work |
|  | Record assessments with standard measures, such as a stroke scale or a motor function score, so progress can be compared and shown as a trend. | AHI 7.8.1; FHIR Observation |
|  | Show results from other therapists, such as speech and language therapy, in the physiotherapy record. | Elevate exploratory work |
| Manage referrals | Show therapy referrals by ward and bed, new and ongoing, with the reason, who referred and when the patient was seen. | Elevate exploratory work |
|  | Link each session to the referral that asked for it, and stamp it with the time and who recorded it. | AHI 4.9.1 |
| Manage the caseload | Let the senior physiotherapist assign patients to staff, matched to what each is allowed to do. | Elevate exploratory work |
|  | Keep today's patients, with their recent sessions and plans, on the device before the day starts. | Elevate exploratory work |
| Physiotherapy record | Show neurological observations next to the physiotherapy record for a patient with a head injury. | Elevate exploratory work |
| Plan treatment | Record goals with a target date and the plan for each, and show progress against each goal. | FHIR CarePlan |
|  | Show the nurses' part of the therapy plan on the ward's task list, so it is done and recorded. | FHIR Task |
|  | Record that a patient must not walk without help, and show it on the ward's board and above the bed. | FHIR Flag |
| Record sessions | Record each session briefly: what was done, how far the patient walked and how they coped, or that it was stopped and why. | AHI 7.8.1 |
|  | Book the next visit to fit the family's travel. | FHIR Appointment |
|  | Let a therapy session be recorded offline and synced later with its true time, flag a possible duplicate after sync, and let the physiotherapist mark one entered in error with a reason, never deleting it. | Elevate exploratory work |
| Referrals | Show the surgeon's latest note and imaging result with the physiotherapy referral. | Elevate exploratory work |
| Report | Count the day's sessions by staff member, ward and type. | Elevate exploratory work |
| Teach the family | Build a home exercise program from a library of exercises with pictures, printed in the family's language. | Elevate exploratory work |
|  | Record whether the home program was followed, and change it. | Elevate exploratory work |
|  | Record teaching given to the family: what, to whom, and whether they could show it back. | Elevate exploratory work |

#### CC-REH-02 Occupational therapy

*Assessments, treatment plans and sessions. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Refer | Refer to occupational therapy from the physiotherapy record. | FHIR ServiceRequest |

#### CC-REH-03 Speech and language therapy

*Assessments, treatment plans and sessions. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Assess swallowing | Show the swallow assessment result to the dietitian and the kitchen as soon as it is signed. | Elevate exploratory work |

#### CC-REH-04 Respiratory therapy

*Ventilation, oxygen and respiratory treatments. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Respiratory treatment | Record peak flow with its unit before and after treatment, and show the change. | FHIR Observation |

#### CC-REH-05 Prosthetics and orthotics

*Fitting and follow-up of limbs, braces and aids. Defaults: A — · B — · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Issue aids | Record donated equipment given to a patient. | Elevate exploratory work |

### 13. Whole-person care


#### CC-WPC-01 Lifestyle medicine

*NEWSTART-based plans, group programs, outcome tracking. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Educate | Print education material in the patient's language. | Elevate exploratory work |
| Refer to the program | Record lifestyle advice and the referral to the lifestyle program. | FHIR ServiceRequest |
|  | Receive the doctor's referral into the lifestyle program, with the reason and the latest glucose results. | Elevate exploratory work |

#### CC-WPC-02 Chaplaincy and spiritual care

*Consent-based referrals, visits, spiritual-needs screening. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Communicate with staff | Let the chaplain post a notice to staff, without patient details. | Elevate exploratory work |  |
| Protect spiritual care notes | Keep the chaplain's notes private to the spiritual care team by default, and show the care team only that the chaplain visited, not what was said. | Elevate exploratory work |  |
|  | Keep counseling notes and chaplaincy notes apart, each visible only to its own service unless the patient agrees to share. | Elevate exploratory work |  |
|  | Let the care team see that a relative asked for a chaplain, without the reason for the patient's visit reaching the chaplain's list. | Elevate exploratory work |  |
|  | Keep chaplaincy notes as sensitive records, outside management reports. | Elevate exploratory work |  |
| Protect spiritual information | Never produce a list of patients by faith for people outside the care team, as spiritual information is sensitive. | Elevate exploratory work |  |
| Record visits | Let the chaplain record how a patient who cannot speak communicated agreement. | FHIR Consent |  |
|  | Let the chaplain add a short message for the nurses that the patient agreed to share. | Elevate exploratory work |  |
|  | Let the chaplain add a family follow-up, even when the patient has died. | Elevate exploratory work |  |
|  | Keep the chaplain's list and notes on the phone with no network, and sync them later. | Elevate exploratory work |  |
| Refer to chaplaincy | Let any nurse refer a patient to chaplaincy from the bedside with the patient's agreement recorded, and let the patient withdraw it at any time, stopping further referrals unless they ask again. | FHIR Consent |  |
|  | Let the chaplain hand over a referral to another member of the chaplaincy team, with access only while they hold it. | Elevate exploratory work |  |
| Refer to faith leaders | Keep a list of local faith leaders of different faiths, with contact details. | Elevate exploratory work |  |
|  | Record a referral to a faith leader outside the hospital, of any faith, at the patient's request. | Elevate exploratory work |  |
| Refer to spiritual care | Accept a spiritual care referral only with the patient's own consent, note but do not act on a relative's request, and record the chaplain's visit. | FHIR Consent |  |
|  | Let the ward or the doctor call the chaplain from the record, from any ward, with the request recorded, so a referral is made and closed within minutes. | Elevate exploratory work |  |
|  | Mark urgent referrals, and send them to the chaplain's phone at once. | Elevate exploratory work |  |
|  | Offer spiritual care and counseling as the family wishes, without recording it as a measure of anything. | Elevate exploratory work |  |
| Refer to the chaplain | Offer a "refer to chaplain" action with the patient's consent, so staff do not write requests in open notes. | FHIR Consent | ○ ● ● ● ● |
| Report spiritual care | Report spiritual care as a service offered: referrals, visits, response times and declined visits. | Elevate exploratory work |  |
| Respect faith | Never record who attends devotions or treat attendance as a measure of anything. | Elevate exploratory work |  |
| Visit | Let the chaplain write a short note on a phone, with the referral, consent and visit shown on the patient's record and the note restricted to the chaplaincy team by default. | Elevate exploratory work |  |
| Visit notes | Restrict chaplain visit notes to chaplains. | Elevate exploratory work | ○ ● ● ● ● |
|  | Show the chaplain that a patient is going to theater, and when, without the clinical details. | Elevate exploratory work |  |
| Work the chaplain's list | List referrals from every ward, with the patient's agreement shown on each. | Elevate exploratory work |  |
|  | Show the chaplain the day's visits, declined visits and open referrals. | Elevate exploratory work |  |
|  | Record that a visit was declined, without a reason, close the referral, and never count declined visits against the patient or the ward. | Elevate exploratory work |  |
|  | Record a family follow-up with a date on the chaplain's list, and close it with a short restricted note. | Elevate exploratory work |  |

#### CC-WPC-03 Social work and charity assessment

*Means testing and assessment for charity care. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Assess for charity | Print a short letter of the decision for the patient. | Elevate exploratory work |
| Assess for charity care | Provide one short charity assessment form, the same for every patient, that suggests one of the hospital's bands from the answers, which the social worker can change with a reason. | Elevate exploratory work |
|  | Use social needs answers for a charity assessment only with the patient's agreement. | FHIR Consent |
|  | Record that a patient cannot pay without stopping their care, and pass it to the social worker and billing. | Elevate exploratory work |
|  | Show the social worker the bill at discharge: the insurer's share, the family's share and what is paid. | Elevate exploratory work |
|  | Let the social worker attach an assessment or a short supporting note to an account, for the approver to see. | Elevate exploratory work |
|  | Keep the family's financial details and ability to pay visible only to social work and billing, never on clinical screens. | Elevate exploratory work |
| Hold family meetings | Show the social worker's plan for a family meeting, and record who attended and what was agreed in the restricted record. | Elevate exploratory work |
|  | Let the social worker invite another professional to a meeting, sharing only what they need. | Elevate exploratory work |
| Manage referrals | Show referrals from any ward, the emergency department and billing in one list, with who referred, why and how urgent, and children at risk always first. | Elevate exploratory work |
|  | Let staff refer a patient or family to the social worker from the ward or the triage screen, and show the outcome when the social worker closes the referral. | FHIR ServiceRequest |
|  | Tell the social worker and the counselor of an urgent case by morning, without sending the details by text message. | Elevate exploratory work |
|  | Let the chaplain hand a family to the social worker, with the family's agreement, without passing on spiritual care notes. | Elevate exploratory work |
| Protect children | Offer a child protection checklist from the country pack, with what must be reported and to whom. | Law: child protection reporting |
|  | Record a decision not to report a child protection concern, with the reason, as carefully as a decision to report. | Law: child protection reporting |
|  | Record a request to remove a child against medical advice, and what was said and decided. | Elevate exploratory work |
|  | Record a safety plan on the restricted record, visible to the ward staff caring for the patient. | Elevate exploratory work |
|  | Show staff caring for a child who the guardian is, and any note from the social worker about the family. | FHIR RelatedPerson |
| Record social work actions | Give the social worker's actions, such as paying school fees, their own record with only what she needs. | Elevate exploratory work |
|  | Let the social worker contact a dispensary run by the hospital, and record what was agreed. | Elevate exploratory work |
| Report | Show the social worker the day's cases, decisions and open cases. | Elevate exploratory work |
| Screen social needs | Offer one short screening form for social needs (food, water, housing, money, transport, safety) from the country pack, and send the answers to the social worker at the next sync. | FHIR QuestionnaireResponse |
|  | Record each need found on the patient's problem list, coded by its domain, seen by the care team and social work but never by billing or on lists. | FHIR Condition |
|  | Show at the next screening whether each need is still there, and whether each referral helped. | Elevate exploratory work |

## Domain 3: Clinical Ancillary Services


### 14. Diagnostics


#### AS-DXS-01 Laboratory

*Specimens, worklists, results, verification, LOINC codes. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change | A to E |
|---|---|---|---|---|
| Charge | Create the test charge when the test is ordered or done, as the hospital sets. | Elevate exploratory work |  | ● ● ● ● ● |
| Collect specimens | Show the laboratory the collection details (site, time, any drip) that help judge a sample. | FHIR Specimen |  |  |
|  | Print barcode specimen labels. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Give each specimen an accession number, and record who collected it and when. | AHI 4.8.2; FHIR Specimen |  | ◐ ● ● ● ● |
|  | Let a department send laboratory and blood requests, with the sample labels printed at the bedside. | FHIR ServiceRequest; FHIR Specimen |  |  |
|  | Never let a label be added in the laboratory to a tube that arrived without one, as a rule locked in the core. | Elevate exploratory work |  |  |
|  | Reject a specimen with a reason from a short list (unlabeled, hemolyzed, clotted, too little), send the ward a request to collect again, keep the rejected specimen on the record, and count rejections by ward. | FHIR Specimen; FHIR Task |  | ○ ● ● ● ● |
|  | Show the safety precautions for a specimen from a patient in isolation. | Elevate exploratory work |  |  |
|  | Record a specimen kept for a later batch, where it is stored and when the batch will run. | FHIR Specimen |  |  |
| Critical results | Flag a critical result as soon as it is entered, before verification is finished, and require the critical call to be recorded. | Elevate exploratory work |  |  |
| Hand over | Show the night's work: tests done, critical results and who was told, and requests still open. | Elevate exploratory work |  |  |
| Hand over the bench | Give the technician a handover list of tests waiting, samples kept for a batch, recollections not received and maintenance due. | Elevate exploratory work |  |  |
| Label specimens | Print a specimen label at the bedside or in the clinic from the order, with two patient identifiers, and show the lab that the sample is on its way. | AHI 4.8.3.1; AHI 6.1.2.1; FHIR Specimen |  |  |
|  | Put the patient number and the accession number in a barcode on each label, where the hospital has label printers. | AHI 6.1.1; AHI 6.1.2.2 |  |  |
| Laboratory indicators | Show the laboratory's indicators to management: workload, turnaround, rejections and blood use. | Elevate exploratory work |  |  |
| Quality | Record each internal quality control run with its result and the reagent lot and controls behind it, and show whether it passed the hospital's rules. | Elevate exploratory work |  | ○ ○ ● ● ● |
|  | Hold results for a test until its control has passed, including controls on a new reagent lot, and show for each test whether today's control passed and why results are held. | Elevate exploratory work |  |  |
|  | Record external quality assessment results by test and technician, with the corrective action agreed. | Elevate exploratory work |  |  |
|  | Record fridge and incubator temperatures at the bench, with who recorded them. | Elevate exploratory work |  |  |
| Receive orders | Show each bench a worklist of ordered tests sorted by urgency, with urgent samples clearly marked, including what came in overnight and what is still waiting. | AHI 4.8.1.6; FHIR ServiceRequest |  | ● ● ● ● ● |
|  | Let lab staff enter a walk-in request from a paper slip, keeping the slip's number so it can be joined to the electronic order when that arrives. | FHIR ServiceRequest |  | ● ● ● ● ● |
| Receive specimens | Mark a specimen received with one scan, and show the technician any request whose sample has not arrived. | FHIR Specimen |  |  |
|  | Never allow a label to be added in the lab to a tube received without one; this is locked in the core. | Elevate exploratory work |  |  |
| Report | Send results to the ordering clinician and the patient's chart. | FHIR DiagnosticReport |  | ● ● ● ● ● |
|  | Show the reference range beside each result, to the laboratory and the clinician, and print it with the result. | AHI 4.8.6; AHI 6.1.4; FHIR Observation |  |  |
|  | Print a result slip for the patient. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Flag a notifiable result, and once verified send it to the clinician and to disease surveillance. | Law: notifiable diseases |  | ● ● ● ● ● |
|  | Record each request's ordered, collected, received and verified times, and report turnaround time and the day's workload by section. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Show the expected time for each result, so the clinic knows, for example, that a sputum result comes tomorrow. | Elevate exploratory work |  |  |
|  | Show the technician which routine samples are getting close to the clinic's expected time. | Elevate exploratory work |  |  |
| Send out tests | Record a sample sent to an outside or reference laboratory (what, when, with whom, and any referral form required), show it as waiting until the result returns, and link the result to it. | FHIR ServiceRequest; FHIR Specimen |  |  |
| Specimen collection | Give the collection window a list of patients waiting for samples (name, number, sex, age, ordering clinician, urgency, tests), showing who has paid but never holding back an emergency. | AHI 4.8.1; FHIR ServiceRequest | Emergencies never wait for payment. |  |
| Test and enter results | Let staff enter results by hand with units and reference ranges, storing every result with its unit and refusing a value without one, as a rule locked in the core. | FHIR Observation |  | ● ● ● ● ● |
|  | Let the technician pick the unit the machine reported, and show the result in the hospital's unit as well. | FHIR Observation |  |  |
|  | Flag abnormal results automatically, using reference ranges by age and sex. | FHIR Observation |  | ● ● ● ● ● |
|  | Flag a critical result as soon as it is entered, so the technician calls the verifier at once. | FHIR Observation |  |  |
|  | Warn before saving when a value is outside what is possible for the test. | Elevate exploratory work |  |  |
|  | Warn when a result has changed more than the hospital's limit since the last one, so the technician checks the sample. | Elevate exploratory work |  |  |
|  | Show the patient's previous result for the same test, with its date, beside the new one. | FHIR Observation |  |  |
|  | Show the analyzer's flags next to the result, and let the technician add a film comment before it goes for verification. | FHIR Observation |  |  |
|  | Let the technician enter a parasite count with its unit, and calculate the parasite density from the count. | FHIR Observation |  |  |
|  | Record a rerun on the same specimen and keep both results. | FHIR Observation |  |  |
|  | Record a batch run with each sample's result and the cartridge lot used. | FHIR Observation |  |  |
| Track reagents | Record each reagent lot when it is opened, with its expiry, linked to the runs that used it, and warn about an expired lot. | Elevate exploratory work |  |  |
| Track specimens | Show the laboratory that a patient's identity has changed since the sample was taken. | Elevate exploratory work |  |  |
| Verify and release | Let only a technician authorized for the test and section verify and release a result, and never one they entered themselves unless the hospital allows it. | AHI 4.8.7; FHIR DiagnosticReport |  | ○ ● ● ● ● |
|  | Show who entered and who verified each result, with the times. | FHIR DiagnosticReport |  |  |
|  | Keep the original when a result is corrected, alert the clinician, and count corrections made before and after verification. | FHIR DiagnosticReport |  | ● ● ● ● ● |
|  | Record each critical-value call (who phoned, who received, the read-back and the time), require acknowledgment, and show on the result that it was phoned and to whom. | FHIR Communication |  | ● ● ● ● ● |
| Work offline | Keep the laboratory's worklist, result entry and verification working with no network. | Elevate exploratory work |  |  |
|  | Print result slips during an outage, and record which results were printed or phoned so the ward can match them later. | Elevate exploratory work |  |  |
|  | Send held results when the network returns, in the order they were verified, showing results already phoned as phoned rather than as new alerts. | Elevate exploratory work |  |  |

#### AS-DXS-02 Lab analyzer interfaces

*Results straight from analyzers (HL7 v2, ASTM). Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Exchange with analyzers | Send a connected analyzer the tests ordered for each sample and take its results back directly, or let the technician key results in by hand. | AHI 4.8.4; AHI 4.8.5; AHI 6.1.3; FHIR Observation | — ○ ● ● ● |
|  | Queue results on an analyzer link while it is down, and send them in order when it recovers. | Elevate exploratory work |  |
| Monitor links | Show each analyzer link's state, and alert the laboratory and IT when results stop arriving. | Elevate exploratory work |  |
|  | Let the laboratory enter a result by hand when a link is down, checked by a second person. | Elevate exploratory work |  |
|  | Count results entered by hand and by interface, for each analyzer. | Elevate exploratory work |  |

#### AS-DXS-03 Microbiology

*Cultures, sensitivities, antimicrobial resistance reports. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Request cultures | Send a specimen to microbiology with the patient's current antibiotic. | FHIR Specimen |
| Resistance reports | Produce a summary of organisms and their antibiotic resistance, by ward and year, from the laboratory's results. | Elevate exploratory work |

#### AS-DXS-04 Blood bank and transfusion

*Donors, blood units, crossmatch, transfusion reactions. Defaults: A — · B ◐ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Group and crossmatch | Keep a group and save sample, and show how long it can be used. | FHIR Specimen |
|  | Record each blood group with the sample it came from, compare it with any earlier group on the record, stop issue if they differ, and require two matching groups before issue unless the clinician records an emergency. | FHIR Observation |
|  | Record the crossmatch result for each unit, and label the unit with the patient's two identifiers. | FHIR BiologicallyDerivedProduct |
|  | Show blood crossmatched under a temporary record as belonging to the merged patient and tell the laboratory to relabel it, never giving a unit whose label does not match the wristband (a check locked in the core). | FHIR BiologicallyDerivedProduct |
| Issue and transfuse | Check at issue, by scanning, that the unit, the patient and the request match, and refuse a mismatch. | Elevate exploratory work |
|  | Require a two-person bedside check of the unit against the patient before the transfusion is recorded as started, and never accept a student as second checker unless the hospital allows it. | Elevate exploratory work |
|  | Schedule transfusion observations automatically, and show the observations before and during the transfusion side by side. | FHIR Observation |
|  | Show a unit's whole path on one page (donation, tests, request, crossmatch, issue time, bedside check, start, observations, reaction and investigation), so questions such as how long the blood was out of the fridge are answered from the record. | Elevate exploratory work |
| Issue blood | Block issue of any blood unit until all its tests are recorded as negative; this is locked in the core. | Elevate exploratory work |
|  | Record when a blood unit left the fridge, who collected it and when it was started at the bedside, and warn the ward if it has been out too long to start. | Elevate exploratory work |
| Manage blood stock | Receive blood units into stock with their unit numbers, the time they left the blood center and arrived, and the arrival temperature, refusing with a reason any unit that arrived outside the safe range. | FHIR BiologicallyDerivedProduct |
|  | Show blood stock by group, with expiry dates and which units are reserved for whom, including to the supervisor during a major event. | FHIR BiologicallyDerivedProduct |
|  | Show reserved and unreserved units at a glance, and warn when unreserved stock falls below the hospital's minimum. | Elevate exploratory work |
|  | Record people who have offered to donate, and keep staff donors' results out of colleagues' view and out of their HR record, which shows only the time off. | Law: data protection |
| Manage donors | Record blood donors and their screening separately from their patient records, kept confidential. | Elevate exploratory work |
| Manage reactions | Record a suspected transfusion reaction: what was seen, the actions taken and the unit returned. | Elevate exploratory work |
|  | Start a transfusion reaction investigation from the ward's report, with the unit, the samples and the steps, marking the linked units and samples as urgent jobs. | FHIR Task |
|  | Link an incident report to the blood bank's reaction investigation and wait for its result. | FHIR AdverseEvent |
|  | Let the medical superintendent classify a reaction and its severity, and close the review with a signature. | Elevate exploratory work |
|  | Keep a transfusion reaction on the patient's record so future transfusions show it. | FHIR Flag |
| Request blood | Let the clinician request blood or an urgent crossmatch from the blood bank, including straight from the result screen. | FHIR ServiceRequest |
|  | Show the ward a blood request's progress and the patient's blood bank status (grouped, saved, crossmatched, issued), so nobody has to phone. | Elevate exploratory work |
|  | Record the patient's agreement to a blood transfusion, and who explained it. | FHIR Consent |
|  | Record a decision not to transfuse, with the reason, next to the blood that was available. | Elevate exploratory work |
| Reserve units | Show each ward and its clinicians the units held for their patients. | FHIR BiologicallyDerivedProduct |
|  | Let the blood bank ask a ward to release reserved units with a reason, record who agreed to the release, and warn if the patient's risk then changes. | Elevate exploratory work |
|  | Hold a crossmatched unit for a set time, then release it back to stock unless the hold is renewed. | Elevate exploratory work |
| Transfusion reactions | Send the conclusion of a transfusion reaction investigation to the doctor and the incident report, and quarantine any other units from the same donation. | Elevate exploratory work |

#### AS-DXS-05 Pathology

*Histology and cytology reports. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Request pathology | Print a specimen label with two identifiers from the patient's record, and create the pathology request. | FHIR ServiceRequest; FHIR Specimen |
|  | Print a specimen label with two identifiers, create the pathology request, and show when the laboratory received it. | FHIR ServiceRequest; FHIR Specimen |

#### AS-DXS-06 Radiology

*Worklists, structured reports. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Manage worklists | Show the on-call radiographer to the wards, and alert them when an urgent request arrives. | Elevate exploratory work |  |
| Perform examinations | Before an exposure, have the radiographer check the patient against the request with two identifiers and confirm the side, which the request shows clearly. | Elevate exploratory work |  |
|  | Ask the pregnancy question for women of child-bearing age before an exposure, and record the answer. | Law: radiation safety |  |
|  | Record each exposure's settings, the protection used and who took it (and the tooth for dental images), for the radiation authority's register. | FHIR ImagingStudy; Law: radiation safety |  |
|  | Record the daily equipment check, and warn when it has not been done. | Elevate exploratory work |  |
| Quality | Show the day's examinations by type, and report repeats by reason, radiographer and examination. | Elevate exploratory work |  |
| Report | Let the radiographer flag an urgent or unexpected finding to the clinician. | Elevate exploratory work |  |
|  | Keep a preliminary and a final report for each examination, written only by staff the hospital authorizes, with the author's name and qualification, including radiographers reporting ultrasound where allowed. | AHI 7.9.1; AHI 7.9.2; FHIR DiagnosticReport | Radiographers may write ultrasound reports where the hospital allows it. |
|  | Record ultrasound measurements in a structured form, with the expected size for the gestational dates. | AHI 7.9.3; FHIR Observation |  |
|  | Send the image and the radiographer's comment to the requesting clinician, marked as a comment rather than a report, and let the clinician record their own reading, kept separate from any later specialist report. | Elevate exploratory work |  |
|  | Show, for each image, who has looked at it and what they wrote: radiographer's comment, clinician's reading and radiologist's report. | Elevate exploratory work |  |
|  | Send the final report to the requesting doctor and the patient's current ward at once. | FHIR DiagnosticReport |  |
|  | Alert the requesting clinician when a radiologist's report adds a significant finding or differs from an earlier reading. | Elevate exploratory work |  |
|  | Show imaging reports, and the images where the hospital keeps them, with the reason for the request. | FHIR DiagnosticReport |  |
| Request and book | Let the clinician ask for several examinations in one request, and the radiographer record each one. | AHI 7.9.4; FHIR ServiceRequest |  |
|  | Accept a paper imaging request and record it as an order, joined to the electronic one if that arrives later. | FHIR ServiceRequest |  |
|  | Book ultrasound examinations into the radiographer's list, with the clinic that referred them. | AHI 4.2.1.2; FHIR Appointment |  |
|  | Record films a patient brings from another hospital as a placeholder request so they can be compared, without charging or reporting them unless a radiologist is asked to read them. | AHI 7.9.7; FHIR ImagingStudy |  |
| Worklists | Show the radiographer which patients are waiting for which examinations, by priority, where each patient is and whether they can come to the department, and plan mobile examinations by ward. | FHIR ServiceRequest |  |
|  | Show the radiologist a worklist of examinations done but not yet reported, with the clinical question and any earlier readings. | FHIR ImagingStudy |  |

#### AS-DXS-07 Imaging archive (PACS) link

*Images in a PACS such as Orthanc, viewed from the chart. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Check images | Warn when the patient name inside an image does not match the patient record. | Clinical standard: DICOM |
| Exchange with the archive | Send the day's requests to the X-ray and ultrasound machines as a worklist, so patient details are not typed again on the machine. | AHI 7.9.6.8; FHIR ImagingStudy; Clinical standard: DICOM |
|  | Open the image viewer at the examination from the record, without searching the archive. | AHI 7.9.6.7; FHIR ImagingStudy |
|  | Show the ward that an examination was done and its images are available. | AHI 7.9.6.6; FHIR ImagingStudy |
|  | Send the radiologist's report to the imaging archive, and accept reports from an outside reporting service as results. | AHI 7.9.5; AHI 7.9.6.2; FHIR DiagnosticReport |
|  | Update the patient's name and number in the imaging archive when records are merged, keeping the old ones in the history. | AHI 7.9.6.1 |
|  | Let the radiographer correct image details with a reason, never deleting the original. | Elevate exploratory work |
| Send orders to the archive | Give each imaging request an accession number and a study identifier, tell the imaging archive when an examination is ordered, started and completed, and hold these messages while the network is down. | AHI 7.9.6.3; AHI 7.9.6.4; AHI 7.9.6.5; FHIR ImagingStudy |
| View images | Show images, including X-rays under a temporary record, at the bedside in the resuscitation room within minutes. | Elevate exploratory work |
|  | Show the patient's X-rays in theater, with the side clearly labeled. | Elevate exploratory work |
|  | Show an image to the physiotherapist and the ward team as well as the surgeon. | Elevate exploratory work |
| Work offline | Keep the imaging worklist, examinations and images working in the department and on mobile devices with no network, and send images and comments to the record when the network returns. | Elevate exploratory work |

#### AS-DXS-08 Point-of-care testing

*Bedside test devices and results. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Record a bedside test | Record a bedside test, such as one at the triage desk, with its result, the kit's lot and who did it, and show it to the clinician at once. | FHIR Observation |
| Record bedside tests | Record a point-of-care result, such as a bedside glucose, in the visit with its unit, the meter or device used and the test kit's batch. | FHIR Observation |
|  | Show a bedside result next to the laboratory result for the same test, with where each came from. | FHIR Observation |

#### AS-DXS-09 Cardiopulmonary tests

*ECG, echocardiography, lung function and stress tests, with reports. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Report tests | Show an ECG with its request, and let the clinician record what it shows. | FHIR Observation |

### 15. Pharmacy


#### AS-PHA-01 Dispensing

*Prescriptions to dispense, allergy hard stops, labels. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change | A to E |
|---|---|---|---|---|
| Check | Stop dispensing with a hard stop when the patient is allergic to the medicine, as a rule locked in the core. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Give the pharmacist a queue of new and changed orders to review for dose, interactions and duplicates, with weight, allergies, kidney function and the patient's other medicines on the same screen. | AHI 4.5.4.3; FHIR MedicationRequest |  | ◐ ● ● ● ● |
|  | Let the pharmacist review and correct a prescription whether or not the patient has paid for it yet. | AHI 4.7.1 |  |  |
|  | Convert a free-text order into a structured one before dispensing, querying the prescriber if it is unclear. | FHIR MedicationRequest |  | — ● ● ● ● |
|  | Take the quantity to dispense from the structured order, calculated from dose, frequency and duration and shown before the technician picks, and allow changes only with a reason such as pack size or partial supply. | FHIR MedicationRequest |  | ● ● ● ● ● |
|  | Let the pharmacist query the prescriber with the query shown beside the order, let the prescriber answer quickly by changing the order (even mid-consultation), keep the original, and tell the pharmacist and the nurse. | AHI 4.5.4.3; AHI 4.7.1; FHIR Communication |  | ○ ● ● ● ● |
|  | Let the technician flag a prescription to the pharmacist with a note, and hold it until the pharmacist answers. | Elevate exploratory work |  |  |
| Check who collects | Record who may collect medicines for a patient, and check it at the window. | Elevate exploratory work |  |  |
| Controlled drugs | Record controlled drugs dispensed in the controlled drugs register, with a witness where the country requires it. | Law: controlled drugs |  | ● ● ● ● ● |
| Dispense | Pick the batch with the earliest expiry by default, and block expired batches. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Scan the medicine's barcode at dispensing. | Clinical standard: GS1 barcodes |  | — ○ ○ ● ● |
|  | Substitute a generic medicine where the country pack allows. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Record who prepared and who checked each dispense, and block handover until it is checked, where the hospital requires it. | FHIR MedicationDispense |  | ○ ○ ● ● ● |
|  | Require two identifiers to be confirmed before a dispense is handed over, as a rule locked in the core. | Elevate exploratory work |  |  |
|  | Let emergency medicines, such as a tetanus booster or local anesthetic, be given and dispensed before payment. | AHI 4.7.2; FHIR MedicationDispense | Payment is never required before emergency medicines are given. |  |
|  | Let a clinic dispense from its own dispensary stock on the same screen as the consultation, printing a label or dose chart in the patient's language. | FHIR MedicationDispense |  |  |
| Dispense program medicines | Show the dose by weight band from the program's guideline. | Elevate exploratory work |  |  |
| Dispense safely | Check each box picked against the prescription by scanning, where the box has a barcode, and stop a wrong medicine or strength. | Elevate exploratory work |  |  |
|  | Never hold back a medicine for an emergency patient, online or offline. | Elevate exploratory work |  |  |
| Label and counsel | Print a label with dose instructions in the patient's language, generated from the structured order. | Elevate exploratory work |  | ◐ ● ● ● ● |
|  | Print pictogram labels for patients who cannot read. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Print the brand actually given on the label, and keep it on the record. | FHIR MedicationDispense |  |  |
|  | Record counseling, with what was covered and whether the patient or parent showed it back. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Print medicine labels in the patient's language, large enough to read, with simple pictures for times of day, ask for the language when it is not recorded, and record that the patient was counseled. | Elevate exploratory work |  |  |
| Partial supply | Dispense part of a prescription when stock is short, charge only what was given, and keep the balance owed so the patient collects it later against the original prescription, found by patient number, without a new consultation, charged when collected. | FHIR MedicationDispense |  | ● ● ● ● ● |
|  | List balances owed that can be filled now that stock has arrived, and patients due to collect a balance today. | Elevate exploratory work |  |  |
|  | Close a balance owed when it is collected or when the prescription expires. | Elevate exploratory work |  |  |
| Picking errors | Count picking errors caught by the scan and by the pharmacist, without naming anyone outside the pharmacy. | Elevate exploratory work |  |  |
| Receive prescriptions | Show a queue of prescriptions to dispense, by time and urgency. | FHIR MedicationRequest |  | ● ● ● ● ● |
|  | Let the pharmacy enter paper or printed prescriptions, including those from visiting or outside clinicians, keeping the slip's number so it can be joined to the electronic order when that arrives. | FHIR MedicationRequest |  | ● ● ● ● ● |
| Repeat prescriptions | Let a nurse repeat a medicine within the dispensary's rules, and flag when a review is overdue. | FHIR MedicationRequest |  |  |
|  | Move a patient's refills and their reminders to another dispensary. | Elevate exploratory work |  |  |
| Report | Report the dispensing window's work (prescriptions, partial supplies, items prescribed but not supplied, counseling and interventions), so the hospital can see how many errors the pharmacy catches. | Elevate exploratory work |  |  |
| Stock and money | Reduce stock from the batch dispensed as each item is marked dispensed. | AHI 4.7.3 |  | ● ● ● ● ● |
|  | Create a charge for each item dispensed. | FHIR ChargeItem |  | ● ● ● ● ● |
|  | Handle returns and refunds of undispensed or returned medicines, putting prepared medicines back into stock with a reason and keeping the original record. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Report the day's dispensing against charges and payments, showing anything dispensed but not charged, or paid for but not collected. | Elevate exploratory work |  |  |
| Ward dispensing | Support automated dispensing cabinets on wards, with a supplier integration. | Elevate exploratory work |  | — — — ○ ○ |
| Work offline | Keep dispensing, labels and stock counts working on the pharmacy computer with no network. | Elevate exploratory work |  |  |

#### AS-PHA-02 Pharmacy stock

*Batches, expiry, first-expiry-first-out, reorder levels. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| After hours | Treat the night cupboard as a store: record what was taken, by whom and for which patient, charge it, top it up, and show its contents and additions to the night supervisor. | Elevate exploratory work | — ● ● ● ● |
| Batches | Record batch and expiry when stock is received. | Elevate exploratory work | ● ● ● ● ● |
|  | Carry the batch on every movement, down to the dose given, so recalls can be traced. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Apply first-expiry-first-out on every ward issue and dispense, showing each batch on the shelf with its brand and expiry and which to use first. | Elevate exploratory work | ● ● ● ● ● |
|  | Warn before stock expires, and suggest moving it to where it will be used in time. | Elevate exploratory work |  |
|  | Correct the batch on a past dispense with a reason, keeping the original. | Elevate exploratory work |  |
| Count | Run a full stocktake for the accounts. | Elevate exploratory work | ● ● ● ● ● |
|  | Run cycle counts by shelf section from a blind count list, without showing the expected number. | Elevate exploratory work | ○ ● ● ● ● |
|  | Show count differences and their value, ask for a reason for each, and require approval above a set value and for any controlled-drug difference, never by the person who counted. | Elevate exploratory work | ● ● ● ● ● |
|  | Show each item's stock on hand, updated with every item dispensed, and its movements since the last count, so a difference can be explained. | Elevate exploratory work |  |
| Levels | Warn when an item, or an issue, takes stock below its reorder level, showing what is already on order and what a supplier still owes. | Elevate exploratory work | ● ● ● ● ● |
|  | Suggest order quantities from use, stock, orders placed and delivery time. | Elevate exploratory work | ○ ● ● ● ● |
|  | Count unmet demand (medicines prescribed or requested but not supplied) for the next order. | Elevate exploratory work | ● ● ● ● ● |
|  | Show items out of stock to the hospital's stores and pharmacy. | Elevate exploratory work |  |
| Program stock | Keep program stock separate, with its own source and reports, and never charge patients for it. | Elevate exploratory work |  |
| Programs | Keep program and donated stock apart and never charge for it. | Elevate exploratory work | ● ● ● ● ● |
| Quarantine | Record fridge temperature readings, warn when out of range, and show any excursion with its length. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Quarantine a batch everywhere at once after a fridge excursion, recall or damage, so it cannot be issued, dispensed or given, and let only the pharmacist in charge release it with a reason. | Elevate exploratory work | ● ● ● ● ● |
| Receive | Receive goods against the order, recording quantity, batch, expiry, brand sent, and short and refused items. | FHIR SupplyDelivery | ● ● ● ● ● |
|  | Warn when stock received expires sooner than the hospital accepts (for example, 6 months), accept it only with a reason, and refuse expired stock. | Elevate exploratory work | ● ● ● ● ● |
|  | Show cost price changes against selling prices, for approval. | Elevate exploratory work | ○ ● ● ● ● |
| Stores | Hold stock by store (main pharmacy, outpatient window, ward, night cupboard), treating the window shelves as a store and recording each move to them by batch. | Elevate exploratory work | ● ● ● ● ● |
|  | Reduce the pharmacy's stock by batch when it issues and increase the ward's stock when the ward receives, showing anything issued but not yet received. | FHIR SupplyDelivery |  |
|  | Set a par level for each ward store, topped up by request, and show a ward its stock of key medicines so staff can request more from the pharmacy. | FHIR SupplyRequest | ○ ● ● ● ● |
|  | Record supplies issued to a community health worker as a transfer from the dispensary's stock, on both sides. | Elevate exploratory work |  |
| Value and loss | Value stock by the hospital's costing method. | Elevate exploratory work | ● ● ● ● ● |
|  | Record losses (expired, damaged, count differences) with their value. | Elevate exploratory work | ● ● ● ● ● |
|  | Report stock-out days for each item. | Elevate exploratory work | ● ● ● ● ● |
| Ward stock | Warn the pharmacy each morning what was taken from the night cupboard and what is running low. | Elevate exploratory work |  |
|  | Reduce the stock count as each item is marked dispensed. | AHI 4.7.3 |  |

#### AS-PHA-03 Formulary

*The hospital's medicine list, substitutions, restrictions. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Formulary changes | Turn committee decisions into formulary and rule changes, with an effective date. | Elevate exploratory work |
| High-risk medicines | Let the hospital add to the high-risk medicines list, but never drop a medicine that is on the national or WHO core list. | Elevate exploratory work |
| Maintain the formulary | Keep for each medicine in the formulary its name, unit dose, quantity, cost and mark-up, maintained only by authorized pharmacy staff. | AHI 4.7.4; FHIR Medication |
|  | Update the formulary, with its prices and item list, from the medicines committee's decisions. | AHI 4.7.4; FHIR Medication |
|  | Flag tablets that must not be crushed when the route is a feeding tube. | Elevate exploratory work |
|  | Show errors caught by medicine, so look-alike pairs can be separated. | Elevate exploratory work |
| Order sentences | Check every order sentence against the formulary's dose limits when it is saved, and refuse one outside them. | Elevate exploratory work |
|  | Record who approved each order sentence, with the committee's decision. | Elevate exploratory work |
|  | Let the pharmacy add order sentences quickly for a visiting team's medicines. | Elevate exploratory work |
| Prescribe from the formulary | Let the clinician pick each medicine from the hospital's formulary, which shows its form, usual dose, stock on hand and cost to the patient, so fewer prescriptions reach the window for items the pharmacy does not have. | AHI 4.5.4.1; FHIR Medication |
|  | Show the prescriber which medicines are out of stock, and suggest alternatives that are in stock. | AHI 4.5.4.1 |

#### AS-PHA-04 Controlled drugs register

*Legal register for controlled medicines. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Controlled drugs | Record ketamine like any other controlled drug. | Law: controlled drugs |  |
| Count controlled drugs | Record the controlled-drug count with two nurses as witnesses, and flag any mismatch. | Law: controlled drugs |  |
| Counts | Count at each shift change and at handover of the cupboard, entering the count before the register balance is shown. | Law: controlled drugs | ○ ● ● ● ● |
|  | Never adjust a count to make it match: keep a difference open until it is explained or reported as an incident linked to the register entry. | Law: controlled drugs | ● ● ● ● ● |
|  | Compare ward registers with the pharmacy's issues by month, highlighting any difference. | Law: controlled drugs | ○ ● ● ● ● |
|  | Show the pharmacist, and the anesthesiologist for theater and recovery, each register with running balances, late entries, discards, open differences and counts that do not match. | Law: controlled drugs |  |
| Destruction | Record witnessed destruction of expired, returned and broken controlled drugs by the pharmacist in charge. | Law: controlled drugs | ● ● ● ● ● |
| Doses | Record each controlled-drug dose given (for example morphine 5 mg from a 10 mg ampoule) in the patient's record and the ward or theater register at once, with the amount discarded and the witness. | FHIR MedicationAdministration; Law: controlled drugs | ● ● ● ● ● |
|  | Record a controlled-drug infusion's drug, amount, volume and rate, each with its unit, and when it is stopped what was left and discarded, with the witness. | Law: controlled drugs |  |
| Issue to wards | Link the pharmacy's issue to the ward's or theater's receipt, with two signatures at each end, and flag anything issued but not received after a set time (for example, 2 hours). | FHIR SupplyDelivery; Law: controlled drugs | ○ ● ● ● ● |
| Paper | Print the register in the legal format, for inspection and for outages. | Law: controlled drugs | ● ● ● ● ● |
| Registers | Keep the pharmacy's controlled drugs register: every receipt, issue to wards, return, breakage and destruction. | Law: controlled drugs | ◐ ● ● ● ● |
|  | Keep a controlled drugs register on each ward and in the theater (received, given, wasted, returned to the pharmacy), whose entries are never changed, as a rule locked in the core. | Law: controlled drugs | ◐ ● ● ● ● |
|  | Show a running balance on every register entry. | Law: controlled drugs | ● ● ● ● ● |
|  | Let a late entry be added with the true time of the event, the time it was entered, and the reason. | Law: controlled drugs |  |
| Returns | Produce the monthly reconciliation from the registers with differences highlighted, and the regulator's return in the country's format. | Law: controlled drugs | ● ● ● ● ● |
| Two people | Require two people for every entry and count, from any store, with the balance before and after, the witness being a different person from those allowed to witness, as a rule locked in the core. | Law: controlled drugs | ● ● ● ● ● |
| Work offline | Keep the controlled drugs register working on the device with no network, together with the chart, infusions and recovery record, and sync doses to it when the network returns, flagging any conflict. | Law: controlled drugs |  |
|  | When the network returns, show that a paper register was used during the outage and remind staff to enter anything still on paper. | Law: controlled drugs |  |

#### AS-PHA-05 Antimicrobial stewardship

*Restricted antibiotics, approvals, usage reports. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Approve restricted medicines | Keep the approval queue for restricted medicines working on the pharmacy's and the ward's devices when the approver is offline, and let the pharmacist record an approval given by phone, with its source. | Elevate exploratory work |
| Report use | Show use of each medicine and antibiotic by ward over time, beside restricted-antibiotic approvals and the resistance summary. | Elevate exploratory work |
| Restrict antibiotics | Show who may approve each restricted medicine, and at what hours. | Elevate exploratory work |
|  | Show the restriction when a restricted antibiotic is ordered and hold it until approved, showing the reason and any culture results the approver needs. | FHIR MedicationRequest |
|  | Record the approval and a review date when it must be approved again or stopped, and remind the prescriber and the pharmacist on that date with the culture result and the patient's trend. | Elevate exploratory work |

### 16. Therapeutic support services


#### AS-TSS-01 Dietetics and nutrition

*Therapeutic diets, diet orders to the kitchen. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Assess nutrition | Refer a patient to the dietitian with the measurements, and flag any child with moderate or severe malnutrition to the dietitian whatever the reason for admission. | FHIR ServiceRequest |
|  | Show the dietitian one worklist of referrals, screening flags and patients due for review, with the reason and the ward. | Elevate exploratory work |
|  | Record a nutrition assessment and a care plan the nurses and doctors can see. | Elevate exploratory work |
| Diabetes and diet | Show the dietitian glucose readings, insulin doses and meal times on one screen. | Elevate exploratory work |
| Diet orders | Let the surgeon or anesthetist order the first food or fluids after an operation, for the receiving ward and the kitchen. | FHIR NutritionOrder |
|  | Keep allergies and diet orders recorded on a ward device, and send them the moment the network returns. | FHIR NutritionOrder |
| Diet plans | Show the dietitian's plan at the outpatient clinic, on the same patient record. | FHIR NutritionOrder |
| Food intake | Record food brought by the family when it matters, without making it a mark against the family. | Elevate exploratory work |
| Nutrition care | Record the diet history, the goals agreed with the patient and the plan, and show them to the doctor at the next visit. | Elevate exploratory work |
| Order diets | Treat "nothing by mouth", "fasting" (nothing at all) and "tube feeds only" as different orders, each with a clear meaning on the ward and in the kitchen. | FHIR NutritionOrder |
|  | Tell the kitchen as soon as a "nothing by mouth" order is signed, cancelling the trays and showing the change on the kitchen's list. | FHIR NutritionOrder |
|  | Flag patients with no diet order, and show the hospital's default diet until one is written. | Elevate exploratory work |
|  | Show a patient's diet status, such as "nothing by mouth", and the reason where nurses answer families' questions. | Elevate exploratory work |
|  | Print a bedside sign from the diet order, with no diagnosis on it. | Elevate exploratory work |
| Plan feeding | Record a feeding plan or tube feeding regimen (feed, volume, times, flushes) that becomes tasks on the nurse's list, and send any therapeutic feed to the kitchen's production list or the store. | FHIR NutritionOrder |

#### AS-TSS-02 Sterile supplies (CSSD)

*Instrument set tracking and sterilization records. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Link sets to patients | Link a set to the patient and the case when it is opened, in the operation record, so the set's history shows each patient it was used on and each reprocessing. | FHIR Procedure |
|  | Link each implant to the patient, telling apart implants that stay in the patient from parts of a set that come back to the hospital. | Elevate exploratory work |
|  | Let a set be linked to a patient after the case, with the true time and the reason. | Elevate exploratory work |
|  | Show sets opened with no link to a patient, and the share of operations with every set linked, including those linked late. | Elevate exploratory work |
| Recall a failed load | Link every pack to its sterilizer cycle and every used pack to the patient, with the date and the user, so a failed cycle can be traced in minutes. | Elevate exploratory work |
|  | When a load fails or staff put a cycle on hold, block every set and pack from it wherever it is, and show where each is now, which other sets were in the cycle, and which were already used on which patient. | Elevate exploratory work |
|  | Record the decision about patients who may have been exposed and who made it, and on each patient's record what happened, what they were told, by whom and when. | Elevate exploratory work |
| Repair instruments | Send a faulty instrument for repair or replacement, with its history. | Elevate exploratory work |
| Reprocess sets | Record a set returned for reprocessing and waiting to be washed, with what is faulty or missing and what left the set with the patient, so the CSSD knows what to replace. | Elevate exploratory work |
|  | Mark a set returned from an infected case, so the CSSD handles it as the policy says. | Elevate exploratory work |
| Run sterilizers | Record each sterilizer cycle, test or load: the machine, time, temperature and pressure, indicator and test results, the operator, and every set or pack in it, keeping each sterilizer's history. | Elevate exploratory work |
|  | Keep the sterilizer's daily test results, and record a short cycle as such so the use of its sets is known. | Elevate exploratory work |
|  | Block packs from a cycle with no recorded result from being marked ready for use. | Elevate exploratory work |
|  | Require the tests the hospital sets before a sterilizer returns to use, and show who released it and after which tests. | Elevate exploratory work |
| Sets for theater | Show the sets the day's theater list and the wards' requests need, with their priority, which are sterile on the shelf and which are still in the CSSD. | Elevate exploratory work |
|  | Show the day's sets opened, linked to a patient, refused, returned and faulty. | Elevate exploratory work |
|  | Keep the tray cards and the day's set status on the theater device. | Elevate exploratory work |
|  | Record that the outer and inner sterilization indicators were checked, and by whom. | Elevate exploratory work |
| Track instrument sets | Show each set's load, cycle, sterilizer and expiry date from its label. | Elevate exploratory work |
|  | Record set movements, returns and links to patients on a device with no network, and sync them later with their true times and without duplicates. | Elevate exploratory work |
| Track sets | Show how many of each set are sterile and in the store, which are still in the CSSD, and when each will be ready. | Elevate exploratory work |
|  | Show whether the sets needed for tomorrow's or extra operations will be ready, and which are short. | Elevate exploratory work |
|  | Record each set's move from the CSSD to the theater when its label is scanned. | Elevate exploratory work |
|  | Record a set lent from one department to another, and its return. | Elevate exploratory work |
|  | Show the CSSD where a set's record and its label do not agree. | Elevate exploratory work |
|  | Mark a set incomplete until a faulty or missing instrument is replaced, and warn before an incomplete set is booked for a case. | Elevate exploratory work |
| Track sterilizer faults | Link a sterilizer's fault and work order to the failed load and the recall, so theater and infection prevention see when it will be back. | Elevate exploratory work |
| Use sets in theater | Show a set's sterilization record and status when its label is scanned, and refuse, with the reason, a set that was never sterilized, has no passed load, or is recalled or expired. | Elevate exploratory work |
|  | Show the set's tray card on the theater screen, and record the first count by item from the set's list of instruments. | Elevate exploratory work |
|  | Let the theater return a refused set to the CSSD with the reason, and record a failed indicator against the set and the cycle it went through. | Elevate exploratory work |

## Domain 4: Revenue and Finance


### 17. Revenue cycle (patient accounting)


#### RF-REV-01 Price list and charge capture

*Prices per hospital; charges created automatically from care. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Capture charges | Capture charges from the procedure note without showing the clinician whether the patient can pay. | FHIR ChargeItem |  |
|  | Charge a therapy session, and reverse a charge made in error. | FHIR ChargeItem |  |
|  | Create the consultation charge from the outpatient visit. | FHIR ChargeItem | ● ● ● ● ● |
|  | Create test charges from laboratory orders or results. | FHIR ChargeItem | ● ● ● ● ● |
|  | Create medicine charges from dispensing. | FHIR ChargeItem | ● ● ● ● ● |
|  | Add a manual charge for a service without an order, such as a dressing. | FHIR ChargeItem | ● ● ● ● ● |
|  | Charge at order or at completion per item type, as the hospital sets, for example each examination when it is done. | Elevate exploratory work | ● ● ● ● ● |
|  | Charge the price in force on the day of care, and keep on every charge the price version it used, so past bills never change. | FHIR ChargeItem |  |
|  | Charge bed days from admission. | FHIR ChargeItem |  |
|  | Charge mortuary days from the time the body was received, by the hospital's rule. | FHIR ChargeItem |  |
|  | Charge an ambulance trip to the patient by distance or a set fee, from the price list. | FHIR ChargeItem |  |
|  | Charge implants and costly items from the price list as they are recorded, on the patient's account, and show the running total of the case's charges. | FHIR ChargeItem |  |
|  | Refuse, or warn clearly about, a second scan of the same implant sticker for the same patient. | Elevate exploratory work |  |
|  | Record each item taken from a ward or night cupboard, for which patient and by whom, charge it to that patient's account, and add it to the cupboard's top-up. | FHIR ChargeItem |  |
|  | Join a paper request to its electronic order by the slip number, so the test is never run or charged twice. | Elevate exploratory work |  |
|  | Queue charges while offline and print a charge slip the cashier can match afterward, without the charge being made twice. | Elevate exploratory work |  |
| Check | Never block care for a missing price: hold the charge, flag the item for finance, and add it to the bill once a price is set, warning at once when an item recorded, for example in theater, has no current price. | Elevate exploratory work | ● ● ● ● ● |
|  | List new charges by ward and patient, with anything that has no price. | Elevate exploratory work |  |
|  | Report care given without a charge, such as items used in theater or medicines dispensed but not charged, case by case, along with charges not yet paid. | Elevate exploratory work | ○ ● ● ● ● |
| Check charge capture | Show the nurse's day: procedures done, charges made, and anything recorded without a charge. | Elevate exploratory work |  |
| Correct | Reverse a charge with a reason, never delete it, and show reversals on the bill. | FHIR ChargeItem | ● ● ● ● ● |
|  | Cancel a charge and its request together, so nothing is done or charged later. | Elevate exploratory work |  |
| Inpatient charges | Charge bed days by midnight census: the day of admission and each midnight after, under a hospital setting. | FHIR ChargeItem | ● ● ● ● ● |
|  | Charge supplies used to the patient, or include them in the bed-day price, as the hospital chooses. | FHIR ChargeItem | ● ● ● ● ● |
|  | Charge a medicine when the dose is given, not when it is issued to the ward. | FHIR ChargeItem |  |
| Keep the price list | Keep one price list of every possible charge, by department, each with its procedure code. | AHI 8.2.1.1; AHI 8.2.1; FHIR ChargeItemDefinition | ● ● ● ● ● |
|  | Hold prices in the hospital's base currency; other currencies are handled at payment. | Elevate exploratory work | ● ● ● ● ● |
|  | Keep price categories (cash, insured, staff, charity). | FHIR ChargeItemDefinition | ◐ ● ● ● ● |
|  | Change prices only with an effective date at or after the save, never backward, with the approver recorded; the approved price applies until a new one takes effect. | FHIR ChargeItemDefinition | ● ● ● ● ● |
|  | Show cost price changes against the hospital's selling prices, for someone to approve a new price. | Elevate exploratory work |  |
|  | Import and export the price list as a spreadsheet, for setup and annual reviews. | Elevate exploratory work | ● ● ● ● ● |
|  | Set the tax status of each item from the country pack. | Law: value added tax | ● ● ● ● ● |
|  | Mark medicines that are free under a national program, so they are not charged. | Elevate exploratory work |  |
|  | Send scheduled prices to devices ahead of their effective date, so offline devices charge correctly on the day. | Elevate exploratory work |  |
| Price changes | Show the prices that will change on a date, and who approved them. | FHIR ChargeItemDefinition |  |

#### RF-REV-02 Patient accounts and billing

*Charges, VAT, payer split, deposits, balance. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change | A to E |
|---|---|---|---|---|
| Accounts | Open an account automatically for each outpatient visit. | FHIR Account |  | ● ● ● ● ● |
|  | Record on each visit's account the date, the reason for the visit, the patient's occupation, the doctor in charge, who referred the patient, and remarks. | AHI 4.1.1.7; FHIR Account |  |  |
|  | Open an inpatient account at admission, carrying the payer details from registration and moving the emergency visit's charges into it. | AHI 5.1.1.3; FHIR Account |  | ◐ ● ● ● ● |
|  | Show where each charge came from: the ward, the time and who recorded it. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Keep charges on temporary records for unidentified patients, and move them when the patients are identified. | Elevate exploratory work |  |  |
| Adjustments | Apply approved charity, discounts and waivers to the bill at once, record the approver, and tell the social worker and the cashier. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Keep the account of a patient who has died, including mortuary charges. | Elevate exploratory work |  | ● ● ● ● ● |
|  | Never link the release of a body to payment, unless the hospital's rule says so. | Elevate exploratory work |  |  |
| Balances | Record the balance the patient owes with their agreement, a plan and a date, and give the patient a copy. | AHI 4.3.6; AHI 4.6.4 |  | ● ● ● ● ● |
|  | Record a payment plan with dates, and send polite SMS reminders, with no threats, only if the patient agreed. | Law: data protection |  | ○ ● ● ● ● |
| Bill at discharge | Produce an itemized list of the stay's charges as soon as the discharge is ordered, so the family can see what they owe and talk to the social worker without waiting. | AHI 3.2.1.2; AHI 5.7.3; FHIR Invoice |  |  |
|  | Produce an itemized list of the stay's charges as soon as discharge is ordered, so the family is not kept waiting for the bill. | AHI 5.7.3 |  |  |
| Bill the patient | Open a printed bill by scanning its barcode, which carries the patient's account number. | AHI 8.2.2.5; AHI 8.3.2.1 |  |  |
|  | After sync, bring charges and payments together without double-counting, and show the billing clerk that a bill may be missing charges recorded offline. | Elevate exploratory work |  |  |
| Deceased patients | Show the account of a patient who has died, including mortuary charges and the expected days to the planned release, so the family sees the total. | FHIR Account |  |  |
| Deposits | Record deposits on the account, each with its own receipt, held until charges are made and used against the final bill. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Apply the hospital's deposit rules, with no deposit ever required for an emergency. | Law: emergency care without prior payment |  |  |
|  | Record equipment lent to a patient: what, when, any deposit, and when it is due back. | Elevate exploratory work |  |  |
| Discharge without holding | Show the ward when the bill is settled or arranged, so the patient can leave. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Show the gate only that a patient has been discharged and may leave, never whether the bill is paid, and never offer a way to stop a discharged patient for money. | Elevate exploratory work |  |  |
| Final bill | Check that the bill is complete before it is final: every bed day, dose, supply and medicine to take home has a charge, and items with no price are listed. | Elevate exploratory work |  | ◐ ● ● ● ● |
|  | Produce an itemized list of the stay's charges when the discharge is ordered, for the family and the national insurer, so the bill is ready before the patient leaves. | AHI 3.2.1.2; AHI 5.7.3; FHIR Invoice |  |  |
|  | Show the final bill split by payer (insurer, charity and the patient's share), printed in the patient's language, and collect only the patient's share. | AHI 5.7.3; AHI 8.2.2.1; AHI 8.2.2.2; FHIR Invoice |  | ● ● ● ● ● |
|  | Print an invoice for the patient showing only what the patient must pay, and the costs that insurance, charity or other sources do not cover. | AHI 8.2.2.2; AHI 8.2.2.3; FHIR Invoice |  |  |
| Pay before service | Show the laboratory and pharmacy at once which services must be paid first and that the visit may go ahead, with the hospital's exceptions. | AHI 4.3.4; AHI 4.6.3; AHI 4.6.4.1 |  | ● ● ● ● ● |
|  | Never block or delay an emergency patient's tests, medicines, admission or surgery for payment: let emergency requests go ahead, show the cashier and billing what was done, and keep this rule from being switched off. | AHI 4.3.1; AHI 4.8.1; Law: emergency care without prior payment | Emergency care never waits for payment, and this rule cannot be switched off. |  |
|  | Dispense to an outpatient only once the medicines are paid, where the hospital chooses pay first, and never hold medicines for an emergency patient. | AHI 4.7.2; Law: emergency care without prior payment | Paying first is a hospital setting and never applies to emergencies. |  |
| Running bill | Show each patient's bill so far, by department and day, with what the insurer is expected to pay and the patient's share, updated as care is given. | FHIR Invoice |  | ◐ ● ● ● ● |
|  | Show the ward a limit warning, with amounts on clinical screens only if the hospital chooses. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Print an interim bill for the family. | FHIR Invoice |  | ○ ● ● ● ● |
|  | Show the patient what they are paying for, item by item, in plain words. | Elevate exploratory work |  |  |
| Show the bill | Show the bill item by item, with what insurance covers and what the patient owes, including an estimate for tests and medicines ordered but not yet given. | AHI 4.3.3; AHI 4.6.1.1; AHI 4.6.1.2 |  |  |
| Tax | Add tax lines where the country pack requires them. | Law: value added tax |  | ● ● ● ● ● |
| Watch | Show billing's work list: open accounts, discharged patients without a final bill, balances by payer, waivers and approvals waiting. | Elevate exploratory work |  | ◐ ● ● ● ● |
| Who pays | Take the payment category from registration and let billing change it with a reason and an effective date, keeping earlier visits in their category, and print a plain-language note for the patient on what to do. | AHI 4.1.1.6; FHIR Coverage |  | ● ● ● ● ● |
|  | Split each charge between payers by their rules. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Warn when a patient nears an insurer's limit (days, amount or benefit) or the approved amount, with the date it will be reached. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Move items an employer or insurer excludes to the patient's own share. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Move charges to the patient's share when a claim is rejected. | Elevate exploratory work |  | ○ ● ● ● ● |
|  | Send a cash patient's emergency admission to billing and the social worker automatically. | Elevate exploratory work |  |  |

#### RF-REV-03 Billing rules and contracts

*Country packs plus each hospital's contracts, versioned. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Insurer contracts | Show the tariff in force on the date of care, from the insurer's contract. | FHIR Contract |
| Payer rules | Show which services need the insurer's approval, from the insurer's rules. | Elevate exploratory work |
|  | Apply the hospital's rules for referrals from its own clinics, together with what the insurer covers. | Elevate exploratory work |
|  | Let each hospital choose which items go on a patient's invoice and on an insurer's claim: supplies, procedures, medicines, tests and bed days. | AHI 8.2.2.4; AHI 8.3.1.1 |

#### RF-REV-04 Cashier and receipts

*Payments in several currencies, numbered receipts, shift close. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Close the day | Show the day's money in and out, and what is still waiting for someone. | Elevate exploratory work |  |
| Close the shift | Start each shift with the opening float counted and signed for, per currency. | Elevate exploratory work | ● ● ● ● ● |
|  | Show the drawer's expected cash at any moment of the shift, per currency, separate from mobile money and other methods. | Elevate exploratory work |  |
|  | Count cash by denomination at shift close, record any difference (over or short) with a reason, need a supervisor's approval, and lock the shift after approval. | Elevate exploratory work | ● ● ● ● ● |
|  | Produce the daily cash report by cashier, currency and payment method, with the seal number, for handover. | Elevate exploratory work | ● ● ● ● ● |
|  | Produce the bank deposit slip from the shift total. | Elevate exploratory work | ○ ● ● ● ● |
|  | Link the shift total to the bills paid, so billing and cash agree. | Elevate exploratory work |  |
|  | Show finance when all devices have synced, so the day's figures can be trusted. | Elevate exploratory work |  |
| Correct | Void a payment with a reason and approval, never deleting it. | Elevate exploratory work | ● ● ● ● ● |
|  | Refund with approval: link the refund to the original receipt with a reason, including the unused part of a deposit when an operation does not happen, pay it by the original method where possible, and record it on the shift. | Elevate exploratory work | ● ● ● ● ● |
|  | List voids and refunds with their reasons and approvers. | Elevate exploratory work |  |
|  | Let the cashier record a suspected fraud attempt for the supervisor. | Elevate exploratory work |  |
| Find what is owed | Show the patient's unpaid charges for this visit by department, with the payment category and the insurer's end date. | Elevate exploratory work | ● ● ● ● ● |
|  | Find the patient's visit by name or hospital number, with two identifiers on screen. | AHI 4.3.2 |  |
|  | Show pay-before-service items first, so the laboratory and pharmacy can proceed. | Elevate exploratory work | ● ● ● ● ● |
|  | Show the cashier that the patient has died, so they can speak with care. | Elevate exploratory work |  |
| Payments on account | List payments on account not yet linked to a bill, with the cashier's note and their age, for the billing clerk to link. | Elevate exploratory work |  |
|  | Take a payment on account for a bill not on the device, and link it to the bill when the network returns. | Elevate exploratory work |  |
| Receipt | Print a numbered receipt for every payment. | Law: tax receipts | ● ● ● ● ● |
|  | Show on each receipt each payer's part and the balance remaining, and send the receipt and new balance after each payment. | AHI 4.3.5 |  |
|  | Mark a reprinted receipt as a copy. | Elevate exploratory work | ● ● ● ● ● |
|  | Send a receipt by SMS. | Elevate exploratory work | ○ ○ ● ● ● |
| Reconcile | Show payments with no receipt and receipts with no payment, including offline receipts not yet matched. | Elevate exploratory work |  |
|  | Report receipt number sequences and any gaps, per device, including offline blocks. | Law: tax receipts |  |
|  | Flag a bill paid twice across online and offline payments, for a person to review. | Elevate exploratory work |  |
|  | Reconcile a sales outlet's takings, such as the optical shop, with the cashier. | Elevate exploratory work |  |
| Take payment | Let the cashier pick the patient from a list of those waiting to pay. | AHI 4.3.2; AHI 8.3.2.1 |  |
|  | Take cash in the base currency. | Elevate exploratory work | ● ● ● ● ● |
|  | Take cash in another accepted currency at the day's rate set by the hospital, give change in the base currency, and store the rate on the payment and the receipt. | Elevate exploratory work | ● ● ● ● ● |
|  | Take part payments and deposits toward a balance or agreed amount, and show what is left. | AHI 4.3.5; AHI 4.3.6 | ● ● ● ● ● |
|  | Take mobile money and card payments. | Elevate exploratory work | ○ ● ● ● ● |
|  | Collect only the patient's share when the patient has insurance or charity. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Record who paid when the payer is not the patient. | Elevate exploratory work |  |
|  | Let the cashier take a voluntary payment if the family wishes, without making it a condition of care. | Elevate exploratory work |  |
|  | Keep conversations about money as private as the cashier's window allows. | Elevate exploratory work |  |
|  | Print official receipts with a number that is never reused. | Law: tax receipts |  |
|  | Sync offline receipts in order, and show any gap or repeat in receipt numbers. | Law: tax receipts |  |
| Work offline | Keep the cashier working with no network, with the bills on the device and numbered receipts from a reserved block that never clash between devices, and sync later. | Elevate exploratory work |  |
|  | Show the receipt numbers left on the device, and warn before the block runs low. | Elevate exploratory work |  |
|  | Let a receipt number written by hand be recorded, and match it to the payment after sync. | Elevate exploratory work |  |
|  | Show the laboratory and pharmacy, on paper receipts, what has been paid while their screens cannot update. | Elevate exploratory work |  |

#### RF-REV-05 Mobile money

*GCash, M-Pesa, Orange Money integrations. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Receive payments | Receive mobile money payments from the provider at any time, with the transaction code, amount and payer's number, matched to the patient's account by the hospital number given as the reference. | Elevate exploratory work |
|  | Accept a mobile money payment only when the provider confirms it, never from a message on the payer's phone. | Elevate exploratory work |
|  | Let the cashier record a mobile money payment by its transaction code, marked as not yet confirmed, link it to the visit, refuse a code already used, and match it with the provider's confirmation on sync without counting it twice. | Elevate exploratory work |
| Reconcile | Show mobile money payments received since the last shift that are not yet linked to a patient. | Elevate exploratory work |
|  | Match the provider's settlement, and its fees, to the payments received. | Elevate exploratory work |
|  | Show payments that do not match, for the cashier to correct with a reason, never deleting the original entry. | Elevate exploratory work |

#### RF-REV-06 Eligibility and pre-authorization

*Check coverage and get insurer approval before treatment. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Check cover | Show what billing needs to check cover: the member number, the scheme, what is covered, deductibles and co-payments, and the insurer's phone number. | AHI 4.1.1.9; FHIR Coverage |
|  | Tell the patient in plain words what the insurer covers and what they still pay. | AHI 4.1.1.9 |
|  | Record a cover "to check" with the card details, and show the answer when it comes. | FHIR CoverageEligibilityRequest; FHIR CoverageEligibilityResponse |
|  | Record cover found after an emergency admission, and add the insurer to the account from the start of the stay. | FHIR Coverage |
|  | Never make an emergency admission or treatment wait for a cover check or an approval; this is locked in the core. | Law: emergency care without prior payment |
| Get approval | Send a pre-authorization request to the insurer with the treatment, the quotation and the documents it needs, and show its status and whether each document was received. | FHIR Claim |
|  | Record each approval on the account with its number, the amount approved and its end date. | FHIR ClaimResponse |
|  | Record an approval that covers only part of the request, and show the patient's share before the care. | FHIR ClaimResponse |
|  | Send the insurer's emergency notice, and remind the claims officer before its deadline. | Elevate exploratory work |
| Record cover | Keep a payer record for each patient: payer type, billing address, insurer, policy holder, policy number and end date, employer, and type of claim. | AHI 4.1.1.8; FHIR Coverage |
| Use approvals | Warn the clinic, theater or transport desk when a service that needs the insurer's approval is booked without one. | Elevate exploratory work |
|  | Show the day's planned procedures with each patient's cover and approval status, so theater sees that the approval is in place. | Elevate exploratory work |
|  | Warn before a procedure when its approval will expire, so it can be extended in time. | Elevate exploratory work |
|  | Stop a procedure from being billed to the insurer until it is approved. | Elevate exploratory work |
| Work offline | Keep the claims work list and cover records working offline, and queue cover checks to run when the network returns. | Elevate exploratory work |
|  | Let billing see which checks and claims are waiting because of a failed link to the insurer, not because of their content. | Elevate exploratory work |

#### RF-REV-07 Claims

*National insurer and private claims, validation, batch submission. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Build claims | Build each claim in the insurer's format from the country pack as soon as the account closes, and show it as blocked until every missing piece arrives. | AHI 8.2.3.1; AHI 8.2.3.2; AHI 8.3.4.2; FHIR Claim |
|  | Send diagnosis and procedure codes to the claim as soon as they are saved. | FHIR Claim; Clinical standard: ICD-10/ICD-11 |
|  | Attach supporting documents, such as the referral for a transfer, to the claim. | FHIR Claim |
|  | Check each claim before sending (summary signed, diagnosis coded, membership valid), and show what is missing and who must fix it. | Elevate exploratory work |
|  | Let authorized staff correct a claim by hand before it goes, with the change recorded. | AHI 8.2.3.3 |
|  | Show a claim with the records behind it: the bill, the codes, the notes, the results and the signatures. | Elevate exploratory work |
| Claim forms | Record a patient's signature on a claim form, on scanned paper or on a tablet, and show when it is missing. | Elevate exploratory work |
| Follow claims | Keep each claim's history: sent, paid, rejected, resubmitted. | Elevate exploratory work |
|  | List claims sent with no answer after a set number of days, by insurer. | Elevate exploratory work |
|  | Record what the insurer paid and rejected, claim by claim and item by item, with the reasons. | FHIR ClaimResponse |
|  | Match an insurer's payment to the claims it covers, and show short payments. | AHI 8.3.1.2; FHIR PaymentReconciliation |
|  | Record an auditor's findings, the hospital's answers and any refund, linked to each claim. | Elevate exploratory work |
| Measure | Report the share of claims sent within 10 days of discharge, against a target of more than 90%. | AHI 3.2.1.3 |
| Share with insurers | Show the patient's consent to share information with the insurer, and what the contract allows the insurer to see. | FHIR Consent |
| Submit claims | Send claims in batches, and record what was sent and when. | AHI 9.2.1.1; FHIR Claim |
|  | Record each claim sent through an insurer's portal, with the portal's reference. | Elevate exploratory work |
|  | Warn before an insurer's deadline for sending a claim or a corrected claim passes. | Elevate exploratory work |
| Work the claims list | Show the claims officer's day: approvals, claims ready, claims blocked by what and who must act, days since discharge, and rejections answered. | Elevate exploratory work |

#### RF-REV-08 Denials and collections

*Denied claims and unpaid patient balances, aging, follow-up. Defaults: A — · B ◐ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Collect balances | Show patient balances by age (30, 60, 90 days and more), with payment plans and missed payments, for the social worker and billing. | AHI 8.3.1.4 |
|  | Take an installment against a payment plan, and show what remains and when the next one is due. | Elevate exploratory work |
|  | Record a payment promise with its date, and remind finance when it is due. | Elevate exploratory work |
| Collections | List overdue accounts by amount or by days overdue, with the contact details of the person responsible. | AHI 8.3.3 |
| Work denials | Resubmit a corrected claim as a new claim linked to the rejected one, or move the amount to the patient's account, with a reason; a claim is never deleted, and this is locked in the core. | FHIR Claim |
|  | Record a dispute with an insurer, and keep the amount owed open until it is settled. | Elevate exploratory work |
|  | Show rejections by reason over time, so the hospital can fix the cause. | Elevate exploratory work |
|  | Compare the rejection rate with the rate measured before go-live, against a target of 20% fewer rejections. | AHI 3.2.1.3 |

#### RF-REV-09 Packages

*Fixed-price packages, e.g. normal delivery or cesarean. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Apply packages | Apply the insurer's package or set amount for services it prices as one, and show what falls outside it before the bill is final. | Elevate exploratory work |
|  | Show which charges are inside a package and which are outside, with who pays each. | Elevate exploratory work |
|  | Collect only the family's share of a package, and print a receipt that shows the package. | Elevate exploratory work |

#### RF-REV-10 Corporate and employer accounts

*Credit limits, monthly statements. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Bill employers | Record that an injury happened at work, with the employer's details. | Law: work injury compensation |
|  | Bill an employer's patient to the employer account under the agreement's rules: what is covered, what is excluded, and the credit limit. | FHIR Contract |
|  | Show the employer account on the patient's record, with what it requires (a letter, a staff card) and when it expires. | Elevate exploratory work |
|  | Warn when an employer is over its limit, without stopping care unless the agreement says so. | Elevate exploratory work |
|  | Put an employer account on hold, showing what still goes ahead, with emergencies always going ahead. | Law: emergency care without prior payment |
|  | Show the billing office's notes on the employer account, such as a missing letter. | Elevate exploratory work |
| Statements and balances | Produce a monthly statement for each employer, with visits and amounts and no clinical details. | Law: data protection |
|  | Show what each employer owes and for how long, with its contract terms, on one screen. | Elevate exploratory work |
|  | Record a possible claim against an employer that the hospital may pursue later, without delaying charity or care. | Elevate exploratory work |

#### RF-REV-11 Charity, discounts and write-offs

*Discount rules, charity approvals with limits. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Approve charity | Show the approver the assessment, the recommendation, its reasons and the band, without clinical details, and record the decision with the approver's name. | Law: data protection |
|  | Apply waivers within each person's approval limit, including mortuary charges after a death, and send larger ones to the next approver. | Elevate exploratory work |
|  | Let billing apply a charity decision to future sessions as well as today's visit. | Elevate exploratory work |
|  | Show the cashier the patient's share after charity, without the reasons or the assessment. | Law: data protection |
| Approve discounts | Record who approved a discount or waiver and why, and apply it to the bill. | Elevate exploratory work |
| Recommend charity | Let the social worker recommend a charity amount and a payment plan in one step, and send it to the approver. | Elevate exploratory work |
|  | Show that a recommendation has not yet reached the approver. | Elevate exploratory work |
| Report charity | Report charity and income by type (assessed by the social worker, waivers after a death, others), band, ward or department, approver and month, against the budget. | Elevate exploratory work |
|  | Show the fairness of charity decisions: patients with similar assessments and the bands they received. | Elevate exploratory work |
| Waive for an event | Let the administrator mark an event, such as a free clinic or disaster, so that no payment is requested from its patients, and show the cashier which patients are part of it. | Elevate exploratory work |
| Watch the charity fund | Show the charity fund's budget, spending and commitments by month, and its last known balance with the time it was updated. | Elevate exploratory work |
| Write off | Propose write-offs for approval, by the hospital's rules. | Elevate exploratory work |

### 18. Finance (complete financial accounting)


#### RF-FIN-01 General ledger

*IFRS chart of accounts, journals, accounting periods. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Keep the chart of accounts | Import the chart of accounts from a spreadsheet, for example when a hospital starts or reorganizes its departments. | AHI 8.1.6; Accounting: double-entry |
| Post from operations | Post billing totals to the general ledger automatically, by type of charge and payer. | Accounting: double-entry |
|  | Post the day's takings to the ledger once, from the cashier's shift close, without retyping. | AHI 8.3.1.2; Accounting: double-entry |
|  | Post charity and waivers from billing to the ledger, each to the fund or budget line the hospital's rule sets. | Accounting: double-entry |
|  | Stop posting on an unknown department or account and name it, rather than posting to a default account. | Accounting: double-entry |
|  | Let ledger posting wait for the network, since nothing in finance must be posted during an outage. | Elevate exploratory work |
| Post journals | Let the accountant enter a journal that debits and credits accounts, such as an accrual, with a reason. | AHI 8.1.5; Accounting: double-entry |

#### RF-FIN-02 Accounts payable

*Supplier invoices, three-way match, payment runs. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Approve invoices | Let the accountant approve part of an invoice and hold the rest, with a reason. | Elevate exploratory work |
| Enter supplier invoices | Pass a supplier invoice from receiving to accounts for payment. | Elevate exploratory work |
|  | Warn when an invoice looks like one already entered: same supplier, invoice number or amount. | AHI 8.3.4.5 |
| Match invoices | Match the invoice, the purchase order and the goods received note line by line, showing each difference in quantity and price, so invoices are paid only for what arrived. | AHI 8.3.4.3 |
| Pay suppliers | Build a payment run from approved invoices that are due, and show the total by bank account. | Elevate exploratory work |
|  | Require two approvers for a payment run, within the limits each may approve, and record who approved what. | Elevate exploratory work |
|  | Produce the bank's payment file, so nobody retypes account numbers into the bank portal. | Elevate exploratory work |
|  | Handle a returned payment: reopen the invoice and flag the supplier's bank details for checking. | Elevate exploratory work |
|  | Print checks for suppliers paid by check. | AHI 8.3.4.6 |
|  | Link an amount held back to the supplier, so it is not forgotten or paid by mistake later. | Elevate exploratory work |

#### RF-FIN-03 Accounts receivable (non-patient)

*Insurer, employer and other balances posted from revenue cycle; aging. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Age balances | Show each employer's and insurer's balance by age (under 30 days, 30 to 60, 60 to 90, over 90), with the agreed payment terms. | AHI 8.3.1.4 |
| Balances | Link an insurer or employer balance to its contract, so the accountant can see the terms and the renewal date. | Elevate exploratory work |
| Match payments | Show payments not linked to a bill, and bills marked paid but not received. | Elevate exploratory work |
| Value receivables | Set the allowance for doubtful accounts, and show the net value of what is owed by the method the hospital chooses: the plain total, the allowance method or direct write-off. | AHI 8.3.1.3; AHI 8.3.1.5 |

#### RF-FIN-04 Cash and bank

*Bank accounts in several currencies, reconciliation. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Bank statements | Load bank statements from a file or the bank's connection, and say plainly when the figures are a day old. | Elevate exploratory work |
|  | Show each bank account's balance in its own currency and in the base currency, with the date and time of the last bank statement. | Elevate exploratory work |
| Hold cash | Record cash held overnight in the safe and who holds the keys, and show the accountant the cash waiting to be banked. | Elevate exploratory work |
|  | Record who moved cash and when, with two signatures. | Elevate exploratory work |
| Reconcile bank | Record each bank deposit and match it to the shift's cash report and the mobile money settlement, by payment method. | Elevate exploratory work |
|  | List bank receipts that are not yet matched to anything. | Elevate exploratory work |
|  | Record who prepared and who checked each bank reconciliation. | Elevate exploratory work |
| Reconcile the bank | Match bank lines to the ledger automatically where they agree, and list the rest. | Elevate exploratory work |

#### RF-FIN-05 Petty cash and expense claims

*Cash floats, staff expense claims and reimbursements. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Claim expenses | Record each expense claim with its receipt (a photo is enough), its purpose and the budget line it is charged to. | Elevate exploratory work |
| Expense claims | Refuse an expense claim without a receipt above a set amount, unless an approver accepts the reason. | Elevate exploratory work |
| Petty cash | Show the petty cash float's balance, and ask for a top-up when it falls below a set level. | Elevate exploratory work |

#### RF-FIN-06 Currencies

*Exchange rates, month-end revaluation (IAS 21). Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Revalue | Revalue foreign currency balances at month end, and show the gain or loss on its own line. | Accounting: IFRS; Accounting: double-entry |
| Set currencies | Let the hospital set the currency for entry and reporting, and the currency used to consolidate units that report in different currencies. | AHI 8.1.8.1; AHI 8.1.8.2; Accounting: IFRS |

#### RF-FIN-07 Budgeting and forecasting

*Operating and capital budgets, budget versus actual, forecasts. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Control spending | Show budget holders their lines: budget, committed, spent and remaining. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Check orders and payments against the budget line when they are placed (commitments), not only when paid. | Elevate exploratory work | — ● ● ● ● |
|  | Warn or block when spending exceeds the budget, as the hospital sets, and show who may approve the excess. | Elevate exploratory work | ○ ● ● ● ● |
|  | Transfer money between budget lines only with a reason and an approver. | Elevate exploratory work | — ● ● ● ● |
|  | Charge expense claims and charity to budget lines. | Elevate exploratory work | ● ● ● ● ● |
|  | Fill vacancies only against an approved, budgeted post. | Elevate exploratory work | — ● ● ● ● |
|  | Keep fund and grant budgets, for example the charity fund by month. | Elevate exploratory work | ○ ● ● ● ● |
| Forecast | Forecast the year by line: actuals to date plus the expected remainder. | Elevate exploratory work | — ○ ● ● ● |
|  | Forecast cash by month, with restricted money kept apart from free cash. | Elevate exploratory work | ○ ● ● ● ● |
| Link | Link each budget request to the risk, incident or replacement plan that justifies it. | Elevate exploratory work | — ○ ● ● ● |
| Prepare | Collect budget requests from departments in one place, including the IT lines, shown against this year's actual spending. | Elevate exploratory work | — ● ● ● ● |
|  | Import department budgets from a spreadsheet, with notes on how each figure was set. | AHI 8.4.1.1; AHI 8.4.1.4 | ○ ● ● ● ● |
|  | Start the budget from last year's actuals or budget, adjusted by a percentage per line. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Build staff costs from approved posts, with grades, allowances and statutory costs. | Elevate exploratory work | ○ ● ● ● ● |
|  | Keep operating and capital budgets separate, and mark capital items that donors might fund. | Elevate exploratory work | — ● ● ● ● |
|  | Budget income by payer: patients, insurers, the national scheme and grants. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Phase the budget by month: equally, by last year's pattern, or as typed. | Elevate exploratory work | ● ● ● ● ● |
| Report | Report budget against actual by department and line, with notes on large differences. | AHI 8.4.1.2 | ◐ ● ● ● ● |
|  | Compare this year with last year, for both actuals and budget. | AHI 8.4.1.3 | ○ ● ● ● ● |
|  | Use the same budget and budget-against-actual figures in the board pack and the church reports. | Elevate exploratory work | ● ● ● ● ● |
|  | Report grants in the funder's own budget lines. | Elevate exploratory work | ○ ○ ○ ● ● |
| Versions | Compare several budget versions side by side, for example national insurer rates unchanged, up 5% or down 5%. | Elevate exploratory work | — ● ● ● ● |
|  | Record approval of the budget by the board or church, with the minutes, and fix the approved version. | Elevate exploratory work | ● ● ● ● ● |
|  | Record a revised budget during the year as a new approved version, keeping the original. | Elevate exploratory work | — ○ ● ● ● |

#### RF-FIN-08 Fixed asset accounting

*Capitalization, depreciation (IAS 16), disposals, revaluation. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Depreciate | Run depreciation from the fixed asset register, with a depreciation report for all assets. | AHI 8.3.5; AHI 8.3.6; Accounting: IFRS; Accounting: double-entry |
| Plan replacements | Send the equipment replacement list to the budget and the fixed asset register. | Elevate exploratory work |
| Register assets | Record each item of equipment as a fixed asset, with its location, user and repairs. | AHI 8.6.1.1; AHI 8.6.1.3 |

#### RF-FIN-09 Restricted and donor funds

*Fund accounting for donor and denominational gifts. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Bring money in | Record a gift once in development and post it to the ledger and the right restricted fund from that same record, never typed twice. | Accounting: double-entry | ○ ● ● ● ● |
|  | Hold unidentified receipts, including gifts with an unknown campaign code, in a suspense account and list them until they are assigned to the right fund or campaign. | Accounting: double-entry | ● ● ● ● ● |
|  | Record pledges (promised gifts) and the payments against them. | Elevate exploratory work | — ○ ● ● ● |
| Endowments | Keep permanently restricted capital, and release only its earnings for use. | Elevate exploratory work | — — ○ ○ ● |
| Hold funds | Create a general operating fund automatically, and put every financial line in it unless another fund is chosen. | Accounting: double-entry | ● ● ● ● ● |
|  | Keep restricted funds with their purpose, terms, donor letter and end date. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Classify funds as without restriction, temporarily restricted (by purpose or time) or permanently restricted (endowment, earnings only). | Elevate exploratory work | ◐ ● ● ● ● |
|  | Keep board-designated funds (money the board sets aside but could release), and record any release from them as an approved transfer. | Elevate exploratory work | — ○ ● ● ● |
|  | Keep a fund in the currency the donor gave as well as the base currency, with the exchange rate on each day and any bank charge as a separate cost. | Accounting: IFRS | — ● ● ● ● |
|  | Open a restricted fund quickly for an event, and take gifts into it. | Elevate exploratory work |  |
| Report | Produce a fund statement for each donor or grant, showing exactly what its money paid for, that development can share without any patient's name. | Law: data protection | ○ ● ● ● ● |
|  | Roll funds up into the restriction classes used by the statutory and denominational statements. | Accounting: IFRS; Accounting: IPSAS | ● ● ● ● ● |
|  | Show fund balances on the administrator's and board's dashboards, with charity given, rate of spending and the gifts that filled the fund. | Elevate exploratory work | ○ ● ● ● ● |
| Spend from a fund | Choose the fund when spending (charity approval, purchase, payroll line), with charity approvals choosing the charity fund automatically. | Elevate exploratory work | ◐ ● ● ● ● |
|  | Let the social worker request help from a restricted donor fund, within its purpose. | Elevate exploratory work |  |
|  | Show a restricted fund's terms whenever someone tries to use it, and warn or block spending outside its purpose, as the hospital sets. | Elevate exploratory work | ○ ● ● ● ● |
|  | Record the release from restriction automatically when restricted money is spent, linked to the spending that caused it. | Accounting: double-entry | ● ● ● ● ● |
|  | Transfer money between funds only with a reason and an authorized approver. | Accounting: double-entry | ● ● ● ● ● |
|  | Allow internal borrowing from a restricted fund, for example as a bridge for a capital project, only where its terms allow, with the approver and repayment date, and record the repayment when the expected money arrives. | Elevate exploratory work |  |
| Watch funds | Show each fund's balance: received, spent, committed, remaining, and on what. | Elevate exploratory work | ● ● ● ● ● |
|  | Show each fund's budget by month and rate of spending, how long it will last, and alert when spending runs ahead, so the board sees when to appeal. | Elevate exploratory work | ○ ● ● ● ● |
|  | Show restricted funds separately from money the hospital may use freely, so they cannot be mistaken for spare cash. | Elevate exploratory work |  |

#### RF-FIN-10 Grants

*Grant budgets, spending, donor reports. Defaults: A ○ · B ○ · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Report to funders | Produce a grant report from the clinical records and the ledger, counting cases without identifying anyone. | Law: data protection |
| Track grants | Show grant spending against the grant's budget, by line. | Elevate exploratory work |

#### RF-FIN-11 Cost accounting

*Cost per department, service and patient. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Analyze costs | Show income, costs and patients by payer for a clinic or department. | Elevate exploratory work |
|  | Show support service costs per patient day by month, such as food, housekeeping, laundry and waste, and what changed. | Elevate exploratory work |
| Charge costs | Charge stock issues to the receiving ward's cost center. | Elevate exploratory work |
|  | Pass vehicle fuel costs to the accounts by vehicle and department. | Elevate exploratory work |
| Cost events | Track the costs, supplies and patients of an event or cost center, such as an outbreak or a mass-casualty accident, across stores, pharmacy and payroll, so the hospital can report them and seek help. | AHI 8.1.4 |

#### RF-FIN-12 Tax

*VAT/TVA and withholding tax returns per country. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Statutory liabilities | Create the liabilities for tax, insurer contributions and pension, with their due dates, so they are paid on time. | Accounting: double-entry; Law: tax and statutory contributions |
| Tax receipts | Apply the tax authority's receipt rules from the country pack, without changes for each hospital. | Law: tax receipts |
|  | Send receipt details to the tax authority where the law requires it, and queue them when offline. | Law: tax receipts |
| Withholding tax | Calculate withholding tax where the law requires it, and print the certificate for the supplier. | Law: withholding tax |

#### RF-FIN-13 Payroll journal interface

*Imports payroll totals into the ledger (payroll itself is out of scope). Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Import payroll | Import payroll totals from a file in an agreed format, by department and cost center, and check that they balance. | Accounting: double-entry |

#### RF-FIN-14 Treasury and loans

*Cash forecasting, investments, loans and repayments. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Borrowing | Show the overdraft limit and its cost. | Elevate exploratory work |
|  | Record decisions on borrowing and overdrafts, and who approved them. | Elevate exploratory work |
| Forecast cash | Forecast cash by week: supplier payments due, payroll, and what each insurer and employer is expected to pay, based on how late they usually pay. | Elevate exploratory work |

#### RF-FIN-15 Financial close

*Month-end and year-end checklist, accruals, close sign-off. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Close the month | Show a month-end checklist with each task, its owner and whether it is done. | Elevate exploratory work |
|  | Before the month is closed, bring in totals from billing, the cashier, mobile money, the bank, the stores and the pharmacy, and show where they disagree with the ledger. | Accounting: double-entry |
|  | Suggest accruals for goods received but not yet invoiced. | Accounting: double-entry |
|  | Lock a closed month; reopening it needs a reason and an approver, and is recorded. | Accounting: double-entry |

#### RF-FIN-16 Financial statements and management accounts

*IFRS statements, monthly management accounts, board financial pack. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Produce statements | Produce the management accounts and the IFRS statements from the closed month without spreadsheets: a trial balance for any period, a balance sheet compared with last year, income statements by department or profit center, a cash flow statement and a statement of changes in equity. | AHI 8.1.1.1; AHI 8.1.1.2; AHI 8.1.1.3; AHI 8.1.1.4; AHI 8.1.1.5; AHI 8.1.1; Accounting: IFRS; Accounting: double-entry |
|  | Consolidate the statements of units that keep their own profit and loss, such as an outlying clinic or a school of nursing. | AHI 8.1.2 |
|  | Value stock on hand by the hospital's costing method, for the accounts. | Accounting: IFRS |
|  | Export any statement to a spreadsheet with all its labels and headings. | AHI 8.1.7 |

#### RF-FIN-17 Denominational reporting

*Reports required by the union, division and General Conference. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Church reports | Produce the church organization's reports and returns, including gift figures, in its required format from the same ledger figures as the board pack. | AHI 8.5.3; AHI 8.5.4 |
| Reporting calendar | Keep a list of the reports each recipient expects and how often, and show which are due: monthly statements to the conference and union, quarterly statements to the union and Adventist Health International, and year-end statements with next year's operating and capital budget for the board. | AHI 8.5.3; AHI 8.5.4; AHI 8.5.5 |

#### RF-FIN-18 Capital projects and construction in progress

*Approved capital projects: budget, funding sources, commitments, costs held as construction in progress, then capitalized into fixed assets. Defaults: A — · B ◐ · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Approve | Record project approval by the board or church with the minutes attached, and fix the approved budget so it cannot change without a new approval. | Elevate exploratory work | — ● ● ● ● |
| Commit | Record tenders, contracts and orders as commitments against budget lines, with each contract's value, retention and defects period. | Elevate exploratory work | — ◐ ● ● ● |
|  | Check each order against the budget line and the money actually available, not just promised. | Elevate exploratory work |  |
|  | Approve variations to scope or price at the right level before they are committed, and show the contingency remaining after each. | Elevate exploratory work | — ● ● ● ● |
| Finish | Capture the practical completion snag list with photographs, offline. | Elevate exploratory work | — ○ ● ● ● |
|  | Accept and commission equipment before use, and enter it in the equipment register with its maintenance plan. | Elevate exploratory work | — ● ● ● ● |
|  | Capitalize the project: move costs from construction in progress into fixed assets, split into components with their own useful lives, and start depreciation. | Accounting: IFRS; Accounting: double-entry | — ● ● ● ● |
|  | Keep the link from each asset back to the project and the sources that paid for it. | Elevate exploratory work |  |
|  | Release retention only at the end of the defects period, after the defects are signed off. | Elevate exploratory work | — ○ ● ● ● |
|  | Close the project with a final account, showing unspent money in each source and returning or reallocating it within its terms. | Elevate exploratory work | — ● ● ● ● |
| Make the case | Hold a capital request with its need, options, cost estimates, running costs, supporting documents and evidence, such as patients referred out for a service the hospital lacks, shown against the current capital budget and reserves. | Elevate exploratory work | — ◐ ● ● ● |
| Plan | Create a project budget by line, with contingency. | Elevate exploratory work | — ◐ ● ● ● |
|  | Record a funding plan that links each source to its fund, grant, campaign, appropriation or loan, with its conditions. | Elevate exploratory work | — ● ● ● ● |
|  | Record project milestones and dates, only as far as the finances need. | Elevate exploratory work | — ○ ● ● ● |
| Report | Produce project reports for the board, each donor or grant-maker, and the church. | Elevate exploratory work | — ● ● ● ● |
| Spend | Record each contractor's certificate of progress, the payment, the retention withheld and the running total. | Elevate exploratory work | — ○ ● ● ● |
|  | Hold project costs as construction in progress, and start depreciation only from the date the asset is in use. | Accounting: IFRS | — ● ● ● ● |
|  | Charge each cost to the project, the right budget line and the right funding source in one entry. | Accounting: double-entry |  |
|  | Charge costs to funding sources in the agreed order (for example the grant first, for building only), apply it automatically, and suggest which source can pay now. | Elevate exploratory work | — ● ● ● ● |
|  | Record donated equipment and in-kind gifts at a fair value, linked to the project. | Elevate exploratory work | ○ ● ● ● ● |
| Watch | Produce the project report: budget, committed, spent, retention, remaining, forecast to complete, and funding by source. | Elevate exploratory work | — ● ● ● ● |
|  | Show each funding source as needed, received, pledged and gap, with a cash forecast of when money is needed and when it is expected. | Elevate exploratory work | — ● ● ● ● |

### 19. Advancement and development


#### RF-ADV-01 Donor relationships

*Donors, churches and partner organizations, with their history of giving. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Handle donor requests | Record a donor's request with what was granted at once, what must wait, and the decision and its reason. | Elevate exploratory work |
|  | Record offers of help and send them to the right department. | Elevate exploratory work |
| Keep donor records | Keep donors, churches and partner organizations in one record each, sharing a funder contact with the development office rather than duplicating it. | Elevate exploratory work |
|  | Link a visiting team, its gifts and the equipment it brings to the partner church that sends it, as a donor relationship. | Elevate exploratory work |
|  | Keep donor records separate from patient records, even when a donor is also a patient. | Law: data protection |
|  | Record each donor's preferences: how they want to be thanked and contacted, and whether they want to be named. | Elevate exploratory work |
| Manage donors | Let the development officer read donor records and draft letters offline, and save them when the network returns. | Elevate exploratory work |
| Merge duplicate donors | Suggest possible duplicate donors by name, phone and email, let a person merge them, and keep every gift and letter from both records with who merged them. | Elevate exploratory work |
| Respect donor wishes | Stop every queued appeal and message to a donor at once on request, keep only what the law requires for as long as it requires, and offer a restriction instead of erasing records the hospital must keep. | Law: data protection |

#### RF-ADV-02 Gifts and acknowledgments

*Recording gifts, receipts and thank-you letters, linked to restricted funds. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Acknowledge gifts | Show gifts not yet thanked, and how long they have waited. | Elevate exploratory work |
| Keep and retire records | Keep gift records for the period the country pack sets, then make each one anonymous, keeping the amounts in the accounts. | Law: data protection; Law: financial record retention |
| Pledges | List overdue pledges with the donor's contact history. | Elevate exploratory work |
| Reconcile with finance | Show gifts in development and in the ledger side by side, and list any that differ. | Elevate exploratory work |
| Record gifts | Record a gift once: donor, amount, currency, date, purpose and any restriction, with the donor's letter attached. | Elevate exploratory work |
|  | Record a gift in memory of someone, with the family as the donor. | Elevate exploratory work |
|  | Bring in mobile money gifts with the giver's phone number, the amount and the campaign code they used. | Elevate exploratory work |
|  | Queue gifts from the online giving page and bring them in when the connection returns, without losing or doubling any. | Elevate exploratory work |
| Thank donors | Prepare thanks by type of donor and gift, such as SMS for small mobile gifts and letters for others, in the donor's language. | Elevate exploratory work |

#### RF-ADV-03 Campaigns and appeals

*Fundraising campaigns and their results. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Publish progress | Produce a progress figure for public display, without donors' names unless they agreed. | Law: data protection |
| Run a campaign | Show a campaign's target, gifts received, pledges outstanding and the number of givers. | Elevate exploratory work |
|  | Link a campaign to the budget for what it will buy. | Elevate exploratory work |
|  | Let the development office use a department's list of needs, such as equipment due for replacement, in a donor appeal. | Elevate exploratory work |

#### RF-ADV-04 Sponsored patient care

*Sponsors who fund a patient's surgery or treatment, with reports back to them. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Enroll sponsored patients | Link a patient to a sponsored care program, with the family's consent. | Law: data protection |
|  | Record whether the patient agrees to share their name, story or photo with the sponsor, and use only what they agreed to. | Law: data protection |
| Pay from sponsorship | Split a charge between the patient and a sponsor. | Elevate exploratory work |
|  | Link each sponsored patient's charity to the sponsor's gift or fund with the amount, showing the sponsor's balance and how many patients it has helped. | Elevate exploratory work |
| Protect patient privacy | Show the development officer only the amount, date and type of sponsored care, never the patient's clinical record. | Law: data protection |
| Report to sponsors | Keep what a donor may see separate from the record, and only with the patient's consent. | FHIR Consent |

#### RF-ADV-05 Donor impact reporting

*Showing donors what their gifts achieved, without identifying patients. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Report impact | Build donor impact reports from the fund statement and charity records, giving results as counts, never with patients' names or identifiers. | Law: data protection |
|  | Record how a donor's gift was used, so the donor can be told how it helped without naming the family. | Law: data protection |
|  | Use the same figures in donor reports and the board's mission report. | Elevate exploratory work |
|  | Insert only patient stories with a valid consent, and warn if a consent has been withdrawn. | Law: data protection |
| Track reports | Remind the development officer of donor reports due, with their dates and each funder's format. | AHI 8.5.4 |
|  | Keep a copy of every donor report as sent. | Elevate exploratory work |
| Use patient stories | Record consent for photographs and stories: who agreed, who asked, for what use and limits (such as no name or no photo), for how long, and how to withdraw. | FHIR Consent |
|  | Keep a story with its consent so it is never used beyond what was agreed, and when the patient withdraws, show where it was used. | FHIR Consent |
|  | Show the development officer only patients who have agreed to be contacted for stories, never the ward list. | Elevate exploratory work |

## Domain 5: Institutional Operations


### 20. Human resources


#### IO-HRM-01 Staff records

*Employees, contracts, departments (separate from patient records). Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Keep staff records | Keep a staff record with the person's details, photo, education, date hired and professional credentials. | AHI 8.9.1.1; FHIR Practitioner |
|  | Keep important letters to a staff member, such as a letter of praise or a written warning, on the staff record, visible only to HR and the manager. | AHI 8.9.1.2 |
|  | Record every change to the staff list, with who made it. | Elevate exploratory work |
|  | Link each staff member's costs to an approved post. | Elevate exploratory work |
|  | Show the day's HR work and what is still open, by the person responsible. | Elevate exploratory work |
| Manage leavers | Make a leaver's last day stop their pay, sign-in and housing automatically, and tell security so badges and keys are recovered. | Elevate exploratory work |
| Staff records | Record each staff member's signed confidentiality pledge with the date. | Elevate exploratory work |

#### IO-HRM-02 Licenses and credentials

*Professional licenses, certificates, expiry alerts. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Act on expired licenses | Flag a person on duty or on the roster with an expired license at once to HR and their manager, and block their clinical work with a clear message. | Law: professional licensing |
|  | Record when a person was taken off clinical duty for an expired license, and when the license was renewed. | Elevate exploratory work |
| Check licenses | Check a license against the council's online register where the country offers one, and record the check. | Elevate exploratory work |
| Track licenses | Keep each license document on the staff record, with its number, dates and who checked it. | AHI 8.9.1.1; FHIR Practitioner |
|  | Record driver's licenses and first-aid certificates for drivers, with warnings before they expire. | Elevate exploratory work |
|  | Record a counselor's supervision and training toward their license, without patient details. | Elevate exploratory work |
| Warn before expiry | Show licenses expiring soon, with professional development points so far, and warn the person and their manager at set times before (for example, 90, 60 and 30 days) and again on the day. | Elevate exploratory work |

#### IO-HRM-03 Medical staff privileges

*What each doctor is approved to do. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Enforce privileges | Stop an order or procedure booking that is outside the person's privileges, and say why. | Elevate exploratory work |
| Grant privileges | Let the medical superintendent grant a privilege with its evidence (logbook entries), a start date and a review date. | Elevate exploratory work |
|  | Record what each doctor and clinical officer, including visiting doctors, may do alone, under supervision or not at all, as approved by the medical staff committee. | Elevate exploratory work |
| Hold privileges | Hold each clinician's privileges, by cadre and by person: what they may order and do. | Elevate exploratory work |
| Review privileges | List privileges and licenses due for renewal, with the evidence for each. | Elevate exploratory work |
|  | Show each surgeon's operations by type, for the review of privileges. | Elevate exploratory work |

#### IO-HRM-04 Workforce scheduling

*Duty rosters, on-call, shift coverage, swaps. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Approve extra shifts | Show extra shifts and overtime worked for approval, and record who approved them. | Elevate exploratory work |
| Approve the roster | Show all wards' rosters for approval with rule breaks marked (missing skills, too many nights, leave clashes, licenses expiring), let the matron approve or return them with a comment, and show staff their own shifts. | Elevate exploratory work |
| Build the roster | Build the roster from rules (shift patterns, leave, fair nights and the skills each shift needs), starting from the previous month's roster, with hours and overtime shown. | Elevate exploratory work |
|  | Record each nurse's skills (for example blood checks, controlled drugs, midwifery, pediatrics), so cover fits the ward. | Elevate exploratory work |
|  | Show staff who are free, qualified for the ward, licensed and within the hours rule for a given shift. | Elevate exploratory work |
|  | Warn when an assignment breaks the rest or hours rule, and require a reason and an approver to go ahead. | Law: labor law |
|  | Show the cost of overtime in each roster, for the hospital's budget. | Elevate exploratory work |
|  | Never count students in ward staffing figures. | Elevate exploratory work |
| Call in staff | Keep a call-in list of staff who live nearby, with current phone numbers, and let the supervisor call them in by message and see who answered and when they arrived. | Elevate exploratory work |
|  | Record the hours worked by staff called in, including during an emergency, and pass them to the payroll inputs. | Elevate exploratory work |
| Cover absences | Show who is actually on duty in every ward and department against the roster, with absences as they are reported and the cover arranged. | Elevate exploratory work |
|  | Show today's roster for housekeeping, porters and laundry, with absences, and let the supervisor move staff between areas. | Elevate exploratory work |
|  | Let the supervisor move a nurse to another ward for part of a shift, so both wards' rosters show it. | Elevate exploratory work |
| Cover shifts | Show the supervisor that a ward is short while a nurse is busy with a family. | Elevate exploratory work |
| On call | Show who is on call for theater and the mortuary, with their phone numbers. | Elevate exploratory work |
| Plan shift staffing | Show the coming shift's roster against expected patients and their needs, ward by ward, so gaps are seen in time (for example, night gaps before evening) and cover goes where it is most needed. | Elevate exploratory work |
|  | Show patients per nurse for the shift, and let the nurse in charge ask the nursing office for cover. | Elevate exploratory work |
|  | Let a ward request close observation (one nurse for one patient) and show it on the roster. | Elevate exploratory work |
|  | Send the night staffing plan to the night supervisor and the nursing office. | Elevate exploratory work |
|  | Let the matron mark staff as assigned to isolation, and warn if the roster sends them to another ward. | Elevate exploratory work |
| Report staffing | Report nurses per patient by ward and shift, and shifts below the hospital's safe minimum, next to patient harm. | Elevate exploratory work |
| Roster checks | Warn when a roster places the same nurse in isolation and with vulnerable patients. | Elevate exploratory work |
| Safe staffing | Show nurses on duty against patients and their needs for every ward on one screen, including close observation orders, with wards below their safe level marked. | Elevate exploratory work |
|  | Warn when a unit's nurse-to-patient ratio passes the hospital's limit. | Elevate exploratory work |
|  | Let the nurse in charge ask the nursing office for help, and see the answer. | Elevate exploratory work |
| Show who is on call | Show who is on call for each service (doctors and the consultant behind them, anesthesia, pharmacy, laboratory, radiography, mortuary, maintenance, biomedical engineering, IT) and how to reach them, including to the emergency department while the ambulance is away. | Elevate exploratory work |
|  | Show the on-call doctor the patients they are covering across wards, and how to reach each day doctor. | Elevate exploratory work |
| Staffing moves | Record each staff move between wards with a reason, for the monthly staffing report. | Elevate exploratory work |

#### IO-HRM-05 Time and attendance

*Clock-in and clock-out. Out of scope for now; sickness absence is under Leave, extra shifts under the roster. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Correct time records | Flag a time clock whose clock is wrong, and let human resources correct the affected punches with a reason. | Elevate exploratory work |
| Record clock-ins | Keep the clock-in point working offline, storing each punch with the time it was made, not the time it synced. | Elevate exploratory work |

#### IO-HRM-06 Leave

*Requests, approvals and balances, and unplanned absence such as sickness. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Record sickness absence | Record sickness absence once, from the ward, without the HR office retyping it. | AHI 8.9.1.3 |
|  | Record the return to work and ask for a sick note when the hospital's rule requires one (for example, after two days), closing the absence. | Elevate exploratory work |
|  | Prompt a return-to-work conversation after an absence, as the hospital's policy sets. | Elevate exploratory work |
| Report absence patterns | Show sickness and overtime by department and month, with patterns marked, to HR and the person's manager, never by named person, without the medical reason and without labeling anyone. | Law: data protection |
| Request leave | Show each person's leave balance by type: annual, sick, maternity, compassionate and study. | AHI 8.9.1.3 |
|  | Send a leave request to the right approver, show its effect on the roster before approval, and tell the person the outcome. | Elevate exploratory work |

#### IO-HRM-07 Recruitment and onboarding

*Vacancies, applicants, orientation. Out of scope. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Onboard staff | Keep an orientation checklist with who signed off each item. | Elevate exploratory work |
| Recruit staff | Record applicants from email or paper, and shortlist them against the criteria. | Elevate exploratory work |
|  | Record conflicts of interest declared by interview panel members. | Elevate exploratory work |
| Vacancies and applicants | Keep applicants' data only as long as law and policy allow. | Law: data protection |
|  | Record a vacancy against an approved post and budget line, with who approved it. | Elevate exploratory work |

#### IO-HRM-08 Performance appraisal

*Goals and reviews. Out of scope. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Protect fairness | Keep sickness and staff health information out of appraisals. | Law: data protection |
|  | Never record staff attendance at worship, and never use it in appraisals or reports. | Elevate exploratory work |
| Run appraisals | Show appraisals and follow-ups due, booked and done by manager, and remind the manager when they are due. | Elevate exploratory work |
|  | Keep each finished appraisal on the person's record, for the next one. | AHI 8.9.1.4 |
|  | Record supervision meetings with what was agreed, visible only to the person and their supervisor. | Elevate exploratory work |

#### IO-HRM-09 Occupational health

*Staff immunizations, needle-stick injuries, fitness to work. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Decide fitness to work | Record an exclusion from work for infection reasons separately from ordinary sickness, so it is not counted against the person. | Elevate exploratory work |
|  | Keep each food handler's medical certificate with its expiry date, and warn before it expires. | Law: food hygiene |
| Keep staff health private | Keep staff health information (illness, injuries, results, treatment and reasons for sickness) private to occupational health, so managers see only that the person is off work and colleagues cannot open it. | Law: data protection |
|  | Show HR staff health follow-ups only as due or done, with no clinical details. | Law: data protection |
| Monitor radiation dose | Record each staff member's radiation dose results privately, and warn when they are high. | Law: radiation safety |
| Record exposures and injuries | Let any staff member report an injury or exposure at work at once, from where they are, recording what happened, where, when, the source if known, the first aid and the risk, as quickly during a major event as at any other time. | Elevate exploratory work |
|  | Show the time since an exposure, so post-exposure prophylaxis starts within the target time (usually within two hours). | Elevate exploratory work |
|  | Schedule follow-up tests after an exposure (for example, at 6 weeks and 3 months), and remind the occupational health nurse. | Elevate exploratory work |
| Staff health | Show a staff member's vaccination status, and record consent for tests. | Elevate exploratory work |
| Staff injuries and exposures | Start an incident report about the cause of a staff injury or exposure, kept separate from the staff member's health record, and send it to infection prevention and the area's supervisor without their test results. | Elevate exploratory work |
| Support staff | Let staff ask for private support through occupational health, including after a distressing event, without their manager seeing. | Elevate exploratory work |
|  | Record a staff debrief as staff support, with no names in the hospital's figures. | Elevate exploratory work |
|  | Let the chaplain offer staff support without recording who came or what was said. | Elevate exploratory work |
| Track staff immunizations | Record staff vaccinations, remind staff in high-risk jobs privately when a dose is due, and show supervisors each group's status only as "due" or "complete". | FHIR Immunization |

#### IO-HRM-10 Volunteers and mission teams

*Visiting medical teams and volunteers: credentials, schedules, licenses. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Give access | Record mission team members as volunteers, and limit what each can see and do in the system to what they are licensed and approved to do here. | Elevate exploratory work |
|  | Create sign-ins for visiting staff and volunteers that end automatically on the last day of the visit. | Elevate exploratory work |
|  | Record the team's language, so the system can be used in English when it is not the hospital's language. | Elevate exploratory work |
| Prepare a visit | Hold each visiting team's visit in one place: the team, its dates, the equipment it brings, the paperwork, and who is responsible for each part. | Elevate exploratory work |
|  | Track each visitor's documents (home license, temporary national license, privileges, visit dates), show what is missing before the visit, and warn if a license expires during it. | Elevate exploratory work |
| Report the visit | Count the work done during a team's visit (operations, clinics, training) without identifying patients. | Elevate exploratory work |
| Schedule the team | Show the team's schedule and the local supervisor for each person. | Elevate exploratory work |
| Visiting clinicians | Keep a record for each volunteer clinician: home license, temporary local license, dates, role, and the local supervisor. | Law: professional licensing |
| Visiting teams | Check a visiting surgeon's license and privileges before a surgical camp. | Elevate exploratory work |
|  | Record each visiting team's agreement, including rules on photographs and social media. | Elevate exploratory work |

#### IO-HRM-11 Staff housing

*Housing on mission compounds. Defaults: A ○ · B ● · C ● · D ○ · E ○.*

| Capability | Feature | Sources |
|---|---|---|
| Allocate housing | Show staff houses, who lives in each, and when each is expected to be free. | Elevate exploratory work |
|  | Keep a waiting list for housing, ordered by the hospital's priority rules. | Elevate exploratory work |
| Book guest houses | Book guest houses for visitors' dates. | Elevate exploratory work |

#### IO-HRM-12 Payroll inputs

*Monthly changes for the payroll bureau or system: starters, leavers, unpaid leave, extra hours, allowances, rent. Payroll itself is out of scope. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Check payroll changes | Show what changed since last month, person by person, for a second person to check. | Elevate exploratory work |
|  | Compare the payroll with last month and with the budget, and show large changes. | Elevate exploratory work |
|  | Compare the people paid with the people employed and on duty, and list the differences. | Elevate exploratory work |
| Prepare payroll changes | Produce the month's payroll changes from staff records, attendance, overtime, unpaid leave and housing rent, with no retyping. | Elevate exploratory work |
|  | Never include health information in payroll changes. | Law: data protection |
| Send payroll changes | Send the changes in the payroll bureau's format, and keep a copy of what was sent. | Elevate exploratory work |

### 21. Supply chain


#### IO-SUP-01 Item master

*One catalog of items, units, pack sizes, codes. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Add items | Add a new item to the item list only with approval, so wards and billing know it. | Elevate exploratory work |

#### IO-SUP-02 Inventory and stores

*Stock by store, reorder levels, stock counts. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Count stock | Support a blind count, where the counter does not see the balance. | Elevate exploratory work |  |
|  | Show count differences, ask for a reason, and send adjustments above a set value for approval. | Elevate exploratory work |  |
|  | Make a count list for one section, to be counted on a tablet without showing the expected numbers. | Elevate exploratory work |  |
| Department stores | Show a department's own stock (ward, clinic, theater store room), with recent use, what is low and what expires soon, including the emergency tray, and raise requests to the store from it. | Elevate exploratory work |  |
|  | Show theater stock used during the day against what was there at the start of the day. | Elevate exploratory work |  |
|  | Keep a list of spare network equipment and where it is. | Elevate exploratory work |  |
| Infection prevention supplies | Show stock of key infection prevention supplies (gloves, gowns, chlorine, alcohol hand rub), with warnings when low. | Elevate exploratory work |  |
| Keep stock records | Keep for each item in each store the quantity on hand, the maximum the store should hold, the reorder level, and where it is kept. | AHI 8.6.1.2; AHI 8.6.1.3; FHIR InventoryItem |  |
|  | Show the storekeeper on one screen requests waiting (urgent first), items below reorder level, deliveries due and items near expiry. | Elevate exploratory work |  |
|  | Never delete an issue; correct it with a reason, keeping both entries. | Elevate exploratory work |  |
|  | Record an item opened and not used as waste, with the reason. | Elevate exploratory work |  |
|  | Record items that must be kept cold, and how they were transported. | Elevate exploratory work |  |
| Laboratory stock | Show the laboratory its own stock of reagents and test kits, with the days left at the current rate of use and what suppliers still owe. | AHI 8.6.2.2 |  |
| Stock printing supplies | Show supplies for printers, such as wristbands and labels, as stock with a low-stock warning. | Elevate exploratory work |  |
| Track implants | Record each implant used, from its sticker, with its size and batch or serial number, on the patient's record and in the theater's implant stock, and bring it into the operation note. | Elevate exploratory work |  |
|  | Keep a stock of loose implants (such as pins and screws) with their batch numbers, and record which went into which set. | Elevate exploratory work |  |
|  | Count implants like instruments (issued, used, returned) against the tray card, so a missing one is noticed. | Elevate exploratory work |  |
| Value stock | Show the value of stock issued and received, and post the stock value and adjustments to the accounts at month end. | AHI 9.1.1 |  |
| Ward stock | Take supplies used for a patient off the ward count, with tasks recording their own (a dressing uses a dressing pack and gauze) and others recorded at the bedside, never blocking care on a short count. | Elevate exploratory work | ● ● ● ● ● |
| Work offline | Keep issuing, receiving and counting with no network using the balances on the store's computer, recording who took each item, and show remote stores' balances and request status when the device syncs. | Elevate exploratory work |  |

#### IO-SUP-03 Requisitions and distribution

*Ward and department requests, issues, transfers between stores. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Issue | Issue by batch, oldest expiry first, showing the expiry date on the issue and on the receiving department's stock. | Elevate exploratory work | — ● ● ● ● |
|  | Part issue, with the balance owed shown to both the store and the ward. | Elevate exploratory work | — ● ● ● ● |
|  | Issue an item for one patient, recording the batch, so it can be traced if the batch is recalled. | AHI 8.6.2.4 |  |
|  | Take an electronic signature from the staff member who collects the items at the store. | AHI 8.6.3.5 |  |
|  | Allow quick issues to departments in an emergency without full requests first, and afterward link them to the event and record what was used, on which patients where known, and what was returned. | Elevate exploratory work |  |
| Issue items | Record who received an item, with a signature on the device. | AHI 8.6.3.5 |  |
| Issue to departments | Show the day's issues by department, receipts, and requests still waiting. | Elevate exploratory work |  |
| Move | Transfers between stores (main store to ward or after-hours cupboard, ward to ward) and returns to the pharmacy. | AHI 8.6.2.3 | — ● ● ● ● |
|  | After-hours cupboard: its stock shown to the night supervisor, and what was taken, for which patient. | Elevate exploratory work | — ● ● ● ● |
|  | Record oxygen cylinders moved between areas, so they can be found. | Elevate exploratory work |  |
| Receive | Receive on the ward, closing the request on both sides; controlled drugs with a second nurse. | AHI 8.6.3.5; FHIR SupplyDelivery; Law: controlled drugs | — ● ● ● ● |
|  | Issued but not yet received, shown to both sides. | Elevate exploratory work | — ● ● ● ● |
|  | Show the ward what it is short of, what is on its way and when, and what is still owed, from both the pharmacy and the store. | Elevate exploratory work |  |
| Report | Use and cost by ward and department. | Elevate exploratory work | — ● ● ● ● |
|  | Record the time from request to delivery, especially for urgent requests. | Elevate exploratory work |  |
| Request | Top up to par level in one click, split by who fills it (pharmacy or store), with quantities suggested from the department's use. | Elevate exploratory work | — ● ● ● ● |
|  | Urgent request for a patient's dose at the top of the pharmacy's queue, alerting the pharmacy with the patient and the time the dose is due. | Elevate exploratory work | — ● ● ● ● |
|  | Request for items the ward does not usually keep. | Elevate exploratory work | — ● ● ● ● |
|  | Show when a dose is due but the medicine is not on the ward, and let the nurse request it from the pharmacy, linked to the order. | FHIR SupplyRequest |  |
|  | Let any department (ward, theater, mortuary, ambulance, housekeeping) request supplies from the main stores or pharmacy and follow the request's progress. | FHIR SupplyRequest |  |
|  | Take requests on the hospital's standard form, and send them to the store only after the nurse in charge, or whoever the hospital names, has approved them. | AHI 8.6.3.1; AHI 8.6.3.2; AHI 8.6.3.3; FHIR SupplyRequest |  |
|  | Allow an emergency requisition outside the monthly cycle, issued and received with quantities. | Elevate exploratory work |  |
|  | Accept requests sent from wards when the network returns, in the order they were made. | Elevate exploratory work |  |
|  | Let the requester and the pharmacist exchange short messages about a request, kept with it. | AHI 9.1.2; FHIR Communication |  |
|  | Show a request that arrives after closing as waiting for the morning, tell the ward when it will come, and show who is on call for the stores for urgent needs. | Elevate exploratory work |  |
| Review requests | Show each request with the ward's usual use and stock, so a large request stands out. | Elevate exploratory work |  |
|  | Show which requests are for one patient and which are routine top-ups. | Elevate exploratory work |  |
| Supplies used | Tasks use their supplies (a dressing, a transfusion, a procedure, a kit treatment); others recorded at the bedside, so department stock stays right without a daily tally and is not counted twice after offline work. | Elevate exploratory work | — ● ● ● ● |
|  | Shelf count corrected with a reason (never controlled drugs). | Elevate exploratory work | — ● ● ● ● |
|  | Supplies charged to the patient from the price list, including implants and costly items, if the hospital charges them. | FHIR ChargeItem | — ○ ○ ○ ○ |

#### IO-SUP-04 Purchasing

*Purchase orders, approvals, goods received. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Approve orders | Send each order to the right approver by amount, as the hospital's rules say, and then to the supplier. | Elevate exploratory work |
|  | Allow an emergency purchase outside the usual quotations or supplier, with the reason and a higher approver recorded. | Elevate exploratory work |
| Raise orders | Turn an approved request into a purchase order for the chosen supplier, letting the pharmacist adjust quantities and showing the cost against the budget. | Elevate exploratory work |
|  | Raise a purchase request from a work order, with the part, the supplier and the price. | Elevate exploratory work |
|  | Start an urgent purchase from a stock-out warning. | Elevate exploratory work |
| Receive goods | Receive a delivery against its purchase order, line by line, with quantity, batch, expiry and the brand actually sent, noting short and refused items. | AHI 8.6.2.1; FHIR SupplyDelivery |
|  | Warn when an item arrives with less time to expiry than the order or hospital accepts, and record expired or unsafe items refused, with the reason, for return or destruction. | Elevate exploratory work |
|  | Let the stores record a delivery offline, so it is matched when the invoice comes. | Elevate exploratory work |

#### IO-SUP-05 Suppliers

*Supplier records, terms, performance. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Keep supplier records | Keep each supplier's legal name, billing address and payment terms in the supplier record. | AHI 8.3.4.1; FHIR Organization |
|  | Keep duties apart: the person who adds a supplier cannot also enter that supplier's invoices. | AHI 8.3.4.4 |
| Measure performance | Report each supplier's deliveries: on time, complete, damaged or short-dated. | Elevate exploratory work |
|  | Record shortages, damaged items and rejected items, and what was agreed with the supplier. | Elevate exploratory work |
| Prevent fraud | Never change a supplier's bank details from one person's entry; require a second person, a recorded phone check on the number already held, and a warning on the next payment. | Elevate exploratory work |
|  | Keep a fraud attempt on the supplier's record, so the next person who sees a similar email is warned. | Elevate exploratory work |
| Supplier records | Record a contractor's license and its expiry, and warn before it expires. | Elevate exploratory work |

#### IO-SUP-06 Tenders and supply contracts

*Quotations, tenders, framework contracts. Defaults: A — · B — · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Evaluate offers | Check medicines offered by suppliers against the formulary and the minimum shelf life the country requires. | Elevate exploratory work |
| Run tenders | Record a tender's bids, scores, the committee's decision and each member's declaration of interest. | Elevate exploratory work |

#### IO-SUP-07 Expiry and recalls

*Near-expiry alerts, product recalls, destruction records. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Destruction | Write-off and destruction with witnesses, recording how the items were disposed of. | Elevate exploratory work | ● ● ● ● ● |
| Expiry | Stock expiring soon, everywhere it is held, with its value, including each clinic's coming month with the emergency tray first. | Elevate exploratory work | ● ● ● ● ● |
|  | Expired stock blocked from use. | Elevate exploratory work | ● ● ● ● ● |
|  | Move near-expiry stock to a store that will use it. | Elevate exploratory work | ○ ● ● ● ● |
|  | Return to the supplier for credit, recording expired stock removed with quantity and value. | Elevate exploratory work | ● ● ● ● ● |
| Recall | Quarantine a batch on every device at once, by scan where possible, alerting every ward that holds it, so it cannot be issued or dispensed even if still on the shelf. | Elevate exploratory work | ● ● ● ● ● |
|  | Find a batch everywhere: shelves, wards and patients it was dispensed to, with quantities. | Elevate exploratory work | ◐ ● ● ● ● |
|  | List the patients who received the batch, with contact details. | Elevate exploratory work | ○ ● ● ● ● |
|  | Contact patients by message. | Elevate exploratory work | ○ ○ ● ● ● |
|  | Recall report to the regulator, with the recall record kept. | Law: product recall | ● ● ● ● ● |
|  | Let a nurse put a batch on hold so it cannot be recorded as given, with the reason, and release it later, recording who gave the advice. | Elevate exploratory work |  |
| Recalls | Help contact the patients who took a recalled product home, where the hospital decides to. | Elevate exploratory work |  |
| Report | Expiry losses by item and value. | Elevate exploratory work | ● ● ● ● ● |
| Trace batches | Find every movement of a batch (in the pharmacy, issued to wards, and dispensed to patients) and list the patients who received it with their contact details, for the pharmacist only. | Elevate exploratory work |  |
| Write off stock | List expired, damaged and recalled items for write-off, with their value. | Elevate exploratory work |  |

#### IO-SUP-08 Donated goods

*Receiving and valuing donated supplies and medicines. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Accept donations | Record an offer of goods and send it to the right person (pharmacy, biomedical engineering, stores) to accept or decline. | Elevate exploratory work |
|  | Record a decision to refuse or return a donation, with the reason. | Elevate exploratory work |
|  | Record donated equipment before it arrives, so stores, biomedical engineering and finance expect it. | Elevate exploratory work |
| Manage program stock | Keep government and donor program stock separate from the hospital's own, and dispense program medicines from program stock only, with no charge to the patient. | Elevate exploratory work |
|  | Track program supplies of therapeutic feeds separately, with their stock, use and expiry. | Elevate exploratory work |
|  | Send program orders in the government's required format, and record what arrives. | Elevate exploratory work |
| Receive donations | Receive donated goods with the donor, the gift and a value for the books. | Elevate exploratory work |
|  | Record donated equipment with its donor, condition, power supply, parts it needs and fair value, linked to any project, for the donor's acknowledgment and the fixed asset register once accepted. | Elevate exploratory work |
|  | Keep donated stock separate in the books where the donor requires it. | Elevate exploratory work |

#### IO-SUP-09 Demand forecasting

*Forecasting use and planning purchases to avoid stock-outs. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Forecast use | Forecast use by item from past months, with seasons and known changes. | Elevate exploratory work |
|  | Show stock in days of use (for example laboratory reagents and test kits), and recalculate when use rises suddenly. | Elevate exploratory work |
|  | Show a department's weekly use of supplies, such as housekeeping's cleaning supplies, and warn when it rises sharply. | Elevate exploratory work |
| Plan purchases | Turn the forecast into a purchase plan and compare it with the budget. | Elevate exploratory work |
| Suggest orders | Suggest what to order and how much from use, stock, reorder level, unmet demand, orders already on the way and delivery time. | Elevate exploratory work |
|  | Count unmet demand (requests that could not be filled), so the next order is right. | Elevate exploratory work |
|  | Suggest vaccine and program orders from use, stock and the number of children and women due. | Elevate exploratory work |

### 22. Facilities and support services


#### IO-FAC-01 Bed management

*Bed board, bed status, transfers, isolation, discharge-today list. Defaults: A ○ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Assign beds | Let only staff given that role assign a patient to a bed, release a bed or mark it ready, updating the bed state for the whole hospital at once without anyone copying it. | AHI 5.3.1.2; FHIR Location |
|  | Let the bed manager assign a bed and tell the ward and the emergency department at once. | Elevate exploratory work |
|  | Show bed requests on the ward, and let the nurse in charge accept or give the expected time. | Elevate exploratory work |
|  | Let the bed manager or supervisor message a ward or the emergency department about a bed, and keep the conversation and replies with the bed request. | AHI 9.1.2; FHIR Communication |
| Bed board | Show beds by ward, with expected discharges today and patients waiting for a bed. | FHIR Location |
| Find a bed | Show every free bed, every bed expected to free up today with a time, and every patient waiting for a bed, by specialty. | AHI 5.3.1.1 |
|  | Show a unit's beds and who can move out, during a major event. | Elevate exploratory work |
| Isolation rooms | Show which isolation rooms and side rooms are free, and who is in the others and why. | Elevate exploratory work |
|  | Keep a readiness checklist for each isolation room, require an infection prevention sign-off before it is marked ready when the hospital chooses, and show the room's status on the bed board. | Elevate exploratory work |
| Manage boarders | Admit a patient to a bed on another team's ward, keeping the admitting team and doctor clear on every screen, and list boarders so they can be moved back. | Elevate exploratory work |
| Manage isolation | Show isolation needs against the isolation rooms available, and who is in each. | Elevate exploratory work |
|  | Record isolation precautions on the patient's record, and show them on the bed board, the bed sign and to everyone who opens the record, including cleaners and the kitchen. | FHIR Flag |
| Show bed pressure | Show beds by ward with expected discharges today, so the administrator sees where pressure is. | Elevate exploratory work |
|  | Record when a patient needed a unit and did not get a bed, for the monthly report. | Elevate exploratory work |
| Track bed status | Show which beds and cots are occupied, free and ready, or free but not yet ready, with each room's status on the bed board. | AHI 5.3.1.1; FHIR Location |
|  | Show a freed bed as not ready until it has been cleaned, then as ready. | AHI 5.3.1.1; FHIR Location |
| Track outliers | Show patients on another specialty's ward, and which team is caring for them. | Elevate exploratory work |
| Work offline | Keep the day's roster and bed state on the nursing supervisor's device, marked with when they were last updated, and let staff moves and bed assignments be recorded offline and sent when the network returns. | Elevate exploratory work |

#### IO-FAC-02 Biomedical engineering

*Equipment register, preventive maintenance, breakdown work orders, service contracts. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Check equipment daily | Record each room's daily equipment check by item (for example suction, lights, diathermy, resuscitation trolley), with who checked and when. | Elevate exploratory work |
| Commission equipment | Require the biomedical engineer's acceptance before donated equipment is taken in, holding it in quarantine until it passes an acceptance test, with the reason when it is declined. | Elevate exploratory work |
|  | Hold new equipment out of clinical use until it is commissioned, and add it to the register with its maintenance plan. | Elevate exploratory work |
| Inspections | Record outside inspections and their results against each machine. | Elevate exploratory work |
| Isolation equipment | Record equipment assigned to an isolation room, so it stays there. | Elevate exploratory work |
| Lend equipment | Record equipment lent between wards and its return, let a department say when a machine is free, and show what is on loan, overdue and in the store. | AHI 8.6.1.3 |
| Maintain equipment | Let staff report a faulty device and track the repair. | FHIR Task |
|  | Record a device's calibration test, the error found and its replacement. | Elevate exploratory work |
|  | Let the engineer plan a part's replacement on a schedule. | Elevate exploratory work |
|  | Let the engineer postpone a job with a reason, kept for the monthly report. | Elevate exploratory work |
| Plan maintenance | Schedule planned maintenance for each machine, with when the next service is due, and show the department when it will be out of use. | AHI 8.6.1.4 |
|  | Record each planned maintenance task done, against a checklist for that machine. | Elevate exploratory work |
|  | Record electrical safety tests and their results. | Elevate exploratory work |
|  | Show tests that only a licensed outside tester may do, with their due dates. | Elevate exploratory work |
|  | Record oxygen purity tests for each concentrator, with the result and date, and show when the next test is due. | Elevate exploratory work |
|  | Show each technician their own work for the day. | Elevate exploratory work |
| Register equipment | Keep for every machine, donated or bought, its make, model and version, serial number, supplier and contact, date received, status, assigned department, location, who has it, its repairs and its depreciation schedule, including teaching equipment such as the skills lab's. | AHI 8.6.1.1; AHI 8.6.1.3 |
|  | Link each machine to its service contract and history. | FHIR Contract |
|  | Keep licenses, certificates and inspections for each machine (including radiation licenses), with expiry dates, and warn before they expire. | Law: radiation safety |
|  | Show a machine's full history when its label is scanned: faults, repairs, parts and tests. | Elevate exploratory work |
| Repair equipment | Record a repair, the parts used (including from the workshop's own stock), the test cycles that prove it works, and the time out of service. | Elevate exploratory work |
|  | Show the department the equipment's history, when a part is ordered and arrives, and when it will be back. | Elevate exploratory work |
|  | Record the cause found, and whether it explains a failed test. | Elevate exploratory work |
| Repairs | Record the repair and the repeat check before an anesthesia machine is used again. | Elevate exploratory work |
| Report | Show open and closed work orders and equipment out of use by department, including a list for the night supervisor. | Elevate exploratory work |
|  | Report time out of use for critical equipment. | Elevate exploratory work |
|  | Report planned maintenance done, postponed and missed, by department and machine type. | Elevate exploratory work |
|  | Show equipment by age, condition, location, repairs and repair cost, to plan replacements. | Elevate exploratory work |
| Report faults | Receive equipment fault reports from any ward, from a daily checklist or directly, with the equipment's identifier and the effect on patient care, send them to the right people, and show the repair's progress. | Elevate exploratory work |
|  | Take a machine out of use at once with a printed "do not use" label, raising a repair request in the same step. | Elevate exploratory work |
|  | Show a machine as out of use on every screen that relies on it, with what is still possible (for example, only mobile X-rays). | Elevate exploratory work |
|  | Show broken equipment that affects safety, and where the nearest working one is. | Elevate exploratory work |
|  | Link an equipment fault to the incident report, affected analyzer downtime and the follow-up. | Elevate exploratory work |
| Track equipment | Record equipment moved between areas during an event, quickly, by scanning its label. | AHI 8.6.2.3 |

#### IO-FAC-03 Facilities, estates and grounds

*Building and grounds maintenance: requests, planned maintenance. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Work offline | Let site records (photographs, snags, notes) be made offline and synced later. | Elevate exploratory work |

#### IO-FAC-04 Power and water

*Generator, solar and water-supply monitoring. Defaults: A ○ · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Monitor oxygen | Show the oxygen supply (concentrators working, cylinders full or nearly empty), and warn when cylinders run low. | Elevate exploratory work |
| Monitor power | Record power failures and generator starts and tests: the time, how long it took to start, run hours, the monthly load test and fuel used. | Elevate exploratory work |
|  | Alert the engineer and the night supervisor when the generator does not start in time. | Elevate exploratory work |
|  | Report generator fuel cost by month for the finance office. | Elevate exploratory work |
| Monitor temperatures | Record cold room and fridge temperatures, and alert when one is out of range. | Elevate exploratory work |
|  | Show which fridges and critical equipment were affected by a power failure, from their temperature and power logs. | Elevate exploratory work |
|  | Record medicine fridge temperatures twice a day, or read them from a temperature logger, and warn when they have been outside the safe range. | FHIR Observation |

#### IO-FAC-05 Housekeeping, linen and porters

*Cleaning schedules, bed turnaround (linked to bed management), laundry, porter jobs. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Clean rooms | Record each cleaning of a room, including terminal cleans: who, when, the method and who checked it. | Elevate exploratory work |
|  | Block a bay or bed of a patient with infection precautions until it is cleaned. | Elevate exploratory work |
| Hand over shifts | Hand open porter and housekeeping jobs and notes to the next shift, and show the night's jobs and what is still open. | Elevate exploratory work |
| Isolation cleaning | Record cleaning after each patient, flag when special cleaning is needed after an infectious patient, and show the precautions, cleaning method and frequency on the cleaning list and the room's door sign. | Elevate exploratory work |
|  | Record which staff are trained for isolation cleaning. | Elevate exploratory work |
| Manage linen | Record linen in and out by ward and item, and show linen held on each ward against its usual level, so it can be moved where needed. | Elevate exploratory work |
|  | Show linen bought, condemned and lost by ward and month, with the cost. | Elevate exploratory work |
|  | Keep soiled and infectious linen as separate categories, with how each must be washed, and mark linen and waste from an isolation room as infectious. | Elevate exploratory work |
| Move patients and items | Notify the ward or department where the patient is, and the porter, of the time the patient is needed. | FHIR Task |
|  | Record who carried a blood unit or specimen, from where, to where and when, by scanning its label. | Elevate exploratory work |
| Porter jobs | Record what a porter carries that needs care (blood, specimens, cold medicines), and show the receiving department that it is on its way. | Elevate exploratory work |
|  | Show the porter only "specimen to laboratory", never the specimen's contents or the patient's diagnosis. | Law: data protection |
| Porters | Create porter jobs from the theater list: to theater, and back to the ward. | FHIR Task |
| Report | Show the day's figures for porters, cleaning and laundry. | Elevate exploratory work |
| Run porter jobs | Let a ward ask for a porter with the patient, from where, to where, when, how urgent, and what is needed (oxygen, wheelchair, trolley, nurse escort). | FHIR Task |
|  | Show porters only what they need (where from, where to, how the patient moves and any precautions), never a diagnosis, operation or reason for admission, in porter and cleaning jobs. | Law: data protection |
|  | Rank porter jobs by the urgency the requester chose and the time waiting, and show them on a porter's phone, working with no network, to record acceptance, start and finish. | Elevate exploratory work |
|  | Show the requester when a porter has accepted the job. | Elevate exploratory work |
|  | Show the supervisor every porter's current job and location, so jobs can be reassigned or all porters sent to one area during a mass-casualty event. | Elevate exploratory work |
| Theater cleaning | Record when a theater was cleaned and ready between cases and show it on the theater list, so the next case is not called too early and turnover time is known. | FHIR Task |
|  | Record the full clean after a contaminated case, and block the room until it is done. | FHIR Task |
| Turn beds around | Mark a bed "awaiting cleaning" when a patient leaves, dies or is moved, and list beds waiting for housekeeping with how long they have waited. | AHI 5.3.1.1; FHIR Task |
|  | Let the cleaner mark a bed clean from a phone or tablet, so the ward and the bed manager see it ready. | Elevate exploratory work |
|  | Show the supervisor which bed has a patient waiting for it, so that cleaning comes first. | Elevate exploratory work |
|  | Show the expected discharge time, and ask housekeeping to clean the bed when the patient leaves. | Elevate exploratory work |

#### IO-FAC-06 Food service

*Patient meals from diet orders. Cafeteria sales are simple charges at the cashier. Defaults: A — · B ○ · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Companion meals | Record a parent staying at the bedside, and order meals for them from the kitchen. | Elevate exploratory work |
| Count and charge meals | Count the day's meals by ward and type, and pass meal charges to patient bills where the hospital charges them. | Elevate exploratory work |
|  | Record meals given to staff and donors during an event, so the cost can be reported. | Elevate exploratory work |
|  | Record food returned by ward, for the monthly review. | Elevate exploratory work |
| Isolation trays | Show isolation precautions on the kitchen's list and the tray ticket, with how to deliver. | Elevate exploratory work |
| Patient meals | Add a new admission to the next meal automatically with the ward and bed, and cancel or move meals when a patient is discharged, transferred or dies. | FHIR NutritionOrder |
|  | Let nurses quickly record how much an at-risk patient ate, as part of the food intake chart. | Elevate exploratory work |
| Prepare diet lists | Build the diet list for each meal from the current diet orders, by ward and bed, with meal counts for each ward. | FHIR NutritionOrder |
|  | Close each meal's list at a time the hospital sets, and show later changes at the top as late changes, recording who phoned in a change. | Elevate exploratory work |
|  | Keep the kitchen's diet list working with no network, showing clearly that it is out of date and since when. | Elevate exploratory work |
|  | Record food preferences as the patient states them, never assumed from their name. | Elevate exploratory work |
| Serve meals safely | Show allergies and "nothing by mouth" on the kitchen's list and each tray ticket in a fixed format the kitchen cannot hide, and never let the allergy check be turned off; only the dish chosen may change. | Elevate exploratory work |
|  | Show the theater list and fasting orders to the kitchen, so no tray goes to a patient waiting for an operation. | Elevate exploratory work |
|  | Show the kitchen patients admitted during a mass-casualty event as "no order: check with the ward" until diet orders are written. | Elevate exploratory work |
|  | Check every tray against the patient's recorded food allergies, using the ingredients of each dish on the menu. | FHIR AllergyIntolerance |
|  | Let the food server confirm delivery to each ward. | Elevate exploratory work |
| Serve patient meals | Alert the kitchen when an allergy is recorded after the trays are planned, and record who saw the alert and what they changed. | Elevate exploratory work |
| Stock the kitchen | Forecast the next month's food stock from meal counts and the menu, and send the kitchen's requisition to the main store from the coming days' meal counts. | Elevate exploratory work |

#### IO-FAC-07 Transport and ambulance

*Ambulance readiness, requests and trips. Fleet details (fuel, servicing) out of scope. Defaults: A ○ · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Ambulance trips | Show the emergency department and the night supervisor when the ambulance is out and when it should return. | Elevate exploratory work |
|  | Let the driver or officer record a vehicle problem briefly. | Elevate exploratory work |
| Keep ambulances ready | Show each ambulance as ready or not ready, and why, to the transport officer and the emergency department. | Elevate exploratory work |
|  | Give the driver a short checklist for the vehicle and its medical equipment, recording what failed, and record the odometer at the start of each shift. | Elevate exploratory work |
|  | Hand over the vehicle, its keys and its faults from one driver to the next. | Elevate exploratory work |
|  | Warn when a driver without a current certificate is assigned to an ambulance trip. | Elevate exploratory work |
| Record trips | Record the outward trip, the wait and the return as one trip, with times, start and end readings, fuel and who traveled. | Elevate exploratory work |
|  | Let trips recorded in a hurry, such as during a major event, be completed afterward, keeping the original times, and flag a missing reading before the shift ends. | Elevate exploratory work |
| Report | Show the day's trips, kilometers and fuel per vehicle and driver, and report fuel use per kilometer by month. | Elevate exploratory work |
|  | Report trips by kind, distance, time from call to arrival, and calls that could not be served. | Elevate exploratory work |
| Request trips | Record a request for the ambulance (from whom, for which patient, where, how urgent and who approved it), working offline and sending when the network returns. | Elevate exploratory work |
|  | Show who has booked each vehicle and when. | Elevate exploratory work |
|  | Record each vehicle's allowed uses, and warn when a trip does not match. | Elevate exploratory work |
| Run trips | Never stop or delay an ambulance trip because of payment. | Law: emergency care without prior payment |
| Track fuel and servicing | Link each fuel claim to the vehicle and its trip, and flag fuel fills with no trip and trips with no fuel record. | Elevate exploratory work |
|  | Warn when a vehicle service is due, by kilometers or by date. | Elevate exploratory work |
|  | Record each vehicle's license, insurance and inspection dates, with warnings before they expire. | Law: road vehicle licensing |

#### IO-FAC-08 Waste management

*Medical waste tracking and disposal records. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Record waste | Record waste by ward, category and weight, and how it was destroyed. | Law: health care waste |
|  | Record waste collected by a contractor, with the consignment note. | Law: health care waste |
| Report to the regulator | Keep the registers the environmental regulator requires, ready to print, and produce its monthly return from the waste register in the country pack's format. | Law: health care waste |

#### IO-FAC-09 Security and access

*Badges and access control. Out of scope; security incidents are reported as incidents (IG-QPS-01). Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Check badges | Show the gate whether a badge belongs to a current staff member, showing a cancelled badge as not valid. | Elevate exploratory work |
|  | Let the officer check a staff member by name and photo when they have no badge, without seeing anything else about them. | Elevate exploratory work |
|  | Cancel a leaver's badge and list their keys and access. | Elevate exploratory work |
| Hand over the gate | Hand over the gate with what is open (incidents, keys out, faults, overnight companions), and let the incoming officer sign that they have taken over the gate, the keys and the radio. | Elevate exploratory work |
| Keep the gate log | Show the security log: arrivals, incidents, keys out and in, and anything still open. | Elevate exploratory work |
|  | Record vehicle movements in and out, linked to the trip. | Elevate exploratory work |
|  | Record a contractor's visit: who, from where, for whom, and when they leave. | Elevate exploratory work |
|  | Let a complaint be matched to the gate log entries for that time. | Elevate exploratory work |
| Report | Report security incidents by type, place and time of day, and visitor counts by ward, with daily figures for the security supervisor and the administrator. | Elevate exploratory work |
| Respond to incidents | Let any staff member call security to a place with one alert, from a ward or department screen. | Elevate exploratory work |
|  | Record that the police were told, and their reference. | Elevate exploratory work |

#### IO-FAC-10 Space and rooms

*Bookings for meeting and teaching rooms. Out of scope; rooms themselves are locations. Defaults: A — · B — · C — · D — · E —.*

No features drafted yet.


#### IO-FAC-11 Service desk and work orders

*Requests for repairs and services, assigned, tracked and closed. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Close work orders | Close a work order with the time out of use, the cause and the cost. | Elevate exploratory work |
| Infection-related repairs | Show the progress of repair requests on equipment that affects infection prevention, and require a decontamination record before equipment from an isolation room is repaired. | Elevate exploratory work |
| Prioritize work orders | Rank work orders by risk to patients, with life-support and emergency equipment first. | Elevate exploratory work |
| Raise work orders | Let anyone record a fault or service request (for example a broken laundry machine or a gate barrier), send it to the right team (biomedical, estates, IT), and show its progress. | FHIR Task |
|  | Raise a work order from a fridge or cold room temperature alarm, with its urgency and the temperature history. | Elevate exploratory work |
|  | Record a service request for an outage, with when it started and ended, and list the departments and records affected for the quality officer. | Elevate exploratory work |
| Report | Show open and closed service requests by requesting department, with how long each has been open. | Elevate exploratory work |
| Service desk | Ask the support agent a short set of safety questions for every ticket (does it touch patient identity, medicines, results, alerts, allergies or privacy?) and send any "yes" to Elevate's clinical safety officer. | Elevate exploratory work |
| Take requests | Let the supervisor add a job that came by phone, with the time of the call. | Elevate exploratory work |
|  | Sync jobs done offline when the network returns, without duplicating them. | Elevate exploratory work |
| Work offline | Keep the engineer's work orders and equipment history on their device with no network. | Elevate exploratory work |

## Domain 6: Education and Research


### 23. Education


#### ER-EDU-01 Students and rotations

*Medical, nursing and allied health students, placements, supervisors, countersignature. Evaluations are in the school's system. Defaults: A — · B ○ · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Hours and attendance | Record a student's attendance and extra hours on the ward, apart from staff hours, for the placement hours the school requires. | Elevate exploratory work |
|  | Keep students out of the ward's staffing figures automatically. | Elevate exploratory work |
|  | Record teaching sessions on the wards that students attended, and send them to the school's system in a simple format or print them. | Elevate exploratory work |
| Plan placements | Plan placements by ward and week, showing each ward's student places, trained preceptors and their training dates, and warn when a ward has more students than preceptors can supervise. | Elevate exploratory work |
| Student accounts | Give students accounts that open and close with the placement dates, and a student role limited to what a student may do. | Elevate exploratory work |
|  | Keep a student's own training records apart from the patient record. | Elevate exploratory work |
| Supervise students | Show students' entries waiting for countersignature by ward and age, and remind the preceptor and then the nurse in charge when they wait too long. | FHIR Provenance |
|  | Show every student on placement today with ward, shift, preceptor, year of training, the patients they work with and who supervises them, including during an emergency. | Elevate exploratory work |
|  | Hold students' notes for a supervisor's countersignature, and never let a student's entries stand without a qualified person named on the shift. | FHIR Provenance |
|  | Show a student's hours, sign-offs and open items for the day. | Elevate exploratory work |
|  | Record a review and goals for a student, visible to the student, the educator and the preceptor, and preceptors' notes on performance in real events without patient details. | Elevate exploratory work |
|  | Warn when a student on placement has no preceptor on duty. | Elevate exploratory work |
|  | Record each request to use a student as staff, so the school and the matron can see how often it happens. | Elevate exploratory work |
|  | Give students a student role, kept on devices when offline: limited to assigned patients, entries marked as a student's, countersignature required; log every look at a record and flag looks at patients outside the assignment. | FHIR Provenance |
|  | Send a student's review to the school's own system as a summary, if the school wants it. | Elevate exploratory work |

#### ER-EDU-02 Competencies and logbooks

*Competencies signed off, and the tasks they unlock. Defaults: A — · B ○ · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Competencies | Stop a student from recording what their role does not allow, and say why. | Elevate exploratory work |
| Competencies that unlock tasks | Record a competency sign-off, by whom and when, and allow a task only to staff signed off for it, such as triage if the hospital chooses. | Elevate exploratory work |
|  | Let the hospital restrict who may enter an isolation room, by role and training. | Elevate exploratory work |
| Logbooks | Link a student's supervised doses on the ward to the student's logbook. | Elevate exploratory work |
|  | Show a student's logbook with preceptors' comments, and let a qualified nurse or educator sign off each skill for the placement with the date and level (observed, supervised, independent), without the patient's name. | Elevate exploratory work |
|  | Let a student record logbook entries, such as births attended, that the supervisor confirms, keeping both names. | FHIR Provenance |
|  | Let the educator record a learning event in the logbook without patient details. | Elevate exploratory work |
|  | Show logbook progress for every student against what their year requires. | Elevate exploratory work |
|  | Build a trainee's logbook from the theater and anesthesia records: role in each case, cases by type, age and grade, and who supervised. | Elevate exploratory work |
|  | Produce a placement summary with hours, skills signed off and at what level, and the preceptor's comments. | Elevate exploratory work |

#### ER-EDU-03 Continuing professional development

*Required training with due dates, and training completed. CPD credits are tracked in the council's or learning system. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Issue certificates | Print a course certificate only when the standard is met, signed by a licensed clinician, with a number an employer can check, and keep a copy on the record. | Elevate exploratory work |
| Professional development | Record continuing education hours and points, and show each nurse's hours against the nursing council's requirement and license renewal date, by nurse and ward. | Law: professional licensing |
|  | Bring in training, professional development points and license dates from outside systems. | Elevate exploratory work |
|  | Record teaching sessions and who attended, toward each doctor's and nurse's professional development. | Elevate exploratory work |
| Record training | Record training sessions, attendance, results and hours, linked to each nurse's training record, and pass completed training to the license renewal list. | Elevate exploratory work |
| Required training | Show who is due for required training by ward, and share the list with the nurse educator so training is planned around it. | Elevate exploratory work |
|  | Record infection control and personal protective equipment training for staff and students, and show who is trained. | Elevate exploratory work |
|  | Produce the training report for the matron, the quality officer and accreditation. | Elevate exploratory work |

#### ER-EDU-04 Simulation and skills training

*Skills lab scenarios and scoring. External system; completed drills are training records. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Simulation and drills | Record simulation sessions: scenario, participants, checklist scores and a debrief note. | Elevate exploratory work |
|  | Show each nurse's, midwife's and student's last drill for each emergency, when it is due again, and who is overdue. | Elevate exploratory work |

#### ER-EDU-05 Library and learning resources

*E-learning, guidelines, reference materials. External system; Elevate links to them. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| In-system guides | Provide short guides in the system, such as how to make a referral with the patient's agreement. | Elevate exploratory work |

#### ER-EDU-06 Graduate medical education

*Residents and fellows: placements, supervision, duty hours and countersignature. Evaluations are in the training program's system. Defaults: A — · B — · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Supervise residents | Show interns' logbooks, and let a supervising doctor sign off procedures and cases. | Elevate exploratory work |

#### ER-EDU-07 Learning management link

*Course completions received from the hospital's learning system, which is external. Defaults: A ○ · B ○ · C ○ · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Learning system link | Assign online courses and record completions from the learning system. | Elevate exploratory work |

### 24. Research


#### ER-RES-01 Study register

*Studies, investigators, status. Defaults: A — · B — · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Close studies | Show studies that look finished but are still open, and close a study with a final report, a data plan and a review date. | FHIR ResearchStudy |
| Report on research | Report research activity from the register for management and the board. | Elevate exploratory work |
| Study data storage | Record where study data is held, so data on a personal device is visible, and remind the coordinator when stored data reaches its destruction or review date. | Law: data protection |
| Study register | List every study with its status, principal investigator, approval dates and recruitment against target. | FHIR ResearchStudy |
|  | Show the coordinator's open tasks by study and due date. | Elevate exploratory work |
|  | Record publications and presentations against each study. | Elevate exploratory work |
|  | Keep student research projects in the study register, separate from the school's academic records, which Elevate does not hold. | Elevate exploratory work |

#### ER-RES-02 Ethics review

*Ethics approvals and permits, with their dates and conditions. The committee's submissions, meetings and letters are an external system. Defaults: A — · B — · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Approvals and permits | Warn before an ethics approval or a national research permit expires, early enough to renew. | Law: research ethics approval |
| Review and decide | Support the committee's review routes (full, expedited, exempt), with the rule for each. | Elevate exploratory work |
|  | Build the meeting agenda from submissions waiting for review, and record who attended and whether there was a quorum. | Elevate exploratory work |
|  | Record each decision, its conditions, and members who stepped out because of a conflict of interest. | Elevate exploratory work |
|  | Produce decision letters from the committee's templates, signed by the chair. | Elevate exploratory work |
| Submissions | Take a new submission with its documents, investigators and their training certificates, including student submissions with the supervisor named as responsible, and track it to a decision. | Elevate exploratory work |
|  | Mark questions about religion, mental health and other sensitive topics so the committee reviews them. | Elevate exploratory work |

#### ER-RES-03 Research consent

*Study consent, linked to the patient's consent record. Defaults: A — · B — · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Consent forms | Hold each approved version of a study consent form in each language, with the dates it may be used, and offer it in the participant's language. | Elevate exploratory work |
|  | Refuse to record consent on a version that is no longer approved, and list participants who need to re-consent. | FHIR Consent |
| Record consent | Record "approached, declined" or "not yet decided" without any effect on care. | Elevate exploratory work |
|  | Record consent with a witness when the participant or parent cannot read, with the witness's name and role. | FHIR Consent |
|  | Keep scanned consent forms with the study, linked to the participant, and visible only to the study team. | FHIR DocumentReference |
|  | Check that each participant's consent allows a monitor to see the record. | FHIR Consent |
| Withdrawal | Record a withdrawal with its date and what the participant still allows (use of data, samples, follow-up), and show nothing about it to staff giving routine care. | FHIR Consent; FHIR ResearchSubject |
|  | Stop study reminders and visits for a participant at once when they withdraw. | Elevate exploratory work |

#### ER-RES-04 Research data extracts

*De-identified data sets with approval and audit. Defaults: A — · B — · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Build extracts | Build an extract only from the approved list of fields, pulling only the needed facts, refuse fields not on the approval, and show the coordinator what will leave the hospital. | Law: data protection |
| De-identify | Remove or code direct identifiers, and keep the key linking study codes to patients locked in the hospital. | Law: data protection |
|  | Offer ways to make data less identifying, such as age bands, times from an event instead of dates, and removing places. | Law: data protection |
|  | Warn when a small number of patients makes a combination of fields identifying. | Law: data protection |
| Log and protect extracts | Log every extract with its study, fields, number of patients and where it went. | FHIR AuditEvent; Law: data protection |
|  | Keep exports inside the hospital's approved storage, and never send patient lists to a personal email. | Law: data protection |
| Request data | Route every request for patient data for research through a data request with a named study, an approval and a purpose, and let the coordinator record a refused or redirected request with the reason. | Law: data protection |

#### ER-RES-05 Research grants

*Research budgets and reporting, through grants in finance. Defaults: A — · B — · C ○ · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Grant budgets | Show a grant's budget by line, with what has been spent and committed and what is left, from the finance ledger. | Elevate exploratory work |
|  | Let the coordinator query a charge to a grant and see the voucher behind it. | Elevate exploratory work |
| Grant reports | Produce a grant financial report in the funder's budget lines, from the ledger. | Elevate exploratory work |
|  | Keep the grant's reports, dates and conditions with the study. | Elevate exploratory work |

#### ER-RES-06 Clinical trial management

*Screening logs, participants, safety reports, deviations and monitors' access. Study data capture is an external system. Defaults: A — · B — · C — · D ○ · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Deviations | Record a protocol deviation with what happened and what was done. | Elevate exploratory work |
| Monitor access | Show the coordinator afterward what a study monitor opened. | FHIR AuditEvent |
| Participants | Show the treating team on the patient's record that the patient is in a study, with the study's name and a contact, but not its details unless the patient agreed. | FHIR Flag; FHIR ResearchSubject |
|  | Tell the study team when a participant is admitted, seen in the emergency department or dies. | FHIR Communication |
|  | Let study visit data be recorded offline and synced later, with the time it was really collected. | Elevate exploratory work |
|  | Keep the study register and the day's study visit list on the device, so they can be read during an outage. | Elevate exploratory work |
| Safety reports | Start a serious adverse event report with its reporting deadline shown, and record the event, the investigator's judgment of cause, who signed it and when, and where it was sent. | FHIR AdverseEvent |
|  | Keep safety reports with the study, not as free notes in the patient's chart. | Elevate exploratory work |
| Screening | Keep a screening log of who was considered, eligible or not and why, without adding them to the study, and never let screening change or delay care. | Elevate exploratory work |
|  | Show the eligibility rules from the approved protocol, and which ones the record already answers. | Elevate exploratory work |
| Support monitors | Give a trial monitor time-limited, read-only access to named participants' records, and nothing else. | Elevate exploratory work |

## Domain 7: Intelligence and Governance


### 25. Quality and patient safety


#### IG-QPS-01 Incident reporting

*Adverse events and near misses, investigation, learning. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Grade and escalate | Grade the harm, and tell the medical superintendent, the matron, the administrator and the quality office at once when harm may be moderate or worse, with what happened and what was done. | FHIR AdverseEvent |
|  | Record the doctor's decision after an adverse reaction (stop, or continue after review), with the reason, as part of the incident. | Elevate exploratory work |
| Improve safety rules | Let the clinical safety lead send a proposed change to a locked rule to Elevate's clinical safety officer, with the case that prompted it but not the patient's name, and show the proposal's progress and when an answer is due. | Elevate exploratory work |
| Incidents | Show the incident reports raised today and their status. | FHIR AdverseEvent |
| Investigate incidents | Allow a provisional grade of harm that is updated when the facts are known, keeping the first grade in the history. | Elevate exploratory work |
|  | Let the person who filed a report, or the quality office, correct a wrong field with a reason, keeping the original. | Elevate exploratory work |
|  | Record who was in charge and the decisions made, for the review afterward. | Elevate exploratory work |
| Keep the hazard log | Keep a hazard log with each hazard's causes, effects, controls and the rules that enforce them, owner, risk before and after the controls and review date, with the hospital's own hazards kept apart from Elevate's product hazards. | Elevate exploratory work |
|  | Link incidents and local events from any hospital to the hazards they show, as a control that worked or one that failed, without patient details. | Elevate exploratory work |
| Open disclosure | Record each conversation with the family about an incident or death (who told them, when and what was said) and any decision to review. | Elevate exploratory work |
| Product-related reports | Let the clinical safety lead mark an incident as product-related, which sends only the product part to Elevate's clinical safety officer within minutes when connected, without the patient's name unless the hospital adds it, while the incident itself stays with the hospital's quality office. | Elevate exploratory work |
|  | Show the clinical safety lead only the incidents that may involve the product, and let them record that one is not product-related, with a reason, and change it later if the facts change. | Elevate exploratory work |
|  | Name who is on call for clinical safety, and call them when a report says a patient could be harmed now. | Elevate exploratory work |
|  | Link reports of the same fault from different hospitals, and new facts from a hospital, to the one safety ticket they belong to. | Elevate exploratory work |
|  | Link a support ticket to any product-related report from the same hospital, and keep an escalated ticket visible to support and safety until safety closes it. | Elevate exploratory work |
|  | Report support tickets by hospital, module and release, with the time to first answer. | Elevate exploratory work |
|  | Show the hospital what is waiting for Elevate and since when, what Elevate has promised and by when, and Elevate's full review of each product-related report it made. | Elevate exploratory work |
|  | Show the clinical safety lead one list, with how long each item has waited: stop notices and alerts from Elevate with who has acknowledged them, releases waiting for review, requests to loosen settings, local hazards due for review, and open product-related reports, with a summary that names no patients. | Elevate exploratory work |
| Protect people | Show the names of the staff involved and of the reporter only to the incident's reviewers, never in reports beyond the review. | Elevate exploratory work |
|  | Keep incident reviews separate from a person's disciplinary file. | Elevate exploratory work |
|  | Link an incident to the patient's record while keeping the report in the safety system, not in the patient's notes, and show managers the incident's facts rather than the full record. | Elevate exploratory work |
| Report an incident | Let any staff member report an incident or near miss in about a minute, from the screen they are on and linked to the order or record, in neutral language without blame. | FHIR AdverseEvent |
|  | Let staff write an incident report on any device, offline, at the time it happens, and send it when the network returns with the time it was written. | FHIR AdverseEvent |
|  | Start an incident report from the record where the event happened (a triage record, a transfusion reaction, a failed sterilizer load or instrument set, a faulty device, a pharmacist's query on a prescription), already filled in, so staff add only what the record cannot say. | FHIR AdverseEvent |
|  | Record a fall as an incident and as a review by the doctor. | FHIR AdverseEvent |
|  | Record a mismatch with a referral as a near miss. | FHIR AdverseEvent |
|  | Record breakage and spills with a witness, and report them as incidents. | Elevate exploratory work |
|  | Keep a count discrepancy open until it is explained, with the search and how it was resolved, never adjusting the count to make it match, and offer an incident report if it is not resolved. | Elevate exploratory work |
|  | Send events from other registers that involve patients or staff to the incident reporting system as well. | Elevate exploratory work |
|  | Let the quality office record a system failure as an event with its duration and effects. | Elevate exploratory work |
|  | Keep the list of patients touched by a failed sterilizer load with the incident, for follow-up. | Elevate exploratory work |
|  | Thank the reporter, and tell them later what changed. | Elevate exploratory work |
| Report incidents | Let a security officer record an incident quickly (what, where, who was involved, the outcome) once, linked to the security log and the incident report. | Elevate exploratory work |
|  | Show the person who reported an incident what is happening with it. | Elevate exploratory work |
| Review an incident | Send an incident to the right reviewer (the ward's nurse in charge, a department head) and start the review with a date and the people taking part. | Elevate exploratory work |
|  | Build a timeline of the event from the record (arrival, triage, re-triage due, missed checks, changes, tests and treatment). | Elevate exploratory work |
|  | Show the checks the system made during an event, and when, so the clinical safety lead can decide quickly whether it played a part. | Elevate exploratory work |
|  | Record a review's findings as system causes (staffing, workload, missing reminders), not blame. | Elevate exploratory work |
|  | Turn each finding into an action with an owner, a date and a way to check it worked. | FHIR Task |
|  | Update the incident when a linked investigation closes. | Elevate exploratory work |
| Ward and quality office views | Show the nurse in charge every incident reported on the ward today and overnight, with what is still to be done for each, including items overdue from earlier days. | Elevate exploratory work |
|  | Show the quality office new incidents since it last looked, sorted by harm, with who reported them and where. | Elevate exploratory work |
|  | Show incidents by the time they happened, including reports that arrived late after an outage, so problems at night are seen. | Elevate exploratory work |
|  | Build a short daily summary from the day's alerts, incidents and actions. | Elevate exploratory work |

#### IG-QPS-02 Patient safety alerts

*Alerts to staff, acknowledgment. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Issue a stop notice | Let Elevate's clinical safety officer issue a stop notice naming the module, the releases, device types and screens it applies to, and the downtime procedure, so hospitals that are not affected are not stopped. | FHIR Communication |
|  | Let the clinical safety officer choose between a stop notice and an alert, and record why. | Elevate exploratory work |
|  | Make a stop notice take effect at each hospital's next sync, show it to the clinical safety lead and every staff member it names, and keep it on screen until they acknowledge it, never dismissable before Elevate withdraws it. | FHIR Communication |
|  | Show each hospital's state for a notice (not yet received, received, acknowledged, suspended where it applies), and show a notice and its withdrawal together, in order. | Elevate exploratory work |
|  | Record an acknowledgment or alert given by phone, and to whom, marked as such, until the system's own acknowledgment arrives. | Elevate exploratory work |
|  | Give support a stop notice's exact words and the list of hospitals it applies to, and record each call made about it against the notice. | Elevate exploratory work |
|  | Link a stop notice to a module suspension already in place. | Elevate exploratory work |
|  | Stop a release from being sent to more hospitals. | Elevate exploratory work |
|  | Withdraw a stop notice for everyone with the reason, or for one hospital once it has installed the fix and its clinical safety lead confirms. | Elevate exploratory work |
| Safety reporting | Produce the hospital's monthly safety report: suspensions and their length, product-related reports and their answers, stop notices, setting changes and refusals, local hazards, and releases reviewed. | Elevate exploratory work |
|  | Produce Elevate's monthly product safety report: reports by hospital and module, stop notices and their times, alerts, approvals against their time limits, and hazards changed. | Elevate exploratory work |
| Send safety alerts | Send a safety alert (from Elevate, the hospital, infection prevention or a department) to the staff and roles it names, and record who has read it, with counts by ward. | FHIR Communication |
|  | Link an alert to the hazard and to the release that will fix it. | Elevate exploratory work |
|  | Show which hospitals are on old releases, and which alerts and safety patches have not reached them. | Elevate exploratory work |
|  | Record each safety decision with its group, owner, who was told and what it applies to. | Elevate exploratory work |
|  | Show the clinical safety officer's open items in one place, for the person taking over. | Elevate exploratory work |
| Suspend a module | Let the clinical safety lead suspend a module at once, from any device, with a reason and a downtime procedure, and no other approval. | Elevate exploratory work |
|  | Keep a suspension apart from configuration, so no setting or menu change can undo it. | Elevate exploratory work |
|  | Show staff that a module is suspended and what to do instead, while keeping everything already recorded readable. | Elevate exploratory work |
|  | Keep each module's downtime procedure readable on every device, even with no network. | Elevate exploratory work |

#### IG-QPS-03 Infection prevention and control

*Surveillance, isolation, outbreak tracking, hand-hygiene audits. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Audit hand hygiene | Record audit results by staff group, never by name, unless the hospital decides otherwise. | Elevate exploratory work |
| Contact tracing | List the patients who shared a bay or room with a patient, and when, from the bed history. | Elevate exploratory work |
| Detect infections | Show the infection prevention nurse new alert organisms as soon as the laboratory releases them, with the patient's ward and bed. | Elevate exploratory work |
|  | Flag two or more patients with the same alert organism on one ward within a set time. | Elevate exploratory work |
|  | Show admissions with symptoms the hospital watches for, such as diarrhea, fever with rash, or a long cough. | Elevate exploratory work |
| Guide staff | Show the infection prevention nurse's instructions to the night staff. | Elevate exploratory work |
| Hand hygiene and audits | Record a hand hygiene observation by moment and staff group, on a tablet, with no network. | Clinical standard: WHO Five Moments for Hand Hygiene |
|  | Show infection prevention audit results to the ward at once, and keep them for the month. | Elevate exploratory work |
| Manage an outbreak | Record a suspected outbreak from the first alert to its end: the possible cluster, the actions taken, the open questions, and when and by whom it was declared over. | Elevate exploratory work |
|  | Show an outbreak alert to the quality office as well as infection prevention. | Elevate exploratory work |
|  | Let authorized staff add outbreak questions to triage, make them required with a pick list of answers (for example, the villages in the area), and remove them later while keeping the answers already given. | AHI 8.8.1; AHI 8.8.2.1 |
|  | Keep an outbreak's supplies visible as a group, for the report to the county. | Elevate exploratory work |
| Show isolation | Show that a patient is in isolation, and the precautions, on every screen and board, including at sign in and at the sterile field in theater. | FHIR Flag |
|  | Show an alert organism on the record for future admissions, so precautions start at the door. | FHIR Flag |
| Surgical site infection | Link each wound infection to the operation, its wound class, the antibiotic time and the sterile sets used. | Elevate exploratory work |
|  | Report breaches of the sterile field by month. | Elevate exploratory work |
| Surveillance | Record the wound class of each operation (clean, contaminated, dirty). | Elevate exploratory work |
| Surveillance rates | Record a surgical site infection with the operation it followed and the wound class recorded at sign in, for surveillance. | Elevate exploratory work |
|  | Calculate the infection rates the hospital tracks, such as surgical site infection by wound class, with the number of operations or patient days behind each. | Elevate exploratory work |
| Trace contacts | List the patients who shared a bay with an infectious patient, and the staff who worked there at the time (from the roster and attendance), for infection prevention. | Elevate exploratory work |
| Work offline | Keep the infection prevention nurse's list, and the results already on it, on her device with no network. | Elevate exploratory work |

#### IG-QPS-04 Clinical audit

*Audit tools, findings, actions. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Act on audits | Show each case that failed a standard, with a link to the record, for the ward to learn from. | Elevate exploratory work |  |
|  | Turn each finding into an action with an owner and a date. | FHIR Task |  |
| Clinical audit | Audit escalations for nurse managers. | Elevate exploratory work | — ○ ● ● ● |
| Clinician feedback | Show each clinician their own workload, prescribing and audit results fairly against the hospital's standards, visible only to them and the clinical head. | Elevate exploratory work |  |
| Run an audit | Answer audit questions from the record (such as time to antibiotics, or cultures taken before antibiotics), without a separate paper form, so an audit takes minutes. | Elevate exploratory work |  |
|  | Repeat the same audit next quarter and show the change. | Elevate exploratory work |  |
|  | Record cleaning audits by ward and item, with actions. | Elevate exploratory work |  |
|  | Record a safety visit's findings and the actions agreed with the nurse in charge. | Elevate exploratory work |  |
|  | Record the actions agreed and who will do them, keeping the discussion separate from the patient record. | FHIR Task |  |
|  | Help tell research from clinical audit and service evaluation, with the hospital's own rules shown. | Elevate exploratory work |  |
| Ward safety checks | Keep the daily checklists (emergency trolley, defibrillator, suction, oxygen, fridge) with who checked and when, and show a missed check. | Elevate exploratory work |  |

#### IG-QPS-05 Morbidity and mortality reviews

*Case reviews and actions. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Find cases for review | Put every death on a mortality screening list automatically, without calling it an incident. | Elevate exploratory work |  |
|  | List the month's deaths and serious events (such as postpartum bleeds and stillbirths) for review, each with its record and a timeline, without making them blame reports. | Elevate exploratory work |  |
|  | Show each anesthetic complication with its case, the anesthetist and the supervisor, for review. | Elevate exploratory work |  |
| Hold the review | Let a case be marked for review and added to the next review meeting's list, with its timeline and care path in one view. | Elevate exploratory work |  |
|  | Keep the review meeting's discussion and minutes protected as a quality review, apart from the patient record. | Elevate exploratory work |  |
|  | Record the review's findings and actions, with who will do them, and follow each action to completion. | FHIR Task |  |
|  | Record a debrief's lessons and actions, and link them to the hospital's emergency plan. | Elevate exploratory work |  |
| Mortality review | List deaths for the morbidity and mortality meeting. | Elevate exploratory work | ○ ● ● ● ● |
| Prepare a case | Let a case be listed for the review meeting, with its timeline from the record. | Elevate exploratory work |  |

#### IG-QPS-06 Patient feedback and complaints

*Surveys, complaints, response tracking. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Complaints | Give a family a reference and the date they will hear back about a complaint, by SMS if they wish. | Elevate exploratory work |
| Gather feedback | Send a short feedback survey after a visit or discharge, only to patients who agreed, in their language, and record the answer. | Elevate exploratory work |
|  | Report feedback by service and theme, so the hospital can see patterns. | Elevate exploratory work |
| Handle complaints | Record complaints and compliments from any channel (ward, desk, phone, letter, SMS) in one register, and track each to a close, with reminders until the hospital has answered. | Elevate exploratory work |
|  | Record a complaint where it is made, with what was done, tell apart those resolved on the spot from those needing a formal answer with a target date, and pass it to the quality office. | Elevate exploratory work |
|  | Link a complaint to the incident and the patient when they are about the same event, so the review answers both. | Elevate exploratory work |
|  | Record the reply and what the hospital changed. | Elevate exploratory work |
| Patient feedback | Show survey answers next to waiting times and complaints for the same department. | Elevate exploratory work |

#### IG-QPS-07 Quality indicators

*Indicator definitions, targets, trends. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Mortality indicators | Report mortality. | Elevate exploratory work | ● ● ● ● ● |
| Produce indicators | Produce the hospital's quality indicators from the month's records, with the same definitions every month and the trend over recent months, without retyping anything. | AHI 8.7.1.1; AHI 8.7.1.2; FHIR Measure; FHIR MeasureReport |  |
|  | Produce nursing quality indicators for every ward with the same definitions, so wards can be compared where the nursing office chooses. | FHIR MeasureReport |  |
|  | Show the hospital's maternity indicators: bleeds, stillbirths, referrals and partograph use. | Elevate exploratory work |  |
|  | Show how long patients wait from the discharge order to their papers and bill, by ward, against the hospital's target. | AHI 3.2.1.2 |  |
|  | Report how many children had an estimated weight, and how often the measured weight differed by more than a set amount. | Elevate exploratory work |  |
|  | Feed the hospital's quality indicators and any national emergency care report from the emergency department's records. | Elevate exploratory work |  |
|  | Show staff exposures only as counts. | Elevate exploratory work |  |
| Use indicators | Draft the clinical report from the quality indicators, with trends, so the author only writes the commentary. | AHI 8.7.1.1; AHI 8.7.1.2 |  |
|  | Show trends by ward and month alongside the actions agreed at earlier meetings. | Elevate exploratory work |  |
|  | Measure an indicator before and after a change, with the date of the change marked. | Elevate exploratory work |  |
|  | Share good results with the staff who made them happen. | Elevate exploratory work |  |

#### IG-QPS-08 Accreditation

*Evidence and readiness for national insurer accreditation (such as PhilHealth), SafeCare and JCI. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Gather evidence | Pull accreditation and inspection evidence from the record (certificates, daily checklists, temperature logs, pest control visits, work orders) into one place instead of paper copies. | Elevate exploratory work |
|  | List each accreditation standard with the evidence the hospital holds for it: records, policies, audits. | Elevate exploratory work |
|  | Show standards with no evidence, or old evidence. | Elevate exploratory work |
| Track readiness | Show the readiness score by standard and department. | Elevate exploratory work |
|  | Turn gaps into tasks with owners, and link the evidence when it is done. | FHIR Task |

### 26. Governance, risk and compliance


#### IG-GRC-01 Board and committees

*Agendas, papers, minutes, decisions, action tracking. External system; Elevate supplies the board pack. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Keep papers and minutes | Keep committee and board papers, minutes and decisions together, and share papers with members securely. | Elevate exploratory work |
| Record decisions | Record each committee decision with the evidence for it, the date, and the next review date. | Elevate exploratory work |
| Track actions | Record what a meeting or safety huddle raised and the actions agreed, each with an owner and a due date, show open actions at the next meeting, and remind owners until each is done. | FHIR Task |
|  | Link an action to the matter it is about, such as a risk, an incident or a budget line. | Elevate exploratory work |

#### IG-GRC-02 Policies and documents

*Version-controlled policies and procedures. External system; safety alert acknowledgment stays in Elevate. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Acknowledge policies | Record which policies each staff member has read and accepted. | Elevate exploratory work |
| Review policies | Show policies past their review date. | Elevate exploratory work |

#### IG-GRC-03 Risk register

*Organizational risks, owners, mitigations. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Keep the risk register | Keep each risk on the register with its owner, likelihood, impact, controls, the action agreed and a review date, and remind the owner before the review date. | Elevate exploratory work |
|  | Link each risk, including IT risks, to the incidents and audits that show it. | Elevate exploratory work |
| Report risks | Produce the risk report for the board from the register. | Elevate exploratory work |

#### IG-GRC-04 Compliance register

*Licenses, permits, inspections, statutory deadlines. External system. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Track licenses and inspections | List every license, permit and inspection with its owner, expiry, document and inspection report, and warn in good time before it is due. | Elevate exploratory work |

#### IG-GRC-05 Contracts register

*Insurer and supplier contracts, renewal dates. Other contracts are an external system. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Track contracts | Show each contract's end and renewal date and its owner, with a warning before it ends. | FHIR Contract |

#### IG-GRC-06 Privacy program

*Data protection officer work: data-subject requests, impact assessments, breach log. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Assess privacy impact | Record a privacy impact assessment (what information, for what purpose, shared with whom, its risks, measures, decision and review date), and remind the privacy officer when it is due for review. | Law: data protection |
|  | Refuse to switch on a new use of patient information (a new kind of patient message, a link to an outside company, or an AI service that sends data out of the hospital) until its privacy impact assessment is approved, and for AI until Quality and Safety has also approved it. | Law: data protection |
| Data-subject requests | Record a patient's request about their own information with its kind, who checked their identity, and the due date set by the country pack. | Law: data protection |
| Handle data requests | Handle staff members' requests about their own staff records the same way as patients' requests. | Law: data protection |
|  | Record a person's request about their own data, and the answer, with the dates. | Law: data protection |
|  | Add a correction to a record as a new entry linked to the original, never overwriting it, and show the history to anyone who needs it. | Law: data protection |
| Investigate access | Report everything an account did after the person's last day and what they could see, without showing the privacy officer the clinical notes themselves. | FHIR AuditEvent; Law: data protection |
| Manage a breach | Record a suspected privacy breach with when it was found, the cause, the people affected, the action taken and the outcome, visible only to those handling it. | Law: data protection |
|  | Record the decision whether to report a breach to the authority, with the reasons, and let a decision not to report be reopened. | Law: data protection |
|  | Count the regulator's deadline from discovery, using the country pack's time limit, and warn the privacy officer and the administrator as it comes near. | Law: data protection |
|  | Produce the regulator's breach report from the breach record, in the country pack's format, and record when it was sent. | Law: data protection |
|  | Link a breach to each person affected, visible only to the privacy officer, and record when and how each was told. | Law: data protection |
|  | Find the export a breach came from, with who ran it, for what purpose and which patients were in it. | FHIR AuditEvent; Law: data protection |
|  | Record whether a breach comes from a fault in Elevate itself, so Elevate's team is told at once. | Law: data protection |
|  | Let support remove an attachment that holds patient information, and keep a record that it was removed, and why. | Law: data protection |
| Manage breaches | Record each step of containing a breach, with its time. | Elevate exploratory work |
|  | Record when each person affected by a breach was told, and how. | Law: data protection |
|  | Show the regulator's breach notification deadline from the country pack, counted from discovery. | Law: data protection |
|  | Record the advice received and who gave it. | Elevate exploratory work |
| Privacy officer worklist | Show the privacy officer every open request, breach and assessment review with its legal deadline, soonest first, and report any answered late. | Law: data protection |
| Review access | Let the privacy lead review an access, record the outcome and report a breach where the law requires. | Law: data protection |
| Work offline | Let the privacy officer keep working on lists and drafts offline. | Elevate exploratory work |

#### IG-GRC-07 Internal audit

*Audit plans, findings, follow-up. External system; Elevate supplies reports and exports. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Support internal audit | List emergency purchases for the internal auditor to review. | Elevate exploratory work |

#### IG-GRC-08 Delegation of authority

*Who may approve what, and up to what amount. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Route approvals | Route each request that needs approval (a waiver, a variation, an adjustment, a reversal above a set amount) to the right approver under the hospital's limits, with the amount, the reason and the policy, keep the original figures, and block it from taking effect until approved at the right level. | Elevate exploratory work |
|  | Let an approver approve within their limits from a phone, with the documents attached. | Elevate exploratory work |
|  | Record approvals made by email, with the email attached. | Elevate exploratory work |
| Set approval limits | Record who may approve what, such as variations, and up to what amount. | Elevate exploratory work |

#### IG-GRC-09 Clinical ethics committee

*Ethics consultations and decisions. External system; a consultation about a patient is a clinical note. Defaults: A — · B — · C — · D — · E —.*

| Capability | Feature | Sources |
|---|---|---|
| Record a consultation | Record an ethics consultation: the question, who took part, the advice and the reasons. | Elevate exploratory work |

#### IG-GRC-10 Mission integration

*Mission goals for the board. External system; mission indicators are measured in Elevate (IG-ANL-07). Defaults: A — · B — · C — · D — · E —.*

No features drafted yet.


### 27. Analytics and intelligence


#### IG-ANL-01 KPI dashboards

*Indicators for administrators and the board. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Administrator daily view | Show the administrator one list of overdue and waiting items (approvals, reviews, complaints), with how long each has waited. | Elevate exploratory work |
| Indicator dashboard | Show one screen of the hospital's main indicators, each with its trend and the time it was last updated. | AHI 8.7.1.1; AHI 8.7.1.2; FHIR MeasureReport |
|  | Let each hospital choose its indicators from a standard set. | AHI 8.7.2; FHIR Measure |
|  | Let the administrator open any figure to the list behind it (which ward, which item), but not into patients' clinical notes. | Elevate exploratory work |
|  | Show the day's counts by service, in the form the monthly reports need. | Elevate exploratory work |
|  | Show each ward's admissions, diagnoses, length of stay and deaths by month. | Elevate exploratory work |
|  | Produce the workforce indicators from the records, without spreadsheets. | AHI 8.7.1.1 |
| Measure benefits | Measure how long patients wait for their discharge papers and bill after the doctor says they may go, against a baseline taken before go-live, to show it falling by half. | AHI 3.2.1.2 |
| Overnight summary | Show the superintendent one overnight summary: deaths, admissions, transfers to the high-dependency unit, serious incidents, who was on call, and what changed for each patient on their watch list. | Elevate exploratory work |
|  | Show today's known risks from the wards (staffing gaps, broken equipment, stock-outs, open incidents), carrying open items to the next day without losing them. | Elevate exploratory work |
| Track project benefits | Track the hospital's targets against a baseline measured before go-live: outpatient time from arrival to leaving down by a quarter, the inpatient wait for discharge papers and the bill down by half, more than 90% of claims sent within 10 days of discharge, and claim rejections down by a fifth. | AHI 3.2.1.1; AHI 3.2.1.2; AHI 3.2.1.3 |
|  | Track the income gained and costs saved because of the new system against its one-time setup costs (IT improvements and the system itself), so the board can see whether half is recovered within three years. | AHI 3.2.2.1; AHI 3.2.2.2 |

#### IG-ANL-02 Bed capacity dashboard

*Hospital-wide occupancy and flow. Defaults: A — · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Bed capacity | Show bed managers the hospital-wide bed state. | Elevate exploratory work | — ○ ● ● ● |
| Flow figures | Produce occupancy, boarder and waiting-for-bed figures (including how long admitted patients waited) by ward and night from the bed state, and keep them for the monthly report without anyone copying them. | Elevate exploratory work |  |
| Hospital-wide bed state | Show every bed across all wards, live, by ward and room, as occupied, free and ready, or free but not yet ready, with each ward's sex and age rules, for bed managers and the night supervisor. | AHI 5.3.1.1 |  |
|  | Show isolation status on the bed state, with the type of precautions. | Elevate exploratory work |  |
|  | Show patients cared for on another specialty's ward (boarders), and which team is responsible for each. | Elevate exploratory work |  |
|  | Show the whole hospital on one screen: beds filled and free by ward, nurses on duty against patients, and patients the wards have flagged to watch, with why. | Elevate exploratory work |  |
| Night and morning report | Build a short night and morning report from the records (admissions, deaths, transfers, boarders, staffing moves, incidents, emergency cupboard use and registrations), without naming staff. | Elevate exploratory work |  |

#### IG-ANL-03 Government reports

*DOH and PIDSR (Philippines), DHIS2 datasets (Africa). Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Civil registration notifications | Produce the birth, death and stillbirth notifications in the country's required format, to print or send. | Law: birth and death registration |
|  | Keep birth and death notifications in one list until they are sent to the civil registry. | Law: birth and death registration |
| Nutrition reports | Produce the government's nutrition report from screening and assessments, in the country pack's format. | Elevate exploratory work |
| Prepare and send returns | Show missing data (no diagnosis, no age, uncoded records) before a report is sent. | Elevate exploratory work |
|  | Keep a copy of each report as sent, and send a corrected return as a new submission that replaces the first, keeping both. | FHIR MeasureReport |
|  | Show a government system's reply, including rejected values, in words the records officer understands. | Elevate exploratory work |
|  | Report across a change of code list using the mapping, and say which figures were mapped. | Elevate exploratory work |
|  | Print the day's register in the Ministry's format, so the handwritten copy is no longer needed where the country allows it. | Elevate exploratory work |
| Program returns | Produce each health program's monthly report of patients, quantities used and stock, counting each patient and quantity once. | Elevate exploratory work |
| Report to government | Produce the Ministry's monthly reports for a satellite dispensary from the visits recorded, in the country pack's format, separately from the hospital. | Elevate exploratory work |
| Service returns | Produce the government's monthly outpatient report from registrations and coded visits, in the country pack's format. | Clinical standard: ICD-10/ICD-11 |
|  | Produce the government's inpatient report (admissions, deaths, bed days) in the country pack's format from coded discharges and the census. | Clinical standard: ICD-10/ICD-11 |
|  | Produce the government's death report from the death records, counting each death once. | Elevate exploratory work |
|  | Produce the Ministry's monthly maternity report from the delivery records, in the country pack's format. | Elevate exploratory work |
|  | Produce the government's pediatric and malnutrition reports from the records. | Elevate exploratory work |
|  | Produce the government's immunization report from the doses recorded, including wastage and cold chain records, in the country pack's format, with no recounting. | Elevate exploratory work |
|  | Produce the government's mental health report from the records, with no names. | Elevate exploratory work |
|  | Produce the government's eye report from the records, in the country pack's format. | Elevate exploratory work |
|  | Produce the government's oral health report from the procedures recorded, in the country pack's format. | Elevate exploratory work |
|  | Produce the Ministry's laboratory report from the results, in the country pack's format. | Elevate exploratory work |
|  | Produce the monthly imaging figures for management and the Ministry. | Elevate exploratory work |
|  | Produce the national hemovigilance report where the country pack requires it. | Elevate exploratory work |
|  | Count each malaria case for the government report from the diagnosis or the positive slide, without separate paperwork. | Elevate exploratory work |
|  | Count clinic procedures and health talks by type for the month, for the hospital and the Ministry's report. | Elevate exploratory work |
|  | Produce the Ministry's staffing return in the country pack's format. | Elevate exploratory work |

#### IG-ANL-04 Disease surveillance

*Notifiable-disease alerts. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Confirm cases | Show a notifiable case as suspected until the laboratory confirms it, linking the confirmed culture to the first rapid test and the notification, and update the report when it is confirmed. | Law: notifiable diseases |
| Disease surveillance | Count notifiable diseases from diagnoses at the hospital and the clinics it runs, by week, age, sex and village. | Law: notifiable diseases |
|  | Show cases linked by place across the hospital and its dispensaries, so a cluster is seen early. | Elevate exploratory work |
|  | Add new cases found during home visits to the surveillance count. | Elevate exploratory work |
| Early warning | Prompt the nurse when cases match an alert case definition (for example, an adult with acute watery diarrhea and severe dehydration), even offline. | Elevate exploratory work |
|  | Let a community worker report an unusual event, such as several cases of the same illness, in a few taps, as community-based surveillance. | Elevate exploratory work |
| Notify a disease | Prompt the clinician when a diagnosis or a positive laboratory result shows a suspected notifiable disease, and start a same-day notification. | Law: notifiable diseases |
|  | Alert the infection prevention nurse at once about a suspected notifiable disease, or when screening answers fit a case definition, and show the isolation needed. | Law: notifiable diseases |
|  | Send the notification to the county or disease surveillance office in the required form, and record when it was sent and to whom, so the superintendent can see it was done. | Law: notifiable diseases |
|  | Keep the county's notification and the hospital's actions in one record. | Law: notifiable diseases |
|  | Link an outside or reference laboratory's confirmation to the original sample, the notification and the line list when it arrives. | Elevate exploratory work |
|  | Keep disease notifications separate from research data requests, each with its own rules. | Elevate exploratory work |
| Spot clusters | Show patients with similar complaints from the same area. | Elevate exploratory work |
| Track cases | Keep an outbreak line list (each case, where they live, the date the illness began, test results and outcome), and send the county only the fields the law requires. | Law: notifiable diseases |
|  | Show the infection prevention nurse cases by village and day, across the hospital and its dispensaries. | Elevate exploratory work |
|  | Send cases recorded at a dispensary to the dispensary nurse and the hospital's infection prevention nurse as soon as they sync, before the monthly report. | Elevate exploratory work |
|  | Count cases (for example, diarrhea) by village on the phone, to show a rise even before sync. | Elevate exploratory work |
|  | Produce the county's weekly surveillance form from the country pack. | Law: notifiable diseases |
| Watch for outbreaks | Count symptoms the country watches for across the hospital and its dispensaries, by village, and flag when a threshold is crossed. | Law: notifiable diseases |
|  | Send an urgent alert by SMS, when there is no data connection, to the county and the hospital's infection prevention nurse. | Law: notifiable diseases |

#### IG-ANL-05 Report builder and data warehouse

*Ad-hoc reports and exports. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Build reports | Let authorized staff build a new report or change a standard one without a programmer, and ask one-off questions of the data when no standard report gives the figures. | AHI 8.5.1; AHI 8.5.2 |
|  | Let analysts build reports only from approved fields, filters and groups, never from free database queries. | Elevate exploratory work |
| Protect report data | Run every report with the runner's own access, so a report cannot show what their role cannot see. | Elevate exploratory work |
|  | Hide small counts in reports shared outside the hospital. | Law: data protection |
| Query data | Let an authorized user ask a new question of the data, such as which patients one device measured in a period, without waiting for a programmer. | AHI 8.5.2 |

#### IG-ANL-06 Board reporting

*Monthly board pack. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Produce the board pack | Build the monthly board pack from the modules that own each figure, for the closed month (including the trial balance, the balance sheet and actuals against budget), so the board sees one version of every figure and no patient names. | AHI 8.5.3; AHI 9.1.1 |
|  | Produce gift and campaign figures for the board pack from the same records as finance. | Elevate exploratory work |

#### IG-ANL-07 Mission intelligence

*Community benefit, access for the poor, charity care, whole-person care and lifestyle outcomes. Never a measure of a patient's religious participation. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Mission indicators | Report mission indicators about what the hospital provides (spiritual care visits on request, charity care, community service, lifestyle programs) for donors and the board. | Elevate exploratory work |
|  | Report charity care and discounts by type, number of patients and amount, for the board and the mission report. | Elevate exploratory work |
|  | Show mission indicators next to the hospital's finances, for the board and the church organization the hospital belongs to. | Elevate exploratory work |
| Mission measures | Never offer religious participation as a measure or a report field. | Elevate exploratory work |
| Protect belief | Never ask about, record or measure a patient's or staff member's religious belief, participation or response, even if a hospital asks for it. | Elevate exploratory work |
| Protect mission measures | Never record religious participation as a measure or a score. | Elevate exploratory work |

#### IG-ANL-08 Network comparisons

*Comparing indicators across participating institutions, with each institution's agreement. Defaults: A ○ · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Share and compare | Share chosen indicators with other hospitals only with the board's agreement, and never share patient records. | Elevate exploratory work |
|  | Show how the hospital compares with others, with the definition of each indicator. | Elevate exploratory work |

#### IG-ANL-09 Predictive analytics

*Forecasts such as readmission risk or bed demand. Out of scope for now. Defaults: A — · B — · C — · D — · E —.*

No features drafted yet.


## Domain 8: Digital Foundation


### 28. Core platform


#### DF-PLT-01 Sign-in, roles and permissions

*Accounts, roles, access control, break-the-glass. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Break the glass | Never refuse emergency access when care needs it; ask for a reason, and end the access on its own after a set time. | FHIR AuditEvent |  |
|  | Let emergency access work with no network, recorded on the device with the device's and the server's time and sent at the next sync. | Elevate exploratory work |  |
|  | List every emergency access since the privacy officer last looked, with who, which record, the reason and the time, without showing the clinical content. | Elevate exploratory work |  |
|  | Let the privacy officer mark each emergency access justified or not, with a note, and start a breach record from one not justified. | Elevate exploratory work |  |
|  | Report emergency access by month, ward, role and outcome. | Elevate exploratory work |  |
| Limit access by role | Limit a role to a ward or clinic where that is enough. | Elevate exploratory work |  |
|  | Let a supervisor give someone an extra role for a set time, with a reason, ending on its own. | Elevate exploratory work |  |
|  | Show supervisors who holds which roles today. | Elevate exploratory work |  |
|  | Show each role only what it needs from the clinical record: for example, a social worker sees what the assessment needs, and finance sees the patient, the amount and the approver, never clinical details. | Elevate exploratory work |  |
|  | Give an auditor, including an insurer's, read-only access to only the records and audit trail asked for, such as a sample, for a set time, recorded in the audit trail. | Elevate exploratory work |  |
| Manage accounts | Keep sign-in and accounts with each hospital; the central support organization never holds hospital accounts. | Elevate exploratory work |  |
|  | Let only users with system manager rights give, change or remove roles, and create new accounts from the staff record, so no one person both creates an account and gives it access. | AHI 10.7.2; AHI 10.7.3 |  |
|  | Make every role assignment wait for a second person's approval from human resources, with the reason, before it works. | FHIR PractitionerRole |  |
|  | Refuse any assignment where the granter or the approver is the person receiving it, and flag combinations of roles that break separation of duties. | Elevate exploratory work |  |
|  | Close or suspend accounts in bulk, with a reason. | Elevate exploratory work |  |
|  | Show which accounts close this week as placements end, and let the IT officer extend one with a reason without changing its role. | Elevate exploratory work |  |
|  | End a leaver's roles the same day human resources records the last day, on the server at once and on every device at its next sync, and show which devices still hold the leaver's offline sign-in. | Elevate exploratory work |  |
|  | Keep everything a person recorded under their name; closing an account never deletes their work. | Elevate exploratory work |  |
| Provision accounts | Create a sign-in for new staff only when the contract and license are on the staff record, with the role for their post, and refuse to activate a role that needs a license until a current license is recorded. | Law: professional licensing |  |
|  | Close a staff member's account when HR records that they have left, or warn IT the same day. | Elevate exploratory work |  |
|  | Let only users with system manager rights give, change or remove roles, with accounts created from the staff record by someone else, so no one person both creates an account and gives it access. | AHI 10.7.2; AHI 10.7.3 |  |
|  | Let new users set their own password and offline PIN, never shown to IT staff. | Elevate exploratory work |  |
| Remote support | Let the IT officer call on the product's support team, who may connect remotely only when the IT officer allows it, limited to a time, a reason and the screens needed, with each session recorded. | AHI 10.6.1; AHI 10.6.2 | The product is shared, so local IT stays the first line of support. |
| Review access | Send each department head their staff's roles to confirm or remove, with a due date. | Elevate exploratory work |  |
|  | Report accounts, roles and last sign-in by department for review by department heads, with IT staff's own access reviewed by someone outside IT. | Elevate exploratory work |  |
|  | End assignments removed in a review with the review recorded as the reason, and report the review by department: done, late, confirmed and removed. | Elevate exploratory work |  |
| Sign in securely | Ask for a second factor besides the password where the hospital's security rules require it, for example for sign-in from outside the hospital or for IT and finance roles. | AHI 10.7.1 | A password alone is not counted as two-factor authentication. |
|  | Let users reset a password after a check of who they are, and never show the password to IT staff. | Elevate exploratory work |  |
|  | Let the IT officer sign a user out of every device at once and force a new password. | Elevate exploratory work |  |
|  | Lock the session and sign out an unattended computer after a short time set by the hospital, shorter on shared ward computers. | Elevate exploratory work |  |

#### DF-PLT-02 Person identity

*One identity linking a person's patient record and staff record, without merging them. Defaults: A ● · B ● · C ● · D ● · E ●.*

No features drafted yet.


#### DF-PLT-03 Audit trail

*Every view and change recorded, tamper-proof. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Audit every view | Keep the audit of who looked at what for every record, locked in the core and never turned off. | FHIR AuditEvent; Law: data protection |  |
| Correct entries | Never change a signed note or entry: record an addition or correction as a new entry with its time and a reason, keeping the original. This is locked in the core. | FHIR Provenance |  |
|  | Let an entry made on the wrong patient be marked as entered in error, with a reason, and recorded on the right patient. | Elevate exploratory work |  |
|  | Restrict a corrected note's text to those who need it, keeping the audit. | Elevate exploratory work |  |
|  | Let a plan's dates be changed with a reason and an approval, keeping the old dates in the history. | Elevate exploratory work |  |
| Record who did what | Never allow shared accounts: record every action against the person who did it, in an audit trail locked in the core. | AHI 10.7.4; FHIR AuditEvent | The audit trail is always complete and cannot be limited. |
|  | Report everything an account did in a period, including after the person left. | FHIR AuditEvent |  |
|  | Show a patient, on request, who has seen their record. | FHIR AuditEvent |  |
|  | Show the hospital everything support saw during a support session. | FHIR AuditEvent |  |
|  | Record when data was entered late from paper, and by whom. | FHIR Provenance |  |
| Show access history | Show every view of a record, with the device and the account. | FHIR AuditEvent; Law: data protection |  |

#### DF-PLT-04 Configuration

*Country packs, hospital settings, versions. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Configure the hospital | Keep installation settings open until go-live and lock them then, and refuse any change to a value already in use, even before go-live, saying why. | Elevate exploratory work |
|  | Refuse settings an archetype may not have, such as free-text doses at a small clinic. | Elevate exploratory work |
|  | Let a setting differ for one department while the rest of the hospital keeps its value. | Elevate exploratory work |
|  | Let a value the country pack cannot yet compute be entered with a reason, until the pack is updated. | Elevate exploratory work |
|  | Save configuration only on the server, where versions and sign-offs are checked, and say so plainly when the server cannot be reached. | Elevate exploratory work |
|  | Let the analyst change each role's menu (which items it shows, their names and order), preview it as the role sees it, and save it as a version that can be restored. | Elevate exploratory work |
|  | Let a role narrow what the hospital offers, but never show what the hospital switched off. | Elevate exploratory work |
|  | Show, for every item, why a person can or cannot see it, layer by layer. | Elevate exploratory work |
| Control safety settings | Show a controlled setting's bounds and refuse a value outside them; require the clinical safety lead's sign-off before it is loosened, even within bounds, while a tightening needs none. | Elevate exploratory work |
|  | Keep the reason, the sign-off and a review date with each new value, and show the history of a setting's values. | Elevate exploratory work |
|  | Remind the clinical safety lead when a setting's review is due. | Elevate exploratory work |
|  | Show a setting's control class, bounds and current value, with how often its warnings fired before and after it changed. | Elevate exploratory work |
|  | List the configuration changes in a period, including controlled settings changed or refused, with old and new values, who made them, why, who signed off, review dates and when each takes effect. | Elevate exploratory work |
| Handle configuration requests | Let staff send a configuration request from the screen they are using, with what they want and why. | Elevate exploratory work |
|  | Keep each request with its answer, and tell the person or department that asked. | Elevate exploratory work |
|  | Let the analyst sort requests by what they touch, and see for each setting its layer, when it may change and its control class. | Elevate exploratory work |
|  | Report requests answered, refused and sent to Product, keeping each refusal's reason so the next request finds the answer. | Elevate exploratory work |
|  | Send a request to Product with the need, the evidence, the department and the setting it concerns, and show its status, the decision and the release that will carry it. | Elevate exploratory work |
|  | Tell Product when a country pack is out of date with the government's system. | Elevate exploratory work |
| Lock core rules | Never let the hospital switch a locked rule off, even for one patient. | Elevate exploratory work |
|  | Show locked rules and settings read-only wherever they appear, with who locked them and why. | Elevate exploratory work |
|  | Receive proposals to change a locked rule from hospitals and the product owner, with the cases behind them, and refuse the change until its hazard has been reviewed. | Elevate exploratory work |
|  | Version the product policy, and show each hospital which version it runs and the rules a release changes. | Elevate exploratory work |
| Suspend a module | Keep a suspended module suspended through any install, let only the clinical safety lead lift it after Elevate has withdrawn its stop notice, and record who lifted it, when and why. | Elevate exploratory work |
|  | Make a suspension take effect on the server at once and on each device at its next sync. | Elevate exploratory work |

#### DF-PLT-05 Master data

*Shared lists: departments, locations, services. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Maintain pick lists | Use pick lists for fields with set answers (such as villages, occupations, payers, incident type and grade of harm), and let authorized staff keep them up to date. | AHI 8.8.2.1; AHI 8.8.2 |

#### DF-PLT-06 Terminology

*ICD-10, LOINC, medicine codes, translations of codes. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Map codes | Map the hospital's diagnosis and procedure codes to each insurer's codes, let an authorized person add a mapping with its start date, and show any item with no mapping. | FHIR ConceptMap |
|  | Load a new code set from the country pack with a map from the old codes, and keep old records in the codes they were given. | FHIR CodeSystem; FHIR ConceptMap |

#### DF-PLT-07 Languages and translation

*Message catalogs, translation workflow, coverage. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Speak the patient's language | Give the patient a copy of their information in their own language. | Elevate exploratory work |

#### DF-PLT-08 Themes and accessibility

*Day, Night and High contrast themes; contrast checks. Defaults: A ● · B ● · C ● · D ● · E ●.*

No features drafted yet.


#### DF-PLT-09 Notifications

*SMS, e-mail and messaging-app reminders and alerts. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Keep messages private | Refuse wording for SMS, email, messaging apps or notification text that reveals a diagnosis, medicine, result, amount or reason for a visit unless the patient agreed, using a claim or reference number instead. | Elevate exploratory work |
|  | Keep each message's wording as a template per language with only the fields it may use, and let each clinic choose which template its reminders use. | Elevate exploratory work |
| Message staff | Let the IT officer send a message to every department at once, let staff in one department message another, and record who has read a group message. | AHI 9.1.2; FHIR Communication |
|  | Send messages to staff by SMS when the data network is down. | Elevate exploratory work |
|  | Alert the doctor with the patient, the signs and where they are. | FHIR Communication |
|  | Let a supervisor set a personal reminder against a patient. | Elevate exploratory work |
|  | Record a phone message with who asked, when and their phone number. | Elevate exploratory work |
|  | Show which messages and referrals have not been sent, so urgent ones can be phoned. | Elevate exploratory work |
| Staff messages | Let the nurse in charge send a message to the pharmacy and see the reply, instead of phoning. | AHI 9.1.2; FHIR Communication |
| Suppress messages | Send no automatic appeal or message to a family in the months after a death unless they ask. | Elevate exploratory work |

#### DF-PLT-10 Printing, labels and barcodes

*Wristbands, specimen labels, receipts, documents. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Identify the patient | Print a wristband straight away at registration. | AHI 4.1.1.4 |  |
|  | Check the patient with two identifiers from the wristband, scanned where barcodes are used; this check is locked in the core and cannot be configured off. | Elevate exploratory work |  |
|  | Print a new wristband with the patient's own name and number from the theater, and record that the old one was removed. | Elevate exploratory work |  |
| Print documents | Print a clear summary of results and medicines for the patient to take elsewhere. | AHI 3.2.3.2 | A printed summary replaces remote access to the record. |
|  | Print prescriptions that a pharmacy outside the hospital can read and trust, with a clear name, strength, dose, prescriber, date and a number to check it. | Elevate exploratory work |  |
| Print labels | Print labels from the device to a local printer while offline. | Elevate exploratory work |  |
| Support downtime | Print paper charts for every patient from the current orders before staff switch to paper, including by the analyst without lifting a suspension. | Elevate exploratory work |  |

#### DF-PLT-11 Scheduling engine

*One engine for patient appointments, staff rosters and room bookings. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Block resources | Mark a room, such as the X-ray room, as unavailable for a downtime, and show the examinations booked in it. | AHI 4.2.1.2; FHIR Slot |

#### DF-PLT-12 Form and workflow designer

*Forms (FHIR Questionnaire), order sets, workflow steps. Defaults: A — · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Design forms | Let authorized users make a field required on a form, beyond the few the core needs (for example a registration field or a child's weight at triage), so the form cannot be saved or passed on without a valid entry. | AHI 8.8.1.1; AHI 8.8.1; FHIR Questionnaire |
|  | Show the analyst what the form designer can add and what it cannot. | Elevate exploratory work |
|  | Show screening questions the hospital adds for an outbreak to clinicians and the vital-signs bench in every clinic the same day, and remove them when the outbreak is over. | FHIR Questionnaire |

#### DF-PLT-13 Mobile apps

*Tablet and phone apps for wards and outreach. Defaults: A ● · B ○ · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Enroll devices | Enroll a device with its name, place and key, recording who enrolled it. | FHIR Device |
|  | Let the IT officer add spare devices to a department quickly, and remove them afterward. | Elevate exploratory work |
|  | Keep the data on every device encrypted, behind each user's sign-in, so a lost tablet does not open to a stranger. | Elevate exploratory work |
| Handle lost devices | Let IT lock, wipe and revoke a lost device in one action with a reason, so it can never sync again; a revoked device is never trusted again and must be wiped and enrolled as new. | Elevate exploratory work |
|  | Show whether anyone signed in on a device while it was missing. | Elevate exploratory work |
|  | Show which unsent records a lost device probably held, from what it last reported, tell the privacy officer, and let a breach record be opened from it. | Elevate exploratory work |
|  | Withdraw the numbers reserved on a lost device, and show the gap so auditors understand it. | Elevate exploratory work |
| Run on any device | Run in a web browser on ordinary computers, tablets and phones, without new hardware. | AHI 10.1.3 |
|  | Work on a phone with the same safety checks as on a ward computer. | Elevate exploratory work |
| Secure devices | Encrypt data on the phone and require a PIN to open the app. | Elevate exploratory work |

#### DF-PLT-14 Consent and privacy controls

*Patient consent, sensitive-record restrictions and a record of every disclosure. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Consent | Record the assessment of a patient's capacity, and who may consent if the patient cannot. | FHIR Consent |
| Record consent to treatment | Record consent for an operation or procedure: the procedure, the risks explained, the language, who explained it, the patient's signature, mark or thumbprint, the witness and others present, and the time, storing any signed paper form as a scan. | FHIR Consent |
|  | Record who consented for a minor, how (in person or by phone) and when, and the minor's own agreement. | FHIR Consent |
|  | Record treatment given without consent because the patient cannot give it, with the reason and the senior doctor who authorized it. | Elevate exploratory work |
| Record disclosures | Send clinical documents to an insurer only through the agreed channel, and record what was sent, to whom and when. | Law: data protection |
|  | Record each disclosure with the recipient, what was given, the legal basis, who gave it and how, asking for the recipient and basis whenever a record is printed or copied for someone outside the hospital. | FHIR AuditEvent; Law: data protection |
|  | Record every request for patient information and its outcome, including requests refused. | Elevate exploratory work |
|  | Record a disclosure on its own whenever an exchange sends patient information out, such as records sent to an insurer through the hospital's link. | FHIR AuditEvent |
|  | Refuse a disclosure on the basis of consent unless the consent is linked, or flag it for the privacy officer. | FHIR Consent |
|  | Show a patient the list of disclosures about them. | Law: data protection |
|  | Let the privacy officer review disclosures by week, recipient and basis. | Elevate exploratory work |
|  | Tell the privacy officer when patient information reaches support. | Elevate exploratory work |
| Record sharing wishes | Record who the patient allows to be told about their care, and what (for example appointments and medicines, results, bills), show it before staff speak to family, and follow it even under pressure. | FHIR Consent |
|  | Let the patient agree to sharing between services, and withdraw that agreement. | FHIR Consent |
|  | Record what a minor agreed may be shared and with whom, and what is shared for her safety without her agreement. | FHIR Consent |
|  | Apply the country's age-of-consent rules for reproductive health, from the country pack. | Law: age of consent |
|  | Let a patient be marked "contact privately", record which phone number they chose for contact, and use only that one. | Elevate exploratory work |
|  | Leave restricted parts of a record out of any copy unless the patient agreed to them separately. | Elevate exploratory work |

### 29. Integration and data


#### DF-INT-01 Interoperability

*FHIR R4 API, HL7 v2 and DICOM gateways, insurer and government adapters. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Connect to government systems | Send visits to the Ministry's system where a connection exists, so staff enter each visit once. | Elevate exploratory work |
|  | Produce the registrar's birth and death forms from the country pack, or send them electronically where the country offers a connection. | Law: birth and death registration |
| Exchange messages | Exchange data with other systems by standard messages such as HL7. | AHI 9.1.3; Clinical standard: HL7 v2 |
|  | Keep every message to and from an outside system in an exchange log, with its status, attempts and last error in plain words. | Elevate exploratory work |
|  | Retry failed messages with growing gaps, stop retrying while a partner is known to be down, and never send the same message twice. | Elevate exploratory work |
|  | Alert the systems administrator and the department that depends on a link when its messages start failing. | Elevate exploratory work |
|  | Keep partners' keys in the server's key store, never on screens, in logs or in messages. | Elevate exploratory work |
| Send reports to partners | Send reports to the church organization, Adventist Health International, insurers, government and regulators as encrypted files, by file transfer or email attachment when a connection is available, and keep a copy of what was sent. | AHI 9.2.1.4; AHI 9.2.1; AHI 9.2.3 |

#### DF-INT-02 Offline sync

*Device outbox, merge rules, hospital server sync. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Check device clocks | Measure each device's clock against the server at every sync, flag a wrong clock on the first batch before its times sort wrongly, warn the user, and keep both times on its records. | Elevate exploratory work |  |
|  | Let staff at a remote clinic see and correct a device's clock themselves, with plain instructions. | Elevate exploratory work |  |
| Device-to-device sync | Let a phone and a computer in the same room share records directly, without the internet. | Elevate exploratory work |  |
| Distribute configuration | Show which configuration version each device holds, and which have not received the latest. | Elevate exploratory work |  |
| Offline access | Keep a result a user has opened available on that device for a set time, so it can be read during an outage. | Elevate exploratory work |  |
| Protect offline data | Back up a laptop's data so a stolen or broken laptop loses nothing since its last sync. | Elevate exploratory work |  |
| Recover device records | Keep unsent records on the device in a safe, encrypted store for as long as an outage lasts, recoverable if the device breaks, and send them at the next successful sync without duplicating any. | Elevate exploratory work |  |
|  | Accept records recovered from a broken device's storage as that device's own, with their original times and users, and mark them as recovered. | Elevate exploratory work |  |
|  | Retire a broken device after its records are recovered, separately from revoking a lost one. | Elevate exploratory work |  |
|  | Hold any records a revoked device later sends for review by the department, accepted one by one or together with their original times, never applied silently. | Elevate exploratory work |  |
|  | Restore a worker's area to a new phone from the server. | Elevate exploratory work |  |
| Show sync status | Show on every station, phone and laptop, and on the supervisor's screen, that it is offline, when it last synced and how many records are waiting and since when, without alarming the user. | Elevate exploratory work |  |
|  | Mark data and figures shown offline that may be out of date, such as reports opened earlier, with the time they were last updated. | Elevate exploratory work |  |
|  | Tell the user the difference between no signal, no airtime or data, and the hospital server being down. | Elevate exploratory work |  |
| Sync records | Keep each entry's true time, author and required countersignature when it syncs, record the time it synced, and send offline entries in order with their original times. | Elevate exploratory work |  |
|  | Sync everything when the network returns and flag conflicts and possible duplicates made on different devices for review by the right person (the nurse in charge, the health records officer, the pharmacist), never merging or discarding on its own. | Elevate exploratory work |  |
|  | Show when every device has caught up, with records waiting by device falling to zero, and list conflicts waiting for review by department. | Elevate exploratory work |  |
|  | Show the IT officer and systems administrator how many records are waiting and how many conflicts there are, where, and who must resolve them, without showing patient details. | Elevate exploratory work |  |
|  | Let the IT officer see and start a device's sync without seeing the patient or payment details in it. | Elevate exploratory work |  |
|  | Sync a device's waiting records even when no one is signed in, safely. | Elevate exploratory work |  |
|  | Let devices catch up in turn, so the server stays responsive at hospitals of 10 to 400 beds and 20 to 300 users even when every device reconnects at once. | AHI 10.1.2 |  |
|  | Stop repeating a failed sync until the server is back, to save mobile data. | Elevate exploratory work |  |
|  | Let devices on an older version keep working offline and sync safely within a stated limit, or say plainly when they must update. | Elevate exploratory work |  |
| Watch devices | Show every device with its last sync, the user last signed in, its software version and how many records it holds unsent, and list those silent longer than a set time so unsent records are found early. | FHIR Device |  |
| Work offline | Keep every station working with no network: registration, triage, ward tasks, doses, allergy checks, dispensing, payments and receipts. | Elevate exploratory work |  |
|  | Keep every clinical station working offline and when the network is slow or crowded, so a downtime decision is rarely needed, and keep the server's own work (exchanges, scheduled jobs) going when only the building network fails. | AHI 10.4.1 | Offline working replaces a 99.5% uptime target. |
|  | Run on a server at the hospital or on a hosted server reached over the internet, with each station keeping what it needs to work offline. | AHI 10.1.1 | Stations also keep what they need to work offline. |
|  | Keep every device working offline, forms included, with the configuration it last received. | Elevate exploratory work |  |
|  | Let staff write notes and audits offline on their own device, and send them when the network returns. | Elevate exploratory work |  |
|  | Keep a satellite dispensary's visits on its device, sync them when it connects, and show when they last synced. | Elevate exploratory work |  |

#### DF-INT-03 Medical device integration

*Readings from monitors, analyzers and pumps into the record. Defaults: A — · B ○ · C ○ · D ● · E ●.*

| Capability | Feature | Sources | A to E |
|---|---|---|---|
| Capture device readings | Record which device took each reading, by device identifier, when the device is linked to the record. | FHIR Device; FHIR Observation |  |
|  | Let monitors that send readings to the record store them during an outage, and send them afterward with their real times. | FHIR Observation |  |
|  | Show on a bedside device that it is not connected. | Elevate exploratory work |  |
|  | Keep one failing part, such as one machine link or one device, from stopping everyone else. | AHI 10.5.2 |  |
| Capture readings | Record which device took each set of vital signs, where devices are known. | FHIR Device |  |
| Monitors and pumps | Import observations from bedside monitors, with the nurse confirming each import. | FHIR Observation | — — ○ ○ ● |
|  | Integrate with smart infusion pumps. | Elevate exploratory work | — — — ○ ● |
| Trace faulty devices | Find the readings taken with a device, and the patients it was used on, during a period, for review when it proves faulty. | Elevate exploratory work |  |

#### DF-INT-04 Documents and media

*Storage of scans, photographs and attachments, linked to the record. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Store documents and images | Attach images saved offline to the right record when the network returns. | FHIR DocumentReference |
|  | Show clearly which documents are on the device and which can only be fetched from the server. | Elevate exploratory work |

#### DF-INT-05 Data governance and lifecycle

*Data definitions, quality checks, retention, archiving and export. Defaults: A ◐ · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Data quality | Report missing and estimated fields by clerk and desk. | Elevate exploratory work |  |
| Data quality checks | Check dates and times as they are entered, and refuse impossible ones, such as a transfusion started before the blood was issued. | AHI 8.8.3 |  |
| Protect published figures | Hide small numbers in reports so people cannot be recognized, by a rule in the country pack. | Elevate exploratory work |  |
| Retain records | Hold the retention rules for each kind of record in the country pack, keep patient records for at least seven years or longer where it requires, and include all of them in the backup. | AHI 10.3.1; Law: medical records retention | The country pack sets the retention period instead of a fixed seven years. |
| Retention | Delete or anonymize data when its retention period ends. | Law: data protection |  |
| Retire devices | Record when a device is wiped, retired or disposed of. | Law: data protection |  |

### 30. Deployment, lifecycle and enablement


#### DF-DLE-01 Backup and monitoring

*Backups, restore drills, system health. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources | Elevate change |
|---|---|---|---|
| Back up hospital data | Back up everything the hospital needs to run, including scanned documents, images and network equipment settings, and show each backup's time, size, contents, checksum and off-site copy. | Elevate exploratory work |  |
|  | Send the IT officer a message when a backup fails, without anyone having to look. | Elevate exploratory work |  |
| Monitor system health | Show on one screen the server's health, the last backup and its off-site copy, disk space, and each device's last sync. | Elevate exploratory work |  |
|  | Show which stations, departments and outlying clinics are online or offline, how they connect and since when, on a screen the IT officer and administrator can see. | Elevate exploratory work |  |
|  | Group devices by where they connect and show those dropping on and off or going silent together, so a failing switch or network failure is told apart from a server failure, a single device or a hospital simply working offline. | Elevate exploratory work |  |
|  | Give the systems administrator a daily summary: devices out of sync, revoked or enrolled; exchanges failing; and roles granted and ended, with their approvers. | FHIR AuditEvent |  |
|  | Write each error to the system log with its cause, and give the user a plain message that says what to do. | AHI 10.5.3 |  |
|  | Record each outage with its start, end, cause and what was affected. | Elevate exploratory work |  |
| Monitor the system | Send the IT person on call any overnight failure: backup, off-site copy, disk or network link. | Elevate exploratory work |  |
| Prove restores | Support a test restore to a separate machine, and record each drill with what was checked, how long it took, who did it and the release it allowed. | Elevate exploratory work |  |
|  | Mark a backup as proven only when a restore from it has been tested, and show when the last proof was. | Elevate exploratory work |  |
|  | Check a restored copy against the live server by counts of records, files (including documents and images) and configuration versions, not only that it opens. | Elevate exploratory work |  |
|  | Warn when a restore drill is overdue. | Elevate exploratory work |  |
| Run on modest hardware | Start fast and run for a full day on a modest laptop and a solar battery. | Elevate exploratory work |  |
| Run the server | Let the systems administrator pause and resume scheduled jobs, with a reason. | Elevate exploratory work |  |
|  | Let the systems administrator manage the server from its own console when the network is down. | Elevate exploratory work |  |
| Support the hospitals | Show central support each hospital's last contact, its last health report, its release and the safety patches it has not installed, treating lost contact as information rather than an emergency. | Elevate exploratory work |  |
|  | Take support tickets only from each hospital's named IT staff, so local IT stays the first line, and send other requests back to the hospital's IT officer. | Elevate exploratory work |  |
|  | Show tickets with possible safety problems first, then by age. | Elevate exploratory work |  |
|  | Let support change its safety triage questions after a review, and keep each version. | Elevate exploratory work |  |
|  | Keep a hospital's support history in one place: tickets, outages, upgrades and calls. | Elevate exploratory work |  |
|  | Show plain checks a hospital can read out by phone: backup done, restore tested, release installed. | Elevate exploratory work |  |
|  | Show the hospital's release, device type and relevant settings at the time of a reported event. | Elevate exploratory work |  |
|  | Let engineers reproduce a fault on synthetic data only. | Elevate exploratory work |  |
|  | Keep screens used for support free of patient details, and cover names and numbers on a screenshot automatically, so an image is safe to send. | Elevate exploratory work |  |
|  | Send a problem to the product owner with how many hospitals have it and how it affects them. | Elevate exploratory work |  |
| System health | Show how long sign-in and opening a patient's history take, so slowness is seen early, with targets of under 2 seconds for sign-in and under 3 for a patient's history. | AHI 10.2.1; AHI 10.2.2 |  |
|  | Report each month how long each part of the system was unavailable outside planned downtime, and how often all users were stopped at once. | AHI 10.4.1; AHI 10.5.1 | Stations keep working offline during an outage. |

#### DF-DLE-02 Upgrades and configuration migration

*Installing new versions while keeping each institution's configuration. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Distribute releases | Refuse any change to the product on a hospital's server that is not a signed release, and any release whose signature does not match. | Elevate exploratory work |
|  | Download releases in small parts that resume after a break. | Elevate exploratory work |
|  | Let a hospital install a signed release from a USB drive, with the same checks as a download. | Elevate exploratory work |
|  | Send a safety patch to the affected hospitals first, as a small download. | Elevate exploratory work |
| Install a release | Install a new version while keeping every setting of the hospital's configuration and country pack, by its stable name, never by its place on the screen. | Elevate exploratory work |
|  | Bring new features in switched off or at the archetype's default, never silently changing how the hospital works. | Elevate exploratory work |
|  | Refuse to install any release, including a safety patch, without a backup proven by a test restore, and make the restore quick enough not to hold a safety patch back. | Elevate exploratory work |
|  | Run checks after an install and show their result before the hospital starts work on it. | Elevate exploratory work |
|  | Keep a written rollback plan with each install, in steps a systems administrator can follow at night, to return to the previous release and its data the same night. | Elevate exploratory work |
|  | Record a failed install and its rollback with what failed, send the report to central support, and stop the release for hospitals not yet on it. | Elevate exploratory work |
| Keep the hazard log | Keep every change to a product hazard with the release that changed it, and send the updated hazard log with the next release. | Elevate exploratory work |
|  | Show the product hazard log at the hospital, read-only and searchable, with each hazard's controls. | Elevate exploratory work |
|  | Let the clinical safety lead add local hazards and local controls to a product hazard without changing Elevate's entry, including from a phone with no network, sent later with the time written. | Elevate exploratory work |
| Release readiness | Show who has completed the training a release needs, by ward and shift, and show "what's new" at first sign-in to staff who have not seen it. | Elevate exploratory work |
| Release safety | Show what a release changes at the hospital given its own settings, for example which wards use tablets for the medication chart. | Elevate exploratory work |
|  | List the doses given on affected devices since a release was installed, for the nurses in charge to check. | Elevate exploratory work |
| Review release safety | Refuse to release without the clinical safety officer's sign-off. | Elevate exploratory work |
|  | List a release's safety-relevant changes plainly, with their approval, tests, hazards changed and modules affected, and who must review them locally before install. | Elevate exploratory work |
|  | Ask for the hospital clinical safety lead's review before a release with safety-relevant changes is installed, and keep the review, with its conditions, with the installation. | Elevate exploratory work |
|  | Share each release's safety review with every hospital's clinical safety lead, ask each to review a safety patch, and show Elevate who has. | Elevate exploratory work |
|  | Record a fast safety check for an urgent patch: what changed, the tests run, who checked and the date the full review is due, and show it with the patch. | Elevate exploratory work |
|  | Record the full review of an urgent fix against its due date, and show when it is late. | Elevate exploratory work |
|  | Let a hospital send questions about a release or a safety classification to Elevate's clinical safety officer, and see the answer. | Elevate exploratory work |
| Track release status | List each hospital's release, and whether it uses the module and device concerned by a problem. | Elevate exploratory work |
|  | Show support which hospitals have downloaded and installed a safety patch. | Elevate exploratory work |
|  | Show safety and security patches as required, with how long each has waited to be installed, and warn as its deadline nears. | Elevate exploratory work |
|  | Record a hospital's request to stay on an old release, for the product owner. | Elevate exploratory work |
|  | Show each hospital how long its release will be supported, once that is decided. | Elevate exploratory work |
|  | Keep a known-issues list with the releases affected, the workaround and the fix planned, and show each hospital the known issues for its release. | Elevate exploratory work |
| Write release notes | Hold release notes for each audience and role, in plain language and the hospital's languages, so staff see what changed in their work. | Elevate exploratory work |
|  | Give support the same release notes as the hospitals, with answers to common questions. | Elevate exploratory work |
|  | List, for the analyst, the settings a release adds, changes or retires. | Elevate exploratory work |

#### DF-DLE-03 Extensions and developer kit

*Adding local features through supported extension points and APIs. Defaults: A ○ · B ○ · C ○ · D ● · E ●.*

No features drafted yet.


#### DF-DLE-04 Implementation tools

*Data migration, validation, training environments and go-live checklists. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Prepare go-live | Start a new hospital from its archetype's defaults, not from another hospital's configuration. | Elevate exploratory work |
|  | List the installation settings to decide before go-live, with defaults from the archetype and the country pack. | Elevate exploratory work |
|  | Give a go-live checklist for a new site: devices, power, offline running, downtime procedure, training, and the settings that must hold at its archetype. | Elevate exploratory work |
|  | Record go-live with who authorized it and the clinical safety lead's clearance, with its conditions. | Elevate exploratory work |
| Train and test | Offer a training system with synthetic data only, where staff can practice and the IT officer can try a new version with a copy of the settings. | Elevate exploratory work |
|  | Let the analyst build and test order sentences in the training system, then copy them to the live system unchanged. | Elevate exploratory work |
| Training environment | Let the clinical safety lead try an order on the training system with made-up patients. | Elevate exploratory work |
|  | Let reports be built and tested on invented patients in the training system. | Elevate exploratory work |
| Training environments | Let staff try a release on a training system with the hospital's settings, training accounts and made-up patients before it is installed. | Elevate exploratory work |

### 31. AI services


#### DF-AIS-01 Documentation assistance

*Drafting notes, letters and summaries for a clinician to check and sign. Defaults: A ○ · B ○ · C ○ · D ● · E ●.*

No features drafted yet.


#### DF-AIS-02 Search and summaries

*Finding information in the record and summarizing a patient's history. Defaults: A ○ · B ○ · C ● · D ● · E ●.*

No features drafted yet.


#### DF-AIS-03 AI oversight

*Approved models, logging of AI use, evaluation and human sign-off. Defaults: A ● · B ● · C ● · D ● · E ●.*

| Capability | Feature | Sources |
|---|---|---|
| Approve AI models | Allow only AI models in Elevate's register, each with its approved purposes and where it runs. | Elevate exploratory work |
| Log AI use | Record every use of AI, by whom, for which patient and what it produced, and never let AI output into the record until a person signs it. | FHIR AuditEvent; FHIR Provenance |
