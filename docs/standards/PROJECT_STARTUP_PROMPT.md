# PROJECT_STARTUP_PROMPT.md

> **OWNER-APPROVED BASELINE — 2026-12-07**
> This is a **replacement document** (issued as a third draft, revised 2026-12-07 after final owner-review changes, and approved by the owner as an official project baseline on 2026-12-07; see `PHASE0_APPROVAL_RECORD.md`) written from the approved heading outline in `STANDARDS_DOCUMENTS_FINDINGS.md`. It is **not** the original document: the original was searched for and **was not found or recovered**, and none of its historical content is claimed. It is an **owner-approved baseline** (approved 2026-12-07) in place of the unrecovered original. Items marked **[OPEN]** need the owner's input; items marked **[PROPOSAL]** are unapproved.

Source tags as in `CLAUDE_DESIGN_MASTER_STANDARD.md`: [OWNER], [EVIDENCE], [PROPOSAL], [OPEN].

## 1. Project mission and audience
Build the Scientific Learning Lab: an offline-first, modular, browser-based educational platform (mathematics/geometry, physics, chemistry; biology and astronomy later), for tablet and desktop, Arabic RTL and English LTR. [OWNER] Audience, grades and curricula: [OPEN].

## 2. Hard boundaries and approval scope (all phases)
2.1 The following are never done without explicit owner approval:
- Modify the GitHub repository, branches, commits, tags, pull requests, releases or settings.
- Install dependencies in the repository or change project source files.
- Deploy or publish anything publicly; contact external parties.
- Touch secrets, credentials or permissions.
- Claim a test passed without reproducible evidence, or claim physical-device testing the owner did not perform.

2.2 **These boundaries apply in every project phase**, not only in the phases where they were first stated. [OWNER 2026-12-07]
2.3 **Approval is specific and does not carry forward.** Approval for one phase does not authorize any later phase. It also does not authorize commits, pushes, merges, releases, deployments, or unrelated repository changes; each requires its own explicit approval naming that action. [OWNER 2026-12-07]
2.4 Approval for a task covers only the scope the owner stated for it. When scope is uncertain, stop and ask.

## 3. Mandatory first steps (at every startup)
1. Look for `CLAUDE_DESIGN_MASTER_STANDARD.md` and `PROJECT_STARTUP_PROMPT.md`; if absent, say so and ask; never assume their contents. [OWNER, standing preference]
2. Read `PROJECT_MAP.md` if it is present; if it is absent, say so and do not assume its contents. [OWNER 2026-12-07]
3. Before proposing any repository modification, inspect and report: the current Git branch, the Git status, and any existing uncommitted changes. Existing uncommitted changes are reported, never discarded, overwritten or committed without approval. [OWNER 2026-12-07]
4. Before any repository change, inspect the relevant workspaces and backup locations (for example the repository working tree, the scratch workspace and any backup copies). Establish which copy is authoritative using Git state, revision history, timestamps and checksums where available. Never assume that the scratch workspace holds the latest version. Never overwrite or discard existing work. If the authoritative copy cannot be established, report this and ask the owner. [OWNER 2026-12-07]
5. Read the current `NEXT_PHASE_PLAN.md` and report the actual phase status as defined in section 5.2.
6. Inspect the project and its sources first; report findings before proposing changes.

## 4. Plan-before-change rule and approval gates
Present a plan before modifying any file; implement in phases; test each phase; stop for owner review at each gate. **A plan does not authorize implementation**, and nothing in a plan starts automatically. [OWNER]

## 5. Phase protocol and current status
5.1 Each phase has scope, measurable acceptance criteria, tests, evidence and owner sign-off. [OWNER/PLAN]
5.2 **At each startup, read the current `NEXT_PHASE_PLAN.md` and report the actual phase status from it.** Do not rely on a remembered or previously written status. If the file cannot be found, or its status is unclear or contradicts the checklist, say so and ask the owner. This document deliberately records no phase status of its own. [OWNER 2026-12-07]
5.3 A phase is reported complete only when every acceptance criterion is met and the owner has signed off.

## 6. Reporting rules
- Separate verified facts, measured results (cloud vs tablet), owner observations, recommendations and assumptions.
- Labels: ACCEPT, ACCEPT WITH CONDITIONS, DEFER, REJECT, UNVERIFIED.
- Never invent results, versions or dates; preserve discrepancies; do not infer maintenance activity from publish dates; record exact tested versions.
- No claim of WCAG conformance, full scientific validation or completed legal review without evidence.
- Standalone offline HTML is tested; PWA, Service Worker, installation, offline caching and full offline persistence are UNVERIFIED; IndexedDB with JSON export/import and JSON lesson data are PROPOSED architecture decisions pending approval and testing. [consistent with `CLAUDE_DESIGN_MASTER_STANDARD.md` sections 8 and 9]

## 7. Environment constraints and device testing
7.1 The owner works only from an HONOR Pad 10 tablet, with no desktop, laptop or Termux. Anything requiring the tablet is delivered as a self-contained test page the owner can run. [OWNER]
7.2 **Practical touch usability on the HONOR Pad 10 is required, and it is tested there; a responsive layout alone does not satisfy it.** Each lab is checked by real touch use on the device (for example tapping, dragging, pinch, pan, on-screen keyboard, and RTL behaviour as applicable). Emulated or cloud results are labelled as such and do not replace tablet testing. A device test is claimed only if the owner performed it. The minimum touch target is 44x44 CSS px. This is an approved design requirement. Justified exceptions are allowed only where enlarging the target would materially damage the interface, and every exception must provide an accessible alternative interaction. This requirement is not a claim of WCAG conformance. [OWNER 2026-12-07]
7.3 **Development testing versus release acceptance.** Cloud or emulated tests may be used during development. Every lab must nevertheless pass practical HONOR Pad 10 touch testing, performed by the owner, before it is accepted for release; cloud or emulated tests do not substitute for physical-device acceptance. [OWNER 2026-12-07]

## 8. Delivery format and file locations
Deliver offline-capable HTML per the approved standard; reports as Markdown. Work products live in scratch space until the owner approves otherwise; originals of earlier versions are never modified. [OWNER]

## 9. Licensing policy
See `LICENSING_POSTURE_DECISION_RECORD.md` (MIT platform; permissive dependencies; no copyleft until the owner approves; PhET, EjsS/WebEJS and GeoGebra excluded while terms are unresolved; JSXGraph MIT option). [OWNER 2026-12-07]

## 10. Escalation
Stop and ask the owner when: a boundary would be crossed; approval scope is uncertain; evidence is missing or contradictory; a decision belongs to the owner (licensing, budgets, scope); a source needed for verification is unreachable. [OWNER/PROPOSAL]
