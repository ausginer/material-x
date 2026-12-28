# `mx-side-sheet`, the standard and the modal side sheet — plan

**Status: decided as [`repo:RD-221`](../decisions/RD-221.md), with [the owner's answers](#the-owners-answers-2026-12-22) to its four questions.** Written by the architect on 2026-12-22, on the coordinator's task for #937, a member of epic #420, on `material-x/side-sheets-1` from `main` at `a016182f9`. **Checked against `main` at `a07c4ddc2` on 2026-12-26** ([what changed](#what-main-changed-by-2026-12-26)). Where the decision and this plan differ, the decision governs. Size: large.

**What comes next:** the merge of #1164, once #1165's images are on the branch and `verify` passes on the head after them. [The closure](#the-closure-of-the-units-findings-2026-12-28) is accepted on that condition, and says what is owed afterwards. #1164 [implements](implementation-report.md) this plan. No prototype came first ([why](#no-prototype)), and no question is open.

## What a page and its users see

- **On a wide window,** a side sheet opens at the end of the page, and the page's content narrows to make room for it. Both stay usable. The page closes the sheet, and the content widens again.
- **On a narrow window,** the same sheet slides in over a dimmed page. Escape, a click on the dimmed page or the sheet's close button closes it.
- **When the window changes its size,** as when a tablet is turned, an open sheet changes from one form to the other. It stays open, and a person who is typing in one of its text fields goes on typing.
- **A sheet leaves with its motion in every browser,** and what a person opened over it, such as a dialog or a snackbar, stays over it meanwhile.
- **The page writes one element** and calls `show()` or `showModal()`, as with a native `<dialog>`.

## Readings

- **Material's page** [`components/side-sheets`](https://m3.material.io/components/side-sheets/specs), in the spec copy at release `2026-11-19_06-20-01`, with the store's values at `2026-12-01_23-50-07`:
  - _Overview_: two variants, standard and modal; they _"provide optional content and actions without interrupting the main content"_, and can contain a back icon for navigation.
  - _Specs_: the standard sheet's anatomy is a divider (optional), a headline, a container and a close icon button. The modal sheet's adds a back icon button (optional), action buttons (optional) and the scrim. In the figures, the standard sheet's divider is a vertical line at its start edge (`specs-1`), and the modal sheet's a horizontal line above the actions (`specs-4`). Both measurement tables: start and end padding 24dp; 12dp between the top elements; the actions' height 72dp, 16dp above and 24dp below, aligned left; maximum width 400dp; margins 16dp when detached. The modal sheet's adds 16dp of start padding with an icon. The colour roles are outline variant for the divider, on surface variant for the headline and the icons, and surface or surface container low for the container.
  - _Guidelines_: standard sheets are _"used mostly in medium to expanded breakpoints"_ and _"remain visible while people interact with primary content"_. Modal sheets are preferred in compact ones and _"must be dismissed in order to interact with the underlying content"_. They sit _"along the edge of the screen, usually on the right side"_, and _"can be slightly inset by 16dp"_. _"The container is the only required element"_. _"Modal side sheets on smaller screens can transition to standard side sheets at larger screen sizes"_. _"When a standard side sheet opens, the body area shrinks to accommodate the sheet's width while maintaining a margin on the body's trailing edge."_ In RTL, they are at the left edge, with all elements reversed. They scroll vertically, apart from the page, and never horizontally. Android has a predictive back.
  - _Accessibility_: _"Material requires that a close affordance … is always present within a side sheet."_ Its figure's focus order is back, close, _Cancel_, _Save_. The role is dialog.
  - No motion is stated, other than in videos without alt text.
- **The store's set** `md.comp.sheet.side`: `docked.container.width` 256px, `.height` 100%, `.shape` none; `docked.standard.container.color` `surface`, `.elevation` level 0; `docked.modal.container.color` `surface-container-low`, `.elevation` level 1, `.shape` `corner.large.start`, 16px on the start corners; `detached.container.shape` `corner.large`; `docked.headline.*` title large in `on-surface-variant`; `docked.divider.color` `outline`; `docked.action.*`, a text button's; `docked.focus.indicator.*`. No token gives a padding, a scrim or a motion.
- **The page and the store disagree on the divider's colour:** `outline-variant` and `outline`. `test-architecture.md` makes tproc the tokenized source of truth, so the store's token applies. The line is darker than an `mx-divider`.
- **material-x at `a016182f9`:** `mx-dialog` (`RD-151`) has the native dialog, the slots of page buttons, the initial focus and the scrim. `mx-navigation-rail` changes its inline size on the expressive default spatial spring and so moves the page's body.
- **`mx-bottom-sheet`,** on `main` since #1097 (`repo:RD-197`): one element, `show()` and `showModal()`. Its standard sheet is above the page, in the layer that both of its variants show.
- **This unit's probes,** in Playwright's Chromium 158, Firefox 159 and WebKit 27.2:
  - [`probes/in-flow-dialog.ts`](probes/in-flow-dialog.ts), output in [`checks/in-flow-dialog.txt`](checks/in-flow-dialog.txt). A dialog opened with `show()` as a flex item, a grid item, and in a sticky column of a scrolled document takes 256px, and the body the rest, on the left in RTL. As its inline size opens on the spring, no frame has a gap or an overlap between the body and the sheet, and the page can't scroll sideways. The native dialog returns focus. **Closing in CSS alone draws no frame in Firefox and WebKit.** A page's width on `::part(impl)` takes the opening's motion away. A sheet opened as the document loads takes focus, with a focus ring in Chromium. One frame's layout with a body of 400 paragraphs took 1.1 to 2.3 ms in this run.
  - [`probes/moves-and-focus.ts`](probes/moves-and-focus.ts), output in [`checks/moves-and-focus.txt`](checks/moves-and-focus.txt), on 2026-12-26, with the layer's styles of `main`, which give it no size:
    - an open standard sheet that is moved or taken out and put back is open in its new place in the three engines, and a later `close()` fires `close` and returns focus. The browser starts the opening's motion again, except in Chromium's `moveBefore()`;
    - an open modal sheet is then open, not modal, with its layer hidden, so it is drawn as a standard sheet in the page's layout. Chromium's `moveBefore()` keeps it modal;
    - the change of variant keeps the focus, the caret and the scroll position with this layer too;
    - from the header's button, Tab reaches the scrolling text in Chromium only when the scroller is an element around the slot, and End then scrolls it. In Firefox both forms do, and in WebKit neither;
    - in forced colors, the dialog's edge hides the browser's focus ring, and an edge that applies only without `:focus-visible` doesn't.
  - [`probes/held-exit.ts`](probes/held-exit.ts), output in [`checks/held-exit.txt`](checks/held-exit.txt). A closing that the sheet holds itself is drawn to its end in the three engines, for `close()`, Escape and a click on the scrim, and a press on the sheet's place during it reaches the page. With the dialog shown as a manual popover while it closes, the modal sheet also stays over a page element with `z-index: 10`, and its scrim fades. The change of variant in one task keeps the field's focus and caret, fires nothing at the host, and moves nothing. WebKit scrolls a focused field into view if it was scrolled out of it.
  - [`probes/closing-order.ts`](probes/closing-order.ts), output in [`checks/closing-order.txt`](checks/closing-order.txt), on 2026-12-22 after the owner's answers. It has the side sheet and the bottom sheet, each standard and modal. The three engines read the same:
    - with `held-exit.ts`'s popover, shown at the close, a closing modal sheet covers a modal dialog, a manual popover and an `auto` popover that were opened over it. With the dialog in a layer that is shown from the opening on, all three stay over it, and so does a dialog opened during the closing;
    - the layer gives what the popover gave: the closing is drawn for `close()`, Escape and the scrim, over a page element with `z-index: 10`, its scrim fades, a press reaches the page, and the change of variant keeps the focus, the caret and the scroll position. The ARIA snapshot has the dialog and nothing for the layer;
    - a standard bottom sheet in the layer returns focus natively, in Chromium too, where P1's dialog that is itself a popover doesn't;
    - `showModal()` throws `InvalidStateError` in the `beforetoggle` of another popover that closes, where a plain dialog opens, because the layer is a popover.

## The element

|  |  |
| --- | --- |
| Tag, entry | `mx-side-sheet`, `side-sheet/side-sheet` in `files.json`, typed in `react.ts` |
| Category | Native container: `<dialog class="host" part="impl">`, in a `<div popover="manual">` of the shadow tree, the layer, which is the root element (Q4, `repo:RD-159` property 6). The host is `display: contents` |
| Attributes | `detached`, boolean: 16px from each edge, with rounded corners. `divider`, boolean: the line above the actions, and at a docked standard sheet's start edge |
| Properties | `open`, read-only. `returnValue`, read and set |
| Methods | `show(options?)`, with `initial` (Q3). `showModal()`. `close(returnValue?)`, `requestClose(returnValue?)` |
| Events | `cancel`, cancellable, before a close request closes the sheet. `close`, each time it closes, and not when it changes its variant |
| Slots, in the template's order | `back`, `headline`, `close`, the default slot, `actions` |
| Part | `impl`, the dialog |
| CSS properties | `--md-side-sheet-container-width`, a length, 256px by default and at most 400px |

A page writes, for example:

```html
<div class="layout">
  <main>…</main>
  <mx-side-sheet id="filters" divider>
    <h2 slot="headline">Filters</h2>
    <mx-icon-button slot="close" color="standard" aria-label="Close">
      <mx-icon>close</mx-icon>
    </mx-icon-button>
    …
  </mx-side-sheet>
</div>
```

```css
.layout {
  display: flex;
  block-size: 100dvh;
}
main {
  flex: 1;
  min-inline-size: 0;
  overflow: auto;
}
```

```js
const wide = matchMedia('(width >= 840px)');
const open = () => (wide.matches ? sheet.show() : sheet.showModal());
button.addEventListener('click', open);
wide.addEventListener('change', () => sheet.open && open());
closeButton.addEventListener('click', () => sheet.requestClose());
```

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.sheet.side` | `docked.container.width`, `.height`, `.shape`; `docked.standard.container.color`, `.elevation`; `docked.modal.container.color`, `.elevation`, `.shape`; `detached.container.shape`; `docked.headline.*`; `docked.divider.color` | `docked.action.*`, which the page's buttons draw themselves; `docked.focus.indicator.*`, because the sheet has no control of its own; the deprecated tokens |
| By name | `md.comp.divider.thickness`; `md.sys.color.scrim`; the expressive default spatial spring for the size and the slide, and the expressive effects for the scrim's fade, from `@ydinjs/tproc/default/motion-effects.js` | — |

**Literals,** each with `source`, `reviewed` and `reason` in its row, from the measurement tables unless the bullet says otherwise:

- the maximum width, 400px (_Max-width_), and the detached margin, 16px (_Margins (when detached)_);
- **the header:** the headline's first line and each icon's 24px box start 24px below the sheet's top. The headline starts 24px from the start edge, or, with a back button, the back icon starts at 16px and the headline 12px after it. The close icon ends 24px from the end edge, and the headline ends at least 12px before it. Each button is centred on its icon's place, in a 48px target. A header of one line is 72px tall (figures `specs-3` and `specs-6`, whose measured columns end there);
- the content's inline padding, 24px (_Start/end padding_), and 24px above it when the header has nothing, which is the same inset and the architect's choice;
- **the actions:** 16px above, 24px below, 24px at the sides, at least 72px tall, aligned at the inline start (_Bottom actions_ rows), and 8px between them (figure `specs-4`);
- the scrim's opacity, 0.32, `mx-dialog`'s literal with its reason.

## No prototype

The bottom sheet needed one for its drag, its two heights and its layer, which this sheet doesn't have. What could have changed this design is a question about the platform, and the probes answer it in the three engines: whether a dialog can be a box of the page's layout, whether its closing can be drawn, and whether it can change its variant while open. The owner has judged the motion's two parts on other elements: the slide on the bottom sheet's P1, and a body that gives way on the same spring on `mx-navigation-rail`. If he wants to try the sheet before its rows are written, the smallest task is the element at `packages/material-x/src/side-sheet/` with one story, a scrolled body of text and a filter sheet that follows the window's width.

## Required properties and their witnesses

Every spec row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. The rows name no engine, except where one engine alone can show a property, and then a row on its mechanism holds the property in every engine. A row on what covers what during closing reads the drawn pixels: the closing sheet takes no press, so `elementFromPoint` finds what is under it as if the sheet weren't there.

| # | Property (`RD-221`) | Witness |
| --- | --- | --- |
| S1 | **The container** (10, 11). Per variant, docked and detached: colour, elevation and shape; the rounded start corners at the right in RTL; 256px wide, 320px with the CSS property at 320px, and 400px with it at 500px. Modal: at the inline end, as tall as the window, or 16px from its edges. In a 240px window it is no wider than its place. | A spec row per variant and form, LTR and RTL. |
| S2 | **The header, the content and the actions** (9). Each literal of [Tokens](#tokens), with and without `back`, and with nothing in the header. A slot that a wrapper forwards empty takes no room. Long content scrolls between a header and actions that stay, never sideways, and its wheel past the end doesn't scroll the page. | A spec row per case, and a browser row with real wheel input. |
| S3 | **The dividers** (10). With `divider`: above the actions in both variants, only when there are actions; at the start edge of the docked standard sheet only. Colour and thickness by the tokens. | A spec row per case. |
| S4 | **The page makes room** (4). In a flex row, in a grid with an `auto` column, and in a sticky column of a scrolled document: closed, the body has the whole layout, also with a `gap`; open, the body ends where the sheet starts, and the sheet is as tall as its layout. In RTL, the sheet is on the left. | A spec row per layout. It fails with a dialog that is positioned over the page. |
| S5 | **The standard sheet** (4). A page button takes a real click, no scrim is drawn and `:modal` doesn't match. Escape inside it and on the page, and a real click outside it, leave it open and fire nothing. With `pointer-events: none` that the page sets on the sheet, a real click at the sheet's place doesn't reach the sheet. | Browser rows with real input. The last one fails with `pointer-events: auto` on the dialog. |
| S6 | **The modal sheet** (5). `:modal` matches, the page can't take focus, and the scrim is `md.sys.color.scrim` at 0.32, or the page's `--md-sys-color-scrim` at 0.32 when the page sets it on the sheet. Escape and a real click on the scrim fire `cancel`, then close it, with `returnValue` `""` and focus back on the opener. With `cancel` prevented, the click leaves it open. A click on the sheet's own box doesn't close it. With the page's `pointer-events: none` on the sheet, the dialog computes to `none`. | A spec row on the scrim, and browser rows with real input. |
| S7 | **Close reasons** (3). `close('ok')` and `requestClose('x')` as `mx-dialog`'s rows have them, per variant. The host fires `close` once per closing. A standard sheet that closes while focus is on the page leaves it there. A `cancel` and a `close` that bubble from a slotted element leave the sheet open, and the page's listener on the host gets that event alone, with that element as its `target`. | Browser rows. |
| S8 | **The change of variant** (7), in both directions. A field of a slotted form with focus and its caret at 2, in view, in content scrolled by 120px: after the other method, the sheet is open in the other variant, focus, caret and scroll position are the same, the host has fired nothing, `returnValue` has its value, and no animation runs, the scrim's included. With focus on the page, `showModal()` moves it to the sheet's dialog, and to no control. A later close returns focus as property 7 says, and fires one `close`, also when the page calls `close()` in the same task as the change. | A browser row per direction and per place of focus. S22 has the focus inside a slotted element. |
| S9 | **Focus** (8). The initial focus per case of `RD-151` property 5, per variant. Of the sheet's controls, Tab reaches back, close, the content's and the actions in that order. Before the first, only the dialog itself may take focus, and before the content's, only the scroller. | Browser rows with real keys, which list each stop. |
| S10 | **Role and name** (8). `dialog`, named by the headline, and by a host `aria-label` instead. | In Chromium's tree, the role and the name. In every engine, a row on its mechanism. |
| S11 | **`initial`** (6). `show({ initial: true })` leaves focus where it is, and no animation runs. A later close has its motion. | A browser row. |
| S12 | **The opening's motion** (12). In the frames of the standard sheet's opening, the sheet's start is the body's end, the sheet's end is the layout's, the content's width doesn't change, and the document never scrolls sideways. The modal sheet slides and its scrim fades. At the spring's overshoot, the docked modal sheet's container reaches the window's edge. | Browser rows that set the animations' time. |
| S13 | **The closing's motion** (12). For `close()`, Escape and the scrim: frames are drawn between the open and the closed place; at a fixed time of the closing, the modal sheet covers a page element with `z-index: 10` and its scrim is partly faded; a real click at the sheet's place reaches the page, and nothing in the sheet takes focus. `close` has fired and focus is on the opener before the motion ends. After it, the sheet has no box. | Browser rows. They fail in Firefox and WebKit with an exit in CSS alone. |
| S14 | **Interrupted** (12). The same method during closing continues from the drawn place. The other one opens at once. A sheet removed while it closes, and connected again, is closed with no box, has fired `close` once, and opens as before. | Browser rows. |
| S15 | **Reduced motion** (12). Under `reduce`, the size and the slide take no time, the fade keeps its time, and the closed sheet has no box afterwards. | A browser row. `tests/reduced-motion.browser.test.ts` lists the sheet. |
| S16 | **`hidden`** (3). An open sheet with `hidden` isn't drawn, stays open, and shows again without it. The body has the whole layout meanwhile. | A browser row, and `tests/core/hidden.browser.test.ts`. |
| S17 | **Forced colors** (11). A modal and a detached sheet draw a 1px `CanvasText` edge, a docked standard sheet none, and the dividers are `CanvasText`. While the dialog has focus from the keyboard, its outline is the browser's ring, and not the edge. | A spec row under the existing emulation command, skipped in WebKit as the package's other forced-colors rows are. |
| S18 | **The order above the page** (12). A modal dialog, a manual popover and an `mx-snackbar`, each opened over the open modal sheet and overlapping it: at a fixed time of the closing, the overlap shows the thing above, and not the sheet or its scrim. The same for a dialog opened during closing. With the popover still open, `showModal()` during closing puts the sheet over it. | Browser rows that read the overlap's pixels. |
| S19 | **An opening inside another popover's change** (5). In the `beforetoggle` of a popover that closes, `showModal()` throws `InvalidStateError`: a closed sheet stays closed, a standard one stays open as it was, and a call after the event opens the modal sheet. | A browser row. |
| S20 | **A long text from the keyboard** (9). The sheet has a close button and one slotted text, taller than the sheet, in which nothing takes focus. Tab from the close button focuses the scroller, and End scrolls it to its end. With `tabindex="0"` on the text, Tab focuses the text, and End scrolls the content to its end. | Browser rows with real input, per variant. The first does the same with a plain scrolling `<div>` of the page that holds such a text, and is skipped where Tab doesn't stop at that one. The second runs everywhere. |
| S21 | **A move or a removal of an open sheet** (12). **Standard:** appended to another layout, and removed and connected again a frame later, it is open, at its full width in the first frame, with no animation running, and the host has fired nothing. A later `close()` has its motion, fires one `close` and returns focus to the opener. **Modal:** in both cases it is closed, the host has fired one `close` and no `cancel`, it has no box, and `showModal()` opens it as a modal dialog. **`moveBefore()`:** the standard sheet stays open. The modal one stays open and modal when the browser keeps a plain element's layer shown through the same move, and is otherwise closed as above. | Browser rows. The last is skipped where the browser has no `moveBefore()`, as `useDialogLayer`'s row is. |
| S22 | **Focus in the sheet, at a change** (7), in both directions. **Typing:** a person types `123456` and moves the caret to 3, in each kind of text field that property 7 names, in `mx-text-field` and in `mx-multiline-text-field`. The next key after the change inserts at the caret, and so does the next one after the change back. A selection stays too. **Another control of the same element:** focus on the remove button of an `mx-input-chip`, and on the second field of an element with an open shadow tree, with and without `delegatesFocus`, reached from its first field, stays there. **The sheet in a closed shadow tree** of a page's element: a native field in it keeps focus and caret. **The sheet's scroller,** reached by Tab: it has focus after the change, `PageDown` scrolls it, and Tab from the close button still stops at it. **An `<iframe>`** whose field a real click focused: the frame is the active element after the change. When the page calls the field's `focus()` right after the method, the next key inserts at the field's caret. **An element that takes no focus again,** an element with a closed shadow tree and the item of an open `auto` popover: focus is on the sheet's dialog, a Space then leaves the sheet open, and Tab goes to its first control. | Browser rows with real input, per direction. The scroller's is skipped where S20's first row is. |
| S23 | **A change with the page's dialog open over the sheet** (12). An `mx-text-field` in the standard sheet has its caret at 3, and a native modal dialog of the page is open. **The order:** after `showModal()`, the sheet is at the dialog's place in a hit test. **The documented way:** with `showModal()` called in the dialog's `close` event, a real click at the dialog's button closes it, the sheet is then modal, and the next key inserts at 3. | Browser rows with real input. |

**Witnesses for the implementer's report:**

- the closing left to transitions of `display` and `overlay`: S13 fails in Firefox and WebKit, which run that file only;
- the scrim's colour written as a literal: S6's row with `--md-sys-color-scrim` fails;
- the layer hidden at the close and not at the end of the closing: S13's covering row fails;
- the dialog shown as a popover at the close, in place of the layer: S18 fails;
- the sheet's content sized by the dialog's current width: S12's content row fails;
- the change of variant without the focus put back: S8 fails;
- the change's native `close` forwarded to the host: S8 fails;
- `initial` ignored: S11 fails;
- the initial-focus step removed: S9 fails;
- the shape's corners written for LTR alone: S1's RTL row fails;
- the slot as the scroller: S20's first row fails in Chromium;
- the forced-colors edge on the focused dialog too: S17 fails;
- the standard sheet closed at each disconnection, as the shared hook does at `46b437bc2`: S21's standard rows fail;
- the opening's motion left to run after a move: S21's standard rows fail;
- a modal sheet left open after a move: S21's modal rows fail;
- the scrim's fade left to run at the change to the modal sheet: S8 fails;
- focus put back on the slotted element that has the shadow tree: S22's rows on another control fail in every engine, and its row on `mx-text-field` in Chromium;
- focus in the sheet told by `:focus-within` alone: S22's row on a frame, at a change to the modal sheet, fails;
- the active element searched from the document inwards: S22's row in a closed shadow tree fails;
- the scroller focused as it is, with nothing that makes it focusable: S22's scroller row fails in Firefox;
- `focusDialog()` called after a change of variant, in place of the focus on the dialog: S8's row on focus on the page and S22's on an element that takes no focus again fail;
- focus left on the opener when the element takes none, as at `748496b67`: S22's rows on an element that takes no focus again fail at a change to the standard sheet.

**Engines.** The closing, the initial focus, the change of variant and a move differ between engines, so the unit asks for a feature proof. It runs the affected files in the three engines and reads Firefox's and WebKit's accessibility trees for S10 with a probe. The implementer runs Chromium, and the pull request's `verify` does too (`repo:RD-248`). The first witness and S22's last are the ones that need another engine from him.

## Visual rows

`tests/side-sheet/side-sheet.visual.browser.test.ts`. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a standard sheet with `divider` beside a body of text, in a 1200×800 window.
- **V2:** V1 in RTL.
- **V3:** a modal sheet with `back`, `divider` and two actions, over a page in a 412×915 window.
- **V4:** V3 with `detached`.
- **V5:** V3 in forced colors.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The sheet's package registered from its `styles/tokens.ts` |
| spec | `tests/side-sheet/side-sheet.spec.browser.test.ts` | S1 to S4, S6's scrim and `pointer-events`, S17 |
| browser | `tests/side-sheet/side-sheet.browser.test.ts`, `side-sheet-motion.browser.test.ts` | S2's wheel, S5 to S11, S16, S19 to S23; S12 to S15, S18 |
| browser | `tests/core/utils/useDialogLayer.browser.test.ts` | Its rows pass unchanged, and what the shared hook gains for the standard form has rows there |
| visual | `tests/side-sheet/side-sheet.visual.browser.test.ts` | V1 to V5 |
| suites that list elements | `axe` (both variants, open), `hidden`, `reduced-motion`, `traits-baseline`, `preflight-restore`, `package-entries`, `manifest-exports`, and `forwarded-slots` once #1138 has merged | The element, as each suite lists the others |
| site | `packages/site/tests/rows/components.node.test.ts` | The component pages are one more, and _Show_ opens the sheet, which each of its buttons closes |

## Documentation page

**`src/side-sheet/side-sheet.mdx`** and **`side-sheet.stories.tsx`,** one page for both variants:

- filters beside a list, and the same sheet that follows the window's width, with the page's `matchMedia` listener;
- **the page's layout:** the sheet after the body, in a flex row or a grid with an `auto` column, and a definite height, for a grid also of its row. In a page whose document scrolls, a sticky column of the page's own around the sheet. The host has no box, so the page places the sheet's box with `::part(impl)` or with an element of its own around it;
- **the body's margin:** padding of the body. A `gap` of the layout appears at once when the sheet opens, and not with its motion;
- a sheet that is open when the page loads: `initial`, and focus that the page moves itself when that sheet closes, because nothing had it before;
- a modal sheet with a back button and actions;
- the close button, which Material requires, and naming;
- the change of variant: what property 7 promises for a text field and for other focus, and its three examples, as the [answers to the second recheck](#what-the-implementer-owes-after-the-second-recheck) word them;
- **a change to the modal sheet covers what is open over the sheet,** such as a dialog or a snackbar. The example that follows the window's width says so and links to the next one. The class's JSDoc and `showModal()`'s say it too, and none of them says that it becomes inert, because a dialog that is slotted in the sheet doesn't;
- unsaved input: the page prevents `cancel`. The section also has the code of a page that does both, asks in a dialog and follows the window's width: the listener on the width changes the sheet only while the dialog is closed, and the dialog's `close` event makes the change that was left out. Neither changes a closed sheet;
- content that reaches the sheet's edges, such as a list: a negative inline margin of 24px on the slotted element;
- a list in the sheet lies on the sheet's color, by `--md-list-item-container-color: transparent` on its items that aren't selected. `mx-bottom-sheet`'s page has the rule, by the owner's answer of 2026-12-25, and each list in a sheet of the examples has it;
- a long text in which nothing takes focus: the page gives it `tabindex="0"`, because the keyboard doesn't reach it in Safari's engine without it;
- a move or a removal: a standard sheet stays open where the page puts it, and a modal one closes, fires `close` and doesn't return focus, so the page calls `close()` first. With `moveBefore()`, the modal sheet stays open where the browser keeps it above the page, as Chrome does;
- a file input in the sheet fires a `cancel` of its own that bubbles, so the page checks the event's `target`;
- Escape: the browser can close the modal sheet though the page prevents `cancel`, as `mx-dialog`'s page says;
- `--md-side-sheet-container-width`, and why not a width on `::part(impl)`;
- the actions in the order in which the page wants the focus. Material's figure focuses _Cancel_ before _Save_, which it draws first;
- Safari before 27.3: a click on the scrim does nothing (`RD-151` property 13);
- `showModal()` throws while another popover, such as a menu, is opening or closing: the page calls it from that popover's `toggle` listener, as `mx-snackbar`'s page says of `show()`;
- **the scrim's colour:** `--md-sys-color-scrim` on the sheet changes its own scrim, and on the page every scrim. `::part(impl)::backdrop` doesn't reach the scrim. This stands beside the bullet above, as the element's two limits (`repo:RD-159` property 6);
- what isn't built: predictive back, resizing by a drag, and a sheet at the start edge.

`mx-bottom-sheet`'s page says _"The package has no side sheet yet."_, and links to this page in place of that sentence. The package's `README.md` lists `mx-side-sheet` under _Components_.

**The site's page,** which its build and its rows ask of the unit that gives a component its first element ([`repo:RD-172`](../decisions/RD-172.md) properties 7 and 12):

- `packages/site/src/components/elements.ts` gives `components/side-sheets` its element, `components-entry.ts` imports it, and `pages.ts` lists it in `OPENED_BY_SCRIPT`. The icon and the roadmap's entry are there already;
- `content/side-sheets.ts`, the entry: a sheet with a headline, a close button and two actions, the token set `md.comp.sheet.side`, a preview of what the sheet looks like, because a closed sheet draws nothing, and notes on the role, the name, the keyboard and the close button;
- _Show_ opens the modal sheet, because the script calls `showModal()` where an element has it. The controls have `detached` and `divider`.

## Work

`main` is merged at `a07c4ddc2`. The unit is one pull request. It has four steps in this order, each committed and pushed with its own rows passing, so that a new session can take over between two of them. In `packages/material-x`:

1. **The shared layer.** `core/utils/useDialogLayer.ts` gets what the standard form and the change of variant need ([what it lacks](#what-the-shared-layer-lacks)). `mx-bottom-sheet` doesn't change, and its rows and the hook's pass unchanged.
2. **The element.** `src/side-sheet/`: `side-sheet.ts`, `side-sheet.tpl.html`, `styles/` (`tokens.ts`, `main.css.ts`, `main.styles.css`), and `hooks/`. `files.json`, `package.json`'s exports through the usual build, `react.ts` and `preflight-restore.css`. The rows S1 to S21, and the suites that list elements.
3. **What shows it:** the documentation page, the site's page with its rows, and the visual rows.
4. **A report** in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head. Once the pull request has its number: the status sentences of `RD-221`, of `RD-159`'s amendments of 2026-12-22 and 2026-12-23 for this element, and of `RD-172`'s amendment of 2026-12-26.

### What the shared layer lacks

Read in the source at `46b437bc2`. `useDialogLayer` serves a dialog whose layer is always shown, as both of the bottom sheet's variants are, and #1097 left the rest to this unit. The modal side sheet fits it as it is. For the standard form and the change:

- **It holds no closing of a dialog whose layer isn't shown.** Its observer returns there, so the standard sheet would leave at once.
- **It closes the dialog at each disconnection where the layer isn't shown.** That is right for the modal sheet and wrong for an open standard one (S21).
- **Its opening always shows the layer.**
- **At the change to the modal sheet, the shared backdrop fades in,** and property 7 allows no fade.
- **At a change, `useDialogEvents` passes on the `close` of the native dialog** that the change closes. That event comes in a later task, when the sheet is open again.
- **A refused opening must leave an open standard sheet as it was** (S19). So the layer is shown before the open dialog is touched.
- **`:modal` and `[open]` stop matching at the close.** The two variants have different places, so the variant has to outlast both until the closing has been drawn.

One mechanism ends every closing, for both sheets (Q2). Whether that is the hook with a second form or a part that two hooks share is the implementer's.

**What the owner's review asks of the code** (`repo:RD-203` to `repo:RD-209`, on `main` with their amendments):

- the closing, the variant with its change, and what the dialog's events do for the host are hooks in `side-sheet/hooks/`, each with its state (`RD-205`). The constructor finds the elements and connects them;
- what `mx-dialog`, `mx-bottom-sheet` and this sheet share, such as the initial focus, the host's `cancel` and `close` and the scrim's literal, is in `core/utils/` once (`RD-205` property 4). #1097 put them there: `focusDialog`, `useDialogEvents`, `useDialogLayer`, and the layer's styles with the scrim's literal in `core/styles/dialog-layer/`. The layer and the held closing are one mechanism for both sheets (Q2);
- the host's `aria-label` is followed through `observedAttributes` (`RD-207`), and the constructor assigns each element to its private field, with no second name (`RD-206`);
- the sheet has no parent and no children of the package, so it has no `ChildContext` (`RD-204`). Its root doesn't delegate focus, so it has no `focus-visible` state (`RD-203`);
- the sheet's styles have no media query of the window's width. WebKit and Firefox can keep its old result for a shadow tree that wasn't in the page (`RD-197` property 11), and percentages are enough here.

How the template lays out the header, how the sheet holds its closing within property 12, and how it opens without moving focus are the implementer's. The probes' code is an example, and not the source to copy.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `side-sheet/side-sheet` and `complete`, and `complete` without the sheet, by composition (`CONTRIBUTING.md` §15). `mx-dialog` read 3832 B and added 1139 B to `complete` (`RD-197`'s plan). `mx-bottom-sheet` is 6312 B, of which about 2.1 KB is drag's kernel, and `complete` was 59396 B with it (#1097). This sheet has the dialog's slots, the layer that the bottom sheet brought and the change of variant, so an entry of 4 to 5 KB is an estimate and not a reading. An entry above 5 KB, or a sheet that adds more than 1.5 KB to `complete`, returns to the architect with the composition of the entry.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than S10's Chromium tree row, S17 in WebKit and the three rows that a plain element of the page decides, S20's first, S21's on `moveBefore()` and S22's on the scroller;
- the closing can't be drawn to its end for one of the ways of closing, the modal sheet can't stay above the page while it closes, or what was opened above it can't stay above it;
- the change of variant breaks property 7's promise for a text field or lets focus leave the sheet, or shows a frame without the sheet;
- the shared code would change what `mx-dialog` or `mx-bottom-sheet` does;
- a size limit above is passed.

## The owner's questions

`RD-221` writes the recommended option of each. The owner chose it for each on 2026-12-22 ([his answers](#the-owners-answers-2026-12-22)), and for Q4 with a wider scope.

### Q1 — Are the standard and the modal side sheet one element?

- **(a) Recommended: one element, `mx-side-sheet`.** `show()` opens it beside the page's content, and `showModal()` over the page. When the window changes its size, the page calls the other method, and the open sheet changes in place. It is the owner's choice for the bottom sheets.
- **(b) Two elements,** such as `mx-side-sheet` and `mx-modal-side-sheet`. Each does one thing, and the change of variant isn't needed. A page that adapts moves its content between them, and a person who types in the sheet loses their place.

### Q2 — Do the sheets close with their motion in Firefox and Safari?

In CSS alone, a dialog leaves at once there. The standard side sheet has to hold its own closing in any case, because the page's content would otherwise jump. The question is about the modal side sheet, and about both forms of the bottom sheet, whose decision accepts that they leave at once.

- **(a) Recommended: yes, for the side sheets and the bottom sheets.** A sheet slides out and its scrim fades in every browser, as the owner decided for the menu on 2026-12-21. The code is one hook for both elements. The architect amends `RD-197` property 12 on the bottom sheets' branch before their production.
- **(b) The side sheets alone.** The two sheets then close differently in Firefox and Safari.
- **(c) The standard side sheet alone.** A modal side sheet leaves at once there, as `mx-dialog` does.

### Q3 — How does a page load with a standard sheet already open?

A page that remembers an open sheet opens it again on each load. `show()` moves focus into the sheet, which is right when a person opens it. On a load, the focus would jump to the sheet's first button, and the page's content would visibly narrow.

- **(a) Recommended: an option, `show({ initial: true })`,** which opens the sheet with no move of focus and no motion.
- **(b) Nothing for now.** The page calls `show()`, and each load moves focus and narrows the content. An option can come later without breaking a page.
- **(c) An `open` attribute** that only gives the state at the start, as `checked` does on a native checkbox. It needs no script. But `open` on a native `<dialog>` is the current state, so a page would expect the attribute to follow the sheet, which `RD-151` rejects.

### Q4 — May the sheets have an element of their own around the dialog?

It is for `mx-side-sheet` and `mx-bottom-sheet`. The owner's rule for these components (`repo:RD-159` property 1) makes the `<dialog>` the outermost element of the shadow tree. His answer of 2026-12-22 asks that what was opened above a sheet stays above it while the sheet closes. When a dialog closes, the browser takes it out of the layer above the page, and shown again it comes back on top of everything. An invisible element around it, which stays above the page until the motion ends, keeps its place.

- **(a) Recommended: yes, as an exception for the two sheets.** It keeps the order in the three browser engines. A page sees no difference: `::part(impl)` is still the dialog, and assistive technologies see only the dialog. It has two costs. `showModal()` throws when a page calls it in the middle of another popover's opening or closing, as `mx-snackbar`'s `show()` does. And the scrim is the element's, so a page can't restyle it through `::part(impl)::backdrop`, which no documentation of `mx-dialog` offers either.
- **(b) No, and a modal sheet leaves at once in every browser.** Nothing is ever covered, and the rule stays without an exception. A sheet can't find out whether something is above it, so it would have to leave at once each time, which gives up Q2 (a) for the modal sheets.
- **(c) No, and a modal sheet covers what was opened above it** for about 0.4 seconds while it leaves. A snackbar that a sheet's own button shows would appear only after that.

## The owner's answers, 2026-12-22

He gave them with Mx Architect Explainer, and the coordinator relayed them, on this plan at `21e81bdc4`:

- **Q1 (a), Q2 (a) and Q3 (a),** each the recommended option, which `RD-221` already wrote. Q2 is for both sheets, and so is Q3's option: `mx-bottom-sheet`'s standard sheet gets `initial` with the meaning of `RD-221` property 6. `repo:RD-197` is amended for both on `material-x/bottom-sheets-1`;
- **a requirement:** anything in the top layer that was opened above a sheet stays above it while the sheet closes, and a sheet that can't keep that leaves at once in that case. The [probe](checks/closing-order.txt) shows that the layer keeps it in every case that it reads, so no case is left in which the sheet leaves at once. The layer needs Q4;
- **Q4 (a), with a wider scope,** in a second answer of the same day, on this plan at `bb4c1d925`. The layer is allowed for each modal dialog of the package that draws its own closing. [`repo:RD-159` property 6](https://github.com/ausginer/material-x/blob/d934c9cbb/.plan/decisions/RD-159.md) records it once, with its condition, its components and the two limits, which he accepts. He asks that a page can still change the scrim's colour with `--md-sys-color-scrim`, and that the documentation says so next to the limit. The layer's backdrop follows it in the three engines ([probe](https://github.com/ausginer/material-x/blob/d934c9cbb/.plan/bottom-sheets-1/checks/layer-costs.txt)).

**What the plan said before the answers.** The status said _"designed as `repo:RD-221`, with three questions open to the owner"_, and _What comes next_ began _"the owner answers his questions, and the architect records the answers."_ The category row said _"`<dialog class="host" part="impl">`, the shadow root's only root element"_. S18, S19 and their witness didn't exist, and the witness on the covering row was _"the popover left out of the modal sheet's closing"_. The questions' lead said _"None is answered yet."_ The code's second rule said _"The held closing is written so that `mx-bottom-sheet` can use it (Q2)"_. The stopping boundary's second bullet ended _"or the modal sheet can't stay above the page while it closes"_.

**What the plan said between the two answers.** The status ended _"with the owner's answers to Q1, Q2 and Q3, and one question open to him, Q4."_, _What comes next_ began _"the owner answers Q4, and the architect records the answer."_, and the questions' lead ended _"Q4 is open."_ S6 didn't name the page's colour, and its witness and the documentation's bullet on the scrim's colour didn't exist.

## What `main` changed by 2026-12-26

By the architect, on the coordinator's task, with `main` at `a07c4ddc2` merged into this branch. The merge had no conflict. Each property, trap and row was read against what had merged. Where a row says _nothing_, it asks nothing of the sheet.

| What merged | For the sheet |
| --- | --- |
| The bottom sheets (#1097), `RD-197` with its amendments of 2026-12-23 to 25 | `RD-221` properties 3, 8, 9, 11 and 12, and S5, S6, S7, S9, S17, S20 and S21. The amendments on the drag, the handle and the heights ask nothing |
| `useDialogLayer`, `useDialogEvents`, `focusDialog` and the layer's styles | The modal sheet uses them as they are. The standard form and the change of variant need [more](#what-the-shared-layer-lacks) |
| [`RD-159`](../decisions/RD-159.md) property 6 with its bullet on the press | `RD-221` property 2, S5 and S6 |
| The owner's review (#900): `RD-203` to `RD-209`, `RD-230` | [Work](#work), whose rules on the code stand. `RD-207`'s implementation asks nothing more: `aria-label` goes through `observedAttributes`, as planned |
| [`RD-226`](../decisions/RD-226.md) and [`RD-228`](../decisions/RD-228.md) | The sheet stays a native container, and its open state is its own. Properties 2 and 3 name them |
| [`RD-248`](../decisions/RD-248.md), the engines | The paragraph _Engines_ after the witnesses. The feature proof stays |
| The site's component pages ([`RD-172`](../decisions/RD-172.md)) | **Work that the plan missed,** as the bottom sheets' did: [the site's page](#documentation-page) and `RD-172`'s amendment |
| The owner's answer on a list's fill in a sheet (2026-12-25) | One bullet of the [documentation page](#documentation-page) |
| American spelling (#1085) | What the unit writes. The older text of this plan and of `RD-221` stays |
| Material's page and the token set | Nothing: neither changed since the plan |

### The two findings on `mx-dialog`

The side sheet never has either fault, and this unit repairs neither in `mx-dialog`, whose findings stay open.

- **#1051, the keyboard can't scroll a long text.** The scroller is an element around the slot, so Tab reaches it in Chrome as in Firefox, and End scrolls it. For Safari's engine, the documentation gives the page's `tabindex="0"`. It is the bottom sheet's answer. Property 9 and S20.
- **#1052, forced colors hide the focus ring.** The edge of a modal or a detached sheet gives way to the ring while the dialog has the keyboard's focus. It is the bottom sheet's answer. Property 11 and S17. A docked standard sheet has no edge that could hide the ring.

### The open pull requests

Production can start on `main` now. The first version waited for #900 and #682, which are merged, and for #883.

| Pull request | For this unit |
| --- | --- |
| #1157, `mx-fab-menu` | No wait. The sheet uses nothing of it: its shared hooks close a menu on Tab and on an item's click. Both units add to the same lists, such as `files.json`, `react.ts`, the suites that list elements and the site's rows. Whichever merges second merges `main` and adds its lines |
| #1150, a moved `mx-dialog` | No wait, and no shared file. Its `useCloseOnRemoval` is for a dialog without a layer. The modal sheet closes through `useDialogLayer` |
| #1138, `hasSlottedContent` | No wait. The sheet marks its slots through the shared helper that this pull request repairs, and gets the repair with it. Its row file lists every element that marks its slots, so the unit that merges second adds the sheet there |
| #944, `mx-dialog` in the layer, which has no pull request yet | It would change `useDialogLayer` too. The two aren't built at the same time |

The date pickers (#936) and this unit change no common file but the package's lists and, through #944, `useDialogLayer`.

### Texts for the project's documents

A documentation unit of its own brings these to `main` after this unit's merge, after or with the bottom sheets' [texts](../bottom-sheets-1/bottom-sheets-plan.md#texts-for-the-projects-documents):

- **`architecture.md` §Components:** `mx-side-sheet` in the list of native containers and among the components that open a surface, with `RD-221` property 3; _"side sheets"_ in the list of what the package contains; and at the layer, that a standard side sheet leaves it hidden, as `display: contents`, and is a box of the page's layout.
- **`accessibility.md`,** a section _Side sheet_. _Fulfilled:_ the role `dialog` in both variants, named by the headline or the host's `aria-label`; the initial focus and its return; at a change of variant, focus that stays in the sheet and typing that goes on in a text field; the inert page behind the modal sheet; nothing of a closing sheet in the accessibility tree; reduced motion and forced colors. _Missing, `[Docs]`:_ the page gives the sheet its close button and a name, focuses something itself when a sheet closes that was open from the load, gives a long text `tabindex="0"`, and closes a modal sheet before it removes it.

**What the plan said before 2026-12-26.** _What comes next_ and _Work_ waited for #900's units 1 to 7, #682 and #883. Properties S20 and S21, six witnesses, the site's page, [what the shared layer lacks](#what-the-shared-layer-lacks) and this section didn't exist. S14 had the removal of a closing sheet alone, S9 named no stops of the browser's own, and _Engines_ didn't name `RD-248`. _Work_ was a list of five without steps.

## Answers to the feature proof

By the architect, 2026-12-27, on the [feature proof](../reviews/side-sheets-1/feature-proof-claude.md) at `8e305c76b`, for the three findings that it gives to the architect. I read its probes and their output and didn't run them again. My [probe](probes/focus-at-change.ts), with its [output](checks/focus-at-change.txt), reads the ways to repair them in the three engines, on a dialog that changes its variant in the production hook's order.

| Finding | Answer |
| --- | --- |
| `reviewer-1` | **Accepted, tier A.** The plan was wrong: the `focus()` of an event's target can't keep this caret. `RD-221` property 7, S22 |
| `reviewer-2` | **Accepted, tier A.** The property holds for the element that has focus, and not for its outermost host. Property 7 names three limits. S22 |
| `reviewer-3` | **Accepted, tier A, as a defect of the documentation.** The element keeps its behavior, which property 12's fifth item now states, and the documentation's code waits for the dialog. S23 |

**`reviewer-1` and `reviewer-2` have one cause and one repair.** Focus goes back to the element that has it, found through the active element of each open shadow root. What the probe shows for the code:

- **Focus in a frame gives the sheet no sign:** no `focusin`, and no match of `:focus-within`, in any engine. At a change to the modal sheet, the hook then takes focus for the page's and moves it to the sheet's first control.
- **The frame's own `focus()` can cost its field the focus** in Chromium and WebKit. At a change to the modal sheet, focus never left the frame there, and the field keeps it when the sheet calls nothing. In Firefox the frame needs the call.
- **The search starts in the sheet's own tree and goes outwards** until a tree has an active element. It then follows that element inwards. A slot that a wrapper forwards needs the step outwards, and a closed tree around the sheet needs the start inside.
- **Firefox refuses `focus()` on a scroller that only Tab reaches.** For the sheet's own scroller, a `tabindex="-1"` during the call alone was enough, and Tab stops at the scroller afterwards as before. A lasting `tabindex` would change the browser's stops, which property 8 leaves alone.

**`reviewer-3`:** a page can also change to the standard sheet while its dialog is open over the modal one. The documentation's code waits in both directions, and `reviewer-4`'s property still holds for a page that doesn't wait.

**The implementer has `reviewer-4` to `reviewer-8`** as the review states them.

**What the plan said before 2026-12-27.** _What comes next_ was the feature proof. S22, S23, the last four witnesses, the documentation's bullets on the change of variant and on what it covers, and this section didn't exist. The bullet on unsaved input ended at _"prevents `cancel`"_, _Engines_ named the first witness alone, and the stopping boundary had two rows that a plain element decides and no limits for focus.

## Answers to the implementer's points

By the architect, 2026-12-28, on the report's [points](implementation-report.md#for-the-architect) at `a59616c03`. My [probe](probes/frame-cases.browser.test.ts.txt), with its [output](checks/frame-cases.txt), reads them on `mx-side-sheet` itself, in the three engines.

| Point | Answer |
| --- | --- |
| 1. Chromium, after the frame's own `focus()` | **A limit.** `RD-221` property 7, the first limit |
| 2. A frame forwarded from outside a closed shadow tree | **A limit.** Property 7, the second limit |
| 3. `focus()` on the opener | **The code is right, and the exception now names the call.** Property 7, its exception to `RD-125` |

- **Point 1 is rarer than it looks, and the page has a way out.** In Chromium, a field that a press or `Tab` focused keeps focus and caret at a change to the modal sheet, also when the frame has `autofocus` or the page called `contentWindow.focus()` before the press. Of the ways that the probe reads, only the frame's own `focus()` before the press causes the loss. Four repairs in the sheet don't help: the dialog hidden or inert before the change, and `blur()` of the frame or `focus()` of its `contentWindow` before it.
- **The way out has two steps** ([probe](probes/frame-way-out.browser.test.ts.txt), [output](checks/frame-way-out.txt)). The page calls `contentWindow.focus()`, and then the frame's own `focus()` only if the frame isn't `document.activeElement`. In the three engines, in a click and outside one, the frame then has focus, and after a press in its field and a change to the modal sheet, the next key types at the caret. The first step alone doesn't move focus into a frame of another origin in WebKit. The second step alone brings Chromium's loss back. So does a second step after a first one that worked, which an earlier run read, whose output isn't saved.
- **WebKit takes focus from the field too,** in the cases in which Chromium does: the field gets a `blur` event and doesn't match `:focus`. But the next key still types into it, at its caret. The field has focus again when a script in the frame calls its `focus()`, in both engines.
- **Point 2 has a repair that isn't worth its cost.** An event that the sheet dispatches at the focused element reaches the dialog through closed trees. `RD-221` says under _Rejected_ why the sheet doesn't do that.
- **The probe found a third case, in Firefox.** When `Tab` reached the frame's field, a change in either direction selects the whole text of an `<input>`, so that the next key replaces it, and puts the caret of a `contenteditable` at its start. A `<textarea>` keeps its caret. Without a change of variant, the `<input>` and the `contenteditable` keep it too. An earlier run, whose output isn't saved, read two more things: a temporary copy of the hook that focused the frame's `contentWindow` instead of the frame did the same, and a native field and an `mx-text-field` outside a frame keep their caret after `Tab`. So this is part of the first limit.

**Superseded on 2026-12-28** by the [answers to the recheck](#answers-to-the-recheck), which drop the four limits and the way out in two steps.

**The implementer owes the documentation page, and no code and no row.** _Focus at a change of variant_ in `side-sheet.mdx` names four cases, and so does the sentence in the page that links to it:

- its item on a frame also gives the way out in its two steps, names Safari beside Chrome for a change to the modal sheet, says that in Safari the next key still types at the caret, and says that Firefox may select the field's text, or move its caret, when `Tab` reached the field;
- a new item says what happens to a frame that an element with a closed shadow tree forwards into the sheet, and that an open tree avoids it.

S22's row on a frame stays as it is: a press focuses its field, which is the case that property 7 promises.

**What the plan said before 2026-12-28.** _What comes next_ was the repair of the feature proof's findings, the documentation's bullet and the stopping boundary named three limits, and this section didn't exist. The bullet said of a frame: _"a frame may lose the focus of its field at a change to the standard sheet"_. An earlier text of that day gave `contentWindow.focus()` alone as the way out, and named Chromium alone for a change to the modal sheet, in this section and in the documentation's bullet.

## Answers to the recheck

By the architect, 2026-12-28, on the [recheck](../reviews/side-sheets-1/recheck-claude.md) at `748496b67`, for the four findings that it gives to the architect. I read its probes and their output and didn't run them again. My [probe](probes/focus-promise.browser.test.ts.txt), with its [output](checks/focus-promise.txt), reads the narrower promise in the three engines, on `mx-side-sheet` with a temporary hook that had the two changes [below](#the-code).

| Finding | Answer |
| --- | --- |
| `reviewer-9` | **Accepted, tier A, by a narrower property.** Property 7 no longer promises anything for the field in a frame. The page puts focus back into it with one call, which works in each case that the finding names |
| `reviewer-10` | **Accepted, tier A.** The list of limits goes. Focus that a closing menu leaves now stays in the sheet, which is a change of the code. The date field and the menu are examples on the page. The `contenteditable` and the dialog in a closed tree aren't text fields of the promise, and the page already waits for its dialog |
| `reviewer-11` | **Accepted, tier B.** The way out in two steps goes, with its check. The new one asks nothing about where the frame is |
| `reviewer-12` | **Accepted, tier B, as a defect of the text.** Property 12's fifth item says that a slotted dialog is covered and not inert. The sheet does nothing for it: the page waits with the change while its dialog is open, wherever that dialog is |

**Why the property was untrue three times.** It promised an outcome that the browser and the page's element decide, and then named the exceptions that somebody had met. The promise now covers what the sheet can hold, a text field, and one rule for the rest: focus stays in the sheet.

**What the probe shows:**

- **A text field keeps its typing** in the three engines: 13 kinds, reached by a press and by Tab, at three changes in a row that start in each direction. The kinds are the seven types of `<input>`, a `<textarea>`, the package's two text fields, a field in an open shadow tree, and one that a page's element forwards into the sheet from outside its open or closed tree.
- **The page's own call puts focus back into a frame's field.** Right after the method, it calls the field's `focus()`, or asks a frame of another origin for it by a message. The next key then types at the caret at four changes in a row, in each reading of the three engines in which the first press had reached the field. In Chromium, the tests' press now and then doesn't reach a frame of another origin, and the caret is then at the start. When the page does nothing, a field of such a frame also loses focus now and then after a press that did reach it, as `reviewer-9` saw. I found no cause, and with the page's call it never did.
- **When the page does nothing,** focus stays in the frame, a Space closes nothing, and the person presses the field again.
- **An open `mx-menu` and an open `auto` popover close,** and focus goes to the sheet's first control in both directions.
- **A date field that the page waits for** takes the whole date in Chromium and Firefox. In WebKit, the typed day changed nothing with and without the wait, so that reading shows only that the change then happens and the next field keeps focus.

### The code

**Two things go from `useDialogLayer`,** and nothing is added for a frame:

1. **The dialog hidden during the native close,** with its check whether the focused element is a frame.
2. **The return to the opener.** When focus was in the dialog and its element takes none, the hook calls nothing else. Focus then moves as an opening moves it, at a change in either direction. What the hook returns has to let the element do that.

**What stays, and why:**

- **The walk from the focused element to the dialog.** `:focus-within` doesn't match for a frame, and without the walk a change to the modal sheet moves focus from an editor to the close button. The host's `contains()` in its place missed a frame that a page's own sheet component forwards.
- **The scroller's `tabindex` during the call.** Without it, a person who reads a long text in Firefox is on the close button after a change, and the next Space closes the sheet in place of scrolling.
- **No second `focus()` on an element that still has focus.** It costs one condition, and it lets Chromium's frame often keep its field. No property asks for it, so its witness may survive.

With both changes, the rows of `tests/side-sheet`, `tests/bottom-sheet` and `useDialogLayer` that aren't visual pass in the three engines, but for the two that the amendment changes: S22's on a frame at a change to the modal sheet, in Firefox, and S22's on an element that takes no focus, at a change to the standard one.

### What the implementer owes

1. **The code** above, with the hook's JSDoc and comments.
2. **S22's rows** as the table now states them. New are the seven types and the `<textarea>` with the change back, the page's call for a frame, and the `auto` popover. The row on a frame no longer types without that call. The row on a closed tree expects the first control in both directions.
3. **The witnesses** on the opener and on `:focus-within` alone, as the list has them. The one on the dialog that is drawn during the native close goes with its code.
4. **`reviewer-13`,** as the recheck states it.
5. **The documentation page and the JSDoc,** below.
6. **The report:** what changed, the new size of both sheets, and the status sentence of `RD-221`'s third amendment.

### The documentation page

**_Focus at a change of variant_ in `side-sheet.mdx`,** in place of the whole section:

> A person who types in a text field goes on typing after a change of variant: the field keeps focus, its text, the caret and the selection. That holds for `mx-text-field`, `mx-multiline-text-field`, a `<textarea>` and an `<input>` that takes text, also inside an element of the page with an open shadow tree.
>
> Any other focus in the sheet stays in the sheet. The sheet focuses the same element again, and when that element takes no focus, it moves focus as an opening does. What an element does when it gets focus again is its own, so try the change with what your sheet has. For example:
>
> - **A native date or time field** starts again at its first part. The day that a person was about to type then goes into the month. If your sheet has such a field, wait with the change until the field has lost focus, and make it in a task after its `blur` event:
> - **An editor in an `<iframe>`:** focus stays in the frame, but the browser can take it from the editor. Call the editor's own `focus()` right after `show()` or `showModal()`.
> - **An open menu** closes, and focus goes to the sheet's first control.

The code after the first item has the page's listener on the window's width leave the change out while the date field has focus, and make it in a `setTimeout()` after that field's `blur`, when the sheet is still open.

**Superseded on 2026-12-28** by the [answers to the second recheck](#answers-to-the-second-recheck), for the second paragraph, the items on a date field and on a menu, and the code.

**The other places:**

- _Modal and standard sheets_, the item on the other method: in place of _"Focus, the caret and the scroll position stay as they are, but for four limits"_, that a person who types in a text field goes on typing, other focus stays in the sheet, and the scroll position stays, with a link to the section.
- _One sheet for each width of the window_ and the class's JSDoc: a change to the modal sheet covers what is open over the sheet. _"and makes it inert"_ goes.
- The class's JSDoc: in place of _"focus stays on the element that has it, with a field's caret, also inside a slotted element"_, the promise in one sentence: a person who types in a text field goes on typing, and other focus stays in the sheet.

**What the plan said before these answers,** in full [at `748496b67`](https://github.com/ausginer/material-x/blob/748496b67/.plan/side-sheets-1/side-sheets-plan.md): _What comes next_ was the documentation page and the recheck. S22 had a frame's field that types on at a change to the modal sheet, and no row on types of `<input>`, on the page's call or on a popover. Its row on an element that takes no focus was the implementer's own, and left focus on the opener. The documentation's bullet and the stopping boundary named property 7's four limits.

## Answers to the second recheck

By the architect, 2026-12-28, on the [second recheck](../reviews/side-sheets-1/recheck-2-claude.md) at `13370fa3f`, for `reviewer-14` and `reviewer-15`. I read the reviewer's probes and output and didn't run them again. My [probe](probes/focus-on-dialog.browser.test.ts.txt), with its [output](checks/focus-on-dialog.txt), reads the new rule in the three engines, on `mx-side-sheet` with one temporary change of the element.

| Finding | Answer |
| --- | --- |
| `reviewer-14` | **Accepted, tier A.** The page's code goes, and no other code replaces it. The page leaves the change out while a date field has focus, and doesn't make it when the field loses focus |
| `reviewer-15` | **Accepted, tier A, by a change of the property.** When a change of variant has to move focus, the sheet's dialog gets it, and no control does |

**Why no code for the date field.** Each moment at which the field loses focus can be in the middle of a press. Code that waits for the press to end has to know the mouse, touch and the keyboard, and would be the page's most delicate code, for one kind of field. A change that is left out needs nothing more: the page's own function picks the variant by the window's width at the next opening. Until then the sheet has the other variant, which works in any window: a modal sheet in a wide one until the person closes it, or a standard sheet that leaves the body little room in a narrow one.

**Why one rule for all focus that moves.** The finding names a menu, an `auto` popover and a closed tree. Focus that was on the page or on nothing had the same fault at a change to the modal sheet: in the present code, a Space after it closes the sheet too. With one rule, a change of variant never focuses a control that didn't have focus.

**What the probe shows,** for nine places of focus, first in each direction, with three changes in a row:

- After each change that has to move focus, it is on the dialog. Space, Enter and a letter press nothing, and the sheet stays open.
- Tab then reaches the close button, wherever the probe can see it: a closed tree around the sheet hides it in one case. A later `close()` returns focus to the element that had it at the opening, or to the page's field that had it at the change to the modal sheet.
- The dialog shows the browser's focus ring after a key, as property 8 has it.
- Of the 298 rows of `tests/side-sheet` that aren't visual and of `useDialogLayer`, five fail with the change, the same in each engine. They are the ones that name the first control: S22's on a closed tree and on an `auto` popover, in both directions, and S8's on focus on the page.

### What the implementer owes after the second recheck

1. **The merge of `main`,** with the site's six categories (#1180).
2. **The code:** after a change of variant, focus that has to move goes to the dialog, and `focusDialog()` serves openings alone. Whether the hook or the element does it is the implementer's. The hook's JSDoc says what it then returns.
3. **The rows:** S8's and S22's as the table now states them, with their titles. S22's rows on an element that takes no focus again press Space after the change.
4. **The witness:** `focusDialog()` called after a change, in place of the focus on the dialog. S8's row and S22's four fail.
5. **The documentation page:** `dateSnippet` goes with its `Source`, and two items of _Focus at a change of variant_ change, with the sentence before them, as below. The class's JSDoc stays true as it is.
6. **The report,** the size of both sheets, the pull request's description if it says more than this, and the status sentence of `RD-221`'s fourth amendment.

**The second paragraph of _Focus at a change of variant_ and its list:**

> Any other focus in the sheet stays in the sheet. The sheet focuses the same element again. When that element takes no focus, the sheet itself gets it, and none of its controls, so the next key presses nothing. What an element does when it gets focus again is its own, so try the change with what your sheet has. For example:
>
> - **A native date or time field** starts again at its first part. The day that a person was about to type then goes into the month. If your sheet has such a field, leave the change out while the field has focus. The sheet then keeps its variant until the page next calls `show()` or `showModal()`, such as at the next opening. Don't make the change when the field loses focus: a press on the page takes the focus too, and its release would then be a click on the scrim and close the sheet.
> - **An editor in an `<iframe>`:** focus stays in the frame, but the browser can take it from the editor. Call the editor's own `focus()` right after `show()` or `showModal()`.
> - **An open menu** closes, and the sheet itself gets the focus.

**The recheck** reads S8's and S22's changed rows in the three engines, the witness, and the page's text. It needs no new search for kinds of elements: the promise for a text field and its code don't change.

**What the plan said before these answers,** in full [at `13370fa3f`](https://github.com/ausginer/material-x/blob/13370fa3f/.plan/side-sheets-1/side-sheets-plan.md): _What comes next_ was the repair of the first recheck's findings and a recheck. S8 had focus on the page that `showModal()` _"moves into the sheet"_, and S22 had focus _"on the sheet's first control, and not on the opener"_. The witness on `focusDialog()` didn't exist, and the documentation's bullet named the answers to the first recheck alone.

## The closure of the unit's findings, 2026-12-28

**Accepted by an architect who wrote none of the unit's contracts, at `3e362b8fd`,** the last commit that changes more than records, on the coordinator's task. The head was then `c2a85c36b`, which adds the third recheck. **The condition:** #1165 merges into the branch, and `verify` passes on the head after it. The contract is `repo:RD-221` with its amendments up to the fourth of 2026-12-28, and this plan, as they are at that commit. #937 has no `tier:` label, so no _Accepted for closure_ comment is due on it ([findings.md](../../.agents/docs/findings.md#closing)), and #1164's `Closes #937` closes it.

| Finding | Tier | Repaired, by the review that read it |
| --- | --- | --- |
| `reviewer-1`, `reviewer-3`, `reviewer-4` | A | The [recheck](../reviews/side-sheets-1/recheck-claude.md) |
| `reviewer-2` | A | The same, but for a frame, which `reviewer-9` and `reviewer-11` took over |
| `reviewer-5`, `reviewer-6` | B | The same |
| `reviewer-7` | A | The same |
| `reviewer-8` | C | The same |
| `reviewer-9`, `reviewer-10` | A | The [second recheck](../reviews/side-sheets-1/recheck-2-claude.md), by the narrower property 7 |
| `reviewer-11`, `reviewer-12` | B | The same |
| `reviewer-13` | C | The same |
| `reviewer-14`, `reviewer-15` | A | The [third recheck](../reviews/side-sheets-1/recheck-3-claude.md) |

**The narrower property 7 is a sound answer, and not a way around the findings.** It keeps the need that the change of variant has, a person who types. For any other focus in the sheet, focus stays in the sheet, and when a change has to move it, no control gets it. The documentation page tells a page what to look at. The date field is the one case known that can still leave a wrong value, when a page changes the variant while the field has focus. A plain `blur()` and `focus()` does the same to it, no API lets the sheet prevent it, and the page is told to leave that change out.

**What it rests on:**

- **The reviews.** The third recheck has no finding. The coordinator says that the owner read the smaller promise and raised nothing.
- **`verify`.** Run [52260631602](https://github.com/ausginer/material-x/actions/runs/52260631602), on `3e362b8fd`, fails on V1 to V5 alone, for want of their images: 17361 rows pass and 39 are skipped. Its `firefox` and `webkit` jobs don't run on a pull request, so those two engines rest on the third recheck's own runs. The run on `c2a85c36b` was in progress.
- **The images.** The five files that this run drew have the `sha256sum` of #1165's at `07ebf2152`, which the `baselines` pass approved.
- **The architect's own reading,** with no test run. In `useDialogLayer.ts`, focus that a change has to move goes to the dialog, in each branch, and `side-sheet.ts` calls `focusDialog()` at an opening alone. S22's rows press Space and Tab after the change. The documentation page has the text of the [answers](#answers-to-the-second-recheck), and no code for a date field.
- **`main` at `994d493ea`,** which the branch has merged. It was still `main`'s head.

**Known, and with findings of their own:** an `<iframe>` that the page marks with `autofocus` doesn't keep focus when a sheet opens (#1198), and the focus ring of a modal sheet as wide as the window is drawn outside it (#1195). Both name `mx-side-sheet`. The first is a fault of `focusDialog()`, which `main` has, and not of this unit.

**Not covered,** as the reviews say: a screen reader, Safari itself, a real touch device and an input method in Firefox and WebKit.

**Owed, and no reason to hold the merge:**

- **An amendment of #1198, before its repair starts.** Its property 1 says that `RD-221` property 7 promises a field in a frame its typing at a change to the modal sheet. The third amendment of 2026-12-28 took that promise away, so the architect amends or removes that property and its witness.
- **The links** in #1198 and #944 to this unit's files on `material-x/side-sheets-1`, which the architect amends to `main` after the merge ([findings.md](../../.agents/docs/findings.md#links)). A link breaks if the branch is deleted first.
- **The [texts for the project's documents](#texts-for-the-projects-documents),** in a unit of their own.
- **A row of `mx-dialog` that failed once in WebKit** in the third recheck's run, on a busy machine, and then passed four times: _"should focus a text with tabindex="0" at the opening, and scroll from the keyboard"_, from #1196. No open issue names it. If it fails again, it needs one.

Before the acceptance, _What comes next_ said: _"the implementer's repair, which the answers to the second recheck state, and then a recheck of it."_ It also said that the second recheck found the earlier findings repaired and two new ones, both on this plan.

## Not read

- The videos, which have no alt text, and Material's motion for side sheets, which the copy doesn't state.
- `useDialogLayer` itself with a side sheet, in an engine. The probe of 2026-12-26 has its styles, and what the hook lacks is read from its source.
- Safari itself, and a tablet's rotation. The change of variant was read in one window size, by calling the methods.
- The accessibility trees, for either variant and during closing.
- The motion of a detached standard sheet, whose margins open with it.
- `md.comp.sheet.side`'s values in contexts other than the rendered one.
