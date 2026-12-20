# Unit _Logo and first frame_: #854 and #855

**Implemented on 2026-12-20 by the implementer, on `repo/site-logo-frame-1`,** from `origin/main` at `340be3173`, on the coordinator's task: `#854 r0` and `#855 r1`, with decisions at `340be3173`. The [plan](site-owner-findings-plan.md) sets the unit's boundary, as its unit 5. [`RD-192`](../decisions/RD-192.md) and [`RD-193`](../decisions/RD-193.md) are the decisions that it implements. Its pull request is #894. **One row of another finding fails, and the choice is the architect's:** see [The icon and #807's row](#the-icon-and-807s-row).

## What changed

- **The logo (`RD-192` properties 1 to 5 and 7).** `Page.astro` draws the link in the top app bar as two SVGs from `src/layouts/logo.ts`: the mark, 32px square, from the five squares and the dot of the owner's `logo.min.svg`, and the name, 28px high and 70.3px wide, from the outlines of [`name-outlines.json`](logo/name-outlines.json). The link is `aria-label="ydinjs"`, and both SVGs are `aria-hidden`. `chrome.styles.css` lays them out in a row 8px apart, centred on each other, and colours them with the roles: the lines `on-surface`, the dot `primary`, _ydin_ `on-surface` and _js_ `on-surface-variant`. In the three engines, the logo is 110.3px wide.
- **The icon (`RD-192` property 6).** `src/pages/icon.svg.ts` writes `icon.svg`: the mark at 70 of 100 units on a plate whose corners have a radius of 27.5 units, as the brand book's 112px mark on its 160px plate with corners of 44px. Its colours are the default theme's, from `material-theme.json`: light `surfaceContainerLowest`, `onSurface` and `primary`, and under `prefers-color-scheme: dark` dark `surfaceContainerLow`, `onSurface` and `primary`. These are the brand book's _Light_ and _Dark_ icons, `#ffffff`, `#1a1c16` and `#4c662b`, and `#1a1c16`, `#e2e3d8` and `#b1d18a`. The page names it with `<link rel="icon" type="image/svg+xml">`.
- **The first frame (#855 property 1).** The head has `<link rel="expect" href="#site-main" blocking="render">`, and `<main>` has `id="site-main"`. An engine that supports the link blocks rendering until the element with that id has been parsed whole.
- **The cross-fade (`RD-193`).** `chrome.styles.css` has `@view-transition { navigation: auto; }` inside `@media (prefers-reduced-motion: no-preference)`. No element has a `view-transition-name`, so the root is the one image, and the fade lasts the user agent's default, 250ms. It needs no script.
- **The rows' server** serves `.svg` as `image/svg+xml`.

**Choices that the decisions leave to the implementer.**

- **The name's box.** The brand book sets the name with a line height equal to its font size, and centres it on the mark. The SVG's box is that line box: 88 units high, with its top at Roboto Flex's ascent less half of what its ascent and descent, 1900 and 500 of 2048 units, add to the font size, 74.08 units above the baseline. The tail of the _y_ and the _j_ reach 1.5px below it, as text does, so the SVGs have `overflow: visible`.
- **`<main>`'s id** is `site-main` rather than `main`, so that no heading of a spec page whose slug is `main` can end the block before the end of `<main>`.
- **The icon is a file,** as #854's witness reads it, built from the same shapes as the logo, and not a copy of the owner's SVG.

## Rows

`packages/site/tests/rows/logo.node.test.ts`, #854's witness:

- **LG1:** the stroke of each of the five lines, the fill of the circle and of the two outlines, against the default theme's roles in the light and the dark scheme, and against the roles of a stored pick of Violet and _Vibrant_, which differ from the default ones, in both schemes.
- **LG2:** the mark, then the name, as the link's two children; the mark 32 by 32, the name 28 high and 70.3 wide, 8px between them, their centres level; one link in the banner named _ydinjs_, to `/material-x/`; and, with every request for a font failing and no font loaded, the same boxes and the same bounding boxes of the outlines.
- **LG3:** at 360px, the logo and each displayed button of the bar are inside the bar's height, the logo ends before the first button, and the document is 360px wide.
- **LG4:** the page names `/material-x/icon.svg` as `image/svg+xml`. The file, loaded alone, has a plate as large as the icon, five lines and a dot in the brand book's colours of each scheme.

`packages/site/tests/rows/page-change.node.test.ts`, #855's witness:

- **PC1,** in Chromium and WebKit: the server holds each page for 700ms after `</mx-top-app-bar>`, and the first contentful paint of `/spec/`, then `/roadmap/` and `/components/` reached from it, is at 700ms or later.
- **PC2:** from Components, a press on the rail's _Spec_ and a step back. The new page reads its `pagereveal` event and, once its transition is ready, the document's animations on a view transition's pseudo-elements. With no preference for reduced motion, in Chromium and WebKit, with the scripts and with every `.js` request failing: the event has a transition, and each animation is on a `::view-transition-…(root)` pseudo-element of the root and ends by 250ms. Under `prefers-reduced-motion: reduce`, in every engine: no transition and no such animation. Firefox has no `pagereveal`, so its page reads them at `load`.

**Discrimination** ([transcript](checks/logo-frame-mutations.txt), [config](probes/logo-frame-mutations.config.ts.txt)), each with a fresh build, in Chromium, Firefox and WebKit:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1, the logo in the file's colours as given | LG1, 3 rows: dark, and the pick in both schemes | the same | the same |
| M2, the name as text in Roboto Flex | LG1, 4 rows, with no outline to read; LG2's sizes, 83px wide, and with the fonts refused | the same | the same |
| M3, no `rel="expect"` | PC1: paints at 44, 36 and 28ms | skipped | PC1: paints at 35, 22 and 30ms |
| M4, no fade | PC2, both rows with no preference: no transition | skipped | the same as Chromium |
| M5, the fade under reduced motion | PC2's reduced motion's row | passes: no cross-document transitions | the same as Chromium |
| M6, the icon without its dark form | LG4's dark row | the same | the same |

M1's light row passes, because the given colours are the light default theme's: the fault shows in the dark scheme and after a pick, as `RD-192` says. Firefox can't show M3, M4 or M5, because it has neither the link nor cross-document view transitions. With #804 merged, WebKit now draws a page whose HTML pauses before the pause, at 22ms to 35ms, and the link holds it: the plan's reading of WebKit's late paint was before #804.

## The icon and #807's row

**Four rows of `back-forward-cache.node.test.ts` fail with the icon,** in Chromium, the only engine that runs them: _should request nothing with the theme and the scheme unchanged_ at `/` and at `/roadmap/`, and the two rows without storage at `/`. Each expects no request after the step back, and gets one.

- **The request is the browser's, for the tab's icon.** In the [readings](checks/icon-restore.txt) of the [probe](probes/icon-restore.ts.txt), Chromium requests `icon.svg` on each restore from its back/forward cache, as resource type `other` and not as the page's. When the server sends no cache header, as the rows' server does, the request reaches it. With `max-age=600`, as GitHub Pages answers, the context still reports the request, and the server gets none.
- **What #807 property 3 says.** _"A restored page requests nothing when its stored theme and choice haven't changed … so `repo:RD-170` property 4 still holds for a visitor who doesn't use the picker."_ Its witness _"reads the requests"_. The page makes none. The browser's request for the tab's icon isn't the page's code, but the row counts every request of the context.
- **Two ways, neither mine to choose:**
  - **(a)** #807's row leaves out the browser's request for the icon that the page names, as `link[rel="icon"]`'s `href`, and still counts every other request. `RD-192` and #854 stay as they are.
  - **(b)** the icon is in each page as a `data:` URL, so nothing is requested. #854's witness, which _"loads the icon's file"_, and its reading of _"an empty image"_ would change, and each page would carry the icon, about 1kB before compression.

This branch changes neither: `verify` fails on these four rows until the architect rules.

## Verification

- **The site's whole suite in Chromium:** 729 of 733 rows passed. The four failures are the rows above. An earlier run also failed `gates.node.test.ts`'s typecheck row, on a type error in `logo.node.test.ts` that the commit doesn't have.
- **The two new files in the three engines,** against the branch's build: 16 of 16 in Chromium and WebKit, and 13 with 3 skipped in Firefox.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the 7 changed source and test files: no error. ESLint ignores `Page.astro` and `chrome.styles.css`.
- `just typecheck` in `packages/site`: 0 errors.
- The record's Markdown: `oxfmt`, and its links checked by a scratch script against the tree.

## Not read

- The icon in a real browser's tabs, Safari's included, and in a light and a dark tab strip.
- A real slow network, and a back/forward cache in Firefox and WebKit, where Playwright loads the page again.
