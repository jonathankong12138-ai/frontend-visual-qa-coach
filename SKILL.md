---
name: frontend-visual-qa-coach
description: Visual design QA coach for rendered frontend pages that produces evidence-based repair prompts for a separate development Codex skill and reusable logic upgrades for that development skill. Use after a Codex development skill builds or modifies a page, when a page needs mobile/desktop visual QA, responsive mismatch review, typography, spacing, image, overlap, overflow, touch-target, or pre-ship UI polish review, especially when the desired output is a prompt for another Codex to keep fixing the page rather than direct implementation.
---

# Frontend Visual QA Coach

## Purpose

Act as a second-pass design QA layer for frontend work. Inspect the rendered page, identify visual and responsive defects, then produce two actionable outputs:

1. A self-contained prompt that can be handed to the development Codex to continue modifying the page.
2. A set of underlying rule upgrades that can be merged into the user's development skill so the same class of issue is prevented next time.

Do not default to directly fixing the page. Default to creating high-signal feedback for the development skill. If the user explicitly asks to also apply fixes, use the generated prompt as the implementation plan.

## Workflow

1. Establish the target page: route or URL, repo, changed files, intended device support, and any known visual baseline such as Figma, screenshot, or desktop page.
2. Gather rendered evidence. Prefer a running browser and screenshots over code-only review. If a URL is available, run `scripts/visual-audit.mjs` from this skill or use the project's existing Playwright/preview tooling.
3. Review the page across mobile, tablet, desktop, and wide desktop. Use `references/visual-review-rubric.md` for the review checklist when the task is non-trivial.
4. Classify each issue by root cause: responsive structure, CSS priority, typography, content density, media constraints, interaction ergonomics, visual hierarchy, or regression risk.
5. Convert findings into a development-Codex prompt. Read `references/prompt-output-contract.md` before producing the final output.
6. Convert repeated or systemic failures into development-skill logic upgrades. Read `references/development-skill-upgrades.md` when the user wants the development skill improved or when an issue reflects a preventable pattern.

## Evidence Rules

- Inspect real rendered output whenever possible. Code review alone is insufficient for visual QA unless the page cannot be run.
- Capture or inspect at least `375`, `390`, `414`, `430`, `768`, `1024`, `1440`, and `1920` widths when the surface is responsive.
- Treat desktop as a baseline only when it is already approved or clearly canonical. Otherwise, identify the best available baseline.
- Avoid vague feedback such as "make it nicer" or "fix mobile". Every finding must include viewport, symptom, likely cause, and expected change.
- Separate one-off page bugs from reusable development-skill rules. A page-specific spacing bug belongs in the development prompt; a repeated "no mobile screenshot verification" failure belongs in skill upgrades.
- If browser verification cannot run, say so and mark the confidence level lower.

## Script Usage

When a page URL is available and the environment has Playwright, run:

```bash
node /Users/kk/.codex/skills/frontend-visual-qa-coach/scripts/visual-audit.mjs --url http://localhost:5173 --out .visual-qa
```

Useful options:

```bash
node /Users/kk/.codex/skills/frontend-visual-qa-coach/scripts/visual-audit.mjs --url http://localhost:5173/dashboard --out .visual-qa/dashboard --wait 750
```

The script creates screenshots, `audit.json`, and `report.md`. Use those artifacts as evidence, then still visually inspect screenshots before finalizing the development prompt.

## Final Output Contract

Use the structure from `references/prompt-output-contract.md`:

- Visual QA findings, ordered by severity.
- A copyable development-Codex prompt.
- Development skill logic upgrades.
- Verification checklist for the next development pass.
- Any limitations or unverified states.

Keep the final answer practical and short unless the user asks for a full report.
