![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Governance

*Supporting document to Project Elevate. Draft for review. Owner: Mission.*

## 1. Purpose

This document sets out how decisions are made in Project Elevate: who decides what, who must approve, how disagreements are settled, and how every decision is recorded.

It builds on section 5 of the main document, which names the five teams and their decision scope, and on section 5.1, which sets the go/no-go rules. Where this document and the main document differ, the main document governs.

Five principles guide the teams:

- **Mission directs the product.**
- **Quality and Safety sets its non-negotiable boundaries.**
- **Product defines its capabilities and experience.**
- **Technical determines its architecture and engineering.**
- **Implementation adapts the product to each institution.**

Together, the five teams steward one shared product that each institution configures for its own needs: one product, many configurations, never many versions of the product.

Globally governed. Locally configured. Institutionally operated.

## 2. The Five Teams

| Team | Lead | Governing question | Decides |
|---|---|---|---|
| Mission | SunPlus Executive Steering Committee | Why and where? | Purpose, vision, guiding principles, project scope, participating institutions, investment, financial sustainability and strategic priorities |
| Quality and Safety | Quality and Safety Lead | Is it safe and responsible? | Patient safety, clinical assurance, privacy, data protection, risk controls, mandatory product safeguards and release safety authorization. It interprets each country's legal requirements with qualified local experts |
| Technical | Technical Lead | How should it be built? | Technical architecture, development environment, shared platform functionality, data architecture, interoperability, security engineering, infrastructure, engineering standards and product reliability |
| Product | Product Lead | What should it do? | Product capabilities, functional requirements, clinical and institutional workflows, user experience, product catalog, configurability, localization, country packs as product deliverables, and roadmap sequencing |
| Implementation | Implementation Lead | How should it work here? | Institutional readiness, deployment, local configuration, data migration, training, adoption, go-live and ongoing operational support |

The Quality and Safety lead is Elevate's clinical safety officer. The privacy officer works within the Quality and Safety team. Each institution's clinical safety lead holds Quality and Safety responsibility for their own site. For Implementation, the institution's designated owner acts with the Implementation lead at their site.

Product comes before Technical. Product establishes what needs to be done; Technical determines how. Each informs the other.

Strategic priorities and roadmap sequencing are different decisions. Mission sets strategic priorities: which countries, which kinds of institution, which outcomes first. Product sequences the roadmap within them and informs Mission.

## 3. How Decisions Are Made

### 3.1 Decision Rights, Not Hierarchy

Governance is organized around decision rights, not hierarchy. The five teams complement each other. They are not five layers of management.

Quality and Safety is a boundary around the other four teams, including Mission. It is not another approval step in a sequence.

### 3.2 Delegated Authority

Decisions are made at the lowest authorized level, within the boundaries set by Mission, Quality and Safety, Product and Technical.

A decision is escalated when it goes beyond those boundaries, not simply because it matters a great deal to the institution. This protects each institution's autonomy while keeping the product whole.

### 3.3 One Shared Release, Adopted by Each Institution

SunPlus releases one product to every institution. Each institution adopts a release when it is ready, after its own validation and go-live clearance.

A release can be safe to distribute before a particular hospital is ready to deploy it.

## 4. Go/No-Go

The go/no-go rules are set in section 5.1 of the main document. In summary:

- Each team holds a go/no-go decision at the gates within its decision scope. A no-go stops the project at that gate until it is resolved.
- A team may say no-go only for reasons within its own decision scope.
- A no-go states its reason and what would turn it into a go.
- A no-go is reviewed within an agreed period, not left open.
- Disagreements about a no-go go to Mission, which decides. A Quality and Safety no-go cannot be overruled by any team, including Mission.
- Every go or no-go is recorded in the decision log, with its reason.

There are two levels of go-live. The release go-live is decided by all five teams for the product as a whole. Each site go-live is decided by all five teams together with the institution's own leadership and clinical safety lead, who may also say no-go for their site.

The gates for the first release, and what each team checks at them, are set out in section 6 of the main document.

## 5. Approvals in Proportion to Risk

The rigor of an approval follows the risk of the change. This lets a large product change without an approval bottleneck.

- **Quality and Safety approves only safety-relevant changes.** A change is safety-relevant when it touches a locked or controlled rule; a hazard in the hazard log; patient identification; medicines (ordering, dispensing, giving); results, alerts or clinical decision support; or privacy. Quality and Safety is consulted on other clinical changes and informed of the rest.
- **Product approves architecture only when it changes product commitments:** what institutions can do, cost of ownership, offline behavior or performance targets. Otherwise Product is consulted.
- **Safety-critical user experience** (patient identification, medication ordering, results and alerts) is safety-relevant and needs Quality and Safety's approval.
- **When in doubt, ask Quality and Safety** whether a change is safety-relevant. The answer is recorded with the decision.

### 5.1 Control Classes

Every rule and setting has a control class, which says how far it may be changed locally. When it may change is a separate property: at will, from a date, at installation, or never once used.

| Class | Local authority | Examples |
|---|---|---|
| Locked | Cannot be weakened locally. Changing it needs a product decision with Quality and Safety's authorization | Allergy hard stop; two patient identifiers; nothing deleted; units stored with data; a country's triage scales |
| Controlled | May be adjusted within approved bounds. Tightening is the institution's ordinary decision. Loosening, even within bounds, needs the institution's clinical safety lead | The high-risk medicines list (cannot drop the national or WHO core list); order sentences (within formulary dose limits); free-text doses (never at archetype A) |
| Configurable | May be adjusted by authorized institutional staff within set limits | Menus, prices, approval limits, number prefixes before first use |

The configuration register gives each setting's class and, for controlled settings, its bounds.

## 6. Emergencies

Some decisions cannot wait for a forum. The emergency path is:

1. **Stop locally, at once.** Any institution's clinical safety lead may suspend a module at their own site immediately, with no other approval. Staff switch to the downtime procedure. The Quality and Safety lead is informed the same day.
2. **Stop everywhere.** The Quality and Safety lead may issue a stop notice to every institution. It takes effect at each site's next sync, and cannot be dismissed locally until it is acknowledged.
3. **Fix fast, review fully.** An urgent fix ships after a fast safety check by the Quality and Safety lead, or the interim approver. It receives the full review within ten working days.
4. **On call.** Each team names an on-call contact for urgent decisions. The list is kept with the forums.

A security or privacy breach follows the same path. Quality and Safety decides the response and the notifications to institutions, regulators and the people affected, often within 72 hours by law. Technical and Implementation are consulted, and Mission is informed.

Any issue that could harm a patient, or expose patient data, goes at once to Quality and Safety, whatever its support tier (main document, section 7.1).

## 7. Disagreements and Escalation

- **Safety disagreements** go to Quality and Safety, whose ruling stands.
- **Other product disagreements,** for example between domain experts and the Product lead, go to the product council and then, if unresolved, to Mission.
- **Disagreements about a no-go** go to Mission, which decides, except that a Quality and Safety no-go cannot be overruled.
- **An established clinical or professional fact cannot be overruled** by anyone. It is validated by domain experts (section 12).

## 8. Time Limits

An approval can never silently mean "never."

An approver answers within five working days, or within two working days for an urgent item. After that, the request goes to the approver's deputy, and then to the forum above.

The decision log records when an approval was requested and when it was given.

## 9. Legal Deadlines

A regulatory deadline outranks roadmap sequencing. An example is a new claims format required by law from a set date.

Product schedules the work to meet the deadline. Mission is informed when it displaces a strategic priority.

## 10. Forums

| Forum | Cadence | Purpose | Chair |
|---|---|---|---|
| Executive steering committee | Decision meetings in December and January, then quarterly | Direction, funding and strategic priorities | SunPlus Executive Steering Committee |
| Quality and Safety board | Monthly, and at each release gate | Risk, hazards, safety and privacy assurance | Quality and Safety lead |
| Product council | Weekly | Product decisions and roadmap sequencing | Product lead |
| Architecture review | As needed | Significant technical decisions | Technical lead |
| Engineering review | Each change to the code | Code quality and engineering standards | Engineering team |
| Implementation council | Weekly during rollout | Readiness and institutional needs | Implementation lead |
| Local clinical safety review | Before go-live, then monthly | Site-specific clinical safety | Each institution's clinical safety lead |

## 11. The Decision Log

The project lead keeps the decision log for Mission. Every decision is recorded in it, including every go and no-go.

Each record holds:

| Field | Meaning |
|---|---|
| Decision | What was decided, and why |
| Team | The team the decision falls under |
| Owner | The one accountable role that reaches and documents the decision |
| Consulted | Whose expertise or interests must be considered. A consultee gives input |
| Approved by | Whose agreement is required. An approver can withhold approval |
| Applies to | Global product, country, institution, department or individual |
| Dates | When approval was requested and when it was given |

The log also records interim approvers, any recusal, and whether Quality and Safety judged a change to be safety-relevant.

## 12. Who Validates and Who Decides

| Participant | Role in a decision |
|---|---|
| Domain expert (clinician, nurse, midwife, pharmacist, accountant, chaplain) | Validates the correctness of domain knowledge. The Product lead cannot override established clinical or professional facts |
| User | Validates usability and practical relevance |
| Product lead | Decides product behavior and functionality |
| Technical lead | Validates feasibility and decides the technical design |
| Quality and Safety | Validates that safety and privacy risk is acceptable, and approves where its approval is required |

## 13. Country Requirements and Country Packs

A country pack is a product deliverable, not a decision-making team. It holds the country's national codes, reporting requirements, tax rules and statutory forms.

| Aspect | Team |
|---|---|
| Interpreting the country's legal requirements | Quality and Safety, with qualified local legal and compliance experts |
| Privacy and safety requirements | Quality and Safety |
| Country-specific functionality (the pack) | Product |
| Technical realization | Technical |
| Local activation and configuration | Implementation |

## 14. The Boundary Between Product and Implementation

An institution identifies a need. Can it be met through approved configuration?

- **Yes.** Implementation configures, validates and deploys it locally.
- **No.** Product evaluates it as a product enhancement or a governed extension.

Quality and Safety applies to both paths. Neither path permits unauthorized local changes to the core product.

## 15. Product and Institutional Governance

| Elevate product governance | Each institution's governance |
|---|---|
| Maintains the shared product | Operates its local implementation |
| Defines supported capabilities | Selects enabled capabilities |
| Sets global safety boundaries | Enforces local safety requirements |
| Maintains default configurations | Maintains local configurations |
| Determines the product roadmap | Determines institutional adoption priorities |
| Releases software, one release for everyone | Decides when to adopt each release, and authorizes local go-live with the five teams |
| Provides implementation tools | Manages organizational change |

Both work within the five teams. Every decision records which scope it applies to.

## 16. Safety at Every Level

Quality and Safety responsibility is held at several levels. It follows the UK's health software safety standards: DCB0129 for the maker of the software, and DCB0160 for the organization that deploys it, each with its own clinical safety officer.

| Level | Safety owner | Responsibility |
|---|---|---|
| Product (Elevate as maker) | Quality and Safety lead, as Elevate's clinical safety officer | The hazard log; locked rules; safety review of every release; telling institutions about known hazards |
| Country | National regulators and advisers, interpreted with Quality and Safety | The rules each country pack enforces |
| Institution (as deployer) | The institution's clinical safety lead, within its clinical governance | Go-live clearance; local hazards such as downtime, power and scanners; controlled settings; training; incident reporting and learning; stopping use of a module that is unsafe there |
| Department and individual | Nurses in charge; every clinician | Using Elevate as trained; reporting near misses; overriding a suggestion when that is clinically right |

## 17. Deputies and Interim Approvers

No decision waits on one person.

- **Deputies.** Each lead names a deputy who can act when the lead is away (main document, section 8.1).
- **Interim approvers.** For each role not yet filled, Mission names an interim approver and records it in the decision log. The interim approver for Quality and Safety is a clinician who is not on the steering committee, so that safety-relevant changes can be approved without waiting for the appointment.
- **Recusal.** Anyone who holds two roles in a decision takes part in only one of them, and the decision log says which. An example is a steering committee member who also proposes a product change.

## 18. Worked Examples

| Decision | Team | Consulted or approving |
|---|---|---|
| Expand Elevate to another hospital network | Mission | Product, Quality and Safety, Technical |
| Set supported countries and deployment priorities | Mission | Product, Technical, Implementation |
| Define the institutional archetypes and what each means | Mission | Product, Implementation |
| Define each archetype's default configuration | Product | Mission, Implementation |
| Suspend the medication module at one hospital after a dangerous error | Implementation (the hospital) | Its clinical safety lead (approves, at once); Quality and Safety lead (informed) |
| Respond to a data breach | Quality and Safety | Technical, Implementation; Mission (informed) |
| Set how long an older release is supported | Product | Mission (approves), Implementation |
| Price Elevate for a new institution | Mission | Product, Implementation |
| Introduce AI-assisted clinical documentation | Product | Quality and Safety (approves), Technical, clinicians |
| Define how nurses document patient assessments | Product | Nursing experts (validate), Quality and Safety |
| Create the adaptive menu architecture | Product | Technical, Implementation |
| Determine mandatory prescribing safety controls | Quality and Safety | Product, Technical, pharmacists |
| Change a locked medication safety rule | Quality and Safety | Product, Technical, clinical experts |
| Select the database architecture | Technical | Product, Quality and Safety (approve) |
| Set a hospital's base currency | Implementation | Local finance leadership |
| Configure department menus | Implementation | Department leadership |
| Authorize a hospital's go-live | Implementation, with the institution | All five teams, the institution's leadership and its clinical safety lead (go/no-go) |

A one-page decision matrix, showing who decides, approves, is consulted and is informed, can be kept in step with this section for Mission.

**Open question.** How many releases behind an institution may be, and for how long SunPlus supports an older release, is a Product decision with Mission's approval. Its length is still to be set.
