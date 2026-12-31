# PR #1189, the focus comes back from a dialog through the closed menu or tooltip: second feature proof

**Files were read at:** `63c22eb72`, the head of `material-x/focus-and-state-1` and of PR #1189, in slot l, with `main` at `47bb695bf` merged. Each mutation was made there alone and restored.

**Governing records:** #1170 r7, with [`repo:RD-155`](../../decisions/RD-155.md) (twenty-fifth amendment), [`repo:RD-263`](../../decisions/RD-263.md) (third amendment) and one sentence of [`repo:RD-188`](../../decisions/RD-188.md), read at `3a736662e`. On this branch, only their status sentences and the emphasis marks of one quotation have changed since. The [report](../../focus-and-state-1/implementation-report.md) was read as a claim.

**Verdict: no head is accepted yet.** The witnesses of #1170 pass in the three engines, and proof-6 to proof-9 are closed. Six new findings of tier A are open, and one of tier C.

| Finding | What happens | On `main` |
| --- | --- | --- |
| proof-10 | No focus comes back when the item or the action is gone or disabled by then | The same |
| proof-11 | A closed menu or tooltip stays focusable and exposed to a screen reader, with no dialog open | Doesn't happen |
| proof-12 | In WebKit, fullscreen leaves the focus on an unseen action, which `Enter` presses again | Doesn't happen |
| proof-13 | The unseen box makes a transformed container scroll | Doesn't happen |
| proof-14 | No focus comes back to the menu's opener from a popover that takes the focus late | The same |
| proof-15 | From a menu of `mx-split-button`, the focus comes back to the wrong one of its two buttons | The focus is on nothing |
| proof-16, tier C | Parts of the rules have no row | — |

**proof-11 to proof-13 are regressions,** so they weigh most. proof-10 is one against the form before this one. proof-10, proof-14 and proof-15 need the architect first, because the decisions promise more than this form can do.

## Findings

### No focus comes back when the element that had it is gone, hidden or disabled by then

**proof-10, tier A.** It is also a finding on `RD-155` and `RD-263`, which don't name the case.

- **Current behavior:** the dialog gives the focus back to the item or the action. When that element can't take it, nothing reaches the closed menu or tooltip, and the focus is on `<body>`.
- **Evidence:** the same in the three engines ([readings](checks/feature-proof-2-readings.txt), parts 3, 7, 8 and 13, A and A3). Hiding and a disabled item were read by `Enter` alone, and the rest by a press too:

  | What the page does | Tooltip | Menu |
  | --- | --- | --- |
  | Disables the action or the item in the `click` | Lost | Comes back |
  | Hides it, removes it or puts a new one in its place, in the `click` or while the dialog is open | Lost | Lost |
  | Removes the whole menu while the dialog is open | — | Lost |

- **The form at `7773e6b64` returned the focus** in each of the 24 cases that were read with it, in each engine. The twenty-fifth amendment says that one thing is given up, a press that gives no focus. This is a second one.
- **Requirement:** `RD-263` property 1 and `RD-155` property 8, _"After a modal dialog that opened while an element in the tooltip had the focus, the anchor has the focus."_ No known limit names it.
- **Why it is a problem:** these are ordinary pages. An action disables itself so that a second press does nothing, a "Delete" item goes with its entry, and a framework draws a menu only while it is open.
- **Required property:** the focus is on the opener or the anchor in these cases too, or the two decisions name them as limits and the pages say what to do. That choice is the architect's.

### A closed menu or tooltip stays focusable and exposed, with no dialog open

**proof-11, tier A.** `main` doesn't do this.

- **Current behavior:** the state that keeps the content focusable stays when the part has closed and the focus then goes elsewhere without coming back through it. It lasts until the focus next reaches the part or the part opens.
- **Evidence:** in each case the closed part has a box and a script's `focus()` on its content moves the focus. On `main` it has none and doesn't. Each case was read there too (parts 3, 4, 9 and 14):

  | Case | Menu | Tooltip | Engines |
  | --- | --- | --- | --- |
  | An item or an action opens a popover of the page, and a press outside closes it | Yes | Yes | All three |
  | It opens a popover or a dialog of `show()`, the person moves to a field, and the page closes it | Yes | Yes | All three |
  | The page focuses a field right after `showPopover()`, and `Escape` closes the menu | Yes | — | All three |
  | The page calls `hidePopover()` and focuses a field, and the opener is disabled, or a page's own element passes the items on | Yes | — | All three |
  | `Escape` closes it, and a `keyup` listener focuses a field | With a disabled opener or with items passed on | Yes | Chromium |

- **The browser still exposes it to a screen reader.** After the first case, Chromium exposes the action as a button and the two items as menu items, 2 s later too. WebKit exposes the menu, read only for items that are passed on. After `Escape`, on `main` and with the form at `7773e6b64`, neither exposes anything (parts 7, 8 and 13, AX). Firefox's tree wasn't read.
- **With a disabled opener, the unseen item keeps the focus** that `focus()` gives it.
- **Requirement:** `RD-263` property 3 and `RD-155` property 8, _"In every other state, nothing in a closed tooltip has the focus or can take it"_. The one limit is a dialog that leaves the document without closing. The description of #1189 says the same as the properties.
- **Why it is a problem:** a person who uses a screen reader can come upon a menu that isn't there. No screen reader was read, and neither was whether one can press such an item.
- **Bounds:** `Tab` doesn't reach a menu's items, which have no tab stop. From the field after the tooltip, `Shift+Tab` ends at the same place as on `main`.
- **Required property:** the content of a closed part is focusable only while a dialog or a popover that can still give the focus back is open.

### In WebKit, fullscreen leaves the focus on an unseen action, and `Enter` presses it again

**proof-12, tier A.** `main` doesn't do this.

- **Current behavior:** WebKit also closes a popover without an event when an element goes fullscreen, and no other element takes the focus then. So the closed tooltip keeps its box, its action keeps the focus, and nothing ends the state.
- **Evidence:** the `click` of an action calls `requestFullscreen()` on the page (parts 5 and 6, E):

  | WebKit | At the head | On `main` |
  | --- | --- | --- |
  | The focus | On the action, whose tooltip has opacity 0 | On `<body>` |
  | The next `Enter` | Clicks the action again | Does nothing |
  | `close` | None | One, with #1169's hook alone |

  In Chromium and Firefox the anchor has the focus, and `close` fires once.

- **`mx-menu` has it too** when a listener cancels the item's `click`: the unseen item has the focus, and `Enter` clicks it. After an ordinary `click` the menu has closed itself before, and nothing is wrong.
- **Requirement:** `RD-155` property 8 and `RD-263` property 3, that nothing in a closed part has the focus, and `RD-155` property 6, that `close` fires each time.
- **Why it is a problem:** a "Full screen" action is ordinary, and a second `Enter` presses a button that nobody sees.
- **Required property:** after WebKit has closed the tooltip or the menu for fullscreen, no element in it has the focus or can take it, and the tooltip fires one `close`.
- **Beside it, and the same on `main`:** the menu fires no `beforetoggle` and no `toggle` there either. `menu.mdx` and the JSDoc name a dialog as the only such case.

### The unseen box makes a transformed container scroll

**proof-13, tier A.** `main` doesn't do this.

- **Current behavior:** a closed popover isn't in the top layer any more. When an element around it has a `transform`, the kept box is laid out in that element and counts for its scrollable size.
- **Evidence:** a scroll container of 90 px with `transform` that has nothing to scroll, while the dialog is open (parts 5 and 6, F):

  | Its scrollable height | Chromium | Firefox | WebKit |
  | --------------------- | -------: | ------: | -----: |
  | With a menu           |   144 px |  146 px |  90 px |
  | With a rich tooltip   |   141 px |   90 px |  90 px |

  With a `transform` on an element around the whole page, and the menu in the window's corner, the page grows from 770 to 799 px in Chromium. A container without a `transform` doesn't grow.

- **Requirement:** `RD-155` property 8 and `RD-263` property 1, _"adds nothing to the size by which the page scrolls"_.
- **Why it is a problem:** where scrollbars take room, one appears behind the dialog and moves the content, and goes when the dialog closes. That is reasoned: the size was read, and not the picture.
- **Required property:** the kept box changes the scrollable size of no container.

### The menu's opener doesn't get the focus back from a popover that takes the focus late

**proof-14, tier A.** It is the same on `main`, and also a finding on `RD-263` property 1.

- **Current behavior:** an item opens a popover of the page. When the popover takes the focus only after the menu's `toggle` has fired, the menu has already ended its state. After `Escape`, the focus is on `<body>`.
- **Evidence:** parts 9 to 11 and 14, for `mx-menu` and for items that are passed on:

  | When the popover takes the focus | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | At once | Comes back | Comes back | Comes back |
  | In a frame | Comes back | Comes back | Lost |
  | In its `toggle` listener, or after 50 ms | Lost | Lost | Lost |
  | An `mx-menu`, which focuses its first item at its `toggle` | Lost | Lost | Lost |

  The rich tooltip returns the focus in each of these cases.

- **Requirement:** `RD-263` property 1, _"It also covers a field that a page puts in the menu, a dialog that a script opens with no `click`, and a popover of the page that takes the focus."_
- **Why it is a problem:** an item that opens a second menu of this package loses the person's place.
- **Required property:** the opener has the focus after such a popover too, or property 1 says that it covers only one that takes the focus at once.

### After a dialog from the menu of `mx-split-button`, the wrong button has the focus

**proof-15, tier A.** It is a finding on `RD-263`, whose property 4 orders what the code does.

- **Current behavior:** the trailing button opens the menu. After the dialog, the menu focuses the host, which passes the focus to its first button, the leading one.
- **Evidence:** the same in the three engines, by `Enter` and by a press (part 7, G). On `main` it is on `<body>` (part 13). `Escape` in the menu returns the focus to the trailing button.
- **It isn't new.** The form at `7773e6b64` does the same (part 8), and my [first feature proof](feature-proof-claude.md) said that the focus returns to a split button. It read the host and not the button inside, so that sentence is corrected here.
- **Requirement:** `RD-263` property 1, _"the focus is on the element that had it when the menu opened"_. The first known limit says _"The package's own buttons delegate focus"_, as if that were enough.
- **Why it is a problem:** the leading button is the page's main action, such as "Save". The next `Enter`, meant for the menu's button, would press it.
- **Required property:** the trailing button has the focus, or `RD-263` names the split button as a limit and its page says so.

### Parts of the rules have no row

**proof-16, tier C.** Each change below leaves all rows of #1170 passing in the three engines (part 2):

- **The focus comes back without scrolling.** Both hooks ask for it. The behavior holds at the head, with a dialog and an `mx-dialog` (part 10, N3).
- **The menu's opener is the first element from outside,** and not the last. It differs when the focus leaves an open menu and comes back from another element.
- **A menu or a tooltip that the page moves while the dialog is open** keeps its state. The architect's readings have it.
- **`close()` on a closed tooltip** doesn't end the wait for the dialog.

## What holds

- **The witnesses of #1170 r7:** each has a row, and each row passes in the three engines. That they fail at the commits that #1170 names is read from the implementer's [readings](../../focus-and-state-1/checks/kept-focus-repair.txt), part 1.
- **No focus moves at a `click`, and no key is kept.** proof-6, proof-7 and proof-8 are closed. My probes of the second recheck ran again (part 12). The anchor gets no key, `click` or submit after an action that disables, removes or hides itself, in 36 of 36 cases for each engine. Its text stays in 56 of 56. An anchor or an opener that the page focuses keeps the focus, and no key reaches the opener of a menu that stays open, in 54 of 54.
- **proof-9 is closed,** because the rules that it names are gone.
- **A dialog closed by a press outside it,** with `closedby="any"`, returns the focus in the three engines.
- **The changes beyond the list hold.** `useUnreportedClose` fires one `close` while the dialog is open in WebKit, and its new part is needed there. The three states without a dialog that the implementer found are covered, and each row fails without its part of the code. proof-11 names others.
- **`RD-263` property 4 and `RD-188`:** the menu calls the kept element's `focus()` and reads nothing else of it, adds no listener outside its host, and decides on `Tab` without it. `useMenuKeyboard.ts` is as on `main`.
- **`RD-263` property 5 and the pages:** `menu.mdx`, `rich-tooltip.mdx` and the JSDoc say what #1170 asks, with no word on the focus during a `click`.
- **#1167, #1169 and #1171:** their rows pass, and [the first feature proof](feature-proof-claude.md) proved them. Of their code, only `useUnreportedClose` has changed on this branch since.

## Scope

- **Read:** the diff of the source and the tests against `main`, and the two hooks and `useUnreportedClose` whole.
- **"On `main`"** is this head without the hooks of #1170, and with a closed tooltip that shows when focus reaches it, as `main` has it. #1169's hook stays in it.
- **`verify`** passed on this head, run 52350608836, in Chromium only. Firefox and WebKit are read from my own runs. The suites of the buttons, the chips and the FABs are read from `verify`.
- **Baselines:** the unit has no proposal, and `verify` passes without one. No inspection is owed.
- **Not run again:** the architect's four probes. Their 216 cases are read from the implementer's record.
- **Not covered:** Safari itself, a screen reader, Firefox's accessibility tree and a real fullscreen window. #1203, #1224 and #1225 weren't read.
- **`main` has moved** to `2f1dc80bd` since, and that merge wasn't read.

## Runs

**Unmutated,** with no failure. Expected failures count as passed:

| Files | Engine | Passed | Skipped |
| --- | --- | --: | --: |
| `tests/tooltip`, `tests/menu`, `tests/select`, `tests/dialog`, the search view, forced colors | Chromium | 1437 | 8 |
|  | Firefox | 1346 | 99 |
|  | WebKit | 1331 | 114 |
| Custom states, axe, first paint, reduced motion, the place of a closing part, forwarded children, private properties, the split button | Chromium | 639 | 0 |
|  | Firefox | 453 | 186 |
|  | WebKit | 453 | 186 |

**The mutations.** Each was repeated in the three engines, except where the table has a dash. **None of #1170's and #1169's was read from the implementer's record alone.** The numbers are failing rows, of 21 for the menu, 26 for the tooltips and 4 for the select:

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| Menu: no hook | 7 | 9 | 9 |
| Menu: the element of an earlier opening kept | 1 | 1 | 1 |
| Menu: the element of the last `focusin` | 2 | 2 | 2 |
| Menu: no look at the opener at a close | 1 | 1 | — |
| Menu: no look at the focus at `toggle` | 2 | 2 | 2 |
| Menu: nothing at a removal | 0 | 1 | 1 |
| Menu: the kept box takes presses | 1 | 1 | 1 |
| mine, menu: the state stays when the focus leaves | 1 | 1 | — |
| mine, menu: the last element from outside | 0 | 0 | 0 |
| mine, menu: a removal ends the wait for a dialog too | 0 | 0 | 0 |
| mine, menu: the return scrolls | 0 | 0 | 0 |
| mine, menu: the first `focusin`, also from an item | 0 | 0 | 0 |
| mine, menu: the state also with no element to focus | 0 | 0 | 0 |
| mine, menu: an opening leaves the state | 0 | 0 | 0 |
| Tooltip: no hook | 7 | 10 | 10 |
| Tooltip: its own focus on the anchor not known | 0 | 2 | 1 |
| Tooltip: `close()` forgets nothing | 1 | 1 | 1 |
| Tooltip: no look at the focus at `toggle` | 2 | 2 | 2 |
| Tooltip: only the host is read | 1 | 0 | 0 |
| Tooltip: the look after the `close` event | 1 | 1 | 1 |
| Tooltip: nothing at a removal | 0 | 1 | 1 |
| Tooltip: the kept box takes presses | 1 | 1 | 1 |
| Tooltip: focus in a closed one shows it | 7 | 8 | 8 |
| mine, tooltip: only the popover is read | 1 | 1 | 1 |
| mine, tooltip: `beforetoggle` after the anchor has the focus | 0 | 2 | 1 |
| mine, tooltip: the assigned anchor alone | 1 | 1 | 1 |
| mine, tooltip: `close()` of a closed one forgets too | 0 | 0 | 0 |
| mine, tooltip: a removal ends the wait for a dialog too | 0 | 0 | 0 |
| mine, tooltip: the return scrolls | 0 | 0 | 0 |
| mine, tooltip: an opening leaves the state | 0 | 0 | 0 |
| `useUnreportedClose`: no look at `focusout` | 0 | 0 | 1 |
| `useUnreportedClose`: no hook in the tooltips | 0 | 0 | 3 |
| `useUnreportedClose`: no hook in the select | 0 | 0 | 4 |
| mine: a `focusout` observes without `unobserve()` | 0 | 0 | 1 |
| mine: each `focusout` observes | 1 | 1 | 0 |

- **They agree with the report.** Two counts are higher by one in Firefox and WebKit, without the hook and with focus that shows a closed tooltip: the row on a dialog of `show()` fails too. The report's counts have one row less.
- **The dashes are a loop in WebKit,** which the implementer's readings explain: the rows' helper never returns. I stopped one such run, and didn't start the other.
- **The zeros that differ by engine are explained.** Only WebKit closes a popover without an event. Chromium fires a `focusout` for a removal, and Firefox and WebKit don't.
- **Three zeros of mine are no finding:** the first `focusin` from an item, the state with no element to focus, and an opening that leaves the state. I found no case in which a person sees a difference, by reading the code.
