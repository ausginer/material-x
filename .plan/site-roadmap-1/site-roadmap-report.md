# The site's unit S5, the Roadmap page: the implementer's report

Written by the implementer on 2026-12-13, on `repo/site-roadmap-1` from `2c67c7894` and `origin/main` at `b0e41a563` merged into it, for #729 and [`repo:RD-169`](../decisions/RD-169.md), against the [plan](site-roadmap-plan.md).

## Done

The plan's five steps, in `53593204a`, with rows RM1 to RM11 in `packages/site/tests/rows/roadmap.node.test.ts`:

1. **The two files, the recipe and the build's checks** (RM4).
   - `packages/site/roadmap.json` holds the plan's twenty first entries, each with a title, a summary of one sentence, an icon and, where the plan names one, a spec page.
   - The `roadmap` recipe runs `src/roadmap/read-board.ts`. It reads the board's fields and its items, 100 a page, through the REST API with no credential, and writes `roadmap-reading.json` for the entries' issues, in the order of `roadmap.json`. It stops and writes nothing when an entry's issue isn't on the board or has a reading that `RD-169` property 4 doesn't place. Its run and its stop are in [`recipe-transcript.txt`](checks/recipe-transcript.txt).
   - `src/roadmap/roadmap.ts` reads both files from `SITE_ROADMAP`, the site's root by default, and `joinRoadmap` refuses each of property 3's four mismatches with a message that names the issue. `src/components/status.ts`'s `checkMapping` refuses an element that the manifest doesn't declare.
2. **The components' status and its mapping** (RM5, RM6). `src/spec/copy.ts`'s `readComponents` reads the 36 components of the copy's _Components_ page, with an address for each, from Material's address for the two whose pages the copy doesn't hold. It replaces `readComponentGroups`, and the spec pages' group comes from it. `src/components/elements.ts` holds the mapping, below, and `readStatuses` gives each component its status in property 5's order.
3. **The page** (RM1 to RM3, RM7 to RM9, RM11): `src/pages/roadmap/index.astro`, `src/roadmap/RoadmapCard.astro`, `src/roadmap/CoverageMap.astro` and `src/styles/roadmap.styles.css`. Each status's glyph differs from each other one in its border's style or its fill's image: available is solid and filled, in progress solid and half filled, planned dashed with a dot, and not started dotted and empty. A legend shows the four. Each glyph is a list item whose text is _`<component>: <status>`_, clipped to one pixel.
4. **RM10 and search.** Pagefind indexes `<main>`, with the section _Roadmap_.
5. **CI** needs no change: the site's rows run in `verify`'s three engines' jobs, as S1 set them up.

The global setup builds two more sites with `MX_SNAPSHOT=off`: the roadmap's fixture, `tests/fixture/roadmap/`, and a roadmap with two entries for one issue, `tests/fixture/roadmap-fail/`, whose build RM4 reads as failed. The build of the spec copy's fixture reads `tests/fixture/roadmap-empty/`, because the fixture copy holds none of the real entries' pages.

The page with the first entries and the reading of 2026-12-13: one card in _Now_, #174; three in _Next_; five in _Later_; six shipped, #531, #520, #680, #190, #681 and #669; and _29/36 available_ and _0 in progress_ on the map, with Segmented buttons available through `mx-connected-button-group` and the Navigation drawer through `mx-navigation-rail` since the architect's rulings. Before #531 and #520 closed, the reading of 2026-12-12 drew three cards in _Now_, and _26/36_ and _1 in progress_, Tabs, under the mapping without Segmented buttons and the Navigation drawer.

## The mapping

Which elements belong to which component, as `src/components/elements.ts` holds it. Every element of material-x's manifest is a component's, or `mx-icon`, which is no component of its own.

| Component | Elements |
| --- | --- |
| Button groups | `mx-button-group`, `mx-connected-button-group` |
| Buttons | `mx-button`, `mx-link-button`, `mx-switch-button` |
| Extended FABs | `mx-fab`, `mx-link-fab` |
| FAB menu | — |
| Floating action buttons (FABs) | `mx-fab`, `mx-link-fab` |
| Icon buttons | `mx-icon-button`, `mx-link-icon-button`, `mx-switch-icon-button` |
| Segmented buttons | `mx-connected-button-group` |
| Split buttons | `mx-split-button` |
| Date pickers, Time pickers | — |
| Loading indicator | `mx-loading-indicator` |
| Progress indicators | `mx-linear-progress-indicator`, `mx-circular-progress-indicator` |
| Navigation bar | `mx-navigation-bar`, `mx-navigation-item` |
| Navigation drawer | `mx-navigation-rail`, `mx-navigation-item` |
| Navigation rail | `mx-navigation-rail`, `mx-navigation-item` |
| Bottom sheets, Side sheets | — |
| App bars | `mx-top-app-bar` |
| Badges | `mx-badge` |
| Cards | `mx-card`, `mx-link-card`, `mx-button-card` |
| Carousel | — |
| Checkbox | `mx-checkbox` |
| Chips | `mx-assist-chip`, `mx-filter-chip`, `mx-input-chip`, `mx-suggestion-chip`, `mx-chip-set` |
| Dialogs | `mx-dialog` |
| Divider | `mx-divider` |
| Lists | `mx-list`, `mx-list-item`, `mx-list-button-item`, `mx-list-link-item`, `mx-sortable-list` |
| Menus | `mx-menu`, `mx-menu-item`, `mx-select`, `mx-option` |
| Radio button | `mx-radio` |
| Search | `mx-search-bar`, `mx-search-view` |
| Sliders | `mx-slider` |
| Snackbar | `mx-snackbar` |
| Switch | `mx-switch` |
| Tabs | `mx-tabs`, `mx-link-tabs`, `mx-tab`, `mx-link-tab`, `mx-tab-panel` |
| Text fields | `mx-text-field`, `mx-multiline-text-field` |
| Toolbars | — |
| Tooltips | `mx-tooltip`, `mx-rich-tooltip` |

The choices where a component had more than one candidate:

- **An element in two components.** `mx-fab` and `mx-link-fab` are the FAB and, with `extended`, the extended FAB, so both components are available. `mx-navigation-item` is the bar's and the rail's item.
- **`mx-select` and `mx-option` are Menus',** as the plan's entry for #418 names `components/menus`.
- **`mx-connected-button-group` is Button groups' and Segmented buttons'.** Material 3 Expressive replaces segmented buttons with connected button groups, and the copy's index says so. The architect ruled it ([plan](site-roadmap-plan.md), _Rulings on the implementation's points_, point 1), and the comment beside the mapping quotes the index's reason.
- **`mx-navigation-rail` and `mx-navigation-item` are the Navigation rail's and the Navigation drawer's.** The copy's index names the expanded navigation rail instead of the drawer, and `mx-navigation-rail` draws the rail expanded. The architect ruled it in the plan's dated ruling after point 1, and the comment beside the mapping quotes the index's reason. The map counts 29/36.

## Readings that differ from the plan's

- **material-x's build declared 50 elements at `2c67c7894`, and declares the plan's 55 since tabs merged** (#713, `88b22f31a`), which this branch merged from `main`. The five tab elements are Tabs', in a commit after the merge.
- **An item's `Status` is an object,** `{"name": {"raw": "Done", …}, …}`, and not the string that [`public-board-probe.txt`](checks/public-board-probe.txt) summarizes. The recipe reads `value.name.raw`. The rest is as R1 and R3 say: `content_type`, the issue's `repository_url`, `number`, `state`, `state_reason` and `closed_at`.
- **The columns on 2026-12-12 were the plan's:** #531, #520 and #174 _In progress_; #682, #512 and #57 _Queued_; #251, #685, #111 and #150 _Not urgent_, and #418 _Waiting on owner_. Every listed issue is on the board. **On 2026-12-13** #531 and #520 closed as completed, at 00:04 UTC, and the recipe's second run committed that reading.
- **The unauthenticated limit is shared.** The recipe's second run first got 403, _API rate limit exceeded_, because the address had spent its 60 requests of the hour: other sessions on this machine, and each site build that reads the star count, use the same limit. It ran once the limit reset.
- **`mx-card` is defined by the site's entry,** `src/chrome/chrome.ts`, and no longer by the spec's entry. The page has no script of its own, as `RD-169` property 1 says, so S1's G2 is unchanged. Each page that isn't a spec page loads 1,790 B more of JavaScript, 393 B after gzip (89,207 B to 90,997 B, 24,104 B to 24,497 B), and a spec page 10 B less, measured on Astro's output from this head with and without the move.
- **Every page's icon font request names the roadmap's icons.** The chrome's request lists the icons that it loads, and `Page.astro` adds the icons of the entries that `/roadmap/` shows, sorted, as Google's API asks. Every page makes the same request, so the browser loads the font once. Every page's build therefore reads the roadmap, and a roadmap that the build refuses fails each page.
- **RM4 calls the checks in the row's process for its five causes,** and reads one real build's failure, two entries with one issue. A build per cause would add four builds of the site to each run.
- **The manifest is read from `packages/material-x/custom-elements.json`** by its path beside the site, because material-x's `exports` don't include it.

## Witnesses

Each mutation, built and run with `MX_TEST_ENGINES=chromium aube exec just test tests/rows/roadmap.node.test.ts`, failed its row. Independent mutations shared a run, and the tree was restored with `git checkout` after each.

| Row | Mutation | Failed |
| --- | --- | --- |
| RM1 | _Queued_ placed in _Later_ | the fixture's places |
| RM1 | no cut on _Recently shipped_ | the fixture's places, and six shipped cards with the real files |
| RM2 | the spec link at Material's page | the real and the fixture cards |
| RM3 | the date written in the page | the fixture's date |
| RM4 | each check's `throw` made a no-op, in one run | each of the six cases, the real build's failure included |
| RM5 | _in progress_ before _available_ | the fixture's statuses, and the counts |
| RM5 | the components that the copy holds, 34 | the 36 components under their groups, and the counts |
| RM6 | `mx-badge` removed from the mapping | every element classified |
| RM7 | the glyphs' text removed | the text in the accessibility tree |
| RM7 | not started dashed with a dot, as planned is, in another colour | a property that isn't a colour |
| RM8 | the issue link a `<span>` with no `href` | the links with scripts disabled |
| RM9 | the 840px query's three columns removed | side by side at 840px and 1280px, scripts on and off |
| RM10 | _Open the map_ left out of the snapshot's serialization | the four comparisons |
| RM11 | `<main>` outside `data-pagefind-body` | the search |

Collateral failures in the same runs, each from another row's mutation: RM5 with the glyphs' text removed, RM2's elements with `mx-badge` unmapped, RM8 with _Open the map_ unserialized, and RM2 with the issue link a `<span>`.

## Measurement

- `/roadmap/`'s HTML is 21,365 B as Astro writes it, 4,672 B after gzip, and 255,386 B, 20,483 B after gzip, once the snapshot has serialized the shadow roots of its 20 cards and the chrome.
- Pagefind holds 426 words for the page, in a fragment of 1,512 B.

## Verification

- `aube exec just typecheck` in `packages/site`: `tsrs` and `astro check`, 0 errors.
- `fmt`, `lint-fix`, `fmt` and `lint` on every changed file: no error. ESLint warns that it ignores the `.astro` files and the stylesheet.
- `MX_TEST_ENGINES=chromium aube exec just test` in `packages/site`: 12 files, 330 tests passed.
- Firefox and WebKit: CI's `verify`, which the pull request reports.
- After the rulings, on 2026-12-13 in slot c: typecheck, `fmt`, `lint-fix`, `fmt` and `lint` clean; `just test` in Chromium, 329 of 330 passed. RM10's 1280px `mx-card #0` image comparison failed, in _held_ on one run and _off_ on the next. It failed in both at `ec1c91868` without the rulings' changes, with the machine's load at 4 to 6 from other slots, so the rulings don't cause it. With `mx-icon` left out of `NO_COMPONENT`, RM6 fails with _Classify each element in packages/site/src/components/elements.ts_.
- After the Navigation drawer's ruling, on 2026-12-13 in slot c: typecheck, `fmt`, `lint-fix`, `fmt` and `lint` clean; `just test` in Chromium, 330 of 330 passed, RM10 included. The built `/roadmap/` reads _29/36_ and _Navigation drawer: available_.

## Left for the architect

The architect ruled on the first two points in the plan's _Rulings on the implementation's points_, and on `mx-card` and the roadmap's icons there too. Points 3 and 4 stand as built.

- **Segmented buttons** are available through `mx-connected-button-group`, above.
- **A material-x unit that adds an element fails RM6** until it maps the element in `packages/site/src/components/elements.ts`. The build refuses a mapping before the element exists, so that unit's pull request is the one that adds it. Tabs merged during S5, and this branch maps them. RM6's failure and `checkMapping`'s refusal each name that file.
- **`work-queue.md`** may name the reading as a published view of the board, as the plan's _Issues_ says, in a documentation unit of its own.

## Remediation of the feature proof

On the [feature proof](../reviews/site-roadmap-1/feature-proof-claude.md) at `4757ea74f`, from `8248c014f`, on 2026-12-13. Evidence: [`checks/remediation-735.txt`](checks/remediation-735.txt) and the probe's source, [`checks/rm10-border-probe.node.test.ts.txt`](checks/rm10-border-probe.node.test.ts.txt).

- **reviewer-1, RM10 in Chromium.** The #174 link's rect is integral and the same on every load. Its 1px rounded `border` is antialiased differently between loads at its lower corners, and square corners remove the difference. `.card-links a` now draws the same outline as an inset 1px `box-shadow` in a padding 1px larger, so its box keeps its size. Then 0 of 24 probe pairs differ (11 and 9 of 12 before), RM10 passes in 8 of 8 runs, and it still fails its witness, _Open the map_ left out of the serialization, at both widths and in both states. RM10's measurement and `tests/support/snapshot.ts` are unchanged.
- **reviewer-2, RM4.** RM4's mapping case calls `readStatuses`, which the build calls through `readComponentStates`, rather than `checkMapping` alone. With `checkMapping`'s call removed from `readStatuses`, that case fails in Chromium, Firefox and WebKit.

## Forced colors

On the recheck's [observation](../reviews/site-roadmap-1/recheck-claude.md#observation-forced-colors) at `8cc3e02fd` and the owner's choice, relayed by the coordinator, from `d7d9f9a8c`, on 2026-12-14: the card links keep an edge in forced colors. Evidence: [`checks/forced-colors-735.txt`](checks/forced-colors-735.txt) and the probe's source, [`checks/forced-colors-probe.node.test.ts.txt`](checks/forced-colors-probe.node.test.ts.txt).

- **The change.** Forced colors drop the inset `box-shadow`, so under `@media (forced-colors: active)` `.card-links a` draws a 1px solid `border` in a padding 1px smaller, `4px 12px`. The browser gives the border its system colour, and the link keeps its size.
- **The witness, in Chromium.** With forced colors emulated, the link's left edge is drawn in the system colour, `0,0,159`, against `255,255,255` on both sides of it. With the rule removed, the edge's pixel is the page's, and the border is `0px none`. Without forced colors, the link draws its inset shadow as before, with the same rect.
- **RM10 stays stable.** The rule doesn't apply to RM10's pages, which don't emulate forced colors. The border probe reads 0 of 24 pairs differing, RM10 alone passes in 10 runs, and `roadmap.node.test.ts` passes, 34 of 34. One more RM10 invocation printed _no tests_; its output wasn't kept, and the three runs after it passed.
- **No row.** No record requires the edge, so no row checks it and the probe is a check by hand. A row for it would be the architect's.
