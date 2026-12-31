# The site's unit S5: the Roadmap page, from entries that the site lists and a committed reading of the work queue

**Status: decided as [`repo:RD-169`](../decisions/RD-169.md), with no question open. The owner answered [S5-Q1](#the-owners-question) on 2026-12-12 by making the `Work queue` board public, and `RD-169` is amended for it. Ready for an implementer.** Written by the architect on 2026-12-12, on the coordinator's task for #729, on `repo/site-roadmap-1` from `origin/main` at `315654595`. S5 is `repo:RD-139` property 1's fifth unit, and the [site plan](../site-1/site-plan.md#the-sites-units) gave its plan the way the queue reaches the build. The implementer continues on this branch.

## The answer in short

- **The build reads the queue from the repository,** and `RD-139` property 8 stands. The board is public since the owner's answer, and GitHub's REST API reads it with no credential (R1), but the roadmap is the page's content, which a build reads from files, as property 8's reason says. _(Amended 2026-12-12.)_
- **Two files.** `roadmap.json` lists the entries, by hand: an issue, a title and a summary for a visitor, and optionally a spec page and an icon. `roadmap-reading.json` holds each listed issue's column on the board and its state, written only by a recipe that reads the public board through GitHub's REST API. The build joins them and fails on any mismatch.
- **The page is the round-3 board `roadmap`:** _Now_, _Next_ and _Later_, _Recently shipped_, and the coverage map, with five differences that `RD-169` names.
- **S5 builds the components' status,** which `RD-162` gave to S3: available, in progress, planned or not started, from material-x's custom elements manifest and the entries. S3 and S4 read it.
- **The owner's question is answered:** he made the board public, which settles S5-Q1 as (a).

## Inputs

- **The task,** from the coordinator: plan S5, the Roadmap page (#729), in slot c.
- **Records:** `repo:RD-139`, with property 1 for S5 and property 8 for the network; the [site plan](../site-1/site-plan.md); `repo:RD-108` to `RD-110`, the [landing design plan](../landing-design-1/landing-design-plan.md); `repo:RD-143`; `repo:RD-162` and the [S2 plan](../site-spec-1/site-spec-plan.md); `repo:RD-22` through [`work-queue.md`](../../.agents/docs/work-queue.md).
- **The design,** in the main checkout's git-ignored `.coordinator/`, read and not copied: the board `landing-screenshots/sketch-3/roadmap.png`, and what `landing-design-brief.md` and `landing-design-brief-round3.md` say of the roadmap.
- **Code at `315654595`:** `packages/site`'s `package.json`, `Justfile`, `astro.config.ts`, `src/site.ts`, `src/github.ts`, `src/spec/copy.ts`, `src/content.config.ts`, the Roadmap and Components stubs, and the test support's build of fixtures; `m3-spec/pages/components.md`; the tag names in material-x's built `custom-elements.json`.
- **The board and the issues,** read with `gh` on 2026-12-12 while the board was private ([`board-probe.txt`](checks/board-probe.txt)), and again with no credential after the owner made it public ([`public-board-probe.txt`](checks/public-board-probe.txt)).
- **The owner's answer to S5-Q1,** relayed by the coordinator on 2026-12-12: he made the `Work queue` project public.
- **GitHub's documentation** on [automating projects with Actions](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/automating-projects-using-actions), read on 2026-12-12.

## What exists

- **S1 and S2 have merged.** `/roadmap/` is a stub with a paragraph. The site's only network read is the star count, in `src/github.ts`, and its tests pass the count to each build as `MX_STAR_COUNT`. `src/spec/copy.ts` reads the copy, with each component page's group from the copy's _Components_ page, and the rows build a fixture copy through `SITE_SPEC_COPY`.
- **Nothing maps a component to its elements.** The site reads no custom elements manifest yet. material-x's build declares 55 elements.
- **No S3 or S4 plan exists.** `RD-162` property 4 gives the components' status to S3.

## Readings

- **R1. The board is public, and GitHub's REST API reads it with no credential.** _(Amended 2026-12-12.)_ `gh project view` gives `Work Queue`, number 1, `public: true`. Without a credential, `GET /orgs/ausginer/projectsV2/1/items` gives 100 items a page, with a cursor for the next, and with `fields` set to `Status`'s id each item has its `Status`, and an issue's item its number, state, state reason and closing date. GraphQL refuses a request without a credential with 403. The unauthenticated limit is 60 requests an hour for an address, and the board's 445 items take five ([`public-board-probe.txt`](checks/public-board-probe.txt)). Before the owner's answer, the board was private, and GitHub's documentation says that a workflow's `GITHUB_TOKEN` can't read an organization's project ([`board-probe.txt`](checks/board-probe.txt)).
- **R2. The board isn't a roadmap.** 445 items: 359 _Done_, 36 _Queued_, 27 _Not urgent_, 18 _In progress_ and 5 _Waiting on owner_, with no _Next_ item on 2026-12-12. _In progress_ holds 14 issues and 4 pull requests: units, findings, repository tasks and their pull requests. Titles open with record addresses where an entry exists.
- **R3. What each reading gives.** `gh project item-list` gives each item's `Status` and its issue's number, title and body, without a state reason or a closing date, and `gh issue list --state all --json number,state,stateReason,closedAt` gives those. The REST items endpoint of R1 gives all of them in one reading, with no login. _(Amended 2026-12-12.)_
- **R4. The copy's _Components_ page** lists 36 components in six groups: _Buttons_, _Date & time pickers_, _Loading & progress_, _Navigation_, _Sheets_ and _All other components_. Two of them, _Segmented buttons_ and _Navigation drawer_, link Material's site, because the copy doesn't hold their pages. `readComponentGroups` in `src/spec/copy.ts` reads only the 34 links into the copy. The board draws 35 under its own categories, as a sample.

## What S5 builds

1. **`packages/site/roadmap.json`,** the entries of `RD-169` property 2, with the first set [below](#the-first-entries).
2. **The `roadmap` recipe** in the site's `Justfile`, which writes `packages/site/roadmap-reading.json` as `RD-169` property 3 says, from the public REST API of R1 and R3, with no credential, so anyone can run it. It isn't run by CI or by a build. _(Amended 2026-12-12.)_
3. **The build's reading of both files,** with the checks of `RD-169` property 3, and a variable that names another directory for the two files, as `SITE_SPEC_COPY` names a fixture copy, so that the rows build fixtures.
4. **The components' status** of `RD-169` property 5: the components from the copy's _Components_ page, the 36 of R4 with the two outside the copy; the mapping to elements; and the reading of material-x's custom elements manifest from its build (`RD-139` property 8). The implementer chooses the mapping and lists it in the report, where a component has more than one candidate, such as _Menus_ and `mx-select`.
5. **The page** of `RD-169` properties 1, 4, 6 and 7, in place of the stub.
6. **Rows and witnesses** as below, in the site's suite, and the reading's check by hand in the report.

## What S5 doesn't build

Home's teaser (S4), the Components page that _Open the map_ leads to (S3), the status fact on the spec pages (S3), any automatic refresh of the reading (S7), and any material-x change. If a material-x element can't do what a row needs, the implementer stops and reports it.

## The first entries

The implementer writes these in `roadmap.json`, each with a title and a summary in the site's words, and runs the recipe. The owner may change the set when he reviews the page. Their columns on 2026-12-12 are in [`board-probe.txt`](checks/board-probe.txt).

| Column on 2026-12-12 | Issue | Entry | Spec page |
| --- | --- | --- | --- |
| _Now_ | #531 | Tabs | `components/tabs` |
| _Now_ | #520 | Spring motion | — |
| _Now_ | #174 | The theme picker | — |
| _Next_ | #682 | Bottom sheets | `components/bottom-sheets` |
| _Next_ | #512 | `@ydinjs/core` released | — |
| _Next_ | #57 | `@ydinjs/drag` released | — |
| _Later_ | #251 | Range, stepped and vertical sliders | `components/sliders` |
| _Later_ | #685 | Link chips | `components/chips` |
| _Later_ | #418 | A select with a text field's face | `components/menus` |
| _Later_ | #111 | `@ydinjs/signals` | — |
| _Later_ | #150 | Tests with screen readers | — |
| shipped | #680 | Tooltips | `components/tooltips` |
| shipped | #190 | The spec section | — |
| shipped | #681 | Chips | `components/chips` |
| shipped | #669 | Snackbar | `components/snackbar` |
| shipped | #659 | Dialogs | `components/dialogs` |
| shipped | #534 | Link icon buttons and link FABs | `components/icon-buttons` |
| shipped | #533 | The interactive card | `components/cards` |
| shipped | #530 | Search | `components/search` |
| shipped | #521 | Navigation rail | `components/navigation-rail` |

The last three are older than the six most recent, so the page doesn't show them, and RM1 reads the cut on the real data too.

## Rows

A row runs against the built site served at `/material-x/` (`RD-139` property 11). A row that names a fixture builds the site with fixture entries and a fixture reading, through the variable of step 3, and the real copy and manifest. The fixture has an entry in each of the board's six statuses, seven closed as completed on seven dates, one closed as not planned, an entry that names an available component and is _In progress_, and entries that name three more components in _Now_, _Next_ and _Later_. _(Amended 2026-12-28: the three were components without elements, and [RM5 no longer needs any](#rm5-without-a-component-that-has-no-elements).)_

| Row | Property |
| --- | --- |
| RM1 | **Columns.** With the fixture, each entry is in the place that `RD-169` property 4 gives its reading, in `roadmap.json`'s order within its column. The entry closed as not planned isn't on the page. _Recently shipped_ holds the six closed most recently, newest first, and not the seventh. With the real files, _Recently shipped_ holds six cards |
| RM2 | **Cards.** Each card has its entry's title and summary, and a link with the text `#N` to `https://github.com/ausginer/material-x/issues/N`. An entry that names a page has a link to `/spec/<address>/`, which exists in the build, and one that names none has no spec link. The fixture's shipped card for a component with elements names each of them |
| RM3 | **The reading's date.** The page's paragraph gives the reading's date. A fixture with another date gives that date |
| RM4 | **The build refuses a mismatch.** Each of these fails the build with a message that names its cause: an entry without a reading, a reading of an issue that no entry names, two entries with one issue, an entry that names an address outside the copy, and a mapping that names an element the manifest doesn't declare |
| RM5 | **The components' status.** The map has each of the copy's 36 components under its group, in the page's order, the two outside the copy included. With the fixture's entries and a mapping of the row's own, which gives elements to one component, that component is available though its entry is in _Now_, and the three others are in progress, planned and not started for their entries in _Now_, _Next_ and _Later_. The page built from the fixture draws each component with the status that the site's own mapping gives it. The counts are the number available over 36 and the number in progress. _([Amended 2026-12-28](#rm5-without-a-component-that-has-no-elements).)_ _(Superseded in part by [`RD-272`](../decisions/RD-272.md) on 2026-12-28: the map has the 34 components whose page the copy holds, and neither of the two outside it, and the counts are over 34. Its plan's [rows](../site-replaced-components-1/site-replaced-components-plan.md#rows) say so.)_ |
| RM6 | **Every element is classified.** Each tag that material-x's manifest declares is a component's or listed as no component of its own |
| RM7 | **The map without colour.** Each glyph's component and status are text in the accessibility tree. Each pair of the four statuses differs in a computed property that isn't a colour |
| RM8 | **Links before the script.** With scripts disabled, each issue and spec link is an `<a>` with its `href`, and _Open the map_ is a link to `/components/`, as `RD-143` property 1 says |
| RM9 | **Columns by window.** At 599px and 700px the columns stack, _Now_ first. At 840px and 1280px they are side by side, in the order _Now_, _Next_, _Later_. The same holds with scripts disabled |
| RM10 | **No jump, no flash, no runtime.** On `/roadmap/`, `RD-139` property 4 holds for the cards and _Open the map_ at 599px and 1280px, as S2's SP16 measures them. The page carries no script but the site's entries (S1's G2) |
| RM11 | **Search.** A word that is only in an entry's summary finds `/roadmap/`, with the section _Roadmap_ |

**Checked by hand, in the report:** the recipe run against the board, with the reading that it writes for the first entries, and its stop on an issue that isn't on the board. No row runs it, because what it writes changes with the queue. _(Amended 2026-12-12.)_

**Witnesses,** each a mutation that removes a row's mechanism and fails its row: _Queued_ placed in _Later_, and no cut on _Recently shipped_ (RM1); the spec link at Material's page (RM2); the date written in the page (RM3); each of RM4's checks removed, one at a time (RM4); _in progress_ before _available_, and the components read with `readComponentGroups`'s 34 (RM5); one element removed from the mapping (RM6); the glyphs' text removed, and two statuses that differ only in colour (RM7); an issue link drawn by a script (RM8); the 840px query removed (RM9); _Open the map_ left out of the build's serialization (RM10); the entries outside `data-pagefind-body` (RM11).

**Engines.** RM9 and RM10 read layout and media queries, which engines implement differently, so S5 asks for a feature proof, and its rows run in the three engines' jobs.

## Order of work

1. The two files, the recipe and the build's checks, with RM4 and the recipe's check by hand.
2. The components' status and its mapping, with RM5 and RM6.
3. The page, with RM1 to RM3, RM7 to RM9 and RM11.
4. RM10, and the page's search.
5. CI, and the report: the readings that differ from this plan's, the mapping, the recipe's transcript, and `verify` on the head.

## Stop for the architect if

- the board gives a `Status` that `RD-169` property 4 doesn't place, or the API doesn't give what R1 and R3 say;
- a component of the copy's _Components_ page can't be given elements, or an element can't be given a component or listed as none, without a choice that changes what the map counts;
- a material-x element of the page can't do what a row needs;
- the build needs the network.

## The owner's question

**The owner answered on 2026-12-12,** relayed by the coordinator: he made the `Work queue` project public. That is (a), and more: the whole board is public, not only the listed issues' columns. `RD-169`'s amendment of the same day records it, and the recipe now reads the board with no credential (R1). The question stays below as it was asked.

### S5-Q1 — May the Roadmap page publish the columns of the private board?

The `Work queue` board is private (R1). Its issues are public, but where each stands on the board isn't. The roadmap needs _Now_, _Next_ and _Later_.

- **(a) Yes, for the issues that `roadmap.json` lists.** Recommended. The recipe commits those issues' columns to the repository, and the page shows them. Nothing else of the board is published. Cost: the column of each listed issue becomes public, as of each reading.
- **(b) No: `roadmap.json` gives each entry's column by hand.** Cost: no recipe, but a second copy of the queue's state, kept by hand, which drifts from the board until someone edits it.
- **(c) No: only the issues' public state.** Open entries are one column, _Planned_, and closed ones are _Recently shipped_. Cost: the board's three columns become one, and the map can't tell in progress from planned.

## Issues

- **#729's description** still holds, and its size stays _large_.
- **`work-queue.md`** says that the board's `Status` is the queue's only state. `RD-169` property 8 keeps that true, and the coordinator may propose a sentence there that names the reading as a published view, as a documentation unit of its own.

## Rulings on the implementation's points

Ruled on 2026-12-13 by the architect, on the coordinator's task, from the implementer's [report](site-roadmap-report.md) at `eb5895887`. Each point is within `RD-169` as it stands, so no decision changes.

1. _(Superseded by [`RD-272`](../decisions/RD-272.md) on 2026-12-28, on the owner's ruling: the copy's left-out entries aren't components of the site.)_ **Segmented buttons are available through `mx-connected-button-group`.** The mapping gives the element to both _Button groups_ and _Segmented buttons_, as it gives `mx-navigation-item` to the bar and the rail, and the map counts 28 of 36. The copy's index leaves Segmented buttons out because Material 3 Expressive no longer recommends them, and it names the connected button group instead, _"which has mostly the same functionality but with an updated visual design"_ (`m3-spec/index.md`). The button groups page says the same twice (`m3-spec/pages/components/button-groups.md`). Left without elements, the component would be _not started_ for good, as though material-x meant to build what Material replaced. The comment beside the mapping quotes the index's reason, as the comment on `components/menus` gives its own.
2. **A material-x unit that adds an element classifies it, in its own pull request.** This is `RD-169` property 5 and its reason _"Every element is classified"_, as decided: `verify` runs the site's rows on every pull request, so the unit sees the failure before its merge, and a unit that removes or renames an element sees the build's refusal. Neither message names the file today. RM6's failure and `checkMapping`'s refusal each name `packages/site/src/components/elements.ts`, so that an implementer who hasn't read `RD-169` knows where to classify the element.
3. **`mx-card` is defined by the site's entry.** `RD-169` property 1 gives the page no script of its own, and S1's G2 allows no script but the site's entries. The spec entry is for the spec pages. The cost is 393 B after gzip on each page that isn't a spec page, and nothing budgets the site's entry. S4's Home teaser reads the same entries and S3's Components page draws the components, so both are likely to draw cards too.
4. **One icon font request, shared by every page, names the roadmap's icons.** A request for `/roadmap/` alone would be another URL, so the browser would load a second font there, and with `display=block` the chrome's icons would be blank on each visit until it loaded. With the shared request, every page's build reads the roadmap, but the build reads committed files and nothing from the network (`repo:RD-139` property 8). A roadmap that the build refuses fails the build anyway (`RD-169` property 3). The request names only the icons of the entries that the page shows, which keeps the font to the about 20 entries on the page as shipped entries pile up in `roadmap.json`. The cost of that: a refresh of the reading that changes which entries are shown changes the font's URL, and returning visitors load the font again. That is accepted, because a refresh is a pull request and a rare one.

**What the implementation owes:** point 1's mapping and its comment, with the report's count and any row that reads the real count; point 2's two messages. Points 3 and 4 stand as built.

_(Superseded by [`RD-272`](../decisions/RD-272.md) on 2026-12-28, on the owner's ruling: the copy's left-out entries aren't components of the site.)_ **Ruled 2026-12-13 by the architect, on the coordinator's task, after point 1 was implemented at `c431e7bc4`:** point 1's reason holds for the Navigation drawer too, so the drawer is available through `mx-navigation-rail`. The copy's index leaves the drawer out because Material 3 Expressive no longer recommends it, and names instead _"an expanded navigation rail, which has mostly the same functionality of the navigation drawer and adapts better across breakpoints"_ (`m3-spec/index.md`). `mx-navigation-rail` draws the rail collapsed and expanded (`repo:RD-105`). The mapping gives the drawer the rail's two elements, `mx-navigation-rail` and `mx-navigation-item`, as it gives the rail, and the map counts 29 of 36 on the reading of 2026-12-13. The rail's modal expanded form isn't built (`repo:RD-110` property 6), but a component is available when material-x declares one of its elements (`RD-169` property 5), as Segmented buttons are without the baseline's look. Point 1 found this case and ruled on Segmented buttons alone; this ruling completes it. **What the implementation owes:** the drawer's line in the mapping, with a comment that quotes the index's reason, as Segmented buttons' does; the report's count; and any row that reads the real count.

## RM5 without a component that has no elements

**Ruled 2026-12-28 by the architect,** on the coordinator's task, on `repo/roadmap-row-1` from `main` at `6e7add69e`. It changes how RM5 reads `RD-169` property 5, and not the property. **Not built yet:** the first of #1157 and #1178 to merge builds it. **Implemented** by #1157.

**The problem.** RM5 read the three statuses of a component without elements from the page built with the fixture. That build takes the fixture's entries, but the site's own mapping of components to elements. So each component that got elements broke the row, and its unit named another one. On `main` three components have none: the FAB menu, the date pickers and the time pickers. #1157 and #1178 leave one.

**The row reads the rule and the page separately.**

1. **The rule, with a mapping of the row's own.** The row gives `readStatuses` the fixture's entries, a mapping that gives Buttons one element and no other component any, and a set of declared elements that holds that one. Buttons is available, and the time pickers, the FAB menu and the date pickers are in progress, planned and not started. No unit that adds an element changes this.
2. **The page, with the site's mapping.** In the map of the page built from the fixture, each of the 36 components has the status that `readStatuses` gives it with the fixture's entries, the site's mapping and material-x's manifest. The row names no component and no status.
3. **The counts** are those of the map's glyphs, on the real page and on the fixture's, as today. The row no longer says that the fixture's count in progress is 1.

**The fixture changes once.** Issue 2, in progress, names the time pickers, and issue 5, _Not urgent_, names the date pickers. Issue 3 stays the FAB menu. The time pickers are the last to get elements, so until then the fixture's page draws one component in progress while _Now_ holds two entries, and the counts can tell the two apart.

**Read with a probe** on `main`, which called `readStatuses` with the changed fixture:

| The site's mapping | Statuses by the row's mapping | In progress on the fixture's page |
| --- | --- | --: |
| `main` | as in 1 | 1 |
| with #1157 | the same | 1 |
| with #1178 | the same | 1 |
| with both | the same | 1 |

With the fixture as it is on `main`, the last column is 0 once #1178 is in. The probe built no page and ran no row.

**Why this one.** `readStatuses` takes the mapping and the declared elements as parameters, and the rows of RM4 and CC1 already give it a mapping of their own. So the change is in the row and its fixture alone.

**Rejected.**

- **A build of the site with a fixture mapping,** through a variable as `SITE_COMPONENT_CATEGORIES` is. The build refuses a content entry of a component without a page, so the fixture would need its own set of content entries too, kept in step with the site's. It would add a variable to the site's code for one row.
- **Fewer required statuses.** The row would lose one with each of the next units, and all three with the time pickers.
- **Another component without elements.** After both merges only the time pickers are left, and the row needs three.

**Witnesses,** in place of RM5's first one: _in progress_ before _available_, _planned_ left out, and _Next_ read as _Now_ each fail 1; a map that draws one status for every component fails 2; and a count of _Now_'s entries in place of the components in progress fails 3. The witness with the 34 components stays. _(Dated 2026-12-28: [`RD-272`](../decisions/RD-272.md) makes 34 the right number, and its plan's RC1 witness takes the place of that one.)_

**Found after the ruling** _(2026-12-28)_: since the row on the page takes its texts from the site's own map, no row reads the texts of the statuses, which RM5 read before. A status with another status's text passes, and [#1231](https://github.com/ausginer/material-x/issues/1231) owes the row. _(Dated 2026-12-29: built on `repo/test-texts-1`, as a row on the legend, which has the four statuses. Its [report](../test-texts-1/test-texts-report.md) has the witnesses.)_

### What each merge does

**The first of #1157 and #1178 to merge builds the ruling, and the second takes it from `main`.** If the second had built it too, it takes `main`'s side of the row and of the fixture. A unit that adds an element no longer edits either.

**#1157, when it merges `main`:**

1. **The three conflicts.** In `forwarded-children.browser.test.ts` and `tests/support/visual-contracts.node.ts`, both sides stay, with the imports of one module joined and the names and the imports in the same order. In `roadmap.node.test.ts`, RM5 is as above and neither side stays.
2. **The fixture's `roadmap.json`** merges without a conflict and then names the date pickers twice. Take `main`'s file and make the one change above.
3. **The number of components with a page,** in CC1 of `components.node.test.ts`, is 32. Both sides say 31, so it merges without a conflict and is wrong. If #1178 is in first, it is 33.
4. **The snapshot `traits-baseline.json`** lacks six lines, as the [recheck](https://github.com/ausginer/material-x/blob/c6ecbad7c706c931c0da91a37454adf186d39837/.plan/reviews/fab-menu-1/recheck-claude.md#the-next-merge) says and the merged file shows: `FABMenuLike` for the carousel's four elements, and `CarouselLike` for the FAB menu's two. Write it again with the row's own update, and read that the diff holds those lines and no other.
5. **The witnesses above,** in Chromium, with the site's `roadmap`, `components` and `home` rows. The three engines are the recheck's.

**#1178** has the same number in CC1: `main`'s plus one, which is 32 before #1157 and 33 after it. Its branch at `87db2e6f4` says 30 and doesn't change it.

### For the time pickers' unit

**RM5 holds when the time pickers get elements,** and at least three other places don't, because they name the time pickers as a component without a page: the fixture `home-components-fail.ts` with Home's row that reads its refusal; the row of `components.node.test.ts` that refuses a content entry without a page; and its row on the time pickers' spec page. After that unit every component of the copy has elements, so its plan decides what those rows read, and looks for others.

## Not read

- The board's dark pass and the other boards, which S5's page shares through S1's chrome.
- Pagefind's size for the page, which the implementer's report gives.
