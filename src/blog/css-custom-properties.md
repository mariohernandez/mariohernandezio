---
date: "2027-01-04"
tags: ['css', 'css custom properties']
title: "Multi-Brand Theming with CSS Custom Properties - a series"
subtitle: "How to built a basic design system to do all the heavy lifting in your multi-brand theme."
summary: "Series: Building a scalable design system as part of your Drupal theme leveraging CSS Custom Properties"
featured: false
draft: true
series:
  slug: "css-custom-properties"
  order: 1
featuredImage: "/images/frames.webp"
featuredImageAlt: "Four black wall arts on brown wall"
imageThumb: "/images/thumbs/frames.webp"
featuredImageCredit: "Leonardo Yip"
featuredImageCreditUrl: "https://unsplash.com/@yipleonardo"
eleventyExcludeFromCollections: true
---
The continuous evolution of CSS in recent years has open the doors to new posibilities for building front-end interfaces that previously required JavaScript or some kind of preprocessor like Sass.

But modern CSS alone is not the solution to solve today's web development demands. For example, supporting multiple brands in a single codebase is one of the fastest ways for CSS to get out of hand, modern or not. It takes more than code to build a system that is smart, scalable, and self reacting to brand context switching. We will go over the planning of such system shortly. As for the coding part, we will be heavy relying on CSS custom properties.

Before we jump into how we'll use CSS custom properties to run a multi-brand setup, let’s do a quick review of the different names used for custom properties and when it makes sense to use one name over the other. Depending on who you ask on your team, you’ll hear these called CSS custom properties, CSS variables, or CSS tokens. Most of the time, we’re talking about the exact same line of code, so it really doesn't matter which name you use in casual conversation. Still, knowing the slight differences makes it way easier to talk about how our styling system actually works:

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

## Brand switching mechanism

You may be familiar with color mode switching on websites to activate a dark or light mode. Our brand will work similarly, but we will be using a data attribute to activate each brand. We'll get deeper into this later in the series, but here's how the data attribute will look:

```html
<html data-brand="azul"> ... </html>

<html data-brand="gonzi"> ... </html>

<html data-brand="marley"> ... </html>
```

The value of the `data-brand` attribute determines how the CSS custom properties we engineer will react. The beauty of this system is that the custom properties themselves don't change, only their value.

We are not going to implement a dark/light mode because within our different brands, a page may contain dark and/or light sections and we will build a system where both can co-exist.

## Color management planning

The way colors are managed on your project can make or break your website(s). This may not be obvious at project launch, but six or twelve months later when color changes begin appear. Color management is one of those things that feels fine when you’re flying through a build, and only reveals its problems when something needs to change.

In this blog series we will implement a multi-tier approach to not only manage colors but to ensure the CSS token pipeline is easy to maintain and scales.

### Grouping colors

Just about all design systems organized their color palettes in groups that vary at each phase of the implementation. For example, the start of the design system process focuses on qualifying colors into their most basic attribute, color family. **Image 1** below groups colors into Blue, Gold, and Gray.

![Color swatches grouped in Blue, Gold, and Gray](../images/blog-images/1-color-palette-color-family.webp){.body-image--wide}

Image 1: Color swatches grouped in Blue, Gold, and Neutrals. Six color shades per group.{.caption}

You may already know but even [Tailwind CSS](https://tailwindcss.com/docs/colors){target="_blank" rel="noopener noreferrer"}, uses the same grouping approach we used above.

Categorizing colors by their color family is only the first step to building a branding system, but they will not be the names the system will use when switching brands. As you will see later in this series, the actual colors or color names become irrelevant when managing multiple brands with CSS custom properties.

Using Blue, Gold, or Gray for dealing with multiple brands is not a practical nor a recommended method, it does not scale. A better way is to use a color-agnostic approach. For example, we will assume Blue is the brand's primary color while Gold is either a secondary or accent color. Gray will have the role of neutrals for things like text color, borders, backgrounds, etc. See **Image 2**.

![Primary, Accents, and Neutrals color groups using the same swatches as the first image](../images/blog-images/2-color-palette-group-role.webp){.body-image--wide}

Image 2: Color groups now usePrimary, Accents, and Neutrals.{.caption}

When working with a single brand theme your brand colors can be more flexible, but it is always a good practice to use semantic and scalable naming conventions. In a a multi-brand theme however, a scalable naming convention is a must. It makes a big difference as new brand palettes are introduced to the system.

## A multi-tier CSS architecture

With our palette broken down into primary, accent, and neutral colors, we will begin building a multi-tier architecture which introduces a hierarchy in how tokens are declared and consumed.

The plan is to break tokens down into:

- **Primitives**,
- **Canonicals**,
- **Semantics**,
- **Theme**,
- and **Private** component tokens.

The multi-tier system is more of a guideline rather than a hard rule. Depending on your project requirements or your personal preference, the number of tiers may vary.

## Tier 1: Primitive tokens

Primitive tokens are the raw brand colors in a palette. They can be defined in the color format of your choice (HEX, HSL, RGB, OKLCH, etc.). They have no role nor meaning - just the colors our brand owns.

Primitive token names are mostly based on their natural color name (blue, red, green, yellow, etc.), but this is also a good opportunity to start defining patterns that can be easily adopted by future colors or brands.

```css
:root {
  /* Blue */
  --color-blue-50:  #f0f7ff;
  --color-blue-100: #d3e8fd;
  --color-blue-300: #2e77b8;
  --color-blue-500: #03538c;
  --color-blue-700: #023255;

  /* Gold */
  --color-gold-50:  #fef9e7;
  --color-gold-100: #faebb7;
  --color-gold-300: #fad980;
  --color-gold-500: #fdbb21;
  --color-gold-700: #875903;

  /* Gray */
  --color-gray-50:  #f2f2f2;
  --color-gray-100: #cccccc;
  --color-gray-300: #999999;
  --color-gray-500: #666666;
  --color-gray-700: #474747;
}
```

Primitive tokens are the only kind with no `var()` in them. They are declared on `:root{...}` and never directly referenced by a component.

Using the native color name as the base for the custom property, followed by a scalable numeric value creates a pattern we can reporpuse with future colors.
Every color in the palette include 5 steps, with 50 being the lightest, and 700 being the darkest. **Image 3** shows our original palette with the newly assigned primitive token names.

![Color swatches with respective CSS custom property names using scale from 50 - 700](../images/blog-images/css-3-primitive-colors.webp){.body-image--wide}

Image 3: Color palette with assigned primitive CSS custom properties scaling from 50 through 700.{.caption}

The color step scale provides advantages during the theming process including:

* Visual and mental understanding of colors and their shades by simply looking at whether the color step value is low (light), or high (dark).
* Linear color transition across groups: Brand azul's `--color-blue-500` transitions directly into Brand Gonzi's `--xxxx-500` (xxxx can be any color in a new brand). This can be done because we will ensure new colors follow the same naming and stepping color conventions. This will become more clear when we begin switching brands without changing any code.

## Tier 2: Canonical tokens

The next tier of tokens is **Canonical**. Canonical tokens, as the name suggests, provide more meaning which make it easier to be referenced by components and theme elements in general.

Much like Primitive tokens, Canonical ones are also declared on `:root{...}` not a selector. They are brand facts rather than theme decisions - so a missing `data-brand` attribute can never take the color system down with it.

```css
:root {
  --color-primary-subtle:   var(--color-blue-50);
  --color-primary-soft:     var(--color-blue-100);
  --color-primary-muted:    var(--color-blue-300);
  --color-primary-base:     var(--color-blue-500);
  --color-primary-strong:   var(--color-blue-700);

  --color-accent-subtle:    var(--color-gold-50);
  --color-accent-soft:      var(--color-gold-100);
  --color-accent-muted:     var(--color-gold-300);
  --color-accent-base:      var(--color-gold-500);
  --color-accent-strong:    var(--color-gold-700);

  --color-neutral-subtle:   var(--color-gray-50);
  --color-neutral-soft:     var(--color-gray-100);
  --color-neutral-muted:    var(--color-gray-300);
  --color-neutral-base:     var(--color-gray-500);
  --color-neutral-strong:   var(--color-gray-700);
}
```

Canonical tokens use five ramps on one scale: subtle soft muted base strong. They only consume primitive tokens. In fact, as a general rule, each token tier only reaches up one level. We'll see more of this rule in later examples.

**Image 4** shows canonical tokens assigned to each of our colors.

![Color swatches with respective CSS custom property names using scale from 50 - 700](../images/blog-images/css-4-color-palette-semantic.webp)

Image 4: Canonical color names usiing primitive tokens as their value.{.caption}

We're starting to build a system that builds up with each tier. In the next post of this series we will continue defining the multi-tier architecture by moving into shared roles and theme tokens.
