# PR #1189, the keys while an element has the focus only for a click: second recheck, of proof-3 to proof-5

**Files were read at:** `d92c3d7e3`, the head of `material-x/focus-and-state-1` and of PR #1189, in slot l. The repair is `ad3617843`, and the two merges of `main` around it are `16f007087`, with #1175, and `ae244d131`. Each mutation was made there alone and restored.

**Governing records:** #1170 r6, [`repo:RD-155`](../../decisions/RD-155.md) with its twenty-first to twenty-fourth amendments, and [`repo:RD-263`](../../decisions/RD-263.md) with its two. The [report](../../focus-and-state-1/implementation-report.md) was read as a claim. The findings are in the [recheck](recheck-claude.md), which has the old numbers of the four amendments.

**Verdict: proof-3, proof-4 and proof-5 are closed. No head is accepted yet,** because three new findings of tier A are open. Each is a case in which this pull request does something that `main` doesn't.

| Finding | Result |
| --- | --- |
| proof-3, a held or a second `Enter` | Closed in the three engines, in the tooltip and the menu |
| proof-4, a `click` that focuses a field in the `action` slot | Closed as `RD-155` property 12 narrows it. The readings are those of `main` |
| proof-5, a listener that stops the `keydown` | Closed in the three engines, and the `passive` listener with it |
| The merge with #1175 | Holds |
| proof-6, new | An action that disables or removes itself leaves the focus on the anchor, and the next `Enter` presses it |
| proof-7, new | `Backspace` or `Delete` that clicks an action deletes text in an anchor that is a field |
| proof-8, new | An action that focuses the anchor itself loses that focus again |
| proof-9, new, tier C | Three parts of the rules have no row |

**proof-6 and proof-8 are as old as the unit.** The feature proof and the first recheck, both mine, missed them. proof-7 comes from the last repair.

## Findings

### An action that disables, removes or hides itself leaves the focus on the anchor, and the next key presses it

**proof-6, tier A.** It is also a finding on `RD-155` and `RD-263`, which don't name the case.

- **Current behavior:** the action's `click` listener sets `disabled` on the action, removes it or hides it, and the tooltip stays open. After the two tasks, the action can't take the focus back. The anchor keeps it, and the tooltip no longer keeps any key from the anchor.
- **Evidence:** a submit button as the anchor, and a `<button>` or an `mx-button` as the action, with a listener of 0 or 50 ms. The results are the same in all 12 combinations and in the three engines ([readings](checks/recheck-2-readings.txt), part 3; [probe](probes/recheck-2-tooltip.browser.test.ts.txt), N1):

  | Key                         | At the head | At `c52e4d715` | On `main` |
  | --------------------------- | ----------- | -------------- | --------- |
  | `Enter` held for 1 s        | 15 submits  | 15 submits     | 0         |
  | `Enter` twice, 300 ms apart | 1 submit    | 1 submit       | 0         |
  | `Enter` once                | 0           | 0              | 0         |

- **`mx-menu` has it too** when a listener cancels the `click` and removes the item, as a list of entries with a "remove" item does. A held `Enter` then clicks the element that opened the menu 15 times and sends its form, with the menu open. A held `Space` clicks it once. On `main` neither does (part 5; [probe](probes/recheck-2-menu.browser.test.ts.txt), P1). An item that disables itself doesn't have it, because it still takes focus.
- **Requirement:** `RD-155` property 8, _"focus goes back to the element in the action that had it"_, and its rule that no key acts at the anchor, _"for its repeats"_ too. `RD-263` property 2, _"no repeat of the key and no other key acts at the element that opened the menu"_. None of the known limits is this case.
- **Why it is a problem:** a page disables a button in its `click` listener so that a second press does nothing. Here that second press sends another form.
- **Bounds:** on `main` the focus is on nothing afterwards. The anchor may be the better place for it. What fails is that a repeat, or a second press meant for the action, acts there.
- **Required property:** a key held since the `click` doesn't act at the anchor, or at the menu's opener, while the surface stays open, also when the action or the item can't take the focus back. Where the focus belongs then, and what a second press does, is the architect's to say.

### `Backspace` or `Delete` that clicks an action deletes text in an anchor that is a field

**proof-7, tier A.** It is also a finding on `RD-155`, whose reason in the twenty-fourth amendment is wrong for this case.

- **Current behavior:** a `keydown` listener clicks an action of the page's own at `Backspace` or `Delete` and doesn't cancel the key. The `keydown` goes to the action, so the tooltip lets it through. The browser then edits whatever has the focus by the end of the dispatch, and that is the anchor.
- **Evidence:** one press, in the three engines, with the listener on the action or a capture listener on the document (part 3, N2). The text is `abc`, with the caret before `c` in the first two:

  | Anchor                              | `Backspace` leaves | `Delete` leaves |
  | ----------------------------------- | ------------------ | --------------- |
  | `<input>`, `<textarea>`             | `ac`               | `ab`            |
  | An editable element                 | `abc`              | `bc`            |
  | `mx-text-field`, Chromium           | nothing            | nothing         |
  | `mx-text-field`, Firefox and WebKit | `ab`               | `abc`           |

  At `c52e4d715` and on `main` the text stays `abc` in each case.

- **Requirement:** property 8, which holds _"for the rest of the key that clicked the action"_, _"wherever the page's listener that clicks the action is and whatever it does with the event"_.
- **The wrong reason:** the twenty-fourth amendment calls the anchor _"the one place where the key does harm"_. The harm here comes from a `keydown` that never goes to the anchor.
- **Bounds:** it needs an action of the page's own, a listener for one of these two keys that doesn't cancel it, and a field as the anchor. I know no page that does it. `Enter`, `Space`, `a`, `ArrowLeft` and `Tab` change no text. Shortcuts with `Ctrl`, such as cut and paste, weren't read.
- **Required property:** the key that clicks an action changes no text in the anchor, or `RD-155` names the case as a limit. That choice is the architect's.

### An action that focuses the anchor itself loses that focus again

**proof-8, tier A.** It is also a finding on `RD-155` and `RD-263`.

- **Current behavior:** the action's `click` listener calls `focus()` on the anchor, as a "Correct it" action in a tooltip around a field does. The tooltip stays open. Two tasks later the tooltip gives the focus back to the action. What the person types next is lost.
- **Evidence:** `Enter` on the action, then `x` and `y`, in the three engines (part 3, N4):

  | The listener focuses the anchor | At the head | On `main` |
  | --- | --- | --- |
  | itself | The action has the focus, and the field gets nothing | The field has the focus, and gets `x` and `y` |
  | in a task of its own | The same | The field has the focus |

  With a listener that takes 150 ms, `c52e4d715` still gave the field the `x` in most of these cases. The new rule drops it.

- **`mx-menu` has it too,** when a listener cancels the `click` and focuses the element that opened the menu: the item takes the focus back. It holds for `Enter` when the listener does it itself, and for a press in both cases (part 5, P2). For `Enter` with a task, the focus stays, and the unit has a row for that.
- **Requirement:** `RD-155` property 8, _"An element that a listener has focused meanwhile keeps it."_ `RD-263` property 2, _"When a listener has moved focus to another element, that element keeps it."_
- **Why it is a problem:** to send a person to the field that the tooltip is about is an ordinary use of an action, and it works on `main`. The page sees its own `focus()` undone, and nothing in the documentation says so beyond _"the action has the focus again"_.
- **Required property:** an anchor, or a menu's opener, that the page focuses in the `click` keeps the focus, and gets the keys that follow. If the architect accepts the behavior instead, both decisions name it as a limit and the pages say what to do.

### Three parts of the rules have no row

**proof-9, tier C.** Each change below leaves all rows of #1170 passing in the three engines (part 2):

- **A `keyup` that goes to the anchor isn't kept.** Property 8 names `keyup`. An anchor of the page's own that acts at `keyup` would get it.
- **A repeat after a close counts as a new press.** Property 8 ends the time early only for a new key, and the _Why_ says _"A repeat isn't a new press."_
- **The menu doesn't forget the last `click` that reached it.** A stopped `click` in a later opening would then not give the focus back at once.

The code does all three. The consequences are reasoned from it and not read.

## What holds

**proof-3, proof-4 and proof-5,** with the probes that found them, in the three engines (part 6):

- **A held `Enter` or `Space`, and a second `Enter` after 120 ms,** give the anchor no `click`, no submit and no character, with listeners of 0 to 200 ms.
- **One key, by four kinds of listener and with eight anchors:** the anchor gets nothing in 88 of 88 cases for each engine.
- **A `click` that focuses a field in the `action` slot** has the same result as on `main` for `Enter`, `Space` and a letter. The limit of property 12 describes it.
- **The architect's probe,** K1 and K2: no key event, no `click` and no submit at the anchor in 66 cases for each engine.

**What the repair must not break** (part 6):

- **A character typed after the `click`** reaches the field that the `click` focused, in the slot and outside. The one exception is a page's own `<div>` with `Enter` and a field in the slot, which is property 12's limit and is the same on `main`.
- **`Escape`** closes the tooltip once and leaves the focus on the anchor, also when a listener clicks the action at `Escape`. That was a cost of the last form, and it is gone.
- **The anchor's own keys** click it, type into it or send its form, and `Tab` and `Shift+Tab` leave the action for the next and the previous element. `mx-tooltip` acts on none of these keys.
- **A dialog that the `click` opens** gives the focus back to the anchor when it closes, for `Enter` and `Space` and at once or in a task.

**One thing changed back.** When a page's own `<div>` opens the dialog at once, the same `Enter` presses the dialog's first button again, in the three engines. The last form prevented it. It is the behavior of `main`, and property 12's second limit names it, so it isn't a finding.

**The menu.** With a `click` that is canceled or stopped in eight ways, on the item, the menu, the document or the window, a held `Enter` or `Space` clicks the item at each repeat and never the opener. That is 48 cases for each engine, half of them with items that a page's own element passes on.

## The merge with #1175

**It holds.** The hook on the `click` and `useTooltipBehavior` now find the same anchor and the same actions.

- **With an open or a closed wrapper, alone or one in another,** and four anchors, the anchor is never clicked and its form never sent, in 96 cases for each engine. `Escape` closes the tooltip, and a character after a close reaches the field (part 4).
- **The six new rows are needed.** All six fail without the hook. With only assigned anchors, three of them fail, and with only assigned actions, one, in the three engines.
- **The two merges have no conflict** in `packages/`.
- **The new numbers of `RD-155`'s amendments** agree in the decision, `RD-263`, the report and the work list. The twenty-first amendment says which records keep the old ones.

## The third text for `accessibility.md`

**I agree that it is too wide, and in one case more than the report says.** The text is _"A key that clicks an action does nothing at the anchor"_. Property 12 names two cases in which it does something there, and both were read in the three engines (part 7):

- a key that is still held after its `click` has closed the tooltip: 15 clicks of the anchor (K4);
- `Enter` whose `click` focuses a field in the slot, when the anchor is the form's submit button: 1 click (K7).

proof-6 and proof-7 are two more while they are open. **Required property:** the text claims no more than property 8, whose rule holds while the anchor has the focus only for that `click`. The report's _"in one case"_ is then to be corrected too.

## Scope

- **Read:** the diff of `ad3617843`, the two merges as far as they touch the tooltips and the menu, and the two hooks whole. What else `main` brought has its own reviews.
- **`verify`** passed on this head, run 52279975320, in Chromium only. Firefox and WebKit are read from my own runs.
- **Baselines:** the unit has no proposal, and the repair changes nothing that a row draws. No inspection is owed.
- **Not covered:** Safari itself, a screen reader, a real keyboard, an on-screen keyboard and text composition. #1203 wasn't read again.

## Runs

**The affected files, unmutated.** The numbers are those of the report:

| Files | Engine | Passed | Failed | Skipped |
| --- | --- | --: | --: | --: |
| `tests/tooltip`, `tests/menu` | Chromium | 615 | 0 | 4 |
| `tests/tooltip`, `tests/menu` | Firefox | 560 | 0 | 59 |
| `tests/tooltip`, `tests/menu` | WebKit | 558, 2 of them expected failures | 0 | 61 |
| `tests/select`, `tests/dialog` | Chromium | 709 | 0 | 4 |
| `tests/select`, `tests/dialog` | Firefox | 677 | 0 | 36 |
| `tests/select`, `tests/dialog` | WebKit | 668 | 0 | 45 |

**The mutations.** Each was repeated in the three engines, and **none was read from the implementer's record alone.** The number of failing rows is the same in the three engines for each.

| Change | Failing rows |
| --- | --: |
| The hook as at `c52e4d715` | 6 of 26 |
| No hook in the rich tooltip | 10 of 26, and 6 of 6 in `tooltip-forwarded.browser.test.ts` |
| No key kept from the anchor | 9 of 26 |
| `Escape` kept too | 1 |
| The key canceled and not stopped | 1 |
| The key stopped and not canceled | 8 |
| A new press after the close kept too | 1 |
| A new press while the tooltip is open let through | 3 |
| Every key in the tooltip kept | 1 |
| The time never ends | 1 |
| Only the assigned actions, or only the assigned anchor | 1 and 3 of 6 |
| mine: `keydown` alone kept | 6 |
| mine: the listeners in the bubble phase | 1 |
| mine: `keyup` not kept | 0, proof-9 |
| mine: a repeat after the close taken for a new press | 0, proof-9 |
| Menu: no return after a key's `click` | 3 of 14 |
| Menu: a stopped `click` not seen, or a canceled one | 1 and 2 |
| Menu: the focus back at once after each `click` of a key | 1 |
| Menu: the task gives it back a second time | 1 |
| mine, menu: it moves no focus | 6 |
| mine, menu: the last `click` never forgotten | 0, proof-9 |
| mine, menu: no look at whether it is open | 0 |

- **They agree with the report** for each change that it names.
- **The last zero is explained** in the feature proof: after an ordinary `click` that closes the menu, the focus moves the same way without that look.
