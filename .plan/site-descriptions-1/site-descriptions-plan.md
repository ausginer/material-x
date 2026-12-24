# A description and a link preview for each page of the site

**Status: decided as [`repo:RD-240`](../decisions/RD-240.md), with no question open. An implementer can start.** Written by the architect on 2026-12-23, on the coordinator's task for #1036, on `repo/site-descriptions-1` from `origin/main` at `d49db633b`. The implementer continues on this branch, and the plan and its implementation share one pull request, which closes #1036.

## The answer in short

- **Someone who shares a link** sees a picture, the page's title and a sentence about that page. **Someone who finds a page** can see that sentence under its title. A search engine may still choose another excerpt.
- **Only two texts are new,** those of `/components/` and `/get-started/`. The others are already on the site or in the spec copy.
- **One picture for all pages,** drawn by the build.
- **The title of a `/spec/` page gains _Spec_,** because 28 components have two pages with one title today.
- **It doesn't hold S7,** and S7 doesn't hold it.

## What someone sees

![The draft of the picture: the name ydinjs, the heading "Material 3 Expressive, as web components." and the mark on a green plate](preview-draft.png)

| Link | Title | Description |
| --- | --- | --- |
| `/` | Material X | Material 3 Expressive, as web components. Generated from Material's own token database, so it keeps up with the spec. Works in any framework, with no third-party runtime dependencies. |
| `/components/` | Components · Material X | The Material 3 components that Material X offers as web components, with live playgrounds, token tables and accessibility notes. |
| `/components/buttons/` | Buttons · Material X | Buttons start actions, in five colours and five sizes, with corners that morph when pressed. |
| `/get-started/` | Get started · Material X | Set up Material X: install it, import the elements you use, theme them with Material tokens, and use them in plain HTML, React, Vue or Angular. |
| `/roadmap/` | Roadmap · Material X | What Material X is building now, what comes next and what shipped recently, each with its issue. |
| `/spec/` | Spec · Material X | Material Design 3's guidance pages, as a copy: each one rendered here and as Markdown at a stable address, for people and agents. |
| `/spec/components/buttons/` | Buttons · Spec · Material X | Buttons prompt most actions in a UI. Material Design 3's guidance, by Google LLC, copied under CC BY 4.0, modified. |
| `/spec/components/scroll-fields/` | Scroll fields · Spec · Material X | Scroll fields. Material Design 3's guidance, by Google LLC, copied under CC BY 4.0, modified. |

The draft shows the drawing. The implementer may adjust its spacing, and the owner judges the built picture at his review, as he judges the texts.

## Readings

In [`readings.txt`](checks/readings.txt), with the [probes](probes/):

- **The spec copy:** 44 of its 79 pages open with a sentence of Material's own. 34 more are components with a sentence on the copy's _Components_ page. Only `components/scroll-fields` has neither. The 79 descriptions are all different, and are 93 to 289 characters long.
- **Titles:** 28 components have a page in both sections, and `/components/` and `/spec/components/` are both _Components_.
- **The picture:** the draft is 1200 by 630px and 65,013 bytes, and took 0.7 to 1 s in Chromium with the browser's start.
- **What readers of the data ask for:** Open Graph requires `og:title`, `og:type`, `og:image` and `og:url`, and asks for `og:image:alt` with a picture (ogp.me). Google sets no limit on a description's length and cuts it to fit. It says that similar descriptions on every page don't help, and it accepts generated ones (Search Central, _How to write meta descriptions_).

## What it costs

- **A page:** about 1 kB of HTML before compression. No script, no style and no request, because a browser doesn't load the picture.
- **The build:** about a second, and one file of about 65 kB in the output.
- **Upkeep:** a new kind of page needs a description, and the layout's type asks for it. A new component or a refreshed spec page needs nothing.

## What the unit builds

`RD-240`'s properties, and these details:

- **The layout writes all of the data,** and each page gives only its description. A page that gives none is a type error, and `404.html` says that it has none.
- **Home's description and Home's page read the same text,** so the figure and the words can't differ. The same holds for `/spec/` and `/roadmap/`.
- **The copy's sentence loses its Markdown,** and ends with a full stop if it has no end mark.
- **`og:type`** is `website` on every page, and **`og:site_name`** is _Material X_.
- **The picture's alternative text** says what the picture shows, with the heading's words.
- **A build with `MX_SNAPSHOT=off` may leave out the picture,** and so may the dev server.

**It doesn't build** previews for Storybook or the API reference, a picture for each page, or any change of what a page draws.

## Rows

They read the files of the build.

| Row | Property |
| --- | --- |
| SD1 | `RD-240` 1, 4 and 7: each HTML file but `404.html` has each item of the data exactly once, not empty. The description equals `og:description`, the `<title>` equals `og:title`, `og:url` is the file's own address, and `og:image` names a file of the build. `404.html` has none |
| SD2 | `RD-240` 1 and 3: over all pages, no two descriptions and no two titles are the same |
| SD3 | `RD-240` 2: the description of a component's page is its entry's summary. Those of `/spec/components/buttons/`, `/spec/styles/elevation/` and `/spec/components/scroll-fields/` have the three kinds of sentence, each with the notice, and no description has Markdown |
| SD4 | `RD-240` 5: the picture is a PNG of 1200 by 630px and less than 300 kB, and its corner has the default theme's light `surface`. It has each part, read by the part's colour in the light scheme: the plate in `primaryContainer`, the name in `onSurfaceVariant` and the heading in `primary` left of the plate, and the mark in `onSurface` and `primary` inside the plate |

**Witnesses,** each a mutation that fails its row:

- **SD1:** one page kind without its description; the address without its base; the picture's address relative; the data put on `404.html`.
- **SD2:** _Spec_ removed from the titles; the notice alone as each `/spec/` description.
- **SD3:** the _Components_ page's sentences not read; a lead's Markdown kept.
- **SD4:** another height; the dark scheme's colours; the name, the heading, the mark and the plate's colour, each left out in turn.

By hand, in the report: the built picture itself, and that a build whose font file is missing fails. SD4 shows that each part of the picture is there. Only the reading by hand shows that its words, shapes and spacing are right, so a change of the drawing, the logo or the heading needs a new one.

## Order of work

1. **Now, on this branch.** S7 also changes the head script of `Page.astro` and the text of `get-started/index.astro`, and #1050 changes `index.astro`. All three are in other lines than this unit's, and the branch merges `main` before its last run.
2. **If S7 has merged,** SD1 reads the pages through the `listPages` that S7 moves to `tests/support/site.ts`. If it hasn't, the unit moves it there in the same way.
3. **The pull request,** with the built picture in its report, and the status sentence of `RD-240`.
4. **The feature proof.**
5. **After both this unit and S7 are deployed,** the coordinator shares three live links in a chat: Home, a component's page and a `/spec/` page. A messenger may keep an old preview of a link that was shared before.

## Stop for the architect if

- the picture can't be drawn without a new dependency;
- a row or a check of S7 has to change;
- the picture adds more than 5 s to the build.

## Not read

- How each messenger draws the preview, and whether X takes the title, the description and the picture from Open Graph's properties when only `twitter:card` is its own. Its documentation couldn't be read. Step 5 reads live links.
- WhatsApp's limit for a picture, from an official source.
- The drawing in an engine other than Chromium, which is the one that the draft used.
