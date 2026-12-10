# `mx-tooltip` and `mx-rich-tooltip` — plan

**Status: decided as [`repo:RD-155`](../decisions/RD-155.md), as amended on the owner's answers, with no question open. Ready for an implementer on this branch.** Written by the architect on 2026-12-10, on the coordinator's task for #680, a member of epic #420, on `material-x/tooltip-1` from `origin/main` at `f5b0ee879`. Where the decision and this plan differ, the decision governs. Size: large.

**Amended 2026-12-10 by the architect,** on the owner's answers to [the owner's questions](#the-owners-questions), Q1 (a), Q2 (b) and Q3 (a), given to the coordinator and relayed from `8afda9f6c`. Each answer is the recommended option. `RD-155` is amended: properties 2, 4, 7, 11 and 12 change, and property 14 is new. T19 to T21 state the chosen options with their witnesses, and the documentation, the witnesses for the report and the stopping boundary follow them.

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
- **Support:** CSS anchor positioning in Chromium 125, Safari 26 and Firefox 147 (web.dev's January 2026 roundup); `popover="hint"` in Chromium 133, in Firefox from 149 or 153 by the sources, and in Safari 27.3's beta notes of 2026-12-07; `interestfor` only in Chromium.
- **The neighbours:** `repo:RD-152`, `mx-snackbar`, on `material-x/snackbar-1` (#673, not merged), for the popover in a shadow tree, the open state, `close` and the forced-colors edge; `repo:RD-151`, the dialog, for `hidden` and the motion rows; `repo:RD-125`, for what a component takes account of.

## The elements

|  | `mx-tooltip` | `mx-rich-tooltip` |
| --- | --- | --- |
| Entry | `tooltip/tooltip` in `files.json`, typed in `react.ts` | `tooltip/rich-tooltip` |
| Category | A wrapper of `display: contents`, with no role. Its shadow root holds the default slot and `<div popover="hint" part="impl" role="tooltip">` | The same, with `popover="auto"` when `persistent` |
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
| T5 | **The wrapper takes no place.** The host's box is `display: contents`: in a flex container with a gap, the anchor is the flex item, and the host adds no gap and no box. The host has no role, and the anchor's role and name are unchanged. | A browser row, and in Chromium's tree the anchor's node directly below the flex container's. It fails with a host of `display: inline-block`. |
| T6 | **The plain placement.** Shown, the plain tooltip is centred above its anchor, `gap.trigger-tooltip` from it. With the anchor at the window's top edge, it is below, at that distance. With the anchor at the window's start edge, it is in the window. A page's `position-area: bottom` on `::part(impl)` puts it below. | A spec row per case, LTR and RTL. The top edge's row fails without the fallback. |
| T7 | **The rich placement.** Shown, the rich tooltip's block-start inline-start corner is 4px from the anchor's block-end inline-end corner, outside it. At the window's inline-end edge it is at the anchor's inline-start side; at the bottom edge, above it; at the bottom inline-end corner, both. | A spec row per case, LTR and RTL. Each fallback's row fails without that fallback. |
| T8 | **Hover.** A real pointer moved onto the anchor shows the tooltip after 250 ms (T20). Moved off it, the tooltip is open at 1499 ms and closed at 1500 ms, with one `close`. Moved from the anchor across the gap onto the tooltip, and kept there for 3000 ms, the tooltip stays open. Moved back onto the anchor at 1000 ms, it stays open. | Browser rows with real pointer moves. The gap's row fails when only the anchor's pointer keeps the tooltip. |
| T9 | **Focus.** A real Tab onto the anchor shows the tooltip at once. A real click on the anchor, which focuses it, doesn't. Tab away from the anchor: open at 1499 ms, closed at 1500 ms. With the anchor focused and the pointer moved off, it stays open. | Browser rows with real key presses. The click row fails without the `:focus-visible` test. |
| T10 | **Long press.** A touch held on the anchor shows the tooltip at 500 ms and not at 499 ms; 1500 ms after the touch ends, it hides. A touch shorter than 500 ms shows nothing. | In Chromium, rows with touch input held through CDP. In every engine, a row of `pointerdown` and `pointerup` events of `pointerType` `touch` dispatched at the anchor, on the mechanism. |
| T11 | **One at a time and Escape** (Q3). With one tooltip shown by hover, a second's anchor hovered: the first is closed when the second shows, with one `close`. Escape with focus on a page element closes an open transient tooltip. A press outside closes it. An open `mx-menu` stays open while a tooltip shows and hides. | Browser rows with real input. The menu row fails with an `auto` popover. |
| T12 | **Persistent.** With `persistent`, hover, focus and a long press show nothing. A real click on the anchor shows it, and a second click closes it. A click on a page button outside it closes it, with one `close`, and the button gets the click. Escape closes it. Hovering away for 3000 ms leaves it open. Removing `persistent` while it is open changes nothing until it closes; the next hover shows it as a transient tooltip. | Browser rows with real input. |
| T13 | **The open state.** `show()` opens it without moving focus; `show()` on an open tooltip, or on one with nothing in its default slot, fires nothing and changes nothing. `close()` closes it with one `close`, and on a closed tooltip fires nothing. Removed from the document while open, `open` is false and no `close` fires. | Browser rows. |
| T14 | **Focus order.** With a rich tooltip shown by focus and two actions, Tab from the anchor reaches the first action, then the second, then the page's next button, and the tooltip stays open until 1500 ms after focus leaves the second action. Shift+Tab goes back the same way. Escape on an action closes the tooltip and puts focus on the anchor. | Browser rows with real key presses. |
| T15 | **The role.** Each popover has the role `tooltip`. In Chromium's tree, an open tooltip is a `tooltip` node with its text below it, and the rich tooltip's actions are `button` nodes below it. | In every engine, the popover's attribute; in Chromium, the tree. |
| T16 | **`hidden`.** An open tooltip with `hidden` on its host stays open, and neither it nor the anchor is drawn. It shows again without `hidden`. | A browser row. `tests/core/hidden.browser.test.ts` opens each tooltip before its rows, as it opens the dialog. |
| T17 | **The motion.** Opening scales the container from 0.8 to 1 on `expressive.fast-spatial` and fades it in on `expressive.fast-effects`, with their durations, from its centre. Closing reverses both and transitions `display` and `overlay` with `allow-discrete`. No other property animates. Under `prefers-reduced-motion: reduce`, the scale's duration is 0s and the fade's is unchanged. | A browser row on the running animations and the computed transitions, as `dialog-motion.browser.test.ts` reads them. In Chromium, a row that reads the container drawn at its place partway through its exit. `tests/reduced-motion.browser.test.ts` lists both elements. |
| T18 | **The listeners stay in the component** (`RD-125`). The tooltip adds no listener to `document` or `window`. | A browser row that spies on `document.addEventListener` and `window.addEventListener` while both elements connect, show by each input, and close. |
| T19 | **The tooltip describes its anchor** (`RD-155` properties 7 and 14, Q1). The anchor's `ariaDescribedByElements` is the slotted `supporting-text` elements of a plain tooltip, and the `subhead` elements then the `supporting-text` elements of a rich tooltip, with no action; the tooltip is closed. Changing the slotted text changes the list. An anchor with the page's `aria-describedby`, and one with the page's `ariaDescribedByElements`, keeps it, before the tooltip connects and when the page sets it after. An anchor moved out of the default slot has no list that the tooltip set; one moved in gets it. In Chromium's tree, the anchor's description is the text, while the tooltip is closed and while it is open. | In every engine, rows on the anchor's property. In Chromium, the tree rows. The page's rows fail with a tooltip that sets the list whatever the anchor has, and the moved anchor's row with one that doesn't clear it. |
| T20 | **The hover delay** (`RD-155` property 4, Q2). A real pointer kept on the anchor: closed at 249 ms, open at 250 ms. A pointer that leaves the anchor at 200 ms shows nothing at 250 ms or later. A real Tab onto the anchor shows it at 0 ms, and a long press at 500 ms with no further delay. | Browser rows with real input, and T10's rows for the long press. The 249 ms row fails without the delay, and the Tab row with a delay on focus. |
| T21 | **Without `hint`** (`RD-155` property 12, Q3). With the popover's `popover` value read as `manual`, as in an engine without `hint`, each transient tooltip still shows and hides on T8 to T10's input, `show()` and `close()`; and the tooltip adds nothing that closes another tooltip or listens to Escape outside its host. | A browser row that replaces the value before the tooltip connects, with T18's spy. |

**Witnesses for the implementer's report, in Chromium:**

- the host `display: inline-block`: T5 fails;
- `position-try-fallbacks` removed from the plain sheet: T6's top edge row fails; from the rich sheet: T7's rows fail;
- only the anchor's pointer keeping the tooltip: T8's gap row fails;
- the `:focus-visible` test removed: T9's click row fails;
- `popover="auto"` for a transient tooltip: T11's menu row fails;
- the persistent tooltip's toggle on a second click removed: T12's second click row fails;
- `close` fired by `close()` on a closed tooltip: T13 fails;
- the scale's transition removed: T17 fails;
- the anchor's list set whatever the anchor has: T19's page rows fail; not cleared when the anchor leaves the default slot: T19's moved anchor row fails;
- the hover delay removed: T20's 249 ms row fails; applied to focus: T20's Tab row fails.

**Engines.** The top layer, anchor positioning and its fallbacks, the popover kinds, focus, touch input, the accessibility tree and the exit's `overlay` differ between engines, so the unit asks for a feature proof. The feature proof reads Firefox's and WebKit's trees for T15 and T19 with a probe.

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
| browser | `tests/tooltip/tooltip.browser.test.ts`, `rich-tooltip.browser.test.ts`, `tooltip-motion.browser.test.ts` | T5, T8 to T21 |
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
- released Safari, before 27.3, which reads `hint` as `manual`: two tooltips can be open together there, and Escape and a press outside don't close one; each still hides 1500 ms after the pointer and focus leave.

## Work

1. `src/tooltip/`: `tooltip.ts`, `rich-tooltip.ts`, the shared module, the templates, `styles/` (`plain/` and `rich/`, each with `tokens.ts` and `main.styles.css`).
2. `files.json`, `package.json`'s exports through the usual build, `react.ts` and `preflight-restore.css`.
3. The rows above, the visual rows, and the documentation pages.
4. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
5. `RD-155`'s status sentence once the pull request has its number.

How the shared module tracks the pointer, focus and touch, and how it reads the anchor from the default slot, are the implementer's.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `tooltip/tooltip`, `tooltip/rich-tooltip` and `complete`, and `complete` without the tooltips, by composition (`CONTRIBUTING.md` §15). The dialog's entry read 3832 B. The plain tooltip has one small token set and no form state. A reading above 3 KB for `tooltip/tooltip`, or above 4 KB for `tooltip/rich-tooltip`, returns to the architect with the composition of the entry.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than the Chromium tree rows, T10's CDP touch row, T17's Chromium exit row and the forced-colors rows in WebKit;
- the popover isn't anchored to the slotted anchor by `showPopover({ source })` in an engine, or a fallback doesn't place it;
- a `hint` popover closes an open `mx-menu`, or doesn't close another `hint`, in an engine;
- the wrapper changes the page's layout in an engine;
- a rich tooltip's actions aren't reached by Tab after the anchor, or focus doesn't return to the anchor on Escape, in an engine;
- the tooltip needs a listener outside its host and shadow tree, or reads or writes more of its anchor than `RD-155` property 14 names;
- in Chromium's tree, the anchor's description isn't the tooltip's text while the tooltip is closed;
- a size reading is above its limit.

## The owner's questions

**Answered 2026-12-10 by the owner,** given to the coordinator and relayed: Q1 (a), Q2 (b) and Q3 (a). No question is open. `RD-155`'s amendment of that day records the answers, and the decision governs where the options below differ from it. Each chosen option's rows are in the table above, as T19 to T21.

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

## Not read

- Material's videos of the tooltips, and whether the page's tooltip scales.
- Firefox's and WebKit's accessibility trees for an anchor's description and a tooltip's role.
- Whether Chromium drops a description that equals the anchor's name, as with a plain tooltip that repeats an icon button's label.
- A real long press in Firefox and WebKit, and on a phone, where a long press on a link opens the platform's menu.
- Android's long-press timeout, which Compose uses.
- The production build of the tooltips' sheets.
