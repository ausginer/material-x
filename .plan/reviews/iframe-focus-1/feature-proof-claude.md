# PR #1217, an opening leaves the focus in a slotted frame, in `mx-dialog`, `mx-bottom-sheet` and `mx-side-sheet`: feature proof

**Files were read at:** `14b743358`, the head of `material-x/iframe-focus-1` and of PR #1217, against its base `d9f161b2d`. Each mutation was reverted.

**Contract:** #1198 r5, with [`repo:RD-151`](../../decisions/RD-151.md) property 5, [`repo:RD-197`](../../decisions/RD-197.md) property 7 and [`repo:RD-221`](../../decisions/RD-221.md) property 8. The three decisions are the same at `0b89edb12` and at the head. The [report](../../iframe-focus-1/iframe-focus-report.md) was read as a claim.

**Verdict: #1198 is proved** in Chromium, Firefox and WebKit, for `mx-dialog` and both variants of each sheet. There are two findings, and neither blocks. `verify` passes on the head (run 52300451712).

## The author's question

**The hidden frame's rows are enough.** When every frame counts as focused, they fail in all five places in Firefox and WebKit, and in Chromium in the two of `mx-bottom-sheet`.

- **The function is shared.** `focusDialog` is one function, so Chromium's two rows guard it for the three elements in a pull request's `verify`. The merge queue runs the other three rows in Firefox and WebKit.
- **The reason in the fixture is right.** With `focusDialog` doing nothing, the hidden frame's rows of `mx-dialog` and `mx-side-sheet` still pass in Chromium. The [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) accepts a difference between engines that the row explains.
- **What Chromium could show:** with a paragraph that has a link before the hidden frame and the button, the mutation leaves the focus on the link in all five places. #1198 doesn't ask for that content.

## Findings

### No row opens a dialog or a sheet in a shadow tree of the page

**proof-1, tier C.**

- **Current behavior:** the elements are right. In a closed shadow tree of the page, an `<iframe autofocus>` after a button keeps the focus in the three engines.
- **Evidence:** with `document.activeElement` in place of the active element of the element's own tree, all rows of the 12 files below pass in the three engines. The probe then reads the focus on the native dialog, and not on the frame, in all five places in Chromium.
- **Why it is a problem:** `:focus` didn't depend on the tree, and the new test does. The report gives the closed tree as the reason to ask the element's own tree, and no row would show that the reason was lost.
- **Required property:** a row opens an element that uses `focusDialog` in a shadow tree of the page, and a slotted element that takes focus has it.

### In Chromium, a slotted custom element that takes no focus itself can keep it

**proof-2, tier A, outside #1198.** Older than this unit for a button in the custom element, and new for a frame in it.

- **Current behavior:** the first slotted element is a custom element with a focusable element in its shadow tree, without `delegatesFocus` and without a `focus()` of its own. A button follows it. The table is the same for `mx-dialog` and both variants of each sheet, without a handle or a close button.

| In the custom element | At the base | At the head |
| --- | --- | --- |
| A `<button>` | Chromium: the inner button. Firefox and WebKit: the button after it | The same |
| An `<iframe>` | The button after it, in the three engines | Chromium: the inner frame. Firefox and WebKit: the button after it |

- **The cause:** Chromium's native opening focuses the inner element before `focusDialog` runs. The custom element's `focus()` then does nothing, but the element is already the active one, so it counts as having taken focus.
- **Why it is a problem:** `repo:RD-151` property 5 gives one result in every engine. An editor can be such an element.
- **What limits it:** Chromium's result is the one of a native `<dialog>` there, and focus goes into the page's first control and not to nothing. With `delegatesFocus`, the inner element has the focus in the three engines, for a button and for a frame.
- **Required property:** the architect says whether property 5 covers such an element, and which result it has.

## The properties

| Property | State | How |
| --- | --- | --- |
| A button, and an `<iframe autofocus>`: the frame is active, and the button had no `focus` event | Holds | The rows and the probe |
| An `<iframe>`, and a button: the same | Holds | The rows |
| A button, and an `<iframe autofocus>` of another origin: the same | Holds | The rows. The probe also opens it before the frame has loaded |
| An `<iframe autofocus hidden>` and a button: the button has the focus | Holds | The rows. In the probe, a frame that is `inert` or has `visibility: hidden` doesn't take it either |
| An `<iframe>` alone, from _What happens_ | Holds | The probe. A hidden one leaves the focus on the dialog |

**What else the change moves** ([readings](checks/readings.txt)): of 25 kinds of content, only those with a frame or an `<object>` differ from the base. The `<object>` before a button now has the focus in Firefox too, as it already did in Chromium and WebKit. `mx-text-field`, `mx-button` and custom elements with a `focus()` of their own read as before. After `close()`, the focus returns to the opener in every case.

**The comment** of `focuses` is internal. It loses no condition, and its reason is right.

## Runs

**The affected files, unmutated,** one engine at a time: the behavior and spec files of the three elements, and `forwarded-slots.browser.test.ts`, 12 files.

| Engine   | Passed | Skipped by a condition | Failed |
| -------- | -----: | ---------------------: | -----: |
| Chromium |    721 |                      1 |      0 |
| Firefox  |    699 |                     23 |      0 |
| WebKit   |    676 |                     46 |      0 |

In the three files that the unit changes, the counts are the report's: 253, 240 and 235.

**The mutations,** all repeated in the three engines ([rows](checks/mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows, of the unit's 20 for the first four.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| the source of `d9f161b2d` | 15 | 15 | 15 |
| every frame counts as focused | 2 | 5 | 5 |
| `focusDialog` does nothing | 4 | 20 | 20 |
| mine: a frame among the elements sends the focus to the dialog | 20 | 20 | 20 |
| mine: the document's active element, and not the tree's | 0 | 0 | 0 |

- **The difference in the third** is Chromium's native opening, as above.
- **The last one survives,** which is proof-1.
- **A first round of mutations was discarded,** because two of my runs changed the source at the same time. These counts are from a second round, one run at a time.

## The contract

Its properties, witnesses and reasons hold.

**Baselines:** the unit has no proposal and needs none. `verify` passes in Chromium with no changed image.

## Not read

- A frame that is served from another site, Safari itself and a screen reader, as #1198 says.
- `<embed>`.
- The whole package in Firefox and WebKit, which the merge queue runs.

## Recheck of the row for a closed shadow tree

**`proof-1` is closed at `7f00f04b8`, and the recheck has no new finding.** The row that #1198 r6 asks for exists, passes in the three engines, and fails in each of them when `focusDialog` asks for `document.activeElement`.

**Scope.** The diff from `14b743358`, the row and its mutation, and `verify`, on 2026-12-28. The three decisions are the same at `0b89edb12` and at this head. The rest of the review wasn't repeated, and its verdict stands: outside `.plan/`, the diff changes only `dialog.browser.test.ts` and `dialog-frame.fixtures.ts`, and no source file. `proof-2` is #1219 by the [ruling](feature-proof-ruling-claude.md), and wasn't read again.

- **The row is the contract's.** It opens an `mx-dialog` in a closed shadow tree of the page, with a button and an `<iframe autofocus>`. It expects the frame as the active element of that tree, and no `focus` event on the button.
- **The fixture keeps its cases.** `createCase` is now exported as `createFrameCase`, and the four cases call it with the same options.
- **Without a mutation,** the behavior files of the three elements pass: 254 in Chromium, 241 in Firefox with 13 skipped, and 236 in WebKit with 18 skipped. These are the report's counts.
- **Mutations repeated in the three engines,** on the whole of `dialog.browser.test.ts` ([readings](checks/recheck.txt)):
  - `document.activeElement` in `focusDialog`: the new row fails in each engine, and no other.
  - The source of `d9f161b2d`: the new row fails in each engine, with the three rows of `mx-dialog` in which the frame takes the focus.
- **Read from the implementer's record alone:** the total of 16 rows for the second mutation in Chromium. The 12 rows of the sheets in it are those of the first review.
- **`verify`** passed on `7f00f04b8` ([run 52309988537](https://github.com/ausginer/material-x/actions/runs/52309988537)), with its Chromium job. It skipped Firefox and WebKit, so their passes are the local runs above.
