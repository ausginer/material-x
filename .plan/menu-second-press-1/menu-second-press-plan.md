# A second press on a menu's button

**Planned 2026-12-17 by the architect, on `material-x/menu-second-press-1` from `origin/main` at `3b6e73927`,** on the coordinator's task. The unit is #786, on this branch, with one pull request. Its body is the contract, with [`repo:RD-188`](../decisions/RD-188.md), which supersedes `RD-147` property 3.

**It starts after #805 and #806 merge.** Merge `origin/main` into this branch first. #805 changes `menu.mdx` at the paragraph that this unit extends, and `menu.browser.test.ts`. Neither pull request changes the listeners of `menu.ts`, read at `13dc56cab` for #805 and at `35a55fd27` for #806.

## The design

The [candidate](probes/candidate.patch.txt) is a change of `packages/material-x/src/menu/menu.ts` alone, and the readings are of it. Another form that has `RD-188`'s properties is as good.

- **The `keydown` listener notes whether the key is <kbd>Tab</kbd>,** before it returns for a modifier and for a key outside the items. Safari moves focus with <kbd>Alt</kbd>+<kbd>Tab</kbd>, and slotted content takes the key too.
- **The `focusout` listener starts today's close only with that note,** and always clears the note.
- **`keyup` clears the note,** for a <kbd>Tab</kbd> that moved no focus. When <kbd>Tab</kbd> moves focus out of the menu, its `keyup` goes to the element that took focus, and `focusout` has already used the note.
- **The `focusin` listener stays as it is.**

**Dated 2026-12-17: the unit differs from the candidate in one thing.** It keeps the event of the <kbd>Tab</kbd> as the note, and before the close it reads whether the page cancelled that event. [`repo:RD-188`](../decisions/RD-188.md) has the ruling, and the [readings](checks/cancelled-tab.txt) ([probe](probes/cancelled-tab.browser.test.ts.txt)) have the cases.

**Dated 2026-12-17, after the feature proof:** [`repo:RD-188`](../decisions/RD-188.md) is amended, and the unit changes once more. The `focusout` listener starts the close with the note alone, and no longer asks whether an element takes the focus. The [readings](checks/tab-out.txt) ([probe](probes/tab-out.browser.test.ts.txt), [rows](probes/tab-out-rows.browser.test.ts.txt), [candidate](probes/tab-out.patch.txt)) have the cases. [The work after the feature proof](#the-work-after-the-feature-proof) lists what changes.

In the three engines, `focusout` comes in the same task as the `keydown` of <kbd>Tab</kbd>. The design doesn't depend on that.

## Readings

- **[The rules on focus](checks/focus-rules.txt)** ([probe](probes/focus-rules.browser.test.ts.txt), [variants](probes/variants.patch.txt)): today's, no close, the candidate with and without `keyup`, and the exception for the source with and without <kbd>Tab</kbd>. Each is read with a second press, <kbd>Tab</kbd> in both directions, presses and focus elsewhere, `popover="manual"`, a touch and a pen.
- **[The witnesses](checks/witnesses.txt)** ([probe](probes/witnesses.browser.test.ts.txt)): six rows, which pass with the candidate in the three engines. Each of its four mutations fails at least one of them in each engine. Today's `menu.ts` fails four of the six.
- **The rows on `main`** of the menu, the select, the chips, the split button and the tooltips pass with the candidate in the three engines, but for one row of the tooltip in one run in Firefox. No menu is in that row, and its file passes 3 of 3 runs alone, with the candidate and without it.

**The rows on `main` don't witness `RD-188` property 2.** They move focus to slotted content with a script, which closes nothing by property 3. So the unit owes a row with a real <kbd>Tab</kbd>.

## The work

| File, under `packages/material-x/` | Change |
| --- | --- |
| `src/menu/menu.ts` | The listeners, and the comment above `focusout`, which names `RD-147` |
| `src/menu/menu.ts`, JSDoc, _Opening_ | `RD-188` property 5 |
| `src/menu/menu.mdx`, _Opening and placement_ | `RD-188` property 5 |
| `tests/menu/menu.browser.test.ts` | #786's rows. The comments that name `RD-147` property 3 name `RD-188` |
| `tests/menu/menu-opener.ts` | The comment of `frameAndTask` says that the menu closes in a task _"after focus leaves it"_. That is true of <kbd>Tab</kbd> alone |

The rows that are on `main` don't change, except in those comments.

Size: medium. No visual row changes, so the pull request needs no `record-baselines` label. The rows turn on focus, popovers and the pointer, which engines implement differently, so the unit owes a feature proof. The size of the built package wasn't measured.

**For the rows:**

- A press is `press` of `tests/menu/menu-opener.ts`, or `userEvent.click` with a wait of a frame and a task.
- <kbd>Tab</kbd> is the file's `TAB`, which has <kbd>Alt</kbd> in Safari.
- The button is away from the menu's place in the page's flow.

## The work after the feature proof

| Place | Change |
| --- | --- |
| `src/menu/menu.ts`, the `focusout` listener | It closes the menu for every <kbd>Tab</kbd> that moves focus out, as `RD-188` property 1 says. The [candidate](probes/tab-out.patch.txt) is two lines |
| `src/menu/menu.ts`, the comment of `leaving` | It says that focus left _"for another element"_. Focus can also go to a frame or to nothing in the page |
| `tests/menu/menu.browser.test.ts` | The four rows that #786 adds in revision 4. No other row changes |
| `RD-188`, the amendment's paragraph | Its status |
| The pull request's description | <kbd>Tab</kbd> into a frame or out of the page closes the menu, and a press of the right button no longer closes it on its own button, or in Chromium on another button |

The JSDoc and `menu.mdx` don't change: their sentences on <kbd>Tab</kbd> are true with the change.

**For the rows:** the frame needs its `load` before the press, and the row for <kbd>Tab</kbd> that leaves the page needs a page with nothing after the menu's button in the tab order.
