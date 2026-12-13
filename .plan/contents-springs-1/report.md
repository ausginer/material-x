# Values that animations move, on elements with a box: implementation report

**#728, `repo:RD-168`,** on `material-x/contents-springs-1`, from the [plan](contents-springs-plan.md). The unit merged `origin/main` at `315654595` first, as the plan's _The stack_ says, as b0b7ce0c5, which is the base for the size readings. The witnesses ran in Firefox, the engine that shows them, and the suites in Chromium.

## What was built

- **The press module** (`src/core/animations/press/press.ts`). `usePress` takes the element whose `--_press` its spring moves as its second parameter, `element`, after `host`, and keeps its lifecycle on `host`. The parameter is required, so a caller states where the press moves. `useButtonBehavior` gives its target, the `.host` `<button>` or `<a>`. `useInteractiveListItemBehavior` gives its host. The switch isn't a caller on `main`: #727 adds it, and its call gains the argument when one of the two merges after the other.
- **The button's sheet** keeps `--_press: 0` and the two squeezes at 0 on `:host` (#217). Its comment says that the springs move them on `.host`.
- **A standard group** (`src/button-group/button-group.ts`) moves each member's `--_squeeze-before` and `--_squeeze-after` springs on the member's native element, from `nativeElements`. Its JSDoc names the group as a reader.
- **The FAB.** Its default sheet declares `--_level` and its transition on `.host`, after `all: unset`, and the hover's level on `:host(:hover) .host`. The extended sheet's transition list on `.host` has `--_level` first, because its `transition` would otherwise drop it. The `@layer` block of the elevation sheet still declares `--_level: 0` on the host.
- **The elevation layers, plan §Work item 3: the FAB's sheet declares them on `.host` again.** `src/core/styles/elevation/tokens.ts` exports `nativeElevationTokens`, the three layers with the same token text, rendered on `.host`, and the FAB's default sheet includes them. The shared sheet still computes them on `:host` for every other component, so nothing else draws differently or grows. The layers on `.host` read the level that `.host` sets. Where they were computed on the host, they would read the host's level, which the `@layer` block keeps at 0.
- **`Spring`'s JSDoc** in `@ydinjs/core` has `RD-168` property 5's sentence. `Spring` doesn't change.

## Rows

- **#728's witnesses**, read through `tests/support/drawn-sizes.ts`. It counts each element's new border-box sizes from a ResizeObserver over the frames after an input, and awaits the frames with `requestAnimationFrame` alone:
  - 1: `tests/button/press.browser.test.ts`, _#728: a press drawn at each frame_, 2 rows: `mx-button` and `mx-link-button`. The slowed spring is set inline on the host, `--_press-stiffness: 4` and `--_press-damping: 1`, which the native element inherits.
  - 2: `tests/button-group/button-group.browser.test.ts`, _#728: a standard group's widths drawn at each frame_, 1 row.
  - 3: `tests/fab/fab-hover.browser.test.ts`, a new file, 2 rows: `mx-fab` and `mx-link-fab`.
- **Plan §Work item 5, and the rows that read where a value moves.** `press.browser`, `press.spec.browser` and `list-item-press.browser` read the button's press from its `.host`'s `getAnimations()` and computed style. `list-item-press.browser`'s L-8 rows read the action's press from the action's `.host`, because on the host they would find none and the row couldn't fail. `list-item-press.spec.browser`'s L-11 reads the comparison button's press from its `.host`. `button-group.browser` reads the members' press and squeezes from their `.host`. `fab-extended-transition.browser` expects `--_level` in the anchor's transition list. `ripple.browser`'s helper keeps the animations of `.ripple`, because the shadow root also lists the press spring that a disconnection holds at 0. `tests/browser.ts`'s comment on `settleAnimations` names the list item's `:host` transition as its example, because the FAB's isn't on its host now.

## Witnesses

In Firefox: [`checks/witnesses-firefox.txt`](checks/witnesses-firefox.txt). Witnesses 1 and 3 ran with the head's test files at d39c12744. Witness 2 is in #728 r2's form, and ran on top of f105ce5b9, two runs of each state. — marks a state it wasn't run in.

| State | 1: press | 2: group, r2 | 3: FAB |
| --- | --- | --- | --- |
| head | pass, pass | pass (40, 40; 40, 40) | pass, pass |
| M0: `src` at `5b774957c` | fail: 0, 2 | fail (0, 0; 0, 0) | fail: 2, 4 |
| M1: the press spring on the host | fail: 0, 2 | — | pass |
| M2: the squeeze springs on the hosts | pass | fail (0, 0; 0, 0) | pass |
| M3: the FAB's level and transition on the host | pass | — | fail: 2, 4 |

### Witness 2's form

In its first form, witness 2 counted the three members for 40 frames from the press, and it passed under M2: the first and the last members drew 33 new sizes, and the middle one 34. The pressed member's press ran unthrottled on its native element in the same frames, and Firefox then drew the hosts' squeezes at each frame too. The architect ruled on the form in #728 r2 and the plan's _Witness 2's form_. The row now leaves the middle member's spring as it ships, slows the first and the last members' springs, and holds the press. It waits, reading style, until no animation of the middle member or its shadow tree runs, and checks that every animation still running moves the first or the last member's squeeze. It then counts the first and the last members' native elements for 40 frames. The counts are each member's new sizes in those frames.

## Suites

In Chromium, `aube exec just test` in `packages/material-x`: before the two repairs above, 8 rows failed in `ripple.browser` (7) and `list-item-press.spec.browser` (1), and 8653 passed. After them, the two files pass (69 rows), and so do the six files of the rows above (178). Typecheck passes in `@ydinjs/core` and `@ydinjs/material-x`.

## Size

Brotli, from `size-limit --json` on the head and on b0b7ce0c5's `src`, on the same machine: [`checks/size-head.json`](checks/size-head.json) and [`checks/size-base.json`](checks/size-base.json). The other 37 rows don't change.

| Row                         | Base  | Head  | Change |
| --------------------------- | ----- | ----- | ------ |
| `button/button`             | 7452  | 7462  | +10    |
| `button/icon-button`        | 7737  | 7730  | −7     |
| `button/link-button`        | 7458  | 7460  | +2     |
| `button/link-icon-button`   | 7847  | 7856  | +9     |
| `button/switch-button`      | 8016  | 7991  | −25    |
| `button/switch-icon-button` | 8386  | 8406  | +20    |
| `button/split-button`       | 11126 | 11165 | +39    |
| `button-group/button-group` | 5323  | 5311  | −12    |
| `fab/fab`                   | 5162  | 5156  | −6     |
| `fab/link-fab`              | 5190  | 5208  | +18    |
| `list/list-button-item`     | 7375  | 7355  | −20    |
| `list/list-link-item`       | 7612  | 7620  | +8     |
| `text-field/text-field`     | 11322 | 11339 | +17    |
| `complete`                  | 52198 | 52224 | +26    |

`size-limit` exited 0 on both trees, so no row is over its budget.

## The feature proof's findings

Repairs of [the feature proof](../reviews/contents-springs-1/feature-proof-claude.md) at `7ca30cd15`, in `02a007486`, run in Chromium on 2026-12-13.

- **reviewer-1.** `tests/settle-animations.browser.test.ts` settles an `mx-list-button-item` in an `mx-sortable-list`, whose `:host` rule transitions `--_level` with the list's drag duration (`RD-168` property 6). The row reads the item's style, sets `--_container-elevation: 8` on it, and reads again, so the transition starts after the first style read. The row's comment names that transition. Unmutated, it passes. Under the review's M8, with `settleAnimations` not reading the element's own animations, it fails and finds `--_level` running.
- **reviewer-2.** `countDrawnSizes` in `tests/support/drawn-sizes.ts` starts counting once `input` resolves. A size delivered while `input` runs isn't counted, and the first count compares with it. The JSDoc says so. #728's three witness rows (`-t 728`) pass in Firefox and Chromium. The change only removes counted frames, so a row that failed under a mutation still fails.

## Merge of `main` at `b0e41a563`

`b63f51a16` merges #727 and #713. #727 makes the switch call `usePress`, and adds its `key` to the press module.

- **`press.ts`, the JSDoc's first paragraph:** main names the switch and `repo:RD-165`, and this unit names `element` as what moves. The paragraph keeps both. This unit's paragraph on why `element` has a box follows it unchanged, and main's `key` lines merged without a conflict.
- **`switch.ts`:** the switch gives its host as `element`, `usePress(this, this, activator, …)`, because its host has a box (`RD-168` property 6, the plan's work list, item 1). Main's call had the old signature and would not typecheck.

After the merge, 48 browser files of the switch, the buttons, the button group, the FAB, the list items' press, `core/animations`, `settle-animations`, `private-properties` and `reduced-motion` give 1785 passing rows in Chromium, and typecheck passes.
