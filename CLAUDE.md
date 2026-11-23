# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal blog (mariohernandez.io) built with Eleventy 3.x, Nunjucks, and PostCSS, and deployed on Netlify. Node version is in `.nvmrc`. There is no test suite.

## Commands

```bash
npm start              # Eleventy dev server with live reload (http://localhost:8080)
npm run watch:css      # PostCSS watcher; run in a second terminal alongside npm start
npm run compile:css    # One-off CSS build to dist/css/styles.css
npm run production     # CSS + Eleventy + Pagefind index (what Netlify runs)
npm run search         # Serve dist/ with Pagefind (run after production build)
npm run lint           # Biome check (only src/js/**/*.js and src/css/**/*.css)
```

## Architecture notes that span multiple files

**CSS is inlined from the build output, not linked.** `src/css/styles.css` `@import`s every partial (base → utilities → layout → components, with `callout` last on purpose so it overrides). PostCSS (`postcss.config.mjs`) writes it to `dist/css/styles.css`. `src/_includes/layouts/base.html` then does `{% include '../../../dist/css/styles.css' %}` and pipes that through the `postcss` Nunjucks filter (autoprefixer + cssnano) into a `<style>` tag. As a result:
- CSS must be compiled **before** Eleventy runs, or the include fails or serves stale styles. `npm run production` handles the order. During development, keep `watch:css` running.
- A new CSS partial has to be added to the `@import` list in `styles.css`.

**JS is inlined too.** `base.html` includes `src/js/scripts.js` raw and minifies it with the `jsmin` (Terser) filter. `.eleventy.js` also sets up an esbuild extension for `scripts.js`, and `src/js` is passthrough-copied. The inline path is the one the pages actually use.

**Blog posts** live in `src/blog/*.md`. `src/blog/blog.json` assigns `layouts/post.html` and the permalink `blog/{{ title | slug }}/`, so **changing a post's title changes its URL**. When that happens, add a 301 redirect in `netlify.toml`. Markdown is rendered with Nunjucks (`markdownTemplateEngine: 'njk'`), so shortcodes such as `{% codepen "url" %}` and `{% baseline 'feature-id' %}` work inside posts. markdown-it-attrs lets you put classes on elements, e.g. `![alt](/images/x.webp){.body-image .body-image--left}`. Post frontmatter fields are documented in README.md ("Blog Post Frontmatter").

**Collections** (`.eleventy.js`):
- `blog` and `featuredPost` are sorted by `sortByDisplayOrder` (`src/_11ty/utils/`) using a `displayOrder` field. No post currently sets that field.
- The `draft` frontmatter field is not read by any template or collection. Setting `draft: true` does **not** hide a post. To exclude one, use `eleventyExcludeFromCollections: true`.
- `seriesCollections` (`src/_11ty/collections/seriesCollections.js`) groups every item that has `series.slug` and sorts them by `series.order`. It attaches a series landing template from `src/content/series/` whose filename matches the slug. Each landing page there (e.g. `storybook.html`) sets its own permalink to `/series/<slug>/` and renders `seriesLogic.html`. `series.11tydata.js` defaults that folder to `permalink: false`. To add a series, create `src/content/series/<slug>.html` and give posts a matching `series.slug`.

**Images**: the eleventy-img transform plugin converts every `<img>` in the output to WebP at its original width. Source images live in `src/images/` (heroes, `thumbs/`, `blog-images/`) and are also passthrough-copied.

**Production-only behavior**: HTML minification (the `htmlmin` transform) and Pagefind indexing. Search only works after `npm run production`.

## Conventions

- CSS uses BEM (`block__element--modifier`) and PostCSS nesting. Custom media queries are preserved (`@custom-media` is allowed in Biome).
- Biome formatting: 2-space indent, 80-column lines, single quotes, semicolons.
- The `button` macro is at `src/_includes/components/button/button.njk`. Its signature is `button(text, href, type, variant, attrs)`. It renders an `<a>` when `href` is given and a `<button>` otherwise. `attrs` is an object whose `class` is merged with `btn btn-<variant>`. The text is escaped by default, and `target: '_blank'` adds `rel="noopener noreferrer"` automatically.
- `.eleventyignore` excludes `src/**/*.js` so that JS files don't show up as pages or in the sitemap.
