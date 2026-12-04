# The landing site from the round-3 design: what v1 holds, and the components it waits for

**Status: decided as [`repo:RD-108`](../decisions/RD-108.md), [`RD-109`](../decisions/RD-109.md) and [`RD-110`](../decisions/RD-110.md), with no question open.** Written by the architect on 2026-12-04, on the coordinator's task for #54, on `repo/landing-design-1` from `origin/main` at `138bb965a`. It brings the [landing plan](../landing-1/landing-plan.md) and `RD-47` to `RD-51` to the design that the owner approved, and lists the material-x components that the site needs before it starts, in order. It builds nothing, and plans neither the site nor any component: each is a later unit, planned when it is taken.

## The answer in short

- **The site is several pages, not one.** Home, Components, a page per component, Get started, Roadmap and the `/spec/` pages, with a search that finds pages, and with the seed picker. The rail is on every page in wide windows, and the navigation bar in compact ones (`RD-108`).
- **Two controls set the dark scheme, and the picker is in v1.** The top bar's dark-mode icon and Home's _Dark_ switch set one choice. The palette icon and Home's recolour bar are one picker, with four seeds and three variants (`RD-109`).
- **The site waits for seven units** (`RD-110`):
  1. the navigation rail, #521, in progress;
  2. roving focus without selection, in core (the navigation report's N5);
  3. search: the bar and the view that lists results;
  4. tabs, after roving focus: code tabs, and links that mark the section in view;
  5. Material's shape library as a material-x module (O3);
  6. the interactive card;
  7. the icon button and the FAB as links.
- **Two more join the site when they land,** and it doesn't wait for them: the plain tooltip and the toolbar.
- **The site draws the rest itself,** as the landing plan already decided for the code block: tables, breadcrumbs, the `/spec/` page tree, the seed swatches, the status glyphs and the status labels. Chips, the snackbar and the modal rail aren't needed.

## Inputs

- **The owner's rulings,** relayed by the coordinator on 2026-12-04:
  - the round-3 design is the site's reference, with every finding of the three design-review passes accepted, and no fourth round;
  - the hero's row of coloured shapes is out of scope: he builds it by hand later, on #520's springs;
  - he judges the lime accent on the built page;
  - O1: v1 includes search results;
  - O2: the _Chip_ row of the States board is a standalone sample. Home's recolour bar is the seed swatches, the variant group and the _Dark_ switch;
  - O3: Material's shapes become a material-x primitive;
  - O4: the seed picker moves into v1;
  - the rail stays flat, as `RD-105` decides. Component and `/spec/` pages get a page-level tree column beside it, as site UI. The rail's section headers and secondary destinations are a later unit after #521.
- **The design,** in the main checkout's git-ignored `.coordinator/` (read, not copied):
  - the boards in `landing-screenshots/sketch-3/`, read at half their size: `home-desktop`, `components`, `component-page-buttons`, `get-started`, `roadmap`, `spec`, `states-hover-focus-pressed-dark`, `motion-component-level-`, `phone-whole-flow` and `phone-screen-scrolls-bar-fixed-`. The three dark passes were not read: they draw the same parts;
  - the briefs `landing-design-brief.md` and `landing-design-brief-round3.md`;
  - `ydinjs-landing-3.html` is a packed bundle whose text a search can't read. Only its font licence header was read: it bundles Roboto Flex and Roboto Mono.
- **Mx Architect Explainer's findings F1 to F4 and proposals P1, P2 and P4,** relayed by the coordinator and checked here against `138bb965a`.
- **Records:** `RD-47` to `RD-51`, the [landing plan](../landing-1/landing-plan.md), the [navigation report](../navigation-1/navigation-report.md), and `RD-105` on `material-x/navigation-rail-1` at `01d6720f0`.
- **Code at `138bb965a`:** the elements that `customElements.define` registers in `packages/material-x/src`, `card/card.ts`, `fab/fab.ts`, `button/icon-button.ts`, `top-app-bar/top-app-bar.ts`, and `loading-indicator/styles/default/geometry.ts`.

## What exists

33 elements are registered at `138bb965a`: `mx-badge`; the buttons `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button`, `mx-switch-icon-button` and `mx-split-button`; `mx-button-group` and `mx-connected-button-group`; `mx-card`, which isn't interactive; `mx-checkbox`, `mx-radio` and `mx-switch`; `mx-divider`; `mx-fab`, which is a button and has no `href`; `mx-icon`; `mx-list`, its three items and `mx-sortable-list`; `mx-loading-indicator` and `mx-linear-progress-indicator`; `mx-menu` and `mx-menu-item`; `mx-navigation-bar` and `mx-navigation-item`; `mx-select` and `mx-option`; `mx-slider`; `mx-text-field` and `mx-multiline-text-field`; and `mx-top-app-bar`.

**Shapes.** The only shape geometry is the loading indicator's seven shapes, in `loading-indicator/styles/default/geometry.ts`. It ports `MaterialShapes.kt` from androidx, samples each shape as 120 radii, and writes `polygon()` values at build time, so any two shapes interpolate point by point. `styles/shape` lists the library's 35 shapes (_Shape library_).

## The design, part by part

_Serves_ is what the site builds the part from. **Bold** is a material-x element that doesn't exist yet. _Site_ is the site's own markup and styles.

| Page | Part | Serves |
| --- | --- | --- |
| Every page | Top bar: breadcrumbs, a search field with a ⌘K hint, _Storybook_ and _API_ links, a palette icon, a dark-mode icon, a GitHub button with the star count | `mx-top-app-bar`; breadcrumbs, _site_; **search bar**; `mx-link-button`; `mx-icon-button`; `mx-switch-icon-button`; `mx-link-button` (outlined) |
| Every page, wide | The rail: collapsed on Home and `/spec/`, expanded elsewhere; _Get started_ as its FAB, which leads to the Get started page; the logo at the top of its column | **`mx-navigation-rail`** (#521), **a FAB that is a link**; the logo, _site_ ([below](#differences-the-site-plan-settles)) |
| Every page, compact | A top app bar with the logo, a search icon and an overflow menu; a navigation bar fixed at the bottom | `mx-top-app-bar`, `mx-icon-button`, `mx-menu`, `mx-navigation-bar` |
| Every page | Footer: notices and links | _site_, `mx-link-button` |
| Search | Results (O1); not drawn | **search view** |
| Home | Hero: eyebrow, the `v0.x · What's new` pill, H1, two actions, the pre-release note | _site_; `mx-link-button` |
| Home | Code card: HTML, React and Vue tabs, copy, _Renders_ | **tabs**; the code block, _site_; `mx-icon-button` |
| Home | Recolour bar: four seed swatches, the variant group, the _Dark_ switch, the seed in text | swatches, _site_ on the **shape library**; `mx-connected-button-group`; `mx-switch` |
| Home | The hero's shape row | out of scope; its space is kept |
| Home | _Why Material X_: numerals, a size chart, four reasons with shaped icons | _site_; the **shape library**, `mx-icon` |
| Home | Coverage: the 20/35 row, the status-glyph strip by category, eight tiles with live instances, _Open the map_ | _site_; the **shape library**; the **interactive card**; `mx-link-button` |
| Home | `/spec/` band, roadmap teaser, packages table with status labels, closing band | _site_; `mx-link-button` |
| Components | Filter by status, a tile per Material component with a live instance or a placeholder glyph, by category | `mx-connected-button-group`; the **interactive card**; the **shape library** |
| A component's page | Header card: elements, import, size, status, spec link; links to Storybook, API, source, the original | _site_ on `mx-card`; `mx-link-button` |
| A component's page | Section bar: Playground, Colours, Tokens, Accessibility, underlined at the section in view | **tabs** as links |
| A component's page | Playground: a live element, its code, controls | the elements; the code block, _site_; `mx-connected-button-group`, `mx-switch` |
| A component's page | Tokens table, accessibility notes, previous and next | table, _site_; the **interactive card** |
| A component's or `/spec/` page | A tree of pages beside the rail, with a filter field | _site_ (the owner's ruling); `mx-text-field` or the **search bar** |
| `/spec/` | Toolbar: Rendered or Markdown, _Copy as Markdown_, download, _Original_ | `mx-connected-button-group`, `mx-button`, **an icon button that is a link**, `mx-link-button`; one container, _site_, or the **toolbar** when it lands |
| `/spec/` | Release stamps, token tables with a copy button per token, _For agents_ card, page facts | _site_; `mx-icon-button`; `mx-card` |
| Get started | Steps, code with tabs for the repository, npm, pnpm and yarn, and for React, Vue and Angular; a banner; _Next_ cards | **tabs**; the code block, _site_; the **interactive card** |
| Roadmap | Now, Next and Later cards with an issue link, recently shipped, the coverage map | _site_ on `mx-card`; `mx-link-button` |

**The States board** draws the states of the rail's items, the navigation bar's item, the coverage tile, the filled button, the FAB, the segmented filter, a chip, the code and page tabs, the swatch and a text link. Every interactive part takes a state layer and a focus ring, so each is either a material-x element or a site part that draws those states itself. **The Motion board** samples the spring tokens into `linear()` easings, which is #520's work on components, and the page's recolouring, which is the site's.

## What the design changes in the record

F1 is confirmed. Each change is decided as follows.

| Record | It said | The design | Now |
| --- | --- | --- | --- |
| `RD-47`, Q4 (a) | A card per package, an install command for box-quad, tproc and the Vite plugins in a _Tooling_ note | A table of four packages with a status label and a _Source_ link, and no install command on Home. Get started has the commands. No tooling note | `RD-108` property 4 |
| `RD-47`, the landing plan's [_The page_](../landing-1/landing-plan.md#the-page) and _Not needed by a one-page site_ | One page, no navigation, tabs, search, tooltip and others | Six kinds of page, rail and bar, tabs, search | `RD-108` properties 1 to 3 |
| `RD-47`, _the plan's component table is the list of further work_; the plan's [Order](../landing-1/landing-plan.md#order), item 6 | Link icon button, interactive card, switch, tooltip, larger app bars | The set below | `RD-110` |
| `RD-48` property 4 | One `mx-switch-icon-button` in the top app bar | The top bar's dark-mode icon on every page, and Home's _Dark_ switch | `RD-109` property 1 |
| `RD-49` | A unit after the site; a popover with a hex field and three HCT sliders; the variant that reproduces the default | In v1 (O4); four seed swatches, three variants and the _Dark_ switch in Home's first screen, and the palette icon on every page | `RD-109` properties 2 to 5 |
| `RD-51` | _Not planned now_ | `/spec/` pages with Markdown, copy, download and the original's link, `llms.txt` and `manifest.json` | `RD-108` property 1 |

F3's code is real, which the site keeps. F3's two departures from the record, the 48px corner of the bands and the collapsed rail on Home, are the design's. The first is `md.sys.shape.corner.extra-extra-large`. The second is how `RD-108` property 3 reads the brief's _"a top bar or the collapsed, icon-only rail"_: both.

## The components the site needs

F2 is confirmed, with three changes:

- **The rail's FAB is a link.** It leads to the Get started page (`landing-design-brief.md`, _Navigation_: _"The rail's FAB leads there"_), and `mx-fab` is a button. A button that navigates in script has no link semantics, so a middle click or a copied address does nothing. The link FAB goes with the link icon button, as `mx-link-button` goes beside `mx-button`.
- **Roving focus comes before tabs,** as the navigation report's N6 already needs N5.
- **The shapes are a unit of material-x on the owner's O3,** rather than site work.

| # | Unit | Size | Needs | Why the site waits | Issue |
| --- | --- | --- | --- | --- | --- |
| W1 | **Navigation rail,** collapsed and expanded (`RD-105`) | large | — | Every page's navigation in wide windows | #521 |
| W2 | **Roving focus that selection may or may not follow,** over items that only take focus (N5) | medium | — | Tabs need it | none yet |
| W3 | **Search:** the search bar, and the search view that holds results, docked in wide windows and full-screen in compact ones | large | — | The top bar's search on every page, and its results (O1) | none yet |
| W4 | **Tabs** (N6), primary and secondary | large | W2 | The code tabs on Home and Get started, and the section bar on a component's page | none yet |
| W5 | **Shape library:** Material's 35 shapes as a material-x module | medium | — | The swatches, the status glyphs, the coverage tiles' and the reasons' icons; later the hero | none yet |
| W6 | **Interactive card:** a card whose whole box is one link or one button | medium | — | The coverage tiles, the Components page, _Next_ on Get started, previous and next | none yet |
| W7 | **Link icon button and link FAB** | small | — | The rail's _Get started_, the `/spec/` download | none yet |
| J1 | Plain tooltip | medium | — | Names the icon-only controls on hover. They carry `aria-label` without it, and the design draws none | none yet |
| J2 | Toolbar (N7) | large | W2 | The `/spec/` toolbar, which a site container holds until then | none yet |

**Order.** W1 is in progress. W2 and W3 start next, since W2 to W4 is the longest chain and W3 is the other large unit. W5, W6 and W7 take any free slot. The site (#54) starts once W1 to W7 have merged. J1 and J2 join the site after they land, in its own pull request or a later one.

**What each unit owes the site,** for its plan to meet or to reject with a reason:

- **W3, search:** a bar that a page places in `mx-top-app-bar`'s trailing slot, with a trailing slot of its own for the ⌘K hint; a view whose results a page provides, such as `mx-list-link-item` elements; Escape closes it and focus returns to the bar. The index, the ⌘K shortcut and the ranking are the site's. The full-screen view in compact windows is modal. If search comes before the modal rail, which the site doesn't need, search builds the library's first modal surface, as the navigation report says of N4.
- **W4, tabs:** a tab list whose tabs show panels, with manual activation, as Material's _Keyboard navigation_ for tabs says; and tabs that are links to a fragment, which the page selects as `mx-navigation-item` is selected, so the section bar can mark the section in view. Watching the scroll is the site's. Whether link tabs are an attribute or a second element is the plan's decision.
- **W5, shapes:** each shape of the library, from `MaterialShapes.kt` as the loading indicator's are, usable to clip or mask any element at any size. Two shapes can be interpolated, so #520's hero can morph them later. The loading indicator takes its shapes from it. Whether the module gives CSS values, an element or both is the plan's decision.
- **W6, interactive card:** `mx-card`'s variants, with `href` or as a button. The whole box is the target, with the state layer and focus ring of the States board's _Coverage tile_ row. The live instance inside a tile is presentation, so the plan says how it stays out of the tab order and the card's name.
- **W7:** `href` and `target` on an icon button and on a FAB, as `mx-link-button` has, and `download` on the icon button.

**Not needed by v1:** chips (O2: the States board's chip is a sample), the snackbar (a copy button swaps its icon and announces through a live region, as the landing plan says), the modal expanded rail (N4), the rail's section headers and secondary destinations (after #521, by the owner's ruling), the larger app bars, dialogs and sheets.

**The site draws itself:** the code block, as the landing plan decided; tables, which Material 3 doesn't specify; breadcrumbs; the page tree (the owner's ruling); the seed swatches, as a native radio group clipped by W5's shapes; the status glyphs and the size chart; and the status labels, which aren't chips because chips are interactive, as the landing plan said. Each interactive part draws the States board's state layer and focus ring.

## The owner's hypotheses

- **P1,** amend the records to make this design the reference and decide what v1 holds: **taken,** as `RD-108` and `RD-109`. Search results, `/spec/` and Roadmap are in v1, on O1 and on the design.
- **P2,** the order rail, tabs, search, then interactive card, plain tooltip and link icon button, with the toolbar optional: **taken with changes.**
  - Roving focus comes before tabs, which need it.
  - Search starts beside roving focus, before tabs, because both are large and search needs nothing.
  - The shape library joins the set (O3), and the link FAB joins the link icon button.
  - The plain tooltip leaves the set the site waits for. The design draws no tooltip, and the controls are named without one.
  - The toolbar is optional, as P2 says.
- **P4,** the hero's shape row and page-level motion stay out of v1's plan, except for their space: **taken,** in `RD-108` property 5.

## Differences the site plan settles

These don't change what a component unit builds, so they wait for the site's plan.

- **The typeface.** The design sets its text in Roboto Flex, with an ultra-heavy display weight for the hero, page titles and large figures. `RD-48` property 5 loads Roboto, which `RF-110`'s `font: static` gives the components. The site plan decides which face the page loads and whether the components take it.
- **The logo isn't in the rail.** `RD-105` has a menu slot and a FAB slot, and Material's page says _"Don't use a logo as a menu button"_. The design draws the logo in the top bar's row, above the rail's column. So the logo belongs to the page's banner, and the rail starts below the top bar. The rail's FAB then sits `top-space` below the bar, a few pixels lower than drawn.
- **The palette icon's open state** isn't drawn. `RD-109` property 3 says what it holds.
- **Medium windows** aren't drawn. `RD-108` property 3 leaves the choice between the bar with horizontal items and the collapsed rail to the site plan.
- **F4's three fixes:** _Watch on GitHub_ overflows the closing band; Get started's banner says the steps show the published package while step 1's default is the repository, and it doesn't name aube; on the States board, _Not started_ wraps in its segment, and the tabs' focus rings are rectangles where every other ring follows its element's shape. The first two are the site's. The third is W4's: the tab's focus ring follows its own shape.
- **The roadmap's content** in the design is a sample. The site plan generates it from the queue, as the design's `roadmap.json` says.

## Issues to open

The coordinator may open one issue per unit without one: W2 to W7 (W2 and W4 under #481, W3, W5 and W6 under #420, W7 under #420), and J1 and J2 when the owner wants them queued. #54 stays the site, and its description still holds. #174 and #190 stay open and are part of v1 (`RD-108`).

## Not read

- The design's HTML beyond its font header, the dark passes, and the earlier rounds' boards.
- The three design-review passes themselves. Their findings are accepted by the owner, and F4 holds what the relay said travels with the site.
- Material's `components/search`, `tabs` and `cards` pages, and `styles/shape`'s library beyond its count. Each unit's plan reads them.
