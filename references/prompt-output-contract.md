# Prompt Output Contract

Use this structure when returning the result of a visual QA pass.

## Visual QA Findings

List only issues that are actionable. Order by severity.

Use this compact format:

```text
[S1] 390x844 - Header actions overlap the title
Evidence: screenshot path or observed browser state.
Likely cause: flex row does not wrap and title lacks min-width: 0.
Fix direction: let title wrap/truncate, move secondary actions into an overflow menu below 430px.
Verify: re-check 375, 390, 430, 768, and 1440 widths.
```

## Development-Codex Prompt

The prompt must be self-contained and copyable. It should not require the next Codex to read the QA conversation.

Include:

- target page or route
- repo context if known
- prioritized defects to fix
- constraints to preserve
- files or components likely involved, if known
- verification matrix
- instruction to visually inspect screenshots after changes

Template:

```text
Use the existing project patterns to fix the visual and responsive issues on [page/route].

Context:
- [What page does]
- [Known baseline or intended layout]
- [Relevant files/components, if known]

Fix these issues in priority order:
1. [S1/S2 issue with viewport and symptom]
2. [Issue]

Constraints:
- Preserve desktop behavior and content meaning unless desktop is the bug.
- Do not create a separate mobile page or divergent state path.
- Use existing design tokens, breakpoints, and component conventions.
- Do not hide essential content to solve overlap.

Verification:
- Run the app and inspect screenshots at 375x812, 390x844, 414x896, 430x932, 768x1024, 1024x768, 1440x900, and 1920x1080.
- Confirm no horizontal scroll, text/image overlap, clipped text, distorted media, or unreachable primary actions.
- Re-test the affected interactions and state changes across viewport changes.
```

## Development Skill Logic Upgrades

Write upgrades as reusable rules, not as page-specific instructions.

Use this shape:

```text
Rule: Before completing any frontend page, run or simulate a multi-viewport visual QA pass.
Trigger: Any task that creates or significantly changes a page, layout, modal, dashboard, landing page, or component-heavy screen.
Prevents: Mobile-only layout regressions, overflow, clipped text, and desktop/mobile mismatch.
Required behavior: Capture or inspect 375, 390, 414, 430, 768, 1024, 1440, and 1920 widths, then fix issues before final response.
```

Prefer 3-7 rule upgrades. Merge similar rules instead of producing a huge list.

## Verification Checklist

Include a short checklist for the next pass:

- Viewports checked
- Main interactions checked
- Text stress or long-label state checked
- Media constraints checked
- Desktop regression checked

## Limitations

State what was not verified:

- app could not be run
- no design baseline available
- Playwright unavailable
- screenshots not captured
- only static code review performed
