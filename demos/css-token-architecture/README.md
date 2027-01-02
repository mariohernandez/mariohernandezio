# Multi-brand theming with native CSS: demo

The end-product demo for the "One codebase, multiple brands" series. Same markup and CSS, three brands (`brand-a`, `brand-b`, `brand-c`) and two contexts (`.theme--dark`, `.theme--light`). There's no build step.

## Run it locally

Open `index.html` in a browser. No server is needed.

## Put it on CodePen

1. **HTML panel:** paste everything between `<body>` and `</body>` in `index.html`.
2. **CSS panel:** paste `styles.css`.
3. **JS panel:** paste `script.js`.

CodePen doesn't let you set attributes on `<html>`, so `script.js` sets `data-theme` on load. With no `data-theme` at all, the page falls back to `brand-a`.

## How `styles.css` is organized

The file is split into the sections the series builds one at a time:

| Section | Tier | What it does |
|---|---|---|
| 1. `tokens/primitives.css` | Primitive | Raw values with no meaning |
| 2. `tokens/canonical.css` | Canonical | brand-a's palette on the shared scale (subtle, soft, base, strong) |
| 3. `tokens/semantic.css` | Semantic | The job a value does, light-context defaults |
| 4. `themes/brands.css` | Brand switch | `[data-theme]` blocks that re-point canonical tokens |
| 5. `themes/contexts.css` | Context switch | `.theme--dark` / `.theme--light` blocks that re-point semantic tokens |
| 6. `components/*.css` | Component | Button, card, table, badge, alert bar, footer |
| 7. `demo.css` | — | Page layout and demo controls, not part of the system |
