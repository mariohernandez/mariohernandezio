---
date: "2027-01-04"
tags: ['css', 'theming']
title: "Role calling: Leveraging the power of shared role CSS custom properties"
subtitle: "Defining effective roles for your CSS custom properties and letting them go to work for you."
eleventyExcludeFromCollections: true
series:
  slug: "css-custom-properties"
  order: 2
featured: false
draft: true
featuredImage: "/images/frames.webp"
featuredImageAlt: "Four black wall arts on brown wall"
imageThumb: "/images/thumbs/frames.webp"
featuredImageCredit: "Leonardo Yip"
featuredImageCreditUrl: "https://unsplash.com/@yipleonardo"
summary: "Architecting an scalable CSS token system that does all the heavy lifting for brand context switching."
---

### Tier 3: Semantic tokens (Shared roles)

Semantic tokens are also considered Shared Role tokens. Some may opt to skip the Semantic tier altogether and go straight to the next tier, Theme tokens. This decision depends on how your brands work. In our specific scenario, we are working with a single Drupal theme that is split into two "virtual themes". Both virtual themes share the same brand palette but use it differently.

### Brand context switch - data attributes

Before we get to how the themes use the same brand differently, let's cover the ways in which the themes share the same tokens.

A simple yet effective approach to create the mechanism to switch from one theme to another is by using **data attributes** in the `<html>` tag. The data attribute needs to be high enough in the DOM to ensure proper context and make overrides easier.

I am not going to cover how to implement the use of data attributes in your Drupal theme. Use the method that works best for you.

The data attribute we will be using is `data-brand`, and its value can one of the following: `gonzi`, `blu`, or `cat`. What are these names you may be wondering. The first two are the names of my dogs, and the last one is random.

A challenge we need to be aware of is CSS specificity which could negatively affect theme overrides when the value of the data attribute changes from gonzi to blu or cat.
Certainly we can resort to using CSS' `@layers` where we can manage the cascading order, but an easier option is available which resets specificity to zero (0), CSS `:where()`.

By defining our shared tokens within a CSS **:where()** function, we are setting up a plain field where no theme has the ability to overrule another.

Since we are about to define "Shared role tokens", they need to apply to any of the themes and their values need to be consistent. In this case, we don't need to define the specific theme within the data attribute, the simple funct that a data attribute exists is all the validation we need.

```css
:where([data-brand]) {
  /* Copy color. */
  --theme-text-body:        var(--color-neutral-strong);
  --theme-text-muted:       var(--color-neutral-base);
  --theme-text-heading:     var(--color-neutral-strong);

  /* Links color. */
  --theme-link:             var(--color-primary-base);
  --theme-link-hover:       var(--color-primary-strong);
  --theme-link-focus:       var(--color-primary-strong);

  /* Background colors. */
  --theme-surface-subtle:   var(--color-primary-subtle);
  --theme-surface-soft:     var(--color-primary-soft);
  --theme-surface-base:     var(--color-primary-base);
  --theme-surface-strong:   var(--color-primary-strong);
}
```

These are only a couple of examples of toekens that are shared among all the themes. Although the active theme is not required in the data attribute, we still defined the data attribute itself to ensure any styles associated with our token system pipeline only apply to our front-end theme and don't leak into non-intended areas such as admin and/or content editing.

### Variant switch

The following tokens are shared but their values change per theme. This is the only tier that branches, and it is deliberately small: three declarations per theme.

```css
:where([data-brand="gonzi"]) {
  /* Copy color. */
  --theme-primary-lead:         var(--color-primary-strong);
  --theme-primary-lead-alt:     var(--color-primary-base);
}

:where([data-brand="blu"]) {
  /* Copy color. */
  --theme-primary-lead:         var(--color-primary-base);
  --theme-primary-lead-alt:     var(--color-primary-strong);
}

:where([data-brand="cat"]) {
  /* Copy color. */
  --theme-primary-lead:         var(--color-primary-soft);
  --theme-primary-lead-alt:     var(--color-primary-strong);
}
```
### Theme tokens



### Component private tokens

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
