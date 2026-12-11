# `mx-snackbar` — plan

**Status: decided as [`repo:RD-152`](../decisions/RD-152.md), as amended on the owner's answers, with no question open. Ready for an implementer on this branch.** Written by the architect on 2026-12-10, on the coordinator's task for #669, a member of epic #420, on `material-x/snackbar-1` from `origin/main` at `e73f5b60a`. Where the decision and this plan differ, the decision governs. Size: large.

**Amended 2026-12-10 by the architect,** on the owner's answers to [the owner's questions](#the-owners-questions), _"669-Q1–Q4: (a)"_, relayed by the coordinator from `e0abe5570`. Each answer is the recommended option. `RD-152` is amended: properties 4, 6, 9 and 10 change, and properties 13 and 14 are new. The rows of each chosen option are in the table as S16 to S20, with their witnesses. The element's table, the documentation, the engines and the stopping boundary follow them.

**Amended again 2026-12-10 by the architect,** on the implementer's [report](snackbar-report.md) §For the architect and its deviation on the timer, read in slot h at `43733289d`, on the coordinator's task. `RD-152`'s second amendment states property 8's long action with a close button, and property 10's timer as a page sees it. S6 gets the close button's rows, and S18 a row that shows the snackbar again after `close()`. The witness of a timer that `close()` doesn't stop is withdrawn: no row can fail with it, because a timer that runs on closes a closed snackbar, which does nothing. The witnesses and the documentation follow. The element's JSDoc and `snackbar.mdx` state the long action with a close button as property 8 does. S3's and S4's pressed rows compare the press wave's colour and not its opacity, because `mx-button` and `mx-icon-button` draw a pointer press at the hover opacity; #675, a finding against the buttons, owes the opacity, and this unit doesn't repair it.

**Amended a third time 2026-12-10 by the architect,** on finding `reviewer-2` of #673's [feature proof](../reviews/snackbar-1/feature-proof-claude.md), read in slot h at `38c64abc8`. `RD-152`'s third amendment gives property 3 WebKit's exception for a slotted form-associated element of `display: contents`, such as `mx-button`. The engines paragraph says how the feature proof reads WebKit's closed region. No row changes, and #673 owes no repair.

## Readings

- **The page** [`components/snackbar`](https://m3.material.io/components/snackbar/specs), in the spec copy at release `2026-12-01_23-50-07`, with the store's values at the same release:
  - _Overview_: snackbars _"shouldn't interrupt the user's experience"_, usually appear at the bottom, and _"Can disappear on their own or remain on screen until the user takes action"_.
  - _Specs_, anatomy (figure `specs-1`): container, icon (optional close affordance), action (optional), supporting text. _Guidelines_' anatomy names the icon _Close button (optional)_.
  - _Specs_, _Color_: inverse surface, inverse on surface, inverse primary, inverse on surface.
  - _Specs_, _Measurements_ (figure `specs-3`, read at 2px per dp, ±1dp): 48dp tall with one line; the supporting text 16dp from the start edge; the action's box 8dp from the end edge; with a close icon, the 24dp icon 12dp from the end edge and 12dp after the action's box.
  - _Specs_, _Configurations_ (figure `specs-4`): single line; single line with action; two lines; two lines with action, beside the text; two lines with a longer action, below the text at the end.
  - _Guidelines_, _Usage_: _"Only one snackbar may be displayed at a time."_ _"A snackbar can contain a single action."_ _Accessibility requirements for web_: an auto-dismissing snackbar's information _"must also be communicated using another accessible method inline or near the action that triggered the snackbar"_, or the snackbar has an action and doesn't dismiss until acted on.
  - _Guidelines_, _Anatomy_: avoid icons; avoid stylized text and inline links; the container is opaque, or slightly transparent; a text button only, in coloured text; _"If an action is long, it can be displayed on a third line"_; a dismiss action is unnecessary.
  - _Guidelines_, _Placement_: at the bottom, in front of the main content, nudged up to avoid FABs and docked toolbars; not in front of navigation; not fully covering a focused element; the full width of the screen only without persistent navigation; above a FAB.
  - _Guidelines_, _Responsive layout_: in compact windows, _"snackbars should expand vertically from 48dp to 64dp to accommodate one or two lines of text, while maintaining a fixed distance from the leading, trailing, and bottom edges of the screen"_. In medium and expanded windows they _"scale horizontally to accommodate longer text strings, keeping in mind that the ideal line length for text is typically between 40-60 characters"_, with _"a flexible distance from the trailing edge"_, left-aligned or centre-aligned if consistently placed, never flush to an edge, never side by side.
  - _Guidelines_, _Behavior_: _"Snackbars without actions can auto-dismiss after 4–10 seconds, depending on platform. Avoid using auto-dismissing snackbars on web unless there's also inline feedback."_ Snackbars with actions remain until acted on or dismissed. _"Consecutive snackbars must appear one at a time"_; _"a snackbar with updated information can immediately replace an outdated snackbar"_; don't stack them; don't animate other components with them.
  - _Accessibility_: be alerted but not disrupted; move focus to an actionable snackbar; act on it. Actionable snackbars shouldn't auto-dismiss. _Focus_: _"announce the message but don't move focus"_; don't trap focus; _"On web, a shortcut should exist for users to move focus to snackbars with actions (like Alt+G)"_, documented. Focus returns from the snackbar to the previously focused element, or to the next logical one. The keyboard table: Tab moves between interactive elements; _"Esc — Dismisses the snackbar when in focus"_. _Labeling elements_: _"use a live region with a polite (queued) announcement"_; figure `accessibility-4` labels the container _Photo deleted_ with the role _Status_, and the action _Undo_ with the role _Button_.
- **`foundations/layout/breakpoints`,** same copy: compact windows have 16dp margins from the leading and trailing edges; medium, expanded, large and extra-large windows 24dp.
- **The store's set** `md.comp.snackbar`: 40 tokens, none deprecated. `container.color` is `inverse-surface`, `.shape` `corner.extra-small` (4px), `.elevation` level 3. `supporting-text.type` is body-medium and `.color` `inverse-on-surface`. `action.label-text.type` is label-large, and `.color` and every action state's colours `inverse-primary`. `icon.size` is 24px, and `icon.color` and every icon state's colours `inverse-on-surface`. `with-single-line.container.height` is 48px, and `with-two-lines.container.height` 68px. No motion token.
- **The default theme's contrasts** against `inverse-surface`, light and dark: `primary` 2.03 and 1.31, `on-surface-variant` 1.41 and 1.31, `secondary` 2.04 and 1.31, `inverse-primary` 7.75 and 5.00.
- **material-x at `e73f5b60a`:**
  - `mx-dialog` (`repo:RD-151`) is a native `<dialog>` in its shadow tree, owns its open state, fires `cancel` and `close` at the host, leaves its actions to the page, fades on `md.sys.motion`'s expressive effects with `display` and `overlay` transitioned `allow-discrete`, and lets a page place it through `::part(impl)`.
  - `mx-button color="text"` draws its label and state layers from `--md-sys-color-primary`, and `mx-icon-button` (standard) its icon and state layers from `--md-sys-color-on-surface-variant` and `--md-sys-color-on-surface`. The focus indicator reads `md.sys.color.secondary`.
  - The list items' hosts have a box because they carry a role (`architecture.md`, _Native container_). #550 is open: the native containers' description doesn't name the search view's and the dialog's elements.
  - `useAriaNotifyPolyfill` writes a message into a polite region of the shadow tree, until `Element.ariaNotify` is in Playwright's WebKit (`repo:RD-75` property 4).
  - `repo:RD-125` property 1: a component reads its host, its shadow tree and its assigned elements, and doesn't listen to the document.
- **This unit's probes,** in Playwright's Chromium 158, Firefox 159 and WebKit 27.2:
  - [`probes/snackbar-platform.ts`](probes/snackbar-platform.ts), output in [`checks/snackbar-platform.txt`](checks/snackbar-platform.txt), with a `<div popover="manual">` in a shadow tree that holds a default and an `action` slot:
    - `ariaNotify` is on `Element` and `Document` in Chromium and Firefox, and not in WebKit;
    - `showPopover()` leaves focus on the page's button, in all three;
    - Escape with focus on the slotted action leaves the manual popover open, in all three;
    - `hidePopover()` with focus on the slotted action leaves focus on `body` two frames later, in all three. Chromium and WebKit still report the action at once;
    - a shadow root that delegates focus, whose only focusable element is slotted, doesn't move focus on the host's `focus()`, in all three;
    - shown while a page `<dialog>` is open as a modal dialog, the popover is inert: a real click on its action doesn't reach it, and its `focus()` takes no focus, in all three;
    - in Chromium's tree, `role="status"` on the open popover is a polite region with the slotted text and button below it.
  - [`probes/snackbar-status.ts`](probes/snackbar-status.ts), output in [`checks/snackbar-status.txt`](checks/snackbar-status.txt), with a host whose internals carry the role `status`, as a fixed box of no size, over the same popover:
    - `ElementInternals` has `role` in all three;
    - the host is 0×0 and isn't a flex item: a 10px gap isn't added for it, in all three;
    - in Chromium's tree, the host is a polite `status` node with nothing below it while the popover is closed, with the text and the _Undo_ button below it when it is open, and with the new text after the slotted text changes;
    - inside an open modal dialog, a real click on the action reaches it; an Escape whose keydown the popover's listener closes the popover leaves the dialog open when the listener prevents the key's default, and closes the dialog when it doesn't, in all three.

## The element

|  |  |
| --- | --- |
| Tag, entry | `mx-snackbar`, `snackbar/snackbar` in `files.json`, typed in `react.ts` |
| Category | Native container: `<div popover="manual" class="host" part="impl">`, the shadow root's only root element. The host carries the role `status` through its internals, and is a fixed box of no size |
| Attributes | `layout`: `'stretch'`, Material's compact snackbar. Omitted, the snackbar is as wide as its content (Q1). `timeout`: the time in milliseconds after which the snackbar closes itself. Omitted, it stays until it is closed (Q2) |
| Properties | `open`, read-only |
| Methods | `show()`, `close()`. `show()` on a snackbar outside the document throws, as `showPopover()` does |
| Events | `close`, at the host, each time it closes |
| Slots | Default: the supporting text. `action`: the action, a text button. `close`: the close button, an icon button |
| Part | `impl`, the container |
| CSS properties | None |

A page writes, for example:

```html
<mx-snackbar id="archived">
  Email archived
  <mx-button slot="action" color="text" id="undo">Undo</mx-button>
</mx-snackbar>
```

and calls `archived.show()` after it archives, and `archived.close()` from the button's `click` once it has undone the archiving. A page with a compact window size class sets `layout="stretch"`. A snackbar without an action, whose message the page also shows inline, may have `timeout="4000"`.

**The order of the template** is the default slot, `action`, `close`. It is the order of focus and of drawing.

## Decisions

`RD-152` records each, with its reasons and what it rejects. In short:

1. **One element, configured by its content** (property 1): the five configurations of the page come from what the slots hold.
2. **A manual popover** (property 2): the top layer, in front of an interactive page, with no light dismiss and no platform Escape.
3. **The host is a polite `status` region** (property 3), present while the snackbar is closed, so that opening adds content to an existing region and a screen reader announces it. No text is copied and no exception to `RD-125` is needed.
4. **The snackbar owns its open state** (property 4): `show()`, `close()`, `open` and the host's `close`. Escape in the snackbar closes it and prevents the key's default.
5. **The page acts** (property 5): its action and its close button call `close()`.
6. **Focus** (properties 6 and 14): opening doesn't move it, and the shortcut to the action is the page's. Closing with focus in the snackbar returns focus to the element it came from (Q4), an exception to `RD-125` that the decision names.
7. **The inverse roles** (property 7): the container defines the system colour roles that its slotted buttons read, so a text button and a standard icon button draw the snackbar's tokens, and the focus indicator draws in `inverse-primary`.
8. **A fade** (property 11), as the dialog's.
9. **Two layouts, which the page chooses** (property 9, Q1): as wide as the content with 24px margins, or `layout="stretch"` with 16px margins.
10. **The page times the snackbar** (property 10, Q2) with `timeout`. Omitted, the snackbar stays.
11. **One at a time is the page's** (property 13, Q3).

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.snackbar` | `container.color`, `.shape`, `.elevation`; `supporting-text.color`, `.type`; `with-single-line.container.height`; `with-two-lines.container.height`; `action.label-text.color`, as `--md-sys-color-primary` and `--md-sys-color-secondary` in the container; `icon.color`, as `--md-sys-color-on-surface` and `--md-sys-color-on-surface-variant` in the container | `action.label-text.type`, `action.*.state-layer.*`, `icon.size` and `icon.*.state-layer.*`: the slotted buttons draw them, and the rows compare what they draw with the set. `container.shadow-color`, which the shared elevation reads as `md.sys.color.shadow` |
| By name | `@ydinjs/tproc/default/motion-effects.js`'s `expressive.default-effects` and `expressive.fast-effects`, with their durations | — |

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- the supporting text's start padding, 16px; the action's box 8px from the end edge; the close icon 12px from the end edge and 12px after the action's box (_Specs_, _Measurements_, figure `specs-3`, each by its marked value). A slotted 40px `mx-icon-button` puts its 24px icon there with its box 4px from the end edge and 4px after the action's box;
- the long action's threshold, half the container (`RD-152` property 8);
- the margins, 24px without `layout` and 16px with `layout="stretch"` (`foundations/layout/breakpoints`, the compact window's _Margins_ and the medium window's _Margins_), and the text's limit, `60ch` (_Guidelines_, _Responsive layout_, _Medium & expanded breakpoints_, the ideal line length).

**Differences from the page:**

- **Two lines are 68px tall,** the set's `with-two-lines.container.height`. _Responsive layout_'s text says 64dp. The supporting text's block padding is then 14px for one line and for two.
- **The text's end padding without an action or a close button is 16px,** the start's. No figure marks it.
- **The slotted buttons' focus indicator is `inverse-primary`,** for its contrast. The page names no colour for it.

## Required properties and their witnesses

Every spec row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. Rows name no engine, except the accessibility tree rows, which read Chromium's tree as `repo:RD-99`'s P11 does, and the exit row, which only Chromium can show while Firefox and WebKit don't transition `overlay`. Each such property is also held by a row on its mechanism in every engine.

| # | Property (`RD-152`) | Witness |
| --- | --- | --- |
| S1 | **The container.** `container.color`, `container.shape` on each corner, `container.elevation`'s level-3 shadow. | A spec row, LTR. |
| S2 | **The supporting text.** In `supporting-text.type` and `.color`, which slotted text inherits, 16px from the start edge, centred in the block axis. With one line the container is `with-single-line.container.height` tall; with two, `with-two-lines.container.height`. Without an action or a close button, the text ends 16px from the end edge. | A spec row per line count, LTR and RTL. It fails without the block padding that gives both heights. |
| S3 | **The action.** A slotted `mx-button color="text"` draws its label in `action.label-text.color` and `action.label-text.type`, and its hover, focus and pressed state layers in the action's state colours and opacities. Its box ends 8px from the end edge, and is centred in the block axis beside one or two lines of text. | A spec row per state, LTR and RTL. It fails without the container's `--md-sys-color-primary`. |
| S4 | **The close button.** A slotted `mx-icon-button` draws its icon in `icon.color` at `icon.size`, and its hover, focus and pressed state layers in the icon's state colours and opacities. The icon ends 12px from the end edge; with an action, it starts 12px after the action's box. | A spec row with and without an action, LTR and RTL. It fails without the container's `--md-sys-color-on-surface-variant`. |
| S5 | **The focus indicator.** A slotted action or close button with `:focus-visible` draws its indicator in the colour of `action.label-text.color`. | A spec row after a real Tab. It fails without the container's `--md-sys-color-secondary`. |
| S6 | **The long action.** An action wider than half the container is on its own line below the text, its box 8px from the end edge, and the text keeps the start. An action narrower than half is beside the text. With a close button: an action whose box is narrower than half the container, but wider with the close button's box, is on the line below the text with the close button after it, the close icon 12px from the end edge and 12px after the action's box; an action whose box and the close button's together are narrower than half is beside the text, with the close button. | A spec row with _Undo_ and with a long label, in a 412px-wide container, LTR and RTL, without and with a close button. The long label's rows fail without the rule. The close button's row with the action narrower than half fails when the rule measures the action alone. |
| S7 | **Forced colors.** The container draws a 1px `CanvasText` edge along its shape. | A spec row under the existing emulation command. Like the package's other forced-colors rows, it is skipped in WebKit, which Playwright doesn't emulate. |
| S8 | **The host takes no place.** The host's box is 0×0, and in a flex container with a gap the host adds no gap. | A browser row. It fails with a host that is a block. |
| S9 | **Opening.** `show()` opens the snackbar: `open` is true, the part `impl` matches `:popover-open`, and `elementFromPoint` at its centre is inside it over a page element positioned with a large `z-index`. Focus stays on the page element that had it. A real click on a page button outside the snackbar reaches the button and leaves the snackbar open. | A browser row. It fails with `popover="auto"`, whose light dismiss closes it, with a modal dialog, which makes the page inert, and with an `autofocus` step. |
| S10 | **Closing.** `close()` closes it, and `close` fires once at the host. `close()` on a closed snackbar fires nothing, and `show()` on an open one fires nothing and keeps it open. Escape with focus on the slotted action closes it, fires `close` once, and its keydown is prevented. Escape with focus on a page element leaves it open. With the snackbar inside an open modal dialog's content, Escape on its action closes the snackbar, and the dialog stays open. Removed from the document while open, `open` is false and no `close` fires. | Browser rows with real key presses. They fail without the snackbar's Escape, without its `preventDefault()`, and with a `close` fired by `close()` on a closed snackbar. |
| S11 | **The status region.** The host's internals have the role `status`. The popover has no role and no `aria-live`. In Chromium's tree the host is a polite `status` node: with nothing below it while closed; with the text and the action's button below it while open; with the new text after the page changes the slotted text of an open snackbar. | In every engine, the internals' role and the popover's attributes. In Chromium's tree, the three states. It fails with the role on the popover, which leaves no `status` node while closed. |
| S12 | **Focus order.** With page buttons before and after the host, Tab from the first reaches the slotted action, then the close button, then the page's second button, and Shift+Tab goes back the same way. | A browser row with real key presses. |
| S13 | **The page acts.** A real click on the slotted action, and on the close button, leaves the snackbar open when the page doesn't call `close()`. | A browser row. It fails with a listener of the snackbar that closes it. |
| S14 | **`hidden`.** An open snackbar with `hidden` stays open and isn't drawn, and in Chromium's tree has no `status` node. It shows again without `hidden`. | A browser row. `tests/core/hidden.browser.test.ts` opens the snackbar before its rows, as it opens the dialog. |
| S15 | **The fade.** Opening fades the container in from opacity 0 on `expressive.default-effects`, with its duration. Closing fades it out on `expressive.fast-effects`, with its duration, and transitions `display` and `overlay` with `allow-discrete` for that time. No other property animates. Under `prefers-reduced-motion: reduce`, the durations are the same. | A browser row on the running animations and the computed transitions, as `dialog-motion.browser.test.ts` reads them. In Chromium, a row that reads the container drawn at its place, between opacity 0 and 1, partway through its exit. `tests/reduced-motion.browser.test.ts` lists the snackbar. |
| S16 | **The default layout** (Q1). Without `layout`, in a 1200×800 window: with one short line, the container is 24px from the start and bottom edges and as wide as its content; with a long line, its text is `60ch` wide. In a 330px window it is at most 282px wide. A page's `inset-block-end` on `::part(impl)` moves it up, and `margin-inline: auto` centres it. | A spec row per case, LTR and RTL. The long line's row fails without the `60ch` limit. |
| S17 | **`layout="stretch"`** (Q1). In a 412×915 window, the container is 380px wide, 16px from the start, end and bottom edges, with one short line and with two lines. Changing `layout` on an open snackbar draws the other layout, and it stays open. | A spec row per line count, and a browser row that changes `layout` while open. It fails with the default layout's width. |
| S18 | **`timeout`** (Q2). Under the test's fake timers, with `timeout="4000"`: open at 3999 ms, closed at 4000 ms, with one `close`. `show()` at 3000 ms keeps it open until 7000 ms. `close()` at 1000 ms fires one `close`, and none at 4000 ms. `close()` at 1000 ms and `show()` at 2000 ms: open at 5999 ms, closed at 6000 ms, with one `close` since the `show()`. With focus on its action when the timer ends, focus returns as S19 says. A change of `timeout` on an open snackbar takes effect at the next `show()`. Without `timeout`, it is open after 60 s. | Browser rows. The `show()` row fails without the restart, and the row of `show()` after `close()` with a `show()` that ends the earlier timer only on an open snackbar. |
| S19 | **The return of focus** (Q4). With a page button focused, then the slotted action focused by the page's `focus()`, `close()` puts focus on the button. The same after a real Tab from the button to the action, and after a real Escape on the action. With focus moved from the action to the close button before `close()`, focus returns to the page button. With the button removed before `close()`, focus is where the platform puts it, on `body`. With focus on a page element at `close()`, it stays there. | Browser rows with real key presses. The first row fails without the restoring step, and the close button's row when focus moving inside the snackbar replaces the kept element. |
| S20 | **One at a time is the page's** (Q3). Two snackbars shown one after the other are both open, and neither fires `close`. Changing the text of an open snackbar keeps it open, and Chromium's tree shows the new text below the `status` node (S11). | A browser row. It fails with a `show()` that closes another snackbar. |

**Witnesses for the implementer's report, in Chromium:**

- the container's `--md-sys-color-primary` removed: S3 fails;
- the container's `--md-sys-color-on-surface-variant` removed: S4 fails;
- the container's `--md-sys-color-secondary` removed: S5 fails;
- the long action's rule removed: S6's long label row fails;
- the rule measuring the action alone with a close button, the text's flex basis less the close button's box and spaces: S6's close button row with the action narrower than half fails;
- the host a block, not a fixed box of no size: S8 fails;
- `popover="auto"` in place of `manual`: S9's page click row fails;
- the snackbar's Escape removed: S10's Escape row fails;
- its `preventDefault()` removed: S10's dialog row fails;
- the role `status` moved from the host's internals to the popover: S11's closed row fails;
- a `click` listener on the `action` slot that closes the snackbar: S13 fails;
- `overlay` removed from the exit's transitions: S15's Chromium exit row fails;
- the `60ch` limit removed: S16's long line row fails;
- `layout="stretch"` drawn as the default layout: S17 fails;
- the timer's restart at `show()` removed: S18's `show()` row fails;
- `show()` ending the earlier timer only on an open snackbar: S18's row of `show()` after `close()` fails;
- the restoring step removed: S19's first row fails.

**Engines.** The top layer, the popover's Escape, focus and its return, timers, the accessibility tree and the exit's `overlay` differ between engines, so the unit asks for a feature proof. The feature proof reads Firefox's and WebKit's trees for S11 with a probe. In WebKit, the closed region keeps a slotted `mx-button` below the host as a `group`, which is `RD-152` property 3's exception for WebKit. So the proof reads WebKit's closed region with a native `<button>` as the action too, and that region has nothing below the host ([probe](checks/webkit-form-associated.txt)).

## Visual rows

`tests/snackbar/snackbar.visual.browser.test.ts`, which adds eight baselines and changes none. Each row captures the container, so the layouts' placement doesn't change it. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a single line, _Photo archived_.
- **V2:** V1 with an _Undo_ text button.
- **V3:** two lines with _Undo_, in a 412px-wide window.
- **V4:** two lines with a long action below the text.
- **V5:** a single line with _Undo_ and a close `mx-icon-button`.
- **V6:** V5 with `dir="rtl"`.
- **V7:** V5 with the action focused by a real Tab.
- **V8:** V5 in forced colors, through the existing emulation command.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The snackbar's package registered from its `styles/tokens.ts` |
| spec | `tests/snackbar/snackbar.spec.browser.test.ts` | S1 to S7, S16, S17's widths |
| browser | `tests/snackbar/snackbar.browser.test.ts`, `snackbar-motion.browser.test.ts` | S8 to S15, S17's change of `layout`, S18 to S20 |
| visual | `tests/snackbar/snackbar.visual.browser.test.ts` | V1 to V8 |
| suites that list elements | `tests/axe.browser.test.ts` (the snackbar open, with an action and a close button), `hidden.browser.test.ts`, `reduced-motion.browser.test.ts`, `traits-baseline.browser.test.ts` (`SnackbarLike`, with `layout` and `timeout`), `private-properties.browser.test.ts`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The element, as each suite lists the others |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

**`src/snackbar/snackbar.mdx`** and **`snackbar.stories.tsx`:**

- the configurations: one line, two lines, with an action, with a close button, with a long action, and with a long action and a close button, which go below the text together;
- the page's action and close button calling `close()`, and the page's `close` handler;
- Material's web requirement: an inline message near the control that triggered the snackbar, such as _Saved_ on the _Save_ button, or an action;
- the page's shortcut to the action, such as Alt+G, which the page documents for its users, and focus returning to where it came from when the snackbar closes;
- the layout chosen by the page's window size class, `layout="stretch"` in compact windows, and centring the default layout or moving either above a FAB or a navigation bar through `::part(impl)`;
- a snackbar while a modal dialog is open: outside the dialog it is inert and isn't announced, so the page puts it in the dialog's content;
- no `autofocus` in a snackbar, which would move focus when it opens;
- one snackbar at a time: a page that reuses one element and changes its message, and a page that shows the next snackbar at the previous one's `close`;
- `timeout`, only for a snackbar without an action whose message the page also shows inline, between 4000 and 10000 ms, as Material says.

## Work

1. `src/snackbar/`: `snackbar.ts`, `snackbar.tpl.html`, `styles/` (`tokens.ts`, `main.styles.css`).
2. `files.json`, `package.json`'s exports through the usual build, `react.ts` and `preflight-restore.css`.
3. The rows above, the visual rows, and the documentation pages.
4. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
5. `RD-152`'s status sentence once the pull request has its number.

How the template draws the long action, and how the host stays a fixed box of no size in every engine, are the implementer's.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `snackbar/snackbar` and `complete`, and `complete` without the snackbar, by composition (`CONTRIBUTING.md` §15). The dialog read 3832 B, and adds 1139 B to `complete`. The snackbar has one token set, no form state and no initial-focus step, so its entry is expected to read less. A reading above 4 KB returns to the architect with the composition of the entry.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than the Chromium tree rows, S15's Chromium exit row and the forced-colors row in WebKit;
- Chromium's tree doesn't show the host as a `status` node, with nothing below it while closed and the content below it while open;
- a slotted button doesn't draw the snackbar's colours through the container's roles in an engine;
- one Escape doesn't close the snackbar, or closes a modal dialog that holds it, in an engine;
- the host's box changes the page's layout in an engine;
- focus doesn't return to the element it came from, by `close()`, Escape or the timer, in an engine;
- the size reading is above 4 KB.

## The owner's questions

**Answered 2026-12-10 by the owner,** relayed by the coordinator: Q1 (a), Q2 (a), Q3 (a) and Q4 (a). No question is open. `RD-152`'s amendment of that day records the answers, and the decision governs where the options below differ from it. Each chosen option's rows are in the table above, as S16 to S20.

### Q1 — Where is the snackbar, and how wide?

Material asks for a fixed distance from the leading, trailing and bottom edges in compact windows, and for a width that follows the text, start-aligned or centred, in wider ones. The layout page gives the margins: 16dp in compact windows, 24dp in the others. No page states a width. `RD-99`, `RD-113` and `RD-151` let the page choose a layout by its window size class, and keep breakpoints out of the element.

- **(a) Recommended, and chosen: two layouts, which the page chooses.** Omitted, the snackbar is as wide as its content, at the bottom start of the window, 24px from the start and bottom edges, its text at most 60 characters wide (`60ch`), and at most the window's width less 48px. With `layout="stretch"`, Material's compact snackbar: as wide as the window less 32px, 16px from the start, end and bottom edges. A page centres the first layout, or moves either up, through `::part(impl)`.
  - _Rows:_ in a 1200×800 window, one short line: 24px from the start and bottom edges, as wide as its content; a long line: its text 60ch wide; LTR and RTL. In a 412×915 window with `layout="stretch"`: 380px wide, 16px from each edge. In a 330px window without the attribute: 282px wide at most. A page's `inset-block-end` on `::part(impl)` moves it up. _Witness:_ the `60ch` limit removed fails the long line's row.
- **(b) One layout, no attribute:** (a)'s first layout, with 16px margins. A compact page stretches it through `::part(impl)`. One attribute less, and Material's compact snackbar is the page's CSS.
- **(c) One layout, no attribute: always stretched,** 16px from each edge, centred above a maximum width that no Material page states.

### Q2 — Does the snackbar close itself?

Material: without an action, a snackbar _"can auto-dismiss after 4–10 seconds, depending on platform"_; on the web, _"avoid using auto-dismissing snackbars … unless there's also inline feedback"_; actionable snackbars shouldn't auto-dismiss. Only the page knows whether it shows inline feedback.

- **(a) Recommended, and chosen: the page opts in, with `timeout`,** in milliseconds. Omitted, the snackbar stays until it is closed. The timer starts at `show()`, starts again at `show()` on an open snackbar, and stops when it closes. The element doesn't check Material's rules: the documentation states them.
  - _Rows:_ with `timeout="4000"`, under the test's fake timers, the snackbar is open at 3999 ms and closed at 4000 ms, with one `close`; `show()` at 3000 ms keeps it open until 7000 ms; `close()` at 1000 ms fires one `close`, and none at 4000 ms. Without `timeout`, it is open after 60 s. _Witness:_ the restart removed fails the `show()` row.
- **(b) Material's mobile default:** a snackbar whose `action` and `close` slots hold nothing closes itself after 4000 ms, and `timeout` changes the time. With an action or a close button it stays. The web guidance's inline feedback becomes every page's duty.
- **(c) (a), and the timer pauses** while the pointer is over the snackbar or focus is in it, and resumes with the time that was left. More machinery, for a snackbar that Material would give an action instead.

### Q3 — Does showing one snackbar affect another?

Material: one snackbar at a time, one after another, and updated information may replace an outdated snackbar at once. `RD-125` property 1 keeps a component from taking account of other elements, and property 2 makes an exception a decision.

- **(a) Recommended, and chosen: no. One at a time is the page's.** A page that reuses one `mx-snackbar` changes its content, which the region announces, and calls `show()`. A page that queues calls `show()` on the next snackbar at the first one's `close`, which the documentation shows. No exception to `RD-125`.
  - _Rows:_ two snackbars shown one after the other are both open. Changing the text of an open snackbar keeps it open, and Chromium's tree shows the new text below the `status` node (S11).
- **(b) Replace:** the module keeps the open snackbar, and `show()` on another closes it first, which fires its `close`. An exception to `RD-125` that `RD-152` would name: a snackbar acts on another element.
- **(c) Queue:** `show()` while another snackbar is open waits until it closes. The same exception, and a queue to keep across removals and `close()` calls on a snackbar that waits. An actionable snackbar that stays would hold the queue.

### Q4 — Where does focus go when the snackbar closes with focus in it?

Material: focus returns to the element that had it before, or to the next logical one. A manual popover sends it to `body` in the three engines ([probe](checks/snackbar-platform.txt)). The page's shortcut moves focus into the snackbar, and Tab can too.

- **(a) Recommended, and chosen: the snackbar returns it.** When focus enters the snackbar from outside, the snackbar keeps the element that the `focusin` event names as `relatedTarget`. When the snackbar closes with focus in it, it focuses that element if it is still in the document, and otherwise leaves focus where the platform puts it. Closing with focus outside moves nothing. `RD-152` would name the exception to `RD-125`: the snackbar acts on an element outside it that an event gave it, as `@ydinjs/drag` does by `drag:DRD-9`.
  - _Rows:_ the page's button focused, then the action focused by the page, then `close()`: the button has focus. The same by a real Tab from the button. The button removed before `close()`: focus is on `body`. Focus on a page element at `close()`: it stays there. _Witness:_ the restoring step removed fails the first row.
- **(b) The platform's:** focus goes to `body`, and the page's `close` handler moves it. The page knows where its shortcut was pressed, and not where a Tab came from.

## Not read

- Material's videos of the snackbar's appearing, its consecutive snackbars and its focus. Playwright's three engines didn't load them. The fade follows the dialog's.
- A screen reader's announcement of a region whose content appears when a popover opens. No instrument of the repository reads an announcement. Chromium's tree is the evidence, and the feature proof reads Firefox's and WebKit's.
- `md.comp.snackbar`'s values in contexts other than the rendered one. The contrasts were read from the default theme's light and dark schemes.
- The page's widths of the snackbar, which no page of the copy states.
