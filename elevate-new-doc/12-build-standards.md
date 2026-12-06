![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Elevate Build Standards

*Supporting document to Project Elevate. Outline, to be developed. Owner: Technical, with Product.*

## 1. Elevate Build Principles

Elevate is one shared product, built upon a Common Digital Foundation and configurable to meet the needs of diverse healthcare institutions. It is one product, made of many modules, configured for each institutional archetype.

All development, whether by human engineers or AI agents, follows the Elevate Build Standards and uses the approved shared libraries.

- **Reuse before extending.** Use existing components and capabilities wherever they meet the requirement.
- **Extend before creating.** Enhance a shared capability when it does not fully meet the requirement.
- **Create deliberately.** Introduce a new component only when existing capabilities cannot reasonably meet the requirement.
- **Contribute back.** Make generally useful enhancements available to the whole product.
- **Differentiate by purpose, not by implementation.** Accommodate real differences between institutions and workflows through configuration, without duplicating functionality.
- **Make conformance verifiable.** Build the standards into the development tools, automated tests, AI agent instructions and release process wherever possible.

An AI agent asked to show a patient banner, a date picker or a menu uses the approved implementation from the shared libraries. It does not write its own from a description. Ten engineers and their agents each interpreting a written standard would produce ten patient banners; one shared implementation produces one.

**The standards are the rules. The libraries are the building blocks. The development environment reinforces both.** Together they make the Common Digital Foundation a working capability, not only an architectural idea.

## 2. Five Related Artifacts

| Artifact | Governing question | Where it lives |
|---|---|---|
| Technical Foundations | What foundational decisions have we made? | 11 Technical Foundations, and the decision log |
| Build Standards | What rules and patterns govern how we build? | This document: 12A Engineering Standards and 12B Design System |
| Shared Libraries | What reusable assets do we build with? | The Engineering Library and the UI Component Library, maintained in the code repository |
| Module Specifications | What do we intend to build? | The product teams' specifications for each module, starting from 09 Product Catalog |
| Bill of Materials | What did we actually build with? | The software bill of materials (SBOM) produced with every release |

## 3. How the Pieces Fit

| Layer | What it is |
|---|---|
| **Technical Foundations** | The foundational architecture and technology decisions |
| **Common Digital Foundation** | The **Elevate Build Standards** (how we build) and the **Shared Libraries** (what we build with) |
| **Module Specifications** | What each product team intends to build |
| **Development** | Engineers and AI agents building modules from the foundation |
| **Elevate** | One product: Patient Access, Billing and Revenue Cycle; Clinical Operations; Hospital Operations; Financial Management and Accounting. Consistent by design, differentiated by purpose |
| **Release and SBOM** | What was actually built and delivered |

## 4. 12A Engineering Standards

How we engineer. Maintained by the Technical team.

| Area | Covers |
|---|---|
| Architecture and technology stack | The stack, structure and boundaries agreed in 11 Technical Foundations; what the shared foundation owns and what modules may not change |
| Development | Coding conventions, repositories, branching, review, documentation |
| Data and interoperability | Use of the data model (10 Data Model), naming, code systems, validation, FHIR exchange |
| Security and privacy | Sign-in, permissions, audit, encryption, secrets, synthetic test data, meeting Quality and Safety's privacy and safety requirements |
| AI-assisted engineering | The best practices in 11 Technical Foundations; the standing instructions every agent reads |
| Quality and testing | What is tested and how; the automatic checks every change must pass |
| Deployment and maintenance | Packaging, versioning, upgrades, rollback, monitoring, the software bill of materials |
| Definition of done | What must be true before a change, a module or a release is complete |

## 5. 12B Design System

How users experience Elevate. Maintained by the Product team, through the user experience designer.

| Area | Covers |
|---|---|
| Visual language | Colors, type, icons, spacing |
| UI components | The catalog of approved components, matched one for one in the UI Component Library |
| Interaction patterns | Forms, searches, confirmations, alerts and errors |
| Workspaces and navigation | How each persona's workspace is arranged; menus, worklists, moving between patients and tasks |
| Accessibility | For staff new to computers, low vision, and shared and small screens |
| Localization | Languages, dates, numbers, currencies, names |
| Responsive and offline behavior | Phones, tablets and computers; how working offline is shown |

## 6. Shared Libraries

The shared libraries are living code, maintained in the development environment, not documents.

| Library | Contains |
|---|---|
| Engineering Library | Shared services, utilities, programming interfaces, frameworks, templates and scaffolding for new modules |
| UI Component Library | Implemented components, layouts and patterns, such as the patient banner, date and dose entry, worklists, alerts and offline indicators |

## 7. Ownership

| Deliverable | Accountable | Key contributors |
|---|---|---|
| Technical Foundations | Technical | Product; Quality and Safety |
| Engineering Standards (12A) | Technical | Quality and Safety |
| Design System (12B) | Product | Technical; Quality and Safety |
| Privacy and safety requirements | Quality and Safety | Technical; Product |
| Engineering Library | Technical | Product |
| UI Component Library | Technical | Product |
| Module specifications | Product | Technical; Quality and Safety |
| Release artifacts and SBOM | Technical | Quality and Safety |

Product owns the intended user experience. Technical owns its consistent, reusable implementation. Quality and Safety sets the privacy and safety requirements every standard must meet.

## 8. Software Bill of Materials

Every release of Elevate has one release-level SBOM covering the whole product. Components may have their own SBOMs, which roll up into the release-level SBOM. It is produced automatically by the release process, in a standard format (SPDX or CycloneDX, chosen in 11 Technical Foundations).

## 9. How the Standards Are Kept

- **In the repository.** The standards, the shared libraries and the agents' standing instructions live together in the code repository, so that engineers and agents read the same thing.
- **Changed by review.** A change to a standard or a shared library is reviewed like code by its accountable team, and announced to every engineer.
- **Enforced by tools.** Automatic checks flag code that bypasses a shared component or breaks a convention.
- **Learned once.** When a mistake is found, the fix goes into the standards and the agents' instructions, so that it is not repeated.

## 10. Timeline

| Due | Deliverable |
|---|---|
| January 2027 | Technical foundations agreed (11 Technical Foundations) |
| March 2027 | First Engineering Standards (12A) and Engineering Library, before the build begins |
| April 2027 | First Design System (12B) and UI Component Library |
| Each release | Standards and libraries updated; release-level SBOM produced |
