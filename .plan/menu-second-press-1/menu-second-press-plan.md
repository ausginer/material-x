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

**Dated 2026-12-19, after the recheck:** [`repo:RD-188`](../decisions/RD-188.md) is amended on proof-4, and the unit changes once more. A move of focus that a listener makes in the `keydown` of <kbd>Tab</kbd> no longer uses up the note, and the note ends once the close's task has read it. The [readings](checks/listener-moves-focus-in.txt) ([probe](probes/listener-moves-focus-in.browser.test.ts.txt), [candidate](probes/listener-moves-focus-in.patch.txt)) have the cases. [The work after the recheck](#the-work-after-the-recheck) lists what changes.

**Dated 2026-12-19, after the second recheck:** [`repo:RD-188`](../decisions/RD-188.md) is amended a second time, on proof-5 and proof-6 and on the owner's request to reconsider as a whole how the menu decides on <kbd>Tab</kbd>, and the design changes. The menu no longer notes the key or listens to focus. The `keydown` of <kbd>Tab</kbd> starts a task, and the task closes the menu when nobody cancelled the key and the menu doesn't match `:focus-within`. The [readings](checks/tab-task.txt) ([probe](probes/tab-task.browser.test.ts.txt), [Ctrl+Tab](probes/ctrl-tab.browser.test.ts.txt), [candidate](probes/tab-task.patch.txt)) have the cases. [The work after the second recheck](#the-work-after-the-second-recheck) lists what changes. **The owner discusses the ruling before the implementation starts.**

In the three engines, `focusout` comes in the same task as the `keydown` of <kbd>Tab</kbd>. The designs before the second recheck don't depend on that. The design after it does, because the browser's move of focus has to come before the task: `RD-188` says why.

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

## The work after the recheck

| Place | Change |
| --- | --- |
| `src/menu/menu.ts`, the `focusout` listener and the close's task | A move of focus during the dispatch of the <kbd>Tab</kbd>'s `keydown` leaves the note to the move that the <kbd>Tab</kbd> makes after it, and the close's task forgets the note that it has read, as `RD-188` property 1 says. The [candidate](probes/listener-moves-focus-in.patch.txt) reads the event's `eventPhase` |
| `src/menu/menu.ts`, the comments of `tab` and `leaving` | Each says until when it holds the event. The recheck's observation on `leaving` is about one of them |
| `tests/menu/menu.browser.test.ts` | The two rows that #786 adds in revision 5. No other row changes |
| `RD-188`, the paragraph of the amendment of 2026-12-19 | Its status |

The JSDoc and `menu.mdx` don't change: their sentences on <kbd>Tab</kbd> are true with the change. The pull request's description needn't name the case, because `main`'s `menu.ts` closes the menu there too.

**For the rows:** the listener moves focus to the last element of the slotted content, because <kbd>Tab</kbd> from an earlier one moves focus inside the menu.

## The work after the second recheck

| Place | Change |
| --- | --- |
| `src/menu/menu.ts`, the constructor | The note of the key, `tab` and `leaving`, goes, with the `focusout`, `focusin` and `keyup` listeners. The `keydown` listener starts the task for every <kbd>Tab</kbd>, before the check of the modifiers, as `RD-188` properties 1 to 4 say. The [candidate](probes/tab-task.patch.txt) is one form |
| `src/menu/menu.ts`, the comments | The comment above the `focusout` listener goes with it. Its sentence on light dismiss, which spares the button that names the menu, moves to the new code |
| `tests/menu/menu.browser.test.ts` | The two rows that #786 adds in revision 6. No other row changes |
| `RD-188`, the paragraph of the second amendment of 2026-12-19 | Its status |
| The pull request's description | The cost on focus that a script moves out says _"except in the task of a <kbd>Tab</kbd> pressed in the menu that nobody cancels"_. Its costs gain `RD-188`'s cost on a move of focus in a task or an animation frame that the page queued before the menu's check, in the same words, marked as reasoned. A paragraph says what changed after the second recheck. The sentence on a `focusout` that doesn't forget the <kbd>Tab</kbd> was read at `3998fd234`, and the paragraph says that the note is gone |

The JSDoc, `menu.mdx` and `tests/menu/menu-opener.ts` don't change: their sentences on <kbd>Tab</kbd> are true with the change. The menu closes a task after <kbd>Tab</kbd> moves focus out of it, as the comment of `frameAndTask` says. The candidate removes code, and the size of the built package wasn't measured.

**For the rows:**

- The listener of proof-5's row is on the item that has focus, and moves focus to the element after the menu's button. The listener on the document's capture takes the same path.
- In proof-6's row, the `focusin` listener is on the button of the slotted content that the <kbd>Tab</kbd> focuses, and moves focus out synchronously. A listener there runs before the host's, which is the case that a flag of the focus events gets wrong.
