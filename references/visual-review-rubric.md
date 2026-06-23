# Visual Review Rubric

Use this reference when auditing a rendered page for design quality and responsive defects.

## Required Viewports

Use these viewport pairings unless the product defines stronger targets:

| Class | Size |
| --- | --- |
| Narrow mobile | `375x812` |
| Common mobile | `390x844` |
| Large mobile | `414x896` |
| Large modern mobile | `430x932` |
| Tablet portrait | `768x1024` |
| Compact desktop/tablet landscape | `1024x768` |
| Desktop | `1440x900` |
| Wide desktop | `1920x1080` |

Also check just below and above project breakpoints when a defect appears near a transition.

## Severity

- **S0 blocker**: Primary task is unusable, key content is hidden, page cannot be navigated, or mobile/desktop meaning diverges.
- **S1 major**: Overlap, clipping, horizontal scroll, broken sticky/fixed element, unreadable text, distorted media, or inaccessible primary control.
- **S2 moderate**: Poor spacing, weak hierarchy, awkward tablet state, small secondary control, dense content, or inconsistent component polish.
- **S3 minor**: Cosmetic polish that does not affect comprehension or task completion.

## Review Areas

### Responsive parity

- Mobile, tablet, and desktop must share the same content source and interaction meaning.
- Do not accept mobile-only omissions of primary actions, validation, filters, prices, metadata, or state.
- Watch for separate mobile/desktop DOM that drifts in labels, handlers, analytics, ids, or accessibility state.

### Layout integrity

- No horizontal page scroll unless it is an intentional local scroller such as a data table.
- No visible content should sit outside the viewport or be clipped by parent containers.
- Fixed and sticky regions must not cover headings, forms, modals, toasts, or primary actions.
- Cards, toolbars, grids, and navigation must use stable dimensions so hover, labels, badges, and dynamic content do not shift the layout.

### Typography

- Body text should usually be at least `14px` on mobile unless it is metadata.
- Labels, badges, chart text, and table text should not fall below `12px` without a strong reason.
- Avoid viewport-scaled font sizes for UI text.
- Letter spacing should normally be `0`; negative letter spacing often causes cramped UI.
- Text must wrap or truncate intentionally. It must not overflow buttons, cards, tabs, nav items, or chips.

### Media and visual assets

- Images need stable aspect ratios or explicit object-fit behavior.
- Product, place, person, venue, or content-specific pages should show real inspectable media early.
- Avoid stretching images away from their natural aspect ratio.
- Charts, maps, canvases, and videos need responsive constraints and readable labels at mobile widths.

### Interaction ergonomics

- Primary tap targets on mobile should be approximately `44x44px` or have enough spacing to avoid mis-taps.
- Hover-only controls need visible or discoverable touch alternatives.
- Drawers, menus, popovers, modals, and sticky action bars must fit the viewport and remain scrollable.
- Keyboard focus order should not jump into hidden duplicate responsive DOM.

### Visual hierarchy and polish

- Headings should fit their container and match the density of the surface.
- Operational apps should prioritize scanning, predictable navigation, dense but organized information, and restrained styling.
- Avoid card-in-card layouts, excessive decorative containers, and one-note palettes.
- Use icons for common tool buttons and text labels for commands where clarity matters.

## Evidence to Capture

For every meaningful finding, capture:

- viewport size
- screenshot path or observed state
- visible symptom
- likely root cause
- proposed fix direction
- verification step after the next development pass
