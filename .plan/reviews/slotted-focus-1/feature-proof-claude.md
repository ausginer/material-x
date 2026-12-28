# PR #1223, an opening gives the focus to a slotted element that takes it, in `mx-dialog`, `mx-bottom-sheet` and `mx-side-sheet`: feature proof

**Files were read at:** `6e283c82e`, the head of `material-x/slotted-focus-1` and of PR #1223, against its base `1e7e0e20a`. Each mutation was reverted.

**Contract:** #1219 r1, with [`repo:RD-151`](../../decisions/RD-151.md) property 5, [`repo:RD-197`](../../decisions/RD-197.md) property 7 and [`repo:RD-221`](../../decisions/RD-221.md) property 8, read at `1e7e0e20a`. The branch doesn't change them. The [report](../../slotted-focus-1/slotted-focus-report.md) was read as a claim.

**Verdict: `6e283c82e` isn't accepted, because of `proof-1`.** The properties of #1219 hold in Chromium, Firefox and WebKit. In Chromium, the repair also scrolls the page when a standard side sheet opens, which the base doesn't do.

## Findings

### In Chromium, the opening of a standard side sheet scrolls the page past its header

**proof-1, tier A.** New in this unit.

- **Current behavior:** the documentation's sticky column has a header of the page above it. The reader is at the top of the page, and presses a button that calls `show()`. The sheet's first control is its close button, which is already in the window. The page scrolls until the top of the sheet is at the top of the window, so the header leaves the window. `close()` doesn't scroll it back.
- **Evidence:** the page's scroll position before and after `show()`, in a window 600px high ([probe](probes/sheet-scroll.browser.test.ts.txt), [readings](checks/readings.txt)). The test page adds 24px above the header.

| Layout, with a close button in the sheet | Chromium, base | Chromium, head | Chromium, the dialog inert | Firefox and WebKit, base and head |
| --- | --- | --- | --- | --- |
| The sticky column, header of 64px | 0 → 0 | **0 → 88** | 0 → 0 | 0 → 0 |
| The sticky column, header of 300px | 0 → 0 | **0 → 324** | 0 → 0 | 0 → 0 |
| A flex row as tall as the window, header of 64px | 0 → 0 | **0 → 88** | 0 → 0 | 0 → 0 |
| The sticky column in an element that scrolls, header of 64px | 0 → 0 | **0 → 64** | 0 → 0 | 0 → 0 |
| A flex row of 400px that is in the window whole | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |

- **The cause:** with its content inert, the native `show()` focuses the dialog itself, and Chromium scrolls what it focuses into view. At the base it focused the close button, which was in view.
- **What limits it:** Chromium alone, the standard `mx-side-sheet` alone, and a sheet that isn't in the window whole. The modal sheets, `mx-dialog` and the standard `mx-bottom-sheet` have a fixed position, and their opening scrolls the page as at the base ([probe](probes/page-scroll.browser.test.ts.txt)).
- **Why it is a problem:** the reader loses the place on the page at each opening, and in Chromium only. #1219 asks for the same opening in each browser. The report says that with the content inert the unit has no side effect of this kind, and it read no scroll position. No row reads one either.
- **Required property:** an opening of the standard side sheet doesn't scroll the page when the element that gets the focus is already in view. No decision states this, so the architect says where it belongs.

### A standard side sheet with nothing to focus scrolls the page in Chromium and WebKit

**proof-2, tier A, outside #1219.** Older than this unit, and the same at the base.

- **Current behavior:** in the layouts of `proof-1`, a sheet that has only text scrolls the page by the same distances in Chromium and WebKit. Firefox doesn't scroll. The focus is on the native dialog in each engine.
- **Evidence:** the rows _text alone_ in the [readings](checks/readings.txt).
- **Required property:** the architect says whether an opening may scroll the page to the sheet when the sheet itself gets the focus. The answer has to be the same in each engine.

## The coordinator's two questions

### The departure from the issue's evidence

**It holds against the contract.** #1219's properties say where the focus is and that the focused element has had no `blur`. The inert dialog is only in _Evidence_, as the proof that both can hold. The author's reasons, read again in the three engines:

| Reason against the inert dialog | Reading |
| --- | --- |
| The opener's `blur` names no element | Confirmed: each opening from the opener in Chromium, and each modal one in Firefox and WebKit. The two rows that guard it fail in the three engines |
| `mx-chip-set` takes the focus out of a standard sheet in Chromium, when the page opens the sheet and then removes the chip | Confirmed at this head. **It no longer happens with the chip set of `main`** since #1210 (`ab1f48741`), so it is no longer a reason |
| In WebKit, an opening by a mouse press loses its focus ring | Confirmed, for all nine modal and all six standard cases |

- **One more reason:** in Chromium, the inert dialog also fails two rows of `useDialogLayer.browser.test.ts`, which the author's record didn't run with this mutation.
- **Against the departure:** `proof-1`. The inert dialog doesn't have it. So neither way is without a side effect, and the choice needs that reading too.

### The proposed finding: the page removes the focused chip, and then opens a standard sheet

**Confirmed at this head and at its base, and already repaired on `main`.** No issue is needed.

- **At `1e7e0e20a` and at `6e283c82e`:** `mx-chip-set` moves the focus from the sheet to the next chip, for `mx-bottom-sheet` and `mx-side-sheet`, in the three engines. With `showModal()`, the focus stays in the sheet.
- **With the source of `main` at `ab1f48741`,** alone and together with this unit: the focus stays in the sheet in all 15 cases of the author's probe, in the three engines. The head `c9940eb96` of #1210's branch read the same.
- **Why:** the chip set now moves the focus only while no element of the document has it.

## The properties

| Property | State | How |
| --- | --- | --- |
| `RD-151` 5, `RD-197` 7, `RD-221` 8, with a `<button>` in the page's element and a button after it | Holds | The rows and the probe |
| The same with an `<iframe>` in it | Holds | The rows |
| The same with the page's element alone: the native dialog has the focus | Holds | The rows and the probe |
| #1219's property 1: the element that has the focus has had no `blur` | Holds | The rows, and each of the probe's 23 contents |

**What else the change moves** ([probe](probes/openings.browser.test.ts.txt), [readings](checks/readings.txt)): the probe opens 23 kinds of content in the five places, three times each, once during the closing.

- **In Firefox and WebKit,** the focus and its events are as at the base.
- **In Chromium,** each content now has the same focus as in the other two. That includes a closed shadow tree, an element inside the page's element, and an `autofocus` in it. A slotted element that isn't focused in the end no longer gets a `focus` and a `blur`.
- **An element with a `focus()` that focuses its control later** gets the focus after the button that follows it has had it. At the base, Chromium didn't focus that button. Firefox and WebKit always did.
- **The selection of a text field** is kept, and no child stays `inert` after an opening.
- **A `showModal()` that throws,** on an `mx-dialog` outside the document, leaves the content `inert`. The dialog is closed then, and the next opening removes it, so nothing shows it.

## Runs

**The affected files, unmutated,** one engine at a time: the behavior, motion, drag, change and spec files of the three elements, `useDialogLayer`, and the four package-wide files that open one of them, 16 files.

| Engine   | Passed | Skipped by a condition | Failed |
| -------- | -----: | ---------------------: | -----: |
| Chromium |   1112 |                      1 |      0 |
| Firefox  |    922 |                    191 |      0 |
| WebKit   |    895 |                    218 |      0 |

Firefox and WebKit have the report's counts. The report's count for Chromium has more files.

**The mutations,** each repeated in the three engines, on the behavior files of the three elements, `side-sheet-change` and `useDialogLayer` ([rows](checks/mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| the source of `1e7e0e20a` | 15 | 0 | 0 |
| no inert content, and the dialog's `focus()` after the native opening | 5 | 0 | 0 |
| the dialog inert, and not its content | 4 | 2 | 2 |
| every frame counts as focused | 5 | 5 | 5 |
| mine: the content stays inert | 137 | 128 | 124 |
| mine: the content is inert for a modal opening alone | 6 | 0 | 0 |

- **The zeros are the contract's.** #1219 says that its rows fail in Chromium, because only Chromium's native opening focuses a slotted control.
- **The third fails two rows more than the report says,** both in `useDialogLayer`, as above.

**`verify`** passes on the head ([run 52325946110](https://github.com/ausginer/material-x/actions/runs/52325946110)), with its Chromium job. It skipped Firefox and WebKit, so their passes are the local runs above. The branch merges with `main` at `d0910e5da` without a conflict.

**Baselines:** the unit has no proposal and needs none. `verify` passes in Chromium with no changed image.

## The contract

Its properties and witnesses hold. It says nothing about the page's scroll position, which is `proof-1`'s question.

## Not read

- Safari itself and a screen reader, as #1219 says.
- The whole package in Firefox and WebKit, which the merge queue runs.
- The unit's rows on a merge with `main`. Only the chip probe ran with the chip set of `main`.
- Other sessions ran tests on the same machine during these runs.

## Recheck of the scroll position

**`6dec391a0` is accepted.** `proof-1` and `proof-2` are closed there. There is one new finding, `proof-3`, which is older than this unit and doesn't block.

**Scope.** What changed after `6e283c82e`, on 2026-12-28, with `main` at `6e7add69e` merged. The contract is #1219 r2, with the decisions at `708d32f78`. Of the decisions that it names, later commits change only the status sentence of [`repo:RD-271`](../../decisions/RD-271.md). The [answers](../../slotted-focus-1/feature-proof-answers.md) say what the recheck reads. The [report](../../slotted-focus-1/slotted-focus-report.md) was read as a claim.

### The findings

- **`proof-1` is closed.** In my [probe](probes/sheet-scroll.browser.test.ts.txt) none of the 32 cases scrolls at either of its two openings, in any engine ([readings](checks/recheck.txt)).
- **`proof-2` is closed.** The same probe has the sheet with only text, and it doesn't scroll either.

### In WebKit, a bottom sheet with a selection in its first field scrolls the page

**proof-3, tier A, outside #1219.** Older than this unit, and the same on `main`.

- **Current behavior:** the first slotted element of `mx-bottom-sheet` is an `<input>`, and the page selected a part of its text before the opening. In WebKit, the page scrolls by 23px as the sheet opens, in both variants, from the start of the page and from the middle. Chromium and Firefox don't scroll.
- **Evidence:** [probe](probes/field-scroll.browser.test.ts.txt), part 4 of the [readings](checks/recheck.txt). A button, an `mx-text-field`, a `<textarea>` and an `<input>` without a selection scroll nothing in any engine. `mx-dialog` and `mx-side-sheet` don't scroll with a selection either.
- **What it contradicts:** `RD-271` gives as a reason that the opening of `mx-bottom-sheet` doesn't scroll the page. Its two properties are about the standard side sheet alone, and they hold.
- **Required property:** the architect says whether the opening of a bottom sheet may scroll the page, and corrects the reason.

### The properties of `RD-271`

| Property | State | How |
| --- | --- | --- |
| 1: a slotted element in view gets the focus, and nothing scrolls | Holds | The rows, and the probes: also right-to-left, detached, at an opening during the closing, and with a field that has a selection. Neither the page nor the sheet moves, on either axis |
| 1: an element out of view is brought into view | Holds | The row, and the probe with an action below the window's edge and with a sheet wholly below the window |
| 2: the sheet itself gets the focus, and nothing scrolls | Holds | The row, and the probe with a sheet wholly below the window |

- **The focus after each opening** is that of `6e283c82e`, for the 23 contents in the five places, in the three engines.
- **The focus returns to the opener** that had it, after each closing that the probes read, also when the sheet opened during a closing. So the answers' two conditions for a return to the architect aren't met.
- **The two accepted costs are the only differences in the author's focus-ring probe,** and only for the standard side sheet. In Chromium the opener's `blur` names no element, and in Firefox and WebKit it now names the slotted element, as `RD-271` says. In WebKit there is no ring after a mouse press, and there is one after a key and a script.
- **The chip set** leaves the focus in the sheet in all 15 cases, in the three engines.
- **The documentation's** new bullet says what properties 1 and 2 say. The comments on `openDialog` and `OpenDialogLayer` are right.

### Runs

**The affected files, unmutated,** the 16 files of the review, one engine at a time:

| Engine   | Passed | Skipped by a condition | Failed |
| -------- | -----: | ---------------------: | -----: |
| Chromium |   1124 |                      1 |      0 |
| Firefox  |    927 |                    198 |      0 |
| WebKit   |    900 |                    225 |      0 |

**The mutations,** all repeated in the three engines, on the five files of the review ([rows](checks/recheck-mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| the content inert at the opening of the standard side sheet | 3 | 0 | 1 |
| the dialog's `focus()` without `preventScroll` | 1 | 0 | 1 |
| each slotted element's `focus()` with `preventScroll` | 1 | 1 | 1 |
| no inert element | 18 | 2 | 3 |
| no inert element, and the dialog's `focus()` after the native opening | 10 | 2 | 3 |
| the dialog inert at every opening | 4 | 2 | 2 |
| every frame counts as focused | 5 | 5 | 5 |

- **The first three are `RD-271`'s witnesses,** and their counts are the report's. The contract names the engines that show each one, and Firefox doesn't scroll to a dialog that it focuses.
- **The other counts are higher than the report's** because two more files ran. The report has 6 for the fifth, and the same three files give 8 here: my form of it also scrolls the page with the close button.

**`verify`** passes on `6dec391a0` ([run 52346288533](https://github.com/ausginer/material-x/actions/runs/52346288533)), with its Chromium job. It skipped Firefox and WebKit, so their passes are the local runs above. The unit still has no baselines proposal and needs none.

**Not read:** what `RD-271` lists as not read, and the whole package in Firefox and WebKit, which the merge queue runs. Other sessions ran tests on the same machine during these runs.
