# PR #1196, the keyboard scrolls a long text in a dialog and a search view, and a focused dialog has its ring in forced colors: feature proof

**Files were read at:** `9411f936c`, the head of `material-x/dialog-keyboard-1` and of PR #1196, against its merge base `afc77c186`. Each mutation was reverted.

**Contracts:** #1051 r1 and #1052 r2, with [`repo:RD-197`](../../decisions/RD-197.md) for the form that they share with `mx-bottom-sheet`. The [report](../../dialog-keyboard-1/dialog-keyboard-report.md) was read as a claim.

**Verdict:**

- **#1051 is proved** in Chromium, Firefox and WebKit. WebKit stops at no scroller, as the contract says, and the documented `tabindex="0"` works there.
- **#1052 is proved** in Chromium and Firefox. In WebKit it isn't read, because the test's command doesn't emulate forced colors there, as the contract says.

There are two findings, both tier C, and neither blocks. One failure in WebKit didn't come back and has no known cause. It is [below](#a-failure-that-didnt-come-back).

## Findings

### No row reads the basic dialog's edge while the dialog has the focus and shows no ring

**proof-1, tier C.**

- **Current behavior:** the element is right. After a press on the headline in forced colors, the dialog has the focus, `:focus-visible` doesn't match it, and the basic layout draws its 1px edge.
- **Evidence:** with `:not(:focus)` in place of `:not(:focus-visible)` in the rule of the edge, every row of the three files passes in Chromium and Firefox. WebKit skips the rows on forced colors. The new row reads the edge only after `blur()`, and the older one with an action focused.
- **Why it is a problem:** with that mistake, a press in a dialog would leave it with no ring and no edge in high contrast, and no row would show it.
- **Required property:** #1052's property 1 says that without `:focus-visible` the basic layout draws its edge. A row holds that for a dialog that a press has focused.

### A row's name still says that the content is a slot

**proof-2, tier C.** In `dialog.browser.test.ts`, _should describe an alert dialog by its content slot_ reads the element with the id `content`, which is now the `<div>` around the slot. Its assertion is right, and only the name is out of date. The name of a row says what the row reads.

## The properties

| Property | State | How |
| --- | --- | --- |
| #1051, 1: the scroller is an element around the slot, Tab reaches it, and End scrolls it to its end | Holds | The rows and the probe, in both layouts of each element. Chromium and Firefox stop at it. The arrow keys, Page Down, Space and Home scroll it too |
| #1051, 2: no `tabindex`, and no stop from a content that fits | Holds | Read in the two templates. In the probe, a short text gives no stop in any engine, and a text with a button gives none in Chromium |
| #1051, 3: the documentation | Holds | Read in `dialog.mdx`, `search.mdx` and both elements' comments. The probe confirms each statement on Tab and on the first focus in the three engines |
| #1051: nothing else that is drawn changes | Holds | The visual rows of the dialog, the search and the bottom sheet passed in `verify` against unchanged baselines |
| #1052, 1: the ring under `:focus-visible`, in both layouts | Holds | The outline is `auto` in both. In the basic layout the pictures show the ring in place of the edge |
| #1052, 1: without that focus, the edge or no outline | Holds | The rows after `blur()`, and the probe after a press |

**What the change doesn't move:** against the base's sources, the probe reads the same focus after a press in the content, the same scroll positions, and the same order of Tab in Firefox and WebKit. In Chromium the order gains only the scroller, where nothing in it takes focus. A change of `layout` while the dialog has the focus keeps the ring.

**The full-screen ring** is #1195's: 0 pixels of it show in Firefox and 2612 in Chromium, with and without forced colors, as the report says.

## Runs

**The affected files, unmutated** ([list](checks/files.txt)): the files that name one of the two elements or use a changed fixture, and those that read every element.

| Engine   | Behavior, 23 files     | Spec, 4 files       | Failed |
| -------- | ---------------------- | ------------------- | -----: |
| Chromium | 2213 pass, 15 skipped  | 239 pass            |      0 |
| Firefox  | 1994 pass, 234 skipped | 239 pass            |      0 |
| WebKit   | 1983 pass, 245 skipped | 232 pass, 7 skipped |      0 |

**The mutations,** all repeated in the three engines ([rows](checks/mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| the sources of `afc77c186` | 7 | 3 | 1 |
| the dialog's slot scrolls | 2 | 0 | 0 |
| the view's slot scrolls | 3 | 1 | 1 |
| the basic edge stays under the focus | 1 | 1 | skipped |
| the full-screen dialog has `outline: none` | 1 | 1 | skipped |
| the full-screen dialog has the edge | 1 | 1 | skipped |
| an arrow key reveals an item in the slot | 0 | 2 | 0, see below |
| the dialog's scroller has `tabindex="0"` | 2 | 2 | 2 |
| mine: the view's scroller has `tabindex="0"` | 2 | 2 | 2 |
| mine: the edge gives way to `:focus` | 0 | 0 | skipped |
| mine: the content without its id | 2 | 1 | 1 |

- **The differences between engines are explained.** Firefox stops at a slot that scrolls too, and WebKit at no scroller, as #1051 says. Chromium and WebKit pass without the reveal, and the report names Firefox as the engine that shows it.
- **Two counts are one higher than the report's:** the base's sources and the view's slot. The older row that the unit adapted reads the slot inside the results, so it fails there too. It isn't a witness of either contract.
- **The reveal fails 2 rows in Firefox and not 1,** because my mutation changes both calls.

## A failure that didn't come back

The row of #1045 _should fire one close and return the focus when the page closes it before the removal_ failed once in WebKit, in the full-screen layout. It ran under the mutation of the search view's reveal, which the dialog doesn't use.

- **How often:** once in the 13 whole runs of its file in WebKit. Alone, it passes 400 times with the unit's sources and 400 with the base's.
- **What it suggests:** the failing row took 1038ms, and at most 714ms in the other mutation runs. That suggests timing on a busy machine, and doesn't prove it. The record of the run has no value that the row read.
- **What it doesn't say:** whether the unit has a part in it. If the merge queue's WebKit job fails in this row, this is the earlier sighting.

## The contracts

Their properties, witnesses and reasons hold. #1051 didn't read the docked search view, and the unit's rows do.

**Baselines:** the unit has no proposal and needs none.

## Not read

- Safari itself, a Windows contrast theme and a screen reader.
- The two Storybook pages in a browser.
- The report's sizes and its pixel counts of the basic dialog, whose size differs in my probe.
- The text for `accessibility.md`, which the unit leaves to a pull request of its own.
