// =============================================================================
// ELEVENTY CONFIGURATION
// =============================================================================

// =============================================================================
// DEPENDENCIES & UTILITIES
// =============================================================================

const { execFileSync } = require('node:child_process');

// Core Eleventy plugins
const { eleventyImageTransformPlugin } = require("@11ty/eleventy-img");
const { rssPlugin } = require('@11ty/eleventy-plugin-rss');
const syntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");

// Custom utilities and filters
const sortByDisplayOrder = require('./src/_11ty/utils/sort-by-display-order.js');
const dateFilter = require('./src/_11ty/filters/date-filter.js');
const w3DateFilter = require('./src/_11ty/filters/w3-date-filter.js');
const slugify = require("slugify");

// Build tools
const { minify } = require("terser");
const esbuild = require('esbuild');

// Markdown processing
const markdownIt = require('markdown-it');
const markdownItAttrs = require('markdown-it-attrs');
const markdownItFootnote = require("markdown-it-footnote");
const markdownItAnchor = require('markdown-it-anchor');

// CSS processing
const postCss = require('postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');

// =============================================================================
// CONSTANTS & CONFIGURATION
// =============================================================================

const isProduction = process.env.NODE_ENV === 'production';

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

// PostCSS filter for processing CSS
const postcssFilter = (cssCode, done) => {
  postCss([autoprefixer(), cssnano({ preset: 'default' })])
    .process(cssCode, {
      from: './src/css/styles.css'
    })
    .then(
      (r) => done(null, r.css),
      (e) => done(e, null)
    );
};

// =============================================================================
// *** MAIN CONFIGURATION ***
// =============================================================================

module.exports = function(eleventyConfig) {
  // ===========================================================================
  // BASELINE-STATUS: Embed baseline status for any given element..
  // ===========================================================================
  eleventyConfig.addShortcode("baseline", function(featureId) {
    // This shortcode ensures the CDN script is added only once per page.
    // Usage: {% baseline 'details' %}
    let script = '';
    if (!this.page.baselineScriptAdded) {
      this.page.baselineScriptAdded = true;
      script = '<script type="module" src="https://unpkg.com/baseline-status"></script>';
    }
    return `${script}<baseline-status featureId="${featureId}"></baseline-status>`;
  });

  // ===========================================================================
  // SLUGIFY CONFIGURATION to customize urls.
  // ===========================================================================
  eleventyConfig.addFilter("slug", (str) => {
    if (!str) {
      return;
    }
    return slugify(str, {
      lower: true,    // convert to lowercase
      strict: true,   // remove all safe special characters
      remove: /["'.]/g, // regex to explicitly remove characters like quotes or dots
    });
  });

  // ===========================================================================
  // MARKDOWN CONFIGURATION
  // ===========================================================================

  const markdownItOptions = {
    html: true,
    breaks: true,
    linkify: true
  };

  const markdownItAnchorOptions = {
    level: [1, 2, 3], // Only apply anchors to h1, h2, and h3 tags
    permalink: markdownItAnchor.permalink.headerLink({
      safariReaderFix: true,
      class: 'heading-anchor'
    }),
  };

  const markdownLib = markdownIt(markdownItOptions)
    .use(markdownItAttrs)
    .use(markdownItFootnote)
    .use(markdownItAnchor, markdownItAnchorOptions);

  eleventyConfig.setLibrary('md', markdownLib);

  // Render inline markdown (e.g. front matter strings) without a wrapping <p>.
  eleventyConfig.addFilter('mdInline', (str) => markdownLib.renderInline(str || ''));

  // ===========================================================================
  // PLUGINS
  // ===========================================================================

  // Image processing
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp"],
    widths: ["auto"],
    // Lazy load by default. Above-the-fold images opt out with loading="eager".
    htmlOptions: {
      imgAttributes: { loading: "lazy" }
    }
  });

  // Syntax highlighting for code blocks
  eleventyConfig.addPlugin(syntaxHighlight, {
    alwaysWrapLineHighlights: true
  });

  // RSS feed generation
  eleventyConfig.addPlugin(rssPlugin);

  // ===========================================================================
  // TEMPLATE FORMATS & EXTENSIONS
  // ===========================================================================

  // Process JS files with esbuild
  eleventyConfig.addTemplateFormats('js');
  eleventyConfig.addExtension('js', {
    outputFileExtension: 'js',
    compile: async (content, path) => {
      if (path !== './src/js/scripts.js') {
        return;
      }

      return async () => {
        let output = await esbuild.build({
          target: 'es2020',
          entryPoints: [path],
          minify: true,
          bundle: true,
          write: false,
        });

        return output.outputFiles[0].text;
      }
    }
  });

  // ===========================================================================
  // FILTERS & SHORTCODES
  // ===========================================================================

  // Embed CodePen Shortcode
  // Usage in .md: {% codepen "https://codepen.io/mariohernandez/pen/jErEPoj" %}
  eleventyConfig.addShortcode("codepen", (url, height = 560) => {
    // Extracts the slug from a URL like codepen.io
    const parts = url.split('/');
    const user = parts[3];
    const slug = parts[parts.length - 1];

    return `<p class="codepen" data-height="${height}" data-default-tab="result" data-slug-hash="${slug}" data-user="${user}" data-preview="true">
    <span>See the Pen <a href="${url}">by Mario Hernandez</a> (<a href="https://codepen.io/mariohernandez">@mariohernandez</a>)
    on <a href="https://codepen.io">CodePen</a>.</span></p>
    <script async src="https://cpwebassets.codepen.io/assets/embed/ei.js"></script>`;
  });

  // Date filters
  eleventyConfig.addFilter('dateFilter', dateFilter);
  eleventyConfig.addFilter('w3DateFilter', w3DateFilter);

  // JS minification filter
  eleventyConfig.addNunjucksAsyncFilter("jsmin", async function (code, callback) {
    try {
      const minified = await minify(code);
      callback(null, minified.code);
    } catch (err) {
      console.error("Terser error: ", err);
      callback(null, code); // Fail gracefully
    }
  });

  // ===========================================================================
  // LOCAL SEARCH
  // `npm start` clears dist, so build the Pagefind index after the first build.
  // Production builds its own index in the `production` npm script.
  // ===========================================================================
  let searchIndexed = false;
  eleventyConfig.on('eleventy.after', ({ directories, runMode }) => {
    if (runMode !== 'serve' || searchIndexed) {
      return;
    }
    searchIndexed = true;
    try {
      execFileSync('npx', ['-y', 'pagefind', '--site', directories.output], {
        stdio: ['ignore', 'ignore', 'inherit'],
      });
    } catch (err) {
      console.error('Pagefind indexing failed, local search is unavailable:', err.message);
    }
  });

  // ===========================================================================
  // DRAFTS
  // Posts with `draft: true` are built locally but skipped in production.
  // ===========================================================================
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft && isProduction) {
      return false;
    }
  });

  // ===========================================================================
  // PRODUCTION OPTIMIZATIONS
  // HTML minification transform.
  // ===========================================================================
  if (isProduction) {
    eleventyConfig.addTransform("htmlmin", async function(content, outputPath) {
      // Only minify HTML output
      if (outputPath && outputPath.endsWith(".html")) {
        // html-minifier-next v9+ is ESM-only, so load it via dynamic import.
        const { minify } = await import("html-minifier-next");
        let minified = await minify(content, {
          useShortDoctype: true,
          removeComments: true,
          collapseWhitespace: true,
          // Add other options as needed
        });
        return minified;
      }
      return content;
    });
  }

  // PostCSS filter
  eleventyConfig.addNunjucksAsyncFilter('postcss', postcssFilter);

  // Shortcode for current year
  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  // ===========================================================================
  // COLLECTIONS
  // ===========================================================================

  // Blog posts collection
  eleventyConfig.addCollection('blog', collection => {
    return sortByDisplayOrder(collection.getFilteredByGlob('./src/blog/*.md'));
  });

  // Featured posts collection
  eleventyConfig.addCollection('featuredPost', collection => {
    return sortByDisplayOrder(collection.getFilteredByGlob('./src/blog/*.md')).filter(
      x => x.data.featured
    );
  });

  // Series collections
  eleventyConfig.addCollection(
    'seriesCollections',
    require('./src/_11ty/collections/seriesCollections.js')
  );

  // ===========================================================================
  // PASSTHROUGH COPIES & WATCH SETTINGS
  // ===========================================================================

  // Copy static assets
  eleventyConfig.addPassthroughCopy("./src/js");
  eleventyConfig.addPassthroughCopy("./src/images");
  eleventyConfig.addPassthroughCopy("./src/manifest.json");

  // Watch targets
  eleventyConfig.addWatchTarget("./src/css/");

  // Watch ignores
  eleventyConfig.watchIgnores.add("README.md");

  // Build settings
  eleventyConfig.setWatchJavaScriptDependencies(false);
  eleventyConfig.setUseGitIgnore(false);

  // ===========================================================================
  // CONFIGURATION RETURN
  // ===========================================================================

  return {
    markdownTemplateEngine: 'njk',
    dataTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
    templateFormats: ["md", "njk", "html"],
    dir: {
      input: 'src',
      output: 'dist'
    }
  };
};
