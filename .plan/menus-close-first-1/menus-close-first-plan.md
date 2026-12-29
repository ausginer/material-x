# Menus that close before the page's listeners

The plan of [#1170](https://github.com/ausginer/material-x/issues/1170), [#1225](https://github.com/ausginer/material-x/issues/1225), [#1242](https://github.com/ausginer/material-x/issues/1242) and [#1247](https://github.com/ausginer/material-x/issues/1247), one unit on `material-x/menus-close-first-1`, from `main` at `3d324fb60`. The decision is [`repo:RD-280`](../decisions/RD-280.md), and its properties are the contract. Each issue has its own required properties and witnesses, and this plan doesn't repeat them.

## State of the plan

**An implementer can start, except for one name.** The owner's answer to `RD-280` Q1 is needed before the attribute of property 2 is written: `keepopen` or `keep-open`. Everything else can be done without it. With the second name, the attribute can't be a trait's, and the implementer says in the report how it is made.

## The approach

- **The close.** One listener for both menus, in the capture phase on the host, that closes the menu at the `click` itself, with no task between.
- **The item.** It is found on the event's path and not in the list of the menu's items, because a listener above the menu can have removed it by then.
- **The return of the focus.** `mx-menu` keeps the element that has the focus at its `beforetoggle` for an opening, and focuses it at its `beforetoggle` for a close when the focus is in the menu. That event comes before the platform hides the popover, in the call that closes it, so the return holds for <kbd>Escape</kbd>, `hidePopover()`, a press and an item's `click` by one rule.
- **`mx-fab-menu`** already gives the focus to its FAB when it closes, so it needs the first two alone, and `useItemClickFocus.ts` goes.

**Why this approach** and why not `relatedTarget`, the menu's own shadow tree, or a repair after the platform's return is in `RD-280`, _Why_ and _Rejected_. The trial that the readings are of is evidence and not a draft: the implementer designs the code, and may argue with this plan.

## The readings

[`checks/readings.md`](checks/readings.md) sums them up, and names each file. In short:

- **The focus returns** to the exact element in 11 of 11 wrappings, for <kbd>Escape</kbd>, `hidePopover()`, <kbd>Enter</kbd>, a press, and a dialog that the item's listener opens. On `main` it is lost after every such dialog, and at every close for an item that the page passes on.
- **`keep-open` works** at a press and at a key, twice in a row, with a dialog, and with an item that removes itself.
- **A removed or replaced item** closes the menu, in a listener on it, in a microtask, and in a listener on the document.

**What nobody has read:** Safari itself, a screen reader, a closed shadow root, and a FAB menu whose page stops each repeat of a held <kbd>Space</kbd> (`RD-196` property 7.2's second limit). None of them holds the work up. The implementer reads the last one, and corrects the limit's text by a question to the architect if it is gone.

## The work

1. **`mx-menu`:** `RD-280` properties 1, 2 and 4 to 6.
2. **`mx-fab-menu`:** property 3, and `useItemClickFocus.ts` goes with what serves it alone. #1224's rule for a held key stays as it is, with its rows.
3. **`keep-open`** on `mx-menu-item` and `mx-fab-menu-item`, with its JSDoc and a row for each element.
4. **The documentation.** Each text that says that canceling or stopping a `click` keeps a menu open now says `keep-open`:
   - `menu.mdx`, `menu.ts`, `menu-item.ts`, `fab-menu.mdx`, `fab-menu.ts` and `fab-menu-item.ts`, their code examples included.
   - The limits that `RD-280` property 7 marks with (d), next to _Activation_ in both pages, with what the page does instead.
   - `rich-tooltip.mdx`, under _Focus_, and the JSDoc of `mx-rich-tooltip`: an action that opens a dialog calls `close()` on the tooltip first, with an example, and why.
   - #1247's text, in `menu.mdx` and `menu.ts`.
5. **The rows that state the old contract:**
   - `menu.browser.test.ts`: _should stay open when a listener cancels the click_ and _should stay open when a listener on the item stops the click_ are inverted. _should stay open when a capturing listener on the document stops the click_ stays.
   - `fab-menu.browser.test.ts`: 17 rows fail with the trial, and the [readings](checks/readings.md) name them. The rows of `CANCELS` that expect the FAB menu to stay open are inverted, once for each way. The rows about the time before the tasks of an item's `click` go, because there is no such time, and so do those of that kind that pass with the trial. A row whose property is #1224's rule for a held key, and that used a canceled `click` only to keep the FAB menu open, uses `keep-open`, or another way to the same state. So does the row in which a listener moves the focus while the FAB menu stays open. The report has a table of every row that goes or changes, with the reason.
6. **The rows of #1257,** as the next section says.

**The tests that can fail for this change** are those of `tests/menu`, `tests/fab-menu`, `tests/tooltip`, `tests/button/split-button*` and `tests/select`, because the select shows an `mx-menu`. The trial's result for them is in the readings.

## Pull request #1257 and #1247

- **#1257 is closed without a merge.** It repairs #1242 on the wait for a cancellation, which this unit removes. Nothing in it was found wrong. Its branch `material-x/removed-item-click-1` stays until this unit's pull request has merged, because the implementer takes from `e9ba01c0a`:
  - The rows for an item that is removed or replaced, and for one that the page passes on. The rows whose `click` is canceled follow the new contract.
  - The way to find the item on the event's path, as far as it fits. [The reviewer's readings](checks/stopped-proof-1257.md) name the one gap: the FAB menu's own hook still looked in the list, and that hook goes.
  - The text of #1247.
- **#1247 joins this unit.** It changes the same paragraphs of `menu.mdx` and `menu.ts`, and its text on `popover="manual"` belongs next to the limit on dialogs. One correction to the text of #1257: it speaks of a menu _without `popover="manual"`_, and that includes `hint`, which a browser that doesn't know it reads as `manual`. The text speaks of the default, `auto`, instead.

## The rule for `CONTRIBUTING.md`

It is project documentation, so it has a pull request of its own, which the owner merges. [`contributing-rule.md`](contributing-rule.md) has the text, its place and the decision that goes with it. This unit doesn't wait for it.

## Not in this unit

- **A held <kbd>Enter</kbd> on an item of `mx-menu`** activates the item about 8 times in 0.9 s, and opens the menu again each time. It is so on `main`, and `keep-open` makes it easier to meet: the item then gets 16 `click`s. It is [#1260](https://github.com/ausginer/material-x/issues/1260), and it is best taken right after this unit.
- **The branch `material-x/kept-focus-1`** isn't continued.
- **Other components that wait for the outcome of an event.** The owner wants no sweep. A case that somebody meets is a finding of its own.

## The implementer's task

> **#1170, #1225, #1242 and #1247, one unit: `mx-menu` and `mx-fab-menu` close before the page's listeners.** Work on `material-x/menus-close-first-1`, which has this plan and `repo:RD-280`. Read both, the four issues at their current revisions, and `checks/readings.md`. The section _The work_ lists what changes. Merge `main` first.
>
> **Done when** each required property of the four issues has a witness that fails without the change, in Chromium, Firefox and WebKit, the five test directories named in the plan pass, the report has the table of rows that went, the status sentences of `RD-280` and of the amendments that it names are up to date, and the pull request is open with the four issues in it.
>
> **The attribute's name** comes from the owner. Until then, do the rest.
