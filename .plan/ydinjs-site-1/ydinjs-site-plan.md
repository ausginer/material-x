# The site of ydinjs

**Status: planned 2026-12-29 by the architect, on the coordinator's task for #1211, on `repo/ydinjs-site-1` from `origin/main` at `2b1ffdacf`.** The decisions are [`repo:RD-275`](../decisions/RD-275.md) (the two levels and Home), [`repo:RD-276`](../decisions/RD-276.md) (the addresses and the move), [`repo:RD-277`](../decisions/RD-277.md) (the colors), [`repo:RD-278`](../decisions/RD-278.md) (the package pages) and [`repo:RD-279`](../decisions/RD-279.md) (the roadmap). Nothing is implemented. This branch holds the plan alone, and each unit below has its own branch and pull request. The owner answered the plan's two questions on the same day, under [_The owner's answers_](#the-owners-answers), and none is open.

## What changes for a visitor

- The site is at `ydinjs.ausginer.com`. Its first page presents ydinjs and its four projects. Today's site is the project Material X, under `/material-x/`.
- drag, box-quad and core each have three pages: an Overview with live demos, a Guide and a Changelog.
- The top bar says which project the page is about and switches between projects. The rail, or the bar on a phone, has the sections of that project.
- Each project has its own color, and one pick in the palette recolors all of them.
- One roadmap and one search are for all projects.
- Each old address leads to its page.

## The design

The owner accepted round 4.1 on 2026-12-29. The designer's files aren't in git, so this section and the [pictures](boards/) are the record of it. They are copies of the designer's 15 pictures at a width of up to 1440px. The coordinator keeps the originals, with the boards' HTML, in the main checkout's `.coordinator/`.

| Board | What it settles |
| --- | --- |
| [Navigation on two levels](boards/navigation-on-two-levels.webp) | the top bar, the switcher, the rail, the phone, the search |
| [ydinjs Home](boards/ydinjs-home-desktop.webp), [dark](boards/ydinjs-home-dark-pass.webp), [phone](boards/ydinjs-home-phone.webp) | `/` |
| [Material X Home](boards/material-x-home-only-what-changes.webp) | the four changes of today's Home |
| [drag](boards/drag-package-page-overview.webp), [dark](boards/drag-dark-pass.webp), [phone](boards/drag-phone.webp), [parts](boards/drag-parts-keyboard-touch.webp) | a package's Overview, and the states of a drag |
| [drag's Guide](boards/drag-guide-one-page.webp), [Changelog](boards/drag-changelog-before-the-first-release.webp) | the other two pages |
| [box-quad](boards/box-quad-overview-the-same-template-less-content.webp), [its Guide](boards/box-quad-guide.webp) | the template with less content |
| [Roadmap](boards/roadmap-one-for-all-of-ydinjs.webp) | `/roadmap/` |
| [Color picker](boards/color-picker-on-a-projects-page.webp) | the picker on a project's page |

**The owner's decisions on it:** the heading _Building a core for the web._; the angles of the hues; swatches that show the project's color; two lines under the picker on a package's page; a start in _Tonal spot_, although the boards are drawn in _Vibrant_; and drag's browser versions at its first release.

### The chrome

- **Top bar, desktop:** mark, divider, the project's name with its shape and the switcher's button; the search field _Search ydinjs_; _Roadmap_; _API_ and _Storybook_, each with an arrow that points out; palette; dark mode; GitHub with its stars. Without a project: the whole logo in place of the first three.
- **The switcher's list:** for each project its shape with its icon, its name and its status, a check on the current one, then a divider and _All of ydinjs_.
- **Rail:** collapsed, with an icon and a label for each section. Material X's has the _Get started_ FAB above.
- **Phone:** in the bar the mark, the project's name with the switcher, the search icon and the overflow menu. The sections are in the bar at the bottom. `/` and `/roadmap/` have no bottom bar.
- **Search:** filter chips _All_, _Material X_, _drag_, _box-quad_ and _core_. Each result has its project's shape and name, its section and its page.
- **Footer:** the mark; _ydinjs: building a core for the web. Apache-2.0._; the notice on Google; the notice on the spec's text, with its new address `/material-x/spec/`; and links to GitHub, Issues, Roadmap, API and Storybook.

### The Home of ydinjs

In this order, and in one column on a phone:

1. The heading. Then _Web components to build with. Tools to grow your own._ Then: _Ydin is Finnish for core. Each ydinjs project stands on its own and works without a framework: a Material design system, a drag engine, a geometry primitive, and a core for custom elements._
2. Material X's card, across the page: summary, components available of all, third-party runtime dependencies, status, _Open Material X_, and live components on a dotted area: two buttons, a switch, a slider, an icon button, a checkbox, a badge on an icon, a filter chip, an assist chip and a linear progress indicator.
3. A card each for drag (a box to drag inside its area), box-quad (a quad with its corners named `p1` to `p4`, and a slider _Turn_) and core (code that defines an element), and the card _Roadmap_ with _Now_, _Next_ and _Full roadmap_.

### A package's pages

- **drag's Overview:** the parts are _sortable_ (with `y`, `xy`, the layout animation and the landing), _freeDrag_ (with bounds, drop targets and the landing) and _draggable_, the base of both. The seven demos have the numbers 01 to 07 in the order of `RD-278` property 6. On a phone 01 and 03 are shown and the rest are the list _More demos_.
- **drag's Guide:** _Quick start_, _Keeping items in sync_, _Keyboard_, _Nested lists_, _Free drag_, _Drop targets_, _Writing a behavior_ with its five parts, and _Focus and landing limits_. The README has only the first and the last two of these as headings today.
- **A drag's states:** the lifted item is on `surface-container-highest` at elevation 3, 1.02 times its size and slightly turned. Its placeholder has a dashed outline in the primary color with a tint of 8%. The landing uses the default spatial spring, and takes no time under reduced motion. A drop target under the item has an outline in the primary color. An arrow key moves an item by one place, and Escape cancels a drag that a pointer started. The free drag has no keyboard.
- **Touch:** a list's handle is 48px and has `touch-action: none`, and the page scrolls by the rest of the row. The free box has `touch-action: none`, and the page scrolls by the area around it.
- **box-quad's Overview:** three demos and the table of browsers: Chrome and Edge 130, Firefox 132 and Safari 18.2, for all of 1.x.

### Repairs that the build owes

1. **Home, phone:** the last row of components in Material X's card is cut off.
2. **Home, desktop:** the corner shapes of the drag and core cards run behind the text.
3. **The picker on drag:** the swatches overlap.
4. **box-quad:** in demo 2 the label `p2` lies on the caption `scrollTop: 40`. In demo 3 the arrow and its caption cross the parent's edge.
5. **drag, phone:** the tag _drags_ covers the handle and the first letter of _Drafts_.

**Not to copy:** the numbers and the roadmap's entries, which are samples, and the placeholders `[N] kB` and `[n]`. The site generates them.

**No component of material-x exists for** code blocks, data tables, the dotted areas, keyboard keys, the marked list of headings, the empty Changelog, the shaped swatches, the marks of corners and pointers, and the drag demos. The site draws them, as [`repo:RD-110`](../decisions/RD-110.md) property 5 says.

**The boards don't draw** a window between a phone and a desktop, for which `RD-275` property 6 has a rule, and core's pages, which take the template: its README as the Guide and code in place of demos.

## Readings

- **The colors** ([output](checks/colors.txt), [probe](probes/colors.mjs)): all 16 colors of the boards are right. In every seed, variant and scheme, the projects' containers can be told apart, and the lowest text contrast is 5.5.
- **The domain** ([readings](checks/domain.txt)): `ydinjs.ausginer.com` has no record and isn't verified. GitHub redirects a project's old address to its custom domain with the path and the query. The site has 117 pages.
- **The workflow needs no change.** `verify.yml` uploads what `just docs-build` writes and names neither the base nor the domain. No unit here touches `.github/workflows` or `.devcontainer`.
- **Regions of color work today:** material-x's styles read `--md-sys-color-*` on each element's own host, so roles set on a card reach the elements in it.
- **The list with a handle for touch only:** `sortable`'s `handle(item)` isn't told what pressed, and `mx-sortable-list` uses an item's handle for every pointer. Without `handle`, any press on the row is taken, and `touch-action` alone decides whether a finger scrolls. The browser rows of `mx-sortable-list` show both halves in emulation: a swipe on an item without `touch-action: none` moves nothing, and one on a handle with it moves the item ([rows](../touch-handle-1/checks/remedy-rows.txt)). They don't show the two in one row, and no phone was read.

## The units

| Unit | Issue | What it delivers | After | Size |
| --- | --- | --- | --- | --- |
| **A** | #1212 | the domain, the addresses, the redirects | nothing | large |
| **B** | #1248 | each project's colors, and the picker on a project's page | nothing; it merges with C or before it | medium |
| **C** | #1249 | the chrome on two levels, the search by project, and the three pages of each package without demos | A, B | large |
| **D** | #1250 | box-quad's three demos | C | medium |
| **E** | #1251 | the trial on phones of a list with a handle for touch only | nothing | small |
| **F** | #1213 | drag's seven demos | C, E | large |
| **G** | #1252 | the Home of ydinjs, and Material X's Home as a project | C | large |
| **H** | #1253 | one roadmap for all projects | B, C | medium |
| later | #765 | the published documentation beside `main`'s, under `/next/` | A. It is due once `main` differs from a released package, and no release waits for it | large |

- **Only A has to be ready before material-x's first release,** as the owner answered. No other unit holds the release.
- **The recommended order is** A, B, C, G, H, D, F, with E at any time before F. G comes early because until then `/` only leads to Material X. D, G and H can run at the same time after C.
- G's cards for drag and box-quad are small and don't wait for D or F.
- A, B, C, D, G and H can go to an implementer with this plan. F needs an architect's answer to E's result first.
- A visual row or a picture that a unit changes is read as [test-architecture.md](../../.agents/docs/test-architecture.md) says. The owner looks at each built page before its pull request merges, at 360, 700 and 1280px, light and dark.

### A: the move (#1212)

Two pull requests with the owner's steps between them.

**A1, the copy.** `docs-build` also writes its whole output under `material-x/` in the output. Row: the output has `material-x/index.html` and the same files under both. It merges and deploys with nothing visible.

**Dated 2026-12-29 by the implementer: A1 is implemented by #1256.** The row is in `docs-smoke`, which compares the names and the bytes of the files, and also fails on a page's link into the copy. The output has 924 files on each side. Its tar is 170 MB, 23 MB compressed against 11.5 MB without the copy, and GitHub Pages takes a site of up to 1 GB. Each of these witnesses failed the check: a file renamed in the copy, one with other bytes, no copy, and a link into the copy. A2 removes the copy, the comparison and the rule on that link together.

**The owner's steps** follow, [below](#the-owners-steps-for-the-domain).

**A2, the addresses.** The base is `/`, the site's address is the new domain, the pages move, the old addresses redirect, and A1's copy goes. The links in Storybook, in Typedoc's settings and in box-quad's README change with it. The site's rows that have the old base in them change too. The visitor's stored theme is lost, because the browser keeps it for each domain, and nothing can carry it over.

| Row | What it shows | Witness that makes it fail |
| --- | --- | --- |
| A-1 | each page address in the last sitemap of the old site, saved as a fixture, ends at a page of the new sitemap with the same path, under `/material-x/` where it moved | one redirect left out |
| A-2 | a redirect keeps the query and the fragment, and Back leads to the page before it | the fragment dropped; an entry added to the history |
| A-3 | without scripts a redirect still leads on, and has a link | the script as the only way |
| A-4 | `/?path=/docs/…` leads to the same page of Storybook, and `/` to `/material-x/` | the order of the two swapped |
| A-5 | the sitemap and the search hold no redirect, and each redirect names its canonical address | a redirect in the sitemap |
| A-6 | `docs-smoke` fails on a loaded page with a link to an old address | such a link added |
| A-7 | no built file has `ausginer.github.io` in it, except the copies of published texts | one link left |

**Dated 2026-12-29 by the implementer: A2 is implemented on `repo/ydinjs-move-2`.** An integration of the site writes the redirects after the build, so Astro never has them as pages. The rows A-1, A-2, A-3 and A-5 are in `packages/site/tests/rows/move.node.test.ts`. A-4 is PB1 of `publish.node.test.ts`, and PB2 there reads the sitemap for A-5. `docs-smoke` holds A-6 and A-7. The fixture is the old site's sitemap of that day: 117 addresses, of which 115 move, the first one, `/`, among them. After the owner's steps, the live site's sitemap had the same 117.

| Row | Witness | What failed |
| --- | --- | --- |
| A-1 | `components/buttons/` left out of the redirects | A-1, and the rows of A-2, A-3 and A-5 that read this address |
| A-2 | the fragment dropped | the query and the fragment |
| A-2 | an entry added with `history.pushState` | Back |
| A-3 | no `<noscript>` refresh | both addresses with scripts disabled |
| A-3 | no link | the link |
| A-4 | the order of the two swapped | the Storybook addresses, and `/` |
| A-4 | `path` ignored | the Storybook addresses |
| A-5 | a redirect in the sitemap | PB2 |
| A-5 | a redirect in the search index | the search |
| A-5 | no canonical address | the canonical address |
| A-6 | Storybook's _Reference/API_ page, which still linked `/components/` | `docs-smoke`, naming the page and the link |
| A-7 | a link to `ausginer.github.io/material-x/roadmap/` on the roadmap | `docs-smoke`, naming the file |

`location.assign` in place of `location.replace` fails no row in Chromium, because the browser gives no entry of its own to a page that leaves while it loads. The witness for the history therefore adds the entry itself.

No file of the output has `ausginer.github.io` in it, so A-7 needs no exception. The README that npm has for `@ydinjs/box-quad` 1.0.0 keeps its old link, which GitHub redirects. The addresses that the site shows as text are longer by `/material-x`: on the roadmap's cards and in Home's excerpt they take two lines at 1280px, and three at 320px, and break after `/material-`. Nothing overflows at 320, 360, 700 and 1280px.

#### The answers to the feature proof of A2

**Dated 2026-12-30 by the architect,** on the [feature proof](../reviews/ydinjs-move-2/feature-proof-claude.md) of #1270 at `e72094053`. Both findings are accepted.

**`reviewer-1`: five addresses of the copy get a redirect, and the rest are given up.** [`repo:RD-276`](../decisions/RD-276.md) property 8 names both and says why. #1270 owes the code and these rows before its merge.

| Row | What it shows | Witness that makes it fail |
| --- | --- | --- |
| A-8 | each of the five addresses ends at the same path without `material-x/`, with its query and fragment, and Back leads to the page before it | one of the five left out |
| A-9 | each of the five leads on with scripts disabled, has a link to its new address and names it as canonical, and isn't in the sitemap or the search | one without its canonical address; one in the sitemap |
| A-10 | `docs-smoke` fails on a loaded page with a link to one of the five, and names the redirect as the reason | `docs-smoke`'s rule without the five, on a page with a link to `/material-x/roadmap/`: the redirect is then a file, so the link passes as a good one |

The site's build doesn't hold Storybook or the packages' sections, so A-8 may use a stand-in for them, as PB1 does. On the output of `docs-build` the implementer reads once that each of the five leads to a file that exists. `/material-x/storybook/?path=/docs/…` is among the addresses of A-8, because its query says which page it is.

**Dated 2026-12-30 by the implementer: A-8 to A-10 are implemented by #1270.** A-8 and A-9 are in `move.node.test.ts`. For A-9, PB2 reads the sitemap and A-5's row reads the search. `docs-smoke` holds A-10. Its rule names the five and no address below them: a link to `/material-x/api/core/never.html` fails because `.docs` holds no file for it. Each witness was run in Chromium, A-8's and A-9's on the built site and A-10's on `.docs`, with `docs-smoke` cut to one page.

| Row | Witness | What failed |
| --- | --- | --- |
| A-8 | `api/core/` left out, then `storybook/` | A-8 and A-9 at that address |
| A-8 | the query dropped, or the fragment | A-8 at that address |
| A-8 | an entry added with `history.pushState` | Back |
| A-9 | no canonical address, or no link | the row of the link and the canonical address |
| A-9 | no `<noscript>` refresh | the address with scripts disabled |
| A-9 | a redirect in the sitemap | PB2, and A-5's search |
| A-9 | a redirect in the search index | A-5's search |
| A-10 | a link to `/material-x/roadmap/` on the roadmap, with the rule without the five | nothing: the link passes, as the row says. With the rule, `docs-smoke` fails and names the redirect |

**Read once on the output of `docs-build`:** each of the five leads to a file that exists, and opens its page in Chromium. `/material-x/storybook/?path=/docs/actions-button-icon--docs` opens that page of Storybook. `docs-smoke` passed 446 of 446 pages.

**`reviewer-2`: #1270 merges before a pull request that adds a page of the site, and the live sitemap is compared just before.**

1. #1205 and #1178 aren't armed until #1270 has merged. No other pull request that adds a page of the site is in the merge queue before it.
2. Just before arming #1270, when `main`'s last commit is deployed, the coordinator compares the two sitemaps, in the branch's checkout. The command prints nothing when they are equal:

   ```sh
   diff <(curl -sS --fail https://ydinjs.ausginer.com/sitemap.xml) packages/site/tests/fixture/old-sitemap.xml
   ```

3. An address that only the live sitemap has goes into the list of redirects and into the fixture, and #1270 merges after that. A-1 then reads it.

No check in the repository holds this, because the comparison is right only until the merge: from then on each new page is one that the old site never had. **Read 2026-12-30 at 01:30 UTC:** the two are equal, at `main`'s last commit `c55101975`. #1258, #1273 and #1275 add no page to the deployed site. #1258's pages of projects are in the tests' builds alone.

**A pull request that merges after #1270** takes the new paths when it merges `main`. Git reports no conflict on a row that it adds with an old path. Such a row fails, or passes through a redirect when the old site had the page. As read that day: #1205 and #1178 have rows with `components/…`, and #1275 opens `spec/…` in two rows, which would pass through the redirects. In #1258 the comment of the recipe `projects` names `/material-x/projects/drag/`, which becomes `/projects/drag/`.

**After A2's deployment** the implementer reads the live site with `curl`, following redirects: each address of the fixture at `ausginer.github.io/material-x/`, box-quad's README link, `llms.txt`, a Storybook address with `?path=`, and one address that never existed, which gives 404. At `ydinjs.ausginer.com` it also reads the five addresses of `RD-276` property 8. `curl` doesn't run a redirect's script, so for a page that moved the reading is that the address answers 200 with the redirect that names the right address, and that this address answers 200. The reading goes in the record.

**Read 2026-12-30 at 20:20 UTC by the implementer,** after the deployment of #1270 at `2c1e243f7`: **no address fails.** The [readings](checks/live-site.txt) name each address.

- **The fixture:** its 117 addresses at `ausginer.github.io/material-x/` each reach the new domain by one redirect of GitHub's and answer 200. For the 115 that moved, the redirect page names the right address, which answers 200. `api/` and `roadmap/` keep their paths.
- **The other addresses:** both links that box-quad's README has had, the one in 1.0.0 on npm and today's, answer 200, and so do `llms.txt` and the two Storybook addresses with `?path=`. The five of `RD-276` property 8 name their new addresses, which answer 200. An address that never existed gives 404 at both domains.
- **More than the paragraph asks:** the 117 addresses of the live sitemap and the 79 Markdown addresses in `llms.txt` answer 200.
- **In Chromium:** Home, _Buttons_, its spec page and Storybook load with no failed request and no error, and `/` leads to `/material-x/`. An old page address keeps its query and fragment, an old Storybook address opens its page, and each of the five opens its page. No other browser was run.

**Stop and report** when the live domain doesn't serve the files that A1 deployed.

### B: the colors (#1248)

Contract: `RD-277`. Nothing changes for a visitor until C gives a page to a package, so its rows use pages of a fixture.

| Row | What it shows | Witness |
| --- | --- | --- |
| B-1 | the 16 seeds are the decision's table, the 48 schemes are generated from them, and Material X's twelve are the present ones | an angle changed by 1°; the schemes generated from the picked seed |
| B-2 | on a package's page, a role that the page draws has the project's color in the first frame, with a stored pick and without one | the script applying Material X's roles |
| B-3 | a material-x element in a part of another project has that project's color, in light and dark | the part's roles left out |
| B-4 | a pick on drag's page recolors the page, is chosen on box-quad's page after navigation, and is stored once | a pick stored for one project |
| B-5 | an entry that lacks a project, or has a color that isn't one, is removed whole | the check of one project skipped |
| B-6 | the swatches' drawn shapes don't overlap at any turn, each is painted in the project's color and has the project's shape, and its name has its two colors | the board's size and gap; the picked seed's own color painted; Material X's shape on every swatch |
| B-7 | a visitor who doesn't open the picker loads neither its script nor the schemes | an eager import |

**A part's text has its project's colors too,** and units C, G and H owe it. The roles reach a part by inheritance, but a value that an ancestor has already computed from a role doesn't change with them:

- **`color`:** text in a part that sets no `color` has the page's text color.
- **A custom property that the root sets from a role:** `--syntax-comment-color` is one, so a comment in the code of core's card has the page's color.

C draws the first parts. It gives every part its project's `on-surface` as the text color in one place, so that a part of a later unit has it without a rule of its own. A part, or an area in it, with a background that needs another text color sets that color itself. The text colors of two projects are close, so a look at the page doesn't show the fault, and the rows compare the computed colors.

**What every page pays:** the default colors of the three packages are in `theme.css`, 0.8 kB more in Brotli. `RD-277` has the reason.

**Dated 2026-12-29 by the architect, on `repo/ydinjs-colors-1`: the answers to the [feature proof](../reviews/ydinjs-colors-1/feature-proof-claude.md)'s findings on the plan.** Both are accepted. For colors-3, the paragraph on a part's text is new, C has the row C-13, and G-2 and H-1 read the text. For colors-4, `RD-277` names the cost of `theme.css`. B-1 and B-6 now also name the checks that the implementer added for colors-1 and colors-2. No property of `RD-277` changes, and the code of unit B owes nothing more.

### C: the chrome and the package pages (#1249)

Contract: `RD-275` properties 1 to 7, `RD-278` properties 1 to 5, and `RD-277` property 2 for the switcher's rows and the search's chips, [their text too](#b-the-colors-1248). `/drag/`, `/box-quad/` and `/core/` appear, and `/` still leads to `/material-x/`. The Overview has everything but the demos. The switcher's _All of ydinjs_ appears with G, because until then `/` isn't a page of its own. drag's README gets the headings that its Guide names.

| Row | What it shows | Witness |
| --- | --- | --- |
| C-1 | each page's rail and phone bar have the sections of its project, with the current one marked, and a page without a project has neither | drag's page with Material X's items |
| C-2 | with scripts disabled, the switcher opens and each of its links leads to its project | the list made by a script |
| C-3 | the switcher opens, moves focus, closes with Escape and returns focus, by keyboard; the project's name is a link of its own | focus lost on closing |
| C-4 | at 320, 360, 599, 600, 839, 840 and 1280px the bar overlaps and cuts nothing with the longest name, and each action is in the bar or in the overflow menu, and not in both | the overflow menu's boundary moved |
| C-5 | when the page's elements upgrade, no box moves (`RD-139` property 4) | a box without its size |
| C-6 | a search for a word that two projects have shows both with their names, and the filter leaves one | the project's filter not indexed |
| C-7 | no two titles are equal | the project left out of the title |
| C-8 | the Guide shows each second-level heading of the README that isn't left out by name, and the build fails on an unknown one | a heading added to a fixture |
| C-9 | the Guide's relative links lead to a page or a file that exists | a link kept as written |
| C-10 | the Changelog shows box-quad's 1.0.0, and _No releases yet._ for a package without a file | the file's absence as an error |
| C-11 | the status, size and number of dependencies are the ones of the package's files | a fixture package with other values |
| C-12 | `/api/drag/` is built, listed on `/api/` and linked from drag's page, and `docs-smoke` loads it | drag left out of the build |
| C-13 | on another project's page, a project's row in the switcher and its chip in the search have that project's colors, their text too | the parts' text color left out |

**Stop and report** when a README can't be the Guide without a change to what it says, beyond its headings.

### D: box-quad's demos (#1250)

Contract: `RD-278` property 6. The three demos call `@ydinjs/box-quad` and draw what it returns. The build owes repair 4.

| Row | What it shows | Witness |
| --- | --- | --- |
| D-1 | the drawn corners are the element's, within 1px, at each end of each slider | the parent's turn ignored |
| D-2 | demo 2 stays right after its parent is scrolled and after the page is zoomed | the quad read once |
| D-3 | demo 3's two movements are the pointer's and the element's own | one shown for both |
| D-4 | no label or arrow overlaps a caption or crosses its area, at 360 and 1280px | the board's layout |
| D-5 | each slider works by keyboard, and the readout is text | a readout drawn as an image |

### E: the trial on phones (#1251)

**A prototype for an implementer.** It answers one question: can a list on `@ydinjs/drag` as it is be dragged by the row with a mouse and by the handle with a finger, while a finger on the rest of the row scrolls the page?

- **Build** one page with a list longer than the screen, in three variants: (1) `sortable` without `handle`, with `touch-action: none` on the handle alone; (2) as 1, with `touch-action: pan-y` on the row; (3) as the README says today, with `touch-action: none` on the row. Show on the page each drag that starts and how it ends.
- **Try on** the owner's iPhone and his Android phone, and with a mouse on a desktop: a drag by the handle; a swipe up and down on the row, slow and fast; a sideways and a diagonal swipe on the row; a long press on the text and on the handle; a second finger during a drag; and a drag by the handle that scrolls the page at its edge.
- **Variant 1 or 2 is enough when** no swipe on the row starts a drag or loses its scroll, and every drag by the handle works. Then drag needs no change: its README gets the pattern, and F uses it. A sideways swipe is the likeliest failure, because the browser may leave it to the page.
- **When neither is enough,** the architect decides in drag's register between a handle that knows the pointer and another way, before F. The trial recommends nothing on drag's API.
- **Deliver** it as [Architecture prototypes](../../.agents/docs/agent-workflow.md#architecture-prototypes) says, with the readings by device and browser version, and stop. A lift by a long press is `repo:RQ-3` and isn't part of it.

### F: drag's demos (#1213)

Contract: `RD-278` properties 6 and 7, and the architect's answer to E. Demo 07 is new, and the others exist as stories. The build owes repair 5.

| Row | What it shows | Witness |
| --- | --- | --- |
| F-1 | each demo does what its text says, by pointer, and by keyboard where it has one | one demo's handler removed |
| F-2 | by touch, a drag by the handle moves the item and a swipe on the row scrolls the page | `touch-action: none` on the row |
| F-3 | the code beside a demo is the code that runs | the shown text edited |
| F-4 | under reduced motion a landing takes no time | the timing fixed |
| F-5 | a refused save returns the item, and the demo says so in text | the refusal shown by motion alone |
| F-6 | at 360px demos 01 and 03 are shown and each of the others can be opened, and nothing covers a handle or a label | the tag at the board's place |

### G: the Home of ydinjs (#1252)

Contract: `RD-275` properties 8 and 9, and `RD-277` property 2 for the cards, [their text too](#b-the-colors-1248). `/` becomes a page, and A-4's second half changes with it. A person who comes from the old site's first address now lands on ydinjs's Home, one press from Material X. The build owes repairs 1 and 2. The unit also draws the shared picture with the new heading.

| Row | What it shows | Witness |
| --- | --- | --- |
| G-1 | every figure and status on `/` is the build's | a fixture with other values |
| G-2 | each card has its project's colors, in each scheme and after a pick, and so have its text and the comments in core's code | one card without its roles; the parts' text color left out; the comments' color taken from the root |
| G-3 | drag's box moves by pointer and stays inside; box-quad's corners follow the slider | the bounds removed |
| G-4 | at 320, 360, 700 and 1280px no content is cut and no shape is behind text | the board's positions |
| G-5 | with a fixture of three and of eight projects the cards fill their rows and nothing overflows | a grid of four fixed columns |
| G-6 | Material X's Home has no eyebrow and no packages table, and its teaser has only its own entries | an entry of drag in the teaser |
| G-7 | `/?path=…` still leads to Storybook before `/` draws anything | the script moved to the end of the page |

### H: the roadmap (#1253)

Contract: `RD-279`, and `RD-277` property 2 for an entry's project, [its text too](#b-the-colors-1248).

| Row | What it shows | Witness |
| --- | --- | --- |
| H-1 | each card has its project's name and colors, the text in these colors too, and the build fails on an entry with an unknown project | such an entry; the parts' text color left out |
| H-2 | the filter leaves one project's entries, says when a column is empty, and works by keyboard | the empty text left out |
| H-3 | with scripts disabled every entry is shown | the entries drawn by a script |
| H-4 | the card in the map's place has the build's count and leads to `/material-x/components/` | the count written by hand |

## The owner's steps for the domain

Agents can't do these. The names are GitHub's, as read on 2026-12-29. Steps 1 and 2 can be done now, and nothing changes for a visitor.

1. **Verify the domain for the organization.** On GitHub: the organization `ausginer` → _Settings_ → _Pages_ → _Add a domain_ → `ausginer.com`. GitHub shows a TXT record. Add it at name.com, wait until it is visible, and press _Verify_. This covers `ydinjs.ausginer.com` and keeps anyone else from publishing there. Keep the TXT record.
2. **Add the DNS record at name.com:** type `CNAME`, host `ydinjs`, answer `ausginer.github.io`. No repository name, and no wildcard record.
3. **Wait for the coordinator to say that A1 is deployed.** Changing the domain before it breaks the site.
4. **Set the domain.** The repository `material-x` → _Settings_ → _Pages_ → _Custom domain_ → `ydinjs.ausginer.com` → _Save_. GitHub checks the DNS. From this moment the old address redirects to the new one.
5. **Look at `http://ydinjs.ausginer.com/`.** It shows today's site. If it shows GitHub's 404 page after ten minutes, deploy `main` anew: the repository → _Actions_ → _verify_ → _Run workflow_, with the branch `main`. When that run's `deploy` job has ended, look again. If the page is still a 404, remove the custom domain, which brings the old address back, and tell the coordinator.
6. **Turn on _Enforce HTTPS_** on the same page, when GitHub has the certificate. That can take from minutes to a day. Until then the site answers over `http`, and a browser warns about `https`.
7. **Change the website** in the repository's _About_ to `https://ydinjs.ausginer.com/`.
8. **Tell the coordinator.** A2 merges after step 6.

Step 2 comes before step 4, the other way round from GitHub's general advice. The advice protects a name that isn't verified. After step 1 it is, and with the record in place the old address never redirects to a name that doesn't exist.

**Dated 2026-12-29 by the architect, on `reviewer-2` of the [feature proof](../reviews/ydinjs-move-1/feature-proof-claude.md) of #1256: accepted, and step 5's repair changes.** It said _"run the `deploy` job of `main`'s last `verify` run again"_. That works for one day after the deployment, because the artifact expires then, and never when `main`'s last run is a reduced one, which has no artifact. A run started by hand is always a full one, so it builds the files and deploys them whenever step 4 is done, until A2 merges. This is read from `verify.yml`, `ci-scope.ts` and `deploy-order.ts`. No run started by hand on `main` was found to confirm it.

**The way back:** until A2 merges, removing the custom domain restores the old address. After that, A2's revert has to merge too.

## The owner's answers

Both on 2026-12-29, relayed by the coordinator.

1. **Which phones can he try unit E on?** An iPhone and an Android phone, so the trial reads both.
2. **Does anything besides the move have to be ready before material-x's first release?** No, only the move (A). Until G, `/` leads to Material X. The other choice was to hold the release for C and G, so that its first visitors see ydinjs whole.

## Not decided

- How the published documentation and `main`'s are built side by side: #765's plan. `RD-276` property 3 fixes only the addresses.
- How the list with a handle for touch only is made: after E.
- drag's browser versions: at its first release.
- The interactive shapes on Material X's Home stay #1041's.
