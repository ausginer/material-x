# An `mx-dialog` or an `mx-search-view` that a page moves while it is open — plan

**Status: implemented** by #1150, with this [report](implementation-report.md). By the architect on 2026-12-23, for #1045, on `material-x/dialog-moved-1` from `main` at `ef56f995a`. The properties are [`repo:RD-151`](../decisions/RD-151.md) property 14 and [`repo:RD-113`](../decisions/RD-113.md) property 3's last bullet. #1045 has the rows that the repair owes. Where this plan and either differ, they govern. Size: small. No question is open. **Brought up to `main` on 2026-12-26,** at `46b437bc2`: [what changed](#what-changed-on-2026-12-26).

## Readings

In Playwright's Chromium 158, Firefox 159 and WebKit 27.2, on 2026-12-23:

- [`moved-while-open.txt`](checks/moved-while-open.txt), by [this probe](probes/moved-while-open.browser.test.ts.txt): what both elements do at `ef56f995a`, in both layouts.
- [`closes-when-not-modal.txt`](checks/closes-when-not-modal.txt): the same with [this patch](probes/closes-when-not-modal.patch.txt), which closes the dialog at a disconnection unless it is still modal. It meets the property in the three engines, and the rows of both elements pass with it in Chromium. The patch is an example, and on today's `main` it isn't enough ([the next reading](checks/closing-motion.txt)).
- [`layer-moved.txt`](checks/layer-moved.txt), by [this probe](probes/layer-moved.ts): what a move leaves of a dialog in the layer of `repo:RD-159` property 6. `moveBefore()` in Chromium leaves the layer shown and the dialog open. Each other move, and `moveBefore()` in Firefox, hides the layer.
- [`closing-motion.txt`](checks/closing-motion.txt), by [this probe](probes/closing-motion.browser.test.ts.txt), on 2026-12-26: whether a moved element is drawn after it has closed, with `main` at `46b437bc2`. In Chromium, a search view that only closes keeps a box for its exit, and so does either element when an element of the page around it reads the layout during the move. [This patch](probes/closes-when-not-modal-2.patch.txt), which also ends the exit, leaves no box in any case and in any engine. It is an example too.

## Base and order

- **`main` at `46b437bc2` is merged.** It has everything that this repair waited for: the hooks of #1009, the search view's motion (#1102), and the bottom sheet with `useDialogEvents` and `useDialogLayer` in `core/utils/` (#1097).
- **#1141 comes first.** It changes the `close` listener at the end of the search view's constructor, where this repair connects its hook, and property 9 of `RD-113`. The implementer merges `main` once #1141 is there, before the first change. If it isn't there yet, the work can start, and the merge comes before the report.
- **#944 comes later,** and puts `mx-dialog`'s dialog in the layer. Its hook, `useDialogLayer`, closes a dialog whose layer the browser has hidden and keeps one whose layer is still shown, as property 14 asks. So the call of this repair's hook in `mx-dialog` goes then, and property 14 stays, with its rows.
- **#1051 and #1052 don't go with this unit.** Neither needs anything of it, and they are about the keyboard's focus in an open dialog. Together they are a good unit of their own, because both repair what a person with a keyboard finds in `mx-dialog`, and the bottom sheet has the answer to both.
  - **#1051 waits for this unit's merge,** only because it changes the same files: `dialog.ts`, whose `#content` is no longer the slot, `search-view.tpl.html`, and the lists in `dialog.mdx` and `search.mdx`.
  - **#1052 doesn't have to wait.** It changes the forced-colors rule of the dialog's sheet and its spec rows, which this repair doesn't touch.

## Work

One pull request, `Closes #1045`, on this branch.

1. **One hook in `core/utils/`,** which both elements connect (`repo:RD-205` property 4, because their folders differ). It takes the host and its native dialog. When the host is disconnected and the dialog isn't modal any more, it closes the dialog and leaves nothing of its exit running, so that the dialog has no box when the page's call returns. Its name is the implementer's. It isn't part of `useDialogEvents`, which `mx-bottom-sheet` uses too and the search view doesn't: the sheet closes through `useDialogLayer`.
2. **The rows** of #1045, beside each element's own, in `tests/dialog/dialog.browser.test.ts` and `tests/search/search-view.browser.test.ts`.
3. **The documentation** of #1045's property 1: the JSDoc of `dialog.ts` and `search-view.ts`, `dialog.mdx` and `search.mdx`.
4. **A report** in this directory: the failing rows of each change below, `aube exec just size` before and after, and `verify`'s state on the head. Once the pull request has its number, the status sentences of the two amendments.

**Changes that the rows have to catch,** each made alone and restored:

| Change | Rows that fail |
| --- | --- |
| no hook, for each element | that element's _Moved_ and _Removed_ |
| the exit left running after the close | the search view's _Moved_, and both elements' _Moved_ inside an element that reads the layout |
| the dialog closed at every disconnection | _`moveBefore()`_, where the browser keeps the dialog modal |
| the dialog closed only when the host is out of the document | _Moved_, whose host is connected again when the callback runs, and _`moveBefore()`_ in Firefox |
| `open` removed in place of `close()` | the `close` in _Moved_ and _Removed_ |

The change to _only when the host is out of the document_ is expected from how the browser orders the callbacks, and wasn't tried. If _Moved_ passes with it, the report says so.

The browsers differ here, so the unit has a feature proof.

**For `.agents/docs/accessibility.md`,** a documentation unit of its own after the merge, because a feature's pull request doesn't change it: a bullet under _Missing requirements_ of _Dialog_ and of _Search_: _"**A dialog that the page moves or removes while it is open closes, and focus doesn't return to the element that had it.** The page calls `close()` first. `[Docs]`"_, with _search view_ in place of _dialog_ in the second.

## What a page sees

- **A dialog or a search view that the page moves or removes while it is open now closes and fires `close`.** Until now it stayed on the screen without its scrim, the page behind it worked, and nothing was fired. A page that put it back and counted on `open` calls `showModal()` again.
- **`showModal()` works after a move.** It did nothing on the dialog, and threw on the search view.
- **`moveBefore()` in Chrome changes nothing:** the dialog stays open and modal.

## What changed on 2026-12-26

By the architect, on the coordinator's task, after #1009, #1102 and #1097 had merged.

- **The repair needs one thing more.** The search view has had an exit since #1102, and to draw it, it reads its box when it closes. In Chromium that read starts the exit of a view that a page has moved, 0.14 s long, in the page and not in the top layer. The plan's first patch leaves it there. The probe also found the same in `mx-dialog`, on this tree, when an element around it reads the layout. `RD-151` property 14 and `RD-113` property 3 now say that the closing has no motion, and #1045's _Moved_ has a third case.
- **The amendment of `RD-151` is the eighth.** #1097's seventh reached `main` first.
- **_Base and order_ is new.** It said that the unit waits for #1009, that it doesn't need #682 (#1097), whose `useDialogLayer` closed at every disconnection at `808656b80` and had to change before #944, and nothing of #1051 and #1052, which are newer. The hook keeps a dialog whose layer is still shown now.
- **The stopping boundary** named #682, and now names the shared hooks and the sheets.
- **The rest holds:** one hook, the rows, the documentation, and what a page sees. The [probe of 2026-12-23](probes/moved-while-open.browser.test.ts.txt) reads the same with the new patch, but for the search view's ordinary exit.

## Stopping boundary

The implementer stops and returns to the architect if a row needs an engine condition other than the skip where a browser has no `moveBefore()`, if a row of either element has to change, or if the repair needs a change of `useDialogEvents`, `useDialogLayer` or either element's sheet.
