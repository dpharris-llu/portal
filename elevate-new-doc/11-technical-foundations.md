![Project Elevate: A SunPlus initiative](project-elevate-logo.png)

# Technical Foundations

*Supporting document to Project Elevate. Template to be completed by the Technical team. Owner: Technical.*

## 1. Purpose

The Technical team answers the questions below, led by the technical lead with the platform engineers. The first six are due at the January 2027 gate (main document, section 6.3). For each answer, record the options considered, why this one was chosen, and its cost, and enter it in the decision log. Product, Quality and Safety and Implementation review the answers.

**Every answer must work for the hardest case:** a small or regional hospital that is rarely or intermittently connected, with no IT staff. It must keep patients safe and their data private, be one product for every institution, and be supportable by a small central team (main document, section 3; 07 Institutional Readiness).

## 2. Due at the January 2027 Gate

**1. Platform and technology stack**

- What languages, frameworks and database is Elevate built with, at the hospital and on devices?
- Browser, installed application, or both?
- Is the stack well suited to AI-assisted coding, and easy to recruit for?
- What licenses are needed, and what do they cost per hospital?

**2. Deployment**

- Does each hospital run its own server, is it hosted centrally or regionally, or a mix by connectivity?
- What server hardware does each archetype need, B to D, with power protection, and at what cost?
- How does the central team support and upgrade each installation over poor links?

**3. Offline working**

- Which work must continue with no internet, no hospital network or no server?
- Where is data held offline: on the device, on the hospital server, or both?
- How are conflicting changes detected and resolved, and which go to a person to decide?
- How will offline working be proved in the first months, before the build depends on it?

**4. Data**

- Confirm or change the draft: Elevate's own tables for storage, FHIR R4 for exchange (10 Data Model).
- Answer the data model's open questions, in its section 24.
- Which code systems for diagnoses, tests and medicines, supplied how by each country pack?

**5. Security and privacy**

- How do people sign in, including on shared computers, and how are passwords reset with no IT staff?
- How are roles, emergency access and auditing handled?
- How is data encrypted, stored and sent, and how do security updates reach rarely connected sites?
- Where is each hospital's data held, what leaves the hospital, and how is each country's law met?

**6. Development practice with AI**

- Which AI coding tools are used, and under what rules?
- How is every change reviewed by a second engineer, and safety-relevant changes flagged to Quality and Safety?
- How do product teams' specifications become code, tests and walkthroughs?
- Where are the code and design system held, so that SunPlus controls them?

## 3. Due in March 2027

**7. Connections**

- Which outside systems does the first release exchange data with: national reporting, insurers, laboratory instruments, referral partners?
- Does Elevate extend SunPlus financial accounting, integrate with it, or rebuild it, and how are postings reconciled?
- How do exchanges queue and retry over poor connections?

**8. Configuration and devices**

- How are country and institution differences held as settings, without separate versions?
- How are languages, currencies and calendars handled?
- Which devices, browsers and printers are supported, at what minimum specification?
- How is the shared design system built into the code?

**9. Testing and release**

- What is tested automatically, and what by hand, including on a slow network?
- How often is Elevate released, and for how long are older releases supported?
- How do upgrades reach rarely connected hospitals, and how are they rolled back?

## 4. Due in June 2027

**10. Operations and performance**

- How is each installation set up, monitored, backed up and recovered, and in what time?
- What daily checks can a hospital with no IT staff carry out?
- What are the targets for speed, users at once, and data volume, by archetype?

**11. AI in the product**

- Does the first release include any AI services for users? If so, which, where do they run, and how does a person check their output?

## 5. Sign-off

| Role | Decision | Date | Notes |
|---|---|---|---|
| Technical lead | [Agreed] | [Date] | |
| Product lead | [Reviewed] | [Date] | |
| Quality and Safety lead | [Reviewed] | [Date] | |
| Implementation lead | [Reviewed] | [Date] | |
| Executive steering committee | [Confirmed at the January gate] | [Date] | |
