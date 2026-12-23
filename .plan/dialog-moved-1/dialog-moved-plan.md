# An `mx-dialog` or an `mx-search-view` that a page moves while it is open — plan

**Status: decided, not implemented.** By the architect on 2026-12-23, for #1045, on `material-x/dialog-moved-1` from `main` at `ef56f995a`. The properties are [`repo:RD-151`](../decisions/RD-151.md) property 14 and [`repo:RD-113`](../decisions/RD-113.md) property 3's last bullet. #1045 has the rows that the repair owes. Where this plan and either differ, they govern. Size: small. No question is open.

## Readings

In Playwright's Chromium 158, Firefox 159 and WebKit 27.2, on 2026-12-23:

- [`moved-while-open.txt`](checks/moved-while-open.txt), by [this probe](probes/moved-while-open.browser.test.ts.txt): what both elements do at `ef56f995a`, in both layouts.
- [`closes-when-not-modal.txt`](checks/closes-when-not-modal.txt): the same with [this patch](probes/closes-when-not-modal.patch.txt), which closes the dialog at a disconnection unless it is still modal. It meets the property in the three engines, and the rows of both elements pass with it in Chromium. The patch is an example. It calls `use` in the constructor, which `CONTRIBUTING.md` _Class encapsulation_ doesn't allow.
- [`layer-moved.txt`](checks/layer-moved.txt), by [this probe](probes/layer-moved.ts): what a move leaves of a dialog in the layer of `repo:RD-159` property 6. `moveBefore()` in Chromium leaves the layer shown and the dialog open. Each other move, and `moveBefore()` in Firefox, hides the layer.

## Base and order

- **After #1009.** It moves the `cancel` and `close` of `mx-dialog` into a hook, and the behaviours of the search view into two, in the constructors that this repair adds a hook to. The branch merges `main` once #1009 is there, and the implementation starts from that. At this plan's date #1009 is open and conflicts with `main`.
- **#682 (`material-x/bottom-sheets-1`) isn't needed, and neither waits for the other.** It changes the imports of `dialog.ts`, the one line that connects `useDialogEvents`, and the end of `showModal()`. This repair adds one import and one call, and text to the JSDoc. The one that merges second merges `main` and resolves `dialog.ts` by keeping both.
- **#944 comes later,** and puts `mx-dialog`'s dialog in the layer. Its hook, `useDialogLayer`, then does this for `mx-dialog`, whose call of this repair's hook goes. Property 14 stays, with its rows. At `808656b80` that hook closes at every disconnection, so it has to keep a dialog whose layer is still shown before `mx-dialog` uses it.

## Work

One pull request, `Closes #1045`, on this branch.

1. **One hook in `core/utils/`,** which both elements connect (`repo:RD-205` property 4, because their folders differ). It takes the host and its native dialog, and closes the dialog when the host is disconnected and the dialog isn't modal any more. Its name is the implementer's.
2. **The rows** of #1045, beside each element's own, in `tests/dialog/dialog.browser.test.ts` and `tests/search/search-view.browser.test.ts`.
3. **The documentation** of #1045's property 1: the JSDoc of `dialog.ts` and `search-view.ts`, `dialog.mdx` and `search.mdx`.
4. **A report** in this directory: the failing rows of each change below, `aube exec just size` before and after, and `verify`'s state on the head. Once the pull request has its number, the status sentences of the two amendments.

**Changes that the rows have to catch,** each made alone and restored:

| Change | Rows that fail |
| --- | --- |
| no hook, for each element | that element's _Moved_ and _Removed_ |
| the dialog closed at every disconnection | _`moveBefore()`_, where the browser keeps the dialog modal |
| the dialog closed only when the host is out of the document | _Moved_, whose host is connected again when the callback runs, and _`moveBefore()`_ in Firefox |
| `open` removed in place of `close()` | the `close` in _Moved_ and _Removed_ |

The third change is expected from how the browser orders the callbacks, and wasn't tried. If _Moved_ passes with it, the report says so.

The browsers differ here, so the unit has a feature proof.

**For `.agents/docs/accessibility.md`,** a documentation unit of its own after the merge, because a feature's pull request doesn't change it: a bullet under _Missing requirements_ of _Dialog_ and of _Search_: _"**A dialog that the page moves or removes while it is open closes, and focus doesn't return to the element that had it.** The page calls `close()` first. `[Docs]`"_, with _search view_ in place of _dialog_ in the second.

## What a page sees

- **A dialog or a search view that the page moves or removes while it is open now closes and fires `close`.** Until now it stayed on the screen without its scrim, the page behind it worked, and nothing was fired. A page that put it back and counted on `open` calls `showModal()` again.
- **`showModal()` works after a move.** It did nothing on the dialog, and threw on the search view.
- **`moveBefore()` in Chrome changes nothing:** the dialog stays open and modal.

## Stopping boundary

The implementer stops and returns to the architect if a row needs an engine condition other than the skip where a browser has no `moveBefore()`, if a row of either element has to change, or if the repair needs anything of #682.
