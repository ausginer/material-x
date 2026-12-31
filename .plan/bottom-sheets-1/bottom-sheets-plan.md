# `mx-bottom-sheet`, the standard and the modal bottom sheet — plan

**Status: decided as [`repo:RD-197`](../decisions/RD-197.md), with the owner's answers to its four questions, and amended after his evaluation of prototype P1, his two answers on the drag and his answers on the side sheets' plan, which are for this sheet too. Checked against `main` at `be900149d` on 2026-12-23 ([what changed](#what-main-changed-by-2026-12-23)).** Written by the architect on 2026-12-20, on the coordinator's task for #682, a member of epic #420, on `material-x/bottom-sheets-1` from `main` at `20120038e`. Where the decision and this plan differ, the decision governs. Size: large.

**What comes next:** #1097 has built the production element, as [Work](#work) says, and [the closure of its findings is accepted](#the-closure-of-the-units-findings-2026-12-26). What is owed after the merge is there too. [What the review changes here](#what-the-owners-review-changes-here) says how the element's code follows its rules. No question of this plan is open. The owner evaluated P1 ([his evaluation](#the-owners-evaluation-of-p1-2026-12-20)), approved `drag:DRD-83` and adopted the rule on pointer gestures ([his answers](#the-owners-answers-on-the-drag-2026-12-20)). His answers on the side sheets are [below](#the-owners-answers-on-both-sheets-2026-12-22), and so is [his answer on a list's fill](#the-owners-answer-on-a-lists-fill-2026-12-25).

## Readings

- **The page** [`components/bottom-sheets`](https://m3.material.io/components/bottom-sheets/specs), in the spec copy at release `2026-11-19_06-20-01`, with the store's values at `2026-12-01_23-50-07`:
  - _Overview_: for compact and medium windows; two variants, standard and modal; the content is secondary; _"Bottom sheets can be dismissed in order to interact with the main content"_. _Differences from M2_: a 28dp top corner radius, a 640dp maximum width, and _"an optional drag handle with an accessible 48dp hit target"_.
  - _Specs_: _"Modal bottom sheets are above a scrim while standard bottom sheets don't have a scrim. Besides this, both variants of bottom sheets have the same specs."_ Anatomy: container, drag handle (optional), scrim. Colour roles: scrim, on surface variant, surface container low. _Measurements_: _"Bottom sheets span the full window width up to 640dp. When the window width exceeds 640dp, bottom sheets adjust to have a top margin of 56dp and side margins of 56dp."_ The table: drag handle centred; drag handle padding top and bottom 22dp; top margin 72dp; top margin 56dp and start and end margins 56dp when the window is wider than 640dp; width full, up to 640dp; height variable.
  - _Guidelines_, _Standard bottom sheets_: they _"co-exist with the screen's main UI region and allow for simultaneously viewing and interacting with both regions"_, such as an audio player; at full-screen height they contain a collapse icon in an app bar; _"A bottom sheet can have preset positions from full-screen height to preview"_ (a video's caption).
  - _Guidelines_, _Modal bottom sheets_: _"Like dialogs, modal bottom sheets appear in front of app content, disabling all other app functionality when they appear, and remaining on screen until confirmed, dismissed, or a required action has been taken."_ _Visibility_: _"the initial vertical position of modal bottom sheets is capped at 50% of the screen height"_, and longer content _"can then be pulled across the full screen and scrolled internally"_. Dismissed by a menu item or action in the sheet, a tap on the scrim, a swipe down, or a close affordance in its app bar. _"Display a close affordance in a full-screen modal bottom sheet."_
  - _Guidelines_, _Responsive layout_: full width on compact windows; a default maximum width on medium and expanded windows, _"However, this can be overridden if needed"_; on expanded windows, a bottom sheet _"can be swapped for a side sheet that shows similar content"_.
  - _Guidelines_, _Behavior_: a collapsed and an expanded state, _"set by the system or toggled by the user"_. _Custom positioning_: _"The drag handle can be dragged or selected to change the bottom sheet height. Sheets should be able to cycle through preset heights and close completely without dragging. Selecting the drag handle should toggle through preset heights or close the sheet, while selecting the scrim should always close the bottom sheet."_ _Scrolling_: _"Bottom sheets should be scrollable when their content exceeds the initial viewable height"_. _Back_: Android's predictive back.
  - _Accessibility_: users resize the sheet without touch gestures. _"The top 48dp portion of the bottom sheet is interactive when user-initiated resizing is available and the drag handle is present."_ The handle is in the Tab order. Its figure, under the heading _Initial focus_, shows the handle focused. _"Drag handles should cycle the bottom sheet through available heights when selected."_ Keyboard: Tab lands on the handle; Space or Enter _"Toggles between available heights"_. _Labeling_: _"Label only the drag handle. The accessibility role for the drag handle is 'button.'"_
  - No motion is stated, other than videos without alt text.
- **The store's set** `md.comp.sheet.bottom`: 13 tokens, 2 deprecated (`docked.drag-handle.opacity` and `docked.container.surface-tint-layer.color`). `docked.container.color` is `md.sys.color.surface-container-low`; `docked.container.shape` is `md.sys.shape.corner.extra-large.top`, 28px on the top corners; `docked.standard.container.elevation` and `docked.modal.container.elevation` are both level 1; `docked.drag-handle.width` 32px, `.height` 4px, `.color` `md.sys.color.on-surface-variant`; `focus.indicator.color` `md.sys.color.secondary`, `.thickness` 3px, `.outline.offset` 2px; `docked.minimized.container.shape` `md.sys.shape.corner.none`. No token gives a width, a margin, a height, a scrim opacity or a motion. `md.sys.color.scrim` is the store's only scrim token. `md.comp.sheet.side` is the side sheet's set, with a headline, actions and a divider, which the bottom sheet's set doesn't have.
- **material-x at `20120038e`:**
  - `mx-dialog` (`RD-151`) is a `<dialog class="host" part="impl">` opened by `showModal()`, with the host's own `cancel` and `close`, a reset of `returnValue` at each opening, its own initial focus over the slotted elements, and a scrim of `md.sys.color.scrim` at 0.32, the search view's literal.
  - `mx-snackbar` and `mx-top-app-bar` draw above the page through a `popover="manual"` of their own shadow tree, in the top layer, _"where the page's styles don't move it"_.
  - `mx-input-chip` names its shadow tree's remove button with `removelabel`, required, in the page's language.
  - `mx-slider`'s native range drags, and its pointer listeners read only the press, for its look. `@ydinjs/drag` is an optional peer dependency that only `list/sortable-list` imports.
  - Elements fire `change` when the user changes their state, and not when the page sets it.
- **This unit's probe,** in Playwright's Chromium 158, Firefox 159 and WebKit 27.2: [`probes/non-modal-dialog.ts`](probes/non-modal-dialog.ts), output in [`checks/non-modal-dialog.txt`](checks/non-modal-dialog.txt). A `<dialog>` in a shadow tree, fixed at the window's bottom, opened with `show()` from a focused page button. The three engines read the same:
  - `closedBy` with the attribute absent is `none` after `show()` and `closerequest` after `showModal()`;
  - `show()` moves focus into the dialog; `:modal` doesn't match; a page button stays clickable; **a positioned page element with `z-index: 1` covers the dialog**;
  - with `closedby` absent, Escape inside the dialog and on the page, and a click outside, leave it open and fire nothing. With `closerequest`, Escape closes it with a cancelable `cancel`, and a click outside doesn't. With `any`, a click outside closes it too, after the page button has its `click`;
  - `showModal()` on a dialog open with `show()`, and `show()` on one open with `showModal()`, throw `InvalidStateError`;
  - `requestClose('x')` on a non-modal dialog fires a cancelable `cancel` and closes it with `"x"`, whatever its `closedby`.
- **The side sheets' probe of 2026-12-22,** in the same engines, which has a standard and a modal bottom sheet too: [`closing-order.ts`](https://github.com/ausginer/material-x/blob/bb4c1d925/.plan/side-sheets-1/probes/closing-order.ts), output in [`closing-order.txt`](https://github.com/ausginer/material-x/blob/bb4c1d925/.plan/side-sheets-1/checks/closing-order.txt). With the dialog in a layer that is shown from the opening until the end of the motion, in the three engines: the closing is drawn to its end for `close()`, Escape and the scrim, over a page element with `z-index: 10`; a modal dialog and two popovers that were opened over the sheet stay over it; the native dialog returns focus; and an opening with no motion leaves focus where it is. `showModal()` throws in the `beforetoggle` of another popover that closes.
- **This unit's probe of the layer's limits,** in the same engines, on 2026-12-22: [`probes/layer-costs.ts`](probes/layer-costs.ts), output in [`checks/layer-costs.txt`](checks/layer-costs.txt). `show()` and `showModal()` throw `InvalidStateError` in the `beforetoggle` of a popover that opens and of one that closes, leave the dialog closed, and open it in that popover's `toggle`. The layer's backdrop follows `--md-sys-color-scrim` on `:root`, also when it changes while the dialog is open, and on the host. A page's `::part(impl)::backdrop` changes the backdrop of a dialog alone, and not the layer's.

## The element

|  |  |
| --- | --- |
| Tag, entry | `mx-bottom-sheet`, `bottom-sheet/bottom-sheet` in `files.json`, typed in `react.ts` |
| Category | Native container: `<dialog class="host" part="impl">`, in a `<div popover="manual">` of the shadow tree, the layer of `repo:RD-159` property 6, which is the root element. The host is `display: contents` |
| Attributes | `handle`, boolean: draws the drag handle (Q3). `handlelabel`: the handle's accessible name, in the page's language. Required with `handle` |
| Properties | `expanded`, read and set (Q2). `returnValue`, read and set. `open`, read-only |
| Methods | `show(options?)`, the standard sheet, with `initial` for a sheet that is open when the page loads. `showModal()`, the modal sheet. `close(returnValue?)`, `requestClose(returnValue?)` |
| Events | `cancel`, cancellable, at the host, before a close request closes the sheet. `close`, at the host, each time it closes. `change`, at the host, when the handle or a drag changes `expanded` |
| Custom states | `expanded` |
| Slots | Default: the content |
| Part | `impl`, the dialog |
| CSS properties | `--md-bottom-sheet-collapsed-max-height`, the collapsed height's limit, half the window's height by default |

A page writes, for example:

```html
<mx-bottom-sheet id="share" handle handlelabel="Resize" aria-label="Share">
  <mx-list>…</mx-list>
</mx-bottom-sheet>
```

and calls `showModal()` from its share button's `click`, or `show()` for a sheet that stays beside the page, such as a player.

**The order of the template** is the handle, then the content, a scroller around the slot. It is the order of focus. A browser may stop at the dialog itself and at the scroller too (`RD-197` property 7).

## Decisions

`RD-197` records each, with its reasons and what it rejects. In short:

1. **One element; the opening method is the variant** (properties 1 and 2, Q1). `show()` is the standard sheet, `showModal()` the modal sheet, as on a native `<dialog>`.
2. **`mx-dialog`'s open state, close reasons and initial focus** (properties 3, 4 and 7), so the two elements read the same to a page.
3. **The standard sheet co-exists and doesn't close itself** (property 5). It is drawn above the page's content, as the modal sheet is: the dialog is in a layer, a manual popover of the shadow tree (property 2). `show({ initial: true })` opens it with no move of focus and no motion (property 7).
4. **The modal sheet closes on Escape, the scrim and a dismissing drag,** each a close request whose `cancel` the page may prevent (property 6). No `closedby`: Material says that the scrim always closes it.
5. **Two heights, collapsed and expanded** (property 8, Q2), with `expanded` and `change`.
6. **The handle is the shadow tree's button,** named by `handlelabel` (property 9, Q3). It toggles the heights, and it is where a drag starts.
7. **The drag** (property 10) moves the top edge, settles at a height by the release's place and speed, and closes a modal sheet on a release well below the collapsed height or a fast one downward. It is a behavior on `@ydinjs/drag`'s `draggable`, which becomes a required peer dependency (property 14).
8. **Motion: a slide on the spatial spring, the scrim's fade on the effects** (property 12). Under reduced motion only the fade keeps its time. The sheet holds its own closing in every browser, and what was opened above it stays above it meanwhile.
9. **Side sheets are their own element** (property 13, Q4).

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.sheet.bottom` | `docked.container.color`, `.shape`; `docked.standard.container.elevation`, `docked.modal.container.elevation`; `docked.drag-handle.width`, `.height`, `.color`; `focus.indicator.color`, `.thickness`, `.outline.offset` | `docked.minimized.container.shape`: the page describes no minimized sheet. The deprecated tokens |
| By name | `md.sys.color.scrim`; `@ydinjs/tproc/default/motion-effects.js`'s expressive effects for the scrim's fade; `md.sys.motion.spring.default.spatial`'s stiffness and damping, or `expressive.default-spatial` and its duration, for the slide and the change of height, as P1 chooses | — |

**Literals,** each with `source`, `reviewed` and `reason` in its row, from the _Measurements_ table unless the bullet says otherwise:

- the maximum width, 640px (_Width_);
- the side margins, 56px, and the top margin, 56px, in a window wider than 640px (_Start/end margin_ and _Top margin (window width > 640dp)_);
- the top margin, 72px (_Top margin_);
- the handle's padding, 22px above and below its visible part, which makes its button 48px tall (_Drag handle padding top/bottom_, and _Touch target area_ on the _Accessibility_ tab);
- the collapsed height's limit, half the window's height (_Visibility_, _"capped at 50% of the screen height"_);
- the scrim's opacity, 0.32, `mx-dialog`'s literal with its reason.

## Prototype P1

**Why a prototype.** The drag, the two heights, the standard sheet's layer and the slide are interaction. Their quality is judged by trying them with a finger, a mouse and a keyboard, and the choices among their mechanisms change the element's structure. The prototype tests whether this design is worth adopting before the rows and the full test suite make changing it expensive. The parts that follow `mx-dialog` (properties 3, 4, 6's close requests and 7) need no prototype, and P1 may take `mx-dialog`'s code for them.

**The task, for an implementer on this branch:**

1. `mx-bottom-sheet` at its normal source paths, `packages/material-x/src/bottom-sheet/`: the element, its template, its styles from `md.comp.sheet.bottom`, and a stories file with a page that has a scrolled list behind the sheet:
   - a modal sheet with a short list, which has one height;
   - a modal sheet with a long list, which has both heights;
   - a standard sheet with a player row, beside a page that scrolls, with a positioned element of the page and a menu that opens over it;
   - each with and without `handle`, and one opened expanded.
2. **Probes, with their readings in this directory,** in Chromium, Firefox and WebKit, for the assumptions most likely to change the design:
   - **The standard sheet's layer.** The candidates: a `popover="manual"` on the dialog, shown with the dialog's `show()`; a `popover="manual"` wrapper of the shadow tree; and a fixed dialog with a `z-index`. Read, for each: whether a positioned page element covers it; whether a popover and a modal dialog opened later draw over it; whether `open`, the role `dialog`, `close` and the return of focus still hold; and whether `showModal()` still works on the same dialog after the standard sheet closes.
   - **The heights as a mechanism.** A sheet as tall as its expanded height and translated down, against a sheet whose height changes. Read whether the collapsed sheet's content can be scrolled to its end, the cost of one frame of a drag, and whether the change of height can run on a spring in the three engines.
   - **The drag.** A pointer capture on the handle, by mouse, by Chromium's emulated touch and by Firefox's synthesized touch. Read that the page doesn't scroll during the drag, that a press on the handle without a move toggles `expanded` once, and the thresholds of a release that closes the sheet.
   - **The exit.** Whether the slide down is drawn to its end in each engine, with `display` and `overlay` transitioned `allow-discrete`, as `mx-dialog`'s fade is.
3. **A short report** in this directory: the variant chosen for each probe and why, the source paths, the commit, the launch command (`aube exec just docs-dev` from `packages/material-x`), what is missing, the known defects, and a Brotli reading of `bottom-sheet/bottom-sheet`. Observations and estimates are kept apart.

**Not owed at P1:** the rows below, the visual baselines, the documentation page beyond the stories, the forced-colors rules, and the suites that list elements.

**What the owner evaluates:** the API (one element and its methods, `expanded`, `handle` and `handlelabel`), the feel of the drag and the release, the heights, the standard sheet over the page, the slide, and the size. He answers whether to continue as designed, to change direction, or to stop. The architect then amends `RD-197` where P1 left a choice, and finishes the rows below.

**The implementer stops at P1** and returns. P1 is committed and pushed on this branch at its normal source paths, and it adopts nothing for production.

## Required properties and their witnesses

**A draft.** P1 can change these rows, and the amendment after P1 fixes them. Every spec row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. The rows name no engine, except where one engine alone can show a property, and then the property is also held by a row on its mechanism in every engine.

| # | Property (`RD-197`) | Witness |
| --- | --- | --- |
| B1 | **The container.** `docked.container.color`, `.shape` on the top corners and square bottom corners, and the variant's elevation shadow. In a 412px window it is 412px wide; in an 800px window, 640px and centred; in a 700px window, 588px, 56px from each side. Its bottom is the window's bottom. | A spec row per window, per variant. |
| B2 | **The heights.** With short content, collapsed and expanded are the content's height. With long content, in an 800px-tall window, collapsed is 400px, and expanded is 728px in a 412px-wide window and 744px in an 800px-wide window. The page's CSS property changes the collapsed limit. Content taller than the sheet scrolls inside, and its wheel past the end doesn't scroll the page. | A spec row per case, and a browser row with real wheel input. It fails without the top margin, without the limit, and without `overscroll-behavior` on the content. |
| B3 | **`expanded`.** Setting it changes the height, and fires no `change`. Set before an opening, the sheet opens expanded. Each closing sets it to `false`. The custom state `expanded` matches while it is `true`. | A browser row. |
| B4 | **The handle.** Without `handle`, no handle is drawn, and Tab doesn't reach it. With `handle`, the visible part is `docked.drag-handle.width`, `.height` and `.color`, centred, 22px below the sheet's top; its button is 48px tall across the sheet; under keyboard focus it draws the set's focus indicator. | A spec row with and without `handle`, and in RTL. |
| B5 | **The handle toggles.** A real click, Space and Enter on the handle each toggle `expanded`, and each fires one `change` at the host. With content that fits and has a button, Tab from before the open sheet reaches the handle and then the button. Before the handle, only the dialog itself may have taken focus, and between the handle and the button, nothing. Shift+Tab from the button goes to the handle. | Browser rows with real input. The Tab row presses until the handle has focus, and lists each stop before it. It fails with the content before the handle in the template. |
| B6 | **The handle's role and name.** The handle is a `button` named by `handlelabel`. The sheet's role is `dialog`, named by a host `aria-label`, or by a host `aria-labelledby` that references a slotted heading. | In Chromium's tree, the roles and names. In every engine, a row on its mechanism. The feature proof reads Firefox's and WebKit's trees with a probe. |
| B7 | **The standard sheet.** `show()` opens it: `open` is true, `:modal` doesn't match, a page button takes a real click, and no backdrop is drawn. A positioned page element with `z-index: 10` doesn't cover it, and a popover opened after it draws over it. Escape inside it and on the page, and a real click outside it, leave it open and fire nothing. With `pointer-events: none` that the page sets on the sheet, a real click at the sheet's place reaches the page. | Browser rows with real input, and `elementFromPoint` over the sheet and over the later popover. It fails with the probe's plain non-modal dialog. |
| B8 | **The modal sheet.** `showModal()` opens it: `:modal` matches `impl`, a page button can't take focus, and the scrim is `md.sys.color.scrim` at 0.32, or the page's `--md-sys-color-scrim` at 0.32 when the page sets it on the sheet. Escape, and a real click on the scrim, fire `cancel` at the host, then close it, with `returnValue` `""` and focus back on the opener. With `cancel` prevented, the click leaves it open. A real click on the sheet's own box leaves it open. A `cancel` that bubbles from a slotted element leaves it open, and the page's listener on the host gets that event alone, with that element as its `target`. `mx-dialog` has the same row on its own element. | A spec row on the backdrop, and browser rows with real input. |
| B9 | **The variants exclude each other.** `showModal()` on a sheet open with `show()`, and `show()` on a sheet open with `showModal()`, throw `InvalidStateError`. So do both on a closed sheet in the `beforetoggle` of another popover that closes, and the sheet stays closed and opens after that event. The method that opened the sheet, called again, does nothing: focus and `returnValue` stay. After `close()`, the other method opens the other variant. | A browser row. |
| B10 | **Close reasons.** `close('ok')` closes either variant without `cancel`, with `"ok"`. `requestClose('x')` fires `cancel`, then closes with `"x"`, and a prevented `cancel` keeps it open. Each opening sets `returnValue` to `""`. The host fires `close` once per closing, and so it does, with no `cancel`, when the page removes the open sheet or appends it to another parent. A standard sheet that closes with focus in it returns focus to the opener, and one that closes with focus on the page leaves it there. The dialog's own events don't reach a listener on the document. | Browser rows, per variant. |
| B11 | **Initial focus.** By either method: with `autofocus` on a slotted element, it; else the first slotted element that takes focus; else the dialog. Never the handle, also with `handle` and content in which nothing takes focus. `show({ initial: true })` leaves focus where it is, and no animation runs. A later close has its motion. | A browser row per case, per variant, and one for `initial`. It fails without the sheet's own step, in the engines that focus the dialog. |
| B12 | **The drag.** A real pointer drag on the handle moves the sheet's top edge with the pointer, and the page doesn't scroll. A press that travels less than 8px, sideways included, toggles `expanded` once, and one that travels 10px sideways changes nothing and doesn't toggle. P1's ten releases read as in [its checks](checks/drag.txt): from collapsed, down 150 or 190px slowly settles collapsed, down 220px slowly or 80px fast fires `cancel` and closes a modal sheet; from expanded, down 150px slowly stays expanded, down 200px slowly or 150px fast collapses with one `change`, and down 420px fast closes it. With `cancel` prevented, a closing release settles collapsed. A standard sheet released there settles collapsed and stays open. Escape during a drag leaves the sheet open at the height it had, and fires nothing. A press, then Escape, then the release, closes a modal sheet with `expanded` false and no `change`. After `close()` during a drag, later moves of the pointer don't change the closing sheet's height, and after it or a removal of the sheet during a drag, the release fires nothing and leaves `expanded` false. A drag of the content scrolls the content and doesn't move the sheet. **A flick:** two moves 16ms apart at 0.8px/ms expand a collapsed sheet upward, and close a modal sheet downward. Four such moves at 0.6px/ms do so after a slow drag, and moves at 0.4px/ms never do. Four moves of 40px, 60ms apart, do so too, and four of 24px, 60ms apart, don't. **An uneven end,** with moves 16ms apart: four of 16px and a last one of 2px do so too, and ten of 3.2px and a last one of 12px don't, upward and downward. **A throw back:** from collapsed, down 300px and then, after a rest, 80px up fast expands the sheet with one `change` and no `cancel`, and leaves a sheet of one height open at that height. **An interruption:** with `pointercancel` in place of the release, up 200px expands the sheet with one `change`, and down 300px leaves a modal sheet open and collapsed, with no event. **A hidden sheet:** with `hidden` set during a drag up by 200px, the release fires nothing and leaves the sheet open, and shown again it has the height that it had before the drag. | Browser rows with real mouse input, and touch where the driver gives it, in a 412×800 window. The flick's rows fix the time of each pointer event, because the driver's own times vary. |
| B13 | **`hidden`.** An open sheet with `hidden` stays open, and modal when it was, and shows again without it. | A browser row. `tests/core/hidden.browser.test.ts` opens the sheet before its rows. |
| B14 | **Motion.** Opening slides the sheet up from below the window, and closing slides it down, on the spatial spring; a change of height moves the top edge on the same spring; the scrim fades on the effects. Under `prefers-reduced-motion: reduce`, the slide and the change of height take no time, and the fade keeps its time. During a drag, nothing transitions. | A browser row on the running animations and the computed transitions. `tests/reduced-motion.browser.test.ts` lists the sheet. |
| B15 | **Forced colors.** The container draws a 1px `CanvasText` edge along its shape, and the handle's visible part is `CanvasText`. While the dialog has focus from the keyboard, its outline is the browser's ring, and not the edge. | A spec row under the existing emulation command, skipped in WebKit as the package's other forced-colors rows are. |
| B16 | **The closing,** per variant. For `close()`, and for Escape, the scrim and a dismissing drag of the modal sheet: frames are drawn between the open place, or the drag's, and the closed one, and the sheet's height doesn't change in them. At a fixed time of the closing, the sheet covers a page element with `z-index: 10`, the modal sheet's scrim is partly faded, a real click at the sheet's place reaches the page, and nothing in the sheet takes focus. `close` has fired and focus is on the opener before the motion ends. After it, the sheet has no box. Under `reduce`, the slide takes no time. | Browser rows. They fail in Firefox and WebKit with an exit in CSS alone. |
| B17 | **The order above the page,** per variant. A modal dialog, a manual popover and an `mx-snackbar`, each opened over the open sheet and overlapping it: at a fixed time of the closing, the overlap shows the thing above, and not the sheet or its scrim. The same for a dialog opened during closing. | Browser rows that read the overlap's pixels: the closing sheet takes no press, so `elementFromPoint` finds the thing above in any case. |
| B18 | **Interrupted.** The method that opened the sheet, called during closing, continues from the drawn place, and with the manual popover of B17 still open, puts the sheet over it. The other method opens at once. A sheet removed while it closes, and connected again, is closed with no box, has fired `close` once, and opens as before. A sheet that `moveBefore()` moves is open, with no event, when the browser keeps the layer of a plain element shown through the same move, and closed with one `close` when it doesn't. The row is skipped where the browser has no `moveBefore()`. | Browser rows. |
| B19 | **A long text from the keyboard.** The sheet has `handle` and one slotted text, taller than the sheet, in which nothing takes focus. Tab from the handle focuses the content's scroller, and End scrolls it to its end. With `tabindex="0"` on the text, the opening focuses the text, and End scrolls the content to its end. | Browser rows with real input. The first does the same with a plain scrolling `<div>` of the page that holds such a text, and is skipped where Tab doesn't stop at that one. It fails with the slot as the scroller. The second runs everywhere. |
| B20 | **The window's present width.** The sheet's width and top margin are those of the window that it is drawn in, whatever the window was before. With no other sheet in the page: a sheet is drawn in an 800px window and removed, the window becomes 412px wide, and a new sheet is 412px wide with 72px above it, expanded. A sheet is drawn in a 412px window and removed, the window becomes 800px wide, and the same sheet, connected again, is 640px wide with 56px above it. In a 640px window the sheet is 640px wide with 72px above it, and in a 641px window 529px with 56px. | Spec rows, per variant for the first two. The first two fail on a media query of the window's width in the sheet's styles, in the engines that keep its old result. |

**Witnesses for the implementer's report, drafted:**

- the standard sheet drawn as the probe's plain non-modal dialog: B7's covering row fails;
- the sheet's initial-focus step removed: B11 fails;
- `focusDialog` without its last `dialog.focus()`: B11's row with `handle` fails, because the native dialog focuses the handle in the three engines ([probe](checks/removal.txt)). No row of `mx-dialog` fails in Chromium, whose native dialog already has focus there;
- no `close()` when the host leaves the document: B10's removal row fails;
- the close at every disconnection: the `moveBefore()` row of the hook and of B18 fails where the browser keeps the layer;
- the close only when the host is out of the document: the hook's `append()` row fails;
- the reset of `returnValue` removed: B10 fails in Firefox, which runs that file only, as the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) allows;
- the host's `cancel` not forwarded to the dialog's: B8's and B12's prevented rows fail;
- `closedby` other than `any` on the modal sheet: B8's scrim row fails;
- `change` fired when the page sets `expanded`: B3 fails;
- the top margin removed: B2 fails;
- `touch-action` removed from the handle: B12's touch row fails where it runs;
- the reduced-motion multiplier left off the slide: B14 fails;
- the scrim's colour written as a literal: B8's row with `--md-sys-color-scrim` fails;
- the closing left to transitions of `display` and `overlay`: B16 fails in Firefox and WebKit, which run that file only;
- the layer hidden at the close and not at the end of the closing: B16's covering row fails;
- the modal sheet's dialog shown as a popover at the close, in place of the layer: B17 fails;
- `initial` ignored: B11's row fails;
- the content before the handle in the template: B5's Tab row fails;
- the slot as the scroller: B19's first row fails in Chromium. Firefox makes such a slot a Tab stop too, so the row passes there;
- the wide window's margins in `@media (width > 640px)`: B20's row on the new sheet fails in WebKit, and its row on the sheet connected again in Firefox, which run that file only;
- the forced-colors edge on the focused dialog too: B15 fails;
- the behavior's `settle` treating Escape as a release: B12's Escape row fails;
- the release's speed left at 0: B12's fast rows fail;
- a mean that starts at 0, as at `2081d97f4`: B12's flick of two moves fails;
- a mean that keeps the moves before the last 50ms: B12's flick after a slow drag fails;
- a mean of the last 50ms alone, as at `02ee2a5e5`: B12's flick of moves 60ms apart fails;
- a speed of the last two moves alone, whatever their time: B12's uneven ends fail, the four of them;
- the place of a release read before its direction: B12's throw back fails;
- an interrupted drag that settles nothing, and one that requests the close: B12's interruption rows fail;
- a release of a hidden sheet settled by its place: B12's hidden row fails;
- the host's `cancel` fired for any `cancel` that reaches the dialog: B8's row on the slotted element fails, and so does `mx-dialog`'s;
- the behavior's `start` drawing nothing: B12's 10px sideways row expands the sheet;
- the drag going on after a close: B12's row on `close()` during a drag fails;
- `pointer-events: auto` on the dialog: B7's row with the page's `none` fails.

**Engines.** The layer, initial focus, the drag and the exit differ between engines, so the unit asks for a feature proof.

## Visual rows

`tests/bottom-sheet/bottom-sheet.visual.browser.test.ts`, drafted. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a modal sheet, collapsed, with `handle` and a list, over a page in a 412×915 window. The scrim is visible.
- **V2:** V1 expanded.
- **V3:** V1 in a 1200×800 window, at 640px and centred.
- **V4:** a standard sheet with a player row over a page, in a 412×915 window, with no scrim.
- **V5:** V1 with the handle under keyboard focus.
- **V6:** V1 in forced colors.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The sheet's package registered from its `styles/tokens.ts` |
| spec | `tests/bottom-sheet/bottom-sheet.spec.browser.test.ts` | B1, B2's sizes, B4, B8's backdrop, B15, B20 |
| browser | `tests/bottom-sheet/bottom-sheet.browser.test.ts`, `bottom-sheet-drag.browser.test.ts`, `bottom-sheet-motion.browser.test.ts` | B2's wheel, B3, B5 to B14, B16 to B19 |
| visual | `tests/bottom-sheet/bottom-sheet.visual.browser.test.ts` | V1 to V6 |
| suites that list elements | `tests/axe.browser.test.ts` (both variants, open), `hidden.browser.test.ts`, `reduced-motion.browser.test.ts`, `traits-baseline.browser.test.ts`, `press-target`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The element, as each suite lists the others |
| site | `packages/site/tests/rows/components.node.test.ts` | The component pages are one more, _Show_ is on three pages, and it opens the sheet, which each of its own buttons closes, by each way of the dialog's row |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

**`src/bottom-sheet/bottom-sheet.mdx`** and **`bottom-sheet.stories.tsx`,** one page for both variants:

- a modal sheet of actions, as an alternative to a menu on a phone, each action calling `close(value)`;
- a modal sheet of a long list, with `handle`, that expands by the handle and by a drag;
- a standard sheet beside the page, such as a player, that the page closes with `close()`, and one that is open when the page loads, with `initial`. Nothing had focus before that sheet, so the page moves focus itself when it closes with focus in it;
- `show()` and `showModal()` throw while another popover, such as a menu, is opening or closing: the page calls them from that popover's `toggle` listener, as `mx-snackbar`'s page says of `show()`;
- **the scrim's colour:** `--md-sys-color-scrim` on the sheet changes its own scrim, and on the page every scrim. `::part(impl)::backdrop` doesn't reach the scrim. This stands beside the bullet above, as the element's two limits (`repo:RD-159` property 6);
- `expanded` set by the page, from a button of its own when there is no handle, and before an opening;
- unsaved input: the page prevents `cancel`. The browser can still close the sheet on an Escape, as `mx-dialog`'s page says;
- a file input in the sheet fires a `cancel` of its own when the user dismisses its picker, and it bubbles to the sheet, so the page checks the event's `target`, as for `change`. `mx-dialog`'s page says the same;
- a fast release upward expands the sheet from any height, so the bullet on the release that requests the close excepts it;
- in Safari before 27.3, a click on the scrim does nothing, and Escape in an open menu or select in the modal sheet closes the sheet too;
- a list in the sheet lies on the sheet's color. An item paints its own container color, so the page gives the items that aren't selected a transparent one, with `--md-list-item-container-color`. The page says so with the rule, as the search view's page does, and the rule leaves a selected item its fill. Each list in a sheet of the examples has it, and the page's own list behind the sheet doesn't;
- a page that removes an open sheet calls `close()` first: a removal closes the sheet and fires `close`, but doesn't return focus. The `close` event's JSDoc says the first part too. With `moveBefore()`, the sheet stays open where the browser keeps it above the page, as Chrome does;
- a long text in which nothing takes focus, such as terms: the page gives it `tabindex="0"`. The opening then focuses it, and the keyboard scrolls it in every browser. Without it, the keyboard doesn't reach the text in Safari's engine;
- naming: `aria-label`, or `aria-labelledby` on a slotted heading, and `handlelabel`;
- the collapsed height's CSS property, and `::part(impl)` to change the maximum width;
- a collapse or close button in an app bar at the expanded height, which the page slots;
- on expanded windows, a side sheet in its place, once the package has one;
- what isn't built: Android's predictive back, and a minimized standard sheet.

**The package's other documentation:** `README.md` lists `mx-bottom-sheet` under _Components_. `src/list/list.mdx` says _"install `@ydinjs/drag`, an optional peer dependency"_, and calls it a peer dependency, as `sortable-list`'s JSDoc does (work item 3).

**The site's page,** which its build and its rows ask of the unit that gives a component its first element ([`repo:RD-172`](../decisions/RD-172.md) properties 7 and 12, [`repo:RD-169`](../decisions/RD-169.md) property 5):

- `packages/site/src/components/elements.ts` gives `components/bottom-sheets` its element, `components-entry.ts` imports it, and `pages.ts` lists it in `OPENED_BY_SCRIPT`. The icon and the roadmap's entry are there already;
- `content/bottom-sheets.ts`, the entry: a sheet of actions with `handle` and `handlelabel`, the token set `md.comp.sheet.bottom`, the list on the sheet's color in the markup itself, so that the code that a visitor copies draws what the page shows, a preview of what the sheet looks like, because a closed sheet draws nothing, and notes on the role, the name, the keyboard and the handle;
- _Show_ opens the modal sheet, because the script calls `showModal()` where an element has it. A press on the handle changes the height and doesn't close the sheet.

## Work

After P1's checkpoint and the amendments, the branch merges `main` with #900's units 1 to 7. The unit is one pull request, because the plan and its implementation are one unit. It is large, so it has four steps in this order. Each step is committed and pushed with its own rows passing, and a new session can take over between two of them.

1. **`Drag.timeStamp`** in `@ydinjs/drag`, as [`drag:DRD-83`](../../packages/drag/.plan/decisions/DRD-83.md) says: the field, `draggable`'s documentation, its contract row, and the ceilings at their readings. #869 changes the same kernel file and the same ceilings. Whichever merges second reads the ceilings again.
2. **What the dialogs share,** in `core/utils/`:
   - the focus of an opening and the host's `cancel` and `close`, which `mx-dialog` has in its own file, each become one function that both elements use. `mx-dialog` doesn't change for a page: its rows pass unchanged. `mx-side-sheet` and the pickers' dialogs need the same two, so a copy in the sheet would be the first of several;
   - the layer and the held closing, one mechanism with one source for its styles too. It knows neither heights nor a slide: it holds the dialog's place, its scrim and its drawing until the component's own motion has ended. `mx-side-sheet` and, with #944, `mx-dialog` use it later, so it is in `core/utils/` from the start, though the sheet is its one user (`repo:RD-205` property 4 places a hook by its users). This unit doesn't put `mx-dialog` in the layer. **The hook always shows the layer,** as both variants of this sheet need. The side sheet's standard form doesn't show it (`repo:RD-221` property 2 and its reasons), and #937's unit extends the hook for that form and for the change of variant (its property 7). Whether the layer is shown can't tell that form what a move left of it. This unit adds nothing for them.
3. **The element.**
   - `src/bottom-sheet/`: `bottom-sheet.ts`, `bottom-sheet.tpl.html`, `styles/` (`tokens.ts`, `main.styles.css`), and `hooks/`, from P1's code, as [the review's rules](#what-the-owners-review-changes-here) have it, with the drag as a behavior on `draggable` as [the probe](probes/draggable-sheet/bottom-sheet.ts) writes it. Where the probe reads `performance.now()`, the behavior reads `Drag.timeStamp`. The behavior's `start` draws the first position, because the sample that activates reaches `start` and not `move`. The controller is made in the constructor and never destroyed, so its listener on the handle is one that `CONTRIBUTING.md` _Component listeners_ allows. A close cancels a drag through the controller. The dialog is in the layer (`RD-197` property 2), and P1's `popover` on the dialog and its return of focus go.
   - `files.json`, `package.json`'s exports through the usual build, and `react.ts`. `package.json`'s `peerDependenciesMeta` stops marking `@ydinjs/drag` optional (property 14). `sortable-list`'s JSDoc and `list.mdx`, which call it an optional peer, say that it is a peer dependency, and `tests/package-entries.node.test.ts` reaches `@ydinjs/drag` from `bottom-sheet/bottom-sheet` as from `list/sortable-list`.
   - The rows B1 to B20, and the suites that list elements.
4. **What shows it:** the documentation pages, the site's page with its rows, and the visual rows. Then the report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head. Once the pull request has its number, the status sentences of `RD-197`, of `DRD-83`, of `RD-159`'s amendments of 2026-12-22 and 2026-12-23 for this element, and of `RD-172`'s amendment of 2026-12-23.

How the template places the handle and the content, how the behavior is written within `RD-197` property 10, and whether the sheet shares `mx-dialog`'s scrim literal are the implementer's.

**No row tells the input's time from the hook's on the sheet,** because without a long task the two read the same ([assessment](drag-assessment.md#what-doesnt-fit)). `DRD-83` property 4's row holds the field, and the feature proof reads in the source that the behavior uses it.

**What drag's kernel does outside the sheet,** its listeners on the window and its reads of the document's focus, is the fourth exception of [`repo:RD-125`](../decisions/RD-125.md) property 2. The sheet's own code needs none, because the native dialog returns focus.

## What the owner's review changes here

The owner's review of 2026-12-21 (#900) decided `repo:RD-203` to `repo:RD-209`, read again on 2026-12-23 with their amendments, on `main` at `be900149d` and, for `RD-205` to `RD-207`, at `d80bf83bd` on #996's branch. `CONTRIBUTING.md` states their rules. They change how the element's code is written. They change no property of `RD-197`, no row and nothing that a page sees.

| Decision | For the sheet |
| --- | --- |
| [`RD-203`](../decisions/RD-203.md), the state `focus-visible` | Nothing. The sheet's root doesn't delegate focus, so the sheet has no such state. The handle draws its own focus indicator |
| [`RD-204`](../decisions/RD-204.md), `ChildContext` | Nothing. The sheet has no parent and no children of the package, and calls `internals` only on itself |
| [`RD-205`](../decisions/RD-205.md), hooks | **Changes the code.** P1's and the probe's constructors hold two behaviours, and each becomes a hook: the handle's press and drag in `bottom-sheet/hooks/`, and what the dialog's `cancel` and `close` do, with the held closing, in `core/utils/` ([Work](#work), step 2). The constructor finds the elements, connects the hooks and doesn't call `use` |
| [`RD-206`](../decisions/RD-206.md), names | **Changes the code.** The constructor assigns `dialog` and `content` straight to their private fields, and `#open` reads `this.#dialog` with no local variable beside it. P1's `#hidePopover` goes with the sheet's own return of focus |
| [`RD-207`](../decisions/RD-207.md), observers | One line. `useDialogLayer` observes `open` of the dialog in the host's own shadow tree, which its property 5 allows. The lint rule that #1110 turns on doesn't tell a shadow tree from the page, so the line has a suppression with that reason. `useARIA` and `useARIAReferences`, which it calls, are among the exceptions, and `handle` and `handlelabel` come from its trait |
| [`RD-208`](../decisions/RD-208.md), includes | Nothing. The template has no shared part |
| [`RD-209`](../decisions/RD-209.md), lint | `just lint` checks these rules on the sheet, all of them once unit 7 has merged. P1's files pass the rules that are on at `be900149d`. An exception is a suppression with its reason |

## What `main` changed by 2026-12-23

By the architect, on the coordinator's task, at `be900149d` merged into this branch. The merge had no conflict. The merged tree typechecks, and P1's files pass the linters. Where a row below says _nothing_, the decision or the change was read against the sheet and asks nothing of it.

| What merged | For the sheet |
| --- | --- |
| #900's units 1 to 5, and `CONTRIBUTING.md`'s rules (#970) | [The section above](#what-the-owners-review-changes-here). The rule on pointer gestures is met by property 10, and the sheet has no enumerated attribute, so `repo:RD-194` asks nothing |
| [`RD-226`](../decisions/RD-226.md), the kinds of component (#960, #965) | The sheet stays a native container, by the new questions too. `RD-197` property 2 names them |
| [`RD-228`](../decisions/RD-228.md), who owns what the user changes (#960) | `open` and `expanded` are the component's, as they were. Properties 3 and 8 say so |
| [`RD-203`](../decisions/RD-203.md) property 3 and [`RD-220`](../decisions/RD-220.md) property 1, the page's `pointer-events` | **A new requirement.** The side sheets' probe gave the layer `pointer-events: none` and the dialog `auto`, which replaces a page's `none`. A layer with no size needs neither ([`layer-press.ts`](probes/layer-press.ts), [output](checks/layer-press.txt)). `RD-159` property 6, `RD-197` property 2 and B7 |
| The site's component pages ([`RD-172`](../decisions/RD-172.md), [`RD-169`](../decisions/RD-169.md)), which were on `main` before the plan and which it left out | **Work that the plan missed.** `verify` fails on an element that the site doesn't classify, and on a component that has a page and no entry. [The site's page](#documentation-pages) and `RD-172`'s amendment |
| [`RD-223`](../decisions/RD-223.md), a tooltip's text (#971), the cards' focus (#972), Firefox's import maps (#969) | Nothing |
| [`RD-211`](../decisions/RD-211.md), lint errors | The implementer repairs by hand the ones that the unit causes |

**Found while reading, with no change on `main` behind it:** property 10 didn't say what a close during a drag does, property 6 didn't name Safari's limits, and two documents beside `sortable-list`'s JSDoc name what the sheet changes, `list.mdx` and the package's `README.md`.

**#944** (`mx-dialog` closes without its fade in Firefox and Safari): this unit doesn't touch `repo:RD-151` property 11, and `mx-dialog` closes after it as before. It brings to `main` what the repair needs: `RD-159` property 6, which already allows `mx-dialog` the layer, and the shared mechanism of step 2, with the condition on `moveBefore()` that `repo:RD-151` property 14 (#1045, on `material-x/dialog-moved-1`) needs of it. #944's own text says nothing of a move, and needs no change. The architect who amends property 11 also adds to #944 the witness for the page's `pointer-events`, which `RD-159` property 6 now requires there too.

**What a user sees that the plan didn't say:** nothing of the sheet. The site gets a Bottom sheets page.

### Texts for the project's documents

A documentation unit of its own brings these to `main` after this unit's merge, because a feature's pull request doesn't change them and the owner merges them. No file is changed here.

**`.agents/docs/architecture.md`, §Components:**

1. The first paragraph's sentence _"If a native container's template wraps `.host`, or puts an element of its own beside it, these break without an error."_ becomes: _"If a native container's template puts an element of its own beside `.host`, or wraps it in anything but a layer, which the next item describes, these break without an error."_
2. _Native container_, after the sentence on what stands beside the element: _"One element of the component may be around a `<dialog>` that can be modal, when the component draws its own closing: the layer, a `<div popover="manual">`, which is then the root element. It keeps the dialog's place in the top layer until the closing has been drawn, and its backdrop is the scrim. It takes no press, and the component's sheets give the open dialog no `pointer-events`, so the page's applies. [`repo:RD-159`](../decisions/RD-159.md) property 6 names the components that may have it, and another one is a question for the owner."_
3. Its item on a `<dialog>`'s focus target ends with: _"In `mx-bottom-sheet` it is the element that [`repo:RD-197`](../decisions/RD-197.md) property 7 chooses, and its shadow root delegates no focus either."_ Its list of components has `mx-bottom-sheet` after `mx-dialog`.
4. The three points on who owns a state: in the second, _"`expanded` and the split button's `open`"_ becomes _"the navigation rail's `expanded` and the split button's `open`"_, because the sheet's `expanded` is under the third. The third names `mx-bottom-sheet` among the components that open a surface, with `repo:RD-197` property 3, and gives its `expanded` as the example of how a surface is shown.
5. The list of what the package contains has _"bottom sheets"_ after _"badges"_.

**`.agents/docs/accessibility.md`,** a section _Bottom sheet_ between _Badge_ and _Button_, checked against the merged element when it is written:

- _Fulfilled:_ the sheet is a native `<dialog>` with the role `dialog`, named by the host's `aria-label` or by an `aria-labelledby` that references a slotted element. The modal sheet makes the page inert, and the standard sheet leaves it interactive. Opening focuses a slotted element with `autofocus`, else the first slotted element that takes focus, else the dialog, and `show({ initial: true })` moves no focus. Closing returns focus at the close. The handle is a native `<button>`, the first of the sheet's controls in the Tab order, named by `handlelabel`. Firefox and Safari's engine stop at the dialog itself before it, which shows their focus ring, in forced colors too. The handle is 48px tall, and Enter, Space or a press does what a drag does, so no height needs a drag. From the close on, nothing in the sheet is in the accessibility tree. Under reduced motion only the scrim's fade keeps its time. In forced colors the container has an edge.
- _Missing, `[Docs]`:_ the page names the sheet, and gives `handlelabel` with `handle`. The initial focus doesn't look inside a slotted element. The page gives a long text in which nothing takes focus `tabindex="0"`, because Tab doesn't stop at a scroller in Safari's engine. A page that removes the open sheet closes it first, so that focus returns. The browser can close the modal sheet on an Escape whose `cancel` the page can't prevent. The limits in Safari before 27.3 (#787). The handle doesn't announce which height the sheet has.

**`packages/material-x/README.md`, _Usage Notes_,** which `RD-228` made false and #960 didn't change: _"All components are designed as controlled: they reflect state through attributes/properties and fire events, but do not update themselves. Your app is responsible for writing state back."_ becomes _"A choice, and each other state that an attribute sets, is your app's: the component fires an event, and your app sets the state. The text of a field and the number of a slider are the user's, and the component changes them. A component that opens a surface, such as a dialog, a menu or a bottom sheet, owns whether it is open."_ The item _"For `mx-text-field`, update `value` in response to `input` or `change`."_ goes.

### After step 2, 2026-12-23

The implementer asked for two readings at `6769f3bda`, and the architect confirms both: `RD-197` property 12 has the removal, and step 2 of [Work](#work) the hook's scope. B10, B11, B18, two witnesses, the bullet on a removal in _Documentation pages_ and the sentence on it in the text for `accessibility.md` are new. The code of step 2 didn't change for them; the section below changes it for `moveBefore()`. Its two workarounds stay: the trial before the layer is hidden keeps `RD-159` property 6, which leaves a refused opening's component as it was, and the write of `currentTime` keeps property 12's reopening from the drawn place.

### Before step 3, 2026-12-23: `moveBefore()`

`RD-197`'s third amendment of the day changes what the hook of step 2 does, so **step 3 begins with it,** in `core/utils/useDialogLayer.ts` and its test file:

- **The condition.** When the host is disconnected, the hook closes the dialog and ends a closing only if the layer isn't shown any more. The browser has hidden the layer by then in each move but a `moveBefore()` in Chromium. `isConnected` doesn't serve: it is true in the callback for an `append()` to another parent. The hook's JSDoc says _"A host that leaves the document closes its dialog, with no motion"_, and gets the exception.
- **Two rows,** per variant, and a third for a closing:
  - an open dialog whose host is appended to another parent is closed, with one `close` and no box. No row had this case: with `isConnected` as the condition, the others pass in Chromium;
  - an open dialog whose host `moveBefore()` moves is open, modal as it was, drawn at its place, with no `close`, when a plain element with the same layer and dialog keeps its layer shown through the same move. Otherwise it is closed, with one `close`. The plain element stands for the browser, so the row names none. It is skipped where the browser has no `moveBefore()`;
  - a closing dialog whose host `moveBefore()` moves ends its closing, with no box, and isn't inert.
- **Tried:** [the patch](probes/move-before.patch.txt) has the condition and the rows. Its 53 rows pass in Chromium and Firefox. In WebKit 49 pass and 4 are skipped. The close at every disconnection fails 2 of them in Chromium, and `isConnected` fails 2 in Chromium. It is an example, and not a required text. It leaves the JSDoc's sentence as it was.
- **The parent of the `moveBefore()` row has been styled before the move.** Chromium runs the opening's motion again when the parent was added in the same task ([probe](checks/move-before.txt), _new_). It does so for any element with `@starting-style`, `mx-dialog` included, so the sheet adds nothing for it.

B10, B18, two witnesses and the documentation's bullet on a removal follow. **Not read:** a drag of the handle that is in progress at a `moveBefore()`.

**Step 1** is finished before step 3 with the row of `drag/drag-time-1` at `2bcec95f3`, which holds `drag:DRD-83` as amended this day.

### During step 3, 2026-12-23: the Tab stops

The implementer asked at step 3 whether the dialog gets `tabindex="-1"`, because it is a Tab stop before the handle in Firefox and WebKit. It doesn't, and `RD-197`'s fourth amendment of the day says why. The [probe](probes/tab-order.ts) and its [output](checks/tab-order.txt) have his readings and two more, which change the element:

- **The template:** the scroller becomes an element around the slot, such as `<div class="content"><slot></slot></div>`, and takes the slot's rules. The slot is still what `focusDialog` reads.
- **The styles:** under forced colors, the container's edge doesn't apply to the dialog while `:focus-visible` matches it, so the browser's ring draws there. The edge as it is hides the ring.
- **The rows:** B5's Tab row, B15 and B19, with three witnesses. B4 no longer says that nothing in the shadow tree takes focus.

Before this section, B4 said _"no handle is drawn and nothing in the shadow tree takes focus"_, and B5 ended _"Tab from before the sheet reaches the handle first, then the content."_ B19, B15's sentence on the ring and the documentation's bullet on a long text didn't exist. The text for `accessibility.md` said _"first in the Tab order"_ and had neither the dialog's stop nor the long text.

**`mx-dialog` has both defects on `main`,** the scroller that is a slot and the edge that hides the ring ([probe](probes/dialog-focus.browser.test.ts.txt), [output](checks/dialog-focus.txt)). `mx-search-view` has the first. They are #1051 and #1052, and this unit doesn't repair them.

**Not read:** Safari itself, a screen reader, and forced colors on a real Windows theme.

### After step 3, 2026-12-24: the wheel and the window's width

The implementer asked for two rulings at `c6e8cfff6`.

**1. B2's wheel row is skipped in Firefox: accepted.** Playwright's wheel can't show the property there, with or without `overscroll-behavior` ([probe](../dialog-1/probes/overscroll.ts), [output](../dialog-1/checks/overscroll.txt)). It is the limit of an instrument (`repo:RD-12` property 5), and `mx-dialog`'s row has the same condition. The row on the computed `overscroll-behavior` holds the mechanism in every engine. The stopping boundary now lists the condition. Before, its first item ended at _"a touch row where the driver gives no touch"_.

**2. The window's width: the sheet changes,** as `RD-197`'s amendment of 2026-12-24 says. Its property 11 has the rule, and B20 its row. The [probe](probes/window-width.ts) and its [output](checks/window-width.txt) read, in the three engines:

- **WebKit** draws a new element, and one connected again, by the `@media` result from before the window crossed 640px, when none was connected at that moment. A new sheet in a window that went from 800px to 412px is 300px wide. A change of 1px corrects it.
- **Firefox does the same to an element that is connected again,** and not to a new one. The implementer's report names WebKit alone.
- **Chromium** is right in every case.
- **Three forms without that `@media` in the shadow tree are right in every case in the three engines:** the margins from `100vw` with a step at 640px, a document sheet's property with a style query, and a size container query on the layer.

**The approach: the margins from `100vw`.** It changes the sheet's own styles alone. The document sheet would put a rule of one component into every page's document. The container query needs a layer as wide as the window, and the layer of `repo:RD-159` property 6 has no size, so that it takes no press. [The patch](probes/window-width.patch.txt) has the approach and two rows per variant. It is a trial, and not a required text, and it applies to the branch at `08169891e`. Its comment in the styles names #661, and the comment of the element names [WebKit bug 328087](https://bugs.webkit.org/show_bug.cgi?id=328087) instead. The implementer's report says that the code has no workaround, and changes with it.

**The patch's readings,** one engine at a time:

| What ran | WebKit | Firefox | Chromium |
| --- | --- | --- | --- |
| The spec file with the patch's rows, on `c6e8cfff6`'s styles | 3 of the 4 rows fail on their values | 2 of the 4 fail, the sheet connected again | passes |
| The spec file with the patch | passes | passes | passes |
| The sheet's four files and `useDialogLayer`'s, with the patch | 194 pass, 13 skipped | 202 pass, 5 skipped | 207 pass |
| The sheet with the patch at 639, 640, 641, 700 and 752px | 639, 640, 529, 588 and 640px wide, with 72px above it up to 640px and 56px from 641px | the same | the same |

An earlier run in Chromium on `c6e8cfff6`'s styles had one failure after 76 s, with no wrong value in its summary. It didn't come back: the same file passes there in 28 s.

**Size,** Brotli bytes: `bottom-sheet/bottom-sheet` is 6292 with the patch and 6275 without it, of 6400. `complete` is 58270 and 58302.

**A limit, accepted:** where the page's root has `overflow-y: scroll` and the browser draws a classic scrollbar, Chromium's `100vw` leaves the scrollbar out, and a media query doesn't. In a 650px window it is 635px there, so the sheet takes the wide window's margins up to a scrollbar's width later. Firefox and WebKit read 650px, and so does Chromium when the root's `overflow` is `visible`.

**B3's failure in WebKit: the row fails when its page doesn't run for more than a second, with either styles.** Once, with the patch, the row _should be false after a removal, with no change_ read no `close`, in a run that ended with 61 of 149 rows reported. The browser fires `close` in a task after the removal. The row polls for it, and Vitest's poll ends after 1000ms with no last look. When the page doesn't run between the first look and that task for longer than that, the row fails and `close` follows at once. Readings ([probe](probes/removal-stall.browser.test.ts.txt), [output](checks/removal-stall.txt)):

- a stall of 1200ms after the first look fails the row 5 times of 5, with the failure's message, and `close` has fired after it. A stall of 500ms fails it 0 times of 5. **Both hold on `c6e8cfff6`'s styles too, so the patch isn't the cause;**
- with WebKit's processes stopped from outside for 1.5 s at a time, the row fails with `close` 1ms after the poll's end;
- `close` is late and never lost: 900 removals each fired it, at most 126ms after the removal, on one CPU beside the other files. The five files pass in WebKit in 9 runs of 9, on one CPU too.

**That this happened in that run is inferred,** because its transcript is lost. The readings give the same message and no other way to it, and a run that didn't get to its end fits a machine that had stopped serving it. What stopped the page isn't known. **No row changes for it:** each row that polls has the same limit.

**No finding of the project's own.** At `c6e8cfff6` the sheet has the package's one `@media` on the window's size, and it isn't on `main`.

**No report to WebKit, for the width or for #661.** Both are WebKit bug 328087, of 2026-10-19, which is open on 2026-12-24 with an unmerged repair ([pull request 77596](https://github.com/WebKit/WebKit/pull/77596)):

- WebKit keeps a style resolver that shadow roots with the same sheets share, after the last of them has left the document. `DocumentScope::collectResolverScopes` doesn't visit it, so its media results stay as they were.
- That function serves the changes of the window's size, of the accessibility settings, with reduced motion among them, and of the appearance. In WebKit's `main` at `6f916b1e5` it has the defect, and the repair adds the shared resolvers to it. The bug's title names the window's size alone, and the repair's text names the three.
- [The reading for #655](../webkit-reduced-motion-1/webkit-reduced-motion-report.md) names the same map and the same function as #661's cause.
- **Not read:** a build of WebKit with the repair.

**#661's title and body become:**

> WebKit keeps a stale reduced-motion result in a new shadow root: remove the workaround once WebKit's own bug is repaired
>
> In WebKit, an element that joins the page after the user changed the reduced-motion setting can keep the old result, and material-x works around it. WebKit already has the defect as [bug 328087](https://bugs.webkit.org/show_bug.cgi?id=328087), reported for the window's size, and the repair proposed there covers this setting too, so no report of ours is needed. What remains is to remove the workaround once each Safari version that material-x supports has the repair. Size: small.
>
> Record: #655 and its reading in `.plan/webkit-reduced-motion-1/webkit-reduced-motion-report.md`, on `main`; the bug, in `.plan/bottom-sheets-1/bottom-sheets-plan.md` on `material-x/bottom-sheets-1` (#682), not yet on `main`.
>
> — COORDINATOR

**A comment for the bug, if the owner wants to send one.** Nothing waits for it. It would keep the accessibility settings in the repair's scope:

> The same happens with `prefers-reduced-motion`: a shadow root added after the setting changed matches `@media (prefers-reduced-motion: reduce)` against the old value, when no connected root used the same style sheets at the change. I read it in Playwright's WebKit build, with the setting emulated, and not in Safari. A page that shows it: https://github.com/ausginer/material-x/blob/main/.plan/webkit-reduced-motion-1/webkit-bug-page.html. A test for this setting beside the one for the viewport would cover it.

**For Firefox,** two searches of its bug tracker found no report. With this form the sheet doesn't show the defect. Whether to report it is the owner's choice, and nothing waits for it.

Until this section was finished, the text said that the ruling was still to be written, that B3's failure had no explanation, and that Firefox and Chromium weren't read with the patch. B20 and its witness didn't exist.

### After the feature proof, 2026-12-25

The [ruling](../reviews/bottom-sheets-1/feature-proof-ruling-claude.md) answers the six findings, and has the implementer's list. `RD-197` properties 6 and 10 and `RD-151` property 4 changed with it. B8 and B12, six witnesses and two bullets of _Documentation pages_ are new. B19's witness said _"fails where it runs"_. The feature proof ran it in Firefox, where it passes. Q5 is new, and _What comes next_ said _"No question of this plan is open: the owner evaluated P1"_.

### After the recheck, 2026-12-25

The [ruling](../reviews/bottom-sheets-1/feature-proof-recheck-ruling-claude.md) answers `reviewer-8`: the release's speed always has the last two moves. `RD-197` property 10 changed with it. B12's moves 60ms apart and their witness are new.

### After the second recheck, 2026-12-25

The [ruling](../reviews/bottom-sheets-1/feature-proof-recheck-2-ruling-claude.md) answers `reviewer-9`, and says what #1097 still takes in. B12's uneven ends and their witness are new. No property of `RD-197` changes. The row on `RD-207` said _"Nothing. The sheet has no observer of its own."_ That was wrong from step 2 on, when the layer's hook got its observer.

### The closure of the unit's findings, 2026-12-26

**Accepted by the architect at `48fee18c0`,** the last commit that changes more than records, on the coordinator's task, in slot b. The head was then `ac663dd8d`, which adds the third recheck. The contract is `repo:RD-197`, `repo:RD-151` property 4 and this plan, as they are at that commit. #682 has no `tier:` label, so no _Accepted for closure_ comment is due on it ([findings.md](../../.agents/docs/findings.md#closing)), and #1097's `Closes #682` closes it.

| Finding | Tier | Repaired, by the review that read it |
| --- | --- | --- |
| `reviewer-1` to `reviewer-3`, `reviewer-5` | A | The [recheck](../reviews/bottom-sheets-1/feature-proof-recheck-claude.md) |
| `reviewer-4` | B | The same |
| `reviewer-6` | C | The same |
| `reviewer-7`, `reviewer-8` | A | The [second recheck](../reviews/bottom-sheets-1/feature-proof-recheck-2-claude.md) |
| `reviewer-9` | B | The [third recheck](../reviews/bottom-sheets-1/feature-proof-recheck-3-claude.md) |

**What it rests on:**

- **The reviews.** The third recheck has no finding, and no question of the owner's is open.
- **`verify`.** Run [51861297140](https://github.com/ausginer/material-x/actions/runs/51861297140) passes on `48fee18c0` in Chromium, Firefox and WebKit. Run [51865713392](https://github.com/ausginer/material-x/actions/runs/51865713392), on `ac663dd8d`, is the reduced one for records.
- **The architect's own reading,** with no test run. `useHeights.ts` and `useDialogEvents.ts` do what `RD-197` properties 6 and 10 say, and B12 has the four uneven ends of the ruling. The six baselines are those that the `baselines` pass approved.
- **`main` at `9c69b0142`,** which is newer than the branch's last merge. Git merges the two without a conflict. `main`'s new row asks that each CSS property is both typed and documented (#1113), and the sheet's one property is. The icon font on `main` has the icons of the sheet's page. No test ran on this merge.

**Not covered,** as the reviews say: a screen reader, Safari itself, a real phone's touch on the production element, and a real Windows contrast theme.

**Owed after the merge,** and no reason to wait:

- the [texts for the project's documents](#texts-for-the-projects-documents), in a unit of their own;
- the links in #944, #1045, #1051, #1052 and #1118 to this unit's files on `material-x/bottom-sheets-1` and `material-x/bottom-sheets-tab-1`. The architect amends those of each finding that is still open to `main` ([findings.md](../../.agents/docs/findings.md#links)). A link breaks if its branch is deleted first.

Before the acceptance, _What comes next_ began _"the implementer builds the production element on this branch, as Work says. It starts when unit 7 of the owner's review of 2026-12-21 (#900) has merged."_ It also said that units 1 to 5 were on `main`, that unit 6 was #996, and that the sheet didn't wait for unit 8, because it doesn't use `useRovingTabindex`.

### What the plan said before 2026-12-23

The status ended at _"which are for this sheet too."_ _What comes next_ said _"**It starts after the units of the owner's review of 2026-12-21 (#900),** units 1 to 7 of their plan, and doesn't wait for unit 8"_. B7 and B12 didn't have the page's `pointer-events` and the close during a drag, and neither did the witnesses. The rows by layer had no site row. The documentation's bullet on unsaved input ended at _"the page prevents `cancel`;"_, and the bullet on Safari, the package's other documentation and the site's page didn't exist. The section on the review read the decisions at `30932f692`, had both hooks in `bottom-sheet/hooks/`, and said of the lint only that it checks the rules. The paragraph after Work's list said that _"whether the sheet shares the dialog's initial-focus code and scrim literal with `mx-dialog` are the implementer's. A hook or a function that both elements use is in `core/utils/`."_ Work said:

> After P1's checkpoint and the amendments. **First,** the branch merges `main` with #900's units 1 to 7, and then `@ydinjs/drag` gets `Drag.timeStamp`, as [`drag:DRD-83`](../../packages/drag/.plan/decisions/DRD-83.md) says: the field, `draggable`'s documentation, its contract row, and the ceilings at their readings. Then:
>
> 1. `src/bottom-sheet/`: `bottom-sheet.ts`, `bottom-sheet.tpl.html`, `styles/` (`tokens.ts`, `main.styles.css`), and `hooks/`, from P1's code, as [the review's rules](#what-the-owners-review-changes-here) have it, with the drag as a behavior on `draggable` as [the probe](probes/draggable-sheet/bottom-sheet.ts) writes it. Where the probe reads `performance.now()`, the behavior reads `Drag.timeStamp`. The behavior's `start` draws the first position, because the sample that activates reaches `start` and not `move`. The dialog is in the layer (`RD-197` property 2), and P1's `popover` on the dialog and its return of focus go. The layer and the held closing are one mechanism, written so that `mx-side-sheet` uses it too, in `core/utils/`.
> 2. `files.json`, `package.json`'s exports through the usual build, and `react.ts`. `package.json`'s `peerDependenciesMeta` stops marking `@ydinjs/drag` optional (property 14). `sortable-list`'s JSDoc, which calls it an optional peer that the consumer installs, says that it is a peer dependency, and `tests/package-entries.node.test.ts` reaches `@ydinjs/drag` from `bottom-sheet/bottom-sheet` as from `list/sortable-list`.
> 3. The rows above, the visual rows, and the documentation pages.
> 4. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
> 5. `RD-197`'s and `DRD-83`'s status sentences, and that of `RD-159`'s amendment of 2026-12-22 for this element, once the pull request has its number.

## Size

**The figures below are from `7a9001b10`,** before #900's units and `drag:DRD-83`. The production unit reads them again on its own tree. `DRD-83`'s estimate adds 29 B to the kernel, and what the two hooks add isn't read. The limits at the end stay.

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `bottom-sheet/bottom-sheet` and `complete`, and `complete` without the sheet, by composition (`CONTRIBUTING.md` §15). `mx-dialog` read 3832 B and adds 1139 B to `complete`. On `draggable`, the probe's entry read 5837 B and `complete` 56573 B, against 55433 B without the sheet ([assessment](drag-assessment.md#size)). The entry holds drag's kernel, about 2.1 KB, which the sheet doesn't own. The held closing and `initial` aren't in these figures. They are estimated at 0.2 to 0.4 KB, which no reading supports yet, less what the return of focus took. An entry above 6.4 KB, or a sheet that adds more than 1.7 KB to `complete`, returns to the architect with the composition of the entry.

## Stopping boundary

At P1, the implementer stops when P1 is pushed, as [Prototype P1](#prototype-p1) says. In the production unit, the implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than the Chromium tree rows, the forced-colors row in WebKit, a touch row where the driver gives no touch, and B2's wheel row in Firefox ([ruling](#after-step-3-2026-12-24-the-wheel-and-the-windows-width));
- the standard sheet can't be drawn above the page's positioned content while it keeps `open`, `close` and the return of focus;
- a drag scrolls the page, or a press on the handle without a move doesn't toggle `expanded` exactly once, in an engine;
- the closing can't be drawn to its end in an engine, for one of the ways of closing, the sheet can't stay above the page while it closes, or what was opened above it can't stay above it;
- the entry's reading is above 6.4 KB, or the sheet adds more than 1.7 KB to `complete`;
- the drag needs anything that `draggable`'s public API doesn't offer, or a capability.

## The owner's questions

`RD-197` writes the recommended option of each, and the owner chose it for each on 2026-12-20 ([his answers](#the-owners-answers-2026-12-20)). Q5 came later, and he chose (a) on 2026-12-25 ([his answer](#the-owners-answer-on-a-lists-fill-2026-12-25)).

### Q1 — Are the standard and the modal sheet one element?

Material gives them the same specs, except the scrim. They differ in modality and in how they close.

- **(a) Recommended: one element, `mx-bottom-sheet`.** `show()` opens the standard sheet and `showModal()` the modal sheet, as on a native `<dialog>`. The container, the handle, the heights, the drag and the motion are in one entry, and a page that knows `<dialog>` reads the API without the documentation. A sheet can't change its variant while it is open.
- **(b) Two elements,** such as `mx-bottom-sheet` and `mx-modal-bottom-sheet`, which share a module. Each element's API names its variant. The shared code is in two entries' graphs, and a page that wants both writes two elements.

### Q2 — Which heights does a sheet have?

Material describes a collapsed and an expanded state, an initial height capped at half the screen, and the handle and Space or Enter toggling between the available heights. A standard sheet can also have _"preset positions from full-screen height to preview"_.

- **(a) Recommended: two, collapsed and expanded.** Collapsed is the content's height, at most half the window, and a CSS property changes that limit, which also gives a standard sheet its preview height. Expanded is the content's height, at most the window less the top margin. One boolean, `expanded`, and the handle toggles it.
- **(b) Heights that the page lists,** such as a CSS property of lengths, through which the handle and the drag cycle. Any number of positions, at the cost of a list to parse, an index in place of a boolean, and rows for each count.
- **(c) One height,** the content's, at most the window less the top margin. No toggle: the handle only drags a modal sheet down to close it. The smallest, and it leaves out Material's collapsed and expanded states.

### Q3 — How is the drag handle named?

Material: _"Label only the drag handle"_, whose role is button. The package ships no text of its own.

- **(a) Recommended: `handle` draws it and `handlelabel` names it,** as `mx-input-chip`'s `removelabel` names its remove button. The sheet draws its own handle from its tokens.
- **(b) One attribute, `handlelabel`, whose presence draws the handle.** A handle can't exist without a name, but the attribute's name doesn't say that it adds a handle.
- **(c) The page slots its own button** in a `handle` slot, which the sheet draws as the handle. The page names it as it names any button. The sheet styles a slotted element's look in depth, and the handle's target and focus indicator become the page's button's.

### Q4 — Is the side sheet a layout of the same element?

Material says that on expanded windows a bottom sheet _"can be swapped for a side sheet that shows similar content"_. `mx-dialog` is one element with two layouts because Material changes one dialog into the other. The side sheet has its own set, with a headline, actions and a divider, and no handle or heights.

- **(a) Recommended: no. `mx-bottom-sheet` now, and the side sheet is its own element in its own unit.** The anatomies, the tokens and the behaviour differ, and Material calls it a swap of components. A page that adapts moves its content from one element to the other.
- **(b) One element, `mx-sheet`, with a `layout`** for the side sheet in a later unit. A page that adapts changes an attribute. The tag is chosen now, and the element carries two anatomies.

### Q5 — Which fill does a list in the sheet have?

Asked 2026-12-25, after the feature proof. An `mx-list` item draws its own fill, `surface`, as its token set says. The sheet's fill is `surface-container-low`. So a sheet with a list shows two: a slightly darker band at the handle, lines of it between the items, and the lighter items. Each figure of a list in _Bottom sheets_ shows one fill. The list's page asks for filled items with gaps in a contained list, a style that came with its update of December 2025 and that no figure of a sheet shows. So Material's pages don't settle it.

- **(a) Recommended: the components stay, and our examples show one fill.** The documentation's page, its stories and the site's sheet set `--md-list-item-container-color: transparent` on the items that aren't selected, and the page says how. The site's search results already do this. He would see actions and places directly on the sheet's color, with no band and no lines, as in Material's figures. The six baselines stay, because their rows show the components' defaults.
- **(b) Nothing changes.** He would see what the baselines show, in the examples too.
- **(c) The sheet does it for every list in it.** Each page gets one fill without a line of its own. The sheet then knows about the list, and the list needs a change first: the property replaces a selected item's fill too. V1 to V5 change, and are recorded again.

## The owner's answers, 2026-12-20

Relayed by the coordinator, on this plan at `a549e9833`:

- he confirms bottom sheets in the web spec, which is epic #420's step;
- Q1 (a), Q2 (a), Q3 (a) and Q4 (a), each the recommended option. `RD-197` already writes each, so no property, row or task of this plan changes, and `RD-197`'s dated note records the answers;
- he approves P1 for an implementer. It starts after the site's units, or once every site unit is in review.

Before the answers, the status said _"with four questions open to the owner and a prototype checkpoint before the production design"_. _What comes next_ began _"the owner confirms the component in the web spec, as epic #420 says; he answers the owner's questions;"_ and ended _"Nothing in this plan depends on the site's units, which come first."_ The questions' lead ended _"None is answered yet."_

## The owner's evaluation of P1, 2026-12-20

Relayed by the coordinator, on [P1's report](p1-report.md) at `7a9001b10`: he continues as planned for the API, the heights, the standard sheet's layer, the slide and the size. The drag waited for one question, whether it goes through `@ydinjs/drag`. [`drag-assessment.md`](drag-assessment.md) answers it with a probe, and `RD-197`'s amendment after P1 records the choices:

- **The drag is a behavior on `draggable`,** and `@ydinjs/drag` becomes a required peer dependency (properties 10 and 14). It meets every reading of P1's drag in the three engines.
- **P1's other choices stand:** the standard sheet's dialog is also a manual popover, the height changes as `max-block-size` while the slide is a `translate`, the collapsed content scrolls, the CSS property is `--md-bottom-sheet-collapsed-max-height`, and the exit is `mx-dialog`'s (properties 5, 8 and 12). P1's thresholds stand, with 8px of travel before a drag.
- **For the owner:** `drag:DRD-83`, proposed, gives a `Drag` its sample's time, and the rule that a pointer gesture in the monorepo goes through `@ydinjs/drag` is his question in the assessment.

Before the evaluation, the status said _"and a prototype checkpoint before the production design"_. _What comes next_ said _"an implementer builds [prototype P1](#prototype-p1) on this branch and stops; the owner evaluates it; the architect amends `RD-197` and this plan; the implementer builds the production element. The owner has confirmed the component in the web spec, answered [his questions](#the-owners-questions) and approved P1 ([his answers](#the-owners-answers-2026-12-20)). P1 starts after the site's units, or once every site unit is in review. Nothing in this plan depends on the site's units."_ The readings said _"`mx-slider` tracks its own pointer. `@ydinjs/drag` is an optional peer dependency that only `list/sortable-list` imports."_, and `mx-slider` tracks no travel. The element's CSS property row said _"The collapsed height's limit, half the window's height by default. Its name is fixed after P1"_. Decision 3 ended _"It is drawn above the page's content. The probe shows that a non-modal `<dialog>` alone isn't, so P1 tries how."_, and decision 7 ended _"The sheet tracks the pointer itself."_ B12 said _"A real pointer drag on the handle moves the sheet's top edge with the pointer, and the page doesn't scroll. A release nearer the expanded height expands it, and one nearer the collapsed height collapses it; each change fires one `change`. On a modal sheet, a release well below the collapsed height fires `cancel`, then closes the sheet; with `cancel` prevented, it settles collapsed. A standard sheet released there settles collapsed and stays open. A drag of the content scrolls the content and doesn't move the sheet."_, and its witness ended _"The thresholds are P1's."_ Work item 1 ended _"from P1's code where the owner keeps it."_, item 2 ended at `react.ts`, and the paragraph after the list said _"how the drag reaches the height"_. Size ended _"The sheet has `mx-dialog`'s mechanism without its layouts and header, and adds the handle, the pointer tracking, the two heights and the spring, so its reading is expected to be of the same order. A reading above 5 KB returns to the architect with the composition of the entry."_ The stopping boundary's last bullet was _"the size reading is above 5 KB"_. The last three witnesses didn't exist.

## The owner's answers on the drag, 2026-12-20

Relayed by the coordinator on 2026-12-21, on the [assessment](drag-assessment.md) at `9c19d0edd`:

- **he approved `drag:DRD-83`.** The production unit implements it first, and `RD-197` property 10 reads the release's speed from `Drag.timeStamp`;
- **he adopted the rule on pointer gestures** as the assessment words it. `repo:RD-210` records it, and the sheet's drag already meets it.

Before the answers and #900, the status ended _"and amended after his evaluation of prototype P1."_ _What comes next_ said _"the implementer builds the production element on this branch, as [Work](#work) says, from P1's code with the drag of [the probe on `draggable`](probes/draggable-sheet/bottom-sheet.ts). The owner evaluated P1 on 2026-12-20 ([his evaluation](#the-owners-evaluation-of-p1-2026-12-20)). `drag:DRD-83` and the rule on pointer gestures wait for his word, and neither stops the production unit."_ Work began _"After P1's checkpoint and the amendment:"_, and its item 1 had neither `hooks/`, nor the review's rules, nor the sentence on `performance.now()`. Item 5 named `RD-197` alone. The paragraph after the list ended _"The release reads its time at the hooks until `drag:DRD-83` is in force."_, without the sentence on `core/utils/` and the paragraph on the input's time. The section on the review and the first paragraph of Size didn't exist.

## The owner's answer on the review's units, 2026-12-21

Relayed by the coordinator: he answered Q1 of the review's plan with (b), so the production of #682 waits for units 1 to 7 of #900 and not for unit 8. Before the answer, _What comes next_ said _"units 1 to 8 of their plan unless the owner answers its Q1 with (b), which leaves unit 8 for later."_, and Work said _"the branch merges `main` with #900's units"_. The same day, the architect amended `RD-125` property 2 for drag's kernel, and `RD-197` property 5 for the sheet's return of focus, and Work gained the paragraph on both.

## The owner's answers on both sheets, 2026-12-22

He gave them with Mx Architect Explainer, on the [side sheets' plan](https://github.com/ausginer/material-x/blob/bb4c1d925/.plan/side-sheets-1/side-sheets-plan.md), and the coordinator relayed them:

- **its Q2 (a):** the closing runs with its motion in every browser, for the side sheets and the bottom sheets. `RD-197` property 12 accepted that the bottom sheet leaves at once in Firefox and WebKit, and is amended;
- **its Q3 (a), for this sheet too:** `show({ initial: true })` opens a standard sheet that is open when the page loads;
- **a requirement for both sheets:** anything in the top layer that was opened above a sheet stays above it while the sheet closes, and a sheet that can't keep that leaves at once in that case. The layer keeps it in every case that the probe reads;
- **its Q4 (a), with a wider scope:** the layer is allowed for each modal dialog of the package that draws its own closing. [`repo:RD-159`](../decisions/RD-159.md) property 6 records it once, with its condition, its components and the two limits, which he accepts. He asks that a page can still change the scrim's colour with `--md-sys-color-scrim`, and that the documentation says so next to the limit. Between his first answers and this one, the status and _What comes next_ named Q4 as open, and the plan had neither the probe of the limits, nor B8's page colour with its witness, nor the documentation's bullet on it.

**P1's report** stays as it was written. Its choice for the standard sheet's layer and its exit are replaced by `RD-197` properties 2, 5 and 12.

**What the plan said before the answers.** The status ended _"and amended after his evaluation of prototype P1 and his two answers on the drag."_, and _What comes next_ began _"the implementer builds the production element"_. The category row said _"the shadow root's only root element"_, and the methods' row _"`show()`, the standard sheet."_ Decision 3 ended _"It is drawn above the page's content: its dialog is also a manual popover, and the sheet returns focus itself (P1)."_, and decision 8 at _"only the fade keeps its time."_ B9 to B11 had no popover that closes, no focus at the close and no `initial`. B16 to B18 and their witnesses didn't exist, and neither did the documentation's bullet on the throw. Work item 1 ended _"The standard sheet returns focus when a `<form method="dialog">` closes it too."_, and the paragraph on drag's kernel _"The sheet's own code has one, the standard sheet's return of focus, which `RD-197` property 5 names."_ The review's rows named the `focusin` listener and `#hidePopover`. The size limits were 6 KB and 1.3 KB. The stopping boundary allowed an engine that doesn't transition `overlay` to draw no exit.

## The owner's answer on a list's fill, 2026-12-25

Relayed by the coordinator: he chose (a) for [Q5](#q5--which-fill-does-a-list-in-the-sheet-have). The components stay as they are, and the documentation, the examples and the site show a list directly on the sheet's color. #1097 does it, and _Documentation pages_ says how. V1 to V6 keep the components' defaults, so no image changes, and no property of `RD-197` does.

Before the answer, _What comes next_ said _"Of this plan's questions, Q5 alone is open, and it holds nothing but the examples' look."_, and the questions' lead _"Q5 came later and isn't answered yet."_ _Documentation pages_ had no bullet on a list, and its site's entry didn't name the list's color.

## Not read

- The behaviour videos, which have no alt text, and Material's motion for sheets, which the copy doesn't state.
- The redlines' images: the measurements table states each value that this plan uses.
- `md.comp.sheet.bottom`'s values in contexts other than the rendered one.
- Firefox's and WebKit's accessibility trees for the sheet and its handle. The feature proof reads them.
- What a real phone's touch does with the drag. P1's touch readings are the drivers' emulation, and the owner's trial is the first reading on a device.
- A drag that a close or a removal of the sheet ends. The kernel's source has a cancel for it, `DraggableController.requestCancel`, and B12's row is its first reading.
