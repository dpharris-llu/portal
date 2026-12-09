# CLAUDE.md — Elevate

Standing instructions for every AI agent and engineer working in this repository. Read this first, every session. It is changed only by reviewed pull request (owner: technical lead). Items in [square brackets] are set by the Elevate Build Standards and filled in once the team decides them.

## What Elevate is

Elevate is one shared hospital information product for Seventh-day Adventist hospitals and clinics, many of them mission hospitals with unreliable internet, few IT staff and small budgets. It is **one product, made of many modules, configured for each institution**. There is never a separate version for one hospital.

Every change must work for the hardest case: a small hospital that is rarely connected, with no IT staff.

## Build principles

1. **Reuse before extending.** Use existing components and services wherever they meet the requirement.
2. **Extend before creating.** Enhance a shared capability when it does not fully meet the requirement.
3. **Create deliberately.** Add a new component only when nothing existing can reasonably meet the requirement, and say why in the pull request.
4. **Contribute back.** Generally useful improvements go into the shared libraries, not into one module.
5. **Differentiate by purpose, not by implementation.** Differences between institutions are configuration, never copied code.
6. **Make conformance verifiable.** If a rule matters, add a test or a check for it.

## Where things are

| Path | What it holds | Who may change it |
|---|---|---|
| `[platform/]` | The shared foundation: offline sync, security, data access, sign-in, interfaces, configuration | Platform engineers only |
| `[libs/engineering/]` | Engineering Library: shared services, utilities, scaffolding | Platform engineers; others by pull request to them |
| `[libs/ui/]` | UI Component Library: the approved components | Platform engineers, with the user experience designer |
| `[modules/<module>/]` | One module's code, tests and specification | That module's product engineer |
| `[docs/specs/]` | Module specifications, the source of truth for what to build | Product team |
| `[docs/standards/]` | Engineering Standards and Design System | Technical; Product for the Design System |
| `[docs/decisions/]` | The decision log | Technical lead, project lead |
| `[docs/data-model/]` | The data model | Platform engineers |

Code owners are enforced in `[.github/CODEOWNERS]`. If your task needs a change outside your area, stop and open an issue for the owner. Do not change the platform from a module.

## Technology

[Fill in from the Build Standards, section 5.1.]

- Front end: [framework and version]
- Back end: [language, framework and version]
- Database: [database and version]; offline storage on devices: [choice]
- Interfaces: [REST with OpenAPI] inside; FHIR R4 for outside systems
- Tests: [back-end, front-end and end-to-end frameworks]

## Commands

[Fill in once the repository is set up.]

```bash
[make setup]        # first-time setup in the development container
[make dev]          # run Elevate locally with synthetic data
[make test]         # run all tests
[make check]        # style, types, security and license checks
```

Run `[make test]` and `[make check]` before every pull request. Do not open a pull request with failing checks.

## Data rules

- **Timestamps** (when something happened, or is booked for a set time) are stored in UTC and shown in the time zone of the site where the event happened. Intervals such as "every 4 hours" are calculated in UTC.
- **Dates** (birth, expected delivery, follow-up or vaccination due, an appointment day) are stored as plain dates with no time zone and never converted.
- **Estimated dates**, such as "about 1980", are stored and marked as estimated.
- **Nothing is deleted.** A mistake is corrected, not erased; every change keeps its history.
- **Money is exact:** a whole number of the currency's smallest unit, with its currency. Never floating point.
- **Units are stored with every measured value.**
- Use the tables in the data model. Do not add a table or column without the platform engineers' review.

## User interface rules

- **Use the UI Component Library.** Never write your own patient banner, date or dose entry, worklist, alert or offline indicator. If a component is missing something, extend it in `[libs/ui/]` by pull request.
- Every screen works on a low-cost tablet and a shared computer, and shows clearly when it is working offline.
- No text in code: every word on screen comes from the translation files.
- Use the words staff use, as written in the module specification. Plain language; American spelling in the source text.

## Security and privacy

- **Synthetic data only.** Never use, copy, paste or request real patient data, in code, tests, logs, prompts or examples.
- **No secrets in the repository.** Never write passwords, keys or tokens into code, tests or configuration files.
- Every view and change of a patient's record is audited through the platform's audit service. Do not bypass it.
- Check permissions through the platform's access service, never in module code of your own.

## How to work

1. **Start from a specification.** Every task links to its module specification and an issue. If the specification is unclear, ask; do not guess clinical behavior.
2. **Keep it small.** One task, one branch, one pull request. If a change grows past [400] lines, split it.
3. **Write tests with the code.** Tests must check real behavior, including the offline case and a slow network where it matters.
4. **Explain the pull request:** what changed, why, which specification it serves, and how it was tested.
5. **Flag safety.** If a change touches medicines, results, allergies, patient identification, orders or clinical alerts, add the `[safety-relevant]` label. Quality and Safety must review it.
6. **Never merge.** A second engineer reviews and merges every pull request.
7. **The engineer who accepts your code is accountable for it.** Make it easy for them to understand.

## Never

- Never merge, force-push, or change branch protection.
- Never change the pipeline (`[.github/workflows/]`) or deployment files without the technical lead.
- Never touch production systems or a hospital's installation.
- Never add a dependency without checking its license and noting it in the pull request.
- Never make a module behave differently for one hospital in code; use configuration.
- Never delete or rewrite history in the data, the decision log or this file.

## Definition of done

A change is done when it is:

- built from a specification, with tests that pass;
- passing every automatic check;
- reviewed and merged by a second engineer;
- cleared by Quality and Safety if safety-relevant;
- accepted by the module's core subject matter experts, for user-facing behavior;
- documented where it changes how Elevate is used, installed or supported.

## When you learn something

If you find a mistake that an agent could make again, propose a change to this file in your pull request so that no agent repeats it.
