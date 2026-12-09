# `mx-dialog`, the basic and the full-screen dialog — plan

**Status: decided as [`repo:RD-151`](../decisions/RD-151.md), as amended on the owner's answers, with no question open. Ready for an implementer on this branch.** Written by the architect on 2026-12-09, on the coordinator's task for #659, a member of epic #420, on `material-x/dialog-1` from `origin/main` at `a320b8b56`. The owner chose one plan for both dialogs. Where the decision and this plan differ, the decision governs. Size: large.

**Amended 2026-12-09 by the architect,** on the owner's answers to [the owner's questions](#the-owners-questions), relayed by the coordinator. Q1, Q2 and Q4 take the recommended option (a). Q3 takes (c): the page chooses light dismiss with `closedby="any"`, and without it a click on the scrim doesn't close the dialog. `RD-151` property 8 is amended. The element's table, D5, the new D20, the witnesses, the documentation, the size and the stopping boundary follow it. The [probe](probes/light-dismiss.ts) of light dismiss is added to the readings.

**Amended again 2026-12-09 by the architect,** after Mx Implementer B stopped at the [stopping boundary](#stopping-boundary). Read in slot e at `da332ac42`, relayed by the coordinator. `RD-151`'s second amendment changes properties 7 and 9, and D2, D7, the witnesses and _Not read_ follow it. D4's page row gets the Firefox condition, which the boundary now names. The witness of the template's `closedby` names the one D5 row that fails. The implementer reads the decision's amendment for the reasons.

**Amended a third time 2026-12-09 by the architect,** after `reviewer-4` of #664's feature proof at `c7d31535c`, on the coordinator's task. `RD-151`'s third amendment says that a `showModal()` on an open dialog does nothing, and that only a `showModal()` that opens the dialog resets `returnValue`. D11 gets that row, and the witnesses get its mutation.

## Readings

- **The page** [`components/dialogs`](https://m3.material.io/components/dialogs/specs), in the spec copy at release `2026-11-19_06-20-01`, with the store's values at `2026-12-01_23-50-07`:
  - _Overview_ and _Guidelines_, _Usage_: two variants, basic and full-screen. _"A dialog is a modal window that appears in front of app content … Dialogs disable all app functionality when they appear, and remain on screen until confirmed, dismissed, or a required action has been taken."_ Basic dialogs _"require a person to take action before it will close"_.
  - _Specs_, basic anatomy: container, icon (optional), headline (optional), supporting text, divider (optional), button label text, scrim. _Basic dialog measurements_: 28dp corner radius; height dynamic; width 280dp to 560dp; icon 24dp; the icon and the headline centre-aligned with an icon and start-aligned without; 24dp padding on each side; 8dp between buttons; 16dp between the headline and the body and between the icon and the headline; 24dp between the body and the actions (figure `specs-3`).
  - _Specs_, full-screen anatomy: container, header, icon (close affordance), headline (optional), text button, divider (optional). _Full-screen dialog measurements_: 0dp corner radius; height dynamic; width _"Container width; Max 560dp"_; header 56dp tall and as wide as the container; headline start-aligned; close icon 24dp; bottom action bar 56dp; 24dp top, left and right padding; 8dp between elements. Figure `specs-6` draws the header 64dp tall, the close icon 16dp from the start edge, and 24dp content margins. Figure `specs-4` draws the close icon at 16dp, the headline 56dp from the start edge, and the _Save_ button's box 12dp from the end edge (read at 2px per dp, ±1dp).
  - _Specs_, colour roles: the full-screen figure names _surface container high_ for the container. The set's `container.color` is `md.sys.color.surface`.
  - _Guidelines_, _Buttons_: actions at the trailing edge, the confirming one closest to it, mirrored in right-to-left. At most two actions. Stacked buttons are allowed for long labels, with the confirming one above.
  - _Guidelines_, _Full-screen dialog_: _"Full-screen dialogs fill the entire screen"_; they are the only dialogs over which other dialogs can appear; dismissing one with unsaved changes shows a basic dialog to confirm. They are _"for compact breakpoints only"_. The close icon button is the only navigation in the header. A FAB transforms into one with a container transform.
  - _Guidelines_, _Adaptive design_: _"a full-screen dialog can change into a basic dialog at larger breakpoints"_. Basic dialogs are centred by default, and may be custom-placed anywhere, respecting a 56dp margin from the screen's edges (figure `guidelines-33`).
  - _Guidelines_, _Behavior_: an _enter and exit_ transition, whose video's alt text is _"Dialog entering and exiting screen using fade transition"_. _Scrolling_: the title is pinned at the top and the buttons at the bottom; _"Dialogs don't scroll with elements outside of the dialog, such as the background."_
  - _Accessibility_: _"When a dialog appears, focus should automatically land on the first interactive element within the dialog."_ The keyboard table: Tab and Shift+Tab move to the next and the previous interactive element in the dialog, _"or the first element if focus is currently on the last element"_; Space or Enter activates; Escape closes the dialog. _Labeling elements_: the label is the dialog's headline, and _"On web, basic dialogs should have the **alert dialog** role."_
- **The store's sets** `md.comp.dialog` (45 tokens, 10 deprecated) and `md.comp.full-screen-dialog` (56 tokens, 23 deprecated). The deprecated tokens are the dividers, the basic dialog's subhead and the full-screen dialog's bottom action bar. `md.comp.dialog.container.elevation` is level 3, and `md.comp.full-screen-dialog.header.on-scroll.container.elevation` level 2. `md.comp.full-screen-dialog.header.container.height` is 56px. No set has a motion token or a scrim opacity: `md.sys.color.scrim` is the store's only scrim token. The `action.*` tokens of both sets have the text button's colours and type.
- **material-x at `a320b8b56`:**
  - `mx-search-view` is the library's only modal surface: a `<dialog class="host" part="impl">` in its shadow tree, opened by `showModal()`, with `closedby`, a host `close` event, and a scrim of `md.sys.color.scrim` at 0.32, a literal that `search/styles/view/tokens.ts` gives with its reason (`repo:RD-113`).
  - `mx-menu` enters with a keyframe animation and leaves with transitions of `opacity`, `scale`, and `display` and `overlay` with `allow-discrete`, on `md.sys.motion`'s expressive curves from `@ydinjs/tproc/default/motion-effects.js`.
  - `mx-navigation-bar` and `mx-search-view` have a `layout` attribute that the page sets by its window size class (`repo:RD-99` property 4, `RD-113` property 6).
  - `mx-top-app-bar` gives its container the on-scroll colour while the document is scrolled, through an observer of an element of its own shadow tree.
  - #550 is open: `architecture.md`'s native containers name a `<button>` or an `<a>`, and not the search view's `<dialog>`.
- **The search unit's probe** [`../search-1/checks/dialog-focus.txt`](../search-1/checks/dialog-focus.txt): `showModal()` on a `<dialog>` in a shadow tree, with a slotted button before a field of the shadow tree and no `autofocus`, focuses the slotted button in Chromium and the shadow tree's field in Firefox and WebKit.
- **This unit's probes,** in Playwright's Chromium 158, Firefox 159 and WebKit 27.2:
  - [`probes/slotted-dialog.ts`](probes/slotted-dialog.ts), output in [`checks/slotted-dialog.txt`](checks/slotted-dialog.txt), with a `<dialog>` in a shadow tree whose content is all slotted:
    - with nothing marked, `showModal()` focuses the first slotted button in Chromium, and the dialog itself in Firefox and WebKit. With `autofocus` on a slotted button, Chromium focuses that button, and Firefox and WebKit the dialog. With no focusable content, all three focus the dialog;
    - Tab from the last slotted button and Shift+Tab from the first leave the dialog in all three: focus goes to the inert document's `body`, or in Firefox and WebKit on Shift+Tab to the dialog. No engine wraps;
    - a slotted `<form method="dialog">` doesn't close the dialog in any engine, because the form's ancestor dialog is looked up in the light tree;
    - after `close('ok')`, `showModal()` and Escape, `returnValue` is `""` in Chromium and `"ok"` in Firefox and WebKit;
    - `preventDefault()` on `cancel` keeps the dialog open on Escape, in all three;
    - `closedby="closerequest"` keeps it open on a click outside, and `"any"` closes it, in all three;
    - a second dialog opened from a button of the first takes focus, Escape closes only the second, and focus returns to that button, in all three.
  - [`probes/dialog-platform.ts`](probes/dialog-platform.ts), output in [`checks/dialog-platform.txt`](checks/dialog-platform.txt):
    - `requestClose()` exists in all three, and `preventDefault()` on the `cancel` that it fires keeps the dialog open without a user activation;
    - a second Escape after a prevented first one is prevented again, with a key press between them;
    - `@starting-style` is supported in all three, and the `overlay` property only in Chromium;
    - 100 ms into a 400 ms exit of `opacity`, with `display` and `overlay` transitioned `allow-discrete`, Chromium still draws the dialog at its place at opacity 0.75, and Firefox and WebKit no longer draw it. A click there reaches the page in all three.
  - [`probes/light-dismiss.ts`](probes/light-dismiss.ts), output in [`checks/light-dismiss.txt`](checks/light-dismiss.txt), added for the amendment, with a `<dialog closedby="any">` in a shadow tree, opened from a focused page button after a `close('ok')`:
    - a click outside it fires a cancellable `cancel`, then `close`, and returns focus to the button, in all three. `returnValue` stays `"ok"` in all three;
    - with `cancel` prevented, the click leaves it open, in all three;
    - a click on the dialog's own box, outside its content, leaves it open, in all three.

## The element

|  |  |
| --- | --- |
| Tag, entry | `mx-dialog`, `dialog/dialog` in `files.json`, typed in `react.ts` |
| Category | Native container: `<dialog class="host" part="impl" closedby="closerequest">`, the shadow root's only root element. The host is `display: contents` |
| Attributes | `layout`: `'full-screen'`. Omitted, the basic dialog. `alert`, boolean: the role `alertdialog` (Q2). `closedby`: `'any'`, a click outside the dialog closes it. Omitted, it doesn't (Q3) |
| Properties | `returnValue`, read and set. `open`, read-only |
| Methods | `showModal()`, `close(returnValue?)`, `requestClose(returnValue?)` |
| Events | `cancel`, cancellable, at the host, before a close request closes the dialog. `close`, at the host, each time it closes |
| Slots | `close`: the full-screen header's close button. `icon`: the basic dialog's icon. `headline`. Default: the content. `actions`: the buttons |
| Part | `impl`, the dialog |
| CSS properties | None |

A page writes, for example:

```html
<mx-dialog id="discard">
  <h2 slot="headline">Discard draft?</h2>
  Your changes will be lost.
  <mx-button slot="actions" color="text" id="keep">Cancel</mx-button>
  <mx-button slot="actions" color="text" id="confirm">Discard</mx-button>
</mx-dialog>
```

and calls `close('cancel')` and `close('discard')` from the two buttons' `click`, then reads `returnValue` at the dialog's `close`.

**The order of the template** is `close`, `icon`, `headline`, the content, `actions`, in both layouts. It is the order of focus and of initial focus. The full-screen layout draws `close`, `headline` and `actions` in its header, so its _Save_ is reached after the content it saves.

## Decisions

`RD-151` records each, with its reasons and what it rejects. In short:

1. **One element, two layouts** (`RD-151` property 1). `layout="full-screen"` draws the full-screen dialog, and the page chooses the layout by its window size class, as the navigation bar and the search view do. Material's adaptive design changes a full-screen dialog into a basic one at larger breakpoints, so a page that adapts keeps one element and its content, and changes an attribute. The two token sets are the two layouts' sheets.
2. **A native modal `<dialog>`** (property 2), the search view's mechanism: the top layer, the inert page, Escape, the return of focus and `cancel` come from the platform in the three engines, which the probes read. A popover doesn't make the page inert, and Material's dialog is modal.
3. **The dialog owns its open state** (property 3), as the search view, the select and the menu own theirs, for `RD-113`'s reason: a close request closes a native dialog, and HTML skips the cancellable `cancel` without a user activation, so a consumer's `open` attribute couldn't stay true. No `show()`: Material's dialog is modal.
4. **Close reasons are the platform's** (property 4): `returnValue`, `close(value)`, `requestClose(value)`, and `cancel` and `close` at the host. `showModal()` sets `returnValue` to `""`, because the engines differ after a reopening and a page reads it to tell how the dialog closed. A page that confirms the discarding of changes prevents `cancel` and opens a basic dialog over the full-screen one.
5. **Initial focus** (property 5) is the dialog's own, because the engines differ when the content is slotted: the first slotted element with `autofocus`, else the first slotted element that takes focus, else the dialog. Q1 (a).
6. **Role and name** (property 7). Named by the headline, or by a host `aria-label`. The role is `dialog`, and `alertdialog` with `alert`. Q2 (a).
7. **Tab order** (property 6) is the platform's, with no wrap. Q4 (a).
8. **The scrim** (property 8) doesn't close the dialog, unless the page sets `closedby="any"`. Q3 (c).
9. **Motion: a fade** (property 11), as Material's video. Under `repo:RD-148` an opacity keeps its time, so reduced motion changes nothing in it.

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.dialog`, the basic layout | `container.color`, `.shape`, `.elevation`; `headline.color`, `.type`; `supporting-text.color`, `.type`; `with-icon.icon.color`, `.size` | `action.*`: the slotted buttons draw their own, and their colours and type are the text button's. The deprecated tokens |
| `md.comp.full-screen-dialog`, the full-screen layout | `container.color`, `.shape`, `.elevation`; `header.container.color`, `.elevation`, `.height`; `header.on-scroll.container.color`, `.elevation`; `header.headline.color`, `.type`; `header.icon.color`, `.size` | `header.action.*`, for the same reason. The deprecated tokens, the bottom action bar's among them |
| By name | `md.sys.color.scrim`; `@ydinjs/tproc/default/motion-effects.js`'s `expressive.default-effects` and `expressive.fast-effects`, with their durations | — |

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- the basic dialog's width, 280px to 560px; its padding, 24px; 16px between the headline and the content and between the icon and the headline; 24px between the content and the actions; 8px between buttons (_Basic dialog measurements_, each row by its attribute);
- the basic dialog's distance from the window's edges, 56px (_Adaptive design_, figure `guidelines-33`'s caption);
- the full-screen content's inline padding, 24px (_Full-screen dialog measurements_, _Top/left/right padding_);
- the full-screen header's spaces: the close button's 48px target 4px from the start edge, which puts its 24px icon 16px from the edge; the headline 56px from the start edge with a close button, and 24px without; the actions' end 12px from the end edge; 8px between the headline and the actions (figures `specs-4` and `specs-6`, and _Padding between elements_);
- the scrim's opacity, 0.32, the search view's literal with its reason. No page of the copy states it and the store has none.

**Differences from the page:**

- **The header is 56px tall,** the set's `header.container.height` and the measurements table's value. Figure `specs-6` draws 64dp.
- **The full-screen container is `md.sys.color.surface`,** its set's `container.color`. The colour figure's caption names surface container high.
- **The full-screen dialog fills the window,** as _"Full-screen dialogs fill the entire screen"_ says. The table's _Max 560dp_ has no placement for the space it would leave, and a page uses the basic layout above the compact window class, where that limit would matter.

## Required properties and their witnesses

Every spec row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. Rows name no engine, except the accessibility tree rows, which read Chromium's tree as `repo:RD-99`'s P11 does, the exit row, which only Chromium can show while Firefox and WebKit don't transition `overlay`, and D4's page row, which Firefox's driven wheel can't show. Each such property is also held by a row on its mechanism in every engine. Rows marked with a question follow the owner's answer to it.

| # | Property (`RD-151`) | Witness |
| --- | --- | --- |
| D1 | **The basic container.** `container.color`, `container.shape` on each corner, `container.elevation`'s level-3 shadow. 24px padding on each side. With one short line of content it is 280px wide; with a long paragraph, 560px; in a 412px window, 300px; in a 330px window, 280px. In an 800px-tall window with long content it is 688px tall. Centred in the window. A page's `inset` and `margin` on `::part(impl)` place it elsewhere. | A spec row per width and height, LTR. It fails with a fixed width, without the 56px margins, or with the full-screen set's container. |
| D2 | **The basic content.** The headline in `headline.type` and `.color`, start-aligned, 16px above the content. A slotted heading, such as an `<h2>`, has no margin and takes the headline's type. The content in `supporting-text.type` and `.color`, which slotted text inherits. The actions 24px below the content, at the end, 8px apart, in their slotted order; when they don't fit on one line, they wrap and stay at the end. | A spec row with two text buttons, LTR and RTL, and one with long labels, with the headline in an `<h2 slot="headline">`. It fails if RTL doesn't mirror, and without the slotted heading's rule. |
| D3 | **The icon.** A slotted `mx-icon` takes `with-icon.icon.color` and `.size`, and is centred, 16px above the headline, which is centred too. Without an icon the headline is at the start. | A spec row with and without the icon, LTR and RTL. |
| D4 | **The basic dialog scrolls inside.** With content taller than the dialog allows, the headline and the actions stay in place while the content scrolls between them. Scrolling the content past its end with the wheel doesn't scroll the page. Scrolling the page leaves the dialog where it is. | A browser row with real wheel input. It fails without `overscroll-behavior` on the content, or with the dialog scrolling as a whole. The page row runs in Chromium and WebKit, and an engine condition skips it in Firefox, as `repo:RD-12` property 5 limits a row to the engines whose driver provides its instrument. Firefox's wheel, as the driver sends it, can't show the property: in the test's frame it passes the wheel to the page from a light-DOM scroller with `contain` too, and in a page of its own it passes none even without `contain` ([probe](probes/overscroll.ts), [readings](checks/overscroll.txt)). The condition's comment states both readings. D4's other rows run in every engine. |
| D5 | **The scrim** (Q3). The basic dialog's backdrop is `md.sys.color.scrim` at 0.32. Without `closedby`, and with `closedby="closerequest"`, a real click on it leaves the dialog open, and neither `cancel` nor `close` fires at the host. | A spec row on the backdrop's computed colour, and a browser row per attribute state with a real click. It fails with the template's `closedby` as `any`. |
| D6 | **The full-screen container.** At 412×915 and at 800×600 it covers the window, in `container.color`, with `container.shape`'s square corners, no shadow and no visible backdrop. | A spec row per window. |
| D7 | **The full-screen header.** `header.container.height` tall, in `header.container.color`. A slotted 48px `mx-icon-button` in `close` puts its icon 16px from the start edge, and draws it in its own colour (`RD-151` property 9). `close` gives `header.icon.color` and `.size` to what inherits them, such as a slotted `mx-icon`. The headline starts 56px from the start edge, or 24px without a close button, in `header.headline.type` and `.color`, on one line, and ends with an ellipsis when it doesn't fit. A slotted text button in `actions` ends 12px from the end edge, 8px or more after the headline. | A spec row with and without a close button, with a long headline, LTR and RTL. The icon's position is read on a slotted `mx-icon-button`, and the colour and size on a slotted `mx-icon`. |
| D8 | **The full-screen header on scroll.** While the content is scrolled from its start, the header is `header.on-scroll.container.color` with `header.on-scroll.container.elevation`'s level-2 shadow. Scrolled back, it is `header.container.color` with no shadow. | A spec row before, during and after a real scroll. It fails without the on-scroll state. |
| D9 | **The full-screen content.** It starts below the header, has 24px inline padding, and scrolls while the header stays. | A spec row with content taller than the window. |
| D10 | **The layouts' slots.** In the basic layout, `close` isn't drawn, and a button slotted there takes no focus. In the full-screen layout, `icon` isn't drawn. Changing `layout` on an open dialog draws the other layout, and the dialog stays open and modal. | A browser row per layout, and one that changes `layout` while open. |
| D11 | **Opening.** `showModal()` opens the dialog as a modal dialog: `open` is true, `:modal` matches the part `impl`, and a button of the page can't take focus. `returnValue` is `""` after `showModal()`, also after a `close('ok')` before it. On an open dialog whose second action has focus and whose `returnValue` the page set to `"kept"`, a second `showModal()` throws nothing, and the second action keeps focus and `returnValue` stays `"kept"`, as with a native `<dialog>`. | A browser row. It fails with `show()`, and, in Firefox and WebKit, without the reset of `returnValue`. The second call's row fails when `showModal()` resets `returnValue` or runs the initial-focus step on an open dialog. |
| D12 | **Initial focus** (Q1). With `autofocus` on a slotted action, opening focuses it. Without, it focuses the first slotted element that takes focus, in the template's order: in a basic dialog with a paragraph and two actions, the first action; in a full-screen dialog with a close button, the close button; in a dialog whose content is a slotted `<form>` with a field, followed by two actions, the first action. With no slotted element that takes focus, it focuses the dialog. | A browser row per case. The `<form>` case fails without the dialog's own step in Chromium, which focuses the field. The paragraph case fails without it in Firefox and WebKit, which focus the dialog. |
| D13 | **Closing.** Escape fires `cancel` at the host, then closes the dialog; `close` fires once at the host; `returnValue` is `""`. `close('ok')` closes it without `cancel`, with `returnValue` `"ok"`. `requestClose('x')` fires `cancel`, then closes with `"x"`. `preventDefault()` on the host's `cancel` keeps the dialog open, for Escape and for `requestClose()`. Focus returns to the element that had it when the dialog opened. The dialog's own `cancel` and `close` don't reach a listener on the document. | Browser rows with real key presses. They fail without the host's events, or when the host's `cancel` isn't forwarded to the dialog's. |
| D14 | **A dialog over a dialog.** A basic dialog opened from an action of an open full-screen dialog draws over it, with its scrim over the full-screen dialog. Escape closes only the basic dialog, focus returns to the action, and the full-screen dialog stays open and modal. | A browser row: `elementFromPoint` at the basic dialog's centre, its backdrop's colour over the full-screen dialog, and the focus. |
| D15 | **Tab** (Q4). Tab and Shift+Tab move through the slotted elements that take focus in the template's order: in the full-screen layout the close button, the content's fields, then the actions. Past the last, focus leaves the dialog as the platform moves it, and never reaches an element of the page. | A browser row with real key presses. |
| D16 | **Role and name** (Q2). The dialog's role is `dialog`. With `alert` it is `alertdialog`, and its description is the content's text. Its name is the text of the slotted headline, such as an `<h2 slot="headline">`, which keeps its heading role. A host `aria-label` names it instead. | In Chromium's tree, the role, the name with and without `aria-label`, and the description with `alert`. In every engine, a row on its mechanism. The feature proof reads Firefox's and WebKit's trees with a probe. |
| D17 | **`hidden`.** An open dialog with `hidden` stays open and modal, and shows again without it, as `RD-113` property 3 says of the search view. | A browser row. `tests/core/hidden.browser.test.ts` opens the dialog before its rows, as it opens the search view. |
| D18 | **The fade.** Opening fades the dialog and its backdrop in from opacity 0 on `expressive.default-effects`, with its duration. Closing fades them out on `expressive.fast-effects`, with its duration, and transitions `display` and `overlay` with `allow-discrete` for that time. No other property animates. Under `prefers-reduced-motion: reduce`, the durations are the same. | A browser row on the running animations and the computed transitions, as `select-motion.browser.test.ts` reads them. In Chromium, a row that reads the dialog drawn at its place, between opacity 0 and 1, partway through its exit, because only Chromium transitions `overlay`. `tests/reduced-motion.browser.test.ts` lists the dialog. |
| D19 | **Forced colors.** The basic container draws a 1px `CanvasText` edge along its shape. The full-screen header draws a 1px `CanvasText` edge at its block end while the content is scrolled. | A spec row under the existing emulation command. Like the package's other forced-colors rows, it is skipped in WebKit, which Playwright doesn't emulate. |
| D20 | **Light dismiss** (Q3). With `closedby="any"`, a real click on the scrim fires `cancel` at the host, then closes the dialog: `close` fires once at the host, `returnValue` is `""`, also after a `close('ok')` before the opening, and focus returns to the element that had it when the dialog opened. With the host's `cancel` prevented, the click leaves the dialog open, and only `cancel` fires. A real click on the dialog's own padding leaves it open. Setting `closedby="any"` on an open dialog, and removing it, takes effect for the next click. | Browser rows with real clicks. They fail when the attribute isn't given to the dialog, or when the host's `cancel` isn't forwarded to the dialog's. |

**Witnesses for the implementer's report, in Chromium unless the row says otherwise:**

- the dialog's initial-focus step removed: D12's `<form>` case fails;
- the reset of `returnValue` removed: D11 fails in Firefox, which runs that file only, as the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) allows;
- the template's `closedby` as `any`: D5's row without the attribute fails. The row with `closedby="closerequest"` passes, because the host's value is given to the dialog;
- the slotted heading's rule removed: D2's row fails;
- the host's `closedby` not given to the dialog: D20's closing row fails;
- the host's `cancel` not forwarded to the dialog's: D13's prevented rows fail;
- `overscroll-behavior` removed from the content: D4's page row fails;
- `show()` in place of `showModal()`: D11 fails;
- `showModal()` resetting `returnValue` and running the initial-focus step on an open dialog: D11's row of a second call fails;
- the on-scroll state removed: D8 fails;
- the `close` slot drawn in the basic layout: D10 fails;
- `overlay` removed from the exit's transitions: D18's Chromium exit row fails.

**Engines.** Initial focus, Tab, the top layer, the accessibility tree and the exit's `overlay` differ between engines, so the unit asks for a feature proof.

## Visual rows

`tests/dialog/dialog.visual.browser.test.ts`, which adds eight baselines and changes none. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a basic dialog over a page in a 1200×800 window: a headline, two lines of text, _Cancel_ and _OK_ text buttons. The scrim is visible.
- **V2:** V1 with an icon above the headline.
- **V3:** V1 with `dir="rtl"`.
- **V4:** a full-screen dialog in a 412×915 window: a close `mx-icon-button`, _New event_, a _Save_ text button, and a form of text fields.
- **V5:** V4 with its content scrolled, the header in its on-scroll colour.
- **V6:** a basic dialog open over V4.
- **V7 and V8:** V1 and V5 in forced colors, through the existing emulation command.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The dialog's packages registered from its `styles/*/tokens.ts` |
| spec | `tests/dialog/dialog.spec.browser.test.ts` | D1 to D3, D5's colour, D6 to D9, D19 |
| browser | `tests/dialog/dialog.browser.test.ts`, `dialog-motion.browser.test.ts` | D4, D5's clicks, D10 to D18, D20 |
| visual | `tests/dialog/dialog.visual.browser.test.ts` | V1 to V8 |
| suites that list elements | `tests/axe.browser.test.ts` (the dialog open, in both layouts), `hidden.browser.test.ts`, `reduced-motion.browser.test.ts`, `traits-baseline.browser.test.ts`, `press-target`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The element, as each suite lists the others |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

**`src/dialog/dialog.mdx`** and **`dialog.stories.tsx`,** one page for both layouts, as Material's one page:

- a basic dialog that confirms, and one that acknowledges with one action; a basic dialog with an icon; a basic dialog whose content is a list to choose from;
- a full-screen dialog with a form, a close button that calls `requestClose()`, and a _Save_ button that calls `close('save')`;
- the layout chosen by the page's window size class, and the change of `layout` on a dialog that stays open;
- the close reasons: each button calls `close(value)`, and the page reads `returnValue` at `close`. A `<form method="dialog">` in the dialog doesn't close it;
- unsaved changes: the page prevents `cancel` and opens a basic dialog over the full-screen one;
- light dismiss: `closedby="any"`, for a dialog that a page lets a click on the scrim close, and the `cancel` and `close` that it fires;
- the headline as a heading element of the page's level, and `aria-label` when there is no headline;
- `autofocus` on the action or the field that the page wants focused, and a page that calls `focus()` on a field inside its own content after `showModal()`;
- placing a basic dialog with `::part(impl)`;
- what isn't built yet: the container transform from a FAB, and the dividers.

## Work

1. `src/dialog/`: `dialog.ts`, `dialog.tpl.html`, `styles/` (`tokens.ts` for both sets, `main.styles.css`).
2. `files.json`, `package.json`'s exports through the usual build, and `react.ts`.
3. The rows above, the visual rows, and the documentation pages.
4. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
5. `RD-151`'s status sentence once the pull request has its number.

How the template places the slots in the two layouts, how the full-screen header observes the content's scrolling, and whether the dialog's scrim literal is shared with the search view's are the implementer's.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `dialog/dialog` and `complete`, and `complete` without the dialog, by composition (`CONTRIBUTING.md` §15). The search view, with the same `<dialog>` mechanism, roving focus and a field, read 2562 B. The dialog has no field and no roving focus, and has two token sets, the header's scroll observer and two attributes that it gives the dialog, `closedby` and `alert`'s role, so its reading is expected to be of the same order. A reading above 4 KB returns to the architect with the composition of the entry.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than the Chromium tree rows, D18's Chromium exit row, the forced-colors row in WebKit, and D4's page row in Firefox;
- the dialog's initial focus can't be met in an engine without reading descendants of the slotted elements;
- one Escape, or a click on the scrim with `closedby="any"`, doesn't close the dialog, a prevented `cancel` doesn't keep it open, or focus doesn't return to the opener, in an engine;
- an engine renders slotted content outside the top layer, or the full-screen header can't stay in place over the scrolling content without script;
- the dialog's name isn't the slotted headline's text in Chromium's tree;
- the size reading is above 4 KB.

## The owner's questions

**Answered 2026-12-09 by the owner,** relayed by the coordinator: Q1 (a), Q2 (a), Q3 (c) and Q4 (a). No question is open. `RD-151`'s amendment of that day records the answers, and the decision governs where the options below differ from it.

### Q1 — Which element takes focus when a dialog opens without `autofocus`?

Material says the first interactive element. Chromium focuses the first focusable element in the flat tree, nested ones included; Firefox and WebKit focus the dialog and ignore a slotted `autofocus` ([probe](checks/slotted-dialog.txt)). `RD-125` lets a component read its slotted elements, and not their descendants, without a decision that names the exception.

- **(a) Recommended, and chosen: the slotted elements themselves.** The first slotted element with `autofocus`, else the first slotted element that takes focus, in the template's order, else the dialog. It meets Material's rule when the interactive elements are slotted, as the actions and the close button are, and reads nothing beyond `RD-125`. A field nested in a slotted `<form>` isn't found: a page that wants it focused gives it focus after `showModal()`, and the documentation shows it.
- **(b)** The same, through the descendants of the slotted elements, as an exception to `RD-125` that `RD-151` names. Material's rule holds for nested fields too, at the cost of a walk of the page's content at each opening and of the exception.
- **(c)** `autofocus` on a slotted element, else the dialog itself, in every engine. The smallest, and Material's rule holds only where the page marks the element.

### Q2 — Is a basic dialog's role `alertdialog`?

Material: _"On web, basic dialogs should have the alert dialog role."_ ARIA reserves `alertdialog` for an urgent message that interrupts, and a screen reader announces its description at once. Material's basic dialogs also hold lists to choose from and pickers.

- **(a) Recommended, and chosen: `dialog`, and `alertdialog` with a boolean `alert` attribute,** which also describes the dialog by its content. Material's alerts and confirmations get the role the page asks for, and a list dialog isn't announced as an alert.
- **(b)** `alertdialog` for every basic dialog, `dialog` for the full-screen one, and no attribute. Material's sentence as it stands.
- **(c)** `dialog` only.

### Q3 — Does a click on the scrim close a basic dialog?

Material says basic dialogs remain until _"confirmed, dismissed, or a required action has been taken"_ and _"require a person to take action before it will close"_, and says nothing of the scrim. Escape closes the dialog in every option.

- **(a) Recommended: no.** A click outside can't lose what the person entered, and the dialog matches Material's wording. `closedby="closerequest"`.
- **(b)** Yes, always, as a light dismiss: `closedby="any"`.
- **(c)** The page's choice, through an attribute that sets `closedby`. One more attribute, and two behaviours to test.

**The owner chose (c),** with (a)'s behaviour as the default: under (a), a page that is required to close its dialog on a click on the scrim couldn't do it. The attribute is `closedby`, with the one value `any`, as `RD-151` property 8 says.

### Q4 — Does Tab wrap from the last element to the first?

Material's keyboard table wraps Tab and Shift+Tab inside the dialog. A native modal dialog doesn't: past its last element focus goes to the browser's own interface, or to the inert document in a test, and comes back on the next Tab. No element of the page can take focus ([probe](checks/slotted-dialog.txt)).

- **(a) Recommended, and chosen: the platform's order, no wrap.** No machinery, the browser's interface stays reachable, and the order matches every native modal dialog. Escape always closes.
- **(b)** The dialog wraps Tab and Shift+Tab itself, as Material's table says. It needs a handler or two focusable sentinels in the shadow tree, a check of what takes focus among the slotted elements, and rows per engine for each edge.

## Not read

- The full-screen dialog's measurements beyond the figures named above, and the stacked buttons' measurements.
- The motion page's _enter and exit_ pattern, which the copy leaves out. The decision takes the dialog page's video caption.
- `md.comp.dialog`'s and `md.comp.full-screen-dialog`'s values in contexts other than the rendered one.
- Firefox's and WebKit's accessibility trees for a dialog named by slotted content. The feature proof reads them.
- Firefox with a person's wheel past the end of a modal dialog's scroller.
