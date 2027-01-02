# Alt text

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/foundations/content-design/alt-text>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Effective alt text describes the meaning and context of images for screen reader users

### How to write great alt text

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Overview

Alternative text (alt text) refers to off-screen text that is used by screen reader accessibility software. Screen readers read out visible content such as paragraph and button text, as well as hidden content, including alt text for icons and headings.

Alt text also displays when an image doesn’t load. It tells people what they need to know about an image if they can’t see it.

<!-- m3-spec:cell {"share":1} -->

![4 tin mugs and appropriate alt text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj77km2-1_do.png?alt=media>) — 657×600, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-1.png`

**Do**

Write alt text for images to provide context to screen reader users.

**Alt text: Two large and two small tin mugs.**

<!-- m3-spec:cell {"share":1} -->

![4 tin mugs with file name as alt text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj782ss-2_don't.png?alt=media>) — 657×600, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-2.png`

**Don't**

Avoid leaving the automatically generated file number as alt text.

**Alt text: jpg - 0223939-330**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### When to use alt text

If you remove the image from the page and no information is lost, then the image is decorative and doesn’t need alt text or a caption.

An image can be marked decorative using a null alt attribute, such as **alt=””** in HTML, which will hide the content from screen reader users.

<!-- m3-spec:cell {"share":2} -->

![A bitcoin decorative image in a crypto article.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj79l11-3.png?alt=media>) — 1354×532, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-3.png`

Images that don’t add information don’t need alt text.

**Alt text: “”**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Focus on the meaning of the image

Describe the context and overall meaning, rather than focusing on the details. For example, in a shopping app, focus on the item for sale rather than the things around it.

Alt text can also help improve SEO, but its primary purpose should be to make sites usable for all.

<!-- m3-spec:cell {"share":1} -->

![Watering can in a shopping app and good alt text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7a0ft-4_do.png?alt=media>) — 658×846, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-4.png`

**Do**

Focus on the important part of the image.

**Alt text: A Scandinavian-style, copper-handled, cream-colored watering can.**

<!-- m3-spec:cell {"share":1} -->

![Watering can in a shopping app and overly detailed alt text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7aw71-5_don't.png?alt=media>) — 658×846, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-5.png`

**Don't**

Avoid detailed descriptions that don’t contribute to the image’s meaning.

**Alt text: On a window sill, a child’s hands pours from copper handled cream colored watering can into a phoenix plant in a grey pot.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Keep it short

The recommended length for alt text is 140 characters.

If alt text is too long, it may be cut off by some screen readers, which is a poor user experience.

<!-- m3-spec:cell {"share":1} -->

![Relates idea of keeping alt text to a max of 140 characters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flwkc2f9v-6_do.png?alt=media>) — 658×892, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-6.png`

**Do**

Write brief alt text.

**Alt text: A small happy dog hanging out the passenger window of a vintage car.**

<!-- m3-spec:cell {"share":1} -->

![Long alt text can be overwhelming and ineffective.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flwkc3gw3-7_don't.png?alt=media>) — 658×892, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-7.png`

**Don't**

Don’t write more than 140 characters of alt text.

**Alt text: An aqua colored vintage car is driven by a woman in a cowboy hat. A poodle-mix dog sits in the passenger seat with its tongue out and paws out the window.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Don’t start alt text with “image of”

Screen readers announce “image” when they come across an image. If your start your alt text with “image of” a screen reader will announce “image, image of.”

<!-- m3-spec:cell {"share":1} -->

![Makes the point of not using “image of” to start alt text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7cw95-8_do.png?alt=media>) — 658×824, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-8.png`

**Do**

Describe the image, rather than the format.

**Alt text: A wooden box of artisan sourdough bread is carried by a baker.**

<!-- m3-spec:cell {"share":1} -->

![Makes the point that poor alt text starts with “Image of.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7dpkq-9_don't.png?alt=media>) — 658×824, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-9.png`

**Don't**

Avoid writing “image of." The screen reader will announce it’s an image.

**Alt text: Image of a wooden box of artisan sourdough bread is carried by a baker.**

<!-- /m3-spec:row -->

### Context and nearby text

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Context matters

Use adjacent text to establish the context and word choices for alt text. Adjacent text includes all of the text near an image, such as body text, captions, and headlines.

Don’t repeat the caption in alt text. It’s against best practices because the user will hear the same text twice, which is a poor experience.

Be consistent in your word choices. For example, don’t use “antique” in a caption and “vintage” in the alt text.

<!-- m3-spec:cell {"share":1} -->

![Shopping app with image of a chair in a bathroom.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7ehhx-10_do.png?alt=media>) — 658×992, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-10.png`

**Do**

Alt text should always relate to the context.

**Alt text: Brown oak dining chair.**

<!-- m3-spec:cell {"share":1} -->

![Home decorating blog post heading and caption and image of a wooden chair in bathroom.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7f0me-11_do.png?alt=media>) — 658×992, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-11.png`

**Do**

Change alt text for an image depending on where it’s used.

**Alt text: Books on a wooden chair next to a vintage bathtub.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Alt text is subjective

Alt text is another layer of creative expression and should support the goals and style of its context.

The same image should have different alt text in different settings. Use the information in the app or article and the caption to decide what to emphasize in the alt text.

<!-- m3-spec:cell {"share":1} -->

![Shows idea of alt text supporting the caption.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7flrw-12_do.png?alt=media>) — 656×640, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-12.png`

**Do**

Make alt text consistent with the caption.

**Alt text: A well composed photo of a photographer waiting for the perfect shot of sailboats.**

<!-- m3-spec:cell {"share":1} -->

![Shows idea of alt text missing key information from the image.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7i4ba-13_don't.png?alt=media>) — 656×640, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-13.png`

**Don't**

Don’t ignore the caption. Information in alt text should correspond to adjacent text.

**Alt text: A black and white photo of a woman standing on a pier while looking at sailboats.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Shows idea of alt text focussing on the meaning of the image.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7ik28-14_do.png?alt=media>) — 658×676, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-14.png`

**Do**

Focus on the meaning of the image.

**Alt text: A black and white photo of woman looking at sailboats from a pier.**

<!-- m3-spec:cell {"share":1} -->

![Shows idea of alt text reinforcing the caption theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7ixvo-15_do.png?alt=media>) — 656×676, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-15.png`

**Do**

Use alt text to reinforce ideas in the caption.

**Alt text: A photographer stands on a pier between 2 dock posts looking at sailboats.**

<!-- m3-spec:cell {"share":1} -->

![Shows idea of overly detailed alt text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7jdth-16_don't.png?alt=media>) — 658×676, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-16.png`

**Don't**

Don’t write alt text with details that aren’t relevant to the context of the image.

**Alt text: A black and white photo of a female photographer looking at sailboats while standing between 2 dock posts on a Venetian pier.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Captions should benefit all users

A caption should be useful to someone who can see the image clearly, as well as a screen reader user.

Good captions support the image rather than duplicating its information. A well-written caption makes it easier to write alt text.

<!-- m3-spec:cell {"share":1} -->

![Alt text of “flying pigeons” supports the caption “Pigeons have a distinct silhouette.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7jync-17_do.png?alt=media>) — 658×776, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-17.png`

**Do**

Capture the meaning of the image in a few words.

**Alt text: Flying pigeons.**

<!-- m3-spec:cell {"share":1} -->

![The caption and alt text are both “Pigeons have a distinct silhouette.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7kb1h-18_don't.png?alt=media>) — 658×776, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-18.png`

**Don't**

Don’t repeat the caption as the alt text.

**Alt text: Pigeons have a distinct silhouette.**

<!-- /m3-spec:row -->

### Types of imagery

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### When to describe the type of image

Occasionally it benefits users to name the type of image. This can include:

- Chart
- Infographic
- Map
- Graph
- Screenshot
- Headshot
- Diagram

<!-- m3-spec:cell {"share":2} -->

![Map with alt text that begins with “map of.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7kr95-19.png?alt=media>) — 1354×600, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-19.png`

**Caution**

Be careful when using alt text that describes the type of image.

**Alt text: Map of Denver Rd. Park and surrounding area.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Charts and graphs

Alt text is particularly important for visualizations such as charts and graphs.  
Visualizations can either be editorial and meant to support a specific purpose or key takeaway, or more open-ended and used for general data analysis.  
Consider the core purpose of the chart or graph, and what information someone would need to use it.  
Link to the data that generated the chart or graph, if it’s available.

<!-- m3-spec:cell {"share":2} -->

![Summary of interest in Manchester City, which is almost double that of Liverpool. Manchester interest peaks at 100 at 6pm. Liverpool peaks at 40 at 3am and 12:30pm.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2ch16f9-20.png?alt=media>) — 1352×600, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-20.png`

Summarize the main purpose of the data. Here, the chart involves interest in Manchester City and Liverpool.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When possible, explain the key takeaways and meaning in context, rather than detailing every data point.  
A general formula for chart alt text would be: “Summary of \[data type\] + \[reason for showing the chart\].”

<!-- m3-spec:cell {"share":1} -->

![Alt text that summarizes the meaning of the chart.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2ch1hb7-21_do.png?alt=media>) — 657×600, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-21.png`

**Do**

Capture the meaning of the chart, along with key data points

**Alt text: Summary of interest in Manchester City, which is almost double that of Liverpool. Manchester interest peaks at 100 at 6pm. Liverpool peaks at 40 at 3am and 12:30pm.**

<!-- m3-spec:cell {"share":1} -->

![Alt text for a chart that details too many data points.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2ch1sqk-22_don't.png?alt=media>) — 657×600, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-22.png`

**Don't**

Avoid copying data points

**Alt text: Interest in Manchester City: 12am=40, 12pm=56, 6pm=100, 9pm=45. Liverpool interest 12am=20, 12:30pm=40, 6pm=30, 9pm=20.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Charts for editorial use**  
Charts with an editorial focus are used to support a key takeaway. This takeaway and the main data points confirming it should be the focus of the alt text. To create the alt text, leverage existing content from the body text, labels, and any text in the graph.  
For example, a chart from a weekly digest showing highlights of physical activity may have a written summary of the total change in step count. This can be used in the alt text.

<!-- m3-spec:cell {"share":2} -->

![A fitness digest with a takeaway and metric highlighted in sample alt text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm5v7afru-02-Editorial-Chart%20(1).png?alt=media>) — 1352×712, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-23.png`

**Do**

In charts with an editorial focus, highlight the main takeaway and metrics  
**Alt text: Your step count was 55% higher this week vs last week with 4,106 additional steps on average.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Charts for analysis**

Charts for analysis are meant to be reviewed as a whole, and offer pieces of data to be analyzed. They can be dense, appear alongside related charts, and have many takeaways.  
For charts that have one or two key takeaways, include these insights in the alt text.  
To avoid introducing unintentional bias in charts with many possible takeaways, highlight opportunities for exploration, such as a link to the data’s source. Emphasize key data points or mention that there isn’t a single takeaway.

<!-- m3-spec:cell {"share":1} -->

![Chart for analysis with alt text that describes general structure and provides link to data.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2kctoq6-03-Analyst-Chart.png?alt=media>) — 657×674, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-24.png`

**Do**

In charts used for analysis, mention the general structure, and highlight opportunities for more investigation  
**Alt text: Comparison of annual high, avg, and low temperatures. Visit the link provided to explore the data in detail.**

<!-- m3-spec:cell {"share":1} -->

![Chart for analysis with alt text that inaccurately summarizes it.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2kcv16w-03-Analyst-Chart-1.png?alt=media>) — 657×674, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-25.png`

**Don't**

Don’t summarize a chart used for analysis  
**Alt text: High, average, and low temperatures varied widely over the course of the year.**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Use interactive charts**

To improve the screen reader experience, consider using interactive charts instead of static images, especially for complex visualizations that are used for analysis. For interactive charts, a tooltip can show additional detail for specific data points.  
See [Top Tips for Data Accessibility](https://m3.material.io/blog/data-visualization-accessibility) for more ways to make these visualizations accessible.

<!-- m3-spec:cell {"share":1} -->

![Chart for analysis with alt text that describes general structure and provides link to data.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2kd1tma-Interactive%20Chart.png?alt=media>) — 1352×1000, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-26.png`

Use interactive charts for complicated visualizations

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Video and motion alt text

As with still images, if the animated information isn’t elsewhere on the screen, then it is informative and needs alt text.  
Long-form video content uses video description to narrate the visual elements of a video, so it doesn’t need alt text.

<!-- m3-spec:cell {"share":2} -->

Video: A tooltip labeled “star” appears when a cursor hovers over a star icon. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7ncxm-GM3-Foundations-ContentDesign-AltText-1-v01.mp4?alt=media>

Summarize the action in a video or animation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Alt text on informative GIFs or motion assets should highlight the important points. Think of a heading or title you might give it, and that’s likely your alt text.

<!-- m3-spec:cell {"share":1} -->

![alt=""](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7mf38-24_do.png?alt=media>) — 657×600, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-27.png`

**Do**

Write alt text that summarizes the motion asset.

**Alt text: A tooltip labeled “star” appears when a cursor hovers over a star icon.**

<!-- m3-spec:cell {"share":1} -->

![alt=""](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj7mptb-25_don't.png?alt=media>) — 657×600, `just m3-spec-images foundations/content-design/alt-text` → `.m3-spec-cache/images/foundations/content-design/alt-text/tab-1-28.png`

**Don't**

Don’t write about every aspect of the motion.

**Alt text: A hand-shaped cursor lands on a star-shaped icon and then a tooltip labeled “star” appears below the star.**

<!-- /m3-spec:row -->
