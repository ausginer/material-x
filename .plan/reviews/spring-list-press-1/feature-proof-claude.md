# #721's feature proof: the interactive list items' press on the runtime spring

The reviewer's feature proof of pull request #721, for #686, against [`repo:RD-164`](../../decisions/RD-164.md) and the [spring list press plan](../../spring-list-press-1/spring-list-press-plan.md). It reads branch `material-x/spring-list-press-1` at **`49256110c`**, with the implementer's [report](../../spring-list-press-1/report.md). The implementation is `3bd6bb740`, `cfce9b0c0` adds the report and `49256110c` adds `RD-164`'s status sentence. The plan's commit, `89ffa2891`, is the base.

**Verdict: not accepted at `49256110c`.** The behaviour meets `RD-164` in the three engines, and `verify` passes on the head. One finding goes back to the implementer, and two go to the architect.

- **The behaviour meets `RD-164` in the three engines.** Each required property holds, and in each engine some row catches the mutation that removes its mechanism. The compiled sheets have no `:active` corner, and `border-radius` has no transition.
- **`verify` passes:** run 48911244344 on `49256110c`. The affected files pass in its `chromium`, `firefox` and `webkit` jobs.
- **`reviewer-1`, tier B, to the implementer:** the corner checks of L-2 and L-3 can't fail. With the plan's setup the press focuses the item, so its resting and pressed corners are both 16px. The plan's witness for L-2 and L-10, `border-radius`'s transition kept, fails L-2 in no engine, and fails L-10 only in Chromium.
- **`reviewer-2`, tier A, to the architect:** a percentage in `--md-list-item-container-shape` now gives the interactive items 0px corners. `RD-164` property 4 says the property works "as today", and property 5 types the values it feeds as `<length>`.
- **`reviewer-3`, tier A, to the architect:** the implementer's first finding, confirmed. In WebKit, a pressed `mx-list-link-item` dragged off itself stays pressed after its release, until the next pointer release anywhere.
- **`reviewer-4`, tier C:** two existing rows, _disabled pointer input_, catch the "disabled ignored" mutation in Chromium only, because they read the corner by the clock. L-7's rows catch it in each engine.
- **The two deviations hold.** L-4 presses the button item only, and L-15 compares with the hovered corner where the item is hovered. See [The implementer's deviations](#the-implementers-deviations).
- **Size:** each list item grows by at most 1311 B Brotli, inside the plan's bound of 2500 B. `complete` grows by 36 B, against a bound of 600 B, and no button row moves by more than 20 B. I read the report's readings and checked them against its JSON files, without measuring again.
- **Baselines:** the pull request records no proposal and has no `record-baselines` label. CI's `chromium` job passes the visual rows that draw a list item against `main`'s images, so no baselines inspection is owed at this head.

## Scope

- **Read:**
  - the diff from `89ffa2891` to `49256110c`: `press.ts` and its move, both `press.runtime.ts` files, `ButtonCore.ts`, `ListInteractiveItemCore.ts`, `interactive-box.styles.css`, the list's `tokens.ts` and `utils.ts`;
  - the compiled `list/styles/item/main`, `interactive-box` and `static-box` sheets, through `just debug`;
  - the new test files `list-item-press.browser`, `list-item-press.spec.browser`, `list-item-press.fixtures`, `press-registration.browser` and `list/press.node`, and the changes to `reduced-motion.browser`, `list-item.spec.browser` and `button/press.node`;
  - `RD-164`, the plan, the report, its `checks/` and `probes/`.
- **Runs, in slot d at `49256110c`, after core's and material-x's `just build`, one engine at a time with nothing else running:**
  - **The affected files, unmutated, in Chromium:** `tests/list`, `tests/button`, `tests/button-group`, `tests/fab` and `tests/core/animations`, with `reduced-motion`, `reduced-motion-document`, `private-properties`, `press-target`, `custom-states-collected`, `axe`, `traits-baseline`, `parent-child`, `parent-child-sequences`, `slotted-content`, `aria-own-value`, the hover-layer, elevation and forced-colours spec rows, `divider`, `search-view` and the node rows. 69 files gave 3863 passing rows and 11 skips. The one failure, `reduced-motion.node`, read `tooltip/` and `tabs/` build output that another branch had left in the slot. It passed after I removed those two ignored directories ([`checks/unmutated-chromium.txt`](checks/unmutated-chromium.txt)).
  - **Mutations:** the report's 17 witnesses, applied by its own [`mutate.py`](../../spring-list-press-1/probes/mutate.py) and run over its four list files by [`run-witnesses.sh`](../../spring-list-press-1/probes/run-witnesses.sh), in Chromium, Firefox and WebKit ([`checks/mutations-chromium.txt`](checks/mutations-chromium.txt), [`-firefox`](checks/mutations-firefox.txt), [`-webkit`](checks/mutations-webkit.txt)). WebKit's run of W4 over the four files printed nothing. A rerun on `list-item-press.browser` alone caught it ([`checks/mutation-w4-webkit-rerun.txt`](checks/mutation-w4-webkit-rerun.txt)).
  - **My probes** ([`checks/probes.txt`](checks/probes.txt)), each copied into `tests/list/` to run and removed afterwards:
    - [`probes/course-values.browser.test.ts`](probes/course-values.browser.test.ts.txt): the values that L-2 mixes, and a percentage in the public shape, in Chromium;
    - [`probes/disabled-frame.browser.test.ts`](probes/disabled-frame.browser.test.ts.txt): a disabled item's press one frame after a real press, under W7, in the three engines;
    - [`probes/link-drag.browser.test.ts`](probes/link-drag.browser.test.ts.txt): a pressed link dragged off itself, and the static item pressed and moved off itself, in the three engines.
- **CI:** `verify` run 48911244344 on `49256110c` passed. `chromium` passed 354 files and 12374 rows, the visual rows of `divider`, `search` and `forced-colors` included. `firefox` passed 248 files, with 1 expected fail and 415 skips. `webkit` passed 247 files, with 3 expected fails and 665 skips. The affected files `list-item-press.browser`, `list-item-press.spec.browser`, `press-registration.browser`, `list-item.browser`, `list-item.spec.browser`, `reduced-motion.browser`, `private-properties` and `button/press*` pass in each engine's job.
- **Not covered:**
  - a real touch screen and Safari, as the plan says;
  - the size readings, which I took from the report and checked against its JSON files without measuring again;
  - `mx-sortable-list` with a pressed item, beyond its suites, which pass.

## The required properties

Counts are the rows that fail, in the report's four list files.

| `RD-164` | Mutation | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- | --- |
| 4, the end values | W1 `pressed-left-out` | 4 | 4 | 4 | L-1, unselected |
| 5, no `border-radius` transition | W2 `border-radius-kept` | 10 | 4 | 6 | L-13 in each engine. L-1 (2) in Chromium and WebKit. L-10 (4) in Chromium only (`reviewer-1`) |
| 2 and 3, a release mid-flight | W3 `release-by-set` | 1 | 1 | 1 | L-3 |
| 3, a pointer off the item | W4 `end-at-pointerleave` | 2 | 2 | 2 | L-4 |
| 3, `Space` | W5a `no-key-source` | 3 | 3 | 3 | L-5 (2), L-17's `Space` row |
| 3, no `Enter` | W5b `key-source-on-enter` | 1 | 1 | 1 | L-5's `Enter` row |
| 3, a touch | W6 `touch-at-pointerdown` | 2 | 2 | 2 | L-6 |
| 3, disabled | W7 `ignores-disabled` | 11 | 9 | 9 | L-7 (8) and L-5's disabled row in each engine. The two _disabled pointer input_ rows in Chromium only (`reviewer-4`) |
| 3, an action's press | W8 `press-from-host` | 4 | 4 | 4 | L-8, L-5 (2), L-17's `Space` row |
| 3, forced colours | W9 `stops-in-forced-colors` | 1 | 1 | 1 | L-9 |
| 2, the spring | W11 `other-spring-token` | 14 | 14 | 14 | L-11, L-2 (12), L-3 |
| 4, the public shape | W12 `pressed-ignores-public` | 4 | 4 | 4 | L-12 |
| 5, the transitions | W13 `old-transition` | 10 | 8 | 10 | L-13 and L-10 in each engine. L-1 (2) in Chromium and WebKit |
| 7, the static item | W15 `active-corner-kept` | 13 | 13 | 13 | L-15, L-1 (4), L-2 (4), L-10 (4) |
| 8, one registration | W16 `second-press-registration` | all | all | all | Each of the four files fails to import, with `InvalidModificationError` |
| 9, listeners left | W17a `listener-left` | 2 | 2 | 2 | L-17 |
| 9, listeners at construction | W17b `listener-at-construction` | 1 | 1 | 1 | L-17's construction row |

- **My Chromium counts are the report's for each witness.**
- **The engines' differences for W2 and W13 are in the rows that read the course.** In Firefox, keeping `border-radius`'s transition beside the press value fails only L-13, which reads the declared transition list. Firefox draws L-1's corners and L-10's mix as the unmutated sheet does. That fits #698's reading, that Firefox starts no transition of a property from a change that a running animation makes. I didn't read whether the mutation changes anything that a user sees in Firefox. This is evidence for `reviewer-1`.
- **The mutations read from the implementer's record and not repeated:**
  - the two L-14 witnesses. One edits the built `@ydinjs/core/utils/spring.js`, and the other the build's classification in `vite-custom-element-assets`. Neither mechanism is in this unit's diff, and the second is decided at build time, where no engine is involved;
  - the two L-16 node witnesses, which read the built package in Node.

## The implementer's deviations

- **L-4 presses `mx-list-button-item` only. The deviation holds.** In Chromium and Firefox, a pressed link moved off itself sends `dragstart` and then `pointercancel`, and the press ends there ([`checks/probes.txt`](checks/probes.txt), _link-drag_). `RD-164` property 3 ends a press at `pointercancel`, so the plan's L-4 can't hold for the link in those two engines. WebKit sends no `pointercancel`, which is `reviewer-3`.
- **L-15 compares with the hovered corner where the item is hovered. The deviation holds.** After a press moved off the item, Firefox reports `:hover` and `:active` on `mx-list-item`, and Chromium and WebKit report `:active` alone (_static_ in the probes). The row picks its expected corner from the item's state, not from the engine. W15 fails it in each engine.
- **L-1 doesn't move the pointer off the item, as the plan's L-1 does.** It moves only the focus, so the resting corner is the hovered 12px against the pressed 16px for an unselected item. The plan only needs the two values apart, and W1 fails L-1 in each engine. In the store, a selected item's resting corner equals its pressed one in every state, so no setup can separate them.

## The implementer's findings for the architect

- **The first, WebKit's link drag, is confirmed and bears on acceptance.** I report it as `reviewer-3`.
- **The second, that `mx-sortable-list` drops `--_level`'s transition for an item with `actions`, is older than this unit and doesn't bear on acceptance.** The base drops it for the same reason, a more specific `transition` on the host. The plan's stopping condition is about a transition that this unit adds, and the lift keeps those because they are custom properties. `mx-sortable-list`'s suites pass in each engine on CI.

## Findings

### `reviewer-1`, tier B: the corner checks of L-2 and L-3 can't fail

- **Finding:** L-2's corner check and L-3's corner continuity compare values that the press itself makes equal, so neither can catch a wrong mix or a transition of `border-radius`.
- **Current behaviour:** L-2 and L-3 press the native element with a real pointer, finish the transitions and seek the press's animation, without moving the focus away. In Chromium the press focuses the native element, so `:focus-within` makes the resting corner 16px, the pressed corner's value. With L-2's own setup, seeked to 139 ms, each of the four item cases reads `--_rest-container-shape` 16px, `--_pressed-container-shape` 16px, press 1.0945, corners 16px ([`checks/probes.txt`](checks/probes.txt), _course-values_). L-3 has the same setup up to its seek to 100 ms, so its corners before and after the release are 16px too. I read that from the shared setup and didn't probe it.
- **Why it is a problem:** the plan reads this from the sheets: "A row that reads the geometry has to keep the resting value away from the pressed one (rows L-1 to L-3)." Its witness for L-2, `border-radius`'s transition kept, fails L-2 in no engine. It fails L-10 only in Chromium, and fails L-13, which reads the declaration and not the corner, in each engine. The plan gives L-10 the same witness. So no row that reads the corner's course catches that mutation in Firefox or WebKit. The press value's course is still checked: W11 fails L-2's 12 rows and L-3 in each engine. L-10 still checks the mix at a press value between the ends.
- **Evidence:** [`checks/probes.txt`](checks/probes.txt); W2's rows in [`checks/mutations-chromium.txt`](checks/mutations-chromium.txt), [`-firefox`](checks/mutations-firefox.txt) and [`-webkit`](checks/mutations-webkit.txt).
- **Required property:** L-2 reads each corner at 50, 139 and 250 ms with the resting and pressed values apart, and fails its witness. L-3's continuity is read with the two values apart. Where a witness of L-2 or L-10 can't be shown in an engine, the row or the report says why, as the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) asks.

### `reviewer-2`, tier A: a percentage in `--md-list-item-container-shape` draws no corner on an interactive item

- **Finding:** `--md-list-item-container-shape: 50%` gives `mx-list-button-item` 0px corners. `mx-list-item` still draws 50%.
- **Current behaviour:** the public property now feeds `--_rest-container-shape` and `--_pressed-container-shape`, which the list's runtime module registers as `<length>`. A percentage doesn't match that syntax, so each value is invalid at computed-value time and takes the inherited initial value, 0px. In Chromium: `.host`'s `border-top-left-radius` 0px, `--_rest-container-shape` 0px, the static item's 50% ([`checks/probes.txt`](checks/probes.txt), _percent_). At the base, `.host`'s `border-radius` took the property directly, and any `border-radius` value worked. `ListItemCore.ts` types the property as `string`, and no documentation limits it to a length.
- **Why it is a problem:** `RD-164` property 4 says the property, when set, "is both values, so a press doesn't change the corners, as today". Property 5 types those values as `<length>`. For a percentage, the two properties can't both hold. Which one governs, and whether the public property is a length, is the architect's call.
- **Evidence:** [`probes/course-values.browser.test.ts`](probes/course-values.browser.test.ts.txt), _percent public shape_, in Chromium. I didn't run it in Firefox or WebKit.
- **Required property:** `RD-164` states which values `--md-list-item-container-shape` takes on an interactive item, and the item draws each of them, the same at every press value.

### `reviewer-3`, tier A: in WebKit, a dragged link item stays pressed after its release

- **Finding:** the implementer's first finding, reproduced. In WebKit, a pressed `mx-list-link-item` that the pointer drags off itself keeps a press value going to 1 after the pointer is released. The press ends at the next pointer release anywhere in the document.
- **Current behaviour:** WebKit sends `dragstart` and, at the release, `dragend`, with no `pointercancel` and no `pointerup`. The press module ends a pointer press only at those two events, so the press target stays 1 ([`checks/probes.txt`](checks/probes.txt), _link-drag_: `during` and `after` read 1, `later` reads 0, after a press and release on `body`). Chromium and Firefox send `pointercancel` after `dragstart`, and the press ends there. #698's `mx-link-button` uses the same module, so the implementer's reading that it behaves the same holds. I didn't run it.
- **Why it is a problem:** a WebKit user who drags a list link sees the item keep its pressed corner after letting go, until the next click. The module follows `RD-164` property 3 and `RD-156` property 3 as written, which name `pointerup` and `pointercancel` as a press's only pointer ends. So this isn't a defect against the contract. Whether a drag of a link ends its press changes the contract's sources. That is for the architect, as the implementer says. Whether acceptance waits for that answer is not mine to decide.
- **Evidence:** [`probes/link-drag.browser.test.ts`](probes/link-drag.browser.test.ts.txt), in the three engines.
- **Required property:** for the architect to state. Today's contract says a press ends at its pointer's release or cancellation, and in WebKit that release reaches no listener of the press module.

### `reviewer-4`, tier C: two existing rows catch "disabled ignored" in Chromium only

- **Finding:** `list-item.browser.test.ts`'s _disabled pointer input_ rows, "should keep its shape while pressed", fail under W7 in Chromium and pass in Firefox and WebKit.
- **Current behaviour:** the row presses a disabled item and reads its corner one frame later, by the clock. Under W7 the press starts in each engine. One frame later, Chromium's spring is at 16.7 ms and the corner at 5.1px. In Firefox and WebKit the spring is sometimes still at 0 ms with the corner at 4px, for the button item in Firefox and the link item in WebKit ([`checks/probes.txt`](checks/probes.txt), _disabled-frame_).
- **Why it is a problem:** a row that catches a mutation in one engine and not another is a finding unless the row or the contract says why, and neither says why. The rows predate the unit, and the plan asks only that they still pass. L-7's own rows catch W7 in each engine, so the property is covered. Only these two rows are weaker, now that a press moves the corner on a spring.
- **Evidence:** W7's rows in the three mutation files; [`probes/disabled-frame.browser.test.ts`](probes/disabled-frame.browser.test.ts.txt).
- **Required property:** none for acceptance. If they stay, the rows either show their property in each engine or say why they can't.

## Other checks

- **The compiled main sheet has no `:active` corner.** Its `:host(:active)` rule no longer sets `--_container-expressive-shape`. Its `:host` declares `--_container-expressive-shape-pressed: 16px`, `--_press-stiffness: 800` and `--_press-damping: 0.6`. The interactive sheet's selected block declares the selected pressed corner, and `:host(:state(selected):active)` sets no corner. `static-box` draws `border-radius` from the resting value alone.
- **`.host` and the host with `actions` have the same mix and transition list.** The build multiplies both transitions' durations by `--_motion`.
- **No source, type or `custom-elements.json` names `--md-list-item-press-duration` or `--md-list-item-press-easing`** at `49256110c`, outside the node row that checks for them.
- **`button-group.ts` imported neither press module at the base.** The plan says it imports from the new path. The report is right that there was nothing to move.
- **The elements' sentence on reduced motion,** "a press changes the item's shape … at once", still holds through `Spring`'s own reading of the preference.

## Next

`reviewer-1` goes back to the implementer. `reviewer-2` and `reviewer-3` go to the architect, and if either outlives the branch, the architect opens its issue. A recheck reads what the remediation changes, and repeats W2 and W15 in the three engines on L-2 and L-3.
