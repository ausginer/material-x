# Menus that close before the page's listeners

The plan of [#1170](https://github.com/ausginer/material-x/issues/1170), [#1225](https://github.com/ausginer/material-x/issues/1225), [#1242](https://github.com/ausginer/material-x/issues/1242) and [#1247](https://github.com/ausginer/material-x/issues/1247), one unit on `material-x/menus-close-first-1`, from `main` at `3d324fb60`. The decision is [`repo:RD-280`](../decisions/RD-280.md), and its properties are the contract. Each issue has its own required properties and witnesses, and this plan doesn't repeat them.

## State of the plan

**An implementer can start on [what the recheck left](#what-the-recheck-left).** Item 5 of [what the feature proof left](#what-the-feature-proof-left) waits for the merge of #1280's branch. The rest of the work is done, in #1268. Nothing is open for the owner: he answered `RD-280` Q1 on 2026-12-29, and the attribute of property 2 is `keepopen`.

## The approach

- **The close.** One listener for both menus, in the capture phase on the host, that closes the menu at the `click` itself, with no task between.
- **The item.** It is found on the event's path and not in the list of the menu's items, because a listener above the menu can have removed it by then.
- **The return of the focus.** `mx-menu` keeps the element that has the focus at its `beforetoggle` for an opening, and focuses it at its `beforetoggle` for a close when the focus is in the menu. That event comes before the platform hides the popover, in the call that closes it, so the return holds for <kbd>Escape</kbd>, `hidePopover()`, a press and an item's `click` by one rule.
- **`mx-fab-menu`** already gives the focus to its FAB when it closes, so it needs the first two alone, and `useItemClickFocus.ts` goes.

**Why this approach** and why not `relatedTarget`, the menu's own shadow tree, or a repair after the platform's return is in `RD-280`, _Why_ and _Rejected_. The trial that the readings are of is evidence and not a draft: the implementer designs the code, and may argue with this plan.

## The readings

[`checks/readings.md`](checks/readings.md) sums them up, and names each file. In short:

- **The focus returns** to the exact element in 11 of 11 wrappings, for <kbd>Escape</kbd>, `hidePopover()`, <kbd>Enter</kbd>, a press, and a dialog that the item's listener opens. On `main` it is lost after every such dialog, and at every close for an item that the page passes on.
- **The attribute works,** which the trial names `keep-open`: at a press and at a key, twice in a row, with a dialog, and with an item that removes itself.
- **A removed or replaced item** closes the menu, in a listener on it, in a microtask, and in a listener on the document.

**What nobody has read:** Safari itself, a screen reader, a closed shadow root, and a FAB menu whose page stops each repeat of a held <kbd>Space</kbd> (`RD-196` property 7.2's second limit). None of them holds the work up. The implementer reads the last one, and corrects the limit's text by a question to the architect if it is gone.

## The work

1. **`mx-menu`:** `RD-280` properties 1, 2 and 4 to 6.
2. **`mx-fab-menu`:** property 3, and `useItemClickFocus.ts` goes with what serves it alone. #1224's rule for a held key stays as it is, with its rows.
3. **`keepopen`** on `mx-menu-item` and `mx-fab-menu-item`, with its JSDoc and a row for each element.
4. **The documentation.** Each text that says that canceling or stopping a `click` keeps a menu open now says `keepopen`:
   - `menu.mdx`, `menu.ts`, `menu-item.ts`, `fab-menu.mdx`, `fab-menu.ts` and `fab-menu-item.ts`, their code examples included.
   - The limits that `RD-280` property 7 marks with (d), next to _Activation_ in both pages, with what the page does instead.
   - `rich-tooltip.mdx`, under _Focus_, and the JSDoc of `mx-rich-tooltip`: an action that opens a dialog calls `close()` on the tooltip first, with an example, and why.
   - #1247's text, in `menu.mdx` and `menu.ts`.
5. **The rows that state the old contract:**
   - `menu.browser.test.ts`: _should stay open when a listener cancels the click_ and _should stay open when a listener on the item stops the click_ are inverted. _should stay open when a capturing listener on the document stops the click_ stays.
   - `fab-menu.browser.test.ts`: 17 rows fail with the trial, and the [readings](checks/readings.md) name them. The rows of `CANCELS` that expect the FAB menu to stay open are inverted, once for each way. The rows about the time before the tasks of an item's `click` go, because there is no such time, and so do those of that kind that pass with the trial. A row whose property is #1224's rule for a held key, and that used a canceled `click` only to keep the FAB menu open, uses `keepopen`, or another way to the same state. So does the row in which a listener moves the focus while the FAB menu stays open. The report has a table of every row that goes or changes, with the reason.
6. **The rows of #1257,** as the next section says.

**The tests that can fail for this change** are those of `tests/menu`, `tests/fab-menu`, `tests/tooltip`, `tests/button/split-button*` and `tests/select`, because the select shows an `mx-menu`. The trial's result for them is in the readings.

## What the feature proof left

The [feature proof](../reviews/menus-close-first-1/feature-proof-claude.md) of #1268 has four findings. The architect ruled on them on 2026-12-30, and the reasons are in `RD-280`, at the end. #1225 is at revision 4.

1. **proof-2: `RD-280` property 5.4 as amended,** for `mx-menu`. Its witnesses are in #1225. [One condition](probes/closed-menu-keys.patch.txt) was enough in the [readings](checks/after-the-close.txt). It is evidence and not a draft.
2. **proof-1: text alone,** for the fifth limit of property 7. `menu.mdx` and `fab-menu.mdx`, in the list next to _Activation_, and the JSDoc of `mx-menu` and `mx-fab-menu` say three things:
   - A `keydown` listener that calls an item's `click()` cancels the key with `preventDefault()`.
   - Why: the menu closes in that listener, and the key then acts at the element that has the focus.
   - An example of what goes wrong: in `mx-menu`, `Backspace` deletes text in the field that had the focus. In `mx-fab-menu`, `Enter` opens the FAB menu again.
3. **proof-3: each sentence on a dialog is true for the menus that it speaks of.** That is the first item of the list in `menu.mdx`, and the sentences on a dialog under _Activation_ in the JSDoc of `mx-menu`. They speak of a menu with the default `popover="auto"`. With `popover="manual"` the menu stays open, its item has the focus again after the dialog, and the page needs no `hidePopover()`.
4. **proof-4: a row for `mx-fab-menu` with a script's `click()`** on an item: the FAB menu is closed when the item's listener runs. It fails when the close waits for a microtask.
5. **#1280:** its branch merges first. Then merge `main`, and give the two rows that this unit adds to _mx-fab-menu and a dialog_ the limit that #1280 gives the others.
6. **The report** gets the new rows and mutations, and `RD-280`'s amendment its status.

**`fab-menu.mdx` keeps `focus()` at the dialog's `close` event.** `RD-280` property 7 now says so.

**The recheck** is of these parts. The tests that can fail for item 1 are those of `tests/menu` and `tests/select`.

**#1260 stays a unit of its own,** after this one. Item 1 doesn't repair it: there, the menu is open again when the repeat comes.

## What the recheck left

The [recheck](../reviews/menus-close-first-1/recheck-claude.md) of #1268 has one finding, recheck-1. The architect ruled on it on 2026-12-30: the code changes, and the text with it. The reasons are in `RD-280`, at the end. #1170 is at revision 11.

1. **`RD-280` property 9,** for `mx-menu`. Its witnesses are in #1170. [One condition](probes/canceled-key.patch.txt) was enough in the [readings](checks/canceled-key.txt). It is evidence and not a draft.
2. **The text on a `keydown` listener that calls an item's `click()`,** for the fifth limit of property 7. It keeps what it says and becomes true for an item with `keepopen`:
   - `menu.mdx` and the JSDoc of `mx-menu`: with `keepopen` the menu stays open, and a key that isn't canceled activates the item a second time. The listener is on the item, because one on the menu runs after the menu has activated the item.
   - `fab-menu.mdx` and the JSDoc of `mx-fab-menu`: the first of the two alone. There, a cancellation works wherever the listener is.
3. **The report** gets the new rows and mutations, and `RD-280`'s second amendment its status.

**The implementer can do it now.** It doesn't wait for item 5 of the list above, and both go into #1268. `mx-fab-menu` needs no code and no row.

**The recheck** is of these parts. The tests that can fail for item 1 are those of `tests/menu` and `tests/select`.

## Pull request #1257 and #1247

- **#1257 is closed without a merge.** It repairs #1242 on the wait for a cancellation, which this unit removes. Nothing in it was found wrong. Its branch `material-x/removed-item-click-1` stays until this unit's pull request has merged, because the implementer takes from `e9ba01c0a`:
  - The rows for an item that is removed or replaced, and for one that the page passes on. The rows whose `click` is canceled follow the new contract.
  - The way to find the item on the event's path, as far as it fits. [The reviewer's readings](checks/stopped-proof-1257.md) name the one gap: the FAB menu's own hook still looked in the list, and that hook goes.
  - The text of #1247.
- **#1247 joins this unit.** It changes the same paragraphs of `menu.mdx` and `menu.ts`, and its text on `popover="manual"` belongs next to the limit on dialogs. One correction to the text of #1257: it speaks of a menu _without `popover="manual"`_, and that includes `hint`, which a browser that doesn't know it reads as `manual`. The text speaks of the default, `auto`, instead.

## The rule for `CONTRIBUTING.md`

It is project documentation, so it has a pull request of its own, which the owner merges. [`contributing-rule.md`](contributing-rule.md) has the text, its place and the decision that goes with it. This unit doesn't wait for it.

## Not in this unit

- **A held <kbd>Enter</kbd> on an item of `mx-menu`** activates the item about 8 times in 0.9 s, and opens the menu again each time. It is so on `main`, and `keepopen` makes it easier to meet: the item then gets 16 `click`s. It is [#1260](https://github.com/ausginer/material-x/issues/1260), and it is best taken right after this unit.
- **The branch `material-x/kept-focus-1`** isn't continued.
- **Other components that wait for the outcome of an event.** The owner wants no sweep. A case that somebody meets is a finding of its own.

## The implementer's task

> **#1170, #1225, #1242 and #1247, one unit: `mx-menu` and `mx-fab-menu` close before the page's listeners.** Work on `material-x/menus-close-first-1`, which has this plan and `repo:RD-280`. Read both, the four issues at their current revisions, and `checks/readings.md`. The section _The work_ lists what changes. Merge `main` first.
>
> **Done when** each required property of the four issues has a witness that fails without the change, in Chromium, Firefox and WebKit, the five test directories named in the plan pass, the report has the table of rows that went, the status sentences of `RD-280` and of the amendments that it names are up to date, and the pull request is open with the four issues in it.
