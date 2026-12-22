# `mx-side-sheet`, the standard and the modal side sheet — plan

**Status: decided as [`repo:RD-221`](../decisions/RD-221.md), with [the owner's answers](#the-owners-answers-2026-12-22) to its four questions.** Written by the architect on 2026-12-22, on the coordinator's task for #937, a member of epic #420, on `material-x/side-sheets-1` from `main` at `a016182f9`. Where the decision and this plan differ, the decision governs. Size: large.

**What comes next:** production starts on this branch, after units 1 to 7 of the owner's review (#900), the bottom sheets (#682) and the FAB menu (#883). No prototype comes first ([why](#no-prototype)).

## What a page and its users see

- **On a wide window,** a side sheet opens at the end of the page, and the page's content narrows to make room for it. Both stay usable. The page closes the sheet, and the content widens again.
- **On a narrow window,** the same sheet slides in over a dimmed page. Escape, a click on the dimmed page or the sheet's close button closes it.
- **When the window changes its size,** as when a tablet is turned, an open sheet changes from one form to the other. It stays open, and a person who is typing in it goes on typing.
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
- **`mx-bottom-sheet`,** decided and not implemented (`repo:RD-197`, at `7636e85b5`): one element, `show()` and `showModal()`. Its standard sheet is above the page, as a manual popover.
- **This unit's probes,** in Playwright's Chromium 158, Firefox 159 and WebKit 27.2:
  - [`probes/in-flow-dialog.ts`](probes/in-flow-dialog.ts), output in [`checks/in-flow-dialog.txt`](checks/in-flow-dialog.txt). A dialog opened with `show()` as a flex item, a grid item, and in a sticky column of a scrolled document takes 256px, and the body the rest, on the left in RTL. As its inline size opens on the spring, no frame has a gap or an overlap between the body and the sheet, and the page can't scroll sideways. The native dialog returns focus. **Closing in CSS alone draws no frame in Firefox and WebKit.** A page's width on `::part(impl)` takes the opening's motion away. A sheet opened as the document loads takes focus, with a focus ring in Chromium. One frame's layout with a body of 400 paragraphs took 1.1 to 2.3 ms in this run.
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
| S2 | **The header, the content and the actions** (9). Each literal of [Tokens](#tokens), with and without `back`, and with nothing in the header. Long content scrolls between a header and actions that stay, never sideways, and its wheel past the end doesn't scroll the page. | A spec row per case, and a browser row with real wheel input. |
| S3 | **The dividers** (10). With `divider`: above the actions in both variants, only when there are actions; at the start edge of the docked standard sheet only. Colour and thickness by the tokens. | A spec row per case. |
| S4 | **The page makes room** (4). In a flex row, in a grid with an `auto` column, and in a sticky column of a scrolled document: closed, the body has the whole layout, also with a `gap`; open, the body ends where the sheet starts, and the sheet is as tall as its layout. In RTL, the sheet is on the left. | A spec row per layout. It fails with a dialog that is positioned over the page. |
| S5 | **The standard sheet** (4). A page button takes a real click, no scrim is drawn and `:modal` doesn't match. Escape inside it and on the page, and a real click outside it, leave it open and fire nothing. | Browser rows with real input. |
| S6 | **The modal sheet** (5). `:modal` matches, the page can't take focus, and the scrim is `md.sys.color.scrim` at 0.32, or the page's `--md-sys-color-scrim` at 0.32 when the page sets it on the sheet. Escape and a real click on the scrim fire `cancel`, then close it, with `returnValue` `""` and focus back on the opener. With `cancel` prevented, the click leaves it open. A click on the sheet's own box doesn't close it. | A spec row on the scrim, and browser rows with real input. |
| S7 | **Close reasons** (3). `close('ok')` and `requestClose('x')` as `mx-dialog`'s rows have them, per variant. The host fires `close` once per closing. A standard sheet that closes while focus is on the page leaves it there. | Browser rows. |
| S8 | **The change of variant** (7), in both directions. A field of a slotted form with focus and its caret at 2, in view, in content scrolled by 120px: after the other method, the sheet is open in the other variant, focus, caret and scroll position are the same, the host has fired nothing, `returnValue` has its value, and no animation runs. With focus on the page, `showModal()` moves it into the sheet. A later close returns focus as property 7 says, and fires one `close`. | A browser row per direction and per place of focus. |
| S9 | **Focus** (8). The initial focus per case of `RD-151` property 5, per variant. Tab reaches back, close, the content and the actions in that order. | Browser rows with real keys. |
| S10 | **Role and name** (8). `dialog`, named by the headline, and by a host `aria-label` instead. | In Chromium's tree, the role and the name. In every engine, a row on its mechanism. |
| S11 | **`initial`** (6). `show({ initial: true })` leaves focus where it is, and no animation runs. A later close has its motion. | A browser row. |
| S12 | **The opening's motion** (12). In the frames of the standard sheet's opening, the sheet's start is the body's end, the sheet's end is the layout's, the content's width doesn't change, and the document never scrolls sideways. The modal sheet slides and its scrim fades. At the spring's overshoot, the docked modal sheet's container reaches the window's edge. | Browser rows that set the animations' time. |
| S13 | **The closing's motion** (12). For `close()`, Escape and the scrim: frames are drawn between the open and the closed place; at a fixed time of the closing, the modal sheet covers a page element with `z-index: 10` and its scrim is partly faded; a real click at the sheet's place reaches the page, and nothing in the sheet takes focus. `close` has fired and focus is on the opener before the motion ends. After it, the sheet has no box. | Browser rows. They fail in Firefox and WebKit with an exit in CSS alone. |
| S14 | **Interrupted** (12). The same method during closing continues from the drawn place. The other one opens at once. A sheet removed while it closes, and connected again, is closed with no box, and opens as before. | Browser rows. |
| S15 | **Reduced motion** (12). Under `reduce`, the size and the slide take no time, the fade keeps its time, and the closed sheet has no box afterwards. | A browser row. `tests/reduced-motion.browser.test.ts` lists the sheet. |
| S16 | **`hidden`** (3). An open sheet with `hidden` isn't drawn, stays open, and shows again without it. The body has the whole layout meanwhile. | A browser row, and `tests/core/hidden.browser.test.ts`. |
| S17 | **Forced colors** (11). A modal and a detached sheet draw a 1px `CanvasText` edge, a docked standard sheet none, and the dividers are `CanvasText`. | A spec row under the existing emulation command, skipped in WebKit as the package's other forced-colors rows are. |
| S18 | **The order above the page** (12). A modal dialog, a manual popover and an `mx-snackbar`, each opened over the open modal sheet and overlapping it: at a fixed time of the closing, the overlap shows the thing above, and not the sheet or its scrim. The same for a dialog opened during closing. With the popover still open, `showModal()` during closing puts the sheet over it. | Browser rows that read the overlap's pixels. |
| S19 | **An opening inside another popover's change** (5). In the `beforetoggle` of a popover that closes, `showModal()` throws `InvalidStateError`: a closed sheet stays closed, a standard one stays open as it was, and a call after the event opens the modal sheet. | A browser row. |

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
- the shape's corners written for LTR alone: S1's RTL row fails.

**Engines.** The closing, the initial focus and the change of variant differ between engines, so the unit asks for a feature proof. It reads Firefox's and WebKit's accessibility trees for S10 with a probe.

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
| spec | `tests/side-sheet/side-sheet.spec.browser.test.ts` | S1 to S4, S6's scrim, S17 |
| browser | `tests/side-sheet/side-sheet.browser.test.ts`, `side-sheet-motion.browser.test.ts` | S2's wheel, S5 to S11, S16, S19; S12 to S15, S18 |
| visual | `tests/side-sheet/side-sheet.visual.browser.test.ts` | V1 to V5 |
| suites that list elements | `axe` (both variants, open), `hidden`, `reduced-motion`, `traits-baseline`, `preflight-restore`, `package-entries`, `manifest-exports` | The element, as each suite lists the others |

## Documentation page

**`src/side-sheet/side-sheet.mdx`** and **`side-sheet.stories.tsx`,** one page for both variants:

- filters beside a list, and the same sheet that follows the window's width, with the page's `matchMedia` listener;
- **the page's layout:** the sheet after the body, in a flex row or a grid with an `auto` column, and a definite height, for a grid also of its row. In a page whose document scrolls, a sticky column of the page's own around the sheet. The host has no box, so the page places the sheet's box with `::part(impl)` or with an element of its own around it;
- **the body's margin:** padding of the body. A `gap` of the layout appears at once when the sheet opens, and not with its motion;
- a sheet that is open when the page loads: `initial`, and focus that the page moves itself when that sheet closes, because nothing had it before;
- a modal sheet with a back button and actions;
- the close button, which Material requires, and naming;
- unsaved input: the page prevents `cancel`;
- content that reaches the sheet's edges, such as a list: a negative inline margin of 24px on the slotted element;
- `--md-side-sheet-container-width`, and why not a width on `::part(impl)`;
- the actions in the order in which the page wants the focus. Material's figure focuses _Cancel_ before _Save_, which it draws first;
- Safari before 27.3: a click on the scrim does nothing (`RD-151` property 13);
- `showModal()` throws while another popover, such as a menu, is opening or closing: the page calls it from that popover's `toggle` listener, as `mx-snackbar`'s page says of `show()`;
- **the scrim's colour:** `--md-sys-color-scrim` on the sheet changes its own scrim, and on the page every scrim. `::part(impl)::backdrop` doesn't reach the scrim. This stands beside the bullet above, as the element's two limits (`repo:RD-159` property 6);
- what isn't built: predictive back, resizing by a drag, and a sheet at the start edge.

`mx-bottom-sheet`'s page links to it where it says that a side sheet can replace it.

## Work

First, the branch merges `main` with #900's units 1 to 7, #682 and #883. Then, in `packages/material-x`:

1. `src/side-sheet/`: `side-sheet.ts`, `side-sheet.tpl.html`, `styles/` (`tokens.ts`, `main.css.ts`, `main.styles.css`), and `hooks/`.
2. `files.json`, `package.json`'s exports through the usual build, and `react.ts`.
3. The rows, the visual rows and the documentation page.
4. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
5. `RD-221`'s status sentence, and that of `RD-159`'s amendment of 2026-12-22 for this element, once the pull request has its number.

**What the owner's review asks of the code** (`repo:RD-203` to `repo:RD-209`, read at `ece26da81`):

- the closing, the variant with its change, and what the dialog's events do for the host are hooks in `side-sheet/hooks/`, each with its state (`RD-205`). The constructor finds the elements and connects them;
- what `mx-dialog`, `mx-bottom-sheet` and this sheet share, such as the initial focus, the host's `cancel` and `close` and the scrim's literal, is in `core/utils/` once (`RD-205` property 4). The layer and the held closing are one mechanism for both sheets (Q2). `mx-bottom-sheet` comes first and has it, so this unit uses it from there;
- the host's `aria-label` is followed through `observedAttributes` (`RD-207`), and the constructor assigns each element to its private field, with no second name (`RD-206`);
- the sheet has no parent and no children of the package, so it has no `ChildContext` (`RD-204`). Its root doesn't delegate focus, so it has no `focus-visible` state (`RD-203`).

How the template lays out the header, how the sheet holds its closing within property 12, and how it opens without moving focus are the implementer's. The probes' code is an example, and not the source to copy.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `side-sheet/side-sheet` and `complete`, and `complete` without the sheet, by composition (`CONTRIBUTING.md` §15). `mx-dialog` read 3832 B and added 1139 B to `complete` (`RD-197`'s plan). This sheet has its mechanism and adds the closing and the change of variant, so an entry of 4 to 5 KB is an estimate and not a reading. An entry above 5 KB, or a sheet that adds more than 1.5 KB to `complete`, returns to the architect with the composition of the entry.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than S10's Chromium tree row and S17 in WebKit;
- the closing can't be drawn to its end for one of the ways of closing, the modal sheet can't stay above the page while it closes, or what was opened above it can't stay above it;
- the change of variant loses focus or the caret, or shows a frame without the sheet;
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

## Not read

- The videos, which have no alt text, and Material's motion for side sheets, which the copy doesn't state.
- Safari itself, and a tablet's rotation. The change of variant was read in one window size, by calling the methods.
- The accessibility trees, for either variant and during closing.
- The motion of a detached standard sheet, whose margins open with it.
- `md.comp.sheet.side`'s values in contexts other than the rendered one.
