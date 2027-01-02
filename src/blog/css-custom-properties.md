---
date: "2027-01-04"
tags: ['css', 'css custom properties']
title: "Multi-Brand Theming with CSS Custom Properties - a series"
subtitle: "How to built a basic design system that can do all the heavy lifting for your multi-brand theme."
series:
  slug: "css-custom-properties"
  order: 1
eleventyExcludeFromCollections: true
featured: false
draft: true
featuredImage: "/images/frames.webp"
featuredImageAlt: "Four black wall arts on brown wall"
imageThumb: "/images/thumbs/frames.webp"
featuredImageCredit: "Leonardo Yip"
featuredImageCreditUrl: "https://unsplash.com/@yipleonardo"
summary: "Series: Building a scalable design system as part of your Drupal theme leveraging CSS Custom Properties"
---
The continuous evolution of CSS in recent years has open all kinds of posibilities for building front-end interfaces that previously required a preprocessor such as Sass, Less, and others.

But modern CSS alone is not an automatic solution to solve today's web development demands. For example, supporting multiple brands in a single codebase is one of the fastest ways for CSS to get out of hand, modern or not. In the past, handling different brand identities usually meant maintaining separate stylesheets, writing messy override classes, or doing gymnastics with Sass variables. Thankfully, native CSS gives us a much better way to handle this: CSS custom properties.

Before we jump into how we'll use CSS custom properties to run a multi-brand setup, let’s do a quick review of the different names used for custom properties and when it makes sense to use one name over the other. Depending on who you ask on the team, you’ll hear these called CSS custom properties, CSS variables, or CSS tokens. Most of the time, we’re talking about the exact same line of code, so it really doesn't matter which name you use in casual conversation. Still, knowing the slight differences makes it way easier to talk about how our styling system actually works:

• **CSS Custom Properties** is the official, by-the-book W3C name. Unlike Sass variables that disappear when your code compiles, custom properties are real CSS properties. They live in the browser, cascade down the DOM, and can be updated on the fly.
• **CSS Variables** is just the casual nickname developers use because they act like variables. Under the hood, they are the exact same thing as custom properties.

```css
.card {
  --border-color: #0055ff;

  border: 1px solid var(--border-color);
  ...
}
```

• **Tokens (or Design Tokens)** describes the job those values are doing. A token is a specific design decision—like a brand's primary button color, font size, or spacing. When we write those decisions in CSS, custom properties are just the tool we use to deliver them.

For the rest of this post, I’ll use custom properties when talking about how the browser handles the CSS, and tokens when talking about our actual brand decisions.

We'll come back to CSS Custom Properties shortly, but first I want to focus on brand colors and how they will be managed on our demo project to achieve the automated and scalable brand-switching system we are after.

## Brand context mechanism

You may be familiar with color mode switching on website to activate a dark or light mode. Our brand will work similarly, but we will be using a data attribute to activate each brand. We'll get deeper into this later in the series, but here's how the data attribute will look:

```html
<html data-brand="brand-A"> ... </html>

<html data-brand="brand-B"> ... </html>

<html data-brand="brand-C"> ... </html>
```

The value of the `data-brand` attribute is the mechanism used to manage the values our CSS custom properties use. The beauty of this system is that the custom properties themselves don't change, only their value.

We are not going to implement a dark/light mode because within our brand, a page may contain dark and/or light sections and we will build a system where both can co-exist.

With this teaser, we can now switch to brand colors and begin the prep work to build the kind of foundation our system will rely on.

## Colors grouping

Just about all design systems organized their color palettes in groups that vary at each phase of the implementation. For example, the start of the design system process focuses on qualifying colors into their most basic attribute, color family. **Image 1** below groups colors into Blues, Golds, and Grays.

![Color swatches grouped in Blues, Golds, and Grays](../images/blog-images/css-1-colors-family.webp){.body-image--wide}

Image 1: Color swatches grouped in Blues, Golds, and Neutrals. Six color shades per group.{.caption}

Categorizing colors by their color family is the first step to building a branding system, but they will not be the names the system will use when switching brands. As you will see later in this series, the actual colors or color names become irrelevant when dealing with multiple brands.

Using Blues, Golds, or Grays for dealing with multiple brands is not a practical not a recommended method, it does not scale. A better way is to use a color-agnostic approach. For example, we will assume Blue is the brand's primary color while Gold is either a secondary or accent color. Gray will have the role of neutrals for things like text color, borders, backgrounds, etc. See **Image 2**.

![Primary, Accents, and Neutrals color groups using the same swatches as the first image](../images/blog-images/css-2-color-group-roles.webp){.body-image--wide}

Image 2: Color groups now usePrimary, Accents, and Neutrals.{.caption}

When working with a single brand theme your brand colors can be more flexible, but it is always a good practice to use semantic and scalable naming conventions as they are easier to manage.

In a a multi-brand theme however, a scalable naming convention is a must. It makes a big difference as new brand palettes are introduced to the system.

## A multi-tier architecture

With our palette broken down into primary, accent, and neutral colors, we will begin building a multi-tier architecture which introduces a hierarchy in how tokens are declared and consumed.

The plan is to break tokens down into:

- **Primitives**,
- **Canonicals**,
- **Semantics**,
- **Theme**,
- and **Private** component tokens.

The multi-tier system is more of a guideline rather than a hard rule. Depending on your project requirements or your personal preference, the number of tiers may vary.

### Tier 1: Primitive tokens

Primitive tokens are the raw brand colors in a palette. They can be defined in the color format of your choice (HEX, HSL, RGB, OKLCH, etc.). They have no role nor meaning - just the colors our brand owns.

Primitive token names are mostly based on their natural color name (blue, red, green, yellow, etc.), but this is also a good opportunity to start defining patterns that can be easily adopted by future colors or brands. Native color names alone are not good enough. Let's see how we can improve this step.

```css
:root {
  /* Blues */
  --blue-50:  #f0f7ff;
  --blue-100: #d3e8fd;
  --blue-300: #2e77b8;
  --blue-500: #03538c;
  --blue-700: #023255;

  /* Golds */
  --gold-50:  #fef9e7;
  --gold-100: #faebb7;
  --gold-300: #fad980;
  --gold-500: #fdbb21;
  --gold-700: #875903;

  /* Grays */
  --gray-50:  #f2f2f2;
  --gray-100: #cccccc;
  --gray-300: #999999;
  --gray-500: #666666;
  --gray-700: #474747;
}
```

Primitive tokens are the only kind with no `var()` in them. They are declared on `:root{...}` and never directly referenced by a component.

Using the native color name as the base for the custom property, followed by a scalable numeric value creates a pattern we can reporpuse with future colors.
The numeric value represents the color shade within a palette. The lower the value, the lighter the shade. **Image 3** shows our original palette with the newly assigned primitive token names.

![Color swatches with respective CSS custom property names using scale from 50 - 700](../images/blog-images/css-3-primitive-colors.webp){.body-image--wide}

Image 3: Color palette with assigned primitive CSS custom properties scaling from 50 through 700.{.caption}

The color shade scale provides advantages during the theming process we can count on such as:

* Visual and mental understanding of colors and their shades by simply looking at whether the numeric value is low (50), or high (700).
* Linear color transition across groups: Brand A blue-500 becomes Brand B xx-500 (xx can be any color in a new brand). This can be done because we will ensure new colors follow the same naming and shading color assignments. This will become more clear when we begin switching brands without changing any code.

### Tier 2: Canonical tokens

The next tier of tokens is **Canonical**. Canonical tokens, as their name suggests, provide more meaning which make it easier to be referenced by components and theme elements in general.

Like Primitive tokens, Canonical are also declared on `:root{...}` not a selector. They are brand facts rather than theme decisions - so a missing `data-brand` attribute can never take the color system down with it.

```css
:root {
  --color-primary-subtle:   var(--blue-50);
  --color-primary-soft:     var(--blue-100);
  --color-primary-muted:    var(--blue-300);
  --color-primary-base:     var(--blue-500);
  --color-primary-strong:   var(--blue-700);

  --color-accent-subtle:    var(--gold-50);
  --color-accent-soft:      var(--gold-100);
  --color-accent-muted:     var(--gold-300);
  --color-accent-base:      var(--gold-500);
  --color-accent-strong:    var(--gold-700);

  --color-neutral-subtle:   var(--gray-50);
  --color-neutral-soft:     var(--gray-100);
  --color-neutral-muted:    var(--gray-300);
  --color-neutral-base:     var(--gray-500);
  --color-neutral-strong:   var(--gray-700);
}
```

Canonical tokens use five ramps on one scale: subtle soft muted base strong. You can experiment with other scales that may make more sense to you.

Whichever scale you end up with, the goal is to convey clear and easy to identify color levels. These levels should also be easy to adap to future palettes. **Image 4** shows canonical names assigned to each of our colors.

![Color swatches with respective CSS custom property names using scale from 50 - 700](../images/blog-images/css-4-color-palette-semantic.webp)

Image 4: Canonical color names usiing primitive tokens as their value.{.caption}

We're starting to build a system that builds up from earlier goal and prepares the base for our ultimate goal, managing brands with the least amount of code modification on components or theme styles.

In the next post of this series we will continue defining the multi-tier architecture by moving into shared roles and theme tokens.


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
