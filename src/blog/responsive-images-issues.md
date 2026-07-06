---
date: "2026-07-06"
title: "Two Drupal core issues in responsive images you may be experiencing and not know it"
subtitle: "Explaining and patching two issues in Drupal core that could affect how your responsive images render."
slug: responsive-images-core-issues
series:
  slug: "responsive-images"
  order: 8
tags: ['responsive images', 'drupal']
draft: false
featured: true
featuredImage: "/images/heroes/holding-tablet.webp"
featuredImageAlt: "Hand under low light holding tablet displaying unsplash images"
imageThumb: "/images/thumbs/holding-tablet-thumb.webp"
featuredImageCredit: "Egor Komarov"
featuredImageCreditUrl: "https://unsplash.com/@egorkomarov"
summary: "Making sense of two bugs with responsive images that could create visual and functional havoc in your Drupal site."
---

In early 2025 I noticed an odd behavior with how responsive images were rendering in my Drupal site. This was a Drupal 10.4 site and the configuration I set was being ignored causing images to render smaller than expected.

I have worked with responsive images for many years and have written a 7-part blog series about them, and have never ran into this issue until now.

**Note**: The issues described in this post do not affect the `<picture>` element. They are only present when using the `srcset` & `sizes` attributes of the `<img>` tag.{.callout}

After some debugging and testing, I noticed the image rendering issue was directly related to the fallback image style used in the responsive images UI. The original purpose of the fallback image is to be used in the event the browser does not support responsive images. As of the date of this post, the browser support for `srcset`, `sizes`, and `<picture>` is at about 97%, which pretty much means it is no longer an issue in almost all cases.

The **responsive_image** core module in Drupal started explicitly adding width and height attributes to the `<img>` tag from the fallback image's dimensions. This was a fix for an issue in Drupal core 10.1.x-dev, which was closed (fixed) on August 9, 2023.

![Comparison screenshot of small rendered image and large loaded image](/images/blog-images/fallback.webp){.body-image}

Rendering image at 325 x 217px (fallback image dimensions), but the loaded image is 2600 x 1733px.{.caption}

Additional research led me to [this Drupal.org issue](https://www.drupal.org/node/3377420){target="_blank" rel="noopener noreferrer"} which seems to be where things may have changed and resulted on the bug I was experiencing. After reading through the comments in the issue page [other issues](https://www.drupal.org/project/drupal/issues/3359421){target="_blank" rel="noopener noreferrer"} are referenced which are even older than `#3377420`, and go back to Drupal 10.1. On either case, I see the main reason for the new changes was to address a well-known issue when loading images, [Cumulative Layout Shift](https://web.dev/articles/cls){target="_blank" rel="noopener noreferrer"}.

## Cumulative Layout Shift

Cumulative Layout Shift, or CLS[^1], has been a problem for many years when rendering images or other media content. CLS refers to the shifting of layouts or content as pages with images or other media content load. If your Drupal site is rendering images small and then "jumping" to full size, your real-world users are experiencing layout shifts. This is not only a bad user experience for your visitors, but it also affects accessibility and SEO[^2] ranking.

While addressing CLS should be a priority, I don't think forcing the fallback image's dimensions into the rendered image is the way to go about it. I don't have the solution to this problem but a new promising technique has emerged that may just be the end to this long-lived problem. More on this later.

## The patch - a workaround

The original issue I referenced above gave me many clues to this bug. a critical clue for me was the original drupal issue where the functionality to use the fallback image's width and height was set. My solution in the way of a patch was to revert those changes and go back to the original state.

I created [issue:3516726](https://www.drupal.org/project/drupal/issues/3516726){target="_blank" rel="noopener noreferrer"} where I added a patch with corresponding tests.

The patch removes the logic that was forcing the fallback image's width and height into the rendered image thus letting the multiple sources/image style candidates be the criteria for the rendered image's dimensions, however, the core problem is not a Drupal problem, is about server-side and client-side processing of images.

Whether you use Drupal or any other software stack, the core source for the images issue is **data orchestration** between the server and the browser. The server has the raw data (the image file), but the browser cannot access it when it needs it most (during initial page parsing).

A fundamental gap is born from the time delay between parsing text and downloading binaries.

* **The Browser's Goal**: The browser reads the HTML document line by line. It wants to calculate the page layout immediately so it can show text to the user as fast as possible.
* **The Reality**: When the browser encounters an image tag, it only sees a string URL (e.g., src="photo.jpg"). It cannot instantly know what that binary file looks like.
* **The Gap**: The browser must pause, issue a secondary network request to fetch the image, and wait. Until that binary data arrives, the browser has zero visibility into the file's contents (i.e. dimensions).

### ... Another bug?

Would you believe it that after fixing the fallback image issue, I ran across  a second related bug? The second issue is very similar to the first one in that images render at a different size than expected. However, the cause of this issue is different; this time Drupal uses the dimensions of the last image style in the responsive image styles UI. The outcome is the same as the first issue because if the dimensions of the last image style are too small then the image would render much smaller than the expected size.

Take the example below: Say I want the image to be rendered at about 1040px when the viewport width reaches 1040px. Since the last image style in my configuration is only 500x500px, that's how big my image will be rendered because the width and height of my image will have 500 as their values.

![Responsive images UI highlighting image styles](/images/blog-images/imgstyle.webp){.body-image}

Responsive images UI highlighting multiple image styles{.caption}

### The second patch - kicking the can

Just like before, I filed [Issue:3523451](https://www.drupal.org/project/drupal/issues/3523451){target="_blank" rel="noopener noreferrer"} which effectively updates Drupal's logic but this is simply another workaround that does not address the core issue of images rendering.

## What to do?

1. Continue to use the fallback image
1. Organize image styles in the right order
1. Use the `<picture>` element
1. Try the patches in this post and see how things work for you
1. Look into the `sizes="auto"` technique discussed in the remaining of this post.

Understanding the server/client relation and why images rendering is still an issue, will allow you to proactively plan for a "solution" that works for your projects. Looking back, I don't need either of the patches I wrote because they are both doing the same thing Drupal core is already doing, assigning an arbitrary width and height to images in an effort to address CLS.

Knowing this, gives you a better context to determine an approach that might work good enough for your project based on its requirements. In my case, if I don't use either of the patches, I know I need to set my fallback images to a size that would satisfy the most common image rendering use cases in my project.

## The promise

In theory, the `srcset` and `sizes` attributes for the `<img>` tag were supposed to address all images problems, but as you may have learned in this post, they don't. However, they are still critical pieces of the equation and we need them because they offer many benefits.

A new and promising technique has evolved which I am really excited about. Before jumping into it, let's take a look at the current configuration of a typical image tag using `srcset` and `sizes`:

```php
<img
  srcset="image-small.jpg 300w, image-medium.jpg 800w, image-large.jpg 1200w"
  sizes="(min-width: 1200px) 1200px, (min-width: 760px) 800px, 100vw"
  src="image-medium.jpg"
  alt="A description of the image">
```

Notice the `srcset` attribute contains multiple image options/sources to satisfy any use case in this example. Also notice how each source includes a width (**w**) descriptor: `300w`, `800w`, etc. The **w** descriptor's job is to inform the browser how wide each image is. This is extremely important information for the browser.

The other also important piece of information for the browser is the `sizes` attribute. The value of `sizes` can be as simple as `100vw` which means 100% the viewport width, full width, or a more complex formula using a media query as shown in our example above to query the width of the viewport and conditionally serve the right image for the job.

## The Auto value in sizes

The following technique is a new attempt to addressing the gap between the server/client requests when rendering images. It is probably the most promising technique I've seen in years and several articles about it have been recently published including one from [Matt Marquis](https://piccalil.li/author/mat-marquis/){target="_blank" rel="noopener noreferrer"}, one of the funding members of the [Responsive Images Community Group](https://piccalil.li/blog/the-end-of-responsive-images/){target="_blank" rel="noopener noreferrer"} or RICG[^3]. I have been following and learning from Matt since the days when he first [introduced the picture element](https://alistapart.com/blog/post/bringing-responsive-images-to-browsers/){target="_blank" rel="noopener noreferrer"}, a ground-breaking development to manage responsive images.

Rather than repeating what Matt so perfectly has explained, I'd encourage you to read his article along with others I've shared in the resources section at the end of this post, for a complete description of the `sizes="auto"` approach.

As a teaser, I have updated the previous code snippet by including the `auto` value to the `sizes` attribute along with the previous value as a fallback. Take a look:

```php
<img
  srcset="image-small.jpg 300w, image-medium.jpg 800w, image-large.jpg 1200w"
  sizes="auto, (min-width: 1200px) 1200px, (min-width: 760px) 800px, 100vw"
  src="image-medium.jpg"
  alt="A description of the image">
```

As Matt Marquis perfectly puts it regarding the server/client letancy issue:
>the central issue with srcset/sizes was one of timing..."

and he continues by explaining why previous attempts to address this issue were put in place:
>...a browser makes decisions about image requests long before it has any information about the page’s layout, so we had to provide it with that layout information.

To be clear, although this is still the default behavior: If your markup includes an `<img>` tag, it will trigger a request long before any page layout information can be known - that is, unless the image uses the `loading="lazy"` attribute, a well-known standard for any image that appears outside of the user's viewport at the time the page first loads.

By using `loading="lazy"`, the image is now requested at the point the user interacts with it (user scrolls to display the image within the viewport), long after the browser has all the information it needs about the sizes of the rendered image thereby ensuring it meets the layout requirements and avoiding CLS.

### In closing

I feel we are at a point in time when we finally have a good handle on serving images the right way. I for one will be diving deep into `sizes="auto"` to see for myself the effects of this technique and whether this would address the bugs this post was written about. I shall report back.

#### Resources

* [The end of responsive images - Matt Marquis](https://piccalil.li/blog/the-end-of-responsive-images/)
* [Ending responsive images - Jason Grigsby](https://cloudfour.com/thinks/ending-responsive-images/)
* [Optimize Cumulative Layout Shift - web.dev](https://web.dev/articles/optimize-cls)

#### Footnotes{.eyebrow}

[^1]: Cumulative Layout Shift [CLS](https://web.dev/articles/cls){target="_blank" rel="noopener noreferrer"}, April 12, 2023.

[^2]: CLS is a confirmed, [direct ranking factor for Google](https://www.wixseoexpert.com/post/google-ranking-factors-the-complete-list-2026){target="_blank" rel="noopener noreferrer"}, November 19, 2025.

[^3]: Matt Marquis [The end of responsive images](https://piccalil.li/blog/the-end-of-responsive-images/){target="_blank" rel="noopener noreferrer"}, April 23, 2026.
