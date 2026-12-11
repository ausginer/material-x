# `mx-tooltip` and `mx-rich-tooltip` — plan

**Status: decided as [`repo:RD-155`](../decisions/RD-155.md), as amended on the owner's answers, on the implementer's three stops and on Q4's answer. Implemented by #704, the fifth amendment at `8f7dfce4c`. The visual rows V1 to V8 wait for their baselines in #705, and the feature proof follows.** Written by the architect on 2026-12-10, on the coordinator's task for #680, a member of epic #420, on `material-x/tooltip-1` from `origin/main` at `f5b0ee879`. Where the decision and this plan differ, the decision governs. Size: large.

**Amended 2026-12-10 by the architect,** on the owner's answers to [the owner's questions](#the-owners-questions), Q1 (a), Q2 (b) and Q3 (a), given to the coordinator and relayed from `8afda9f6c`. Each answer is the recommended option. `RD-155` is amended: properties 2, 4, 7, 11 and 12 change, and property 14 is new. T19 to T21 state the chosen options with their witnesses, and the documentation, the witnesses for the report and the stopping boundary follow them.

**Amended a second time 2026-12-10 by the architect,** on the implementer's [stop](tooltip-report.md) at `df7285b0d`: the package's native containers have hosts without a box. `RD-155`'s second amendment rules it: properties 2, 4, 8, 11, 12 and 14 change, and properties 15 and 16 are new. T6, T7, T9, T14 and T19 change, T22 is new, and the witnesses, the stopping boundary and the work follow. Q4 is new and the owner's. The description's repair is a [unit of its own](#the-descriptions-unit), ordered before this unit's pull request.

**Amended a third time 2026-12-10 by the architect,** on the owner's answer (b) to [Q4](#q4--does-the-tooltips-host-keep-display-contents-given-firefoxs-tab-trap), relayed by the coordinator with Mx Architect Explainer's analysis. `RD-155`'s third amendment rules it: the host is `display: inline-grid`, the architect's change to the answer's `inline-flex`, which the decision gives the reason for and the owner confirmed as 680-Q5 (a); the popover is placed at the host by `anchor-name` and shown with no `source`; the native element serves only the focus test. Properties 1, 2, 3, 11, 12, 14 and 15 change, and property 17 is new. T5, T6 and T22 change, the Firefox Tab rows take no engine condition, and the witnesses, the documentation, the work, the stopping boundary and the readings follow. A [draft report](firefox-tab-trap-report.md) of Firefox's Tab trap is for the owner to file.

**Amended a fourth time 2026-12-10 by the architect,** on the implementer's [stop](tooltip-report.md) at `8272a5a7b`: in Chromium, the release of a long press clicks the anchor and closes the tooltip ([readings](checks/touch-release.txt)). `RD-155`'s fourth amendment rules it: a long press that shows the tooltip cancels the `touchend` that ends it, and property 4's hiding stays. Properties 2, 4 and 12 change. T10 and the witnesses follow.

**Amended a fifth time 2026-12-11 by the architect,** on the implementer's stop after `verify` on `de806afaa`: Firefox misplaces the tooltips in a right-to-left part of a left-to-right page ([readings](checks/firefox-rtl-placement.txt)). `RD-155`'s fifth amendment rules it a limit of property 12, with the architect's [probe](probes/rtl-placement-repairs.browser.test.ts.txt) of the repairs ([readings](checks/rtl-placement-repairs.txt)). T6's and T7's witnesses change, and each gets a row under a right-to-left root. The documentation follows. Nothing in the source changes, and no row changes what Chromium draws.

**Amended a sixth time 2026-12-11 by the architect,** on an observation of #704's [feature proof](../reviews/tooltip-1/feature-proof-claude.md) at `dc5b9db62`: the tooltip focuses its anchor on every close while focus is in its slotted elements, and property 8 didn't name a close by another tooltip that opens. `RD-155`'s sixth amendment rules the behaviour right and amends property 8. T14 gets a hover row, and its witness list a mutation. The source's behaviour doesn't change. The shared module's comment on the return of focus names only Escape and `close()`, and the implementer brings it to property 8 with the row.

## Readings

- **Material's page,** `components/tooltips`, its four tabs, read in the spec copy at release `2026-11-19_06-20-01`, with the figures `specs-3`, `specs-6`, `specs-7` and `guidelines-15`. The figures are drawn at twice their size: `specs-3`'s 24dp height spans 48px.
- **The token sets** `md.comp.plain-tooltip` and `md.comp.rich-tooltip`, read through tproc's store at release `2026-12-01_23-50-07`, in the rendered context.
- **Compose's tooltip,** `material3/Tooltip.kt` and `material3/internal/BasicTooltip.kt` at `androidx-main` `601f27cca030`, for what the page doesn't state: `plainTooltipMaxWidth` 200dp, `richTooltipMaxWidth` 320dp, `SpacingBetweenTooltipAndAnchor` 4dp, `TooltipMinHeight` 24dp, `TooltipMinWidth` 40dp, `ActionLabelMinHeight` 36dp, `ActionLabelBottomPadding` 8dp; a scale from 0.8 on `FastSpatial` and a fade on `FastEffects`; hover shows at once, focus shows at once, a long press waits for the platform's long-press timeout, and `TooltipDuration` is 1500 ms. Its tooltip doesn't hide 1.5 s after the pointer leaves, as the page says: it hides at once.
- **The probes,** [`probes/tooltip-platform.ts`](probes/tooltip-platform.ts), read in Playwright's Chromium 158, Firefox 159 and WebKit 27.2 ([readings](checks/tooltip-platform.txt)). With a host of `display: contents` that slots a 40px anchor and shows a 120×24px popover of its shadow tree with `position-area: top` and a 4px margin:
  - the popover's box is the same in the three engines whether the anchor is named by `::slotted()` with `anchor-name`, by `anchor-name` on a host with a box, or by `showPopover({ source })` with no `anchor-name`: centred above the anchor, 4px from it;
  - at the window's top edge, `position-try-fallbacks: flip-block` puts it 4px below the anchor, and without it the popover overlaps the anchor;
  - at the window's start edge, the centred popover shifts to x = 0 and stays in the window, with or without fallbacks;
  - with the popover shown and a page button focused, Tab reaches the anchor, then the popover's slotted button, then the page's next button;
  - `popover = 'hint'` keeps its value in the three engines, `interestForElement` is only Chromium's, and `ariaDescribedByElements` and `ariaDetailsElements` are in the three;
  - in Chromium's tree, an anchor whose `ariaDescribedByElements` names a slotted text element of a closed tooltip has that text as its description. The reading of `ariaDetailsElements` through CDP showed no `details`, and is not relied on.
  - [`probes/interest-delay.ts`](probes/interest-delay.ts), in Chromium 158 alone, which alone has interest invokers ([readings](checks/interest-delay.txt)): with `interest-delay` at its initial value, `normal`, a `hint` popover showed 256 to 258 ms after the pointer entered its invoker, and hid 167 to 168 ms after it left, in 3 runs.
- **The architect's probes for the stop,** in Chromium 158, Firefox 159 and WebKit 27.2 ([readings](checks/anchor-ruling.txt)): [`anchor-source`](probes/anchor-source.browser.test.ts.txt), [`anchor-focus`](probes/anchor-focus.browser.test.ts.txt), [`anchor-trap`](probes/anchor-trap.browser.test.ts.txt), [`anchor-trap-min`](probes/anchor-trap-min.browser.test.ts.txt), [`anchor-trap-variants`](probes/anchor-trap-variants.browser.test.ts.txt) and [`anchor-host-box`](probes/anchor-host-box.browser.test.ts.txt).
  - With `source` set to the `.host` native element in the shadow tree of `mx-icon-button` or `mx-button`, or to the split button's group, a top-layer popover of another shadow tree is centred above the anchor, and below it at the window's top edge, in the three engines. With `source` set to the host, it is at the window's corner in Chromium and off the anchor in Firefox and WebKit.
  - The hosts of `mx-icon-button` and `mx-button` match `:focus` and not `:focus-visible` when their native element has focus by Tab, in the three engines; the native element matches it, and doesn't after a click.
  - Escape with focus on a button assigned to the popover's slot closes the popover and leaves focus on `body` in Chromium, and on the hidden button or `body` in Firefox and WebKit, with any `source` and with none.
  - Tab's order through an open popover is the anchor, the slotted action, the page's next button, whatever `source` is, in Chromium and WebKit. A click on the source closes an open `auto` popover at its press in the three engines, whatever `source` is, as the implementer's report found for the persistent toggle.
  - A pointer moved from outside onto the native element fires `pointerover`, `pointerenter`, `pointerout` and `pointerleave` at a host without a box in the three engines.
  - Each setting of `ariaDescribedByElements`, an equal list included, queues one `aria-describedby` attribute record, in the three engines.
  - **Firefox's Tab trap.** In Firefox alone, Tab forward from the native element of `mx-icon-button` or `mx-button` assigned to the slot of a host of `display: contents` returns to that native element; Shift+Tab leaves. With no package code, a host of `display: contents` holding a `<button>`, with or without `delegatesFocus`, does the same. A light-DOM `<span>` of `display: contents` doesn't, nor does a wrapping host of `display: block`, `inline` or `inline-flex`. The slot as `display: inline`, the slot in a `<div>` of `display: contents`, and a popover after the slot keep the trap. A wrapping host of `inline-flex` leaves the anchor's box where it is without a wrapper, in a flex row with a gap and in a line of text, in the three engines.
- **The architect's probes for Q4's answer,** in Chromium 158, Firefox 159 and WebKit 27.2 ([readings](checks/anchor-host.txt)): [`anchor-host-source`](probes/anchor-host-source.browser.test.ts.txt), [`anchor-host-name`](probes/anchor-host-name.browser.test.ts.txt), [`anchor-host-layout`](probes/anchor-host-layout.browser.test.ts.txt), [`anchor-host-stretch`](probes/anchor-host-stretch.browser.test.ts.txt), [`anchor-trap-slots`](probes/anchor-trap-slots.browser.test.ts.txt), [`anchor-trap-delegates`](probes/anchor-trap-delegates.browser.test.ts.txt) and [`anchor-trap-package`](probes/anchor-trap-package.browser.test.ts.txt). `RD-155`'s third amendment states what they found. In addition:
  - the host's box is the anchor's for a native `<button>`, `mx-icon-button`, `mx-button`, `mx-fab` and the split button, which have no margins, so the popover is at the same place whether it is anchored to the host or to the native element;
  - in Chromium's tree, a host of `inline-flex` or `inline-grid` adds no node between the flex row and the anchor, and a host of `inline-block` adds a `generic` node;
  - in a line of text, an `inline-block` host is taller than a native `<button>` and starts above it in Chromium and Firefox, where `inline-flex` and `inline-grid` hosts are the anchor's box;
  - in a flex row 60px tall that stretches its items, a host of either display is 60px tall around a 40px `mx-icon-button` at its block start, the unwrapped anchor's place;
  - in Firefox, Tab past the last of two `mx-button` elements in a modal `<dialog>` stays on it once and then leaves, with or without `mx-dialog`, which is no trap: Tab doesn't return to the first.
- **Support:** CSS anchor positioning in Chromium 125, Safari 26 and Firefox 147 (web.dev's January 2026 roundup); `popover="hint"` in Chromium 133, in Firefox from 149 or 153 by the sources, and in Safari 27.3's beta notes of 2026-12-07; `interestfor` only in Chromium.
- **The neighbours:** `repo:RD-152`, `mx-snackbar`, on `material-x/snackbar-1` (#673, not merged), for the popover in a shadow tree, the open state, `close` and the forced-colors edge; `repo:RD-151`, the dialog, for `hidden` and the motion rows; `repo:RD-125`, for what a component takes account of.

## The elements

|  | `mx-tooltip` | `mx-rich-tooltip` |
| --- | --- | --- |
| Entry | `tooltip/tooltip` in `files.json`, typed in `react.ts` | `tooltip/rich-tooltip` |
| Category | A wrapper of `display: inline-grid` whose box is its anchor's, with no role. Its shadow root holds the default slot and `<div popover="hint" part="impl" role="tooltip">` | The same, with `popover="auto"` when `persistent` |
| Attributes | None | `persistent` |
| Properties | `open`, read-only | `open`, read-only |
| Methods | `show()`, `close()` | `show()`, `close()` |
| Events | `close`, at the host | `close`, at the host |
| Slots | Default: the anchor. `supporting-text` | Default: the anchor. `subhead`, `supporting-text`, `action` |
| Part | `impl`, the container | `impl`, the container |

The two share one module for the anchor's input and the open state, in `src/tooltip/`. A page writes, for example:

```html
<mx-tooltip>
  <mx-icon-button aria-label="Settings"
    ><mx-icon>settings</mx-icon></mx-icon-button
  >
  <span slot="supporting-text">Settings</span>
</mx-tooltip>

<mx-rich-tooltip persistent>
  <mx-button>Share</mx-button>
  <span slot="subhead">Shared albums</span>
  <span slot="supporting-text">Anyone with the link can add photos.</span>
  <mx-button slot="action" color="text">Learn more</mx-button>
</mx-rich-tooltip>
```

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.plain-tooltip` | `container.color`, `.shape`; `supporting-text.color`, `.type`; `padding.horizontal`, `.vertical`; `gap.trigger-tooltip`; `min-width`, `min-height`, `max-width`, `max-height` | The deprecated typography tokens |
| `md.comp.rich-tooltip` | `container.color`, `.shape`, `.elevation`; `subhead.color`, `.type`; `supporting-text.color`, `.type` | `action.*`: the slotted text button draws them, and the rows compare what it draws with the set. `container.shadow-color`, which the shared elevation reads as `md.sys.color.shadow` |
| By name | `@ydinjs/tproc/default/motion-effects.js`'s `expressive.fast-spatial` and `expressive.fast-effects`, with their durations | — |

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- the rich tooltip's padding: 12px above, 16px at each side; 4px between the subhead and the supporting text; 12px between the supporting text and the actions; 8px below the actions, and 12px below the supporting text without actions (_Specs_, _Rich tooltip measurements_, figure `specs-6` by its marked values, and figure `specs-7`'s configurations 3 and 4 at half their size);
- the rich tooltip's actions: the first action's box at the container's start edge, so that a small text button's 16px leading space puts its label at the supporting text's start, and no space between two actions' boxes (figure `specs-7`, configurations 1 and 5: 16dp from the edge to the first label, 33dp between the labels);
- the rich tooltip's width, at most 320px (Compose's `richTooltipMaxWidth`, as the store has no token), and its distance from the anchor, 4px (Compose's `SpacingBetweenTooltipAndAnchor`);
- the long press, 500 ms, and the hiding, 1500 ms (_Guidelines_, _Behavior_, _Transient by default_).

**Differences from the page and from Compose:**

- **The plain tooltip is at most 320px wide,** the set's `max-width`. Compose's is 200dp.
- **The plain tooltip is at most 56px tall,** the set's `max-height`, and clips text beyond it. Material advises against wrapping its text.
- **The rich tooltip's positions don't move in 8dp increments.** CSS's fallbacks take a side, and shift a centred tooltip into the window.
- **The tooltip hides 1500 ms after the pointer leaves,** as the page says, and not at once, as Compose does.

## Required properties and their witnesses

Every spec row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page or Compose's source. Rows name no engine, except the accessibility tree rows, which read Chromium's tree as `repo:RD-99`'s P11 does, the long press, which only Chromium's touch input holds through CDP, and the exit row, which only Chromium shows while Firefox and WebKit don't transition `overlay`. Each such property is also held by a row on its mechanism in every engine. Rows that time use the test's fake timers.

| # | Property (`RD-155`) | Witness |
| --- | --- | --- |
| T1 | **The plain container.** `container.color`, `container.shape`, no shadow; the text in `supporting-text.type` and `.color`; `padding.vertical` and `.horizontal`; at least `min-width` by `min-height`; a long text at most `max-width` wide and `max-height` tall. | A spec row with _Settings_, and one with the figure's long text, LTR and RTL. |
| T2 | **The rich container.** `container.color`, `container.shape`, `container.elevation`'s shadow; the subhead in `subhead.type` and `.color`; the supporting text in `supporting-text.type` and `.color`; the literals' paddings and spaces, in each of the five configurations; at most 320px wide. | A spec row per configuration, LTR and RTL. |
| T3 | **The rich tooltip's actions.** A slotted `mx-button color="text"` draws its label in `action.label-text.color` and `.type`, and its hover, focus and pressed state layers in the action's colours and opacities. The first label starts at the supporting text's start edge; two actions are side by side with no space between their boxes. | A spec row per state, LTR and RTL, with one and two actions. |
| T4 | **Forced colors.** Each container draws a 1px `CanvasText` edge along its shape. | A spec row per element under the existing emulation command, skipped in WebKit as the package's other forced-colors rows are. |
| T5 | **The wrapper's box is the anchor's** (`RD-155` properties 1 and 17). With an `mx-icon-button` and a native `<button>` anchor, in a flex row with a gap, in a line of text, in a grid of fixed columns, and in a flex column that stretches its items, the anchor's box is the one that the same anchor has without the wrapper, and the host's box is the anchor's. The host has no role, and the anchor's role and name are unchanged. | A browser row per container, and in Chromium's tree the anchor's node directly below the flex container's. The grid's and the column's rows fail with a host of `display: inline-flex`, the host's box with `display: contents`, and the line of text's with `display: inline-block`. |
| T6 | **The plain placement.** Shown, the plain tooltip is centred above its anchor, `gap.trigger-tooltip` from it. With the anchor at the window's top edge, it is below, at that distance. With the anchor at the window's start edge, it is in the window. A page's `position-area: bottom` on `::part(impl)` puts it below. The tooltip is placed at the host's box (`RD-155` property 3), for every anchor. | A spec row per case, LTR and RTL, with an `mx-icon-button` anchor, and the centred case also with a native `<button>`, the split button, and a page's `<span>` of `display: contents` around a `<button>`. The top edge's row fails without the fallback; the rows fail without the popover's `position-anchor`. Each RTL row whose placement Firefox gets wrong by `RD-155` property 12's limit for a host whose direction isn't the root's is declared an expected failure in Firefox alone. Its comment names Mozilla's bug 2019601, so the row fails once Firefox places it right. Added: the centred row with an `mx-icon-button` anchor in a page whose root and part are both RTL, a plain row in every engine. |
| T7 | **The rich placement.** Shown, the rich tooltip's block-start inline-start corner is 4px from the anchor's block-end inline-end corner, outside it. At the window's inline-end edge it is at the anchor's inline-start side; at the bottom edge, above it; at the bottom inline-end corner, both. | A spec row per case, LTR and RTL, with an `mx-button` anchor. Each fallback's row fails without that fallback. Each RTL row whose placement Firefox gets wrong by `RD-155` property 12's limit for a host whose direction isn't the root's is declared an expected failure in Firefox alone. Its comment names Mozilla's bug 2019601. Added: the corner row in a page whose root and part are both RTL, a plain row in every engine. |
| T8 | **Hover.** A real pointer moved onto the anchor shows the tooltip after 250 ms (T20). Moved off it, the tooltip is open at 1499 ms and closed at 1500 ms, with one `close`. Moved from the anchor across the gap onto the tooltip, and kept there for 3000 ms, the tooltip stays open. Moved back onto the anchor at 1000 ms, it stays open. | Browser rows with real pointer moves. The gap's row fails when only the anchor's pointer keeps the tooltip. |
| T9 | **Focus.** A real Tab onto the anchor shows the tooltip at once. A real click on the anchor, which focuses it, doesn't. Tab away from the anchor: open at 1499 ms, closed at 1500 ms. With the anchor focused and the pointer moved off, it stays open. | Browser rows with real key presses, with a native `<button>` and with an `mx-icon-button`. The click row fails without the `:focus-visible` test; the `mx-icon-button` Tab row fails with the test on the anchor in place of its native element. |
| T10 | **Long press** (`RD-155` property 4, fourth amendment). A touch held on the anchor shows the tooltip at 500 ms and not at 499 ms. Released on the anchor, it doesn't click the anchor: the tooltip is open at 1499 ms after the release and closed at 1500 ms, with one `close`. A touch shorter than 500 ms shows nothing, and its click reaches the anchor. | In Chromium, rows with touch input held through CDP. In every engine, a row of `pointerdown` and `pointerup` events of `pointerType` `touch` dispatched at the anchor, on the mechanism. A cancelable `touchend` dispatched at the anchor after that row's long press has its default prevented, and one after a shorter touch doesn't. |
| T11 | **One at a time and Escape** (Q3). With one tooltip shown by hover, a second's anchor hovered: the first is closed when the second shows, with one `close`. Escape with focus on a page element closes an open transient tooltip. A press outside closes it. An open `mx-menu` stays open while a tooltip shows and hides. | Browser rows with real input. The menu row fails with an `auto` popover. |
| T12 | **Persistent.** With `persistent`, hover, focus and a long press show nothing. A real click on the anchor shows it, and a second click closes it. A click on a page button outside it closes it, with one `close`, and the button gets the click. Escape closes it. Hovering away for 3000 ms leaves it open. Removing `persistent` while it is open changes nothing until it closes; the next hover shows it as a transient tooltip. | Browser rows with real input. |
| T13 | **The open state.** `show()` opens it without moving focus; `show()` on an open tooltip, or on one with nothing in its default slot, fires nothing and changes nothing. `close()` closes it with one `close`, and on a closed tooltip fires nothing. Removed from the document while open, `open` is false and no `close` fires. | Browser rows. |
| T14 | **Focus order.** With a rich tooltip shown by focus and two actions, Tab from the anchor reaches the first action, then the second, then the page's next button, and the tooltip stays open until 1500 ms after focus leaves the second action. Shift+Tab goes back the same way. Escape on an action closes the tooltip and puts focus on the anchor, and so does `close()` with focus on an action. A real click on a page button outside a persistent tooltip, with focus on an action, closes it and leaves focus on that button. With focus on a transient rich tooltip's first action by Tab, a real hover on a plain tooltip's anchor closes the rich tooltip when the plain one opens, focus is on the rich tooltip's anchor, and the plain tooltip stays open (`RD-155` property 8, sixth amendment). | Browser rows with real key presses and real pointer input, with an `mx-button` anchor. The Escape row fails without the tooltip's own return of focus (`RD-155` property 8), the click row with a return on every close whatever has focus, and the hover row with a return only on Escape and `close()`. |
| T15 | **The role.** Each popover has the role `tooltip`. In Chromium's tree, an open tooltip is a `tooltip` node with its text below it, and the rich tooltip's actions are `button` nodes below it. | In every engine, the popover's attribute; in Chromium, the tree. |
| T16 | **`hidden`.** An open tooltip with `hidden` on its host stays open, and neither it nor the anchor is drawn. It shows again without `hidden`. | A browser row. `tests/core/hidden.browser.test.ts` opens each tooltip before its rows, as it opens the dialog. |
| T17 | **The motion.** Opening scales the container from 0.8 to 1 on `expressive.fast-spatial` and fades it in on `expressive.fast-effects`, with their durations, from its centre. Closing reverses both and transitions `display` and `overlay` with `allow-discrete`. No other property animates. Under `prefers-reduced-motion: reduce`, the scale's duration is 0s and the fade's is unchanged. | A browser row on the running animations and the computed transitions, as `dialog-motion.browser.test.ts` reads them. In Chromium, a row that reads the container drawn at its place partway through its exit. `tests/reduced-motion.browser.test.ts` lists both elements. |
| T18 | **The listeners stay in the component** (`RD-125`). The tooltip adds no listener to `document` or `window`. | A browser row that spies on `document.addEventListener` and `window.addEventListener` while both elements connect, show by each input, and close. |
| T19 | **The tooltip describes its anchor** (`RD-155` properties 7 and 14, Q1). The anchor's `ariaDescribedByElements` is the slotted `supporting-text` elements of a plain tooltip, and the `subhead` elements then the `supporting-text` elements of a rich tooltip, with no action; the tooltip is closed. Changing the slotted text changes the list. An anchor with the page's `aria-describedby`, and one with the page's `ariaDescribedByElements`, keeps it, before the tooltip connects and when the page sets it after. An anchor moved out of the default slot has no list that the tooltip set; one moved in gets it. In Chromium's tree, the anchor's description is the text, while the tooltip is closed and while it is open. With an `mx-icon-button` and an `mx-button` anchor, the description is on the `button` node that takes focus (`RD-155` property 16). | In every engine, rows on the anchor's property. In Chromium, the tree rows; the button family's row holds once [the description's unit](#the-descriptions-unit) has merged, and fails before it. The page's rows fail with a tooltip that sets the list whatever the anchor has, and the moved anchor's row with one that doesn't clear it. |
| T20 | **The hover delay** (`RD-155` property 4, Q2). A real pointer kept on the anchor: closed at 249 ms, open at 250 ms. A pointer that leaves the anchor at 200 ms shows nothing at 250 ms or later. A real Tab onto the anchor shows it at 0 ms, and a long press at 500 ms with no further delay. | Browser rows with real input, and T10's rows for the long press. The 249 ms row fails without the delay, and the Tab row with a delay on focus. |
| T21 | **Without `hint`** (`RD-155` property 12, Q3). With the popover's `popover` value read as `manual`, as in an engine without `hint`, each transient tooltip still shows and hides on T8 to T10's input, `show()` and `close()`; and the tooltip adds nothing that closes another tooltip or listens to Escape outside its host. | A browser row that replaces the value before the tooltip connects, with T18's spy. |
| T22 | **The native element** (`RD-155` property 15). Each element of the package that is a native container with a host of `display: contents` gives its native element: as a plain tooltip's anchor, the tooltip shows on a real Tab onto it, and not on a real click. The plain tooltip's entry imports no element's module. | A browser row over each such element, listed as the suites that list elements list them, which fails for an element that gives nothing. The entry's import is read in the size report's composition. |

**Witnesses for the implementer's report, in Chromium:**

- the host `display: inline-flex`: T5's grid and column rows fail; `display: inline-block`: T5's line of text row fails;
- `position-try-fallbacks` removed from the plain sheet: T6's top edge row fails; from the rich sheet: T7's rows fail;
- only the anchor's pointer keeping the tooltip: T8's gap row fails;
- the `:focus-visible` test removed: T9's click row fails;
- `popover="auto"` for a transient tooltip: T11's menu row fails;
- the persistent tooltip's toggle on a second click removed: T12's second click row fails;
- `close` fired by `close()` on a closed tooltip: T13 fails;
- the scale's transition removed: T17 fails;
- the anchor's list set whatever the anchor has: T19's page rows fail; not cleared when the anchor leaves the default slot: T19's moved anchor row fails;
- the hover delay removed: T20's 249 ms row fails; applied to focus: T20's Tab row fails;
- the long press's `preventDefault()` on `touchend` removed: T10's CDP release row and its `touchend` mechanism row fail; applied after a shorter touch: T10's short touch rows fail;
- the popover's `position-anchor` removed: T6's rows fail;
- `source` set to the tooltip's host: T14's Shift+Tab row fails;
- the `:focus-visible` test on the anchor in place of its native element: T9's `mx-icon-button` Tab row fails;
- the tooltip's return of focus removed: T14's Escape row fails; applied on a press outside: T14's click row fails; applied only on Escape and `close()`: T14's hover row fails;
- one element's registration removed: T22's row for it fails.

**Engines.** The rows that Tab forward past a package anchor take no engine condition. **In Firefox,** the host as `display: contents` fails them on Firefox's Tab trap, which no other engine shows; the feature proof reads that witness from CI's Firefox run or runs it there. The top layer, anchor positioning and its fallbacks, the popover kinds, focus, touch input, the accessibility tree and the exit's `overlay` differ between engines, so the unit asks for a feature proof. The feature proof reads Firefox's and WebKit's trees for T15 and T19 with a probe.

## Visual rows

`tests/tooltip/tooltip.visual.browser.test.ts`, which adds eight baselines and changes none. Each row captures the anchor and the open tooltip. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a plain tooltip, _Settings_, above an `mx-icon-button`.
- **V2:** V1 with the anchor at the window's top edge, the tooltip below.
- **V3:** a plain tooltip with the figure's long text.
- **V4:** a rich tooltip with a subhead, supporting text and two actions, at the anchor's corner.
- **V5:** a rich tooltip with supporting text and one action.
- **V6:** V4 with `dir="rtl"`.
- **V7:** V4 with the first action focused by a real Tab.
- **V8:** V1 and V4 in forced colors, through the existing emulation command.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The two packages registered from their `styles/tokens.ts` |
| spec | `tests/tooltip/tooltip.spec.browser.test.ts`, `rich-tooltip.spec.browser.test.ts` | T1 to T4, T6, T7 |
| browser | `tests/tooltip/tooltip.browser.test.ts`, `rich-tooltip.browser.test.ts`, `tooltip-motion.browser.test.ts` | T5, T8 to T22 |
| visual | `tests/tooltip/tooltip.visual.browser.test.ts` | V1 to V8 |
| suites that list elements | `tests/axe.browser.test.ts` (each open), `hidden.browser.test.ts`, `reduced-motion.browser.test.ts`, `traits-baseline.browser.test.ts`, `private-properties.browser.test.ts`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The elements, as each suite lists the others |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

**`src/tooltip/tooltip.mdx`, `rich-tooltip.mdx`** and their stories:

- the anchor in the default slot, one element, and the text in the named slots;
- the plain tooltip on an icon button, which keeps its own `aria-label`, and Material's _Don't_: no plain tooltip on an element that already shows its label;
- the description that the tooltip gives its anchor, and that a page's own `aria-describedby` on the anchor is kept and the tooltip then adds nothing, so the page names the text itself if it wants both;
- moving a tooltip through `::part(impl)`: below an anchor in an app bar, and 8px from text without a visual boundary;
- the rich tooltip's five configurations, with at most two short actions, and no critical information, which belongs in a dialog;
- `persistent`: shown by a click, and by `show()` when a page introduces a new feature on load; not on an icon button, as Material says;
- the input that shows and hides a transient tooltip, and its times;
- the anchors that a tooltip shows on focus for: an element that takes focus itself, and the package's native containers; a page's own element of `display: contents`, and the split button, show it on hover and a long press only, by `RD-155` property 12. Every anchor is placed at;
- the tooltip as the page's layout item (`RD-155` property 17): the page writes `flex`, `grid-area`, `align-self`, `order` and margins on the tooltip, not on its anchor, and sizes the tooltip for a percentage size on the anchor; a page's `anchor-name` goes on the anchor, not on the tooltip;
- released Safari, before 27.3, which reads `hint` as `manual`: two tooltips can be open together there, and Escape and a press outside don't close one; each still hides 1500 ms after the pointer and focus leave.
- Firefox, which misplaces a tooltip whose host's direction isn't the root's, such as one in a right-to-left part of a left-to-right page, by `RD-155` property 12. A page that is right-to-left throughout is placed right.

## Work

1. `src/tooltip/`: `tooltip.ts`, `rich-tooltip.ts`, the shared module, the templates, `styles/` (`plain/` and `rich/`, each with `tokens.ts` and `main.styles.css`).
2. The native element's registration (`RD-155` property 15), for the focus test alone: a module of `src/core/` that holds it and imports no element, and the registration in each native container whose host is `display: contents`. Its name and shape are the implementer's, and so is the anchor name of `RD-155` property 3, which starts with the package's prefix.
3. `files.json`, `package.json`'s exports through the usual build, `react.ts` and `preflight-restore.css`.
4. The rows above, the visual rows, and the documentation pages.
5. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
6. `RD-155`'s status sentence once the pull request has its number.

How the shared module tracks the pointer, focus and touch, and how it reads the anchor from the default slot, are the implementer's. The probe read boundary events at a host without a box, so the anchor's own `pointerenter` and `pointerleave` serve.

**Order.** This unit resumes now. [The description's unit](#the-descriptions-unit) is independent of every row here but T19's button-family row, and merges first: this branch merges `main` after it, before its pull request is proposed.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `tooltip/tooltip`, `tooltip/rich-tooltip` and `complete`, and `complete` without the tooltips, by composition (`CONTRIBUTING.md` §15). The dialog's entry read 3832 B. The plain tooltip has one small token set and no form state. It also gives `button/icon-button` and `button/button` before and after the native element's registration. A reading above 3 KB for `tooltip/tooltip`, or above 4 KB for `tooltip/rich-tooltip`, returns to the architect with the composition of the entry.

## The description's unit

`RD-155` property 16, a unit of its own for the coordinator to file, in the button family and its neighbours:

- **What:** each native container of the package, as `RD-81` property 2 names them, gives its native element the host's `ariaLabelledByElements` and `ariaDescribedByElements`, on each connect and each change, and doesn't copy the host's `aria-labelledby` and `aria-describedby` attributes to it, as `search/utils.ts`'s `withoutReferences` and `useARIAReferences` do for the search elements. One helper serves them and replaces the search elements' and `mx-slider`'s copies, `mx-slider` keeping its own fallbacks for the label. `RD-125` property 3 permits it: the host's own relation, forwarded to its own native element.
- **Witnesses:** a page's `ariaDescribedByElements` on an `mx-button`, and its `aria-describedby` by id, give the `button` node in Chromium's tree that description, and so for `ariaLabelledByElements` and the name; a list set again, and removed, reaches the node. In every engine, the native element's property holds the host's elements. The rows fail with the attribute's copy.
- **Order:** before this unit's pull request. It touches no file of `src/tooltip/`.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than the Chromium tree rows, T10's CDP touch row, T17's Chromium exit row and the forced-colors rows in WebKit;
- the popover isn't placed at the host's box by its `anchor-name` in an engine, or a fallback doesn't place it;
- an element of the package that `RD-155` property 15 names can't give its native element without a change to its behaviour, or an element outside it needs one;
- a `hint` popover closes an open `mx-menu`, or doesn't close another `hint`, in an engine;
- the anchor's box with the wrapper differs from its box without it, in a container of T5's, in an engine;
- a rich tooltip's actions aren't reached by Tab after the anchor, or focus doesn't return to the anchor on Escape, in an engine;
- the tooltip needs a listener outside its host and shadow tree, or reads or writes more of its anchor, or of its anchor's native element, than `RD-155` property 14 names;
- in Chromium's tree, the anchor's description isn't the tooltip's text while the tooltip is closed, for a native `<button>`, or, once the description's unit has merged, on the focusable node of an `mx-icon-button`;
- a size reading is above its limit.

## The owner's questions

**Answered 2026-12-10 by the owner,** given to the coordinator and relayed: Q1 (a), Q2 (b) and Q3 (a), and later that day Q4 (b). No question is open. `RD-155`'s amendments of that day record the answers, and the decision governs where the options below differ from it. Each chosen option's rows are in the table above: Q1 to Q3's as T19 to T21, and Q4's as T5.

### Q1 — How is the anchor related to the tooltip's text?

A screen reader doesn't hover, so the text reaches its user only through a relation from the anchor. The anchor and the text are the page's elements in the same tree, so the anchor's `aria-describedby` or `ariaDescribedByElements` can name the text, and the probe read the description in Chromium's tree while the tooltip was closed. The text in the popover can't be named from the page's tree.

- (a) **The tooltip relates them.** It sets its anchor's `ariaDescribedByElements` to its slotted `supporting-text` elements, and for the rich tooltip its `subhead` elements first, when the anchor has no description of the page's: no `aria-describedby` and no `ariaDescribedByElements`. It removes what it set when the anchor or the text leaves its slots. It is an exception to `RD-125` property 1, which `RD-155` would name: the tooltip writes one property of an assigned element.
- (b) **The page relates them,** with `aria-describedby` on its anchor naming its text by id. The tooltip does nothing, and the documentation says how.
- (c) **No relation for the plain tooltip,** whose popover is `aria-hidden`, because the anchor's own label carries the same words, as Material's plain tooltip on an icon button does; (b) for the rich tooltip.
- **Recommendation: (a).** Material's first use case is that a person receives the tooltip's message with assistive technology, and under (b) a page that forgets the attribute shows the message only to the eye, which the package otherwise prevents by default, as `RD-148` does for the motion setting. The anchor is an assigned element, which the owner's rule names as a component's concern. (a) never overrides a page's own relation. (c) loses the rich tooltip's and a plain tooltip's own words where they differ from the label.

- **Answer: (a),** the owner's, on 2026-12-10.

### Q2 — Does a tooltip wait before it shows on hover?

Material states no delay. Compose shows a tooltip at once when the pointer enters. The CSS property `interest-delay-start` leaves its initial value, `normal`, to the browser, and Chromium's interest invokers showed a `hint` popover about 256 ms after the pointer entered, in 3 runs ([probe](probes/interest-delay.ts), [readings](checks/interest-delay.txt)).

- (a) **No delay,** as Compose.
- (b) **250 ms,** about Chromium's interest invokers' delay; focus and a long press show at once, as `RD-155` property 4 says.
- (c) **A page setting,** an attribute with (b) as its default.
- **Recommendation: (b).** On the web, a pointer crosses a toolbar on its way elsewhere, and without a delay each icon button it crosses shows a tooltip that stays for 1.5 s. The only engine with hover-shown hints waits about this long, which is the web's precedent. (c) adds an attribute that Material doesn't ask for.

- **Answer: (b),** the owner's, on 2026-12-10.

### Q3 — Is a transient tooltip a `hint` popover before Safari ships `hint`?

Safari 27.3's beta notes of 2026-12-07 list `popover="hint"`, and released Safari reads the value as `manual`. Material asks for one tooltip at a time, and WCAG 1.4.13 for a way to dismiss content shown on hover without moving the pointer or focus.

- (a) **`hint` now.** Until a person's Safari has 27.3, two tooltips can be open together there, and Escape and a press outside don't close one; each still hides 1500 ms after the pointer and focus leave. `RD-155` property 12 records it.
- (b) **`manual`, with the tooltip doing what `hint` does:** a module-level record of the open tooltip, which the next one closes, and a `keydown` listener on the document while one is open. It is two exceptions to `RD-125` property 1, a look at the other tooltips and a listener on the document.
- (c) **`hint`, and a fallback of (b) where the engine reads `manual`,** removed once Safari 27.3 has shipped.
- **Recommendation: (a).** The degradation is a second tooltip that hides on its own within 1.5 s, in one engine, for the months until 27.3 reaches its users, and the package's `browserslist` target before 1.0.0 is _Baseline newly available_, which `hint` becomes with Safari 27.3. (b) and (c) put code and two exceptions to `RD-125` into the package for that window, and (b) keeps them after it.

- **Answer: (a),** the owner's, on 2026-12-10.

### Q4 — Does the tooltip's host keep `display: contents`, given Firefox's Tab trap?

In Firefox 159, Tab forward from the native element of a host of `display: contents` that is assigned to the slot of another host of `display: contents` returns to that native element, and only Shift+Tab leaves ([readings](checks/anchor-ruling.txt), _Firefox's Tab trap_). It needs no package code, and Chromium and WebKit don't do it. Every native container of the package has such a host, so every `mx-tooltip` around an `mx-icon-button` stops forward Tab in Firefox while `RD-155` property 1 stands. No structure inside the tooltip's shadow tree ended it in the probe; a host with a box did. Bugzilla's search results place frameless shadow hosts in focus navigation in bug 1430701's area; the architect found this case filed nowhere and read no bug's state.

- (a) **Keep `display: contents`.** The trap is a known limit in `RD-155` property 12 until Firefox fixes it, the package reports it to Firefox with `anchor-trap-min`, the documentation says so, and the Firefox Tab rows with a package anchor get an engine condition.
- (b) **The host is `display: inline-flex`,** which in the probe left the anchor's box where it is without a wrapper, in a flex row with a gap and in a line of text, in the three engines, and ended the trap. The host, not the anchor, is then the page's flex or grid item, so a page's `flex`, `order`, `grid-area` or `align-self` on an anchor with a box, such as a native `<button>`, applies to the tooltip instead, and the page writes it there. T5 becomes: the anchor's box is unchanged, and the host's box is the anchor's. `source` falls back to the host for an anchor that gives no native element and has no box, which ends that limit of property 12; property 15 stays for the focus test and an exact box.
- (c) **Native containers' hosts get a box,** which reopens `RD-81` property 2 and the owner's invariant of 2026-11-17, for every button, FAB, navigation item and search bar of the package, for one component.
- **Recommendation: (b).** A forward Tab that doesn't leave the tooltip's commonest anchor is a keyboard failure in a shipping engine, with no fix of Firefox known. (b)'s cost is where a page writes an item's properties for a wrapped anchor, which the probe found changes no box, and it is one declaration and one row in this unit. (a) ships the trap for as long as Firefox keeps it. (c) changes every native container's host to serve one wrapper.

- **Answer: (b),** the owner's, on 2026-12-10, which he confirmed himself. `RD-155`'s third amendment records it. The host is `display: inline-grid` and not `inline-flex`, the architect's change, which the owner confirmed as 680-Q5 (a): an `inline-flex` host doesn't stretch its anchor along its inline axis where the page's container stretches its items ([readings](checks/anchor-host.txt), _anchor-host-stretch_). (b)'s last sentence holds otherwise: the popover is placed at the host by `anchor-name`, not through `source`, and property 15 stays for the focus test alone.

## Not read

- Material's videos of the tooltips, and whether the page's tooltip scales.
- Firefox's and WebKit's accessibility trees for an anchor's description and a tooltip's role.
- Whether Chromium drops a description that equals the anchor's name, as with a plain tooltip that repeats an icon button's label.
- A real long press in Firefox and WebKit, and on a phone, where a long press on a link opens the platform's menu.
- Android's long-press timeout, which Compose uses.
- The production build of the tooltips' sheets.
- The Firefox bugs about focus navigation and frameless shadow hosts, beyond the search's result titles; CSSWG #12783, which the explainer read as about `anchor-scope`.
- What lets the package's own hosts of `display: contents` slot focusable elements without Firefox's Tab trap, where a generic host traps.
- A page's `anchor-name` equal to the tooltip's, elsewhere in the document, and whether the popover's `position-anchor` can match it across the shadow boundary.
- A page's `anchor-name` on the tooltip, whose effect `RD-155` property 12 states from the cascade.
- An `inline-grid` host with more than one element or a text in its default slot.
- A real long press and a real hover in Firefox and WebKit on a package anchor.
