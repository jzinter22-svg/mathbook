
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

The approved visual style is in `assets/css/blueprint.css`, loaded after `theme.css`: thin ink outlines on calm, eye-friendly paper colours. It replaces the look of Chapter 4; Chapter 4 stays the reference for structure, teaching style and interactions. It is applied to the whole book: the cover (`index.html`), `home.html` and all six chapters.

The student picks one of four colours (green, sand, misty blue, night) from the bar in the header, and faint maths symbols drift very slowly behind the page; both come from `assets/js/palettes.js`, loaded in every page's `<head>` (owner's decision of 2026-12-25). Colours live only in the four palettes of `blueprint.css`; never write a colour into a page. The graph paper stays inside the figures only.

Never introduce any other visual style.

## Scope

The book holds only what is in the ministry textbook, with every textbook example and exercise solved and numbered as in the textbook. The owner removed the interactive widgets, self-test quizzes, lesson summaries and mind maps on 2026-12-25; do not add them back, even though older versions of Chapter 4 have them.

Two things are kept, by the owner's decision of the same day:

- **Common mistakes:** every lesson has a section `id="mistakes"` («⚠️ الأخطاء الشائعة»), before the exercises, with cases taken from the lesson's own examples.
- **Turnable 3D figures:** the figures of Chapters 1 to 5 sit on the left with the solution on the right (`.sol-split` > `.sol-main` + `.sol-fig`). The figure fills its card, the graph paper behind stays fixed, and the whole coordinate plane or solid turns as one rigid body under the finger. While the solution is closed there is no figure card at all, not even an empty one; the figure appears together with the solution. In Chapter 5 it is part of the question, so it is visible from the start. Draw them with `assets/js/scene3d.js` and its helpers `conics3d.js`, `graphs3d.js` and `geometry3d.js`. Keep them true to scale.

- **Worked solutions:** `assets/js/solution-steps.js` (all chapters) runs every solution: the closed card shows the question with 🎯 المطلوب and 📋 المعطى; «تلميح» shows 🔧 القاعدة and 💡 لماذا هذه القاعدة؟, then the idea of the first steps; the steps open one at a time and the final answer comes with the last one. Every step says what is done (`.calc-note`), why (`.calc-why` «لماذا؟») and, where it helps, what it gives (`.calc-so` «بماذا يفيدنا؟»). The explanations are written for that solution; never paste a general sentence.
- **One operation per step** (owner's decision of 2026-12-26): a step holds one mathematical operation (derive, simplify, set to zero, factor, move, divide… are separate steps), with a short label and the formula. Never hide an operation in a sentence. Only the current step is prominent; its reason opens with «لماذا؟», and the given and the rule with «المعطى والقاعدة». Do not shorten the book by deleting explanations.
- **Lesson parts:** the same file shows a lesson one part at a time, one example or exercise per part, with a bar at the bottom. It reads the page's normal markup, so a lesson needs nothing extra. The student can switch to the whole lesson.
- **Figures follow the steps:** `data-draw` on `.sol-fig` holds one token per solution step: `3` = the first three drawing steps, `1+4` = just these, `+2` = only step 2, `*` = all, `0` = nothing yet.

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
