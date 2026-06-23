# Development Skill Upgrade Patterns

Use this reference when turning QA failures into reusable improvements for the user's development skill.

## Upgrade Philosophy

The development skill should prevent recurring design defects by changing its default behavior, not by memorizing one page's bug.

Good upgrade:

- Names a repeated failure pattern.
- Defines when the rule triggers.
- Gives the development Codex a required behavior.
- Defines a concrete verification step.

Weak upgrade:

- Mentions only one route or component.
- Says "make mobile better" without an observable check.
- Adds aesthetic preference without preventing a failure mode.

## Common Upgrade Rules

### Multi-viewport completion gate

Add when the development skill shipped a page without real mobile/tablet/desktop verification.

```text
Before finalizing any frontend page or complex component, verify the rendered UI at 375, 390, 414, 430, 768, 1024, 1440, and 1920 widths. Do not rely on desktop-only screenshots. Fix horizontal scroll, overlap, clipped text, unreadable type, distorted media, and unreachable primary actions before final response.
```

### Same content and state across breakpoints

Add when mobile and desktop render different content, actions, handlers, validation, or state paths.

```text
Treat mobile, tablet, and desktop as responsive layouts over one canonical content and state model. Do not create separate mobile-only data maps, action lists, validation paths, ids, or handlers unless explicitly requested. If duplicate DOM is unavoidable, drive it from the same props, state, handlers, and accessibility semantics.
```

### Text and container fit rule

Add when labels, headings, buttons, nav, cards, or table cells overflow.

```text
For all fixed-format UI elements, guarantee text fits or truncates intentionally. Use min-width: 0, wrapping, max-width, line-clamp, overflow handling, and stable dimensions. Do not reduce font sizes below readable thresholds to hide layout problems.
```

### Media constraint rule

Add when images, charts, video, maps, canvas, or product media crop poorly or distort.

```text
Give media elements explicit responsive constraints: aspect-ratio, max-width: 100%, object-fit, stable container sizing, and mobile-specific label readability for charts/maps. Verify media at narrow mobile and wide desktop widths.
```

### Touch and interaction rule

Add when mobile controls are too small, hover-only, hidden, or unreachable.

```text
For touch breakpoints, ensure primary actions and frequent controls have usable touch targets and visible touch alternatives to hover-only behavior. Verify drawers, menus, modals, popovers, sticky bars, and forms fit and remain scrollable.
```

### Visual hierarchy rule

Add when the page uses inappropriate hero/card styling, weak density, or mismatched product surface patterns.

```text
Match visual density and hierarchy to the product type. Operational tools should be compact, scannable, and restrained; landing pages need a clear first-viewport product signal and real visual assets. Avoid card-in-card layouts, oversized headings inside compact panels, and decorative-only visuals that obscure the product state.
```

### Evidence-based final response rule

Add when the development Codex final answer claims completion without verification details.

```text
Final frontend responses must name the viewports and interactions actually verified. If browser verification could not run, say so clearly and list the residual visual risk.
```

## Choosing Upgrades

Return only upgrades supported by the current QA evidence.

- Use page prompt for one-off defects.
- Use skill upgrade for repeated, systemic, or preventable process defects.
- If a defect comes from missing product/design input, ask for the missing baseline instead of inventing a permanent rule.
