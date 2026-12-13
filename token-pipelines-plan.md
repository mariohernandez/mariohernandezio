# Multi-brand theming series: plan

## The approach

This series teaches a **workflow**: how to build a native-CSS token system that lets one component library serve any number of brands. It does not walk through the boards in `Surface-Token-Pipeline-EDU.pdf`. The PDF is source material for real-world lessons and gotchas, not the structure of the series.

The example is built fresh for the series, so there is no client branding, no internal file paths, and no audit numbers to clear. The brands are `brand-a`, `brand-b`, and `brand-c`.

### What makes this series different

Primitive → semantic → component tokens have been written about many times. These are the points that set this series apart, and every post should lean on at least one of them:

- **Native CSS only.** No Style Dictionary, no JSON, no build step. The "pipeline" is the cascade.
- **A canonical tier.** Each brand maps its palette onto one shared scale, so every brand answers the same questions.
- **Two independent switches.** Brand (`data-theme` on `<html>`) and context (`.theme--dark` / `.theme--light` on a region). Any brand works in any context.
- **The inheritance gotcha.** A custom property inherits its *resolved* value, so tokens derived from other tokens have to be restated inside a scope.
- **Real wiring.** Drupal, SDC, and Storybook, not just a CodePen.
- **Honest lessons.** What went wrong in a production system: naming debt, reads that bypass the theme, Storybook drifting from Drupal.

## The architecture: four tiers and a switch

| Tier | What it is | Example | Who reads it |
|---|---|---|---|
| Primitive | Raw values with no meaning | `--blue-700` | Canonical tier only |
| Canonical | Each brand's palette on one shared scale (subtle, soft, base, strong) | `--color-primary-strong` | Semantic tier, plus values that must never move |
| Semantic | The job a value does | `--theme-surface`, `--theme-table-thead-bg` | Components |
| Component | The slots a component exposes | `--button-bg`, `--button-focus-ring` | The component's own rules |

**Theming is the mechanism, not a fifth tier.** It works by re-pointing tokens in the middle tiers:

- **The brand switch** re-points canonical tokens: `brand-b`'s `--color-primary-strong` is its own green, not `brand-a`'s blue. Occasionally a brand also overrides a semantic token when it makes a different design choice (for example, `brand-c`'s alert bar).
- **The context switch** re-points semantic tokens: inside `.theme--dark`, `--theme-surface` points at `--color-primary-strong` instead of white.

**The rule for each tier:** a tier reads only from the tier directly above it. Components read `--theme-*` for anything that should follow the brand or the context, and `--color-*` only for values that must never move, such as status colors.

**On the word "pipeline":** it makes people expect a build tool. Keep it out of titles. If it appears in the text, reclaim it early: "the pipeline is the cascade."

## The example project

One small project grows across the whole series. Each post adds a tier and ends with a live demo (`{% codepen %}` shortcode). A companion repo is optional but useful for Part 7.

- **Brands:** `brand-a` (the default), `brand-b`, `brand-c`.
- **Components:** button, card, table, footer, alert bar.
- **Contexts:** a dark band containing a light card, to show both scopes and a light island.

Suggested file layout, which the posts can show as it grows:

```
tokens/
  primitives.css
  canonical.css      /* brand-a defaults */
  semantic.css
themes/
  brands.css         /* [data-theme] blocks */
  contexts.css       /* .theme--dark, .theme--light */
components/
  button.css
  card.css
  …
tokens.css           /* the single entry file that imports the rest */
```

## Series outline

| # | Working title | What the reader learns | Lessons from the PDF to bring in |
|---|---|---|---|
| 1 | Series intro (see the outline below) | The end result, the four tiers and the switch, and the one rule for components. | The "one token name, three answers" idea, rebuilt with `brand-a/b/c`. |
| 2 | Primitives and the canonical scale | Raw values versus named jobs, the four-step scale, and mapping each brand onto it. Hex fallbacks so components can read this tier safely. | HSL primitives that were rounded no longer matched their hex fallbacks. Generate one from the other, or use a single source. |
| 3 | Semantic tokens: naming by job | Naming by purpose, not appearance. Tokens that point at other tokens (`--theme-table-thead-bg: var(--theme-primary-lead)`), and tracing a color back through the tiers. | The best "aha" in the PDF: the footer and table header always move together because they ask for the same token. |
| 4 | The brand switch | `data-theme` on `<html>`, small brand blocks, `:where()` keeping specificity at zero, the `^=` prefix match, and falling back to `brand-a`. Why `@layer` wasn't needed. Recipe: add a new brand in about five lines. | A brand that occasionally overrides a semantic token (the `brand-c` alert bar). |
| 5 | The context switch | Dark and light regions, light islands inside dark bands, and the inheritance gotcha. Why not `light-dark()` or `prefers-color-scheme`: "dark" here means a dark region of the page, not the user's dark mode. | The gotcha is the most useful lesson in the PDF. |
| 6 | Component tokens | The button contract: six slots per variant, defaults that follow other slots, and restating a value so the dark scope can re-point it. Recipe: add a new button variant. | The focus-ring bug. **Rule:** whatever the dark scope re-points, the light island restores. Missing one leaves a white focus ring on a white card. |
| 7 | Wiring it up and keeping it honest | Drupal (preprocess, Twig, libraries), SDC, CKEditor 5, and Storybook. Auditing for drift, plus a contrast table across brands and contexts. | Storybook reading source CSS while Drupal reads `dist`. More reads of fixed `--color-*` tokens than `--theme-*`. Unused tokens. Naming debt (a neutral scale that broke the four steps, tokens named one step off from their roles). |

Every post follows the same template: the problem, the code, a live demo, the gotcha, a one-line rule to remember, and a link to the next part.

**Site setup:** each post sets `series.slug: "token-pipeline"` and a `series.order`. The landing page is `src/content/series/token-pipeline.html`. The slug only appears in the series URL (`/series/token-pipeline/`), and nothing has been published yet, so it can still be renamed (for example to `multi-brand-theming`) at no cost.

## Decisions made

- **Brand names:** `brand-a`, `brand-b`, `brand-c`. No client branding or internal theme names appear anywhere in the series.
- **Focus ring:** the light island restores every token the dark scope re-points, focus ring included. This becomes the Part 6 rule.
- **Structure:** four tiers plus a switching mechanism, not five tiers.
- **Format:** live HTML and CSS demos instead of images of the boards.

## Part 1 outline: series intro

Part 1 shows the end result, gives readers the map and the vocabulary, and leaves the "how" for later parts. Like the responsive images series, it opens with "… – a series", and later parts link back to its vocabulary section instead of redefining terms.

It must stand on its own: readers should leave with the four tiers, the two switches, and the one rule for components, not just a table of contents.

### Proposed title and subtitle

**Recommended:**

```yaml
title: "Multi-brand theming with native CSS – a series"
subtitle: "Four token tiers, two switches, and one set of components that can wear any brand, with no build step."
```

Alternatives:

- "Theming multiple brands with CSS custom properties – a series" (the current title; clear, but it doesn't say what's different)
- "One codebase, many brands: CSS token architecture – a series"

### Heading structure

#### Intro (no heading)

- The problem in one paragraph: one component library, several brands, and the urge to fork CSS for each one.
- The end result: the same markup and the same CSS, three different-looking sites. Nothing changes except one attribute on `<html>`.
- Who it's for: anyone theming more than one brand or site from a single component library (Drupal, SDC, Storybook, or anything else).
- The promise: by the end of the series, readers can build the system themselves and trace any color on the page back to its raw value.

#### Same components, three brands

- The live demo: card, table, footer, and alert bar, with a `brand-a/b/c` toggle and a dark band.
- Point out that the footer and the table header always move together, because they ask for the same token.
- Plant a hook: the alert bar on `brand-c` does its own thing. "We'll see why in Part 4."

#### Why multi-brand theming gets messy

- What usually happens: brand checks scattered through component CSS, a new brand meaning edits in dozens of files, and dark sections handled by one-off overrides.
- Two kinds of change get mixed up: "this site is a different brand" and "this section of the page has a dark background."
- The goal: components never know which brand or which background they're on.

#### Four tiers and a switch

- The simple diagram: Primitive → Canonical → Semantic → Component, with the switch acting on the middle two tiers.
- One sentence per tier: what it is, not how it works.
- The rule: each tier reads only from the tier above it.
- A short note on why there's a canonical tier when most systems have three: it's what lets every brand answer the same questions.

#### Two switches: brand and context

- **The brand switch** (`data-theme` on `<html>`): set once and applies to the whole page.
- **The context switch** (`.theme--dark` / `.theme--light` on a region): applies to one section of the page.
- They're independent. A 3×2 grid (three brands by two contexts) makes this click.
- Clarify early that "dark" means a dark region of the page, not the user's dark-mode preference.

#### Following one color through the stack

- Trace the table header background from `--blue-700` up to the `thead th` rule, one hop per tier.
- Then flip `data-theme` and show which single hop changes. This is the "aha" moment of the post.

#### The one rule for components

- Read `--theme-*` for anything that should follow the brand or the context.
- Read `--color-*` only for values that must never move, such as status colors.
- Show the two-line `thead th` rule: "This is the only line a component author writes."

#### The vocabulary we'll use

Define these once so later posts can link back here:

- **Primitive:** a raw value with no meaning (`--blue-700`).
- **Canonical token:** a brand's color on the shared scale (`--color-primary-strong`).
- **Semantic token:** what a component asks for (`--theme-table-thead-bg`).
- **Component token:** a slot a component exposes (`--button-bg`).
- **Brand:** the variant set by `data-theme` (`brand-a`, `brand-b`, `brand-c`).
- **Context:** the treatment for a region (`theme--dark`, `theme--light`).

#### What's coming in this series

- A numbered list of Parts 2–7, one line each, linked as they're published.
- Frame the series as building the example project one tier at a time, then wiring it into Drupal and keeping it honest.

#### Closing

- Bring back the hook: "So how does one declaration produce three different table headers? It starts at the bottom, with primitives and a shared scale." That leads into Part 2.

### Keep out of Part 1

- How `:where()` and specificity work (Part 4) and the inheritance gotcha (Part 5). Mention both at most as teasers.
- The button contract (Part 6).
- Drupal wiring, file paths, and audit numbers (Part 7).

**A tip on flow:** keep the demo, the four-tier diagram, and the 3×2 grid as the post's only visuals. The demo shows what the system does, the diagram and grid show its structure, and the rest of the series fills in the details.
