# The site's Roadmap page (#729, #735, `repo:RD-169`): feature proof

**Files were read at:** `4757ea74f` (`repo/site-roadmap-1`, slot `f`, clean), PR #735. **Diff reviewed:** `b0e41a563...4757ea74f`, 31 files.

**Governing records:** [`repo:RD-169`](../../decisions/RD-169.md), with its amendment of 2026-12-12 for the public `Work queue` board (`2c67c7894`); the [plan](../../site-roadmap-1/site-roadmap-plan.md), rows RM1 to RM11 and their witnesses, with _Rulings on the implementation's points_ (`ec1c91868`) and the dated Navigation drawer ruling (`7268c797c`); the implementer's [report](../../site-roadmap-1/site-roadmap-report.md) and its [`checks/`](../../site-roadmap-1/checks/); #729.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `Page.astro`, `src/spec/copy.ts`, `src/chrome/chrome.ts` and the test support's `build-site.node.ts`, which every site row uses, so the affected files are all 12 of the site's test files. The review repairs nothing and amends no record. The evidence is in [`checks/`](checks/).

**Verdict: not accepted.** `verify` fails on the head: run 49047440836, job `chromium`, fails RM10 at 1280px, off and held, on `mx-card #0`'s image. The reviewer reproduced the failure in 1 of 5 local Chromium runs. The pixels that differ are 8 antialiased corner pixels of the #174 issue link's border, each 1 level apart in one channel. Two upgraded pages also differ at those pixels. So RM10's result in Chromium changes from run to run, and what it detects isn't a jump or a flash (§[reviewer-1](#rm10s-image-comparison-fails-intermittently-in-chromium-and-fails-verify-reviewer-1)). Apart from that, the implementation meets `RD-169` properties 1 to 8 and the two rulings. Each of the 14 mutations repeated in three engines fails its row in Chromium, Firefox and WebKit, except the reviewer's own doubt mutation: RM4 doesn't fail when the build no longer calls `checkMapping` (§[reviewer-2](#rm4-doesnt-read-the-builds-refusal-of-a-mapping-reviewer-2)).

## Scope

**Covered.**

- Each source and test change in the diff, against `RD-169` properties 1 to 8, rows RM1 to RM11 and the rulings: `roadmap.json`, `roadmap-reading.json`, the `roadmap` recipe and `src/roadmap/read-board.ts`, `src/roadmap/roadmap.ts`, `src/components/elements.ts` and `status.ts`, `src/spec/copy.ts`'s `readComponents`, `Page.astro`'s icon request, the move of `mx-card` to `chrome.ts`, `/roadmap/`, `RoadmapCard.astro`, `CoverageMap.astro`, `roadmap.styles.css`, the three fixtures, `roadmap.node.test.ts` and `build-site.node.ts`.
- **Unmutated, Chromium, slot `f`:** the site's whole suite, `Test Files 12 passed (12)`, `Tests 330 passed (330)`, the implementer's count. RM10 alone, three more runs (§[reviewer-1](#rm10s-image-comparison-fails-intermittently-in-chromium-and-fails-verify-reviewer-1)).
- **CI:** `verify` run [49047440836](https://github.com/ausginer/material-x/actions/runs/49047440836) on `4757ea74f` (§[CI](#ci)).
- **Mutations:** 14 in Chromium, Firefox and WebKit (§[Mutations](#mutations), [`mutations.txt`](checks/mutations.txt)).
- **The reviewer's probes:** RM10's comparison repeated 24 times between each state and the upgraded page, and 24 times between two upgraded pages, in Chromium ([`rm10-probe.txt`](checks/rm10-probe.txt)); the recipe run against the public board, and its stop ([`recipe-check.txt`](checks/recipe-check.txt)).
- **The mapping and the rulings:** `elements.ts` gives Segmented buttons `mx-connected-button-group`, and the Navigation drawer `mx-navigation-rail` and `mx-navigation-item`, each with a comment that quotes the copy's index, as the rulings ask. RM6's message and `checkMapping`'s refusal name `packages/site/src/components/elements.ts`. The built `/roadmap/` reads _29/36_, _Segmented buttons: available_ and _Navigation drawer: available_, the report's count.

**Not covered.**

- Visual rows, which are CI's. **Baselines: no proposal exists, and none is owed.** The pull request has no `record-baselines` label, changes no `packages/material-x` file and no visual test, and the site has no visual row. So the `baselines` pass wasn't launched.
- `fmt`, `lint` and `typecheck`, which the review read from CI's `static` job on the head, which passed, and didn't run itself.
- The drawing of the map and the cards, which `RD-169` property 6 leaves to the owner on the built page.
- The page with Google's fonts: every row and probe refuses other origins, so the cards' icons render as their names in a fallback font.
- The implementer's mutation _the components read with `readComponentGroups`'s 34_ (RM5), which is read from the report's table. Its row reads parse5 output only, so its result doesn't depend on the engine.

## Findings

### RM10's image comparison fails intermittently in Chromium, and fails `verify` (reviewer-1)

- **Tier:** B. The instrument that holds `RD-139` property 4 for the page is unsound in Chromium: its result changes between runs of the same tree, and it detects a difference that isn't a jump or a flash. The branch's required gate fails, and nothing is accepted until `verify` passes on the head.
- **Current behaviour:** RM10 compares each card and _Open the map_ between the page off or held and the upgraded page, with `compareWithUpgraded` from `tests/support/snapshot.ts`. A box whose pixels differ in any channel, in two pairs of pages in a row, fails the row. At 1280px in Chromium, `mx-card #0` (#174, _The theme picker_, the only card in _Now_) often differs at 8 pixels: the two lower corners of its issue link's 1px rounded border (`.card-links a`, `border-radius: 8px`), each by 1 in one channel. Its boxes don't move.
- **Evidence:**
  - CI: run 49047440836 on `4757ea74f`, job `chromium`: _FAIL tests/rows/roadmap.node.test.ts > RM10 > should draw the cards and Open the map at 1280px, off, as upgraded_, and the same for _held_, each with `"images": [ "mx-card #0" ]`. The other 373 test files pass. The `firefox` and `webkit` jobs pass RM10.
  - Local, unmutated, Chromium: RM10 failed in 1 of 5 runs with the same key in _off_ and _held_, and passed in the whole suite's run and in three others. The implementer saw it fail twice ([report](../../site-roadmap-1/site-roadmap-report.md#verification)).
  - Probe ([`rm10-probe.txt`](checks/rm10-probe.txt)): the state page and the upgraded page differ at those 8 pixels in 20 of 24 pairs, 1 level each. Two upgraded pages differ at the same 8 pixels in 5 of 24 pairs. The rest of the card and every other card are equal. Enlarged, the two images of the card look alike, and only those corners differ.
  - Inferred from the two probe rates: the pixels vary between any two loads, and they differ more often when one page is the state page. The difference stays at 1 level on 8 antialiased pixels.
- **Required property:** RM10 gives the same result on an unmutated head in each engine run after run, and still fails its witness, _Open the map_ left out of the serialization. `verify` passes on the head. If the repair changes how RM10, SP16 or the shared comparator measures an image, the coordinator routes that to the architect, because the plan defines RM10 _"as S2's SP16 measures them"_.

### RM4 doesn't read the build's refusal of a mapping (reviewer-2)

- **Tier:** B. `RD-169` property 5 requires _"The build fails when that mapping names an element that the manifest doesn't declare"_, and RM4 _"Each of these fails the build with a message that names its cause"_. No row fails when the build stops checking the mapping.
- **Current behaviour:** the implementation holds the property today. `readStatuses` calls `checkMapping(mapping, declared)` before it gives each component its status, and `readComponentStates`, which `/roadmap/` uses, calls `readStatuses`. RM4's case for the mapping calls `checkMapping` directly in the row's process. The report says that RM4 runs four of its causes in the process and reads one build's failure, two entries for one issue. That build's failure shows that the build calls `joinRoadmap`, so RM4's three other `joinRoadmap` causes are read on the function that the build uses. No row shows that the build calls `checkMapping`. Without that call, `readStatuses` filters the undeclared element out and the build passes.
- **Evidence:** the mutation `checkcall`, the line `checkMapping(mapping, declared);` removed from `readStatuses`, with `checkMapping` itself unchanged: every RM4 test passes in Chromium, Firefox and WebKit, and RM1 to RM11 fail only on the other mutations of the same run ([`mutations.txt`](checks/mutations.txt), group r2). The implementer's witness, each check's `throw` made a no-op, is caught because it changes `checkMapping` itself, and the reviewer's run repeats that in three engines (group r3).
- **Required property:** a row fails when the site's build no longer refuses a mapping that names an element the manifest doesn't declare, with the mutation `checkcall` as its witness.

## CI

`verify` run [49047440836](https://github.com/ausginer/material-x/actions/runs/49047440836), head `4757ea74f`, the reviewed head: **failure.**

- `chromium`: failure. `Test Files 1 failed | 373 passed (374)`, `Tests 2 failed | 12954 passed | 30 skipped`. The two failures are RM10 at 1280px, off and held (reviewer-1).
- `firefox`: success. `tests/rows/roadmap.node.test.ts (34 tests)` passes, and every site test file passes.
- `webkit`: success. `tests/rows/roadmap.node.test.ts (34 tests)` passes, and every site test file passes.
- `static`, `docs` and `measurements`: success. `records` and `deploy`: skipped.

The affected files pass in the `firefox` and `webkit` jobs, so the review has their unmutated pass in those engines. RM9 and RM10, the layout rows, pass in both.

## Mutations

Each group ran `MX_TEST_ENGINES=<engine> aube exec just test tests/rows/roadmap.node.test.ts` once in each engine, one engine at a time, and the tree was restored and checked clean after each run. The mutations of one group remove the mechanisms of different rows, and each failure is attributed by its test's name. Results and transcripts: [`mutations.txt`](checks/mutations.txt).

**Repeated in Chromium, Firefox and WebKit,** one for each row's required property, and those whose mechanism engines implement differently (the accessibility tree, layout, the snapshot's first paint, scripts off):

| Row | Mutation | Fails in all three engines |
| --- | --- | --- |
| RM1 | _Queued_ placed in _Later_ | the fixture's places |
| RM1 | no cut on _Recently shipped_ | the fixture's places, and six shipped cards with the real files (11) |
| RM2 | the spec link at Material's page | the real and the fixture cards |
| RM3 | the date written in the page | the fixture's date |
| RM4 | each check's `throw` made a no-op | each of RM4's six tests, the real build's failure included |
| RM4 | the build's call to `checkMapping` removed (the reviewer's doubt) | **survives in all three** (reviewer-2) |
| RM5 | _in progress_ before _available_ | the fixture's statuses, and the counts |
| RM6 | `mx-badge` removed from the mapping | every element classified |
| RM7 | the glyphs' text removed | the text in the accessibility tree |
| RM7 | _not started_ dashed with a dot, as _planned_ is, in another colour | a property that isn't a colour |
| RM8 | the issue link a `<span>` with no `href` | the links with scripts disabled |
| RM9 | the 840px query removed | side by side at 840px and 1280px, scripts on and off |
| RM10 | _Open the map_ left out of the build's serialization | the four comparisons, 599px and 1280px, off and held |
| RM11 | the entries outside `data-pagefind-body` | the search |

Collateral failures, each the implementer's record also has: RM2's elements with `mx-badge` unmapped, RM8 with _Open the map_ unserialized, RM2 with the issue link a `<span>`, and RM5 with the glyphs' text removed. No mutation that a row catches in one engine passes in another.

**Read from the implementer's Chromium record:** RM5, the components read with `readComponentGroups`'s 34.

One run in the RM9 group also failed RM10 at 1280px in Chromium, on `mx-card #0`. None of that group's mutations targets RM10. It is reviewer-1's instability, and not a witness.

## The recipe

The reviewer ran the recipe against the public board with no credential ([`recipe-check.txt`](checks/recipe-check.txt)). For the 20 entries it writes a reading whose issues equal the committed `roadmap-reading.json`'s, dated 2026-12-13. With an entry for #999999 it writes nothing, names the issue and exits 1. This matches the implementer's [transcript](../../site-roadmap-1/checks/recipe-transcript.txt).

## Next

The implementer repairs reviewer-1 and reviewer-2 on this branch. The coordinator routes reviewer-1 to the architect first if its repair changes the shared image measurement. A recheck reads RM10 in Chromium over several runs and `verify` on the new head, and repeats `checkcall` in the three engines.
