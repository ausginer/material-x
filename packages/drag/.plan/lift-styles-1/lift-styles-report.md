# The lift writes only what the user agent's `[popover]` style changed — report

**Implemented on 2026-12-01 by the implementer, on `drag/lift-styles-1` from `a20aa1ed3`,** against the [plan](lift-styles-plan.md)'s work items 1–9 and [`DRD-73`](../decisions/DRD-73.md), for [#373](https://github.com/ausginer/material-x/issues/373). Every row and witness below ran in Chromium. CI runs Firefox and WebKit.

## What changed

- **`packages/drag/src/lift.ts`.** `acquire` reads `UA_PROPS` and the five transition longhands before its first write. It writes inline a transition made of the visual's `--` entries, each with its own duration, timing function, delay and behavior, or `none`. After `showPopover` it reads `UA_PROPS` again in one batch, and writes the value from before for each one that changed. The computed lists are split on commas outside parentheses, so a `cubic-bezier()`, `steps()` or `linear()` stays one item.
- **`packages/drag/.plan/contract.md`** (`DRI-9` and a change-record row) and **`packages/drag/README.md`:** the list of what the lift writes.
- **`packages/material-x/src/list/styles/item/main.styles.css`** loses its `:host(:popover-open)` rule, and **`.../sortable/main.styles.css`** loses its rule on `::slotted(mx-list-item:state(drag))`, each with its comment. Neither file has an `!important` left.
- **`packages/material-x/src/list/sortable-list.ts`:** the _Lift_ bullet, as the plan words it.
- **Search for _`!important`_, _inline_ and _lift_** in `packages/material-x/src/list/` and `list.mdx`: no hit remains about the lift's inline styles.
- **`packages/material-x/tests/list/list-roles.browser.test.ts`.** Two rows asserted the reorder colors under a page rule, which `DRD-73` changes:
  - With a popover-only page rule, the row now asserts the resting colors, as `DRD-73`'s first cost says.
  - With the consumer's `background-color` rule on the item, it asserts the page's color.
  - The reorder colors are asserted with no page rule.

## Rows and witnesses

Each witness is the mutation, the row that failed and the engine. Material X's witnesses rebuilt drag after mutating it.

| # | Row | Mutation | Failed | Engine |
| --- | --- | --- | --- | --- |
| L1 | `drag:DRD-73 lift styles` › _should let the visual's own rules change its color and background-color during the lift_ (`tests/lift.browser.test.ts`) | every `UA_PROPS` copied | L1 | Chromium |
| L2 | › _should keep the values that promotion would change on a visual with no author style_ | no copy | L2 | Chromium |
| T1 | › _should start the transition of a custom property that changes during the lift_ | `transition: none` | T1 | Chromium |
| T2 | `drag:DRI-9 authored transitions`, unedited | the visual's whole transition list kept | _should keep the lifted visual under the pointer with a transition on the item_ | Chromium |
| T3 | › _should keep a custom property's transition with its function timing beside a standard property's transition_ | `LIST_SEPARATOR` splits on every comma | T3 | Chromium |
| T4 | › _should repeat a shorter transition longhand list for each custom property_ | `list[i]` in place of `list[i % list.length]` | T4 | Chromium |
| M1 | `sortable-list.spec.browser.test.ts` › _should render the container and content colors at once_, unedited | drag copies every `UA_PROPS` | that row, for _a static item_ and _a static item by its handle_ | Chromium |
| M2 | `mx-sortable-list lifted item in a pointer drag` › _should raise its elevation through a running transition_ | drag writes `transition: none` | M2, and both _should time the landing and the lifted item's elevation by the landing's pair_ rows | Chromium |
| M3 | › _should apply a page's background-color and color on an mx-list-item_ | the deleted list rule back, with its `!important` | M3 | Chromium |

The release rows of `DRI-9` pass unedited. So do _should keep a page's background-color and color on a static item_ and _should keep a static item's own background-color and color with a page rule for popovers_.

## Size

**Drag, `just size`, Brotli bytes.** The owner approved the raise on 2026-11-30 ("(a)"), relayed by the coordinator. Under `DRD-68` property 3, each lifting row's ceiling moves to its reading after the unit's last change. The other rows and the control didn't move.

| Row | `a20aa1ed3` | Ceiling was | Reading, the new ceiling |
| --- | --: | --: | --: |
| draggable alone (control) | 2189 | 2189 | 2189 |
| draggable + lift | 3932 | 3932 | 4054 (+122) |
| example: resize handle | 3265 | 3265 | 3265 |
| example: drop zone | 4570 | 4570 | 4694 (+124) |
| example: canvas group | 3261 | 3261 | 3261 |
| freeDrag | 4984 | 4984 | 5115 (+131) |
| freeDrag + bounds + landing | 5465 | 5465 | 5583 (+118) |
| sortable + y | 6695 | 6698 | 6822 (+127) |
| sortable + xy | 6649 | 6651 | 6768 (+119) |
| complete | 7552 | 7554 | 7678 (+126) |

**Where the growth comes from:** the second read after promotion, the custom-property filter and the comma split, in `lift.ts`. That module is in every row that grew, and in no row that stood still.

**Material X, `size-limit --json`, Brotli bytes, `a20aa1ed3` → this unit:**

| Row                   | Before |        After |
| --------------------- | -----: | -----------: |
| list/list             |    584 |          584 |
| list/list-item        |   2853 |   2832 (−21) |
| list/list-button-item |   5035 |   5022 (−13) |
| list/list-link-item   |   5250 |   5204 (−46) |
| list/sortable-list    |  10056 | 10162 (+106) |
| complete              |  29715 | 29851 (+136) |

The item rows shrink by the deleted rule. `sortable-list` and `complete` carry drag's growth.

## Observation

Promotion now computes the visual's style once with the user agent's values, before the lift writes the old ones back. On a visual whose own rules don't set `color`, a descendant with a `color` transition can fire `transitionrun` and `transitioncancel` in that task. Nothing animates, because the second change returns the value in the same task and the transition is cancelled.

## Verification

- `handoff.md`'s `fmt`, `lint-fix`, `fmt` and `lint` on every changed `.ts` and `.css` file: clean. ESLint warns _File ignored because no matching configuration was supplied_ on the two `.css` files, as it does on any CSS file. `fmt` and `git diff --check` on the Markdown files. Links were checked by resolving each relative path.
- `tsc` passes in drag, and in Material X after drag and `@ydinjs/core` are built.
- Drag `just test`, Chromium: 1262 tests across 70 files. All pass once the ceilings moved.
- Material X `just test tests/list/`, Chromium: 993 tests across 8 files, all passing.
- **Visual baselines.** No visual row draws a list, so none can change. `record-baselines` doesn't apply.

## Dated 2026-12-01 by the implementer: the remediation of `reviewer-2` and `reviewer-3`

On `46f9d6a49`, against `DRD-73`'s note of 2026-12-01 and the plan's note of the same date. `lift.ts` and the contract don't change: `reviewer-1` waits on the owner's Q3.

- **`reviewer-2`:** T3 and T4, in the table above, are in `packages/drag/tests/lift.browser.test.ts`. Each reads the visual's running transitions with `getAnimations()`, not the inline text. T3 expects `--lift-test-a` alone to run, with `cubic-bezier(0.2, 0, 0, 1)` as its effect's easing. T4 expects `--lift-test-b` to run for 1000 ms after a 250 ms delay, and `--lift-test-a` for 1000 ms with none. Each mutation failed its own row and no other, in Chromium ([`checks/t3-t4-witnesses.txt`](checks/t3-t4-witnesses.txt)). Both rows also pass in drag's `consumer (chromium)` project.
- **A case the plan's T3 doesn't name:** T3's row rests at `translate: 1px 0`. The lift writes `translate: none`, so that write is a change only when the row rests at another value. Without the resting value, the mutation left no `translate` transition to observe, and T3 passed under it.
- **`reviewer-3`:** the _Lift_ bullet of `packages/material-x/src/list/sortable-list.ts` reads as the plan's note gives it.
- **Checks:** `fmt`, `lint-fix`, `fmt` and `lint` on the two changed `.ts` files are clean, and `tsc` passes in drag and Material X. Drag's `just size` doesn't change, because no source changes.
