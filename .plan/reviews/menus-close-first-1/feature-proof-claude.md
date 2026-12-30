# PR #1268, menus that close before the page's listeners, and `keepopen`: feature proof

By the reviewer, on the coordinator's task, 2026-12-30.

**Verdict: not accepted yet. Two findings are open for this branch.** proof-1 needs the architect, and proof-3 the implementer. The witnesses of #1170, #1225 and #1242 pass in Chromium, Firefox and WebKit, #1247's two properties hold, and the cases of the earlier designs are gone, but for the one in proof-1.

- **Read at** `d00cd2021`, the head of `material-x/menus-close-first-1` and of #1268, against `main` at `413bec902`.
- **Contract:** [`repo:RD-280`](../../decisions/RD-280.md), #1170 r10, #1225 r3, #1242 r3, #1247 r1, and the [plan](../../menus-close-first-1/menus-close-first-plan.md). The [report](../../menus-close-first-1/menus-close-first-report.md) was read as a claim.

| Finding | Tier | What happens | On `main` | For |
| --- | --- | --- | --- | --- |
| proof-1 | A | A key that the page turns into an item's `click` also edits the field that the menu was opened from | Doesn't happen | Architect |
| proof-2 | A | For a moment after the close, an item keeps the focus when nothing else can take it. In WebKit a key then clicks it again | The same | Architect. Doesn't block |
| proof-3 | B | The new text says that a dialog closes the menu, which is false for `popover="manual"` | Not said | Implementer |
| proof-4 | C | No FAB menu row has a script's `click()` | — | Implementer. Doesn't block |

## Findings

### A key that the page turns into an item's click also edits the field that had the focus

**proof-1, tier A.** It is a regression, and a finding on `RD-280` property 7.

- **Current behavior:** a menu was opened while a text field had the focus. A `keydown` listener of the page calls an item's `click()` at <kbd>Backspace</kbd> or <kbd>Delete</kbd>, as a shortcut, and doesn't cancel the key. The menu closes inside that `keydown` and focuses the field, and the browser then does the key's own action there.
- **Evidence:** the field has `abcd` with the caret in the middle, and has `acd` or `abd` afterwards. It is so in 8 of 8 cases in each engine: an `<input>` and a `<textarea>`, both keys, and a listener on the item or on the document ([cases](checks/cases.txt), C). `mx-text-field` and `contenteditable` lose text too. On `main` the text stays in each engine ([keys](checks/keys-exit-and-tooltip.txt), P).
- **When the page also stops the key at the item,** a letter is typed into the field, and <kbd>Enter</kbd> submits the field's form. A key that the page cancels does nothing more.
- **Contract:** property 7 names the case for <kbd>Enter</kbd> alone and says _"Space and other keys were read without the fault."_ That was read with a button, on which those keys do nothing. The limit has no (d), so the documentation doesn't name it.
- **Why it is a problem:** the person loses text that they didn't mean to change. This is proof-7 of the earlier designs, now in `mx-menu`.
- **How rare:** it needs a menu that opens from a text field and a shortcut of the page that isn't canceled. With a button or a FAB, `Backspace`, `Delete` and a letter do nothing.
- **Required property:** the rest of such a key does nothing at the element that gets the focus, or property 7 names each key that acts there and the documentation tells the page to cancel it. The choice is the architect's.

### An item of a closed menu keeps the focus for a moment

**proof-2, tier A, older than the unit.** It is the implementer's second note, and a finding on `RD-280` property 5.4.

- **Current behavior:** when the menu opened with nothing focused, or its opener is disabled or gone, the item still has the focus after the close.
- **It is shorter than the report says.** The report has it until the closing motion ends, 348 ms. The focus went after 23 ms in Chromium, 19 ms in Firefox and 62 ms in WebKit, while Chromium drew the menu for 375 ms.
- **A key in that time clicks the item again.** In WebKit, a held or a second <kbd>Enter</kbd> gave the item 2 to 5 `click`s in place of one. `main` gave 1 to 5 there. In Chromium it happened once in a while, on both.
- **Does `RD-280` allow it?** Not as written. Property 5.4 says _"No item of a closed menu has the focus."_ Property 5.2 leaves the focus _"as the platform leaves it"_, which is what happens. The two disagree for this moment, and 5.4's row reads only after the motion.
- **Required property:** no item of a closed menu has the focus or gets a key's `click`, or 5.4 names this moment. It outlives the branch if the architect takes the first.

### The menu's page says that a dialog closes a menu that stays open

**proof-3, tier B.**

- **Current behavior:** `menu.mdx`, line 169, says that a dialog that opens in another way, or from an item with `keepopen`, _"closes the menu, and focus is lost after the dialog"_. The JSDoc of `mx-menu`, lines 139 to 142, says that focus is lost then. Neither has a condition.
- **Evidence:** with `popover="manual"` the menu stays open and the item has the focus again after the dialog, in both cases and in the three engines ([cases](checks/cases.txt), G).
- **Why it is a problem:** it is #1247's fault again, in the section _Activation_, and it contradicts _Opening and placement_ of the same page. The advice to call `hidePopover()` closes a menu that the page meant to keep.
- **#1247 itself holds.** Its first property is about _Opening and placement_, and its second about a text that says that a dialog closes the menu.
- **Required property:** each sentence on a dialog is true for the menus that it speaks of.

### No row of the FAB menu has a script's click

**proof-4, tier C.** With the close in a microtask, three FAB menu rows fail in Firefox and none in Chromium or WebKit, where the browser runs a microtask between two listeners of its own `click`. The rows of `mx-menu` catch the change in each engine, and both menus share the code. The behavior is right: a script's `click()` on a FAB menu item closes it first, in the three engines.

## The implementer's two notes

- **`fab-menu.mdx` keeps `focus()` at the dialog's `close` event: allowed.** `RD-280` property 7 gives `hidePopover()` for `mx-menu` alone, and property 7.2 of `RD-196`, which orders this advice, stands. It works in the three engines, for a script's dialog and for an item with `keepopen`. `RD-280` doesn't say what a FAB menu's page does, so the architect may want to add it.
- **An item that keeps the focus: not allowed as written.** See proof-2.

## The cases of the earlier designs

| Case | With this design |
| --- | --- |
| proof-3, proof-6: a held or the next key presses the opener while the menu stays open | Gone. An item with `keepopen` that does nothing, disables, hides or removes itself gives the opener no `click` |
| proof-7: a key of the page's own edits a field | **Comes back in `mx-menu`,** as proof-1 |
| proof-8: a listener that focuses the opener loses that focus | Gone |
| proof-10: the item is disabled, hidden, removed or replaced, and a dialog opens | Gone: the opener has the focus in the listener and after the dialog in 48 of 48 cases in each engine. On `main`, `mx-menu` has it after the dialog in none of its 24 in Chromium |
| proof-11, proof-13: a closed menu stays focusable, or makes a container scroll | Gone |
| proof-12: fullscreen leaves the focus on an unseen item | Gone. From an `mx-menu` item with `keepopen` in WebKit, the focus is on nothing |
| proof-14: a popover that takes the focus late, a second `mx-menu` among them | Gone, in 10 of 10 cases |
| proof-15: the wrong button of `mx-split-button` | Gone, by a press and by <kbd>Enter</kbd> |
| proof-1, 2, 4, 5 and the tooltip's part of the others | They were of code that the tooltip doesn't get. With `close()` first, the anchor has the focus after the dialog in 9 of 9 cases |
| [#1257's stopped proof](../../menus-close-first-1/checks/stopped-proof-1257.md), its one gap among them | Holds: 343 of 343 cases in each engine, in five wrappings, two of them with a closed root ([items](checks/items-that-go.txt)) |

A held <kbd>Enter</kbd> on an ordinary item of `mx-menu` still opens and closes the menu again, as on `main`. That is #1260.

## `keepopen`

It does what property 2 says, in both menus and in the three engines:

- **The API:** the property is `false` by default and reflects the attribute both ways. Both are in the generated manifest and in the React types.
- **A press, <kbd>Enter</kbd>, <kbd>Space</kbd> and `click()`:** the menu stays open and the item gets one `click` each time, twice in a row. Once it is off, the next `click` closes.
- **Every other close works:** <kbd>Escape</kbd>, <kbd>Tab</kbd> out, a press outside, a press on the opener and another item.
- **A dialog, and an item that removes itself,** do what the pages say, and the advice for each works. The one false sentence is proof-3.

## The rows that went or changed

**Each may go.** The table names every row that is gone or changed: I compared the titles with `main`.

- **The rows on the time before the tasks** test a state that no longer exists.
- **The four of #1224 on an item that leaves** have one row in their place. That is enough: an item that leaves an open FAB menu now leaves the focus on nothing, and the held key gives the FAB no `click`.
- **#1224's rule keeps its rows.** Without the rule 7 rows fail in each engine.
- **The row on a `keydown` listener that clicks at <kbd>Enter</kbd>** has no successor. Its case is a named limit.

## Runs

**`verify`** passes on `d00cd2021`, [run 52609621330](https://github.com/ausginer/material-x/actions/runs/52609621330), in Chromium alone, with the visual rows. The unit has no baselines proposal and needs none.

**The affected files,** local, one engine at a time: menu, FAB menu, select, tooltip, split button, assist chip, and the shared files that [suites](checks/suites.txt) and the runner list.

| Engine   | Passed |                            Failed |
| -------- | -----: | --------------------------------: |
| Chromium |   2590 |                                 0 |
| Firefox  |   2298 |                                 0 |
| WebKit   |   2298 | 5, and each passed when run again |

**The five in WebKit are the machine's load, as far as I could read.** Two are timeouts. Three wait for the end or the start of a short motion. The two motion rows failed again only at a load of 67 or more, and passed 5 of 5 on the unit and on `main` at 28 to 38. `main` wasn't read at the high load, and no code of the unit runs in the FAB's opening motion.

**Mutations repeated in the three engines,** each caught in each engine ([output](checks/mutations.txt)):

- close in the bubbling phase, close in a microtask, the item looked up in the slot, any item on the path;
- `keepopen` not read, `disabled` not read, no check that the menu is open;
- no return of focus, focus returned at each close, no walk into shadow trees, the element of an earlier opening kept, the return scrolls, and mine, the return in a microtask;
- no rule for a held key.

**A closed menu that keeps its box** is caught in Chromium and Firefox. In WebKit the run hung twice and gave nothing.

**Read from the implementer's record,** in Chromium: `keepopen` read at the press, and the close at the release of the press.

"No return of focus" and "no walk" fail three more rows in Chromium than elsewhere. #1225 says why: there, WebKit and Firefox return the focus themselves.

## Not checked

- Safari itself, a screen reader, and a real keyboard's repeat.
- An opener inside a closed shadow root. The menu and its items inside one were read.
- The other tests in Firefox and WebKit. The merge queue runs them.
- The five probes on `main` in Firefox and WebKit, but for the keys after the close.
