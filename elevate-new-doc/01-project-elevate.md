![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

![Project Elevate architecture: shared institutional intelligence above four functional components, built on a common digital foundation](elevate-architecture.png)

## 1. Background

The Seventh-day Adventist Church operates one of the largest networks of hospitals and clinics in the world. Most are mission hospitals, many of them in remote parts of the world.

Over the years, a number of these hospitals have set out to license or develop a hospital information system or electronic medical record. Their success has varied. Most of these efforts have languished for lack of staff or of a sustainable support model.

The most consistent model to date has come from SunPlus, an arm of the General Conference.

## 2. Spark

Over the past few years, organizations around the world have begun to use artificial intelligence to help write software, a practice known as AI-assisted coding.

AI-assisted coding is not "vibe coding." It is a disciplined practice in which AI agents automate much of the development pipeline, from writing and testing code to deploying it. Developers can focus on the needs of the organization and the people it serves, while their AI agents take on repetitive technical work.

In the second half of 2026, SunPlus software developers and many other church-affiliated software engineers began to explore AI-assisted coding and put it to work.

In December 2026, many of us came together and decided that the time had come to take on a significant task: developing a church-owned integrated healthcare information ecosystem.

Project Elevate was born.

## 3. Project

Project Elevate will build an integrated healthcare information ecosystem owned by the church and shared by its institutions. It will cover the work of a hospital from end to end: the patient's administrative and financial journey, clinical care, the running of the institution, and its financial management and accounting.

SunPlus owns and leads the project. Its first focus is Adventist hospitals and clinics outside the United States, supported by Adventist Health International. In December 2026 the Adventist Health International Admin Council voted to support Project Elevate. Church-affiliated software engineers, clinicians and hospital leaders contribute alongside SunPlus.

Project Elevate is built on four commitments:

- **Built for mission conditions.** It must serve hospitals and clinics with unreliable internet, few IT staff and small budgets. These are the conditions of the institutions it is for, and most commercial systems were not built for them.
- **Safe and private.** It must keep patients safe and protect their privacy, under each country's law. A hospital system that harms patients or exposes their information fails, however well it does everything else.
- **One shared product.** It is one product for many institutions, not a separate system for each hospital. Few institutions could build and maintain a system alone. Sharing is the reason for the project.
- **Sustainable.** It must be supported for the long term, with a support model and funding that do not depend on a few individuals. This is the lesson of earlier efforts.

AI-assisted coding makes it possible for a small, disciplined team to build and maintain a system of this breadth. The technology does not replace the people who use the system. Clinicians, hospital staff and patients define what it must do, and they decide whether it is safe and ready to use.

The rest of this document sets out the scope of Project Elevate, the teams that will lead it, the plan to the first go-lives in January 2028, and how it will be supported and paid for.

## 4. Scope

Project Elevate encompasses four integrated functional components, supported by a common digital foundation.

### 4.1 Functional Components

**Patient Access, Billing and Revenue Cycle**
Capabilities that manage the patient's administrative and financial journey, from registration, scheduling and access to services through billing, payment, insurance claims and revenue realization.
*First roll-out personas:* ***Patient*** · ***Registration clerk*** · ***Cashier*** · ***Billing clerk*** · ***Insurance claims officer*** · ***Health records officer***

**Clinical Operations**
Capabilities that support the delivery, coordination, documentation and continuity of safe, whole-person care across community, ambulatory, inpatient, emergency, surgical, diagnostic and specialty care settings.
*First roll-out personas:* ***Outpatient clinician*** · ***Outpatient nurse*** · ***Child health nurse*** · ***Physician*** · ***Ward nurse*** · ***Nurse in charge*** · ***Pediatric ward nurse*** · ***Antenatal and postnatal nurse-midwife*** · ***Labor ward midwife*** · ***Triage nurse*** · ***Emergency clinical officer*** · ***Surgeon*** · ***Anesthesiologist*** · ***Nurse anesthetist*** · ***Theater nurse in charge*** · ***Circulating nurse*** · ***Scrub nurse*** · ***Recovery room nurse*** · ***Laboratory technologist*** · ***Laboratory technician*** · ***Pharmacist*** · ***Pharmacy technician*** · ***Chaplain***

**Hospital Operations**
Capabilities that support the management and stewardship of the institution's people, supplies, facilities, equipment and other resources, as well as its quality, governance, education, research and mission responsibilities.
*First roll-out personas:* ***Hospital administrator*** · ***Medical superintendent*** · ***Matron*** · ***Clinical safety lead*** · ***Privacy officer*** · ***Storekeeper***

**Financial Management and Accounting**
Capabilities that manage the institution's finances and keep its accounts: the general ledger, payables and receivables, cash and banking, fixed assets, budgeting and costing, and financial, statutory and church reporting. Charges, payments, purchases and payroll from the other components post into it. SunPlus's financial accounting is the starting point for this component.
*First roll-out personas:* ***Accountant*** · ***Finance director***

**Common Digital Foundation**
Shared architecture, data services, security, interoperability, configuration, offline resilience, user experience and other technical capabilities upon which all four functional components are built. It includes the Elevate Build Standards and the shared libraries that implement them, from which every module is built by engineers and AI agents alike.
*First roll-out personas:* ***IT officer*** · ***Systems administrator*** · ***Application analyst*** · ***Elevate clinical safety officer*** · ***SunPlus support agent***

The detailed functional scope, institutional applicability and development priorities are maintained in the supporting product catalog.

The personas listed are those targeted for the first roll-out. The complete list of personas in scope, grouped by area, is maintained in the supporting personas document.

### 4.2 Institutional Archetypes

These components constitute one integrated, modular product, configurable to meet the needs of institutions ranging from rural clinics to urban hospitals and academic medical centers.

Institutions are described by five archetypes of increasing complexity. The primary focus of Project Elevate is archetypes B, C and D: small mission hospitals, regional hospitals and urban tertiary hospitals.

| Archetype | Institution | Typical scope |
|---|---|---|
| A | Rural clinic | Primary care, basic diagnostics, dispensing, maternal health, community outreach |
| B | Small mission hospital | Ambulatory and basic inpatient care, maternity, emergency, laboratory, pharmacy, basic surgery |
| C | Regional hospital | Several specialties, inpatient departments, surgery, advanced diagnostics, full business operations |
| D | Urban tertiary hospital | Complex and specialized care, intensive care, sophisticated revenue cycle, advanced operations |
| E | Academic medical center | Tertiary care with health professions education, clinical research and advanced analytics |

An institution's network connectivity and technical capacity, together with its organizational, cultural, process and financial readiness, are described in the supporting Institutional Readiness document.

## 5. Product Team

Project Elevate is organized around five teams, each with a designated owner and a defined scope of decision authority. These teams work collaboratively throughout the development, implementation and ongoing evolution of the product.

| Team Name | Team Owner | Decision Scope |
|---|---|---|
| Mission | SunPlus Executive Steering Committee | Purpose, vision, guiding principles, project scope, participating institutions, investment, financial sustainability and strategic priorities. |
| Quality and Safety | Quality and Safety Lead | Patient safety, clinical assurance, privacy, data protection, risk controls, mandatory product safeguards and release safety authorization. |
| Technical | Technical Lead | Technical architecture, development environment, shared platform functionality, data architecture, interoperability, security engineering, infrastructure, engineering standards and product reliability. |
| Product | Product Lead | Product capabilities, functional requirements, clinical and institutional workflows, user experience, product catalog, configurability, localization and roadmap sequencing. |
| Implementation | Implementation Lead | Institutional readiness, deployment, local configuration, data migration, training, adoption, go-live and ongoing operational support. |

### 5.1 Go/No-Go

Each team holds a go/no-go decision at the gates that fall within its decision scope. A no-go stops the project at that gate until it is resolved.

- **Within scope only.** A team may say no-go only for reasons within its own decision scope.
- **Reason and remedy.** A no-go states its reason and what would turn it into a go.
- **Time-bound.** A no-go is reviewed within an agreed period, not left open.
- **Escalation.** Disagreements about a no-go go to Mission, which decides. A Quality and Safety no-go cannot be overruled by any team, including Mission.
- **Recorded.** Every go or no-go is recorded in the decision log, with its reason.

There are two levels of go-live. The **release** go-live is decided by all five teams for the product as a whole. Each **site** go-live is decided by all five teams together with the institution's own leadership and clinical safety lead, who may also say no-go for their site.

<!-- page break -->
## 6. Decisions and Timelines

The high-level plan runs from December 2026 to the first go-lives in January 2028. Mission and the technical foundations are settled first, by the end of January 2027. Quality and Safety starts in January. Product starts in late January, with product owners named early, and ramps up in February. Implementation begins no earlier than July 2027, with the first go-lives in January 2028.

<!-- gantt -->
| Workstream | Dec | Jan | Feb | Mar | Apr | May | Jun | Jul 2027 to Jan 2028 |
|---|---|---|---|---|---|---|---|---|
| **Mission** | | | | | | | | |
| Purpose, principles and scope | = | = | | | | | | |
| Participating institutions and investment | = | = | | | | | | |
| Steering committee decision meetings | ◆ | ◆ | | | | | | |
| Mission agreed | | ◆ | | | | | | |
| **Technical** | | | | | | | | |
| Technical foundations | = | = | | | | | | |
| Technical foundations agreed | | ◆ | | | | | | |
| Detailed architecture, with Product | | | = | = | = | = | = | |
| Build and test | | | | - | = | = | = | = Continues to November |
| **Quality and Safety** | | | | | | | | |
| Quality and Safety lead and approach | | - | | | | | | |
| Safety baseline | | - | = | = | | | | |
| Safety baseline agreed | | | | ◆ | | | | |
| Safety review of requirements | | | | | = | = | = | = Continues |
| Release safety clearance | | | | | | | | = November to December |
| **Product** | | | | | | | | |
| Product owners named | | - | | | | | | |
| Product team starts, then ramps up | | - | = | | | | | |
| First-release requirements and catalog | | | - | = | = | = | = | |
| First-release scope agreed | | | | | | | ◆ | |
| **Implementation** | | | | | | | | |
| Implementation lead appointed | | | | | - | - | | |
| First sites chosen and readiness assessed | | | | | - | - | - | |
| Implementation | | | | | | | | = From July |
| First go-lives | | | | | | | | ◆ January 2028 |
| **Go/No-Go gates** | | | | | | | | |
| Gates | | ◆ | | ◆ | | | ◆ | ◆ Release Nov to Dec; sites Jan 2028 |

**Key:** light shading marks preparation and ramp-up; dark shading marks primary work; ◆ marks a decision or milestone. The gates are: Mission and technical foundations (January), safety baseline (March), first-release scope (June), release (November to December) and site go-live (January 2028).

### 6.1 Mission

Purpose, principles, scope, participating institutions and investment are settled by the end of January 2027, through steering committee decision meetings in December and January.

**Go/No-Go:** The steering committee decides at the end of January whether the project proceeds as defined.

- **Go** when the purpose, principles, scope, participating institutions and investment are agreed, funded and recorded in the decision log.
- **No-go** when any of these is still open, or when the investment does not match the scope. The no-go names what is missing and when it will be settled.
- At later gates, Mission says no-go only when the project no longer fits its purpose, scope or investment.

### 6.2 Quality and Safety

Quality and Safety starts in January 2027 and agrees the safety baseline by March. It reviews requirements as they are written, and clears the first release for safety in November and December 2027.

**Go/No-Go:** The Quality and Safety lead decides at the safety baseline in March, and at release and each site go-live.

- **Go** at the baseline when the mandatory product safeguards are agreed, and the hazards of the first release have been identified with an owner for each.
- **Go** at release when every safety-relevant requirement has been tested, no serious hazard is left without a control, and privacy has been assessed.
- **No-go** when any of these is not met. A Quality and Safety no-go cannot be overruled.

### 6.3 Technical

The technical foundations are agreed by the end of January 2027. Detailed architecture continues alongside Product from February, and the build runs from March to November 2027.

**Go/No-Go:** The Technical lead decides when the technical foundations are agreed in January, and at release.

- **Go** in January when the development environment, platform, offline approach, data standard, deployment model and security baseline are agreed and written down (11 Elevate Build Standards).
- **Go** at release when the system has passed testing for performance, security, offline work, backup and recovery, with no critical defects open, and it can be installed and supported at the first sites.
- **No-go** when any of these is not met, with the defects or gaps listed.

### 6.4 Product

Product owners are named in January 2027. The product teams start in late January and ramp up in February, and the scope of the first release is agreed by June. A product area moves forward only when it has a product team: a product owner and committed subject matter experts (section 8.3).

**Go/No-Go:** The Product lead decides with the product owners when the first-release scope is agreed in June, and at release.

- **Go** for a product area to start only when its product team is in place: a product owner, paid or committed by a hospital, and its core subject matter experts, with their time agreed in writing with their hospitals.
- **Go** in June when every product area in the first release has its product team, and the capabilities for the first-release personas are written, agreed and prioritized.
- **Go** at release when those capabilities are complete, users have tested them in their own work, and any known gap has an agreed workaround.
- **No-go** when a first-release persona cannot do essential work, with the missing capabilities named.

### 6.5 Implementation

Implementation begins no earlier than July 2027, with the first go-lives in January 2028. Its lead is appointed and the first sites are chosen and assessed for readiness from April.

**Go/No-Go:** The Implementation lead decides with each institution before its go-live.

- **Go** when the institution's readiness assessment meets the agreed ratings, staff are trained, data has been migrated and checked, devices, power and network are in place, downtime procedures are agreed and support is ready.
- **No-go** when any of these is not met. The institution's leadership and clinical safety lead may also say no-go for their site.

## 7. Maintenance and Support

Elevate is one shared product, used by many institutions. It is supported centrally by SunPlus and locally by each hospital. Support begins at the first go-live in January 2028 and is in place before it.

### 7.1 Support Model

| Tier | Who | Handles |
|---|---|---|
| Tier 1 | Hospital support staff and super users | First response to users: access, passwords, devices, printers, local network, local configuration and how-to questions. Logs every issue it cannot resolve. |
| Tier 2 | SunPlus central support | Issues the hospital cannot resolve: application faults, data corrections, interfaces, configuration beyond local rights, and recovery. Coordinates across hospitals. |
| Tier 3 | SunPlus product engineering | Defects in the product, performance and security problems, and changes that need a new release. |

Any issue that could harm a patient, or expose patient data, goes at once to Quality and Safety, whatever its tier. Quality and Safety may suspend a function at one site or across all sites, and issues a notice to every institution affected.

### 7.2 Service Levels

The following targets are proposed. They will be agreed by Mission and Implementation, and written into each institution's support agreement.

| Severity | Meaning | First response | Resolution or workaround |
|---|---|---|---|
| Critical | Patient safety at risk, or the hospital cannot work in Elevate | 1 hour, at any time | 4 hours |
| High | A department or an essential function cannot work | 4 hours | 1 working day |
| Medium | A function is impaired, and a workaround exists | 1 working day | Next scheduled release |
| Low | A question, a cosmetic fault or a request for change | 3 working days | Considered for the roadmap |

### 7.3 Releases and Upgrades

- **One product.** Every institution runs the same product. Differences between institutions are held in configuration, not in separate versions of the code.
- **Scheduled releases.** New releases follow a published calendar. Urgent safety and security fixes are released when needed.
- **Release go/no-go.** Every release passes the same go/no-go as the first release (section 5.1), scaled to its size.
- **Adoption by each institution.** Each institution validates a release before adopting it, and its configuration carries forward. Older releases are supported for an agreed period, after which the institution must upgrade.
- **Change requests.** Requests from hospitals go to the Product team, which decides whether and when they enter the roadmap.

### 7.4 Monitoring, Backup and Recovery

- **Monitoring.** SunPlus monitors the availability, performance and security of every installation, and of the central services.
- **Backup.** Data is backed up daily or more often, with a copy held away from the hospital. Restores are tested on a schedule.
- **Recovery.** Each installation has a written recovery plan, with targets for how quickly service returns and how much data may be lost.
- **Downtime.** Each hospital keeps downtime procedures and forms, and practices them. Work recorded on paper during downtime is entered once service returns.
- **Security.** Security updates are applied on a schedule, and access is reviewed regularly.

### 7.5 Hospital Responsibilities

- **Local support.** Name a support lead and enough super users to cover every department and shift.
- **Infrastructure.** Keep devices, power, backup power and the local network in working order.
- **Users.** Add and remove users promptly, and train new staff before they use the system.
- **Configuration.** Maintain local settings such as prices, services, staff and rooms within agreed rights.
- **Reporting.** Report issues through the agreed channel, and report every safety concern at once.
- **Upgrades.** Validate and adopt new releases within the agreed period.

### 7.6 Country and Regulatory Updates

Each country in which Elevate is used has a country pack holding its national codes, reporting requirements, tax rules and statutory forms. SunPlus keeps each pack up to date with a partner in that country. When a regulation changes, the update is released in time for the date it takes effect.

## 8. Staffing

Project Elevate is led by a small central team and built with people from across the church's institutions. AI-assisted coding allows a small engineering team to build and maintain a broad product. It does not reduce the need for people who know the work of a hospital: clinicians, nurses, finance and records staff define what the system must do and test it in their own work.

The roles and numbers below are proposed. Mission confirms them, and the Project Plan sets them out month by month. Staffing is the largest driver of the costs in section 9.

### 8.1 Leadership

| Role | Team | Time | From |
|---|---|---|---|
| Executive steering committee | Mission | Decision meetings in December and January, then quarterly | December 2026 |
| Project lead | Mission | Full time | December 2026 |
| Technical lead | Technical | Full time | December 2026 |
| Quality and Safety lead (clinical safety officer) | Quality and Safety | Half time, full time from September | January 2027 |
| Product lead | Product | Full time | January 2027 |
| Implementation lead | Implementation | Half time, full time from July | April 2027 |

The project lead runs the plan, the decision log and communication for Mission. Each lead names a deputy, so that no decision waits on one person.

### 8.2 Central Team

| Role | Team | Number | Time | From |
|---|---|---|---|---|
| Product engineers, one for each product team (section 8.3) | Product | 6 | Full time, paid, unless a hospital commits a product owner | Three from February 2027; three more by April |
| Platform engineers | Technical | 2 | Full time | December 2026 |
| Infrastructure and security engineer | Technical | 1 | Full time | February 2027 |
| Test engineers | Technical | 1, rising to 2 | Full time | March 2027; second from July |
| User experience designer | Product | 1 | Donated from the US: two days a week February to April, then about one day a week | February 2027 |
| Privacy officer | Quality and Safety | 1 | Part time, donated from the US | January 2027 |
| Implementation specialists: configuration, data migration and training | Implementation | 2 to 4 | Full time | July 2027 |
| Central support agents (Tier 2) | Implementation | 2 at first, then in proportion to sites | Full time | November 2027 |

With AI-assisted coding, one person can both own a product team's requirements and build them. A **product engineer** works with the team's SMEs, writes the specifications, runs the walkthroughs, has the AI build to the specification, and shows the result back to the SMEs. Four guardrails keep this safe:

- **The core SMEs accept the work,** not the product engineer who built it.
- **Another engineer reviews every change.**
- **Quality and Safety reviews anything safety-relevant.**
- **The shared foundation belongs to the platform engineers:** offline working, security, the data model, sign-in and interfaces are built once for every team. Product engineers build on it and do not change it.

The user experience designer builds a shared design system before the build begins, so that every team's screens look and work the same way. The designer then reviews screens and joins user testing. Engineers take turns on Tier 3 support once the first hospitals are live.

### 8.3 Product Teams

A product area moves forward only when it has a product team: a product owner and a team of subject matter experts (SMEs) from the hospitals. Without a product team, its modules wait.

A product team takes one of two shapes:

- **A paid product engineer,** who is the team's product owner and builds with AI-assisted coding.
- **A product owner committed by a hospital:** an SME whom the hospital releases for at least half their time, paired with an engineer. Their time is donated.

The first release has six product teams, built around the first roll-out personas. The three teams on the first path through the system, a walk-in outpatient visit, start in February 2027. The other three start by April.

| Product team | Product areas | Subject matter experts drawn from |
|---|---|---|
| Patient Access and Revenue Cycle (from February) | Patient access and records; revenue cycle | Health records officer, registration clerk, cashier or billing clerk, insurance claims officer |
| Outpatient and Emergency Care (from February) | Clinical record; ambulatory care; emergency care | Outpatient clinician, outpatient nurse, triage nurse, emergency clinical officer |
| Diagnostics and Pharmacy (from February) | Diagnostics; pharmacy | Laboratory technologist, pharmacist, pharmacy technician |
| Inpatient, Maternal and Child Health (by April) | Inpatient care; maternal and child health; whole-person care | Physician, ward nurse or nurse in charge, pediatric ward nurse, chaplain, labor ward midwife, antenatal and postnatal nurse-midwife, child health nurse |
| Surgery and Anesthesia (by April) | Perioperative care | Surgeon, anesthesiologist or nurse anesthetist, theater nurse in charge, recovery room nurse |
| Hospital Operations and Financial Management (by April) | Supply chain; quality and patient safety; governance, risk and compliance; finance | Storekeeper, matron, hospital administrator, clinical safety lead, accountant, finance director |

Each product team asks for the following time:

| Role | Number per team | Time | Required or requested |
|---|---|---|---|
| Product engineer, or a product owner committed by a hospital | 1 | Full time if paid; at least half time if committed by a hospital | Required |
| Core SMEs | 2 for each product area group; 4 in the two combined teams | One day a week (0.2 FTE) to December 2027; half a day a week after the first release | Required: a team cannot start without them |
| Reviewing SMEs | 2 or more for each group | Half a day every two weeks (0.05 FTE) | Requested |

Core SMEs describe the work, review every requirement in their area, accept the work, and lead user testing from September. Reviewing SMEs check requirements from a second hospital or setting. Every SME's time is agreed in writing with their hospital before the team starts, using the commitment letter in the Staffing and Roles document.

### 8.4 Contributed by Institutions

Many of the people Project Elevate needs work in the church's hospitals. Their time is a real contribution, and a real cost to their hospitals.

| Role | Number | Time | From |
|---|---|---|---|
| Subject matter experts | Four to eight for each product team (section 8.3) | One day a week, or half a day every two weeks | February or April 2027 |
| Clinical reviewers for safety | About five | Scheduled reviews | February 2027 |
| Users who test the system in their own work | Several for each first-release persona | Scheduled test sessions | September 2027 |
| Country partners for national codes, reports and forms | One for each country | As needed | April 2027 |
| Church-affiliated software engineers, who pair with hospital-committed product owners and review code | About two | Half time | February 2027 |
| User experience designer | 1 | About a day a week on average | February 2027 |

Each contribution is agreed with the contributor's institution in advance, with the time released for it written down.

### 8.5 Each Hospital Going Live

| Role | Number | Time | From |
|---|---|---|---|
| Executive sponsor (hospital administrator or medical superintendent) | 1 | A few hours a week | Readiness assessment |
| Local project manager | 1 | Half to full time | Readiness assessment |
| Clinical safety lead | 1 | A few hours a week, more at go-live | Readiness assessment |
| IT officer | 1 or more | Full time | Readiness assessment |
| Super users | Enough for every department and shift | Time for training and go-live | Three months before go-live |

These roles continue after go-live as the hospital's Tier 1 support and local governance (section 7.5).

### 8.6 Summary by Phase

| Phase | Central team (paid) | From institutions |
|---|---|---|
| December 2026 to January 2027: foundations | About 5: project, technical, product and Quality and Safety leads, and 2 platform engineers | Steering committee members' time |
| February to June 2027: requirements and build | About 11 to 14, if all six product engineers are paid | Subject matter experts, clinical reviewers and church-affiliated engineers |
| July to December 2027: build, release and preparation | About 19 to 21, with implementation specialists and support agents | Subject matter experts, testers, country partners and the first hospitals' local teams |
| From January 2028: go-live and support | About 22; implementation and support grow with the number of hospitals | Each hospital's local team; core SMEs half a day a week |

### 8.7 Staffing Cost

Each role is based in one of three places. **SunPlus Global** staff are paid by the project, at $1,000 per FTE per month. **US-based** and **hospital-based** staff give their time: it costs the project nothing in cash, and it is counted in FTE, without a dollar value. The figures come from the Staffing Cost Model spreadsheet.

<!-- cost:start -->
**Year 1, December 2026 to December 2027, by where staff are based**

| Based | Average FTE | Cash cost |
|---|---|---|
| SunPlus Global | 14.5 | $188,000 |
| US-based | 1.7 | Donated |
| Hospital-based | 4.1 | Donated |
| **Total** | 20.3 | $188,000 |

**Year 1 by team**

| By team | Paid FTE | Donated FTE | Cash cost |
|---|---|---|---|
| Mission | 1.0 | 0.2 | $13,000 |
| Quality and Safety | 0.6 | 0.4 | $8,000 |
| Technical | 5.1 | 0.8 | $66,000 |
| Product | 5.5 | 4.4 | $72,000 |
| Implementation | 2.3 | 0.0 | $30,000 |
| **Total** | 14.5 | 5.8 | $188,000 |

**Each year from 2028, by where staff are based**

| Based | FTE | Cash cost per year |
|---|---|---|
| SunPlus Global | 22.0 | $264,000 |
| US-based | 1.7 | Donated |
| Hospital-based | 1.6 | Donated |
| **Total** | 25.3 | $264,000 |

The cash cost assumes 6 of the 6 product engineers are paid by SunPlus. Each team led instead by a hospital-committed product owner saves about $11,000 in cash in Year 1, and adds to the donated time.

Each hospital going live also gives about 25 FTE-months of its own staff's time: about 75 FTE-months for 3 hospitals in the first go-live.
<!-- cost:end -->

## 9. Cost

While Project Elevate is sponsored and supported by SunPlus and the General Conference, it is anticipated that other church entities, such as Adventist Health International, will continue to fund parts of this initiative, as they have in the past.

Staffing, the largest cost, is estimated in section 8.7. The other amounts in this section are still to be estimated. This section lists every cost element, what drives it and who bears it, so that the estimates can be prepared on one basis and reviewed by Mission. The estimates will be part of the Project Plan.

### 9.1 Development

Development covers the work from December 2026 to the first release, and the continued development of the product after it.

| Element | What drives it | Who bears it | Estimate |
|---|---|---|---|
| Product and clinical design | Number of product areas and capabilities in the first release; time given by clinical experts | SunPlus | Staff $72,000 in Year 1; other costs to be estimated |
| Engineering | Size of the team and length of the build; the platform and tools chosen | SunPlus | Staff $66,000 in Year 1; other costs to be estimated |
| Quality and safety assurance | Safety reviews, testing, privacy assessment and clinical validation | SunPlus | Staff $8,000 in Year 1; other costs to be estimated |
| Platform and tools | Licenses, development and test environments, hosting during development | SunPlus | To be estimated |
| Country packs | Number of countries; national codes, reports and forms for each | SunPlus, with partners | To be estimated |
| Project leadership and governance | Team leads, steering committee, travel and meetings | SunPlus | Staff $13,000 in Year 1; other costs to be estimated |
| Implementation and support team (central) | Implementation lead, implementation specialists and central support agents | SunPlus | Staff $30,000 in Year 1; other costs to be estimated |
| Contingency | A share of the total held against risk | SunPlus | To be estimated |

### 9.2 Implementation (per Hospital)

Implementation cost differs from hospital to hospital. It depends mostly on the institution's archetype, its network connectivity, its technical capacity and its organizational, cultural and process readiness, as assessed in the Institutional Readiness document. A hospital that scores lower on readiness will need more preparation, equipment and support.

| Element | What drives it | Who bears it | Estimate |
|---|---|---|---|
| Readiness assessment and planning | Archetype and size; distance from the implementation team | To be decided | To be estimated |
| Devices and equipment | Number of workstations, tablets, printers and scanners needed | Hospital | To be estimated |
| Server and network | Local server or cloud; network cabling, wireless and internet connection | Hospital | To be estimated |
| Power | Backup power and protection for servers and network | Hospital | To be estimated |
| Configuration | Services, prices, staff, rooms, forms and local settings | To be decided | To be estimated |
| Data migration | Volume and quality of the data in the systems being replaced | To be decided | To be estimated |
| Training | Number of staff, number of shifts and time away from work | Hospital, with SunPlus | To be estimated |
| Go-live support | Size of the go-live team and how long it stays on site | To be decided | To be estimated |
| Travel and accommodation | Location of the hospital and length of the visits | To be decided | To be estimated |

### 9.3 Maintenance

Maintenance has two parts: the cost of keeping the shared system running for everyone, and the cost each hospital carries for its own use of it.

**System (central):**

| Element | What drives it | Who bears it | Estimate |
|---|---|---|---|
| Central support | Number of institutions and users; service levels agreed | SunPlus | To be estimated |
| Continued development | Releases, fixes, change requests and new capabilities | SunPlus | To be estimated |
| Hosting and central services | Data volume, number of institutions, backup and monitoring | SunPlus | To be estimated |
| Security | Security updates, testing and reviews | SunPlus | To be estimated |
| Country packs | Regulatory changes in each country | SunPlus, with partners | To be estimated |
| Licenses | Third-party software, terminologies and code sets | SunPlus | To be estimated |

**Hospital (local):**

| Element | What drives it | Who bears it | Estimate |
|---|---|---|---|
| Local support staff | Size of the hospital and number of shifts covered | Hospital | To be estimated |
| Device replacement | Number of devices and their expected life | Hospital | To be estimated |
| Network and internet | Connection type and bandwidth | Hospital | To be estimated |
| Power | Fuel and maintenance for backup power | Hospital | To be estimated |
| Training of new staff | Staff turnover | Hospital | To be estimated |
| Yearly license fee | Every hospital pays, scaled by archetype. Draft list prices: $10,000 (B), $25,000 (C), $100,000 (D and E); clinics with their parent hospital | Hospital | Draft, in the Staffing Cost Model's Projection sheet |

### 9.4 Funding Questions for Mission

- How is development funded, and over what period?
- What share of implementation does SunPlus bear, and what share does each hospital bear? Is it the same for every archetype?
- Every hospital pays a yearly license fee, for a sustainable model (direction agreed with the Adventist Health International Admin Council, December 2026). Is the fee reduced for hospitals in low-income countries, or for those less able to pay, and who funds the reduction?
- Is there a fund to help less ready hospitals reach readiness?
- When must the product cover its own maintenance cost, and from what sources?

## 10. Risks

The risks below are those that could stop Project Elevate or seriously delay it. Each team also keeps its own risks in the Project Plan. These are reviewed by Mission at every steering committee meeting and at every gate.

| Risk | Response | Owner |
|---|---|---|
| **Funding** is late, partial, or does not continue after the first release | Agree the 2027 investment before the January gate. Agree a funding plan with partners by June. Agree how maintenance is paid for before the first go-live | Mission |
| **Key roles** are not filled in time: team leads, engineers, product owners | Appoint leads in December and January, with deputies and interim approvers. Start with a small core team and draw on church-affiliated software teams | Mission |
| **Institutions cannot release staff time** for subject matter experts, reviewers and testers | Agree each contribution in writing with the hospital, name backups, and recognize contributions in the funding plan | Mission |
| **Scope grows** faster than the team can build | Hold the first release to the first roll-out personas. Everything else goes on the roadmap, through the Product team | Product |
| **Patient harm or a privacy breach** caused by the system | Safety baseline and hazard log from March. Release and site safety clearance. Power to suspend a function at once | Quality and Safety |
| **Offline working** is harder than expected | Prove the offline approach in the first months, before building on it | Technical |
| **AI-assisted code** is not reviewed or tested well enough | Every change reviewed and tested. Engineering standards agreed in January. Security testing before every release | Technical |
| **The first sites are not ready** in January 2028 | Assess readiness early, keep backup sites, and move a go-live rather than go live unready | Implementation |
| **Staff do not adopt the system** and return to paper or old systems | Users define and test what they need. Super users in every department. Training scheduled around shifts | Implementation |
| **Support depends on a few people**, as in earlier efforts | Support tiers, staffing that grows with the number of hospitals, written procedures and local capability at each hospital | Implementation |
| **Over-specifying:** building features mission hospitals will not use. Comparison with Bahmni and the AHI specification confirms what Elevate covers, but not what hospitals need first | Core SMEs rate the capabilities that come only from Elevate's own drafting, and the differentiators, as must-have, should-have or later, before the first-release scope is set in June | Product |

## 11. Success Measures

Project Elevate succeeds when hospitals use it every day, it keeps patients safe, and it can be sustained. The targets below are proposed. Mission agrees them before the first-release scope is set in June 2027, and the Project Plan reports against them.

### 11.1 Delivery

| Measure | How it is measured | Proposed target |
|---|---|---|
| Gates met | Each gate decided on time | Every gate decided within a month of its planned date |
| First release | Release go-live decided by all five teams | November to December 2027 |
| First go-lives | Hospitals live on Elevate | First hospitals live in January 2028 |
| Cost | Spending against the agreed budget | Within the budget agreed by Mission |

### 11.2 At the Hospitals

| Measure | How it is measured | Proposed target |
|---|---|---|
| Patient safety | Safety incidents caused by Elevate | No serious harm caused by the system |
| Daily use | First roll-out personas doing their daily work in Elevate | All of them within three months of go-live |
| Availability | Time the hospital can work in Elevate, including offline | Work continues through internet and server outages |
| Support | Issues resolved within the agreed service levels | At least 90 percent |
| Revenue | Charges captured and claims submitted on time | Better than before go-live, measured at six months |
| User satisfaction | Survey of staff at each hospital | Most staff would not go back to the old way, at six months |

### 11.3 Sustainability

| Measure | How it is measured | Proposed target |
|---|---|---|
| Funding | Maintenance and support paid for on an agreed model | Agreed before the first go-live |
| Growth | Hospitals live on Elevate | Number for 2028 and 2029 agreed by Mission |
| Local capability | Hospitals handling their own Tier 1 support | Every live hospital, within six months of go-live |
| Shared product | Institutions on the same product, with differences held in configuration | No separate versions of the product |

## 12. Supporting Documents

The following documents support this one. Each is maintained by the team that owns it.

| Document | Purpose | Owner | Status |
|---|---|---|---|
| 02 Principles | The four commitments and the design principles against which every design decision is tested | Mission | Draft |
| 03 Governance | How the five teams make, record and escalate decisions: forums, the decision log, approvals in proportion to risk, emergencies and deputies | Mission | Draft |
| 04 Project Plan | The detailed plan for all five teams in one document: objectives, activities, decisions, deliverables, dependencies and risks for each team, with shared milestones. The high-level plan in section 6 summarizes it | Mission | Draft |
| 05 Staffing and Roles | A description of every role: purpose, responsibilities, decisions, time, where it is based and what to look for, with the commitment letter hospitals sign to release staff | Mission | Draft |
| 06 Staffing Cost Model (spreadsheet) | Every role, where it is based, its FTE and its cost: paid by SunPlus Global, or donated by US-based and hospital-based staff | Mission | Draft |
| 07 Institutional Readiness | Institutional archetypes, network connectivity, technical capacity, organizational, cultural, process and financial readiness, with a self-assessment | Implementation | Draft |
| 08 Personas | The complete list of personas in scope, grouped by area, with those targeted for the first roll-out | Product | Draft |
| 09 Product Catalog | Every module and its capabilities, organized by functional component, with the source of each capability. Institutional applicability and development priorities are set by the Product team | Product | Draft |
| 10 Data Model | The shared data model: every table, grouped by area, with its source | Technical | Draft |
| 11 Elevate Build Standards | The Elevate Build Principles and the rules and patterns by which Elevate is built: Engineering Standards and the Design System, each starting from the technology decisions that set it, with the shared libraries that implement them | Technical, with Product | Template |
| Bahmni Comparison | Evidence for the build-or-adopt question: Elevate's catalog compared with the Bahmni hospital system's source code across 471 capabilities in nine areas, with screenshots of Bahmni Lite running | Technical, with Product | Complete |
