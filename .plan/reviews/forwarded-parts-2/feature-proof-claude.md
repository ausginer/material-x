# Components find what a page's own element passes on: feature proof

**Files read at `e13d683e0`,** the head of `material-x/forwarded-parts-2` (#1175), in slot m. The base is `main` at `58ebc6642`, which is merged in. Written by the reviewer on 2026-12-26, on the coordinator's task.

**Contract:** [#1142](https://github.com/ausginer/material-x/issues/1142) r4, with `repo:RD-126`, `repo:RD-155`, `repo:RD-116` and `repo:RD-146` as the branch amends them.

**Verdict: not accepted yet.** The eight properties hold in Chromium, Firefox and WebKit, except for one case of a closed wrapper (`reviewer-3`). But the change also breaks three things that work on `main`. One of them needs no wrapper.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: an `<svg data-handle>` in a sortable list is no longer a handle | A | the implementer |
| `reviewer-2`: a wrapped tooltip loses its description when the text is plain text that the wrapper passes on | A | the architect: property 4 asks for it |
| `reviewer-3`: Tab skips a whole toolbar when a closed wrapper hides the slot of its first button | A | the architect: repair it, or record the limit |
| `reviewer-4`: no row fails when a child that is defined later isn't found through a closed wrapper | C | the implementer |

## Findings

### An `<svg>` handle stops working: `reviewer-1`, tier A

- **Current behavior.** In `mx-sortable-list`, an item with `<svg slot="lead" data-handle>` has no handle. The `<svg>` gets no role, name or tab stop. A static item becomes the tab stop in its place. The same holds in `trail` and `actions`, and for `mx-list-button-item` ([readings](checks/readings.txt), section 1).
- **On the base it works:** the `<svg>` is a focusable _Reorder_ button, and an arrow key moves the item (section 2). Both readings are the same in the three engines.
- **Cause.** `handleOf` in `useSortable.ts` now takes only an `HTMLElement`. The selector that it replaces took any element.
- **Why it is a problem.** An inline `<svg>` is a usual drag icon, and this page has no wrapper. `repo:RD-146` property 7 and `list.mdx` say "a `data-handle` child", with no limit on its kind. The plan says that a page without wrappers sees no change, and the report names only the order of several handles. No row has an `<svg>` handle, so `verify` passes.
- **Required property.** Each element with `data-handle` that was a handle on the base is one, directly and through a forwarded slot.

### Forwarded plain text no longer describes the button: `reviewer-2`, tier A, on the contract

- **Current behavior.** A page's element has its own button and passes its text on, as in `<my-help>Explains the field</my-help>` with this shadow tree:

  ```html
  <mx-tooltip>
    <button aria-label="Help">?</button>
    <slot slot="supporting-text"></slot>
  </mx-tooltip>
  ```

  The tooltip shows the text, and the button has no description. With `Explains <b>this</b> field`, the description is only "this" (section 3).

- **On the base the button is described** by the whole text, in Chromium's accessibility tree (section 4). The list there is the wrapper's `<slot>`, which is in the button's own tree. In Firefox and WebKit I read the lists, and they change in the same way (sections 5 and 6).
- **It is the same** for `mx-rich-tooltip`, for `mx-icon-button` and `mx-text-field` as the anchor, and for plain text that is the fallback content of a named slot.
- **A second effect of the same cause:** when a wrapper passes plain text on as the anchor, as in `<my-abbr>HTML</my-abbr>`, a hover opened the tooltip on the base and doesn't now. A tooltip with such text of its own never opened.
- **Cause.** The flattened read returns elements, and plain text isn't one.
- **The code follows the contract.** Property 4 says that the text's elements are the ones that reach the slots, "not a forwarded slot", and that an anchor without such an element gets nothing. But the introduction to the properties speaks of "elements and text that reach a slot", and neither `RD-155` property 12 nor the two tooltip pages name this case.
- **Why it is a problem.** A correct wrapper loses its description for a screen reader without any sign of it, and can keep a part that means something else.
- **Required property.** The architect decides. Either such a button keeps the whole text as its description, or the limit is recorded and both tooltip pages say that the forwarded text has to be in an element.

### Tab skips a toolbar in a closed wrapper: `reviewer-3`, tier A

- **Current behavior.** A wrapper with a closed shadow root has `<mx-docked-toolbar><slot name="extra" hidden></slot><slot></slot></mx-docked-toolbar>`, and the page fills both slots. The only tab stop is the button in the hidden slot, which can't take focus. Tab goes past the toolbar. `display: none` on the slot does the same, in the three engines (section 7).
- **On the base Tab reaches the toolbar,** because each button is a tab stop there (section 8). With an open root, the new code is right.
- **In the search view** with a hidden `mx-list` in a closed wrapper, the hidden result is the tab stop too, and Home does nothing. ArrowDown in the field reaches the first visible result (section 1).
- **What it violates.** `RD-126` property 2 counts what reaches a slot "with open and closed shadow roots", and `RD-116` property 1 leaves out an item while an element between it and the slot is hidden.
- **It was reported.** The report says that such a hidden element "isn't seen", but not that Tab then skips the component. No decision or page has the limit.
- **Required property.** A hidden item isn't the tab stop while another item can take focus, also in a closed wrapper. Otherwise `RD-126` property 12 has the limit.

### A child defined later in a closed wrapper has no row: `reviewer-4`, tier C

- **Current behavior.** The code is right: buttons that are defined after the toolbar are found in open and closed wrappers (section 9).
- **What is missing.** With a read by `assignedSlot` in place of the event's path, a closed wrapper never finds them (section 10), and no row fails: 94 rows of the unit in the three engines, and 393 wider ones in Chromium. The rows for closed roots add a child that is already defined, and the `slotchange` finds that one.
- **Required property.** A row fails when a child that is defined after its insertion isn't taken through a closed wrapper. Property 1 names both.

## The four differences from the plan

- **`useRovingTabindex` changed: right and needed.** Without the change, a wrapped toolbar that is built in a hidden part of the page has no tab stop. Both of its mutations fail a row in each engine. What is left is `reviewer-3`.
- **The tooltip reads its text at the connection only when it had some: right.** With a read at every connection, three rows of `tooltip-description` fail, as the report says. I moved a tooltip at random between two wrappers, a nested one, the document and a place outside it. In 960 readings, 23 differ from the expected description, all of one kind: a `<slot>` that was empty in a wrapper and is now in the document isn't in the list. That takes a page that moves the wrapper's tooltip out into the document with its slots, so I don't report it.
- **`followSlottedText.ts`: right.** The option and the badge need the same observer, and nothing in the module goes beyond that.
- **The first of several handles by the order of the slots: acceptable.** `RD-146` doesn't say which one counts, the new order is the one that the user sees, and the report and the description of the pull request name it.

## The removed imports (#1172, part 1)

**No page, story or test gets `mx-icon` or `mx-icon-button` only through the text field,** with one exception that works: the site's spec page uses both, and `chrome.ts`, which every page of the site loads, defines them. I followed the imports of the 54 files that reach `text-field.ts`, with and without the two ([script](probes/imports.mjs.txt)). By the source, `mx-option` stays defined, because `useListbox.ts` imports its class as a value.

## What holds

- **Properties 1, 2, 5 and 7.** I made the same random changes to a component in a wrapper and to one without: ten kinds of parent, in open, closed, doubled and earlier-built wrappers. In 5359 readings of states, tab stops, focus, panels and the field, none differs, in each engine (section 11).
- **Property 3.** Hover, focus, moves between the anchor and the popover, a disabled anchor and a replaced one are the same with and without a wrapper.
- **Property 4,** by its letter, and that nothing is left on an element that is no longer the anchor.
- **Property 6,** also for a snackbar that is built before its insertion.
- **Property 8.** The three pages say what it asks for.
- **The report's mutation counts** that I repeated are right, but for one: without the badge's read at the connection, 2 rows of `badge.browser.test.ts` fail, and not 3.

**Outside the contract,** for the architect: when the wrapper puts the slot inside an element of its own, as in `<div slot="action"><slot></slot></div>`, a snackbar still loses focus after focus has moved between two forwarded buttons there. The base does the same. `RD-126` property 12 has this limit for an item's label only.

## What ran

- **Chromium, unmutated:** `verify`'s [run](https://github.com/ausginer/material-x/actions/runs/52012367547) passed on this head, with the whole suite, the visual rows and the site's rows in its Chromium jobs. Locally I ran the unit's two files and #1138's, 226 rows.
- **Firefox and WebKit, unmutated, locally:** 99 affected files of material-x and core's roving file. In material-x, 6544 rows pass in Firefox and 6510 in WebKit, and core's 202 pass in both. None fails (section 14). `verify` skipped both engines on this head, as it does on a pull request.
- **Mutations repeated in the three engines:** 35, on the unit's files ([list](checks/mutations.txt)). They include all that the report lists, except the full read for each forwarded child. The mutation of document order is split into its checks. For two of the tooltip's and the badge's reads at the connection, the rows that fail are in `tooltip-description` and `badge`, which I ran in the three engines too.
- **Mutations read from the implementer's record:** that one full read.
- **Survivors,** beside `reviewer-4`: the plain read of the tooltip's actions, which changes nothing, as the report says; and, by the source, without a lasting effect: three checks in `useChildren`, because the read after the task corrects the result, and `contains()` at the tooltip's `focusout`, because the next `focusin` does.
- **One count differs between engines.** In WebKit, the badge's row passes without the observer, because WebKit dispatches a `slotchange` when a text node's data changes, and the other two don't (section 13). The option's row covers the module there.
- **Lint, types, sizes and documentation:** `static`, `measurements` and `docs` passed in the same run.
- **Images:** the unit has no baselines proposal, and needs none, because the visual rows pass.
- **Not read:** a screen reader, Safari itself, the description in the trees of Firefox and WebKit, and a held touch outside Chromium. Other sessions used the machine at the same time.
