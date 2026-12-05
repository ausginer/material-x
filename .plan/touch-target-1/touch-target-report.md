# The 48dp press target for material-x's controls — report

**Implemented 2026-12-03 by the implementer, in slot f, on `material-x/touch-target-1`,** for #449, on the coordinator's task. It implements [`repo:RD-95`](../decisions/RD-95.md) by the [plan](touch-target-plan.md), from the plan at `c0ea539aa` with `origin/main` at `52dce99d0` merged (`35b667481`), which brings #455's switch and its sheet.

## What changed

- **The sheet** (PT-D1), `src/core/styles/press-target/press-target.styles.css`: the inline insets read `--_press-target-min-inline-size`, 48px by default. Set to `0px`, on the element or on an ancestor, it turns the inline extension off. The sheet names no control and states no other size.
- **Native containers** (PT-D2): the templates of `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` have an empty `<span class="press-target">` first inside the native `<button>` or `<a>`. `useButtonCore` adopts the sheet, so every element it builds has it, the split button's parts included.
- **Native controls** (PT-D3): the `<input>` of `mx-checkbox`, `mx-radio` and `mx-slider` has the class `press-target`. `useCheckableCore` and the slider adopt the sheet after the control's own sheets, whose `all: unset` on the input would otherwise reset the target's position and insets. The checkbox's and the radio's inputs no longer take a size or a grid cell of their own. The slider's input sets `--_press-target-min-inline-size: 0px`, so it stays as wide as the track and a press sets the value at its inline position.
- **The groups** (PT-D4): `mx-connected-button-group` sets `--_press-target-min-inline-size: 0px` on `::slotted(*)`, with its corners' private properties. No script. `mx-button-group` and `mx-split-button` don't change.
- **The pages** (PT-D5): a _Press target_ item in the Accessibility list of `button.mdx`, `link-button.mdx`, `icon-button.mdx`, `switch-button.mdx`, `switch-icon-button.mdx`, `split-button.mdx`, `connected-button-group.mdx`, `checkbox.mdx`, `radio.mdx` and `slider.mdx`. Each says how far the target reaches, that it takes no room in the layout, that a clipping ancestor cuts it and an element painted over it takes the presses, that a nearer control gives up the band to the later one, and how far it can lengthen a scroll container's scrollable area. `switch.mdx` gains the scroll sentence. `checkbox.mdx`'s focus indicator item no longer calls the 40px state layer the touch target.

## The probe

[`probes/press.ts`](probes/press.ts), read in [`checks/press.txt`](checks/press.txt), in Chromium 158, Firefox 159 and WebKit 27.2, with Playwright's mouse, on plain elements:

- A press on an empty absolutely positioned element inside a `<button>` or an `<a>` activates it or follows the link.
- An `<input>` that is the target takes a press outside its host's box and fires `click`, `input` and `change`. A range input sets the same value as a press inside the box at the same inline position.
- `:host(:hover)` matches on each target.
- In Chromium's tree, the name and the node count are the same with the element and without it.
- The scroll and overlap readings are `RD-95` properties 6 and 5: `scrollHeight` 68 against 60 for a 32px host flush with the block end, and the later of two buttons 2px apart takes a press 1px inside the earlier one.

No item of the stopping boundary's first two applies.

## The stopping boundary

One item applied. 24 rows of `tests/slider/slider.browser.test.ts` that pass on `main` failed in Chromium, with `scrollHeight` 166 against 164: the slider's target reaches 2px past an unpadded scroll container's block end, as `RD-95` property 6 accepts. The architect [ruled](touch-target-plan.md#ruling-of-2026-12-03-on-the-sliders-overflow-rows) that their container gets the target's block extension as its block-end padding, read from the boxes. The rows do that, and their witness is W7 below.

No visual baseline was read here: the visual rows run only in CI. Nothing that a row draws changes, so the pull request doesn't carry `record-baselines`.

## Rows

- **`tests/press-target.browser.test.ts`**, over the table in `tests/press-target.fixtures.ts`: each element and size of `RD-95` property 1 but the switch, 22 cases, with the axes in which each is under 48px. The icon button and the switch icon button are read at each width, narrow, default and wide.
  - A guard row per case: the box is under 48px in the table's axes and only in those.
  - PT-T1: a press 1px inside the target past the box, on each side of each extended axis, activates the control once. A button fires `click`; a link button fires `click` and navigates; a switch button, a switch icon button, a checkbox and a radio fire `click`, `input` and `change`; a slider fires `input 30` and `change 30` at 0.3 of its width. A press 1px outside the target activates nothing. 80 sides.
  - PT-T2: the pointer 1px inside the target above the box matches `:hover`, and the ripple's hover layer is drawn and removed when the pointer leaves. The slider has no hover layer, so only `:hover` is read there.
  - PT-T3: no press 1px past the box at `medium`, at either end of each axis, nor at the sides of an `xsmall` button labelled _Continue_.
  - PT-T4: a disabled button, a button and a link button in a disabled group, a disabled checkbox, a checkbox in a disabled fieldset and a disabled slider take no press and don't match `:hover` on the target.
  - PT-T5: each case's box and host keep their rectangles with the target and with it `display: none`.
- **`tests/button-group/button-group-target.browser.test.ts`:** PT-T6 for a connected group of three `xsmall` narrow icon buttons and for an `xsmall` split button, and PT-T7 for a standard group of three `xsmall` narrow icon buttons, a row per member and press.
- **`tests/core/press-target.spec.browser.test.ts`:** the target's box against the control's box for each case: the larger of the box and 48px in each axis, centred, compared in Firefox's 1/60px layout unit: each size within 2 units and each centre within 1, because the engine rounds each of the target's two edges to its unit ([ruling](touch-target-plan.md#ruling-of-2026-12-03-on-the-rechecks-recheck-2)). The 48 is a literal with `RD-86` property 2's provenance, its source `RD-95` property 2. Within a connected group, the inline size is the member's. With `--md-button-container-height` at 24px, the box is 24 high and the target 48. At 64px, the row reads a `large` button, because a button's block size is at most its size's container height (`max-block-size`), so a `small` one draws 44.
- **Changed:** the 24 slider rows, by the ruling.

## Witnesses

[`checks/witnesses.txt`](checks/witnesses.txt), in Chromium, each restored after its run:

- **W1, the sheet's rule removed:** 54 of 66 inside rows fail, and every hover row. The other 12 are inline sides of buttons that the unpositioned element widens to 48px or more, so a press past the box lands in it; the same cases' guard row fails. **W1b, the target as the box:** all 66 inside rows and all hover rows fail.
- **W2, the target as the box plus 16:** every PT-T3 row fails.
- **W3, `pointer-events: auto` on the target:** 6 of PT-T4's 12 rows fail, the hover rows of all but the slider and the fieldset checkbox's press. The other press rows pass because the native element refuses the press: a disabled `<button>`, a link with no `href`, a disabled `<input>`. The slider's own `.input:disabled { pointer-events: none }` outranks the mutation.
- **W4, the connected group's inline switch removed:** the icon group's members 0 and 1 lose the press 1px inside their inline end to the next member. The split button's rows can't see it: at `xsmall` its parts are 58.7 and 50px wide, so neither extends inline.
- **W5, the standard group turning off the inline extension too:** every 7px row fails.
- **W6, the 48 as 44:** every extended spec row fails.
- **W7, the slider rows without their padding:** all 24 fail with 166 against 164.
- **W8, the switch icon button's `wide` ignored** (review-3): its `small` wide box is 40px wide, and that case's guard row fails. At `8da8a6920` the table had no wide switch icon button.

## Size

Brotli, `aube exec just size`, one build each: at `35b667481`'s source and with this unit's.

| Row                                   | Before | After | Delta |
| ------------------------------------- | -----: | ----: | ----: |
| `button/button`                       |   5009 |  5074 |   +65 |
| `button/icon-button`                  |   5267 |  5332 |   +65 |
| `button/link-button`                  |   4953 |  5027 |   +74 |
| `button/switch-button`                |   5543 |  5598 |   +55 |
| `button/switch-icon-button`           |   5952 |  6011 |   +59 |
| `button/split-button`                 |   7811 |  7891 |   +80 |
| `button-group/connected-button-group` |   4122 |  4169 |   +47 |
| `checkbox/checkbox`                   |   4255 |  4322 |   +67 |
| `radio/radio`                         |   3801 |  3862 |   +61 |
| `slider/slider`                       |   3930 |  4010 |   +80 |
| `complete`                            |  37647 | 37633 |   −14 |

**Rows whose source didn't change moved too,** from −18 to +109 (`text-field/text-field`), and four didn't move. The build renames each private custom property to a short name by its place in one list of 454. The new `--_press-target-min-inline-size` comes 230th, so the 230 names after it each take the next name (`node_modules/.cache/css/css-private-props.json`, compared before and after). The deltas above include that shift, which no row can separate from the unit's own bytes. In `complete` the sheet is shared, and the renaming gives back more than it adds.

## Verification

- **Chromium:** material-x's whole suite but visual, 83 files, 4399 passed and 4 skipped, after the last source change. The new files and the slider file pass on their own after the rows' last edits.
- **Firefox and WebKit:** the probe. The rows run there in CI.
- Format, lint and typecheck pass for every changed file. At `8da8a6920` this said so wrongly: the probe `probes/press.ts` wasn't formatted, and `verify`'s `static` job stopped at `just fmt-check` (review-1). It is formatted now, and static's five steps pass from the root, as _Remediation_ below lists. Two lint errors in this unit's new group rows (`no-await-in-loop`) and one type error in its spec row were corrected in the code, by giving each member and each override its own row.
- **Not run here:** the visual rows, which run only in CI, and `docs-build`.

## Remediation of 2026-12-03

On the review of `8da8a6920`, relayed by the coordinator:

- **review-1:** `probes/press.ts` is formatted by `oxfmt`, and the Verification item is corrected. Static's five steps, run from the root on the remediated tree, each exit 0: `fmt-check`, `lint`, `typecheck`, `typecheck-declarations` and `m3-spec-check`.
- **review-2:** `connected-button-group.mdx`'s _Press target_ item carries `RD-95` property 5's second case, in the sentence the other nine pages use.
- **review-3:** the table reads `mx-switch-icon-button` at each width, as it reads `mx-icon-button`: 22 cases and 80 sides. `tests/press-target.browser.test.ts` passes in Chromium, 266 passed and 2 skipped, and the spec rows of `tests/core/press-target.spec.browser.test.ts` 27 passed. W8 is the witness.
- **recheck-1, on `55ae8e29c`:** `tests/press-target.browser.test.ts`'s `afterEach` called `history.replaceState` after every row, and WebKit throws on more than 100 calls in 10 seconds. It now calls it only when the hash is set, which only a link row's press does, so a run makes one call per link row that navigates, whatever the number of rows.
- **recheck-2, on `55ae8e29c`, by the architect's [ruling](touch-target-plan.md#ruling-of-2026-12-03-on-the-rechecks-recheck-2):** the spec row compares each measure in Firefox's 1/60px layout unit, rounded to a whole unit, the width and the height within 2 and each centre within 1. Firefox's text buttons read 47.9667 wide against 48. W9 in `checks/witnesses.txt` is W6 again: with the sheet's 48 at 44, 24 of the 27 rows fail in each engine.
- **Both files, unmutated, after origin's merge of `main` (`ea8748ff4`):** 293 passed and 2 skipped in Chromium, in Firefox and in WebKit, one engine at a time.
- **The architect's ruling** on the two questions below is in the [plan](touch-target-plan.md#ruling-of-2026-12-03-on-the-reports-two-questions), with PT-T6's witness and the spec row's 64px case revised.

## Files that the owner's uncommitted work also changes

`/workspaces/material-x` has uncommitted changes in `packages/material-x/src/checkbox/checkbox.mdx`, which this unit changes too (the Accessibility list). It also has uncommitted changes in `split-button.tpl.html` and `styles/split/main.styles.css`, which this unit doesn't change.

## For the architect

Both questions are [ruled](touch-target-plan.md#ruling-of-2026-12-03-on-the-reports-two-questions).

- **A button's `--md-button-container-height` can't exceed its size's container height.** `.host` has `max-block-size: var(--_container-height)`, so a `small` button with the property at 64px draws 44px (the padding grows and the box stops at the cap). The plan's spec row asked for 64 at the default size. The row reads `large` instead, and the cap is older than this unit. Whether the property may raise the height is the button's question, not this unit's.
- **The split button's parts are 48px or wider at `xsmall`.** `RD-95` property 1's table lists the split button at `xsmall` and `small`. Its parts are extended in the block axis only, as property 4 says, but neither part would be extended inline in any group, so PT-T6's split button row can't witness the connected group's switch. The icon group's row does.

## Next

`RD-95`'s status sentence names #462. The plan's documentation item for `accessibility.md` goes to the coordinator after the merge.
