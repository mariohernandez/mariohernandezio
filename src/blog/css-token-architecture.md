---
date: "2026-11-30"
tags: ['css', 'CSS custom properties']
title: "One codebase, multiple brands: CSS token architecture – a series"
subtitle: "Four token tiers, two switches, and one set of components that can wear any brand, with no build step."
series:
  slug: "css-tokens"
  order: 1
eleventyExcludeFromCollections: true
featured: true
featuredImage: "/images/frames.webp"
featuredImageAlt: "Four black wall arts on brown wall"
imageThumb: "/images/thumbs/frames.webp"
featuredImageCredit: "Leonardo Yip"
featuredImageCreditUrl: "https://unsplash.com/@yipleonardo"
summary: "Architecting a CSS token system that does all the heavy lifting for brand context switching and is scalable."
---
This series covers how to architect native-CSS token system that lets one component library serve any number of brands.

What sets this series apart from other posts are the following points:

- **Native CSS only.** No Style Dictionary, no JSON, no build step. The "pipeline" is the cascade.
- **A canonical tier.** Each brand maps its palette onto one shared scale, so every brand answers the same questions.
- **Two independent switches.** Brand (`data-theme` on `<html>`) and context (`.theme--dark` / `.theme--light` on a layout region or section). Any brand works in any context.
- **The inheritance gotcha.** A custom property inherits its *resolved* value, so tokens derived from other tokens have to be restated inside a scope.
- **Real wiring.** Drupal, SDC, and Storybook, not just a CodePen.
- **Honest lessons.** Naming debt, reads that bypass the theme, Storybook drifting from Drupal.

## The end product

The same markup and the same CSS, three different-looking sites. Nothing changes except one attribute on `<html>`.

**Who is this for?** Anyone theming more than one brand or site from a single component library (Drupal, SDC, Storybook, or anything else).

**Promise:** by the end of the series, readers will be able to trace any color on the page back to its source in five hops.

## One token name, three answers
