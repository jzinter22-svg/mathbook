# CLAUDE_DESIGN_MASTER_STANDARD.md

> **OWNER-APPROVED BASELINE — 2026-12-07**
> This is a **replacement document** (issued as a third draft, revised 2026-12-07 after final owner-review changes, and approved by the owner as an official project baseline on 2026-12-07; see `PHASE0_APPROVAL_RECORD.md`) written from the approved heading outline in `STANDARDS_DOCUMENTS_FINDINGS.md`. It is **not** the original document: the original was searched for and **was not found or recovered**, and none of its historical content is claimed or reproduced. This document is an **owner-approved baseline** (approved 2026-12-07) in place of the unrecovered original. Items marked **[OPEN]** or **[PROPOSAL]** remain unresolved and are not approved requirements. Approval does not authorize repository changes or Phase 1.
> Every requirement below is sourced from a decision the owner stated in the project conversation, from the project's measured evidence, or is explicitly marked **[OPEN]** or **[PROPOSAL]**.

Source tags: **[OWNER]** stated by the owner (including the owner's review findings of 2026-12-07); **[EVIDENCE]** from measured project evidence; **[PROPOSAL]** author's suggestion or proposed architecture decision, unapproved and, where stated, untested; **[OPEN]** owner input required.

## 1. Purpose and scope
1.1 Governs educational deliverables of the Scientific Learning Lab: an offline-first, browser-based platform for mathematics/geometry, physics and chemistry, with biology and astronomy possible later, for tablet and desktop. [OWNER, earlier project brief]
1.2 Applies to lab modules, lessons, the shared kernel and delivered HTML. Applicability to other artefacts: [OPEN].

## 2. Educational principles
2.1 Scientific content and learning objectives are the basis for design, interaction and engineering. [OWNER, standing preference]
2.2 Target age/level, curricula and assessment rules: [OPEN].

## 3. Scientific correctness policy
3.1 **Quantitative models, simulations and calculations** (any activity that computes or displays numerical results presented as scientifically meaningful) document, as applicable to them: the assumptions and limits of validity; the units (and unit conventions); the reference or validation method (an analytic solution, an independent calculation, published reference data, or a stated experiment); and a numerical tolerance where a numeric comparison is meaningful. [OWNER 2026-12-07; EVIDENCE: pattern used in the physics harness]
3.2 **Scope of 3.1.** The requirements apply only where they make sense. Qualitative or purely illustrative activities, exploratory visualisations, and constructions that are exact by definition do not need numerical tolerances or reference data; they state what they show and what they do not represent. No requirement is to be applied mechanically where it has no meaning. [OWNER 2026-12-07]
3.3 A passing set of assertions is reported as such, with its scope; it is never described as full scientific validation. [OWNER, evidence-hygiene rule]
3.4 Chemistry computed by RDKit is described as parsing and round-trip consistency, not as complete chemical correctness; claims beyond that (reactions, 3D geometry, stereochemistry) need separate validation. [EVIDENCE]
3.5 **Educational clarity.** Scientific simulations explain their assumptions, approximations and limitations in language appropriate to the learner's educational level, and clearly distinguish the real-world phenomenon from its mathematical or visual representation (for example, a drawn pendulum or a computed trajectory is a model of the phenomenon, not the phenomenon). The educational levels and the wording per level: [OPEN]. [OWNER 2026-12-07]

## 4. Languages and direction
4.1 Arabic (RTL) and English (LTR) are both supported. [OWNER]
4.2 Mathematical expressions inside RTL text are rendered inside an LTR isolation wrapper (`direction:ltr; unicode-bidi:isolate`), applied by the platform, not by lesson authors. [OWNER; EVIDENCE: verified fixing one tested expression, on cloud and on the tablet]
4.3 **Notation coverage is UNVERIFIED.** Broad mathematical-notation coverage must not be claimed until a representative test suite covers at least: fractions, roots, exponents, long equations (including line breaking and horizontal overflow) and punctuation adjacent to formulas in RTL text. Existing evidence is one tested expression; the manual outcome of the punctuation test was not recorded. [OWNER 2026-12-07; EVIDENCE] (A planned Phase 1 spike, S4, proposes at least 15 formulas; it has not been run.)
4.4 Third-party widgets that do not mirror in RTL are listed with their limitation before use. [EVIDENCE: Ketcher UI not mirrored]
4.5 Numerals, fonts and typographic conventions: [OPEN].

## 5. Visual design system
5.1 **Unified design-system principle.** The platform has one design system that governs shared elements: design tokens, typography, spacing, components, navigation, feedback and interaction patterns, and RTL/LTR behaviour. [OWNER 2026-12-07]
5.2 **Subject-specific adaptation.** Subject labs (mathematics, physics, chemistry and later subjects) may adapt visual presentation, for example accent colours, iconography, illustrations and visual metaphors, provided the adaptation preserves overall consistency of the platform: the same navigation, controls, feedback patterns, direction handling and accessibility behaviour. What may and may not be adapted, and the review mechanism: [OPEN]. [OWNER 2026-12-07]
5.3 Colour palette, typeface choices, spacing scale, icon set, light/dark modes: [OPEN].
5.4 The minimum touch target is 44x44 CSS px. This is an approved design requirement. Justified exceptions are allowed only where enlarging the target would materially damage the interface, and every exception must provide an accessible alternative interaction. This requirement is not a claim of WCAG conformance. Who approves exceptions and how they are recorded: [OPEN]. [OWNER 2026-12-07; EVIDENCE: 56 of 102 Ketcher toolbar buttons were smaller]

## 6. Interaction design
6.1 Touch is a first-class input on the tablet; each lab must be practically usable by touch on the HONOR Pad 10, not merely laid out responsively. [OWNER: the owner works only from an HONOR Pad 10; 2026-12-07]
6.2 Tablet verification is performed on the HONOR Pad 10 in landscape; other orientations/devices: [OPEN].
6.3 Interaction quality is assessed from automated measurements and owner-observed behaviour separately; frame rate alone is not an acceptance criterion for 3Dmol.js. [OWNER 2026-12-07]

6.4 Release acceptance requires practical touch testing of each lab on the HONOR Pad 10, performed by the owner (see `PROJECT_STARTUP_PROMPT.md` section 7.3). Cloud or emulated tests may be used during development, but they do not substitute for physical-device acceptance. [OWNER 2026-12-07]

## 7. Accessibility
7.1 No claim of WCAG conformance or full accessibility is made without evidence. Current evidence is limited to a few automated DOM checks and one keyboard walk-through; no screen reader (TalkBack) test exists. [EVIDENCE]
7.2 Target conformance level and the review process: [OPEN].

## 8. Technical delivery
8.1 **Tested capability: standalone offline HTML.** A self-contained HTML file ran on the HONOR Pad 10 with Wi-Fi off and airplane mode on (owner-confirmed; one device, one run). Delivering offline-capable standalone HTML is the owner's stated preference. [OWNER; EVIDENCE]
8.2 **Unverified capabilities.** The following are UNVERIFIED and must not be described as working: PWA behaviour and installability, Service Worker registration, offline caching and update flow, and full offline persistence (user data surviving restarts, storage clearing and quota eviction). The standalone-file result does not establish any of them. Testing them needs an approved https origin and tablet tests; no such test has been approved or run. [EVIDENCE]
8.3 **Lazy loading is an architectural target:** each heavy engine should load only when it is needed, not in the initial payload. The effect of lazy loading on each lab's startup time and memory is measured (on the HONOR Pad 10 for acceptance). The target is not presented as a verified property of every future engine. [OWNER 2026-12-07] Existing evidence: in the test page each engine was loaded on demand (cloud-verified; the tablet ran the same page); startup-time and memory effects were measured in the cloud only, and tablet memory and RDKit tablet load time were not measured. [EVIDENCE]
8.4 Approved budgets (2026-12-07): JSXGraph average at least 30 FPS and at most 5% of frames above 25 ms (else document mitigation and retest); Three.js at least 45 FPS on a representative 50,000-triangle scene; RDKit first use at or below 3 s; initial shell at most 500 KB gzip excluding lazy engines. Provisional: each lab at most 3 MB gzip (chemistry feasibility to be validated). Not approved: RDKit 100 MB memory ceiling. [OWNER]
8.5 **Persistence — PROPOSED ARCHITECTURE DECISION, pending approval and testing.** The proposal is to use IndexedDB for local persistence, with JSON export/import. It is **not** an established implementation requirement. Evidence so far: IndexedDB is available on the tablet (API presence only). Not tested: quota, eviction, durability across restarts, performance, and an export/import round trip. Approval depends on those tests and on the owner's decision. [PROPOSAL]
8.6 Supported browsers/devices beyond the HONOR Pad 10: [OPEN]. The tablet's browser and Android version are not recorded (UNVERIFIED).

## 9. Content and lesson structure
9.1 **Lesson data — PROPOSED ARCHITECTURE, pending schema and workflow design.** The proposal is to keep lesson content as versioned JSON data, separate from engine code. It is not yet an established requirement: the schema, authoring workflow and teacher review process have not been designed or tested. [PROPOSAL]

## 10. Licensing and attribution
10.1 Platform source: MIT. Prefer permissive dependencies. No GPL/AGPL/LGPL/MPL/other copyleft or restricted component until the owner has reviewed and explicitly approved it. A commercial or subscription service is permitted in principle, subject to component licences. No PhET, EjsS/WebEJS or GeoGebra code or assets while their terms are unresolved. JSXGraph: MIT option. [OWNER 2026-12-07]
10.2 Per-item statuses are kept in `LICENSING_POSTURE_DECISION_RECORD.md`. No legal review has been completed.

## 11. Quality gates and evidence format
11.1 Every reported result carries a class: VERIFIED FACT, MEASURED (cloud), MEASURED (tablet, owner-reported), USER OBSERVATION, RECOMMENDATION, ASSUMPTION. [EVIDENCE: used in the project reports]
11.2 A test is not claimed as passed without reproducible evidence; BLOCKED / NOT TESTED is reported honestly. [OWNER]
11.3 Decision labels: ACCEPT, ACCEPT WITH CONDITIONS, DEFER, REJECT, UNVERIFIED. [OWNER]

## 12. Change control and versioning
12.1 Earlier versions of project documents are preserved unmodified; revisions are labelled and dated. [OWNER 2026-12-07]
12.2 Approval status: this document was approved by the owner as an official project baseline on 2026-12-07 (see `PHASE0_APPROVAL_RECORD.md`). Approval workflow for future changes to this standard: [OPEN].
