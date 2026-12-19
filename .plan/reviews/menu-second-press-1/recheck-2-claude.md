# A second press on a menu's button: second recheck

The reviewer's second recheck of pull request #841. It reads branch `material-x/menu-second-press-1` at **`b1d7fa658ed98fc4cc5feb5967e9677a4e2c4292`** against #786 r5 and [`repo:RD-188`](../../decisions/RD-188.md), with decisions at `52e19b344`. The head changes `RD-188` only in its status sentence. The remediation is `52e19b344..b1d7fa658`, on proof-4 of the [recheck](recheck-claude.md) at `3998fd234`, as the architect's ruling and the plan's section [The work after the recheck](../../menu-second-press-1/menu-second-press-plan.md#the-work-after-the-recheck) ask.

**Verdict: not accepted at this head, for one new finding of tier A that needs the architect's ruling.** The remediation does what the ruling asks. Its listener is the architect's candidate line for line, the two rows of #786 r5 are there, and each of the two mutations that the coordinator names fails its row, and no other row, in Chromium, Firefox and WebKit. proof-4 is closed. The new findings are in cases that the rows don't read. The earlier reviews missed the first one, which `3998fd234` has too:

- **proof-5, tier A, for the architect:** a listener that runs before the menu's own `keydown` listener, on the item that has focus or capturing on the document, moves focus out of the menu in the `keydown` of Tab and doesn't cancel the key. The menu stays open after the Tab. It also keeps the note of that Tab, and the next second press on its button closes the menu and opens it again, which is #786's defect. The three engines agree. With `main`'s `menu.ts` the menu closes at the Tab.
- **proof-6, tier C, doesn't block:** a mutation of the line that the remediation adds to the `focusout` listener fails no row in the three engines, and it closes the menu on a script's move of focus that `RD-188` property 3 says doesn't close it.

## The earlier findings

| Finding | Result | What it rests on |
| --- | --- | --- |
| proof-4: Tab after a listener's move inside the menu | Closed | The row _"should close on Tab after a listener moves focus to the last button of its slotted content"_ passes, and fails with `3998fd234`'s `menu.ts` in the three engines. The row _"should open on a press on its button after a listener moved focus out at Tab, and close on the next"_ passes, and fails in the three engines when the close's task doesn't forget the note. #786 r5 asks for these two rows, with these failures |
| proof-1 to proof-3 | Closed at `3998fd234` | The remediation changes none of their rows or texts |

## The properties

| Property | Result | What it rests on |
| --- | --- | --- |
| #786, 1 and 2 | Met, except after proof-5's case | The rows pass. The remediation changes no row on `main`. After proof-5's case, one second press closes the menu and opens it again |
| `RD-188`, 1: Tab out | **Not whole** | Holds in proof-4's case and with a listener that moves focus out of the menu after the menu's own listener, by the two new rows and the [probe](probes/listener-position.browser.test.ts.txt). Doesn't hold when the listener runs before the menu's (proof-5) |
| `RD-188`, 2: Tab inside | Met | Its row passes. The remediation doesn't change the `focusin` listener |
| `RD-188`, 3: no other move | **Not whole** | The six rows pass, and the probe reads a script's move out in the focus update of a Tab that moved focus inside, which leaves the menu open. In proof-5's case the note of the Tab outlives the Tab, and a later press closes the menu because of it. The line that keeps the window after the Tab's move has no row (proof-6) |
| `RD-188`, 4: the host's events | Met | By reading: the listener reads the key's `eventPhase` and keeps the key's event, and no element |
| `RD-188`, 5: the documentation | Met | The texts don't change, as the plan says. The sentence of `menu.mdx` on Tab isn't true in proof-5's case |

**`menu.ts`'s comments** on `tab` and `leaving` say until when each holds the event, and the comment in the `focusout` listener says what its new condition does. They are true for a listener that runs after the menu's. In proof-5's case `tab` holds the event past the Tab, because no move of focus reaches the host after the dispatch. **`RD-188`'s status sentence** for the amendment of 2026-12-19 names #841, in the form of the amendment of 2026-12-17.

## Scope

- **`verify`:** run [50479127447](https://github.com/ausginer/material-x/actions/runs/50479127447) is a full run on `b1d7fa658` and passes. The browser and spec files of `tests/menu/`, `tests/select/`, `tests/chip/`, `tests/button/`, `tests/tooltip/` and `tests/search/` pass in its `firefox` and `webkit` jobs, read in their logs. `menu.browser.test.ts` has 84 rows there, of which 2 are skipped.
- **Run in Chromium, unmutated:** the browser and spec files of the menu, the select, the chips, the buttons, the tooltips and the search: 39 files, 2284 passed, 6 skipped.
- **Mutations repeated in the three engines** ([readings](checks/recheck-2.txt)): the two that the coordinator names, and one that I doubted. _The note outlives a listener's move out_ fails the row with the listener's move out and the two presses. `3998fd234`'s `menu.ts` fails the row with the listener's move to the last slotted button. Each fails that row alone, in each engine. _focusout keeps the note_ fails no row in any engine (proof-6). In Chromium alone, removing both of the lines that forget the note fails the row with Tab out and two presses, and the row with the listener's move out and two presses.
- **Read from the implementer's record and not repeated:** none. The architect's [readings](../../menu-second-press-1/checks/listener-moves-focus-in.txt) have the same two mutations with the candidate, which is the head's listener.
- **Probe, in slot c, one engine at a time:** [where the listener is, and a move in the focus update of a Tab](probes/listener-position.browser.test.ts.txt), at the head and with _focusout keeps the note_ in the three engines, and with `main`'s `menu.ts` (`634b369b1`, the merge base) and `3998fd234`'s in Chromium. Other slots' tests were running on the machine at the same time.
- **Baselines: none to inspect.** The unit draws nothing new and has no proposal.
- **The pull request's description** is true. As the plan says, it needn't name proof-4's case, because `main` closes the menu there. Its sentence _"A `focusout` that doesn't forget the Tab fails the row with the presses"_ was read at `3998fd234`. At this head it holds for the listener with its close's task, and not for the `focusout` line alone (proof-6).
- **Not covered:** Safari, as asked; a pen in Firefox and WebKit; assistive technology; a listener that moves focus in the `keydown` of Shift+Tab, which takes the same path by reading.

## Findings

### A listener before the menu's moves focus out at Tab and the menu stays open: proof-5, tier A

- **Finding:** a listener of the `keydown` of Tab that runs before the menu's own `keydown` listener moves focus to an element outside the menu, and doesn't cancel the key. The Tab then moves focus on from that element, and the menu stays open. The note of that Tab stays, and it closes the menu on a later move of focus.
- **Current behaviour:** the listener is on the item that has focus (target phase) or on the document's capture. The `focusout` of its move reaches the host before the menu's `keydown` listener has noted the Tab, so it starts no close. The menu's listener then notes the Tab. The Tab moves focus from the outside element to the next one, and no event reaches the host. The `keyup` goes to that element and doesn't reach the host either, so the note stays. In Chromium, Firefox and WebKit, the menu is open after the Tab, and focus is on the button after the one that the listener focused. A press on the menu's button closes it, the next press opens it, and the press after that closes it and opens it again, with focus on its first item. The press's move of focus from the item to the button finds the old note and closes the menu, and the `click` opens it. With the same listener on the menu, after the menu's own, the menu closes at the Tab and every press after it toggles it. With `main`'s `menu.ts` the menu closes at the Tab in Chromium. `3998fd234`'s `menu.ts` does what the head does, so the case predates the remediation, and the feature proof and the recheck missed it.
- **Contract:** `RD-188` property 1: _"When a listener moves focus in the `keydown` of a Tab pressed in the menu and doesn't cancel the key, the menu closes when no element of its flat tree has focus once the Tab has moved it, and stays open when one has, wherever the listener moved the focus."_ Property 3: _"After it, whether it moved focus or not, no later move of focus closes the menu because of it."_ Property 4: _"The menu learns it from the events that reach its host."_ The `keydown` reaches the host here, and the `focusout` of the listener's move does too, before it. #786 r5 property 1: a second press _"closes the menu and the menu doesn't open again."_ `menu.mdx` says that Tab _"that moves focus out of the menu"_ closes it.
- **Why it is a problem:** the menu stays open behind the focus, and then one second press on its button fails the way that #786 reports. A listener on an item, or a page's capturing key handler, that moves focus without cancelling the key is rare, and the tier is by consequence.
- **Evidence** ([readings](checks/recheck-2.txt), part 3): `open at one | open at last | closed at b | open at one | open at one | closed at b`, for the listener on the item and for the document's capture, at the head in the three engines. With `main`'s `menu.ts`, `open at one | closed at last | …`. #786 r5 names no row for a listener before the menu's.
- **What the ruling has to settle:** whether property 1's sentence on a listener covers one that runs before the menu's own listener, with property 4 as it reads, and whether the note of a Tab may outlive the Tab when no move of focus after its dispatch reaches the host.
- **Required property:** the menu's behaviour after the Tab in this case, `RD-188` and `menu.mdx` agree. Whatever the menu does at the Tab, no later move of focus closes it because of that Tab, and the second press on its button closes it and it stays closed. A row reads each case that the ruling keeps, in the three engines.

### The `focusout` listener's new line has no row: proof-6, tier C

- **Finding:** without the line _"if (tab?.eventPhase === Event.NONE) tab = null"_, every row of `menu.browser.test.ts` passes in Chromium, Firefox and WebKit. The mutation changes the menu's behaviour in a case of `RD-188` property 3.
- **Current behaviour:** at the head, Tab moves focus from an item to a button in the slotted content, and a `focusin` listener on the menu, after the menu's own, moves focus out to the element after the menu's button. The menu stays open in the three engines. With the mutation, the `focusout` of that move finds the note of the Tab, which only the close's task forgets now, and the menu closes in the three engines. At `3998fd234`, the row _"should open on a press on its button after Tab moved focus out, and close on the next"_ failed when the `focusout` listener didn't forget the note. At this head the close's task forgets it too, and that row fails only when both lines are removed.
- **Contract:** `RD-188` property 3: _"No other move of focus closes the menu. That covers focus that a press or a script moves to an element outside the menu"_ and _"Tab closes the menu only by the move of focus that it makes."_ #786 r5 says of that row that it _"fails when the `focusout` listener doesn't forget the Tab."_
- **Why it is a problem:** a repair could drop the line and pass every row, and the menu would then close on a script's move in the task of a Tab that moved focus inside it. No program behaviour changes today.
- **Evidence** ([readings](checks/recheck-2.txt), parts 1 and 3): _focusout keeps the note_, 82 passed and 2 skipped in each engine. In the probe, `open at one | open at after | …` at the head and `open at one | closed at after | …` with the mutation, for the `focusin` listener on the menu, in the three engines.
- **Required property:** a row of property 3 fails, in the three engines, when the `focusout` listener doesn't forget the note of a Tab whose `keydown` has been dispatched. #786 names the rows, so this is for the architect.

## Next

The architect rules on proof-5 and proof-6. If the menu changes, the recheck reads the change and its rows in the three engines.
