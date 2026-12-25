
# Mathbook Project Instructions

## Golden Reference

Chapter 4 on the `main` branch is the canonical implementation for this project.

All future chapters and lessons must match Chapter 4 in teaching style, visual design, interaction patterns, and code quality.

---

## Teaching Style

- Mathematics-first.
- Keep explanations concise.
- Show complete step-by-step derivations.
- Use arrow-connected equation chains.
- Box important intermediate and final results.
- Preserve mathematical correctness.

---

## Design Rules

Reuse existing project components whenever possible.

Keep the same:

- HTML structure
- CSS classes
- JavaScript patterns
- SVG style
- Canvas style
- Typography
- Layout
- Responsive behavior

The approved visual style is the "engineering drawing notebook" in `assets/css/blueprint.css`, loaded after `theme.css`. It replaces the look of Chapter 4; Chapter 4 stays the reference for structure, teaching style and interactions. It is applied to the whole book: the cover (`index.html`), `home.html` and all six chapters.

Never introduce any other visual style.

## Scope

The book holds only what is in the ministry textbook, with every textbook example and exercise solved and numbered as in the textbook. The owner removed the interactive widgets, self-test quizzes, lesson summaries and mind maps on 2026-12-25; do not add them back, even though older versions of Chapter 4 have them.

---

## Workflow

For every lesson:

1. Analyze the equivalent implementation in Chapter 4.
2. Refactor the lesson.
3. Verify consistency.
4. Run Playwright.
5. Fix every issue.
6. Commit changes.
7. Continue to the next lesson.

Work lesson-by-lesson.

Never refactor multiple lessons simultaneously unless requested.
