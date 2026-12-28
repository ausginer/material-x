# Components find what a page's own element passes on to them: the report

Contract: [#1142](https://github.com/ausginer/material-x/issues/1142), revision 4, with the [plan](forwarded-parts-plan.md), on the merge of `main` at `8c5457c5d`, and later at `7943425f5`. The [repairs](#the-repairs-after-the-feature-proof) after the [feature proof](../reviews/forwarded-parts-2/feature-proof-claude.md) follow revision 5 of #1142 and the plan's last section, at `df9954dcf`. The implementation adds [#1172](https://github.com/ausginer/material-x/issues/1172)'s part 1, three imports, on the owner's request.

## What a page's author sees

- An `mx-select`, `mx-tabs`, a chip set, a toolbar, a button group, a navigation element, a list or a search view in an element of the page's own works with the options, tabs or items that the page passes on, through any number of wrappers, with open and closed shadow roots.
- A tooltip in such an element describes the page's button, and shows and closes on it as on a button of its own. A text that the page passes to a button of the wrapper's own describes it whole, also when it is in no element. A snackbar there gives focus back when it closes.
- A slot that the wrapper hides takes what it passes on out of the tab stop and the keys, from the start and later.
- A page without such wrappers sees one change: a static list item with several elements with `data-handle` takes the first in the order of its slots, and took the first in document order.
- A page with a text field alone no longer gets `mx-icon` and `mx-icon-button`. A page that uses one of the two and imported only the text field now imports it.

## What the plan didn't foresee

- **`useRovingTabindex` changed.** The plan expected no change. A tab stop counts only while the item and the elements between it and the host are rendered. For an item that a wrapper passes on, the walk never met the host and went on into the page. A wrapped toolbar that was built while an ancestor in the page was hidden, as in a closed dialog, had no tab stop after the page showed it. The walk now goes through the forwarded slots, and stops at the host. It finds these slots from the host's light tree down, because an item's `assignedSlot` is `null` in a wrapper with a closed root. So an element of the wrapper that is hidden between the slot and the host counts with an open and with a closed root.
- **There is a new module,** `core/utils/followSlottedText.ts`. The option and the badge now need the same observer, set again at each `slotchange`, and the module has it once.
- **The tooltip's first read of its text stays at the `slotchange`.** The plan asks for a read at the connection. A tooltip in the page's markup would then describe a text field that isn't defined yet, and write on its host, which three rows of `tooltip-description` forbid. So the connection reads the text again only when it was read before, which is the case of a tooltip that was built early.
- **An element inside the anchor counts as the anchor through the event's path.** That also covers an anchor in the wrapper that shows a page's element, such as `<button><slot></slot></button>`. A click on that element now opens a persistent tooltip.
- **`pointerleave` replaces `pointerout` in the tooltip,** because the browser decides by the tree that it shows and no `contains()` is needed.
- **The first child that announces itself causes a read of the slot.** It joined alone before. The number of reads stays the same for any number of children.
- **`trackSlottedItems` has no host,** so it can't read at the connection. Without `nested`, a component that is built early with a forwarded slot, and then inserted into a wrapper without content, keeps the slot as an item until the next change. No component of the package calls it so.

## Rows

| File | What it has |
| --- | --- |
| [`forwarded-children.browser.test.ts`](../../packages/material-x/tests/forwarded-children.browser.test.ts) | Every parent and its children, the labels, the badge, the handle and `data-large` of a list item, the snackbar's focus, the search view's results, elements built before their insertion, and the number of reads |
| [`tooltip-forwarded.browser.test.ts`](../../packages/material-x/tests/tooltip/tooltip-forwarded.browser.test.ts) | The tooltip by hover, focus, touch, click and Escape, its description of the anchor, and tooltips built before their insertion |
| [`useRovingTabindex.browser.test.ts`](../../packages/core/tests/controllers/useRovingTabindex.browser.test.ts) | The items of `trackSlottedItems`, and the tab stop |

A row for a wrapper runs the same steps on the element with direct children.

## Mutations

In Chromium, at `e13d683e0`, before the repairs, whose mutations are [below](#mutations-of-the-repairs). The rows of the first group are the two new files of material-x and `tooltip-description`, 140 rows. Those of the second are the roving file of core, 202 rows.

| Mutation | Rows that fail |
| --- | --- |
| `useChildren`: the plain read | 14 or more; the reading lists the first 14 |
| `useChildren`: a full read for each forwarded child | 1, of the number of reads |
| `useChildren`: document order for any two children | 1 |
| `useChildren`: `assignedSlot` in place of the event's path | none for a child that is defined later, see the repairs |
| `useSortable`: the plain read of the items | 1 |
| `useSortable`: the plain read of the handle | 2 |
| `ListItemCore`: the plain read of `lead` | 2 |
| `ListItemCore`: no read of `lead` at the connection | 1 |
| `menu/utils.ts`: the plain read of the label | 2 |
| `followSlottedText`: the plain observation | 2 |
| `mx-badge`: the plain read | 2 |
| `mx-badge`: no read at the connection | 2, of `badge.browser.test.ts` |
| tooltip: the plain read of the anchor | 7 or more; the reading lists the first 7 |
| tooltip: the plain read of the text | 6 |
| tooltip: the plain read of the actions | none, see below |
| tooltip: the list with the wrapper's text left in | 2 |
| tooltip: `host.contains()` for the pointer | 1 |
| tooltip: `anchor.contains()` for an event's target | 1 |
| tooltip: no read of the text at the connection | 1 |
| tooltip: every read of the text at the connection | 3 |
| snackbar: `host.contains()` when focus enters | 1 |
| snackbar: `host.contains()` when it closes | 1 |
| `slottedItems`: the plain read | 2 |
| `slottedItems`: a nested forwarded slot is an element | 8 |
| `slottedItems`: the items passed on aren't observed | 1 |
| `slottedItems`: a `<slot>` outside a shadow tree forwards | 1 |
| `useRovingTabindex`: the walk goes past the wrapper | 1 |
| `useRovingTabindex`: the walk leaves out the forwarded slot | 1 |

**The plain read of the tooltip's actions changes nothing that a row can show.** The tooltip asks each action whether it matches `:focus-within`, and a forwarded slot matches it too while an element that it passes on has focus. The flattened read stays, so that every read of the table is the same one.

The first run of the mutations left four more without a failing row. Three rows were added or corrected for them: the announcement of an accepted move, items passed on straight to the host's slot, and a `<slot>` outside a shadow tree. The fourth, the badge's, has its rows in the badge's own file.

## The repairs after the feature proof

- **`reviewer-1`:** a handle is any element with `data-handle`.
- **`reviewer-2`:** the tooltip's list has the forwarded slot that a plain text is assigned to, or that shows it as its fallback content, in place of everything that this slot passes on. The rule for white space is `repo:RD-155` property 7's.
- **`reviewer-3`:** the walk of the tab stop, as above, and the `hidden` attribute of the forwarded slots.
  - **`core/utils/followForwardedSlots.ts` is new.** The toolbars, the chip set, the tabs and the connected group call it. It isn't in `useChildren`, so a parent without a tab stop doesn't have its code.
  - **Without a wrapper it observes nothing.** What is left is one observer for each such parent, and one plain read of the slot at each `slotchange`.
  - **`trackSlottedItems` does the same itself,** for the search view. One walk now finds the items and the forwarded slots, in place of a flattened read and a walk.
- **`reviewer-4`:** a row defines `mx-link-button` after a closed wrapper has passed two on.
- **The snackbar** compares the element that focus comes from with the one that focus left last. The behavior is now a hook, `snackbar/hooks/useFocusReturn.ts`, because it has a state of its own and two listeners.

The new rows are in the three files above. With the source at `df9954dcf`, 10 of core's 217 rows fail, and 40 of the 142 of material-x's two files. All pass with the repairs.

### Mutations of the repairs

In Chromium, one at a time. The numbers are failed rows, of the 217 and the 142. A dash is a package where the mutation wasn't run, because core doesn't have the code.

| Mutation | core | material-x |
| --- | --- | --- |
| tooltip: the list without the slot of a plain text | — | 21 |
| tooltip: the list with the elements beside a plain text | — | 7, one of them for a forwarded anchor |
| tooltip: white space beside an element counts as a text | — | 1 |
| tooltip: a text without a character isn't one | — | 1 |
| tooltip: no fallback content | — | 6 |
| `useRovingTabindex`: `assignedSlot` in the walk | 7 | 10 |
| `useRovingTabindex`: the walk leaves out the forwarded slots | 13 of 212 | 17 |
| `useRovingTabindex`: the slots of one wrapper only | 8 of 212 | 2 |
| `useRovingTabindex`: no slot inside an element that is passed on | 2 | 0 |
| toolbars: no observation of a slot's `hidden` | — | 6 |
| tabs, chip set, connected group: the same, each alone | — | 2 each |
| `followForwardedSlots`: the slots of one wrapper only | — | 2 |
| `followForwardedSlots`: no slot in fallback content | — | 2 |
| `slottedItems`: no observation of a slot's `hidden` | 8 of 212 | 0 |
| `slottedItems`: a forwarded slot passes nothing on | 20 of 212 | 5 |
| `slottedItems`: no fallback content | 2 | 0 |
| `slottedItems`: the items passed on aren't observed | 1 of 212 | 0 |
| `slottedItems`: a `<slot>` outside a shadow tree forwards | 1 | 0 |
| snackbar: the check by its slots' elements | — | 2 |
| `useSortable`: a handle has to be an `HTMLElement` | — | 2 |
| `useChildren`: `assignedSlot` in place of the event's path | — | 1 |

"Of 212" is a run before the last five rows of core were added. Three mutations had no failing row at first, and those rows are for them.

### What ran after the repairs

In Chromium: core's `browser` project, 592 rows, and material-x's `browser` files of the tooltips, the snackbar, the toolbars, the tabs, the chips, the button groups, the lists, the search view, `roving-children`, the `parent-child` files, `forwarded-slots` and `axe`, 2101 rows. None fails, and 6 are skipped. The two new files passed in a run of their own. Format, lint and typecheck of the two packages pass, and the scan for legacy patterns has no finding. Firefox and WebKit weren't run on the repairs.

### Outside the unit

**By the source alone, a snackbar forgets where focus came from when the window loses focus and gets it back.** The `focusin` that follows has no `relatedTarget`, and the snackbar then keeps `null`. `main` does the same. No probe has shown it.

## The three imports of #1172

`text-field.ts` no longer imports `icon-button.ts` and `icon.ts`, and `select.ts` no longer imports `option.ts` for its side effect.

- **`mx-option` stays defined.** A bundle of the built `select.js` alone defines `mx-select` and `mx-option` in Chromium. `useListbox.ts` imports the class.
- **No page depended on the text field for the two elements.** A script followed the imports of every page, story, test and site page that reaches `text-field.ts`, with and without the two. The spec page of the site is the only one that uses both elements without another import in its entry, and the site's chrome defines them on every page. The text fields' stories import `mx-icon` themselves.

## Sizes

`just size`, on `main` at `58ebc6642` and on this branch with the repairs, in Brotli bytes. An element that isn't in the table has the same size. Every budget holds.

| Element                               | Before | After | Change |
| ------------------------------------- | -----: | ----: | -----: |
| `badge/badge`                         |   1629 |  1647 |    +18 |
| `button/split-button`                 |  11678 | 11864 |   +186 |
| `button-group/button-group`           |   4463 |  4520 |    +57 |
| `button-group/connected-button-group` |   5697 |  5901 |   +204 |
| `chip/chip-set`                       |   3817 |  4026 |   +209 |
| `menu/menu`                           |   4876 |  4905 |    +29 |
| `navigation/navigation-bar`           |   1991 |  2042 |    +51 |
| `navigation/navigation-rail`          |   2884 |  2924 |    +40 |
| `list/list-item`                      |   3529 |  3551 |    +22 |
| `list/list-button-item`               |   8079 |  8094 |    +15 |
| `list/list-link-item`                 |   8329 |  8352 |    +23 |
| `list/sortable-list`                  |  10774 | 10814 |    +40 |
| `search/search-view`                  |   5677 |  5834 |   +157 |
| `select/option`                       |   2680 |  2681 |     +1 |
| `select/select`                       |  10116 | 10198 |    +82 |
| `snackbar/snackbar`                   |   2741 |  2768 |    +27 |
| `tabs/tabs`                           |   3708 |  3900 |   +192 |
| `tabs/link-tabs`                      |   3312 |  3524 |   +212 |
| `text-field/multiline-text-field`     |   5907 |  5903 |     −4 |
| `text-field/text-field`               |  12511 |  6117 |  −6394 |
| `toolbar/docked-toolbar`              |   2937 |  3131 |   +194 |
| `toolbar/floating-toolbar`            |   3339 |  3554 |   +215 |
| `tooltip/rich-tooltip`                |   3914 |  4110 |   +196 |
| `tooltip/tooltip`                     |   3175 |  3394 |   +219 |
| `complete`                            |  59874 | 60283 |   +409 |

`text-field/text-field`, which has 6394 bytes less, is #1172's part. The two imports change nothing in `complete`, which has both elements anyway. The repairs are 174 of the bytes in `complete`. The elements with a tab stop pay about 155 to 215 bytes, for the walk through the forwarded slots and what follows their `hidden`. The snackbar and the sortable list are 2 and 10 bytes smaller than before the repairs.

The time of an insertion of 200 to 500 children, and of 20 moves among them, was read on a build of each side, on a loaded machine. The runs of one side differ among themselves by up to two times, and the two sides don't differ by more than that. So there is no figure for a difference.

## The text for `accessibility.md`

The coordinator collects it, for a pull request of project documentation.

Under _Tooltips_, _Missing requirements_:

> - **A tooltip's text in the shadow tree of a page's own element doesn't describe an anchor that the page passes on into it,** because an element can't refer to one of a shadow tree that it isn't in. The element's author passes the text on from the page too, or writes an `aria-description` on the anchor (`repo:RD-155` property 12). `[Docs]`
> - **A tooltip's text that is in no element doesn't describe an anchor that the page passes on together with it,** because an anchor can refer to an element and not to a text. The page puts the text into an element, such as a `<span>` (`repo:RD-155` property 12). `[Docs]`

Under _Tabs_, _Missing requirements_:

> - **In WebKit, a tab in the shadow tree of a page's own element doesn't name a panel that the page passes on.** The element's author gives the panel an `aria-label` (`repo:RD-126` property 12). `[Docs]`

## Checks

- **Chromium, before the repairs:** the whole suite of core, 637 rows. Of material-x, the `node` project, 607 rows; 2236 rows of 21 `spec` files; and the `browser` files of the tooltips, the badge, the snackbar, the select, the tabs, the menu, the search view, the button groups, the chips, the toolbars, the navigation, the lists, the text fields and `core/utils`, 3532 rows. After the last merge of `main`, the search view, the dialog and the two new files again, 527 rows. All pass.
- **Firefox and WebKit, before the repairs:** the two new files, `tooltip-press` and the snackbar's, 149 rows in each engine. All pass.
- Format, lint and typecheck of the two packages, and the root's `fmt-check`.

## Not checked

- **No full run of material-x ended with a verdict.** The machine ran out of memory in both, and most files didn't run. The first showed three rows of `tooltip-description` that the change had broken, which is why the tooltip's first read of its text stays at the `slotchange`. Rows of six files also failed in the two runs without such a cause, most of them by time. Those files passed when they ran again in smaller groups. `verify` runs the whole suite.
- The visual rows, and the site's build and tests. No image is expected to change.
- No assistive technology was used. The descriptions are read from the elements and from Chromium's tree.
- A wrapper with a closed root has rows for the tab stop, the children's announcement, the search view's results and the snackbar, and none for each component.
