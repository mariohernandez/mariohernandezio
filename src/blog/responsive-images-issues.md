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
featured: false
featuredImage: "/images/heroes/holding-tablet.webp"
featuredImageAlt: "Hand under low light holding tablet displaying unsplash images"
imageThumb: "/images/thumbs/holding-tablet-thumb.webp"
featuredImageCredit: "Egor Komarov"
featuredImageCreditUrl: "https://unsplash.com/@egorkomarov"
summary: "Making sense of two bugs with responsive images that could create visual and functional havoc in your Drupal site."
---

In early 2025 I noticed an odd behavior with how responsive images were rendering in my Drupal site. This was a Drupal 10.4 site and the configuration I set was being ignored causing images to render smaller than expected.

I have worked with responsive images for many years and have written a 7-part blog series about them, and have never run into this issue until now.

**Note**: The issues described in this post do not affect the `<picture>` element. They are only present when using the `srcset` and `sizes` attributes of the `<img>` tag.{.callout}

After some debugging and testing, I noticed the image rendering issue was directly related to the fallback image style used in the responsive images UI. The original purpose of the fallback image is to be used in the event the browser does not support responsive images. As of the date of this post, the browser support for `srcset`, `sizes`, and `<picture>` is at about 97%, which pretty much means it is no longer an issue in almost all cases.

The **responsive_image** core module in Drupal started explicitly adding width and height attributes to the `<img>` tag from the fallback image's dimensions. This was a fix for an issue in Drupal core 10.1.x-dev, which was closed (fixed) on August 9, 2023.

![Comparison screenshot of small rendered image and large loaded image](/images/blog-images/fallback.webp){.body-image}

Rendering image at 325 x 217px (fallback image dimensions), but the loaded image is 2600 x 1733px.{.caption}

Additional research led me to Drupal.org [issue #3377420](https://www.drupal.org/node/3377420){target="_blank" rel="noopener noreferrer"} which seems to be where things may have changed and resulted in the bug I was experiencing. After reading through the comments in the issue page, [issue #3359421](https://www.drupal.org/project/drupal/issues/3359421){target="_blank" rel="noopener noreferrer"} was referenced which was even older than **#3377420**, and goes back to Drupal 10.1. In either case, I see the main reason for the new changes was to address a well-known issue when loading images, [Cumulative Layout Shift](https://web.dev/articles/cls){target="_blank" rel="noopener noreferrer"}.

## Cumulative Layout Shift

Cumulative Layout Shift, or CLS[^1], has been a problem for many years when rendering images or other media content. CLS refers to the shifting of layouts or content as pages with images or other media content load. If your Drupal site is rendering images small and then "jumping" to full size, your real-world users are experiencing layout shifts. This is not only a bad user experience for your visitors, but it also affects accessibility and SEO[^2] ranking.

While addressing CLS should be a priority, I don't think forcing the fallback image's dimensions into the rendered image is the way to go about it, but I do understand the community's intentions were in the right place. I just hoped this would have been a wider and more open process so developers had a better understanding of what was happening.

## The patch - a workaround

The original issue I referenced above gave me clues to correct the bug I was experiencing: revert the changes done in that issue by creating my own patch that I and others could use to resolve the issue and go back to the original state.

I created [Issue #3516726](https://www.drupal.org/project/drupal/issues/3516726){target="_blank" rel="noopener noreferrer"}, which removes the logic that was forcing the fallback image's width and height into the rendered image. Looking back I realize the problem was not the fact that the image's dimensions were those from the fallback image, but not having a better system for providing the rendered image with the correct dimensions during the page load process.

This is the real issue: **A timing gap between the server and client when network requests for image information are triggered by the browser**.

Whether you use Drupal or any other software stack, the **data orchestration** between the server and the browser experiences a delay. The server has the raw data (the image file), but the browser cannot access it when it needs it most (during initial page parsing).

* **The Browser's Goal**: The browser reads the HTML document line by line. It wants to calculate the page layout immediately so it can show text to the user as fast as possible.
* **The Reality**: When the browser encounters an image tag, it only sees a string URL (e.g., src="photo.jpg"). It cannot instantly know what that binary file looks like.
* **The Gap**: The browser must pause, issue a secondary network request to fetch the image, and wait. Until that binary data arrives, the browser has zero visibility into the file's contents (i.e. dimensions).

### A second patch?

The patch I wrote, while it prevented the fallback image dimensions from being used in my rendered images, didn't fix the issue. Instead, it directed it to the image style's dimensions I had configured as my responsive image styles bundle within Drupal's responsive image styles UI. You may be thinking: great, isn't that what the purpose of responsive image styles is? The answer is "yes", but there was a problem: The same "timing" issue described above. The browser still could not grab the proper image dimensions from the multiple image sources and pass it down to the rendered image, so Drupal again, trying to be helpful, this time was forcing the image dimensions from the last image style in my responsive image styles bundle (See the image below). The outcome is the same as the first issue because if the dimensions of the last image style are too small, the image renders smaller than the expected size.

![Responsive images UI highlighting image styles](/images/blog-images/imgstyle.webp){.body-image}

Responsive images UI highlighting multiple image styles{.caption}

In the image above, I have configured responsive images so when the viewport reaches 1040px or higher, the image should render at 1040px wide. However, since the dimensions of the last selected image style are 500px by 500px, that's the size in which my image will render. Same issue as before except now it originates from a different source.

### The second patch - kicking the can

Just like before, I filed Issue [#3523451](https://www.drupal.org/project/drupal/issues/3523451){target="_blank" rel="noopener noreferrer"}, which effectively updates Drupal's logic but this is simply another workaround that does not address the core issue of images rendering.

## What to do?

1. Continue to use the fallback image.
1. Organize image styles in the right order: Not always possible since they are automatically sorted alphabetically based on their machine name.
1. Use the `<picture>` element: Not the recommended approach unless you are managing [art direction](/blog/art-direction-using-the-picture-html-element/).
1. Try the patches in this post and see how things work for you
1. Or, could there be a new solution? Maybe...

Understanding the server/client relationship and why image rendering is still an issue will allow you to proactively plan for a "solution" that works for your projects. Looking back, I don't need either of the patches I wrote because they are both doing the same thing Drupal core is already doing, assigning an arbitrary width and height to images in an effort to address CLS.

Knowing this gives me a better context to determine an approach that could work well in my project based on its requirements. In my case, I know I need to set my fallback images to a size that would satisfy the most common image rendering use cases. It's not ideal, but is there any other choice? Maybe. Read on.

## A promising new solution: sizes="auto"

In theory, the `srcset` and `sizes` attributes for the `<img>` tag were supposed to address our responsive images, but as you have learned in this post, they don't. However, don't throw them away just yet; they are still critical pieces of the equation and we need them because they offer many benefits.

If you get excited about responsive images like I do, sorry, something is not well in your head 😃. Actually, if you are a fan of responsive images, you may have heard of a brand new and promising solution that has surfaced in recent months: Using `sizes="auto"` in your image tag. It is new but all but one of the major browsers already support it ([caniuse.com](https://caniuse.com/?search=sizes%3Dauto){target="_blank" rel="noopener noreferrer"}).

Google's Baseline still is still not providing correct data points, but give it some time and we should see these numbers improve.

{% baseline 'img-sizes-auto' %}

For comparison, this is how a typical responsive image configuration may look at an image level:

```php
<img
  srcset="image-small.jpg 300w, image-medium.jpg 800w, image-large.jpg 1200w"
  sizes="(min-width: 1200px) 1200px, (min-width: 760px) 800px, 100vw"
  src="image-medium.jpg"
  alt="A description of the image">
```

Notice the `srcset` attribute contains multiple image options/sources to satisfy any use case in this example. Also notice how each source includes a width (**w**) descriptor: `300w`, `800w`, etc. The **w** descriptor's job is to inform the browser how wide each image is. This is extremely important information for the browser.

Also important is the `sizes` attribute. The value of `sizes` can be as simple as `100vw` which means 100% the viewport width, full width, or a more complex formula using a media query as shown in our example above to query the width of the viewport and conditionally serve the right image for the job.

### Adding "auto" to the sizes attribute

The following technique is a new attempt at addressing the gap between the server/client requests when rendering images. It is probably the most promising technique I've seen in years, and several articles about it have been recently published including one from [Matt Marquis](https://piccalil.li/author/mat-marquis/){target="_blank" rel="noopener noreferrer"}, one of the founding members of the [Responsive Images Community Group](https://piccalil.li/blog/the-end-of-responsive-images/){target="_blank" rel="noopener noreferrer"} or RICG[^3]. I have been following and learning from Matt since the days when he first introduced [the &lt;picture&gt; element](https://alistapart.com/blog/post/bringing-responsive-images-to-browsers/){target="_blank" rel="noopener noreferrer"}, a ground-breaking development to manage responsive images.

Rather than repeating what Matt so perfectly has explained, I'd encourage you to read his article along with others I've shared in the resources section at the end of this post, for a complete description of the `sizes="auto"` approach.

As a teaser, I have updated the previous code snippet by adding `auto` as a value to the `sizes` attribute along with the previous value as a fallback. Take a look:

```php
<img
  srcset="image-small.jpg 300w, image-medium.jpg 800w, image-large.jpg 1200w"
  sizes="auto, (min-width: 1200px) 1200px, (min-width: 760px) 800px, 100vw"
  src="image-medium.jpg"
  alt="A description of the image">
```

As Matt Marquis perfectly puts it regarding the server/client latency issue:
>the central issue with srcset/sizes was one of timing...

and he continues by explaining why previous attempts to address this issue were put in place:
>...a browser makes decisions about image requests long before it has any information about the page’s layout, so we had to provide it with that layout information.

To be clear, although this is still the default behavior: If your markup includes an `<img>` tag, it will trigger a request long before any page layout information can be known - that is, unless the image uses the `loading="lazy"` attribute, a well-known standard for any image that appears outside of the user's viewport at the time the page first loads.

By using `loading="lazy"`, the image is now requested at the point the user interacts with it (user scrolls to display the image within the viewport), long after the browser has all the information it needs about the sizes of the rendered image thereby ensuring it meets the layout requirements and avoiding CLS.

You can use `sizes="auto"` now as shown in the previous snippet and browsers that support it will use it, while browsers that don't yet support it will ignore it and use the traditional media query shown in the snippet. Win-win 🙌

### In closing

I feel we are at a point in time when we finally have a good handle on serving images the right way. I for one will be diving deep into `sizes="auto"` to see for myself the effects of this technique and whether this would address the bugs this post was written about. I shall report back.

#### Resources

* [The end of responsive images - Matt Marquis](https://piccalil.li/blog/the-end-of-responsive-images/)
* [Ending responsive images - Jason Grigsby](https://cloudfour.com/thinks/ending-responsive-images/)
* [Optimize Cumulative Layout Shift - web.dev](https://web.dev/articles/optimize-cls)

#### Footnotes{.eyebrow}

[^1]: Cumulative Layout Shift [(CLS)](https://web.dev/articles/cls){target="_blank" rel="noopener noreferrer"}, April 12, 2023.

[^2]: CLS is a confirmed, [direct ranking factor for Google](https://www.wixseoexpert.com/post/google-ranking-factors-the-complete-list-2026){target="_blank" rel="noopener noreferrer"}, November 19, 2025.

[^3]: Matt Marquis, [The end of responsive images](https://piccalil.li/blog/the-end-of-responsive-images/){target="_blank" rel="noopener noreferrer"}, April 23, 2026.
