# `mx-bottom-sheet` — implementation report

By the implementer, on the coordinator's task for #682, by the steps of the [plan](bottom-sheets-plan.md#work). `origin/material-x/component-hooks-1` at `b7b5e810b` (#1009) is merged into the branch at `dd5cc0b85`, without a conflict.

## Step 1: `Drag.timeStamp`

**Status: implemented.** The implementation contradicted [`drag:DRD-83`](../../packages/drag/.plan/decisions/DRD-83.md) property 2, and `DRD-83` was amended twice on 2026-12-23 ([below](#the-contradiction)).

**What there is.** The session writes `timeStamp` beside `x` and `y`: at the press or the key, at each move and at the release. `draggable`'s documentation, the package's `README.md` and the [contract](../../packages/drag/.plan/contract.md) state the field and which hook a sample reaches. The two injections of `bench/compare.ts` that find the session's writes by their text have the new line.

**The rows** are in `tests/authoring.browser.test.ts`, under `drag:DRD-83`: a real pointer drag, and a command. A listener on the window holds the task for 5 ms before the kernel reads the event, so the hook's time differs from the event's. Each change below was made alone and restored, in Chromium:

| Change                                              | Failing row  |
| --------------------------------------------------- | ------------ |
| `performance.now()` at each move and at the release | pointer drag |
| no write after the press                            | pointer drag |
| no write at the release                             | pointer drag |
| `performance.now()` for a command                   | command      |
| `0` for a command                                   | command      |

**Size,** `aube exec just size` in `packages/drag`, Brotli bytes, before and after. The ceilings and the control are at the readings after.

| Row                         | Before | After |
| --------------------------- | -----: | ----: |
| draggable alone             |   2142 |  2171 |
| draggable + lift            |   3997 |  4022 |
| example: resize handle      |   3213 |  3238 |
| example: drop zone          |   4636 |  4665 |
| example: canvas group       |   3211 |  3236 |
| freeDrag                    |   5068 |  5098 |
| freeDrag + bounds + landing |   5543 |  5570 |
| sortable + y                |   6758 |  6787 |
| sortable + xy               |   6707 |  6732 |
| complete                    |   7644 |  7649 |

**Checks,** in Chromium, before the amendments: drag's whole suite had 1380 rows passing, 1 skipped and 1 failing, the one below, which passes since. After the amendments only `tests/hot-path.browser.test.ts` changed and ran: its 9 rows pass. `tests/list/sortable-list.browser.test.ts` and `sortable-list-item-order.browser.test.ts` of material-x pass on the rebuilt drag, 242 rows. Format, lint and typecheck pass on drag's changed files, and material-x typechecks. No other engine ran.

### The contradiction

**Resolved.** The architect amended `DRI-17`, which now doesn't count the numbers that the kernel reads from an event. The owner kept the row's limit of 16, with a whole-number time in the row. The row rounds `Event.prototype`'s `timeStamp` until the test ends, and its comment says why the time and the moves are whole. My readings of the row, in the whole file, in Chromium:

| `#move` | Bytes per move, one figure per run | Row |
| --- | --- | --- |
| as it is | 6.8, 3.3, 4.5 | passes |
| also stores `{ x: this.#phase }` on the `Drag` | 35.5, 32.6, 35.6 | fails, 3 of 3 |

The three passing figures were read with the limit set to 0 for the run. The rest of this section is what the report said before the amendments.

`DRD-83` property 2 said of the field: _"It is a number, so a sample allocates nothing more."_ `DRI-17` says that the kernel allocates nothing per pointer sample. The row _should allocate per sample only the CSS string a lifted write needs_, in `tests/hot-path.browser.test.ts`, fails with the field. It reads the bytes that the kernel allocates per move, and its limit is 16.

| Kernel | Bytes per move, one figure per run | Row |
| --- | --- | --- |
| with the field as `DRD-83` has it | 18.7, 20.0, 18.0, 18.1, 18.0 | fails, 5 of 5 |
| the same, without the writes at the move and the release | 8.2, 8.2, 8.6 | passes, 4 of 4 in other runs |
| `timeStamp` as a getter on the `Drag`, over the last event, which the session keeps | 7.6, 6.6, 9.7 | passes, 4 of 4 in other runs |

The difference is about 10 bytes per move, and the sampler files it under the session's `#move`. **My reading, not measured apart:** `clientX` and `clientY` are integers here, which V8 holds without an allocation, and `event.timeStamp` is a fraction, for which each read makes a number object of about 12 bytes.

The row is tagged `measurement`, so CI reports it and doesn't fail on it. Its limit isn't changed.

**The options, for the architect:**

- **A getter over the last event.** The hooks read the same values, and the new rows pass with it. A sample allocates nothing more, and only a behavior that reads the time pays for the number. The `Drag` then keeps the last event alive as long as it is kept itself. _draggable alone_ reads 2180 B, 9 B more than the field, and _complete_ 7661 B, 12 B more. It was a trial and isn't in the tree.
- **The field, with its cost accepted.** `DRD-83` property 2, `DRI-17` and the row's limit change. One small object per move is short-lived, and its effect on a frame wasn't measured.

## Step 2: the shared functions and the layer

**Status: implemented.** Step 3 is its first user.

**The shared functions,** in `packages/material-x/src/core/utils/`. `useDialogEvents` is the file of `mx-dialog`, moved with its content unchanged. `focusDialog` is the end of `Dialog.showModal()`. `mx-dialog` uses both, and its rows pass with no edit.

**The layer.** `useDialogLayer(host, layer, dialog)` returns the function that opens the dialog, and `core/styles/dialog-layer` is its one sheet and its scrim's tokens. The hook watches the dialog's `open`, so it holds a closing by any cause. It waits for the animations inside the layer, and knows no height and no slide. The component keeps what it does for `mx-dialog` now: a call on an open dialog, `returnValue`, `closedby` and `focusDialog`.

**What the engines needed,** each found by a row or a probe:

- **An opening during a closing, in another popover's `beforetoggle`.** The layer can be hidden there and not shown again, so the refused opening would cut the closing, against `RD-159` property 6. The hook first shows the closed dialog itself as a popover for the length of one call. That throws in the three engines before the layer changes. The dialog is inert for that call, so it takes no focus. A temporary element does the same, and `RD-136` forbids one in the shadow tree.
- **The scrim of a sheet opened again, in WebKit.** It jumped from 0.79 to 0.97 of its opacity, because WebKit continues the backdrop's transition from an outdated value when the layer leaves the top layer. A write of each animation's `currentTime` to itself prevents it.

**Two readings of the decisions, to confirm:**

- A sheet that leaves the document while open fires `close`, because the hook closes the native dialog. `RD-197` says that such a sheet is closed, and doesn't name the event.
- The hook shows the layer for both variants. The side sheet's standard form, which doesn't show the layer, isn't covered, and its unit extends the hook.

**The rows** are in `tests/core/utils/useDialogLayer.browser.test.ts`, on a test element with a slide of its own: 47 rows, which pass in Chromium, Firefox and WebKit. Each change below was made alone and restored, in Chromium unless it says otherwise:

| Change | Rows that fail |
| --- | --- |
| the layer hidden at the close | the closing drawn between its places, and others |
| the layer shown again at the close | the order under what was opened over it, 6 |
| the dialog not inert at the close | the closing drawn between its places, and others |
| a closing ends a later one | the closing that follows an opening and an earlier closing at once |
| an opening leaves the closing in force | the order after a reopening, the drawn place, the second closing, 5 |
| the dialog left inert by an opening | the drawn place, the other variant, 6 |
| no `close()` on leaving the document | open and removed, 2 |
| no end of the closing on leaving the document | closing and removed, 2 |
| no style read before the other variant | the other variant from its start, 2 |
| the layer not shown again for the same variant | the order after a reopening, standard dialog |
| no trial before the layer is hidden | the opening refused during a closing, 2 |
| the trial's `popover` left on the dialog | the same, and 5 more |
| the dialog not inert for the trial | the return of focus after a close and an opening in one task, 2 |
| no write of `currentTime`, in WebKit | the drawn place, modal dialog |
| `initial` ignored; its motion not finished | the `initial` row, for each |
| the layer as large as the window, taking presses | the presses and the page's `pointer-events`, 4 |
| a literal scrim colour | the token's row |
| a scrim for a standard dialog | the scrim's fade, and 2 more |
| the dialog's own backdrop kept | the backdrop's row |
| `focusDialog` without `autofocus` | `mx-dialog`'s `autofocus` row |
| `useDialogEvents` without `preventDefault()`; without `close` | `mx-dialog`'s closing rows, 4 and 6 |

**One change survives:** `focusDialog` without its last step, `dialog.focus()`. In Chromium the native dialog already has focus there. The step is `mx-dialog`'s from before this unit, and I didn't try the change in Firefox or WebKit.

**Size,** `aube exec just size` in `packages/material-x`, Brotli bytes. No row sees the layer yet. The last column is a trial that imported the hook and its sheet into `dialog.ts`, and isn't in the tree.

| Row           | Before | After | With the layer |
| ------------- | -----: | ----: | -------------: |
| dialog/dialog |   3778 |  3775 |           4212 |
| complete      |  58092 | 58064 |          58494 |

**Checks.** In Chromium, `tests/dialog` has 59 behaviour rows passing and 1 skipped by its own condition, its 49 spec rows pass, and `tests/core/hidden.browser.test.ts` passes its 361. `mx-dialog`'s visual rows didn't run. Format, lint and typecheck pass on the changed files. No whole suite ran.

## Step 3: the element

**Status: implemented,** by `RD-197` with its fourth amendment of 2026-12-23, whose branch is merged at `cd3372f37`.

**The layer's condition.** When the host is disconnected, `useDialogLayer` closes the dialog and ends a closing only if the layer isn't shown any more.

**The element.** `bottom-sheet.ts` connects `useDialogEvents`, `useDialogLayer` and `useHeights`. `hooks/useHeights.ts` has the two heights and the drag, a behavior on `draggable`. P1's `popover` on the dialog, its return of focus and its pointer code are gone. `@ydinjs/drag` is a required peer.

**Two choices of the code:**

- **`expanded` is false right after `close()`,** and not from the later `close` event, so the page can set it at once for the next opening. The dialog's `beforetoggle` does it. `useDialogLayer` fires one on the closed dialog too, during an opening that interrupts a closing, so the listener reads `open`.
- **The closing keeps its height** by a transition of `max-block-size` with `step-end`, for as long as the slide. A close during a drag starts from the drag's height.

**The rows** are in `tests/bottom-sheet/`: 67 for behaviour, 31 for the drag, 27 for the motion and 25 spec rows. `useDialogLayer.browser.test.ts` has the rows on `append()` and `moveBefore()`. The suites that list elements have the sheet. Each change below was made alone and restored, in Chromium unless it says otherwise:

| Change | Rows that fail |
| --- | --- |
| the layer hidden once the standard dialog is open | B7's covering row, and 4 more |
| no initial focus | B11, 4 |
| `focusDialog` without its last `dialog.focus()` | B11 with nothing slotted that takes focus, 2 |
| `initial` ignored; its focus moved | B11's `initial` row, for each |
| no `close()` on leaving the document | B3's and B10's rows on a removal, 5 |
| the close at every disconnection | the hook's and B18's `moveBefore()` rows, 4 |
| the close only out of the document | the hook's and B10's `append()` rows, 4 |
| no reset of `returnValue` | B8 and B10, 3; in Firefox 4 |
| the host's prevented `cancel` not forwarded | B8's, B10's and B12's prevented rows, 4 |
| `closedby="closerequest"` on the modal sheet | the click on the scrim, 3 |
| `change` when the page sets `expanded` | B3, and others, 7 |
| no reset of `expanded` | B3's closings, 6 |
| that reset without its reading of `open` | B3, the page's value for the next opening |
| no top margin; no collapsed limit | B2's heights, 2 and 3 |
| no `overscroll-behavior` | B2's wheel, and the computed value |
| no `touch-action` | B12's touch rows, 2 |
| the reduced-motion multiplier off | B14, and the row of `reduced-motion.browser.test.ts` |
| a literal scrim colour | B8 with `--md-sys-color-scrim` |
| the exit left to `display` and `overlay` | in Firefox and WebKit, B16's rows on the drawn closing and others, 9 each. In Chromium those rows pass, and 6 others fail |
| the layer hidden at the close | B16's drawn closing, and others, 21 |
| the layer shown again at the close | B17, 6 |
| the dialog a popover at the close | B17, 6 |
| the closing's height not held | B16's drawn closing, and B12 on `close()` during a drag, 6 |
| no transition when a drag closes the sheet | B16, the dismissing drag |
| `pointer-events: auto` on the dialog | B7's row with the page's `none` |
| the content before the handle | B5's Tab row, B19's first and the tree's |
| the slot as the scroller | B19's first |
| the forced-colors edge on the focused dialog | B15's ring |
| Escape settled as a release | B12's Escape row, expanded |
| the release's speed at 0 | B12's fast rows, 4 |
| a speed that outlasts a rest | B12's rest |
| `start` draws nothing | B12's first position and its 10px sideways |
| the drag goes on after a close | B12's close and opening in one task |

**Two readings of the engines:**

- **WebKit keeps an old media result.** An element that joins the page takes the result that its shared stylesheet had when an element last used it, if the window crossed a breakpoint while none did. The next resize corrects it. A plain element with `adoptedStyleSheets` does the same, so each element of the package with an `@media` on the window's size can show it: a sheet that the page creates anew after a rotation, for one, can have the other width and margins. Firefox does it to an element that is connected again. The sheet has no such `@media` now ([below](#the-windows-present-width)).
- **Chromium clicks nothing on a tap within about 100 ms of a touch fling.** A plain button does the same, and a tap 300 ms after it clicks. The tap's row runs before the touch drag's.

**Size,** `aube exec just size` in `packages/material-x`, Brotli bytes, with the limits of the plan:

| Row | Reading | Limit |
| --- | --: | --: |
| bottom-sheet/bottom-sheet | 6275 | 6400 |
| complete | 58302 |  |
| what the sheet adds to `complete`, from 56.87 kB without its entry | about 1430 | 1700 |

**Checks.** The four files of the sheet and `useDialogLayer`'s pass in Chromium, Firefox and WebKit. Skipped by their conditions: the touch and tree rows outside Chromium, B2's wheel in Firefox, and the forced colors, `moveBefore()` and B19's first row in WebKit. **For the architect:** the plan's stopping boundary doesn't list the condition on B2's wheel. It is that of `mx-dialog`'s row, because Playwright's wheel can't show the property in Firefox, and the row on the computed `overscroll-behavior` runs in every engine. In Chromium, `tests/core`, `tests/dialog`, `tests/support`, the axe, press-target, preflight-restore, traits, reduced-motion, package-entries and manifest-exports suites pass, 2110 rows, and so does drag's whole suite after the merge, 1381. Format, lint and typecheck pass on the changed files. **Not run:** material-x's whole suite, its visual rows and a screen reader.

## Step 4: what shows it

**Status: implemented,** but for what waits for the pull request ([below](#what-is-left)).

**What there is.** `bottom-sheet.mdx` and its eight stories, the README's line, the site's page (`content/bottom-sheets.ts`, its places in `elements.ts`, `components-entry.ts`, `pages.ts` and `playground.ts`) with its rows, and the visual rows V1 to V6 without baselines.

**The documentation page's crash isn't the sheet's.** The page had ended twice with Playwright's _Target crashed_, in the build of 2026-12-24, 12:53. In the same build, after the container's restart, it drew in each of 8 runs that ended. In 5 of them the [probe](probes/docs-page-crash.ts) loaded every frame and opened and closed every sheet, and the page's one renderer reached 156 to 175 MB ([output](checks/docs-page-crash.txt)). Seven frames of the sheet's stories take what seven of `mx-dialog`'s do, about 200 and 190 MB. `docs-smoke` loads the page beside three others and passes. **What ended the renderer then isn't proven:** the restart reset the container's counters, and no crash report of it was found. The likely cause is the machine's memory: the container has 16 GB for every session, and its use, with the file cache, reached that limit again after the restart, though without a kill.

**Two repairs that looking at the drawn rows and stories asked for:**

- **In forced colors, the container's edge is outside the box,** and not 1px inside it, where a list as wide as the sheet covered its sides. B15's row expects the new offset.
- **A field in the sheet fires a `change` that bubbles to the sheet.** The story of the unsaved note took it for the sheet's own, and said _Collapsed_. The story checks the event's `target`, and the page says so under `expanded`.

**Witnesses,** each made alone and restored, in Chromium:

| Change | Rows that fail |
| --- | --- |
| the site: a press on an item of the list closes nothing | CC13, _Show_ and each button, 3 |
| the site: any press in the sheet closes it, the handle's too | CC13, the handle's, 3 |
| the site: the sheet isn't among the subjects that a script opens | CC13, 7, with the row on the pages that draw _Show_ |
| the forced-colors edge 1px inside the box | B15's edge |

**Checks, in Chromium alone:**

- the sheet's four files after the forced-colors change, 150 rows;
- V1 to V6 as screenshots of a scratch copy: each draws what the plan lists, and V6 has its edge;
- the site's whole suite, 814 rows;
- `docs-build` and `docs-smoke`, 306 of 306 pages. The stories were opened and looked at too, and so was the site's page in windows of 1280px and 412px;
- format, lint and typecheck on the changed files.

**Size** after the forced-colors change: `bottom-sheet/bottom-sheet` 6.26 kB, with a limit of 6.4, and `complete` 58.25 kB.

**Not run at all:** material-x's whole suite and a screen reader.

## The window's present width

**Status: implemented,** by `RD-197` property 11 as amended on 2026-12-24, whose branch is merged at `a3a7dbf80`.

**The styles** compute the margins from `100vw`, in place of the media query. They differ from the trial patch in one point: the top margin is the greater of the wide window's 56px and 72px less the step, one `max()` in place of a sum of two terms. The comment names WebKit bug 328087.

**B20** has six rows in the spec file: a new sheet after the window became narrower and one connected again after it became wider, each per variant, and the windows of 640px and 641px. The file's comment that told its rows to resize with their sheet connected is gone, because the sheet no longer needs it.

| What ran | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| the spec file on the old styles, the witness | 31 pass | 2 of B20's fail, the sheet connected again | 3 of B20's fail: the new sheet, both variants, and the standard sheet connected again |
| the sheet's four files and `useDialogLayer`'s | 209 pass | 204 pass, 5 skipped | 196 pass, 13 skipped |

These runs are the first in Firefox and WebKit after the forced-colors change too.

**What the width changes, read again, in Chromium:**

- **The documentation's _Size_** is right as it is written. At 412, 639, 640, 641, 700, 752 and 1200px, the sheet is 412, 639, 640, 529, 588, 640 and 640px wide, with 72px above it up to 640px and 56px from 641px. Its example for `::part(impl)` gives 800px at 1200px.
- **B1** passes unchanged, and **V3** draws the sheet 640px wide and centred, as before.
- **The site's page,** built again: the sheet is 640px wide in a window of 1280px, 588px in one of 700px and 412px in one of 412px. The 8 rows on the sheet and on the pages that draw _Show_ pass. The rest of the site's suite, `docs-build` and `docs-smoke` didn't run again.
- The suites that list elements pass, 1023 rows and 11 skipped, and so do material-x's node rows, 601.

**Size,** Brotli bytes: `bottom-sheet/bottom-sheet` 6276, of 6400, and `complete` 58346.

## The merge of `main`

**Status: merged at `a3c449c38`,** from `main` at `8bbc48fc7`, which has #1009.

**Conflicts.** The branch carried an earlier state of #1009, so ten files conflicted. The sheet's unit changes only one of them, `dialog.ts`, and `main` hadn't changed that file since the state that the branch had, so the unit's version stays. The other nine are `main`'s. After the merge, every file that the unit doesn't change is the same as on `main`.

**What changed in the unit:**

- **Nothing in the sheet's behavior, API or styles.** #1009 has the dialog's events in `dialog/hooks/useDialogEvents.ts`, and the unit moves that file to `core/utils/`, unchanged, because the sheet uses it too.
- **American spelling** (`repo:RD-243`) in the comments, the documentation and the row names that the unit adds.
- The site gives the sheet's page its description and its preview data from the page's summary (`repo:RD-240`), with no change here.

**What ran,** one engine at a time, on the merged tree:

| Rows | Engine | Result |
| --- | --- | --- |
| `tests/bottom-sheet`, `tests/dialog`, `tests/core`, `tests/support` and the files directly in `tests/` | Chromium and Node | 2840 pass, 12 skipped, 1 timed out |
| `tests/bottom-sheet`, `tests/dialog` and `useDialogLayer`'s | Firefox | 307 pass, 11 skipped |
| the same | WebKit | 298 pass, 20 skipped |
| the site's whole suite | its own | 910 pass, 3 fail |

- **The row that timed out** is _should pack every shape file_, whose `npm pack` took more than 5 s. Its file then passed alone, 99 rows.
- **The site's three failures** are CG2's search for _morph_, and FN3 on `/get-started/` and on the spec page of the navigation rail, first drawn after 1004 and 1032 ms with a limit of 1000. In a second run of the two groups, these three passed and FN3 failed on `/components/`. In a third run, of FN3 alone, it failed on `/components/` and on the spec page of the navigation rail. The machine's load average was 42 to 49 in the first two runs and up to 70 in the third. **Open:** `/components/` failed in two of the three runs, and it is a page that the unit changes, by the sheet's tile. That the load is the cause isn't proven here, and `main` wasn't read beside it: `verify` reads these rows on CI's runner.

The root typecheck passes, and so do format and lint on the unit's files in `material-x` and the site.

**Size,** Brotli bytes: `bottom-sheet/bottom-sheet` 6267, of 6400. `complete` is 58804, and 57511 without the sheet's entry, so the sheet adds 1293, of 1700.

**Not run:** the visual rows, which have no baselines yet, drag's suite, `docs-build`, `docs-smoke` and a screen reader.

## The repair after the feature proof

**Status: implemented,** on `56b490ebb`, by the [ruling](../reviews/bottom-sheets-1/feature-proof-ruling-claude.md) on the six findings of the [feature proof](../reviews/bottom-sheets-1/feature-proof-claude.md), and by `RD-197` and `RD-151` as amended on 2026-12-25. The owner's question on a list's fill, Q5, is open, and nothing here depends on it.

**What changed:**

- **`useDialogEvents`** fires the host's `cancel` and `close` only for an event whose target is the native dialog, for the sheet and for `mx-dialog`. The amended properties name both events. No native element is known to fire a `close` that bubbles, but a page's own element can.
- **`dialog/hooks/useDialogEvents.ts` is deleted.** The unit moved it to `core/utils/`, and the merge of `main` brought the old file back. Nothing imported it.
- **`useHeights`** keeps the moves of the last 50 ms and reads the release's speed from the first and the last of them. A fast release upward no longer requests the close. A release or an interruption of a sheet that isn't drawn returns before it reads a height.
- **The documentation:** both pages say that a file input's `cancel` bubbles, and the sheet's page has the fast release upward.

**`visibility: hidden` on the host doesn't hide an open sheet.** The dialog computes to `visible` in Chromium, and the sheet stays drawn, so a release settles it. No row holds that.

**The rows.** B8's row on a slotted element is in the sheet's file and in `mx-dialog`'s, for `cancel` and for `close`. B12 has the flick, a drag of one move, the throw back, the interruption and the hidden sheet. B12's slow and fast releases now have fixed event times too, because two moves of the driver on a loaded machine can be more than 50 ms apart, and one move has no speed. The row on a rest keeps the driver's own times.

**Witnesses,** each made alone and restored, in Chromium:

| Change | Rows that fail |
| --- | --- |
| a mean that starts at 0, as at `2081d97f4` | B12's flick of two moves and after a slow drag, and the throw back of a sheet of one height, 5 |
| a mean that keeps the moves before the last 50 ms | B12's flick after a slow drag, and the throw back, 4 |
| the place of a release read before its direction | B12's throw back, 2 |
| an interrupted drag that settles nothing | B12's interruption, up by 200px |
| an interrupted drag that requests the close | B12's interruption, down by 300px |
| a hidden sheet settled by its place | B12's hidden sheet, at the release and at the interruption, 2 |
| a drag of one move, with no check for it | B12's drag of one move, and its 10px sideways, expanded, 2 |
| a speed that outlasts a rest | B12's rest |
| the speed at 0 | B12's fast rows, its flicks and its throw back, 10 |
| the host's `cancel` for any `cancel` that reaches the dialog | B8's row, and `mx-dialog`'s |
| the host's `close` for any `close` that reaches the dialog | the same two rows, for `close` |

**What ran,** one engine at a time:

| Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `tests/bottom-sheet`, `tests/dialog`, `tests/search` and `useDialogLayer`'s | 634 pass, 1 skipped | 618 pass, 17 skipped | 608 pass, 27 skipped |
| drag's browser and shipped rows | 668 pass, 1 skipped | 657 pass, 12 skipped | 656 pass, 12 skipped, 1 fails |

After these runs, the drag of one move got its own row, which starts from the expanded sheet. The sheet's drag file then passed in Chromium, 44 rows, and the sheet's four files in Firefox, 166 rows, and in WebKit, 162. Format, lint and typecheck pass on the changed files.

**The failure in WebKit isn't the unit's.** `drag:DRD-47`'s row in `tests/hot-path.browser.test.ts`, _should read as many rects at a pointer drop with a warm cache for 20 items as for 400_, reads 1 rect in one list and 2 in the other. It failed in 2 of 4 runs here, and in 2 of 8 runs of the same file on `core/roving-children-1` at `582f5c547`, whose `packages/drag` has `main`'s source and tests. The repair changes nothing in `packages/drag` but a record.

**Size,** Brotli bytes: `bottom-sheet/bottom-sheet` 6327, of 6400, and `complete` 58886.

**Not run:** the visual rows, whose baselines are in #1098. The repair changes no style and no template, and no visual row drags. `docs-build`, `docs-smoke`, the site's suite and a screen reader didn't run either.

## The repair after the recheck

**Status: implemented,** on `226b4f4be`, by the [recheck](../reviews/bottom-sheets-1/feature-proof-recheck-claude.md)'s `reviewer-7` and the [ruling](../reviews/bottom-sheets-1/feature-proof-recheck-ruling-claude.md) on `reviewer-8`. `main` at `a0ddea9b5` is merged first, without a conflict.

**What changed:**

- **`reviewer-7`, the site's tile.** The card's two lines are one paragraph with a line break, so the 16px between two paragraphs are gone. The card is 116px tall in place of 132px, and its preview has room for 120px. It is drawn whole, 10px from the area's top and bottom, read in Chromium at 1280px in the light scheme and at 360px in the dark one.
- **`reviewer-8`, the speed.** `useHeights` keeps at least the last two moves, however far apart they are. The comments say so.
- **B12's new row** has four moves of 40px and four of 24px, 60 ms apart, up and down, on a collapsed modal sheet. Each release is at a place whose nearer height is the collapsed one, so only the speed expands or closes the sheet.

**Witness,** made alone and restored, in Chromium: a mean of the last 50 ms alone, as at `02ee2a5e5`, fails the two cases of 40px and no other row of the drag's file.

**What ran,** one engine at a time:

| Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| the sheet's behavior and drag files | 117 pass | 112 pass, 5 skipped | 112 pass, 5 skipped |
| the site's `tests/rows/components.node.test.ts`, with CP6 at its four widths | 224 pass | 222 pass, 2 skipped | 222 pass, 2 skipped |

The site's run in Chromium has the tile's repair and not yet the speed's, which no page of the site reads. Format, lint and typecheck pass on the changed files.

**Size,** Brotli bytes: `bottom-sheet/bottom-sheet` 6324, of 6400, and `complete` 58897.

**Not run:** the visual rows, whose baselines are in #1098, the site's other rows, `docs-build`, `docs-smoke` and a screen reader.

## After the second recheck

**Status: implemented,** by the [ruling](../reviews/bottom-sheets-1/feature-proof-recheck-2-ruling-claude.md) on `reviewer-9` and the owner's answer to Q5. No component's behavior, style or type changes, and neither does a visual row.

**What changed:**

- **`reviewer-9`, B12's uneven ends,** in `e040b5bd2`: four cases, with moves 16 ms apart. Four moves of 16px and a last one of 2px expand or close the sheet, and ten of 3.2px and a last one of 12px leave it collapsed.
- **Q5 (a), a list on the sheet's color,** in `b6643bc44`:
  - `bottom-sheet.mdx` gives the reason and the rule under _Basic usage_. The rule has `:not([selected])`, so a selected item keeps its fill;
  - the stories have the same rule for the lists of the actions, the places and the song. The page's own list behind the sheet keeps its color;
  - the site's playground has the property in the `style` of its `mx-list`. That is shorter to copy than a rule, but it would also clear the fill of a selected item. The playground selects none.
- **The merge of `main`** at `788327334`, `9f34c6b7d`, with #1110 and #1102. Two conflicts, each of two additions at one place, and both sides stay:
  - `tests/reduced-motion.browser.test.ts`: the sheet's `openSheet` and the search view's `openSearchView`;
  - `RD-172.md`: this unit's paragraph on the amendment of 2026-12-23, then the one of 2026-12-24 on `RD-245`.
- **#1110's new form** changes nothing in the sheet or in `mx-dialog`. `useRovingTabindex` takes its items from the component now, and neither calls it, nor does `useDialogLayer`. A list in a sheet has no group of its own.
- **The lint line** of `ydin/no-mutation-observer` is above the observer of `useDialogLayer.ts`, in `da05def50`.

**Witness,** made alone and restored, in Chromium: a speed of the last two moves alone, whatever their time, fails B12's four uneven ends and no other row of the drag's file ([output](checks/uneven-ends-witness.txt)).

**Pictures,** in [`checks/list-fill/`](checks/list-fill/), in both schemes at 412×800: the stories _Actions_, _Long list_, _Player_ and _Page controls_, and the site's sheet. [`probes/list-fill.ts`](probes/list-fill.ts) takes them and [reads the colors](checks/list-fill.txt): the items in the sheet are transparent, and in the stories a selected list button keeps its fill. They are from before the merge.

**What ran after the merge,** in Chromium, one suite at a time:

| Rows | Result |
| --- | --- |
| `material-x`'s behavior, spec and Node rows, all of them | 11205 pass, 26 skipped |
| drag's whole suite | 1381 pass, 1 skipped |
| the site's `components` and `code-card` rows | 238 pass |

The root typecheck and the root lint pass.

**The scan of `repo:RD-247`** over the unit's 45 changed files has four findings. None is a defect.

**Size,** Brotli bytes: `bottom-sheet/bottom-sheet` 6312, of 6400, and `complete` 59396.

**Not run:** the visual rows, whose six images `verify` compared and passed on `9a548d474`, the site's other rows, `docs-smoke`, a screen reader, and Firefox and WebKit, which `verify` runs.

## What is left

- **The third recheck,** of what changed after `9a548d474`.
- **`verify`** on the new head.
