---
date: "2027-01-04"
tags: ['CSS', 'CSS custom properties']
title: "CSS token architecture"
subtitle: "Multi-Brand Theming with CSS Custom Properties"
eleventyExcludeFromCollections: true
featured: true
draft: true
featuredImage: "/images/frames.webp"
featuredImageAlt: "Four black wall arts on brown wall"
imageThumb: "/images/thumbs/frames.webp"
featuredImageCredit: "Leonardo Yip"
featuredImageCreditUrl: "https://unsplash.com/@yipleonardo"
summary: "Architecting an scalable CSS token system that does all the heavy lifting for brand context switching."
---
The continuous evolution of CSS in recent years has open all kinds of posibilities for building front-end interfaces that previously required a preprocessor such as Sass, Less, and others.

But modern CSS alone is not an automatic solution to solve today's web development demands. For example, supporting multiple brands in a single codebase is one of the fastest ways for CSS to get out of hand, modern or not. In the past, handling different brand identities usually meant maintaining separate stylesheets, writing messy override classes, or doing gymnastics with Sass variables.
Thankfully, native CSS gives us a much better way to handle this: CSS custom properties.

Before we jump into how we'll use them to run a multi-brand setup, let’s do a term definition. Depending on who you ask on the team, you’ll hear these called CSS custom properties, CSS variables, or CSS tokens. Most of the time, we’re talking about the exact same line of code, so it really doesn't matter which name you use in casual conversation. Still, knowing the slight differences makes it way easier to talk about how our styling system actually works:

• **CSS Custom Properties** is the official, by-the-book W3C name. Unlike Sass variables that disappear when your code compiles, custom properties are real CSS properties. They live in the browser, cascade down the DOM, and can be updated on the fly.
• **CSS Variables** is just the casual nickname developers use because they act like variables (--brand-primary: #0055ff;). Under the hood, they are the exact same thing as custom properties.
• **Tokens (or Design Tokens)** describes the job those values are doing. A token is a specific design decision—like a brand's primary button color, font size, or spacing. When we write those decisions in CSS, custom properties are just the tool we use to deliver them.

For the rest of this post, I’ll use custom properties when talking about how the browser handles the CSS, and tokens when talking about our actual brand decisions. Now that we're aligned on naming conventions, let's look at how we set these up to swap entire brand themes with a single attribute.

## Palettes grouping

Building an effective and scalable system of any kind requires specific rules or guidelines that must be followed every time. This creates consistency and the outcome is always predictable.

In the case of a multi-brand Drupal theme that is managed entirely by CSS custom properties, we also need patterns in how brand colors are named and categorized. These patterns is what makes brand context switching seamless and smooth.

For the purpose of this post, we are going to use a color palette that is shared by two brands and we will later add a third brand with an entirely new palette.

Our palette is broken down in primary, accents, and neutral/gray colors. Each group is made up of four colors. This is one of those patterns I was referring to, groups of colors with the same number of items. This will allow us to define a naming system that can be applied to current and new brands.

## A multi-tier architecture

With our palette broken down into primary, accents, and neutral colors, we will begin building a multi-tier architecture which introduces a hierarchy in how tokens are defined and consumed.
The multi-tier system is more of a guideline rather than a hard rule. Depending on your project requirements, the number of tiers may vary.

### Tier 1: Primitive tokens

Primitive tokens are the lowest level tokens in the pipeline and are never directly accessed in the theming process. Primitive tokens don't have a role or specific rules attached to them. However, starting with a good naming convention can simplify how future colors or brands are integrated into the system.

The examples below show primitive tokens as the first tier of our system and grouped as described earlier.

**Primary**

```css
--blue-100: #D9E8F8;
--blue-300: #0F7AD9;
--blue-500: #0C5FA9;
--blue-700: #073762;
```

**Accents**

```css
--gold-100: #FBE8BE;
--gold-300: #F8D27E;
--gold-500: #F4B529;
--gold-700: #DBA224;
```

**Neutrals**

```css
--gray-100: #ececec;
--gray-300: #b4b4b4;
--gray-500: #696969;
--gray-700: #444444;
```

The tokens above use a specific naming convention that combines the natural color name followed by a numeric value which defines the shade of the color. The lower the number, the lighter the shade. The numeric value is a common convention on most design system because it creates a pattern we can rely on later on. It also makes it easier to assign names to the tokens if your palette has more than four colors per group.

### Tier 2: Canonical tokens

The next tier of tokens is **Canonical**. Canonical tokens, as their name suggests, provide more meaning which make it easier to be referenced by components and theme elements in general.

A general rule for token tiers is that they should only reach one level up for their value. As you can see from the canonical tokens below, their values come from the primitive ones. We will try to stay true to this rule but in some cases exceptions would need to be made. More on this later.

```css
:root {
  --color-primary-subtle:   var(--blue-100);
  --color-primary-soft:     var(--blue-300);
  --color-primary-base:     var(--blue-500);
  --color-primary-strong:   var(--blue-700);

  --color-accent-subtle:    var(--gold-100);
  --color-accent-soft:      var(--gold-300);
  --color-accent-base:      var(--gold-500);
  --color-accent-strong:    var(--gold-700);

  --color-neutral-subtle:   var(--gray-100);
  --color-neutral-soft:     var(--gray-300);
  --color-neutral-base:     var(--gray-500);
  --color-neutral-strong:   var(--gray-700);
}
```

The tokens above defines a new pattern that will carry all of our context switching logic. We are using four ramps on one scale: subtle soft base strong.

Canonical tokens are declared on `:root`, not on a theme selector. This makes them available globally and can be accessed from anywhere during our theming process. They are brand facts rather than theme decision.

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
