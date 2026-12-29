# `mx-dialog`'s fade in every browser — plan

**Status: implemented** by #1259, with this [report](implementation-report.md). By the architect on 2026-12-29, for #944, on `material-x/dialog-exit-1` from `main` at `3d324fb60`. The properties are [`repo:RD-151`](../decisions/RD-151.md) properties 2, 8 and 11, as its tenth amendment states them, with properties 4, 5 and 14, and [`repo:RD-159`](../decisions/RD-159.md) property 6. #944 has the witnesses. Where this plan and either of them differ, they govern. No question is open, and none is the owner's: he allowed the layer for `mx-dialog` on 2026-12-22, with both of its limits (`RD-159` property 6).

**The repair applies a solution that the package already has.** `core/utils/useDialogLayer.ts` and the layer's styles in `core/styles/dialog-layer/` hold the closing of `mx-bottom-sheet` (#1097) and of `mx-side-sheet` (#1164) on `main`, in the three engines. On `material-x/date-pickers-1` (#1178), `mx-modal-date-picker` holds the closing of a centered modal dialog in the same layer, as the basic `mx-dialog` is. So the plan has no prototype and no new probe, and it asks for no new mechanism: `mx-dialog` connects the hook and the layer's styles, and keeps everything else.

## Readings

All in Playwright's Chromium 158, Firefox 159 and WebKit 27.2, and committed with the units that made them:

- [`bottom-sheets-1/checks/exit.txt`](../bottom-sheets-1/checks/exit.txt): the cause. `mx-dialog` fades for 146 ms in Chromium, and has no box in the frame of the close in Firefox and WebKit, where `overlay` isn't supported and `display` isn't transitioned on the closing dialog.
- [`side-sheets-1/checks/closing-order.txt`](../side-sheets-1/checks/closing-order.txt): a closed dialog shown again as a popover covers what was opened over it, and a dialog in a layer that is shown from the opening to the end of the motion doesn't, with the native events, focus and inertness.
- [`side-sheets-1/checks/held-exit.txt`](../side-sheets-1/checks/held-exit.txt): a closing held without a popover loses its scrim and goes under a positioned element of the page in Firefox and WebKit.
- [`bottom-sheets-1/checks/layer-costs.txt`](../bottom-sheets-1/checks/layer-costs.txt) and [`bottom-sheets-1/checks/layer-press.txt`](../bottom-sheets-1/checks/layer-press.txt): the scrim's color with `--md-sys-color-scrim`, the opening inside another popover's change, and a layer that takes no press.
- [`dialog-moved-1/checks/layer-moved.txt`](../dialog-moved-1/checks/layer-moved.txt): `moveBefore()` in Chromium leaves the layer shown and the dialog open, and each other move hides the layer. #1045's plan foresaw that `useDialogLayer` takes over property 14 for `mx-dialog` with this repair, and that its rows stay.

The rows of the hook (`tests/core/utils/useDialogLayer.browser.test.ts`) and the sheets' rows of their closing (B16 to B18, S13, S14, S18 and S19) run in the three engines in the merge queue, so the mechanism's engine behavior is read there.

## The design

`mx-dialog` keeps its template inside the `<dialog>`, its methods, its events, its focus and its sheet, and adds the layer. What follows is what the repair has to get right. How is the implementer's.

- **The layer.** The template's only root element is the layer of `RD-159` property 6, with the `<dialog>` in it, and the element takes the layer's styles. The `<dialog>` keeps the class `host`, the part `impl` and its attributes.
- **The dialog's place in every state.** The hook keeps a closed dialog drawn in the layer until its fade ends, and the layer has no size. A closed dialog loses the browser's styles of `:modal`, such as its fixed position and its size limits, so the element's sheet gives the dialog its place, its `display` and its size limits in every state. The basic dialog stays centered, and a page's `inset` and `margin` on `::part(impl)` place it as before. The full-screen dialog still fills the window. The date picker's sheet does this for its centered dialog.
- **The scrim.** The layer's backdrop draws it, from the layer's tokens, which already hold `mx-dialog`'s literal and its fade. The dialog's own backdrop is transparent, and still takes the click of `closedby="any"`. In the full-screen layout the layer's backdrop is transparent too (`RD-151` property 8). One copy of the literal and of the scrim's motion stays, in `core/styles/dialog-layer/` (`repo:RD-205` property 4).
- **The opening.** `showModal()` keeps its guard for an open dialog, and opens through the hook, which throws before it changes anything. So the reset of `returnValue` comes after the hook, as in `mx-bottom-sheet`: a refused opening leaves the last value. The initial focus stays `focusDialog`'s (`RD-151` property 5).
- **A move or a removal.** The hook closes the dialog when the browser hides the layer, and keeps it where the browser keeps the layer shown. That is `RD-151` property 14, so `mx-dialog` no longer needs `useCloseOnRemoval`, which stays for the search view. Property 14's rows stay as they are.
- **The shared code changes in one place,** which the feature proof found: [After the feature proof](#after-the-feature-proof). Nothing else of the hook or of the layer's styles should need a change for this element. If something does, see [Stopping boundary](#stopping-boundary).

## Rows

The witnesses are #944's. In `packages/material-x/tests/dialog/`:

- **`dialog-motion.browser.test.ts`** gets #944's rows for `RD-151` property 11, in both layouts where the witness says so, with no engine condition. The rows of D18 that `CSS.supports('overlay', 'auto')` decides go: the one that expects transitions of `display` and `overlay`, the one that expects the dialog to leave at once, and the exit row that runs only where `overlay` is supported. The opening's row reads the fade of the dialog and of the layer's backdrop. The reduced-motion row reads the same durations as before, without the discrete properties.
- **`dialog.spec.browser.test.ts`** gets #944's row for `--md-sys-color-scrim`. Its two scrim rows, D5 and the full-screen layout's _no visible backdrop_, read the layer's backdrop in place of the dialog's, and assert what they assert today.
- **`dialog.browser.test.ts`** gets #944's row for an opening in another popover's `beforetoggle`. It reads the error, `open`, `returnValue` as the last close left it, and a dialog with no box, and then opens the dialog in the popover's `toggle`. The scrim row of D14 reads the layer's backdrop. Every other row of the file passes unchanged, D13, D14, D17, D20 and property 14's included.
- **The package's lists** that read the dialog, such as `tests/reduced-motion.browser.test.ts` and `tests/core/hidden.browser.test.ts`, pass. Where one reads the dialog's backdrop, it reads the layer's.

**Changes that the rows have to catch,** each made alone and restored. The report gives the rows that fail for each.

| Change | Rows that fail |
| --- | --- |
| the exit left to transitions of `display` and `overlay`, as at `3d324fb60` | the fade rows, in Firefox and WebKit, which run that file only |
| the layer hidden at the close, and not at the end of the fade | the fade rows' cover and scrim |
| the closed dialog shown again as a popover, in place of the layer | the rows of what was opened over the dialog |
| the closed dialog without its place, so that it takes the layer's | the fade rows' box |
| the dialog not made inert at the close | the row of a close that isn't delayed |
| the full-screen layout's layer backdrop left at the scrim's color | the full-screen layout's scrim row |
| the scrim's color written as a literal | the row for `--md-sys-color-scrim` |
| `returnValue` reset before the hook's opening | the `beforetoggle` row |
| `showModal()` during the fade by the native method alone, without the hook | the row of an opening during the fade |
| `useCloseOnRemoval` kept beside the hook | none expected. The report says whether property 14's rows tell the two apart |

**Engines.** Closing, the top layer and a move differ between engines, so the unit has a feature proof in the three engines. The implementer runs Chromium, and runs Firefox and WebKit only for the first change of the table, in `dialog-motion.browser.test.ts` alone ([rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)).

**Visual rows.** The layer draws nothing of its own, and the scrim has the same color, so no screenshot should change. A changed one is a [stopping](#stopping-boundary) case, and the pull request doesn't get `record-baselines` unless the architect agrees.

## Documentation

With the feature, in `dialog.ts`'s JSDoc and `dialog.mdx`, in the words that `mx-bottom-sheet` uses for the same things:

- the closing: the dialog closes at once, with its `close` event and the return of focus, then fades out under what was opened over it, and takes no press or focus meanwhile;
- the first limit: `showModal()` throws an `InvalidStateError` while another popover, such as a menu, is opening or closing, so a page calls it from that popover's `toggle` listener and not from its `beforetoggle`;
- the second limit: `--md-sys-color-scrim` on the dialog or on an ancestor changes the scrim's color, and `::part(impl)::backdrop` doesn't reach the scrim.

The site's page of the dialogs has none of these texts, and doesn't change.

## Work

One pull request, `Closes #944`, on this branch, in `packages/material-x`:

1. **`mx-dialog` in the layer:** `dialog.tpl.html`, `dialog.ts` and `styles/`, with the existing rows passing, as [Rows](#rows) adjusts them.
2. **#944's rows,** and the changes of the table.
3. **The documentation** above.
4. **A report** in this directory: the rows that fail for each change of the table, the size reading, and `verify`'s state on the head. Once the pull request has its number, the status sentences of `RD-151`'s tenth amendment, and of `RD-159`'s amendments of 2026-12-22 and 2026-12-23 for `mx-dialog`.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for the dialog's entry and for `complete`, before and after, by composition (`CONTRIBUTING.md` §15), from `aube exec just size`. `mx-dialog` read 3832 B and added 1139 B to `complete` (`RD-197`'s plan). The hook and the layer's styles are shared with the sheets, so `complete` should change little, and the entry grows by the hook, less `useCloseOnRemoval`. An entry that grows by more than 2 KB, or a `complete` that grows by more than 300 B, returns to the architect with the composition of the entry. These are estimates, and not readings.

## Base and order

- **`main` at `3d324fb60`** has the sheets, the FAB menu, #1045's repair (#1150) and #1051 and #1052's (#1196).
- **#1178, the modal date picker,** isn't on `main`. It uses the hook and the layer's styles as `main` has them, and changes neither, nor any file of `mx-dialog`, read at `37974d032`. Both units may add to the package's lists of elements, so whichever merges second merges `main` and runs the dialog's, the picker's and the hook's rows. The picker's own rows of its closing (DP-48) are #944's witness for the date picker when it is on `main`.
- **#1244** changes `focusDialog` for the sheets that slide in, and adds a row to `dialog.browser.test.ts` that reads `mx-dialog`'s opening unchanged: a long text in a slotted `<textarea>` scrolls to its caret. Whichever merges second merges `main`. The dialog's opening focus stays as `RD-151` property 5 says, and #1244's row passes.
- **The time pickers** aren't started. Their dialog opens and closes as `mx-dialog` does (`repo:RD-219` property 10, on `material-x/time-pickers-1`), so their plan reads `RD-151` properties 2 and 11 as this amendment states them.
- **`mx-search-view`** has its own exit and decision (`repo:RD-113`), and isn't in this unit. Neither are the snackbar and the tooltips, whose limits #944 keeps.

## What a page and its users see

- **In Firefox and Safari, a dialog fades out for 138 ms,** as it does in Chrome. Meanwhile it is drawn but takes no press and no focus, and what was opened over it stays over it. Nothing else changes for a user.
- **`showModal()` throws an `InvalidStateError` in another popover's `beforetoggle` listener,** in every browser. It didn't before. The page calls it from `toggle`.
- **`::part(impl)::backdrop` no longer styles the scrim,** and `--md-sys-color-scrim` does. No documentation of `mx-dialog` offered the first.
- **A page that removes the dialog in its `close` listener cuts the fade,** in every browser, as it does today in Chrome. A framework that renders the dialog only while it is open does that. No event tells the end of the fade, and none is planned here.
- **`::part(impl)` is still the dialog,** and assistive technologies see only the dialog.

## After the feature proof

On 2026-12-29 the [feature proof](../reviews/dialog-exit-1/feature-proof-claude.md) found that a page's endless animation on `::part(impl)` keeps a closed dialog drawn. The [ruling](../reviews/dialog-exit-1/feature-proof-ruling-claude.md) repairs it here, in the shared hook, and has the implementer's task. The properties are `RD-151` property 11 and `RD-159` property 6, as they were amended that day, and the witnesses are #944's.

This plan had said that the shared code doesn't change, and had listed the case under _Not read_: _"The hook waits for each animation in the layer, so it could keep the layer shown. The sheets share the hook, and nothing in #944 asks for it."_ Property 11 asked for it.

**Changes that the new rows have to catch:**

| Change | Rows that fail |
| --- | --- |
| the hook waits for each animation in the layer, as at `1b26a3781` | the rows of an endless animation, on `mx-dialog` and on the hook, and the hook's rows of the calls |
| the hook leaves out only animations that never end | the hook's row of an animation longer than the closing |

## Stopping boundary

The implementer stops and returns to the architect if:

- a row needs an engine condition;
- the fade can't be drawn to its end for one of the ways of closing or one of the layouts, or what was opened over the dialog can't stay over it;
- `useDialogLayer` or the layer's styles need a change other than the one [after the feature proof](#after-the-feature-proof), because the sheets and #1178 use them;
- a row of `mx-dialog`, of the hook or of the sheets has to change beyond what [Rows](#rows) says, or a visual row changes;
- a size limit above is passed.

## Not read

- Safari itself. The readings are of Playwright's WebKit.
- The size, until the report.
- The date pickers with an animation of the page. They use the same hook, and take the repair with `main`.
