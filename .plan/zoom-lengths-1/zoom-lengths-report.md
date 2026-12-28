# Registered numbers in place of registered lengths (#1201): the report

**Implemented 2026-12-28 by the implementer, on `material-x/zoom-lengths-1`,** from `main` at `6f5c959b2`, on the coordinator's tasks for #1201 r1 and r4: [`repo:RD-265`](../decisions/RD-265.md), [`repo:RD-268`](../decisions/RD-268.md) and [`repo:RD-269`](../decisions/RD-269.md). The readings below are of `53dec11f1`, after the [answers](feature-proof-answers.md) to the feature proof. The form of `RD-266` that the proof read is in `301aac81b`.

## What changed

- **The button family and `mx-switch`** register each corner, inline space and size as a `<number>`, the length's number of px, and the sheets multiply it by `1px` (`RD-265` property 3). An icon button's margin in a toolbar reads two of these values, so it multiplies them too.
- **The interactive list items** draw their corner as one sum (`RD-269`): the mix of two numbers by the press, and a registered `<percentage>`. Each of the three has its own transition, and `border-radius` has none.
- **The buttons and the list items make each number with `tan(atan2(<length>, 1px))`** (`RD-268`). The switch's sizes are the package's own, so they keep the division.
  - **All six values of a button have it,** and not only the ones that the answers name. A button's corners follow `--md-button-container-height`, which a page sets, and `50%` there drew a corner of px in Chromium.
  - **The number is rounded to 0.001.** Firefox computes the arctangent with an error, such as 28.0001 for `28px`, and 71 present rows of the buttons, the groups and the toolbars failed there. With the rounding, each passes as it was. The error grows with the square of the length: up to 0.0004 at `50px`, 0.002 at `100px`, 0.05 at `500px` and 0.7 at `2000px`. The rounding removes it up to `50px`, and the first length read that stays off is `56.05px` ([readings](checks/arctangent-error.txt)).
  - **A corner that a page sets has a limit of `9999px`.** For a very long length, Firefox's result is negative, so `calc(infinity * 1px)`, a usual way to write a full corner, drew square corners. On `main` it draws full ones.
  - The [readings](checks/arctangent-range.txt) have both, in the three engines.
- **The node row** also fails for a registration whose syntax isn't a string literal (`reviewer-4`).

## Property 1: a page with a `zoom`

`tests/zoom.browser.test.ts` compares each component at `zoom: 1.5` with itself at `zoom: 1`, at rest, at 50 and 139 ms of a press, and at the same times of a change of selection or opening. Its 60 rows pass in Chromium, Firefox and WebKit. With `main`'s source all 60 fail in Firefox. `tests/registered-lengths.node.test.ts` finds no registered length in `src`, and fails with `main`'s source and for a syntax that is a constant.

## Property 2: at `zoom: 1`

[`checks/zoom-one.txt`](checks/zoom-one.txt) compares 595 states before and after in each engine. The button family and the switch draw the same in every one. The list items do too, except for a shape that mixes a length and a percentage, which draws 0px now (`RD-269` property 1).

[`checks/interrupted.txt`](checks/interrupted.txt) has the architect's 128 interrupted changes, on the source as it is now. None jumps at `zoom: 1` or 1.5, in any engine. At `zoom: 1`, 16 differ from `main` by at most 3.03px on the way (`RD-269` property 6).

**The rows on the public shape** are in `list-item-press.spec`, for both elements, with `actions` and without:

- **Interrupted changes:** a set shape is removed, a removed one is set again, a shape is set during a selection's motion, a press starts during a change, and the shape changes during a press.
- **With the source of `301aac81b`,** they fail in the engines that `#1201 r4` names, and two fail in one more. A shape that changes during a press, with `actions`, fails in Chromium too, and not in WebKit alone. A removed percentage that is set again fails in Firefox too.
- **The seek of these rows waits for the pause.** In Firefox, a transition that replaces one whose pause is still pending starts from another value.

**Present rows that changed:** a list item's corner is read as a sum of px and a percentage, and the asserted numbers stayed. The row on the transitions names the percentage in place of `border-radius`, and the rows with `calc(10% + 4px)` are gone.

## Property 3: Mozilla

**Mozilla has a report already,** bug 2105683 of 2026-12-15, for a length in `em` inside `calc()`. [`mozilla-comment.md`](mozilla-comment.md) widens it, with [`mozilla-page.html`](mozilla-page.html). The owner sends it.

## Mutations

[`checks/mutations.txt`](checks/mutations.txt) names every row that fails.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| the source of main at 6f5c959b2 | 1 | 61 | 1 |
| the form of RD-266, the source at 301aac81b | 39 | 20 | 36 |
| a transition of border-radius beside the others | 20 | 8 | 20 |
| no transition of the percentage | 32 | 32 | 32 |
| no transition of the two numbers | 60 | 60 | 60 |
| the percentage not in the sum | 20 | 20 | 20 |
| a division in place of the arctangent, in the buttons | 7 | 0 | 0 |
| a division in place of the arctangent, in the list items | 4 | 0 | 0 |
| the numbers of the buttons not rounded | 0 | 15 | 0 |
| no limit of the length in the list items | 0 | 4 | 0 |
| no limit of the resting number alone | not run | 4 | not run |
| no limit of the pressed number alone | not run | 4 | not run |
| no limit of the inner corner in the group | 0 | 1 | 0 |
| the margin of the icon button without 1px | 11 | 11 | 11 |
| a syntax that is a constant | 1 | not run | not run |

Each fails in at least one engine. A division fails in Chromium alone, which accepts a percentage there. The rounding and the two limits are for Firefox alone.

## Other checks

- **`verify` passes on `53dec11f1`,** with `main` at `a3782fd28` merged. Its Chromium job runs every row of the package and the visual rows, against unchanged baselines.
- **The changed files pass in Chromium, Firefox and WebKit:** 302 tests in each.
- **After the recheck, with `main` at `d9f161b2d` merged,** the unit's seven changed test files pass in Chromium, Firefox and WebKit: 372 tests in each. The two sheets change in a comment only.
- **In Firefox,** all tests of the buttons, the groups and the toolbars pass with the rounding: 34 files, 1621 tests.
- Typecheck, format and lint pass, and the legacy scan has no finding.
- **[Size](checks/size.txt):** `mx-list-button-item` goes from 8.09 to 8.16 kB, `mx-list-link-item` from 8.35 to 8.39 kB, and `complete` from 60.34 to 60.37 kB. No button moves by more than 0.05 kB.

## The zoom's factor

In Firefox a CSS value has it: `calc(100px / var(--l))`, with `--l` a registered `100px`, is 0.667 at `zoom: 1.5` and 1 in the other engines ([probe](probes/shape-forms.mjs.txt)). `RD-265` records it, and its rejection of a counter-scale stands.

## Not read

Firefox outside Playwright, and Safari.
