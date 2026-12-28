# #1204's recheck: a list item's corner goes on from where it is, and the public lengths draw as on main

The reviewer's recheck of pull request #1204, after the [answers](../../zoom-lengths-1/feature-proof-answers.md) to the [feature proof](feature-proof-claude.md), against `#1201 r4`, [`repo:RD-265`](../../decisions/RD-265.md), [`repo:RD-268`](../../decisions/RD-268.md) and [`repo:RD-269`](../../decisions/RD-269.md). It reads branch `material-x/zoom-lengths-1` at **`86014300b`**. The code is that of `53dec11f1`, and the commit after it changes records only. "Main" below is `a3782fd28`, which the branch has merged.

**Verdict: accepted at `86014300b`.** The four findings of the feature proof are repaired. Two new findings of tier C don't hold the unit.

- **Under a `zoom`:** 2280 states of each engine have no difference from `zoom: 1`.
- **At `zoom: 1`:** 1161 states of each engine draw as on main, except the 12 with the shape `calc(10% + 4px)`, which `RD-269` accepts.
- **No jump:** 256 interrupted changes in each engine start from the corner that is drawn.
- **The author's additions stay within the contract.** Each is below.
- **`verify` passes** on `53dec11f1`, run 52259170856, and its reduced run passes on the head. No image changes, so there is no baselines proposal to inspect.
- **Still open, and not mine:** the owner may object to the mixed corner that draws 0px.

## The findings of the feature proof

| Finding | Result | Evidence |
| --- | --- | --- |
| `reviewer-1`: a change that interrupts a motion | Repaired in the three engines | [`recheck-motion.txt`](checks/recheck-motion.txt), parts 1 and 2 |
| `reviewer-2`: a press ends a change of the shape in WebKit | Repaired. In real time, the corner has main's course | The same file, part 4 |
| `reviewer-3`: a percentage in the buttons in Chromium | Repaired. It draws 0px in each engine, in the leading and trailing space, the inner corner, and the corner that follows the height | [`recheck-values.txt`](checks/recheck-values.txt) |
| `reviewer-4`: a syntax that the node row can't read | Repaired. The row fails for a constant | [`recheck-mutations.txt`](checks/recheck-mutations.txt) |

## The author's additions

1. **The number is rounded to 0.001: within the contract.** `RD-268` property 1 asks for a number made by the arctangent, and it still is one. Without the rounding, 15 rows of the button groups fail in Firefox, which `#1201` property 2 doesn't allow.
2. **The limit of 9999px: within the contract.** `RD-269` property 1 takes one length, and `calc(infinity * 1px)` is one. Without the limit it draws square corners in Firefox, and on main it draws full ones. The limit changes no corner that a page can see, because a browser reduces a radius to the box.
3. **The arctangent in all six values of a button: within the contract.** The answers name fewer values than `RD-268` property 1, which covers each length that a page can set. A button's corners follow `--md-button-container-height`, which a page sets.
4. **Two witnesses that fail in one engine more: both show a real fault of the old form.** No row is weaker than `#1201 r4` asks.
   - **A shape that changes in a press, in Chromium.** With `RD-266`'s form and content in `actions`, the corner fell from 15.1px to 12px, the corner without the press, also with nothing stopped ([part 5](checks/recheck-motion.txt)). On the head it goes on from 15.1px. So `#1201 r4` is wrong that this fails _"in WebKit alone"_. My feature proof missed it: a press with the mouse also focuses the item, and then both corners are 16px.
   - **A removed percentage that is set again, in Firefox.** `#1201 r4` names this row for a shape, and the author added the percentage. In the old form, the removal of a percentage didn't move.

## Findings

### reviewer-5: `RD-268` and two comments give Firefox's arctangent a smaller error than it has

Tier C. To the architect for the decision, and to the implementer for the comments.

**What they say.** `RD-268` says that the arctangent _"gives the same number as the division for each length read"_, and its property 1 gives the form without a rounding or a limit. The comments in the button's and the list item's sheets say that Firefox is _"up to 0.0002 off"_.

**What is true.** The error grows with the length. After the rounding, Firefox gives 249.997 for `250px`, 499.987 for `500px`, 1999.84 for `2000px` and 10002.7 for `9999px`. The number is negative for `1e7px` ([`recheck-values.txt`](checks/recheck-values.txt), and the implementer's [readings](../../zoom-lengths-1/checks/arctangent-range.txt)).

**Why it is a problem.** Nothing visible is wrong: a space of 500px is 0.013px off. But the next component that takes the form from `RD-268` has the two faults that the author met here, and a run in Chromium doesn't show them.

**Required property.** The decision has the rounding and the limit, with the reason for each, and the comments give an error that holds for the lengths that a page sets.

### reviewer-6: no row holds the limit of a list item's pressed corner

Tier C. To the implementer.

**Behavior.** The head is right: `calc(infinity * 1px)` draws full corners at each press value in the three engines. Without the limit in `--_pressed-container-shape` alone, Firefox draws square corners in a press, and every row of the two list files still passes. The row on a long shape reads the corner at rest only.

**Evidence.** [`recheck-mutations.txt`](checks/recheck-mutations.txt), _no limit list, pressed only_, and the end of [`recheck-values.txt`](checks/recheck-values.txt).

**Required property.** A row on a long shape fails in Firefox when either of the two numbers has no limit.

## Mutations

Rows that fail. I repeated these in the three engines, and the numbers are the author's except in one place.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Main's source | 1 | 61 | 1 |
| The form of `RD-266` | 39 | 20 | 36 |
| A transition of `border-radius` beside the others | 20 | 8 | 18 |
| No transition of the percentage | 32 | 32 | 32 |
| No transition of the two numbers | 60 | 60 | 60 |
| The percentage not in the sum | 20 | 20 | 20 |
| A division in the buttons | 7 | 0 | 0 |
| A division in the list items | 4 | 0 | 0 |
| The buttons' numbers not rounded | 0 | 15 | 0 |
| No limit in the list items | 0 | 4 | 0 |
| No limit in the group | 0 | 1 | 0 |
| Mine: the list items' numbers not rounded | 0 | 0 | 0 |
| Mine: no limit of the pressed corner alone | 0 | 0 | 0 |
| Mine: the list items' numbers inherit | 0 | 0 | 0 |

- **The transition of `border-radius` in WebKit** has 20 in the author's record. The two rows on the press at 50 ms passed in my run.
- **The rounding in the list items** has no row. Without it, a corner of 28px is 28.0001px in Firefox.
- **The inheritance** shows only where an interactive item with `actions` is inside the `actions` of another. There, an item of 50% in one of 30px gets `calc(50% + 30px)`. The head draws 50%. `#1201 r4` asks for no row on it.
- **In Chromium only:** a syntax that is a constant, 1. It is the node row, which needs no browser.
- **Read from the author's record:** the icon button's margin without `1px`, 11 in each engine, as in my feature proof. The remediation didn't change it.

## The JSDoc

The two list items' JSDoc of `--md-list-item-container-shape` keeps each condition of the old text: at rest and pressed, one radius, and all the corners. It adds that the value is a length or a percentage, and that a mix draws 0px. It names nothing internal.

## Scope

- **The changed test files** pass in Chromium, Firefox and WebKit: 9 files and 401 tests in each, with the switch's press file.
- **The affected files, unmutated:** the tests of the buttons, the groups, the list, the switch and the toolbars, with `zoom`, `registered-lengths`, `private-properties`, `reduced-motion`, `first-paint` and `css-properties`.
  - Firefox: 3365 pass, 1 fails as expected and 46 are skipped.
  - WebKit: 3361 pass and 51 are skipped.
  - Chromium: read from `verify`'s job on `53dec11f1`, where 416 files pass.
- **Values:** 31 values of each public length of the buttons and of the shape, in each engine, on the head and on main. In Chromium and WebKit, the buttons differ from main only for an inner corner over 9999px.
- **The production build** of the head keeps the rounding, the limit and the three registrations of the list item.
- **How the runs were made:** in slot r, one engine at a time, while other sessions used the machine. The source of main and of the old form was put in place for the comparisons, and restored.
- **My probes** are in [`probes/`](probes): those of the feature proof, with a corner read as a sum, and three new ones, `recheck-values`, `recheck-long` and `recheck-step`.
- **Not covered:** Firefox outside Playwright, Safari, a touch screen, and the size readings.
