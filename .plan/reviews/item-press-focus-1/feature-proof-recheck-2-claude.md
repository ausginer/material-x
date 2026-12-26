# Second recheck: a press on something disabled, or in a gap, in a list item's `actions`

- **Reviewed:** `190586723055c054b682f92b4db924677b4a0189`, on `material-x/item-press-focus-1` (#1055), after the [recheck](feature-proof-recheck-claude.md) of `6cf5f6d39`. The delta is the repair `a0b337341` and records. Written by the reviewer on 2026-12-24, on the coordinator's task, in slot n.
- **Contract:** #989 r6, #1004 r1, [`repo:RD-234`](../../decisions/RD-234.md) at `92c68a249`, and the [plan](../../item-press-focus-1/item-press-focus-plan.md), _The work after the recheck_.
- **Verdict: accepted.** Every witness of #989 r6 and #1004 r1 passes in the three engines, and `recheck-1` to `recheck-3` are closed. `recheck-4` and `recheck-5` are for the architect and don't block.
- **`verify` passed** in full on the head, in run [51607013212](https://github.com/ausginer/material-x/actions/runs/51607013212).

## Findings

### recheck-4, tier C: no row fails when the item misreads `aria-disabled` in two ways that RD-234 excludes

- **Current behavior.** It is right, in the three engines. A press on a text in an element with `aria-disabled="true"` that isn't a link takes the focus from the text field. A link with `aria-disabled="true"` and an `href` gets the focus of a press on it.
- **The two changes that no row fails,** in any engine, each alone: every element with `aria-disabled="true"` counts as something disabled; and a link with `aria-disabled="true"` takes no focus although it has an `href`. With the first, the text field keeps the focus. With the second, the link loses it to the text field. The [readings](checks/recheck-2.txt) have both, in Chromium.
- **What they would violate.** The first is what RD-234 rejects, against property 4. The second is against property 2, whose list has a link with an `href`, and against point 2 of the plan's section.
- **Weight.** #989 r6 asks for no such witness, so the implementer missed nothing. It is of the same kind as `feature-2`.
- **Required property.** A row fails for each of the two changes, or the architect accepts that none does.

### recheck-5, tier C: RD-234's cost of the second amendment for the whole package is 45 bytes, not about 10

- **Measured,** in Brotli bytes, on the tree of the head, with the source before and after the repair:

| Row | `main`'s source | Before the repair | Head | The second amendment | The whole unit |
| --- | --: | --: | --: | --: | --: |
| `mx-list-button-item` | 7773 | 7902 | 7933 | +31 | +160 |
| `mx-list-link-item` | 7978 | 8102 | 8177 | +75 | +199 |
| The whole package | 56769 | 56897 | 56942 | +45 | +173 |

- **The implementer's three numbers are confirmed.** The decision says _"about 40, 80 and 10"_. The first two are near, and the third is wrong. I didn't check why it was 10.
- **The description of #1055 is too high in two places.** It says about 240 bytes for `mx-list-link-item` and about 190 for the whole package. Those are the sums of readings on different trees. Measured in one tree, they are 199 and 173. Its 160 for `mx-list-button-item` is right.
- **Route.** The architect for the decision's text, and whether 45 bytes change anything in it. The coordinator for the description.

## The findings of the recheck

- **`recheck-1`: closed.** A press on a button that its group disables leaves the focus in the text field, in both groups, for each kind of button that I read, also when the group is disabled after the first render. So does one on a disabled `mx-split-button`.
- **`recheck-2`: closed.** A press on a disabled `mx-link-button` or `mx-link-icon-button` leaves the focus in the text field, also in a disabled group and in `trail` of a disabled text field. The page hears what the decision's costs say: a cancelled `pointerdown`, no `mousedown` or `mouseup`, and the `click` in the capture phase.
- **`recheck-3`: closed.** The link with a `disabled` attribute gets the focus. The disabled `<fieldset>` with a `tabindex` gets it in Chromium and WebKit, and nothing gets it in Firefox, as outside a list.

## The properties of RD-234

With [my probe](probes/recheck-2.browser.test.ts.txt), in the three engines and with a tap in Chromium, in both items:

- **1 holds.** In no case does the item get the focus when it didn't have it before the press.
- **2 holds.** Each enabled control and each element around something disabled has the focus that it has outside a list, except one in a closed shadow root, which property 6 names.
- **3 holds** for each component of the package that has a disabled state and a root that delegates focus, disabled by its own attribute. A list item inside another one's `actions` wasn't read. It also holds for each one that a `<fieldset>` disables. The chips and the link buttons aren't disabled by a `<fieldset>`, in a list or outside one, and they get the focus of the press. A disabled `mx-checkbox` or `mx-radio` in a `<span>` is property 4's, as the earlier reports say.
- **4 holds** for a text beside something disabled and for a text in an element with `aria-disabled`.
- **5 holds** by its rows and by the focus events of an item that has the focus before the press.
- **6:** the JSDoc names the three cases as amended. A control in a closed root inside a root that delegates focus moves no focus, as it says.

**#1004 r1 is met:** its row holds, and fails for both items in the three engines when the item gives away a component's click whatever its target is.

## What was run

- **Unmutated, from CI's run above:** the changed file, `list-item-actions.browser.test.ts`, passes with 114 rows in Chromium and Firefox, and in WebKit with 4 skipped, which are the older rows of the access key. The files of `tests/list`, `tests/chip`, `tests/button`, `tests/tooltip` and `tests/text-field` pass in the three jobs.
- **Unmutated, locally:** the changed file passes in each of the three engines.
- **Mutations repeated in the three engines,** all [32](probes/recheck-2-mutations.txt), each alone. They pay what the recheck still owed.
  - The implementer's 27: each fails a row that names its property. The number of failed rows in Chromium is the one in his record.
  - Mine that fail rows: what takes focus doesn't read `:disabled` (7 rows), the native element `inert` only until a microtask (5), and the space's `mousedown` not cancelled (4).
  - Mine that fail none: the two of `recheck-4`.
  - The engines fail the same rows, with one exception. When the native element isn't `inert` in time, Firefox also fails the row of the disabled `<fieldset>` with a `tabindex`, because that `<fieldset>` takes no focus there.
- **Read from the implementer's record:** no mutation. From it are the rows that fail with the source of `46a493889` and of `16dd2e6f8`, and the behavior and spec rows of the neighbours in Chromium.
- **The merge:** the head merges with `main` at `6b64f4e93` without a conflict. The merged tree wasn't run.

## Baselines

The unit changes nothing that draws and has no proposal, so there was nothing to inspect. The visual rows pass in the run's `chromium` job.

## Not covered

A pen, a touch in Firefox and WebKit, a screen reader, and Safari itself, as in RD-234.
