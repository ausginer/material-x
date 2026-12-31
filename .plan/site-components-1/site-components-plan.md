# The site's unit S3: the Components page, and a page for each available component

The plan of [`repo:RD-172`](../decisions/RD-172.md), for #736. It holds the readings, the rows, the order of work and the owner's question. The decision holds the properties. Written 2026-12-13 by the architect, on `repo/site-components-1` from `origin/main` at `b0e41a563`.

## The answer in short

- **`/components/` has a tile for each of the copy's 36 components,** in the copy's groups, filtered by status. A tile leads to the component's page, or to its spec page when material-x doesn't have it yet.
- **Each available component whose page the copy holds has `/components/<name>/`,** 27 on the reading of 2026-12-13. The page has a header card, a section bar of link tabs, a playground whose controls come from the manifest, variants, tokens from tproc's store, accessibility notes, and previous and next.
- **What a visitor reads is written by hand,** in one content entry per page. What material-x declares is generated: the elements, the imports, the sizes, the controls and the variants.
- **One question for the owner,** [S3-Q1](#the-owners-question): whether a material-x unit that gives a component its first element writes that component's entry. **The owner answered (a) on 2026-12-13:** it does, in its own pull request.

## Inputs

- `RD-139` property 1, the [site plan](../site-1/site-plan.md#the-sites-units), `RD-108` to `RD-110` and the [landing design plan](../landing-design-1/landing-design-plan.md).
- The round-3 boards `components` and `component-page-buttons`, in the main checkout's git-ignored `.coordinator/landing-screenshots/sketch-3/`, read at their full size and not copied.
- `RD-162` (S2, `/spec/`), `RD-160` (tabs), `RD-143` (the snapshot) and `RD-175`, which supersedes its rest state's clause on animations (added 2026-12-13), `RD-120` (the interactive card) and `RD-134`.
- `RD-169` (S5) and its code on `repo/site-roadmap-1` at `ec1c91868`, with #735, not yet on `main`: `src/components/elements.ts`, `src/components/status.ts` and `readComponents` in `src/spec/copy.ts`. The S5 plan's [_Rulings on the implementation's points_](../site-roadmap-1/site-roadmap-plan.md), on that branch.
- `RD-170` (S6) on `repo/site-picker-1` with #732. S3 shares nothing with it except the theme, which its token swatches follow.
- S1's and S2's code in `packages/site` at `b0e41a563`.
- Mx Architect B's message of 2026-12-13 on the parts that S3 and S4 share, below.

## Readings

All at `b0e41a563` unless named otherwise.

- **The copy's _Components_ page** lists 36 components in its groups. The copy holds 34 of their pages. It leaves out two, each naming another component instead, in `m3-spec/index.md`'s _Pages left out_: Navigation drawer, instead the expanded navigation rail (`components/navigation-rail`), and Segmented buttons, instead the connected button group (`components/button-groups`).
- **The statuses.** S5's report reads 27 of 36 available on 2026-12-13. The S5 ruling of the same day gives Segmented buttons `mx-connected-button-group`, so 28. Each of the 27 has a page in the copy.
- **The manifest.** material-x's build declares 55 elements since tabs merged (#713). Each declaration has its attributes with their types as text. `mx-button`'s `color` is `"outlined"|"elevated"|"text"|"tonal"`, without _filled_, which is the absence of the attribute; `disabled` is `boolean`; `name` is `string`. So the controls need a name for each absence, and only unions of string literals and booleans become controls.
- **The size check.** `packages/material-x/.size-limit.ts` has one row for each entry of `files.json`'s `runtime` list, named by the entry's path, such as `button/button`, and a `complete` row. Each element's module is such an entry.
- **Stories.** Each element's stories are beside its module, as `src/button/button.stories.tsx` with the title `Button/Regular`. Storybook derives a docs page's id from the title.
- **Tokens.** tproc's store holds component sets by name, such as `packages/tproc/tokens/sets/md.comp.button.filled.json`.
- **No API reference for material-x.** `docs-build` builds the API reference of `core` and `box-quad` only, and Storybook's docs pages render material-x's manifest (`.storybook/docs/ApiTables.tsx`).
- **Serialized elements are heavy.** S5's report measures `/roadmap/` at 21,365 B as Astro writes it and 255,386 B (20,483 B after gzip) once the snapshot has serialized 20 cards and the chrome. S2's C4 measures one serialized `mx-icon-button` at 19,465 B. The Components page serializes 36 tiles and 28 previews, and the Buttons page about twenty buttons.

## What S3 builds

1. **The content entries and the icons** of `RD-172` property 12: an entry for each of the 27 components with a page, and an icon for each of the 36 components. The implementer chooses the format, a content collection or modules, and the build's checks name each cause.
2. **The tile** of property 5, as one site component.
3. **`/components/`** of property 3, in place of the stub, with its filter.
4. **`/components/<name>/`** of properties 6 to 11: the tree, the header card with the sizes of property 9, the section bar, the playground and its generated controls, the variants, the token tables and the accessibility notes.
5. **The spec pages' status fact** of property 13, and S2's SP12 changed to match.
6. **The entry's script** of property 15, and Pagefind's section _Components_.
7. **Rows and witnesses** as below, in the site's suite.
8. **The rest check of `RD-175`,** with [its rows](#the-snapshot-at-rest-with-an-infinite-animation). _(Added 2026-12-13.)_
9. **CG3,** a row that no finite animation runs on any built page's first frames, as [its section](#no-finite-animation-on-load) says. _(Added 2026-12-13.)_

## What S3 doesn't build

- **The code card** with tabs, which Home and Get started use. It is S4's. The playground shows one HTML snippet, in the site's code block (S2's), with one copy button.
- **Home's coverage tiles.** Whichever of S3 and S4 merges second puts them on Home, as Mx Architect B proposed and this plan agrees.
- **Anything of material-x.** A page that finds a material-x element that can't do what a row needs stops the unit.
- **The status itself and the mapping,** which are S5's.

## Shared with S4

Agreed with Mx Architect B on 2026-12-13, before either plan was committed:

- **The code card is S4's.** S3 doesn't use it, so neither unit waits for the other.
- **The tile is S3's,** with the previews of S3's entries. Whichever of S3 and S4 merges second puts Home's eight tiles on Home. Which eight is S4's.
- **The routes are `/components/<name>/`,** not `/components/<element>/`, and S4's plan links to them.

## Rows

A row runs against the built site served at `/material-x/` (`RD-139` property 11), with the real copy, manifest, store and reading, unless it names a fixture. The checks of property 12 are called in the row's process for each cause, and one real build with an entry missing is read as failed, as S5's RM4 does.

| Row | Property |
| --- | --- |
| CP1 | **Tiles.** `/components/` has the copy's groups in its order, each with its heading's count of available components over its components, and a tile for each component in the copy's order, 36 in all _(34 since [`RD-272`](../decisions/RD-272.md), dated 2026-12-28)_. Each tile shows its status glyph, its name and its status as text, and an available component's tile shows its first element's tag |
| CP2 | **Where a tile leads.** Each tile of a component with a page leads to `/components/<name>/`, which exists. Segmented buttons leads to `/components/button-groups/` _(superseded by [`RD-272`](../decisions/RD-272.md) on 2026-12-28: Segmented buttons has no tile)_. Each other tile leads to its `/spec/` page, which exists. With scripts disabled, each tile is a link with its `href` (`RD-143` property 1) |
| CP3 | **Previews.** Each tile of a component with a page holds its entry's preview, whose elements are `inert`: none is a tab stop, and the tile's accessible name is the component's name and status. A click on a preview follows the tile's link. A tile without a preview has the placeholder with its component's icon |
| CP4 | **The filter.** _All_ is chosen on load, and each choice's count is its tiles' count. Choosing _Not started_ shows only those tiles and the groups that hold one, and choosing _All_ shows every tile. With scripts disabled, every tile is shown. Reloading after a choice shows _All_ |
| CP5 | **The sources' line** gives the reading's date. A fixture reading with another date gives that date |
| CP6 | **Whole previews.** At 360px, 599px, 840px and 1280px, each tile is no wider than its column, and each box that a preview draws lies inside the preview's area, an icon counted by its element's box, because the rows load no icon font. No element of a preview cuts off its own text. _(Added 2026-12-16.)_ |
| CC1 | **Routes.** The build has `/components/<name>/` for each component with a page and no other route under `/components/`. With a fixture mapping that gives a component of the copy no element, that component has no page, and its tile leads to its spec page |
| CC2 | **The header card.** On `/components/buttons/`, each of the component's elements is listed with its import line and its size, the status is _available_, the spec links lead to `/spec/components/buttons/` and its `.md`, the Storybook link names the docs page of `src/button/button.stories.tsx`'s title, the source link names `packages/material-x/src/button/`, and _Original_ is the copy's first tab's address |
| CC3 | **Sizes.** Each element's size on each page is, to one decimal in kB, the size that `size-limit --json` gives its row from material-x's build |
| CC4 | **The section bar.** Its tabs link to the page's sections in order, and a page without variants or tokens has no tab for them. On `/components/buttons/`, and on a page whose last two sections can't reach the top of the window, the selected tab is the one that `RD-172` property 6 gives, and no other tab has `aria-current`: after a scroll down to _Tokens_; after a scroll back, until _Variants_ is the last section that has reached its place; after a press on each tab in turn; after a load whose address names each section; and after a scroll to the page's end. With scripts disabled, each tab is a link with its `href`. _(Amended 2026-12-16: it read "Scrolling to *Tokens* selects its tab".)_ |
| CC5 | **Controls from the manifest.** On `/components/buttons/`, the controls are the subject's attributes whose types are unions of string literals or `boolean`, less the entry's left-out ones, each union with its absence first under the entry's name. With a fixture manifest that adds a value to `color`, the control has that value |
| CC6 | **A control changes the subject.** Choosing _Tonal_ sets `color="tonal"` on the subject and in the code, choosing the absence removes the attribute from both, and turning _Disabled_ on sets `disabled`. The copy button copies the code as shown. With scripts disabled, the code is the entry's markup |
| CC7 | **Variants.** On `/components/buttons/`, each controlled attribute with a choice of values has a row with one instance for each choice, its absence included, each labelled. On every component page, each variant instance's subject draws a box wider and higher than 0, its own or a node's of its root. `/components/dialogs/` and `/components/snackbar/` have no _Variants_ section and no tab for it. _(The last two sentences added 2026-12-16.)_ |
| CC8 | **Tokens.** Each table holds its set's tokens as tproc's store gives them, each with its full name, its value and its resolved value, and a colour with its role, each compared with the store's own _(the comparison added 2026-12-16)_. A colour's swatch has the colour of its role's custom property in the page, in the light and the dark scheme. Each row's copy button copies the token's full name |
| CC9 | **Previous and next.** Each page's previous and next lead to the neighbouring pages in the copy's order, and the first and the last lead to `/components/` |
| CC10 | **The tree.** On each page, the tree lists the components with a page under their groups, and the current page's link has `aria-current="page"` in an open group. With scripts disabled, each is an `<a>` with its `href` |
| CC11 | **The build refuses a mismatch.** Each cause of property 12 fails the build with a message that names the component and the file |
| CC12 | **Columns.** On `/components/buttons/`: at 599px and 700px, one column, with the tree in a closed disclosure above the article; at 840px and 1280px, the tree beside the article. On `/components/`, the tiles are in one column at 360px and in more than one from 600px, each at least 200px wide. The same holds with scripts disabled. At 360px, 412px and 599px, on `/components/` and on every component page, the document is no wider than the window, and each choice of the filter and of the playground's controls can be brought into view by a scroll that a visitor can make, and pressed. At the same widths, each choice's label, its count included, is on one line. At 360px, on `/components/` and `/components/buttons/`, with a row of choices scrolled to its end, the last choice's focus indicator lies inside the row's area. _(The tile's width and the last three sentences added 2026-12-16.)_ |
| CC13 | **Opening and closing.** On `/components/dialogs/` and `/components/snackbar/`, by a mouse, by touch and by a keyboard: _Show_ opens the subject, each button that the open subject draws closes it, and _Show_ opens it again. The same holds for a full-screen dialog. No other component page has _Show_, Tooltips included. _(Added 2026-12-16.)_ |
| CC14 | **The instance's state.** In the playground, each press gives the state of `RD-172` property 7, and the code and the subject's controls show it: a checkbox and a switch, each pressed twice; a mixed checkbox; the second radio button, then the first; another option of the select; the second tab, whose panel is then shown; the second item of the navigation bar and of the navigation rail, with the page's scroll and address as they were. On `/components/radio-button/`, after a press on the second radio button, turning the _Checked_ control on selects the first alone, and turning it off leaves none selected, in the instance, the code and the control. A press on the second tab of one variant instance on `/components/tabs/` selects it in that instance alone. _(Added 2026-12-16, and the radio button's control later that day.)_ |
| CC15 | **The tooltip's description.** In the built `/components/tooltips/`, the playground's anchor, whose tooltip's text is its `aria-label`, has an empty `aria-describedby` in the page's HTML and in the code shown, and no description once the tooltip is defined. _(Added 2026-12-16. Amended 2026-12-25 for #1028: it read "the playground's anchor has the tooltip's text as its description, and neither the page's HTML nor the code shown has `aria-describedby` on the anchor".)_ |
| CC16 | **Width.** Each slider and each linear progress indicator, on its tile, in its playground and in its variant rows, is at least 120px wide, at 360px and at 1280px. _(Added 2026-12-16.)_ |
| CS1 | **The status fact.** `/spec/components/buttons/`'s facts say _available_ and link `/components/buttons/`. The spec page of a component without elements in the real build, such as `components/carousel`, says its status as text with no link |
| CG1 | **No jump, no flash, no runtime.** On `/components/` and `/components/buttons/`, at 599px and 1280px, `RD-139` property 4 holds for the filter, the tiles and their previews, the header card's links, the section bar, the playground's elements and controls and the variants, as S2's SP16 measures them. The pages carry no Astro runtime and no script but the site's entries (S1's G2) |
| CG2 | **Search.** A word that is only in `/components/buttons/`'s summary or accessibility notes finds that page, with the section _Components_. A word that is only in its code or its token tables finds no component page |
| CG3 | **No finite animation on load.** On every page that the build writes, at 1280px, with scripts on and with scripts off, the document and every shadow root in it run no animation but an infinite CSS animation (`RD-175` property 1) from the first frame that draws the page until two frames after the load event and, with scripts on, after every material-x element that the page draws is defined. A transition, a CSS animation with a finite iteration count and an animation that a script starts all count, and so does one that starts and ends inside that window. _(Added 2026-12-13. Amended the same day: it read `document.getAnimations()`, which lists no animation of a shadow root's nodes.)_ |
| CG4 | **Every icon.** On `/components/` and on each component page, the page's icon font request names every icon that the page draws, in its markup and in every shadow root, on load, after each choice of each control and after each press of CC14. The row reads names and needs no network. _(Added 2026-12-16.)_ |

**Witnesses,** each a mutation that removes a row's mechanism and fails its row: one tile left out, and a group's count from all its components (CP1); Segmented buttons leading to its Material page (CP2, superseded with its sentence by `RD-272`); a preview without `inert` (CP3); the filter hiding tiles and not their empty groups, and the choice stored (CP4); the date written in the page (CP5); a page for a component without elements (CC1); the import line without `.js` (CC2); gzip in place of Brotli (CC3); the scroll's selection removed (CC4); controls listed in the entry (CC5); the code not updated on a change (CC6); the absence left out of a variant row (CC7); a swatch drawn from the store's light value (CC8); previous and next in the tree's order reversed (CC9); `aria-current` left out (CC10); each check of property 12 made a no-op, one at a time (CC11); the 840px query removed (CC12); the fact's link on every component (CS1); the previews' elements left out of the serialization (CG1); the page's code outside `data-pagefind-ignore` (CG2); finding A's fix reverted, which fails CG3 on `/components/` and `/components/checkbox/`, with scripts on and with scripts off (CG3). _Added 2026-12-16:_ a selection that only a section entering the window's top changes, and the press left out of the selection, one at a time (CC4); the variants of Dialogs drawn again (CC7); every value written as _wrong_, and every role as `md.sys.color.error`, one at a time (CC8); the closing left out (CC13); each element's answer left out, one at a time, the code and the control left unchanged, and the _Checked_ control setting the subject's attribute alone (CC14); the entry without its empty `aria-describedby` (CC15, amended 2026-12-25: it read "`aria-describedby=""` in the entry again"); the width's rule removed (CC16); a tag that widens its tile, and the navigation rail's preview as it was (CP6); and the icons of the entries' markup alone (CG4).

**Engines.** CC12 and CG1 read layout and media queries, CP3 reads `inert`, and CG3 reads when an engine starts an element's animations, which engines implement differently. S3 asks for a feature proof, and its rows run in the three engines' jobs.

**Measured and reported, not budgeted:** each page's HTML as Astro writes it and after the snapshot, raw and after gzip; what each page loads as script, raw and after gzip; the time that measuring the sizes adds to the site's build; and the time that CG3 adds to the site's rows in Chromium.

## The snapshot at rest with an infinite animation

_Added 2026-12-13, with [`repo:RD-175`](../decisions/RD-175.md)._ `mx-loading-indicator` runs infinite CSS animations, and so do the two progress indicators in their indeterminate and wavy forms. `RD-143` property 2's rest check waited for every running animation, so it waited out its bound on `/components/`, `/components/loading-indicator/` and `/components/progress-indicators/`, and the build failed. `RD-175` supersedes that clause. S3 implements it in the rest check (`packages/site/src/snapshot/page.ts`'s `checkRest`), with these rows. The rows name no engine. CR1 to CR3 read the snapshot, which runs where the build runs (`RD-143` property 2). CR4 reads how each engine upgrades an animated element, and it runs in the three engines' jobs with S3's other rows.

| Row | Property |
| --- | --- |
| CR1 | **Rest with an infinite CSS animation.** In the real build, the rest check on `/components/`, `/components/loading-indicator/` and `/components/progress-indicators/` reports no running animation, and returns before its bound |
| CR2 | **Every other animation still holds off rest.** On a fixture page, the rest check reports rest only once a finite CSS transition and a finite CSS animation that run at load have ended. On a fixture page where a script starts an infinite animation with `animate()`, it waits out its bound and reports that animation as running. On a fixture page where a finite transition or a finite CSS animation runs on a node of an element's shadow root, the rest check reports rest only once it has ended, and an infinite CSS animation on such a node doesn't hold off rest. _(The shadow root's cases added 2026-12-13.)_ |
| CR3 | **The same bytes.** The snapshot's rows _"should serialize the site to the same bytes a second time"_ and _"… with the network available"_ pass with CR1's pages in the build |
| CR4 | **The upgrade doesn't restart the animation.** On `/components/loading-indicator/`, loaded with material-x's definitions held back until the page has drawn, as the site's rows of `RD-143` property 4 hold them back, each infinite CSS animation that the indicator runs before the definitions load, on its host, a pseudo-element of its host or a node of its root, has after the upgrade an animation of the same name on the same part, still running, whose current time hasn't gone back. The part of a node is the node that takes its place in the root. The same holds for an indeterminate circular and an indeterminate linear indicator on `/components/progress-indicators/`. _(Amended 2026-12-13: it read "each CSS animation that the indicator's host runs … is the same animation after the upgrade", which no node that the upgrade replaces can have.)_ |

**Witnesses,** each a mutation that removes a row's mechanism and fails its row: the exemption removed, so that every running animation holds off rest, which fails the build on `/components/loading-indicator/` (CR1); every running animation exempted, for the transition and the finite animation, and the exemption by iteration count alone, without the condition that a sheet declared the animation, for the script's animation (CR2); a recomputation of the host's style between the emptying of its root and the adoption of its sheets, such as a read of its computed `animation-name` there, which cancels the animation (CR4); the rest check reading `document.getAnimations()` alone, for CR2's shadow root's cases. CR3 has no witness of its own: it is an existing row, and S3's pages are its new input.

**CG1 measures an animated element by its box.** The indicators' animations draw inside their hosts and don't change their boxes, and CR4 reads the animations themselves.

**Stop for the architect if** CR4 fails unmutated in an engine, or its witness can't make it fail in an engine; CR3 fails with an indicator's page in the build; or a page reaches rest only because an animation that isn't an infinite CSS animation is exempt.

**The progress indicators restart at the upgrade.** _(Dated 2026-12-13, on the S3 implementer's stop, read in [the report](site-components-report.md) at `fd4a0e18e`.)_ CR4 failed unmutated for `mx-circular-progress-indicator` and `mx-linear-progress-indicator` and passed for `mx-loading-indicator`. The progress indicators run their infinite animations on nodes of their shadow roots, and the upgrade replaces those nodes (`RD-143` property 4), so each animation starts again from 0. The loading indicator's run on `:host::before`, which the upgrade keeps. The same report found that the rest check never read an animation of a shadow root's nodes. Finding A is #741 and finding B is #742. The ruling:

- **`RD-175` property 3 stands, and so does the exemption.** The restart is a defect of the progress indicators, registered as #744. S3 changes no material-x file for it. `RD-175` has a dated note on the reading.
- **S3 keeps the progress indicators' preview, its indeterminate playground and its variants, and waits for #744 as it waits for #741.** Until #744's repair is on this branch, CR4 fails for the two indicators, and S3 records it and doesn't work around it: no indicator is made determinate, no wavy instance is left out, and no animation is left out of CR4. Once the repair is on `main`, S3 merges `main`, and CR4 passes for the three indicators.
- **The rest check reads the animations of the document and of every shadow root in it,** each root that the snapshot serializes, nested ones included. `RD-143` property 2's rest state is about the page's animations, and `document.getAnimations()` lists none of a shadow root's nodes. So since S1 the rest check hasn't waited for a ripple, a transition or a finite animation inside an element, and `RD-175`'s exemption reached only animations on a host. CR2 has the shadow root's cases. CG3 reads the same set. A page that built before and now waits out the bound has a finite animation, or an animation that a script starts, running at rest inside an element, which stops the unit for the architect.

## No finite animation on load

_Added 2026-12-13, on a proposal that Mx Architect Explainer forwarded at the owner's request and that the owner confirmed in chat, relayed by the coordinator._ The checkbox's reveal plays on its first render and again at its upgrade, so the checked boxes of `/components/`'s Checkbox tile and of `/components/checkbox/` draw a check in motion on load. That is finding A, which Mx Architect B registers against material-x. CG1 reads only `/components/` and `/components/buttons/`, and it reads boxes, so it doesn't see the reveal. CG3 reads every page that the build writes.

- **CG3 reads properties that are already decided.** `RD-143` property 3 gives a serialized element, from the first frame that draws it, the drawing that it has after its upgrade, and property 4 lets the upgrade draw no frame that shows it otherwise. `RD-139` property 4 lets a box change after the upgrade only through an element's own transition of a state that a script sets, and the site has no such state (`RD-143` property 3). A finite animation that runs on load draws frames that the page at rest doesn't have, before the upgrade or at it. So CG3 is a row of those properties, which `RD-172` property 15 applies to S3's pages, read over every page of the build. No decision changes.
- **It is among `RD-172`'s rows, beside CG1, and not under `RD-175`.** `RD-175`'s properties say what rest requires of the snapshot, and its rows read the build's rest check. CG3 reads what a visitor's browser draws on load, which is what CG1 reads on two pages.
- **One notion of a finite animation.** CG3 exempts what `RD-175` property 1 exempts from rest, an infinite CSS animation that a sheet declares, and nothing else, so a change of that notion changes both. An infinite CSS animation that the upgrade restarts is CR4's to read.
- **The reading starts with the page.** A reveal can end before the load event, and an instrument that reads only after it misses the reveal. So in each state the reading starts at the page's first frame. With scripts off, the row may read the page with the site's `customElements.define` calls held back, as `packages/site/tests/support/snapshot.ts`'s `held` state holds them: the page then runs a script of the row's own from its first frame and draws its material-x elements as a reader without scripts sees them.
- **It is cheap.** One width and two loads a page. The time that it adds is measured and reported.

**The order of work against finding A's fix:**

1. S3 writes CG3 at step 5 or earlier, and keeps the checked boxes, as the owner told S3's implementer. Until finding A's fix is on this branch, CG3 fails on `/components/` and `/components/checkbox/`. That failure is the row reading the defect, and S3 records it and doesn't work around it: no page, element or animation is exempted, no checkbox is unchecked, and the rest check doesn't change.
2. Finding A's fix is material-x's, in its own unit and pull request. S3 changes no material-x file for it.
3. Once the fix is on `main`, S3 merges `main` into this branch. CG3 then passes unmutated, and the fix reverted in S3's tree fails CG3 on both pages, with scripts on and with scripts off. S3's report holds both readings.
4. S3's pull request isn't proposed for merging before then: `verify` fails on CG3 until the fix is in, and the owner merges S3 only after the checkbox is fixed.

**Stop for the architect if,** with finding A's fix in, CG3 fails unmutated on a page or through an element other than the checkbox; a page fails it only through a transition of a state that the page's script sets after the upgrade, which `RD-139` property 4 allows; the reading can't start at the page's first frame in an engine; or finding A's fix reverted doesn't fail CG3 in one of the two states.

## Order of work

S3 reads `RD-169`'s status, mapping and components, which are on #735's branch. Its implementation starts once #735 is on `main`, by merging `main` into this branch. If the owner wants it sooner, the branch merges `origin/repo/site-roadmap-1`, and its pull request's base is that branch, as [_Stacks_](../../.agents/docs/agent-workflow.md#stacks) says.

1. The entries, the icons and the build's checks (CC11), with the entry for Buttons first and the rest after the pages work.
2. The sizes (CC3), as a build step that reads material-x's build.
3. The component page and its sections (CC1 to CC10, CC12), on Buttons, then on every component.
4. The tile and `/components/` (CP1 to CP5).
5. The status fact (CS1), the entry's script, search and the measurements (CG1, CG2).

`RD-175`'s rest check and CR1 to CR4 go in before the first build that holds an indicator's page, at any step. _(Added 2026-12-13.)_

CG3 goes in at step 5 or earlier, and S3 merges only after finding A's fix, in the order that [its section](#no-finite-animation-on-load) gives. _(Added 2026-12-13.)_ S3 merges only after #744's repair too, as [the ruling on the progress indicators](#the-snapshot-at-rest-with-an-infinite-animation) says. _(Added 2026-12-13.)_ S3 merges only after #748's repair too, as [the ruling on the text fields' notch](#stop-for-the-architect-if) says. _(Added 2026-12-14.)_ PL-4's rows on `/components/` wait for #748 and #741 too. _(Added 2026-12-15.)_

## Stop for the architect if

- a material-x element of a page can't do what a row needs, or a preview or an instance draws differently once the snapshot has serialized it;
- the sizes can't be measured without a new entry in the lockfile, or measuring them adds more than a minute to the site's build;
- a page's HTML after the snapshot is more than 150 kB after gzip;
- a component with a page has a subject that no attribute control fits, so that its playground would need controls of its own;
- the build needs the network.

**The text field's value.** _(Dated 2026-12-13.)_ The first condition above fired on `mx-text-field`: a field with a `value` draws differently once the snapshot has serialized it. That is finding B, which Mx Architect B registers against material-x. S3's implementer dropped the value from the Text fields entry's preview. The ruling:

- **The stopgap is accepted.** No property of `RD-172` asks an entry for a value. Read in S3's working tree on 2026-12-13, `76d5a5372` and its uncommitted changes: the entry of `/components/text-fields/` (the copy's `components/text-fields`) gives `mx-text-field` no `value`, in its preview or in its playground's markup. `value` is a `string` attribute in material-x's manifest, so the playground has no control for it (property 7), no variant row draws a field with one (property 8), and the code block shows the markup without it. A value that a visitor types into the live playground isn't serialized. So no text field that the build serializes on an S3 page has a value.
- **Until finding B's fix is on this branch,** no entry gives an `mx-text-field` a `value`, and the feature proof checks it. S3 doesn't wait for the fix.
- **After the fix,** an entry may give the field a value again, in any unit. That unit's rows show that the serialized field draws as it does after its upgrade.
- **The outlined field's notch.** _(Dated 2026-12-13, on the S3 implementer's report.)_ An outlined `mx-text-field` writes its notch's measured width into its root, and the build wrote `42.515625px` without the network and `42.5px` with it, so PL-7, the snapshot's row of the same bytes with the network available, failed with an outlined preview. The preview is now a filled field, and no serialized `mx-text-field` on an S3 page is outlined: the playground's `outlined` control turns it on only after load. This is accepted as a stopgap, as the value's is. It is not #742, whose subject is the value, and #742 isn't amended. Whether the build draws with another font when the network is available, or the measurement itself differs, isn't read, so the notch is proposed as an observation of its own. _Superseded on 2026-12-14 by the next item: a filled field writes the width too._
- **The text fields' notch.** _(Dated 2026-12-14, on the S3 implementer's stop, read in [the report](site-components-report.md) at `25e2b4aa3`.)_ The previous item rests on a premise that no run of PL-7 read: that a filled field has no notch. A filled `mx-text-field` writes its notch's measured width into its root as an outlined one does, and PL-7 fails unmutated with the filled preview: `44.6875px` without the network and `44px` with it on `/components/`, and `42.515625px` and `42.5px` on `/components/text-fields/`. It fails the same way with the rest check of `fd4a0e18e`, so this unit's rest check didn't cause it. #748, revision 2, covers the filled field. The ruling:
  - **The stopgap is withdrawn.** A filled preview doesn't keep the width out of the build, so it gives PL-7 nothing. The Text fields entry's preview goes back to the outlined field that it had before the stopgap, because the filled one served only the stopgap. With the outlined preview, `/components/` is the page that #748's witness of `RD-143` property 2 names.
  - **S3 waits for #748, as it waits for #741 and #744.** Until #748's repair is on this branch, PL-7's row of the same bytes with the network available fails, and so CR3 fails. S3 records the failure and doesn't work around it. It leaves no text field out of a page or the build, and it doesn't change a field's markup to avoid the width. The snapshot doesn't strip, round or replace the width, and PL-7 isn't relaxed. S3 changes no material-x file for it. Once the repair is on `main`, S3 merges `main`, and PL-7 and CR3 pass.
  - **`mx-select`** writes the width too: `0px` on `/components/` and `34.5px` on `/components/menus/`, the same in both builds. #748's witness names a serialized `mx-select`, and S3 does nothing for it.
- **PL-4 and the notch at the upgrade.** _(Dated 2026-12-15, on the S3 implementer's stop, read in [the report](site-components-report.md) at `97018f327`.)_ PL-4's four rows on `/components/` fail through the outlined preview, whose notch has no width from the upgrade until the observer writes it. The [ruling](notched-outline-ruling.md):
  - **The four rows belong to #748,** which now requires the upgrade's reads, and they wait for it with PL-7 and CR3. They wait for #741 too, because PL-4 also reads the animations that run before the definitions load, and the Checkbox tile's reveal is one.
  - **S3 changes nothing for it.** The preview stays outlined with the width that its content gives it, PL-4 isn't relaxed, and the rows' failure is recorded.
  - **After the repair,** the preview is wider, because an outlined field then has room for its label at rest. S3 merges `main` and reads PL-4, PL-7 and CR3 on `/components/`: PL-4 in the three engines' jobs, and PL-7 and CR3 where the build runs. _(Corrected 2026-12-16: it read "in the three engines" for the three. PL-7 and CR3 compare the bytes that the build wrote, which no engine that reads the page changes, as CR1 to CR3's paragraph already says.)_ #748's own rows are on the snapshot's fixture, because `main` has no page with a field, so these rows are the repair's only reading on the site's fonts.

## Rulings on the feature proof

_Added 2026-12-16 by the architect,_ on the coordinator's task, on the [feature proof](../reviews/site-components-1/feature-proof-claude.md) of #743 at `94b52b6ef`, which didn't accept it. [`RD-172`](../decisions/RD-172.md) has an amendment of the same day, and [`RD-181`](../decisions/RD-181.md) is new. The rows above marked with the date are theirs.

**One rule settles `reviewer-6`, `reviewer-7` and the question:** material-x leaves state, opening and closing to the page, and on a component page the site is that page.

| Point | Ruling | Where |
| --- | --- | --- |
| reviewer-1 | A press or an address decides the tab until the visitor scrolls. After a scroll it is the last section that has reached its place, and at the page's end the last one | `RD-172` property 6, CC4 |
| reviewer-2 | The request names the icons of every state that a visitor can reach, and not only those drawn on load, because CC14's presses draw new ones | property 15, CG4 |
| reviewer-3 | The tag ends in an ellipsis, as on the board, and the preview is whole | property 5, CP6 |
| reviewer-4 | The width comes from the site's styles and not from the entry's markup, which a visitor copies | properties 7 and 12, CC16 |
| reviewer-5 | The snapshot accepts the attribute that the tooltip's reference leaves, and the entry's `aria-describedby=""` goes | `RD-181`, CC15 |
| reviewer-6 | No _Variants_ for a subject that draws nothing until a script opens it. The control and _Show_ give each choice | property 8, CC7 |
| reviewer-7 | Each button of the opened subject closes it | property 7, CC13 |
| reviewer-8 | From 360px up. A wide row of choices or instance scrolls in its own area, or wraps | property 14, CC12 |
| reviewer-9 | As the review requires | CC8 |
| The question | Yes: the page keeps the state, in the playground and in the variants, and the code and the controls follow | properties 7 and 8, CC14 |
| PL-7 and CR3 | They run where the build runs. The sentence that asked for three engines is corrected | [_Stop for the architect if_](#stop-for-the-architect-if) |

**The Radio button page's _Checked_ control.** _(Added 2026-12-16 by the architect, on the report's [open point](site-components-report.md#open-1) at `4378a45cc`.)_ Turning it on selects the subject as a press on it does, so the instance's other radio button is no longer selected. Turning it off leaves none selected. `RD-172` property 7 says it, and CC14 reads it. It is the only control that this changes: no other playground's subject is one of several elements of which the page selects one.

**reviewer-5 isn't a removal alone.** Without the attribute, the build fails: the tooltip's reference writes `aria-describedby=""` on the page's anchor, and the snapshot refuses a page that a script changed. That is the likely reason why the entry had it. The architect's probe read both, and read the description in the three engines with the exemption ([reading](checks/tooltip-description-2026-12-16.txt), [script](probes/tooltip-description.ts.txt)).

**Previews that are cut off today.** The architect viewed the built `/components/` at 1280px in Chromium, beside `reviewer-3`'s six wide tiles: the navigation rail, which the Navigation drawer's tile shows too, has its second item outside the preview; the dialog's card, the divider and the list are cut at the bottom; and the tab _Flights_ loses its last letter. The entry's markup, the area's size or a smaller scale may repair each, as the implementer chooses.

**Two rows of PL-7,** for `RD-181`, beside the snapshot's failing fixture pages:

- a fixture page whose script sets an element's `ariaDescribedByElements` is serialized, and its written HTML has no `aria-describedby` on that element;
- a fixture page whose script writes `aria-describedby=""` with `setAttribute` and no reference fails the build, which names the change.

Their witnesses: the exemption removed, which fails the first row and the build of `/components/tooltips/`; and every empty ARIA attribute exempted, which fails the second. _(Dated 2026-12-25: that page has no described anchor since #1028, so the exemption's removal fails the first row and the first of the next two.)_

**Two more rows of PL-7,** for [`RD-249`](../decisions/RD-249.md), in the same place: _(Added 2026-12-25, for #1126.)_

- a fixture page with an `mx-tooltip` around a button that has no `aria-describedby` is serialized, and its written HTML has neither `aria-describedby` nor `data-mx-described` on the button. The fixture uses the element itself, so the row also fails when the tooltip writes another attribute on its anchor;
- a fixture page whose script writes `data-mx-described=""` on an element without a reference fails the build, which names the change.

The first fails at `46b2046e1`. Its witness is the new exemption removed, and the second's is the mark exempted without a reference.

**Next:** _(dated 2026-12-16, after the repairs at `4378a45cc`)_ the implementer adds the _Checked_ control's answer with CC14's new steps and their witness, and the second amendment's status sentence in `RD-172`. The recheck then reads what the repairs and this changed. _Until then, the paragraph began:_ "the implementer repairs the nine findings with these rows and witnesses, and `RD-172`'s and `RD-181`'s status sentences, on this branch. Then the review is repeated for what changed." CC4, CC13, CC14, CP6 and CC12 read scrolling, touch, the top layer and layout, which engines implement differently, so the recheck repeats their witnesses in the three engines.

**Stop for the architect if** a press on an element of a playground can't be answered from its documented events; a preview can't be drawn whole at a size at which it is recognised in a tile 200px wide; or the snapshot refuses another change that a material-x element makes to the page.

## Ruling on the recheck

_Added 2026-12-16 by the architect,_ on the coordinator's task, on the [recheck](../reviews/site-components-1/recheck-claude.md) of #743 at `1f8168dd9`.

**`recheck-3` is the site's to repair, in #743, and #743 waits for it.** `RD-172` property 14 has a third amendment of the day, and CC12 reads it.

- **Why the site, and now.** The rows of choices are the site's, and they already scroll. The site's link buttons already keep one line by a rule of the site (`chrome.styles.css`). The repair is a few declarations, and the implementer is on this branch for `recheck-1` and `recheck-2` anyway.
- **Why not only in material-x.** What a button does with a label that doesn't fit is #294, which is open for every button. material-x's documentation tells a page today that a label breaks between its words, so a change there is a change for every page, and the owner's to answer. #743 doesn't wait for it. The connected group needs no rule of its own: the label is the button's.
- **What was read** ([labels](checks/choices-labels-2026-12-16.txt), [focus](checks/choices-focus-2026-12-16.txt)), in the three engines, which agree:
  - the labels of the finding, and _Extra small_ on `/components/sliders/` at 840px too, where the tree's column narrows the article. No other button of the 28 pages breaks its label at the six widths read;
  - with the labels kept on one line, no label breaks, no page scrolls sideways and the last choice can be scrolled to;
  - at 360px, the last choice ends at the row's edge, which cuts off its focus indicator, 5px wide. That is so today, and the labels on one line alone would leave 1.6px of room at 599px too, where there are 8px today. With the group as wide as its content, the row has its 8px at the end.

**What the implementer owes on this branch:**

1. **The row of choices as `RD-172` property 14 now has it,** for the filter and for every playground's controls.
2. **CC12's new sentences,** with a witness for each, one at a time: the labels allowed to wrap, which fails at 360px on `/components/` and `/components/sliders/` with the fonts that the rows use; and the group no wider than its row, which fails the focus indicator's sentence.
3. **`recheck-1` and `recheck-2`,** as the review states them. Both are the implementer's: CC12 and CP6 already asked for what these rows don't read. CC12 now says _a scroll that a visitor can make_. Its witnesses are the two mutations that survived: the playground's rows of choices as at `94b52b6ef`, and `overflow-x: hidden` on the rows of choices. CP6's is the rule for the width of `mx-tabs` removed.
4. **The third amendment's status sentence** in `RD-172`.

**Not asked for.** When the arrow keys move focus to a choice that is partly outside the row, the browser mostly doesn't scroll the row, so that choice stays partly cut until the visitor moves on or scrolls. A focused native button that is partly outside its scroll area stays so too, in the three engines. It is there today, and no property of this unit covers it.

**Next:** the implementer, with the four points above. Then a recheck limited to the three findings can accept the unit, as the review says. It repeats the witnesses of CC12 and CP6 in the three engines, because they read layout and scrolling.

## The owner's question

### S3-Q1 — Does a material-x unit that gives a component its first element write that component's site entry?

A component becomes available when material-x's build declares its first element (`RD-169` property 5). From then on it has a page, which needs a content entry: a summary, the preview and playground markup, the token sets' names and the accessibility notes.

- **(a) Recommended.** The material-x unit writes the entry in its own pull request, and the site's build fails without it, naming the component and the file. The unit's implementer knows the component best, and its review reads the entry. The component's page is there at the next build. It adds a site file to each such unit, as `RD-169`'s row already adds a line of the mapping, and [_One branch and one pull request per unit_](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit) already puts a feature's component page with the feature.
- **(b)** An available component without an entry has a page generated from the manifest alone: its first element with its default slot's text, the generated controls and no notes. A later site unit writes the entry. A material-x unit touches no site file, but the page is thin until then, and the build can't tell an entry that was forgotten from one that is due.
- **(c)** An available component without an entry has no page yet, and its tile leads to its spec page with its status _available_. Nothing is thin, but an available component is shown as though it weren't.

**Answered on 2026-12-13 by the owner,** relayed by the coordinator: **(a).** A material-x unit that gives a component its first element writes that component's content entry in its own pull request, and `RD-172` property 12 cites the answer. Until then, the plan and property 12 read (a) as the recommendation, so no property, row or step of work changes.

- **Enforced in that unit's pull request.** `verify` runs the site's rows on every pull request that changes source, and they build the site, so a missing entry fails that pull request, naming the component and the file (CC11).
- **Before S3 merges,** `main` has no content directory. S3 writes the entry of each component that is available when it merges, and its build names any component that a merge of `main` makes available, as step 1 of the order of work does for the 27.

## Issues

- **#736's description** still holds, and its size stays _large_. _(Dated 2026-12-13, at S3-Q1's answer:)_ except its words _"code tabs"_. S3's playground shows one HTML snippet, and the code card with tabs is S4's ([_What S3 doesn't build_](#what-s3-doesnt-build)). The coordinator corrects the description.
- _(Superseded by [`RD-272`](../decisions/RD-272.md) on 2026-12-28, on the owner's ruling: the copy's left-out entries aren't components of the site.)_ **S5's ruling on Segmented buttons applies to the Navigation drawer as well.** The copy leaves the drawer out for the expanded navigation rail, which `mx-navigation-rail` draws (`repo:RD-105`). The coordinator may route it to #735. It changes S5's mapping and the counts, and none of S3's properties.

## Not read

- The boards' dark passes, the phone boards and the States board beyond the tile's row.
- Material's pages beyond the copy.
- The content of each entry: the implementer writes it, and the review reads it.
