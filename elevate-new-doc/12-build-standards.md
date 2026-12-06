![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Elevate Build Standards

*Supporting document to Project Elevate. Outline, to be developed. Owner: Technical, with Product.*

## 1. Purpose

The Elevate Build Standards are the common rules, patterns and practices by which Elevate is built. They apply equally to human developers and to AI coding agents. They come with **reusable implementations** that engineers and agents use directly, not only written descriptions to interpret.

This document is an outline. The Technical team develops it from February 2027, after the technical foundations are agreed at the January gate, and the Product team develops the Design System with it.

## 2. The Foundational Principle

**Use what has already been built. Extend what exists when necessary. Create something new only when the existing foundation cannot meet the requirement.**

An AI agent asked to show a patient banner, a date picker or a menu must use the approved implementation, not write its own from a description. Ten engineers and their agents each interpreting a written standard would produce ten different patient banners. One shared implementation produces one.

## 3. Five Related Artifacts

| Artifact | Governing question | Where it lives |
|---|---|---|
| Technical Foundations | What foundational decisions have we made? | 11 Technical Foundations, and the decision log |
| Build Standards | What rules must we follow when building? | This document: Engineering Standards and Design System |
| Shared Implementation Libraries | What reusable assets are available to build with? | The Engineering Library and UI Component Library, in the code repository |
| Product Specifications | What are we building? | The product teams' specifications, from 09 Product Catalog |
| Bill of Materials | What did we actually build with? | A software bill of materials (SBOM), produced automatically with every release |

Each answers a different question, and each is kept separate. The Technical Foundations decide; the Build Standards set the rules that follow from those decisions; the libraries implement them; the specifications say what to build with them; and the bill of materials records what each release of Elevate contains.

## 4. The Structure

**Elevate Build Standards:** the common rules, patterns and practices by which Elevate is built.

| Part | Covers |
|---|---|
| **Engineering Standards:** how we engineer | Architecture and technology stack; coding conventions; data and interoperability; security and privacy; testing and quality assurance; AI-assisted development; deployment and maintenance; definition of done |
| **Design System:** how users experience Elevate | Visual identity; layouts and workspaces; UI components; interaction patterns; navigation and workflows; accessibility; localization; responsive and offline behavior |

**Shared Implementation Libraries:** what we build with.

| Library | Contains |
|---|---|
| **Engineering Library** | Shared services, programming interfaces, utilities, templates and scaffolding for new modules |
| **UI Component Library** | Implemented components, layouts, templates and interaction patterns, such as the patient banner, date and dose entry, worklists, alerts and offline indicators |

**Elevate modules** are built by humans and AI agents from this common foundation: consistent by design, differentiated by purpose. Elevate remains one shared product.

## 5. Ownership

| Deliverable | Accountable | Collaborating |
|---|---|---|
| Elevate Build Standards, overall | Technical | Product |
| Engineering Standards | Technical | Product; Quality and Safety for security and privacy |
| Design System | Product | Technical |
| Engineering Library | Technical | Product |
| UI Component Library | Technical | Product |

Product owns the intended user experience, through the user experience designer. Technical owns its consistent, reusable implementation, through the platform engineers. Quality and Safety sets the safety and privacy rules that the security standards must meet.

## 6. Contents to Develop

**Engineering Standards**

- **Architecture and technology stack:** the stack, structure and boundaries agreed in 11 Technical Foundations; what the shared foundation owns and what modules may not change.
- **Coding conventions:** languages, naming, structure, comments, error handling.
- **Data and interoperability:** use of the data model (10 Data Model), naming, code systems, validation, FHIR exchange.
- **Security and privacy:** sign-in, permissions, audit, encryption, secrets, synthetic test data.
- **Testing and quality assurance:** what is tested, how, and the automatic checks every change must pass.
- **AI-assisted development:** the best practices in 11 Technical Foundations, and the standing instructions every agent reads.
- **Deployment and maintenance:** packaging, versioning, upgrades, rollback, monitoring, the software bill of materials.
- **Definition of done:** what must be true before a change, a module or a release is complete.

**Design System**

- **Visual identity:** colors, type, icons, spacing.
- **Layouts and workspaces:** how each persona's workspace is arranged.
- **UI components:** the catalog of approved components, matched one for one in the UI Component Library.
- **Interaction patterns:** forms, searches, confirmations, alerts and errors.
- **Navigation and workflows:** menus, worklists, moving between patients and tasks.
- **Accessibility:** for staff new to computers, low vision, shared and small screens.
- **Localization:** languages, dates, numbers, currencies, names.
- **Responsive and offline behavior:** phones, tablets and computers; how working offline is shown.

## 7. How the Standards Are Kept

- **In the repository.** The standards, the libraries and the agents' standing instructions live together in the code repository, so that engineers and agents read the same thing.
- **Changed by review.** A change to a standard or a shared implementation is reviewed like code, by its accountable team, and announced to every engineer.
- **Enforced by tools where possible.** Automatic checks flag code that bypasses a shared component or breaks a convention.
- **Learned once.** When a mistake is found, the fix goes into the standards and the agents' instructions, so that it is not repeated.

## 8. Timeline

| Due | Deliverable |
|---|---|
| January 2027 | Technical foundations agreed (11 Technical Foundations) |
| March 2027 | First Engineering Standards and Engineering Library, before the build begins |
| April 2027 | First Design System and UI Component Library, built by the user experience designer and platform engineers |
| Each release | Standards and libraries updated; software bill of materials produced |
