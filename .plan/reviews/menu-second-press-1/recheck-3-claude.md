# A second press on a menu's button: third recheck

The reviewer's third recheck of pull request #841. It reads branch `material-x/menu-second-press-1` at **`94c23209355a66d62764f353559196d02d1ff265`** against #786 r6 and [`repo:RD-188`](../../decisions/RD-188.md) with its second amendment of 2026-12-19, with decisions at `65877a284`. The head changes `RD-188` only in its status sentence. The remediation is `65877a284..94c232093`, on the architect's ruling on proof-5 and proof-6 of the [second recheck](recheck-2-claude.md), as the plan's section [The work after the second recheck](../../menu-second-press-1/menu-second-press-plan.md#the-work-after-the-second-recheck) asks.

**Verdict: accepted at this head.** `verify` passes on it. The head's `menu.ts` is the architect's candidate, line for line. The two rows of #786 r6 are there, and each fails at `3913f13c9` in Chromium, Firefox and WebKit. The row for proof-6's case also fails with the flag of the focus events. Each fail clause of r6 that this recheck read holds in the three engines. `menu.ts` keeps nothing of the key after the check's task. One new finding, of tier C, is for the architect and doesn't block:

- **proof-7, tier C:** no row reads the position of the `Tab` check before the return for a modifier. When the check moves after that return, every row passes in the three engines. With that mutation, the menu stays open behind the focus after Alt+Tab and Shift+Alt+Tab in WebKit, and after Meta+Tab and Ctrl+Tab in Firefox. The head closes it in each of these cases. #786 r6 names no row for a modifier.

## The earlier findings

| Finding | Result | What it rests on |
| --- | --- | --- |
| proof-5: a listener before the menu's own moves focus out at Tab | Closed | The row _"should open on a press on its button after a listener on the item moved focus out at Tab, and close on the next"_ passes. It fails with `3913f13c9`'s `menu.ts` in the three engines |
| proof-6: the `focusout` line with no row | Closed by the change | The line is gone with the note of the key. The row _"should close on Tab to slotted content whose focusin listener moves focus out of it"_ passes. It fails with `3913f13c9`'s `menu.ts` and with the flag of the focus events, in the three engines |
| proof-1 to proof-4 | Closed earlier | Their rows pass, and the remediation changes none of them |

## The properties

| Property | Result | What it rests on |
| --- | --- | --- |
| #786, 1: the second press | Met | Its four rows pass, and fail at `3b6e73927` in the three engines |
| #786, 2: the rows on `main` | Met | The affected files pass in Chromium locally and in Firefox and WebKit in `verify`. The remediation changes no row on `main` |
| `RD-188`, 1: Tab out | Met | Its rows pass. Each fails as r6 says, where this recheck read it: the listener of the menu at `3b6e73927`, the listener on the item and the `focusin` listener at `3913f13c9`, and each row of Tab out with no task for Tab. The [probe](probes/modifiers-and-timing.browser.test.ts.txt) reads the modifiers: the head closes the menu after each modified Tab that moves focus out of it, and no row reads that (proof-7) |
| `RD-188`, 2: Tab inside | Met | Its row passes, and fails when every Tab that nobody cancels closes the menu, in the three engines. The [probe](probes/tab-task-edges.browser.test.ts.txt) reads a button in the shadow tree of slotted content, which keeps the menu open, and an `<iframe>` in slotted content, which closes it, in the three engines |
| `RD-188`, 3: no other move | Met | Its six rows pass. The first four fail at `3b6e73927`, and so does the row of Tab out with two presses. The rows with a cancellation fail when the cancellation is read in the menu's `keydown` listener, and when the task reads no cancellation. The row with Ctrl+Alt+Tab fails when every Tab that nobody cancels closes the menu. All in the three engines |
| `RD-188`, 4: the menu's own state | Met | By reading. The listener reads the key's event, its `defaultPrevented` in the task, and `:focus-within` and `:popover-open` of the host. The only reference to the event is the closure of the task's callback, which ends when the callback has run. No field, no listener of focus and no reference to another element is left. The row on listeners outside the host passes. A Tab whose `keydown` a listener on the item stops, and doesn't cancel, leaves the menu open, in the probe |
| `RD-188`, 5: the documentation | Met | The JSDoc and `menu.mdx` don't change, as the plan says, and their sentences on Tab are true at the head |

**`menu.ts`'s comment** says what the task reads and why, and that the popover's light dismiss spares the button that names the menu, as the plan asks. Its clause _"a microtask would run before the browser's move"_ is true in Chromium and WebKit as Playwright drives them. In Firefox a microtask that a listener on the item queues in the `keydown` of Tab already sees the moved focus. That is why the microtask mutation passes every row in Firefox and fails nine in the other two, as `RD-188`'s ruling read with eight rows. No row can read the difference in Firefox, so it isn't a finding.

**`RD-188`'s status sentence** for the second amendment names #841, in the form of the earlier amendments. **The pull request's description** is true. It has what the plan asks: the cost on a script's move with _"except in the task of a Tab pressed in the menu that nobody cancels"_, the cost on a move that the page queued before the check, which it marks as reasoned, and a paragraph after the second recheck that says the note is gone and that the sentence on `focusout` was read at `3998fd234`. Its sentence that Tab into an `<iframe>` in the slotted content closes the menu holds in the three engines.

## Scope

- **`verify`:** run [50501188655](https://github.com/ausginer/material-x/actions/runs/50501188655) is a full run on `94c232093` and passes. The browser and spec files of `tests/menu/`, `tests/select/`, `tests/chip/`, `tests/button/`, `tests/tooltip/` and `tests/search/` pass in its `firefox` and `webkit` jobs, read in their logs. `menu.browser.test.ts` has 86 rows there, of which 2 are skipped.
- **Run in Chromium, unmutated:** the same files, 51 of them: 2651 rows passed, 6 skipped.
- **Mutations repeated in the three engines** ([readings](checks/recheck-3.txt), part 2), on `menu.browser.test.ts`:
  - `3913f13c9`'s `menu.ts` fails the two new rows and no other.
  - The flag of the focus events fails proof-6's row and no other.
  - `3b6e73927`'s `menu.ts` fails 15 rows: the four rows of the second press, the six rows of property 3, five of which r6 says fail there, and five rows of property 1, among them the row of the menu's listener that r6 says fails there.
  - The task closing after every Tab that nobody cancels fails the row of property 2 and the row with Ctrl+Alt+Tab.
  - The cancellation read in the menu's `keydown` listener, and no cancellation read, each fail the two rows that cancel the key.
  - No task for Tab fails ten rows: each row of property 1 and the row of Tab out with two presses.
  - A microtask in place of the task fails nine rows in Chromium and WebKit, and none in Firefox, as said above.
  - No match of `:popover-open` before `hidePopover()` fails no row in any engine. Its only difference that this recheck found is an uncaught `NotSupportedError` from the task when the page removes the `popover` attribute in the `keydown` of Tab, in the three engines ([readings](checks/recheck-3.txt), part 4). The head throws nothing there. No property names that case, so it isn't a finding.
  - The check after the return for a modifier fails no row in any engine (proof-7).
- **Read from the implementer's record and not repeated:** none. The [record](../../menu-second-press-1/checks/implementation.txt) has two mutations in Chromium, and this recheck repeated both.
- **Probes, in slot c, one engine at a time,** at the head in the three engines: [the edges of the task](probes/tab-task-edges.browser.test.ts.txt), and [the modifiers and the timing](probes/modifiers-and-timing.browser.test.ts.txt), also with two mutations. Other slots' tests may have been running on the machine at the same time.
- **What the probes read beyond the rows**, in the three engines: two Tabs in one call of the keyboard, the first to slotted content and the second out, close the menu. Tab out and Shift+Tab back to the button in one call close the menu, and the next two presses open and close it. Tab into an `<iframe>` in slotted content closes the menu in both directions, and `:focus-within` doesn't match there. After the close, Chromium and Firefox move focus to the menu's button, and in WebKit the hidden `<iframe>` keeps focus and the next Tab goes to the `<body>`. That is the popover's hiding, which `RD-188`'s costs name as a close, and not the menu's code.
- **Baselines: none to inspect.** The unit draws nothing new and has no proposal.
- **Not covered:** Safari, as asked; a pen in Firefox and WebKit; assistive technology; a move of focus in a task or an animation frame that the page queued before the check, which is `RD-188`'s named cost and not a defect.

## Findings

### No row reads the Tab check before the return for a modifier: proof-7, tier C

- **Finding:** the `keydown` listener starts the task for Tab before it returns for Alt, Ctrl or Meta. When the task starts after that return, every row of `menu.browser.test.ts` passes in Chromium, Firefox and WebKit. The mutation leaves the menu open behind the focus after a modified Tab that moves focus out of it, in two of the three engines.
- **Current behaviour:** at the head, Alt+Tab from an item moves focus to the button after the menu's button and closes the menu in WebKit, and Shift+Alt+Tab moves it to the menu's button and closes the menu. In Firefox, Meta+Tab moves focus to the button after the menu's button and closes the menu, and Ctrl+Tab takes focus from the window and closes the menu, as `RD-188`'s costs say. In Chromium no modified Tab moves focus, and the menu stays open. With the mutation, the menu stays open in each of the four cases that move focus, and the next press on its button closes it. The source's comment gives Safari's Alt+Tab as the reason for the position, and Safari isn't run.
- **Contract:** `RD-188` property 1: _"That holds in both directions, with any modifier that the browser moves focus with"_. #786 r6 names the witnesses of property 1 and names none for a modifier: the rows press Alt only in Safari, which reports `safari`, and Playwright's WebKit doesn't.
- **Why it is a problem:** a repair could move the check below the return for a modifier and pass every row. The menu would then stay open behind the focus after Alt+Tab in WebKit and Safari, and after Meta+Tab in Firefox. No program behaviour changes today, so it doesn't block. The position predates this remediation: the note of the key had it since the first form, and the earlier reviews didn't mutate it.
- **Evidence** ([readings](checks/recheck-3.txt), parts 2 and 4): the mutation, 84 passed and 2 skipped in each engine. At the head, `closed at after` after Alt+Tab and `closed at b` after Shift+Alt+Tab in WebKit, `closed at after` after Meta+Tab and `closed at body` after Ctrl+Tab in Firefox. With the mutation, `open at after`, `open at b`, `open at after` and `open at body`.
- **Required property:** a row of property 1 fails, in an engine that runs in CI, when a Tab with a modifier that the browser moves focus with doesn't start the menu's check. #786 names the rows, so this is for the architect.

## Next

The architect decides on proof-7. Nothing else is open on #841 at this head.
