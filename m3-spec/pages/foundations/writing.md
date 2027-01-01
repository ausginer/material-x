# Writing and text

This is a copy. The official page wins wherever this copy differs. Official pages:

- Best practices: <https://m3.material.io/foundations/writing/best-practices>
- Text truncation: <https://m3.material.io/foundations/writing/text-truncation>
- Text resizing: <https://m3.material.io/foundations/writing/text-resizing>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Ensure text is helpful, clear, and resilient to change

## Best practices

### Accessibility text

Accessibility text refers to text that is used by screen reader accessibility software, such as Google’s TalkBack on Android, Apple’s VoiceOver on iOS, and Freedom Scientific’s JAWS on desktop. Screen readers read aloud the on-screen text and elements (such as buttons), including both visible and nonvisible alternative text.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adjacent text

To make an image more accessible, the text in and around images should consider presenting key information about the image.

<!-- m3-spec:cell {"share":2} -->

![Stacked card with image, caption, and adjacent text identified.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj55hv4-8.png?alt=media>) — 1352×732, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/best-practices-1.png`

1. Image
2. Caption
3. Adjacent text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Captions

Captions are the text that appear below an image. They explain contextual information about the image to help the reader understand how it relates to the content. Both sighted and screen reader users rely on captions for descriptions of images.

<!-- m3-spec:cell {"share":2} -->

![Stacked card with image, alt text as caption, and adjacent text identified.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5628d-9.png?alt=media>) — 1352×732, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/best-practices-2.png`

**Do**

Use captions to help readers understand how the image relates to the content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Embedded text in images

Screen readers are unable to read text that is embedded in imagery. If there is essential information embedded as text in the image, include the essential information in the [alt text](content-design/alt-text.md).

<!-- m3-spec:cell {"share":2} -->

![Stacked card with image, caption overlayed on image, and adjacent text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj56jdc-10.png?alt=media>) — 1352×732, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/best-practices-3.png`

**Caution**

Take caution when embedding essential information anywhere a screenreader can't access, like text inside an image

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Alternative text (Alt text)

Alt text helps translate a visual UI into a text-based UI. Alt text is a short label (up to 125 characters) in the code that describes an image for users who are unable to see them. Since alt text is only for images, there is no need to add “image of” or “picture of” to the alt text. A screen reader will read the alt text aloud in place of the image.

Alt text is valuable for sighted users, as well, because alt text appears if an image fails to load. Include targeted keywords to help inform the user about the image. Keywords can also improve search engine optimization (SEO).

[Learn more about writing alt text](content-design/alt-text.md)

<!-- m3-spec:cell {"share":2} -->

![A DJ standing in front of music equipment with alt text underneath describing image.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj573aa-7.png?alt=media>) — 1352×732, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/best-practices-4.png`

**Do**

Use alt text to convey what the image is showing in an informative, short phrase. Alt text example: A DJ performs a set under lights and lasers

<!-- /m3-spec:row -->

### Text color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Essential and non-essential elements

Informative images have essential and non-essential elements. Essential information should have a 3:1 minimum color contrast for large text and 4.5:1 for small text.

<!-- m3-spec:cell {"share":2} -->

![SIM card installation with essential and non-essential elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj57nfl-11.png?alt=media>) — 1352×600, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/best-practices-5.png`

The illustration contains both essential and non-essential information:

1. Essential: The text meets all contrast ratios and size requirements
2. Essential: An illustrative visual representation of the instructions that follows color contrast guidelines
3. Non-essential: The decorative elements create background and personality for the illustration. They do not relay information and do not have to meet Material's contrast requirements.

<!-- /m3-spec:row -->

## Text truncation

### Text truncation

Information should always be available to readers, even if text is truncated or wrapped.

#### Background

Increased size of text, increased spacing between text, and translation into longer languages shouldn’t result in losing content. This requires designing for text truncation and creating designs flexible enough to accommodate any viewport size or increase in zoom. Some common methods of designing for larger text include text wrapping, increased height or width of components, and truncation with ellipses and hover or link.

#### Requirements

Content, understandability, and functionality must not be lost when users modify their type settings. There may be exceptions to these requirements for non-Latin alphabet languages.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Text wrapping

- “Wrapped” text extends from one line to another, increasing the height of the text container
- Text should be wrapped when it’s critical, to ensure understandability, or when there’s space in the component

<!-- m3-spec:cell {"share":1} -->

![Body copy text wrapped inside a dialogue with an option to expand content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5ao0k-18.png?alt=media>) — 672×616, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-truncation-1.png`

**Do**

Wrap text, and if it still doesn’t fit, provide a way for users to see more

<!-- m3-spec:cell {"share":1} -->

![Body copy text wrapped inside a dialogue, cut off at the bottom, without an option to expand.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5b36c-19.png?alt=media>) — 672×616, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-truncation-2.png`

**Don't**

Don’t cut off text without providing a way for users to view it

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Height and width of components

- Some components can extend vertically or horizontally for more text

<!-- m3-spec:cell {"share":1} -->

![Layout of UI- cards of different sizes organized in a stacked grid.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5bfye-20.png?alt=media>) — 672×616, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-truncation-3.png`

**Do**

Use flexible component containers that change size to fit their content

<!-- m3-spec:cell {"share":1} -->

![A stretched UI card with a small headline and a large photograph.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5c5w5-21.png?alt=media>) — 672×616, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-truncation-4.png`

**Don't**

Avoid setting text size limits that don’t fit the space in a component. Use all space available.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Ellipses with hover or link

- Truncated text can be replaced with an ellipsis if the text is available through a tooltip or link
- Links can be used when they’re contained in the text that’s truncated, and when the link displays what's been truncated
- If there's an ellipsis, but no way to show the truncated text, it is not accessible
- Note that this option can add difficulty for some people

<!-- m3-spec:cell {"share":1} -->

Video: A calendar with a cursor hovering over a day of the week displays a tooltip that reads “Tuesday.” — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5e7k2-GM3-Foundations-WritingAndText-Accessibility-1-v01.mp4?alt=media>

**Do**

Use links to reveal truncated text when space is limited, such as the ability to click a linked card to see an expanded view of its text

<!-- m3-spec:cell {"share":1} -->

![On a multiple selection list, the marked checkbox’s label is truncated by an ellipsis.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qvmgvh-24.png?alt=media>) — 672×616, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-truncation-5.png`

**Don't**

Don’t truncate content without providing users another way to see it

<!-- /m3-spec:row -->

## Text resizing

### Text resizing

#### Background

People with low vision or those who prefer large text must be able to scale up the size of text in a UI. This adjustment is often performed through a device OS setting or in-app option.

UIs should support a minimum text increase of 200%.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Most components behave the same when text is resized:

- Text and line height scale up proportionally, multiplied by scale value
- Padding remains constant at 1x the default size
- Spacing between elements in a component remain constant at 1x the default size

<!-- m3-spec:cell {"share":1} -->

![Padding is the same on the top and bottom edges of the buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5gijr-8.png?alt=media>) — 656×600, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-1.png`

Button text displayed at 1x, 1.3x, and 2x scales. All have top and bottom padding of 8dp.

<!-- m3-spec:cell {"share":1} -->

![Button text displayed at 1x, 1.3x, and 2x scales. All have left and right padding of 24dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5gt05-9.png?alt=media>) — 656×600, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-2.png`

Left and right padding remains constant at 24dp as the text size increases.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When text resizing isn't controlled by the device OS, offer multipliers such as 1.5x or 2x to allow users to increase the text size. Using multipliers to scale text can result in values with decimals, but this approach is more feasible for implementation.

To calculate a font's size using multipliers, take the **default** **font size** (density = 0) and **multiply it by the scale value**.

<!-- m3-spec:cell {"share":2} -->

![Button with label text at 1x and 2x scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5h7wy-10.png?alt=media>) — 1352×600, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-3.png`

For example, if a font is 14pt at 1x scale, then the font size should be 28pt when enlarged to 2x scale: (14pt) x (scale value 2) = 28.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Components that don't include text, like progress indicators, checkboxes, or radio buttons, aren't affected by text resizing.

<!-- m3-spec:cell {"share":2} -->

![Icon button with the icon shown at 1x scale and incorrectly at 2x scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5hl59-11.png?alt=media>) — 1352×600, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-4.png`

**Don't**

When designing for text resizing, don't resize components without text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Menu with labels at 1x scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5hzv6-12.png?alt=media>) — 1004×962, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-5.png`

UI text displayed at 1x

<!-- m3-spec:cell {"share":1} -->

![Menu with labels at 2x scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5iftq-13.png?alt=media>) — 1004×962, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-6.png`

UI text displayed at 2x in which only text and line height is enlarged; the padding between components remains the same as in the 1x UI.

<!-- /m3-spec:row -->

#### Designing for large type

Large type is used regularly by people with low vision and those with difficulty processing written words. They tend to increase text size:

- To make it easier to read
- To limit interruptions and focus on one task
- To avoid overwhelming their senses

Use these methods to design a product to handle large type properly.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Menu with labels at 2x scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4bi7b7k-13-b.png?alt=media>) — 1004×800, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-7.png`

Text that is too small and dense can appear overwhelming and difficult to read

<!-- m3-spec:cell {"share":1} -->

![Menu with labels at 1x scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4bi7fz7-13-a.png?alt=media>) — 1004×800, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-8.png`

Larger text can help people focus on one decision at a time and improve understanding

<!-- /m3-spec:row -->

#### Methods

Avoid common text resizing issues by increasing container size, reflowing layout, enabling scrolling, and adding tooltips.

![Side by side of 4 commonly found issues when resizing text up.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5iwyv-14.png?alt=media>) — 2048×692, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-9.png`

1. Unresponsive container; unintentionally clipped text
2. Unresponsive text
3. Overlapping elements
4. Unwanted truncation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **Increase container size**

Resizing containers can prevent text from overlapping, clipping, or truncating.

Consider how text might reflow in a way that allows the eye to follow the end of one line to the beginning of the following line.

##### **Reflow the layout**

Consider reflowing the layout, especially when components grow very long. To accommodate larger text, components can be stacked on top of one another, rather than fixed side-by-side.

<!-- m3-spec:cell {"share":2} -->

![left: buttons placed side-by-side. Right: buttons stacked on top of one another.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5jdor-15.png?alt=media>) — 1352×598, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-10.png`

1. UI displayed at 1x: buttons positioned side-by-side in a standard layout
2. UI displayed at 2x: buttons stacked to fit the limited horizontal width after text is resized

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **Enable content to scroll**

When long strings of enlarged text don’t fit on one screen, consider adding a scrollbar to provide access to more content.

Vertical scrolling is preferable to horizontal. Users should only be asked to scroll in one direction, rather than both vertically and horizontally.

<!-- m3-spec:cell {"share":2} -->

![Dialog with a lot of text at 2x size. The text is cut off but accessible when scrolling.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5ldz9-16.png?alt=media>) — 1352×1316, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-11.png`

Some screens may not be able to resize and display necessary content. In this situation a scrollbar can be used to access more text.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **Use touch & hold tooltips to provide enlarged labels**

Some components, such as app bars and navigation bars, position text in spaces with stricter space and character limits. In these situations, you can add a tooltip to display enlarged content in the UI.

In this case, the text size in the component remains displayed at 1x while the scaled up text is displayed in a tooltip on touch & hold.

Tooltips are the best choice for displaying enlarged text in:

- Top app bar
- Navigation bar
- Navigation rail
- Tabs, when fixed to the top of a screen and don’t move off-screen upon scrolling

<!-- m3-spec:cell {"share":2} -->

![Tooltip on navigation rail displays scaled up label text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj5lr50-17.png?alt=media>) — 1352×644, `just m3-spec-images foundations/writing` → `.m3-spec-cache/images/foundations/writing/text-resizing-12.png`

**Do**

Scale up text in an adjacent tooltip to maintain space in a UI for consuming content.

<!-- /m3-spec:row -->
