# A press anywhere on a select's field: recheck

**Files read at `8862e7d1e`,** the head of `material-x/select-press-1`, in slot k. The diff is `aa6c38a89..8862e7d1e`, the repair of the two findings of the [feature proof](feature-proof-claude.md). Written by the reviewer on 2026-12-23, on the coordinator's task.

**Contract:** [#1020](https://github.com/ausginer/material-x/issues/1020) r2, with property 11 of [`repo:RD-72`](https://github.com/ausginer/material-x/blob/5da789249cecb9275072d5d450b9d7cc5fbddeb7/.plan/decisions/RD-72.md), which isn't on `main` yet.

**Verdict: not accepted yet.** Both findings are repaired in the three engines. But the listener's new state outlives a press on a disabled select, so a later press on the label opens the list (`reviewer-3`). `verify` hasn't run on this branch.

| Finding | Tier | State |
| --- | --- | --- |
| `reviewer-1`: a select opens under a page's `pointer-events: none` | A | repaired |
| `reviewer-2`: a mouse press that crosses the edge of the text opens nothing | A | repaired |
| `reviewer-3`: after a press on a disabled select, its label opens the list | A, from this repair | open, the implementer |
| `reviewer-4`: three conditions of the new state have no row | C | open, the implementer |

## Findings

### After a press on a disabled select, its label opens the list: `reviewer-3`, tier A

- **Current behavior.** A user presses a disabled select, and nothing happens. The page then enables it, for example after a choice in another field. The user presses its `<label>`, and the list opens, where the label should only focus the select. This is so in the three engines, for `disabled` on the select and for a disabled `fieldset`, for a label by `for` and one around the select. The press can be on one part or on two.
- **Cause.** The browser sends a disabled select `pointerdown` and `pointerup`, and no `click`. The listener forgets a press at its `click` or when the focus leaves. A disabled select gets neither, so the finished press is kept until the next `click`, which is the label's.
- **Contract.** Property 11: _"A label's activation opens nothing."_ At `aa6c38a89` the list stays closed in each of these cases, which I read in Chromium.
- **Other presses without a `click`** leave the same state. They are rarer:
  - The page stops the `click` before it reaches the select. A script's `click()` on the label then opens the list, in the three engines.
  - The page replaces the pressed icon at `pointerdown`, or moves the select out of the document and back while the press is held. In WebKit a press on the label then opens the list. In Chromium only the label's `click()` does, and only for the replaced icon.
- **The architect's form has the same fault,** and more of it: it keeps the state when the select is disabled during the press too.
- **Evidence.** Sections 2 to 4 of the [readings](checks/recheck-readings.txt).
- **Required property.** A press that gave the select no `click` never makes a later activation of its label open the list. A row holds it for a select that was disabled during the press and enabled after it.

### Three conditions of the new state have no row: `reviewer-4`, tier C

Each of these can be removed, and every row still passes in the three engines. All three are needed, as section 5 of the readings shows:

- **A touch isn't remembered.** Without this, a touch that slides off a select with `touch-action: none` leaves the state, and the next press on the label opens the list.
- **A press must begin on a part of the select, and must end on one.** Without either, a press between the text and the gap above the supporting text opens the list, and that gap isn't the field.

**Required property.** A row fails without each of the three.

## The two repairs

- **The page's `pointer-events` applies to the field.** With `none` on the select or on an ancestor, no place that I pressed focuses the select or opens the list, filled and outlined. `auto` on a select inside such an ancestor works. The points of the field that open the list are the same as at `6a9c36994`.
- **A press on two parts opens the list,** and the same press again closes it. A mouse that moves 3px across an edge of the text opens it at each of the places that failed before.
- **Every new witness of r2 has its rows,** and they fail without the repair.
- **A press from the text to the supporting text now opens the list too.** At `aa6c38a89` it didn't. Property 11 says nothing of that row, and a press inside it opens the list already, so this isn't a finding.

## What else the state can get wrong

| Case | Reading |
| --- | --- |
| The press ends outside, by mouse or pen | **Right.** The label then opens nothing |
| The press is cancelled: a scroll by touch, a native drag of an icon | **Right.** The drag is read in Chromium and Firefox, because WebKit's page crashes on it here |
| The select is disabled while the press is held, then enabled | **Right** |
| The select is enabled while the press is held | **Right.** The label then opens nothing |
| The right button, then the label | **Right** |
| A press between the open field and an option, either way | **Unchanged** |

**The implementer's reason about the right button is true.** With the architect's form, the two rows for it fail.

## Are the 118 bytes needed?

**About 68 are, and about 50 are open to question.** I measured the same sizes: 9913 on the base, 9924 at `aa6c38a89` and 10031 now. So the whole field costs 11 bytes, and the press on two parts costs 107. The architect's form comes to 10021.

- **50 of the 107 are one statement,** the `hasEnded = false` at `pointerdown`. Without it every row passes and none of my readings changes. By reading the code, it matters only after a press that had no `click`, which is `reviewer-3`'s case. Whether it stays depends on that repair.
- **Every other condition changes a reading** when it is removed.

## A touch with its two ends on two parts

- **Firefox:** I sent touches to Playwright's Firefox 159 through WebDriver BiDi. A tap opens the list. A touch that moves gives no `click` at all, even when it moves 3px inside the text, so this doesn't tell what a finger does. It leaves no state behind.
- **WebKit:** not read. Playwright's WebKit offers only a tap.

## What ran

- **Chromium, unmutated:** the same 22 files as in the proof, 1660 rows passed and 14 skipped.
- **Firefox and WebKit, unmutated,** as a control for the mutations: `select.browser.test.ts`, 239 rows passed in each.
- **Mutations repeated in the three engines:** all 13 of the readings' section 1, on the rows of the field, the labels and the pointer. Nine fail a row in each engine. The other four are `reviewer-4`'s three and the statement of 50 bytes.
- **Mutations read from the implementer's record:** none, because the branch has no record.
- **Probes:** the proof's own again, one for [interrupted presses](probes/state.browser.test.ts.txt), one for [the conditions without a row](probes/clause.browser.test.ts.txt) and the [touch in Firefox](probes/touch-firefox.mjs.txt).
- **Lint and format** pass on the changed files.
- **Baselines:** the repair changes no drawing property, and there is no proposal to inspect.
- **Pending:** `verify`, which runs when the pull request opens. It gives the other affected files in Firefox and WebKit, the visual rows and the typecheck, which I didn't run.
- **Not read:** Safari itself, a phone, and a pen in Firefox and WebKit.
