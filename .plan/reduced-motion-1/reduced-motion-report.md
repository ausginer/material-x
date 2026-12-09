# #183 r1: reduced motion, implemented

Implements [`reduced-motion-plan.md`](reduced-motion-plan.md) and [`repo:RD-148`](../decisions/RD-148.md) on `material-x/reduced-motion-1`, on main at `fd91f5e76`.

## What changed

- **The visitor** (`packages/vite-custom-element-assets/src/css/motion.ts`). `transform.ts` composes it after the slotted-fallback visitor. It runs the rule's own cascade: the last declaration that sets a list wins, and an important one comes after every other. It classes each transition by its property and each animation by its `@keyframes`, wherever those stand in the sheet. Then it writes `calc(<time> * var(--_motion, 1))` into each duration and delay of motion, and leaves every other one as it was.
  - An unparsed shorthand is rewritten in place. A parsed one, and one whose item covers both classes, is followed by the `-duration` and `-delay` longhands with one item for each target.
  - An infinite animation keeps its time.
  - The build fails, naming the file and the declaration, on `all`, a rule that names no property or animation, a segment that is one `var()`, a name list from a `var()`, and `@keyframes` that aren't in the sheet.
  - `css.ts` passes the multiplier's production name from `css-private-props.json`, and fails if the name isn't collected. In the built package it is `--mx-wl`.
- **The host rule.** `host.styles.css` sets the multiplier to 0 under `prefers-reduced-motion: reduce`. It is the only reduce rule outside the indicators' sheets.
- **Removed reduce rules.** The menu's, the navigation item's and rail's, the switch's and the select's go entirely, and so do the progress indicators' `transition: none`. So the menu and the select's popup keep their fade. The indicators' own reduce rules, which change their infinite motion, stay (`repo:RD-84` property 4).
- **The ripple** reads `matchMedia('(prefers-reduced-motion: reduce)')` at each press. Under reduce, its scale and drift take 0 ms and its fade keeps its 150 ms. Its 225 ms minimum now counts from the press's `performance.now()`, where it used to count from the scale animation's `currentTime`, which a zero-length animation doesn't keep.
- **JSDoc.** Each `--md-*-duration` of the button family, the checkbox, the radio, the FAB, the text fields and the select says what reduce does, and so does the interactive list items' description (plan step 7).

## Rows

- `packages/vite-custom-element-assets/tests/motion.node.test.ts`: 20 rows. They cover the classification table, both shorthands and their longhands, parsed and unparsed, the cascade within a rule, a mixed list, nested `@keyframes`, infinite animations, the name option, the six build failures and a zero duration.
- `packages/material-x/tests/reduced-motion.node.test.ts`: 4 rows over the built package and the sources. The setter appears in one rule, in the host sheet. Every multiplier names the setter's property. No source keeps a reduce rule but the host's and the indicators'. Only the host sheet names `--_motion`.
- `packages/material-x/tests/reduced-motion.browser.test.ts`: 64 rows, grouped by the plan's properties.
  - Property 1, every element's computed durations: each element at rest and in its states, and each public `--md-*-duration` set to 1s.
  - Property 1, the animations that a press, a check, a hover, a focus and a sortable item's lift and key move start: with the preference, none of them takes time.
  - Property 2: under reduce, each element rests at once where its animations end without it.
  - Property 3: the preference applies at each interaction without a reconnect, and to an element connected after the change (#401).
  - `RD-148` property 8, the ripple: its spread and its fade, and the fade that the release dispatches, with the preference and without it.
  - Property 9: drag's and the ripple's durations are the same either way.

  The sweep compares the two readings over the keys of either. A transition that one reading lacks counts as one that takes no time. The ripple's rows read the script's animations, and not the sheet's 15 ms opacity transition, which Firefox and WebKit list among the element's animations.

- `tests/select/select-motion.browser.test.ts`: the select's rows now expect the popup's fade and no growth.

All rows pass in Chromium, Firefox and WebKit: the sweep is 64 of 64 in each, and the select's rows are 3 of 3 in WebKit. material-x's whole suite passes in Chromium: 7110 passed and 13 skipped, in 127 files.

## Witnesses

[`witnesses.sh`](witnesses.sh), Chromium, transcript in [`checks/witnesses-chromium.txt`](checks/witnesses-chromium.txt). The browser set holds the sweep, the select's rows, the reduced-motion rows that the repair keeps (switch, navigation item and rail, loading and progress indicators) and the sortable list's rows: 465 rows.

| Tree | Visitor rows | Package rows | Browser rows |
| --- | --- | --- | --- |
| Base: `fd91f5e76`'s sources, `transform.ts` and `css.ts` | 16 of 20 fail | 4 of 4 fail | 54 fail |
| Head | 20 pass | 4 pass | 465 pass |
| No visitor composed | 16 of 20 fail | 1 fails | 67 fail |
| Source name in production | 20 pass | 1 fails (the multiplier's name) | 465 pass |

At the base, the four visitor rows that pass are the ones that need no visitor: the classification table and the three that leave a sheet alone. The source-name mutation fails only the row that reads the built package. That row is property 5's witness, because a source run renames nothing.

## Size

`just size-reading` at the head, at `ac309bf46` as the plan names, and at `fd91f5e76`, which is main merged without the repair. Readings: [`checks/size-head.json`](checks/size-head.json), [`checks/size-base-ac309bf46.json`](checks/size-base-ac309bf46.json), [`checks/size-base-fd91f5e76.json`](checks/size-base-fd91f5e76.json). The report against `ac309bf46`: [`checks/size-report.md`](checks/size-report.md).

- **Control rows:** `box-quad`, `core` and every `drag` row are unchanged to the byte against both bases.
- **The budget holds.** Against `ac309bf46`, the largest growth is +48 B (`button/switch-icon-button`) and `complete` is −48 B. Against `fd91f5e76`, which leaves out #626's and #631's changes, the largest is +53 B (`button-group/connected-button-group`) and `complete` is +75 B. The plan's limits are 120 B a row and 400 B for `complete`.
- **Main's share.** Between the two bases, main's #631 (the menu) and #626 (the navigation item) move `menu/menu` by −60 B, `select/select` by −109 B, `search/search-view` and `connected-button-group` by −39 B each, `navigation/navigation-item` by +47 B and `complete` by −123 B. Those are not the unit's.

The unit's own deltas, head against `fd91f5e76`, each with its reason:

| Row | Δ B | Reason |
| --- | --: | --- |
| badge/badge | +35 | host rule. The sheet's private names move one place, since `--_motion` takes `--mx-wl` |
| divider/divider | +12 | host rule |
| icon/icon | +14 | host rule |
| button/* | +16 to +48 | host rule, the press transitions' multipliers, the ripple's script |
| button-group/button-group | +21 | host rule, multipliers |
| button-group/connected-button-group | +53 | host rule, multipliers of the buttons' and the group's sheets |
| card/* | +2 to +9 | host rule, multipliers |
| checkbox/checkbox, radio/radio | +20, +16 | host rule, multipliers, the ripple's script |
| fab/fab, fab/link-fab | +16, +23 | host rule, multipliers, the ripple's script |
| list/* | +4 to +34 | host rule, multipliers, and the ripple's script on the interactive items |
| loading-indicator | +4 | host rule. Its infinite animations take no multiplier |
| menu/menu | −14 | the removed reduce block, less the host rule |
| menu/menu-item | +17 | host rule, the ripple's script |
| navigation/* | −6 to +11 | host rule and multipliers, less the removed reduce blocks |
| progress-indicator/* | +17, +23 | host rule, multipliers, less the removed `transition: none` |
| search/* | +1, +14 | host rule |
| select/select, select/option | +6, +12 | host rule and multipliers, less the removed reduce block |
| slider/slider | −3 | host rule and multipliers, compressed against the rest |
| switch/switch | +11 | host rule and multipliers, less the removed reduce block |
| text-field/* | +23 | host rule, multipliers |
| top-app-bar | +23 | host rule, multipliers |
| complete | +75 | all of the above, once |

The no-motion rows move by +12, +14 and +35 B. The badge's larger share comes from its renamed private properties, which [`checks/size-report.md`](checks/size-report.md)'s rows can't show; the diff of its built sheet against the base holds only those names. No multiplier was written into a sheet without motion. The package rows check that: the setter is in one sheet, and every multiplier names it.

## Not in this pull request

- **`accessibility.md`'s line** (plan step 7) is project documentation. [The workflow](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit) gives it a pull request of its own. The proposed text is in [`checks/accessibility-rd148.diff`](checks/accessibility-rd148.diff), ready for that unit.

## Remediation of the feature proof

The [feature proof](../reviews/reduced-motion-1/feature-proof-claude.md) at `931f3e172` found `reviewer-1` to `reviewer-5`. The repairs are in `634ed231a`. The readings are from [`remediation-witnesses.sh`](remediation-witnesses.sh), run on that commit.

- **`reviewer-1`.** `tests/browser.ts`'s `setReducedMotion` emulates the preference and waits for the query's `change` event. `useCore`'s listener of #401 has run by then, because its query was created first. Both the select's rows and the sweep use it, in place of a wait of two frames or no wait at all. The two file comments no longer say that WebKit keeps an animation's duration, because no reading shows that. The select's rows passed 24 of 24 runs in WebKit ([readings](checks/remediation-select-webkit.txt)). The sweep and the select's rows passed once in Chromium and once in WebKit ([readings](checks/remediation-sweep.txt)).
- **`reviewer-2`.** The sweep's checkbox interaction and change rows now check the box as its controller does: `checked` is set on the click's `change`. The change rows uncheck a checked box first and finish what that starts. Without the visitor, the interaction row, the resting row and the two property 3 rows fail in Chromium, along with the computed rows ([readings](checks/remediation-no-visitor.txt)). Before the repair those four rows passed.
- **`reviewer-3`.** `checks/size-report.md` is formatted.
- **`reviewer-4`.** The visitor now also rewrites a `nested-declarations` rule, which is how Lightning CSS gives the declarations of a `@media` or `@starting-style` nested in a style rule. Such a block has its own cascade. A transition there is multiplied. A duration longhand in a block that names no properties fails the build, even when the parent rule names them, as `RD-148` property 4 says of a rule that names none. Three visitor rows cover this, and they fail on the visitor at `e86850278`.
- **`reviewer-5`.** A keyframe's `animation-*` declarations, such as its `animation-timing-function`, no longer count as properties that the animation animates, under `RD-148` property 3. One visitor row covers this, and it fails at `e86850278`.

**Engines.** Each row's property shows in Chromium, and the select's flaky rows also show in WebKit, so those two engines ran locally. Firefox is left to CI.

## `repo:RD-149`: the host's declaration outside any condition

#183 r2 implements [`repo:RD-149`](../decisions/RD-149.md), decisions at `9f052023a`, on `5f90ab761`.

- **The host sheet** declares `--_motion: initial` on `:host` in an anonymous `@layer` block, outside any condition. `RD-148` property 1's media rule follows it, as before and unlayered, so it wins under the preference by the order of layers. The built sheet reads `@layer{:host{--mx-wl:initial}}@media (prefers-reduced-motion:reduce){:host{--mx-wl:0}}`.
- **The built package's node row** (`RD-148` properties 1 and 5, `RD-149` properties 1 and 3) reads each declaration of the multiplier in every built sheet, with the blocks around it. It finds exactly `@layer :host initial` and `@media (prefers-reduced-motion:reduce) :host 0`, both in the host sheet. The multiplier row compares each multiplier with that one name.
- **A new row, `RD-149` property 1:** without the preference, an `mx-button` in a `div` whose inline style sets `--_motion: 0` finds each border-radius transition with a duration over `0s`.
- **`RD-149`'s status** reads _**Implemented** by #646_.

**Witnesses.** [`witnesses.sh`](witnesses.sh) gains two mutations: `rd149-base`, which is the host sheet as at `e772be5bc`, and `layer-out`. Each run is one run, transcripts in [`checks/rd149-witnesses.txt`](checks/rd149-witnesses.txt).

| Tree | Visitor rows | Package rows | Browser rows |
| --- | --- | --- | --- |
| `5f90ab761`, Chromium | 24 passed | 4 passed | 466 passed |
| `5f90ab761`, Firefox | 24 passed | 4 passed | 446 passed, 20 skipped |
| `5f90ab761`, WebKit | 24 passed | 4 passed | 445 passed, 21 skipped |
| `rd149-base`, Chromium | 24 passed | the two-rule row fails | the ancestor row fails, 465 pass |
| `layer-out`, Chromium | 24 passed | the two-rule row fails | 71 fail: the 57 rows of #183's properties 1 to 3, the select's 3 and 11 of the kept reduced-motion rows |
| `source-name`, Chromium | 24 passed | the multiplier row fails | 466 passed |

The skipped rows in Firefox and WebKit are those that the files skip in those engines, as before. With the host sheet as at `e772be5bc`, the ancestor row also fails in Firefox and WebKit, reporting `mx-button>0:button border-radius` at `0s` in each of the three engines.

**`RD-149` property 2, at a merge with #624.** [`checks/rd149-624-reading.txt`](checks/rd149-624-reading.txt), in Chromium, on a local merge of `5f90ab761` with #624's head `52b582170`, not pushed. #624 hadn't merged into `main`. #624's `private-properties.browser.test.ts` names no exception for `--_motion`, and passes for all 41 elements. With the host sheet's `@layer` block removed, it fails for 23 elements. Each failure names `--_motion` alone, and the 23 are the elements whose adopted sheets read `var(--_motion`, as a probe lists them ([`probes/motion-readers.browser.test.ts.txt`](probes/motion-readers.browser.test.ts.txt)).

**Size.** [`checks/rd149-size.txt`](checks/rd149-size.txt): material-x's rows with the host sheet as at `e772be5bc` and as at `5f90ab761`. Among the built `.js` files, the two builds differ only in `core/styles/host/host.css.js`, and the renaming map is identical. The rows move from −44 B (`complete`) to +38 B (`list/list-item`, `search/search-view`), in Brotli bytes, and the budget holds. The spread, both up and down, for one 30-byte rule in one module is the compressor's, and no other module explains it. A second build of `5f90ab761` gives the same figures.

**Checks.** fmt, lint-fix, fmt and lint are clean on the three changed files. ESLint's only warning is that no configuration matches the CSS file, as on the base. `just typecheck` in material-x is clean.

## Merge of `main` at `b37b76aa1`, with #624

`930e29b12` merges `origin/main` at `b37b76aa1` into `601115c68`. That is 13 commits, among them #624 (#217), #643 (#630) and #645 (#633). Readings are in [`checks/merge-b37b76aa1.txt`](checks/merge-b37b76aa1.txt).

**The one conflict,** `packages/material-x/tests/select/select-motion.browser.test.ts`, takes both sides' intent:

- **This branch's:** `RD-148` property 7's expectations, where the menu keeps its fade and its presence and its growth takes no time, and `setReducedMotion`.
- **#643's:** the two #401 rows come before the two plain rows, with #643's comment on why. #643's new row is kept, in which an earlier select opens and closes its menu and is removed, along with its `settled` helper. Each #401 row reads with this branch's `durations()` and expects `RD-148` property 7's durations, not `0s` everywhere. The header names both.

The file passes 4 of 4 in Chromium, Firefox and WebKit. In WebKit with `useCore.ts`'s `insertRule` and `deleteRule` (#401's repair) removed, all four rows fail, the two #401 rows included. Each reads the growth at `0.348s`, as #643's witness reads it.

**On the merge:**

- **#624's check,** `private-properties.browser.test.ts`, names no exception for `--_motion`. It passes 49 of 49 in each engine.
- **[`witnesses.sh`](witnesses.sh), unmutated:** the visitor's 24 rows and the package's 4 pass in each engine. The browser set passes 471 in Chromium, 451 with 20 skipped in Firefox, and 450 with 21 skipped in WebKit.
- **`aube install` ran after the merge,** because `package-lock.json` changed.

**Size.** The merge changes measured sheets. [`checks/size-merge-b37b76aa1.txt`](checks/size-merge-b37b76aa1.txt) compares material-x's rows on the merge with the merge's own tree, with material-x's and the plugin's sources as at `b37b76aa1`. Against `main`, the rows move from −28 B to +74 B (`text-field/text-field`), and `complete` by +24 B. `aube exec just size` exits 0.

## `reviewer-6`: the sweep's WebKit failures come from WebKit, not from the rows' wait

The [recheck](../reviews/reduced-motion-1/recheck-rd149-claude.md)'s `reviewer-6`, read at `93104ece0` in WebKit. The sweep was instrumented ([`probes/reviewer-6-instrumentation.diff.txt`](probes/reviewer-6-instrumentation.diff.txt)) and run 130 times, transcripts in [`checks/reviewer-6-webkit.txt`](checks/reviewer-6-webkit.txt). **Nothing in the source or the rows changes.**

**Every failure has one signature.** At each failing reading under `reduce`:

- `matchMedia('(prefers-reduced-motion: reduce)').matches` is `true`;
- a light-DOM element under a document sheet's `@media (prefers-reduced-motion: reduce)` rule reads that rule's value;
- a fresh custom element whose own shadow root adopts a sheet with such a rule reads it too;
- **and the material-x root that the row reads doesn't:** its host's `--_motion` is empty, which is the host sheet's layered `initial`, so the unlayered media rule isn't applied in that root.

The stale root is the FAB's in the extended FAB's open and closed rows, the text field's in its focus row, and the nested `mx-icon`'s in the radio's checked row. In that last row the radio's own host reads `0`, and its icon's `clip-path` keeps 212 ms. The FAB hover and `--md-fab-unfold-duration` rows failed in the same runs, uninstrumented.

**The state isn't a late read** (set 2, 11 failures in 30 runs of the computed rows):

- The FAB still reads empty a frame after the reading and 300 ms after it.
- At that moment, a fresh `mx-button` connected beside it reads `0`, and a fresh clone of the FAB reads empty. The stale result outlives the root and comes back for a new root with the FAB's set of sheets.
- An `insertRule(':host{}')` and `deleteRule(0)` on the host sheet, which is what #401's listener in `useCore` does at each change of the preference, makes the FAB read `0` at once.

**So the rows' wait isn't the cause.** `setReducedMotion` resolves after the query's `change` event, and the document, a fresh shadow root and a fresh `mx-button` all follow the preference by then. A longer wait leaves the FAB stale. In WebKit, a shadow root whose sheets were last styled before the change can keep the host sheet's media result from before it, despite #401's repair, until the host sheet changes again. A page can reach this state: an element connected after the user changes the setting runs its motion. That fits `repo:RD-8`'s case of an engine fault, which is the architect's.

**What the reading doesn't show:**

- Why some changes escape #401's repair. The probe that repeats the sweep's sequence for one extended FAB alone ([`probes/reviewer-6-sequence-probe.browser.test.ts.txt`](probes/reviewer-6-sequence-probe.browser.test.ts.txt)) gave no stale reading in 300 iterations. The state needs the sweep's other elements and rows before it.
- Whether it shows in Safari, or with the system's setting rather than Playwright's emulation.
- The rate in CI, where `verify` passed the file.

With the host sheet as at `e772be5bc`, the recheck saw the same rows fail, so the fault is older than `RD-149`.

## #655: seven rows skipped in WebKit

_Replaced by [the run-time check](#655-r1-a-row-skips-itself-in-webkit-only-on-655s-state) below: the seven static skips are gone._

On the architect's ruling of 2026-12-09 ([plan](reduced-motion-plan.md), _reviewer-6: the ruling_), `reviewer-6` is a WebKit fault that reaches the product, registered as #655 (tier A). #401's repair stays, and no row touches the host sheet.

- **`tests/reduced-motion.browser.test.ts`** skips the seven rows of #655 property 2 in WebKit only, and their titles end in _(#655)_. `SKIPPED_IN_WEBKIT` names them by group, and `eachRow` declares each group's rows in their earlier order. A first form put the skipped rows after the others in each group. With that order, _"mx-radio, unchecked"_ failed in WebKit in the first run, so the order is kept. The file's header says which rows are skipped, and why.
- **Readings** ([`checks/655-skips-webkit.txt`](checks/655-skips-webkit.txt)). The file passes 65 of 65 in Chromium and in Firefox. In WebKit, 15 runs gave 58 passed and 7 skipped in 13 of them.
- **Rows that #655 doesn't list still fail in WebKit:**
  - _"mx-text-field outlined, blurred"_ failed in one of the 15 runs, and _"mx-select"_ in another.
  - In 30 more runs with the readings instrumented, one row failed: _"mx-text-field outlined, blurred"_. It has #655's signature: under `reduce`, its host's `--_motion` is empty, while an `mx-button` connected at that moment reads `0`.
  - The `mx-select` failure wasn't read under instrumentation.
  - With the seven skipped, the stale state reaches other rows. Under #655 property 2, such a row is added to the list by an amendment, which is the architect's.

## #655 r1: a row skips itself in WebKit only on #655's state

On the architect's ruling at `e105b22ea` ([plan](reduced-motion-plan.md), _reviewer-6: ruled again_), #655 r1 property 2 replaces the list of seven rows with a rule. The work is `e91a1f516`.

- **The rule, in `tests/reduced-motion.browser.test.ts`.** The seven static skips and the _(#655)_ in their titles are gone, and every row runs in every engine. In WebKit, before each reading under `reduce`, a row calls `skipOnStaleMediaResult` on the element it reads. That function reads `--_motion` on each material-x host of the element's trees: the element, its descendants, and those of each shadow tree among them. At the first host that doesn't read `0`, it tests #655's three conditions:
  - `matchMedia('(prefers-reduced-motion: reduce)').matches`;
  - the host's shadow root adopts a sheet with a `@media` rule of that query;
  - once `:host{}` has been inserted into that sheet and deleted again, the host reads `0`.

  When all three hold, the row is skipped at run time with Vitest's `context.skip`, and its note names #655 and the host. When one doesn't, the row goes on and fails on its own expectations. A skipped row doesn't read the element again after the touch. The rows that read under `reduce` and call it are property 1's computed and public durations, property 1's started animations, property 2's resting values, property 3's four rows, the ripple's reduced rows and property 9's row. In Chromium and Firefox the function returns at once. The file's header says so.

- **The rows keep their titles,** less the _(#655)_. `eachRow` declares each group's rows in their earlier order and passes each its test context. Property 3's and the ripple's rows use `it.for`, which passes the context too.
- **Readings** ([`655-witnesses.sh`](655-witnesses.sh), [`checks/655-runtime-check-webkit.txt`](checks/655-runtime-check-webkit.txt)):
  - Chromium and Firefox: 65 of 65 pass, none skipped.
  - **With the host sheet's media rule removed,** in WebKit: 57 rows fail and none skips. The 8 that pass don't depend on the multiplier: three cases with no motion (_mx-checkbox, unchecked_, _mx-slider, value indicator_, _mx-top-app-bar_), `RD-149`'s ancestor row, which reads without the preference, the ripple's three rows, whose durations the script sets, and property 9's row.
  - **With `--_motion: initial !important` on `:host` in the FAB's sheet,** in WebKit: the FAB's 6 rows fail and none skips.
  - **30 runs of the file in WebKit,** unchanged: no failure. 23 runs skipped no row. 7 skipped one row each, every time with the note _"#655: mx-text-field's root kept the host sheet's @media result from before reduced motion"_. By row: _"mx-text-field, focused"_ in 5 runs, _"mx-text-field outlined, blurred"_ in 1, _"mx-text-field outlined, focused"_ in 1, all from property 1's computed durations.
