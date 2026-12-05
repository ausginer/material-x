# `mx-search-bar` and `mx-search-view` — plan

**Status: decided as [`repo:RD-113`](../decisions/RD-113.md), with no question open. Ready for an implementer, except property 9's rows between results, which wait for W2.** Written by the architect on 2026-12-04, on the coordinator's task for #530, on `material-x/search-1` from `origin/main` at `138bb965a`. It is unit W3 of `repo:RD-110` ([on #528's branch at `4cd50b9dc`](https://github.com/ausginer/material-x/blob/4cd50b9dc/.plan/decisions/RD-110.md)), which the landing site waits for. Where the decision and this plan differ, the decision governs. Size: large.

**Amended 2026-12-05 by the architect,** on the eleven findings of #542's [feature proof](../reviews/search-1/feature-proof-claude.md) at `d0616c5a5`, on the coordinator's task. `RD-113` properties 2 to 5 and 7 are amended. [The feature proof's findings](#the-feature-proofs-findings) routes each finding, and _Work_ items 7 to 16 are the remediation. **Ready for the implementer's remediation on #542.** S12 still waits for #538.

**Amended again 2026-12-05 by the architect,** on the point that the remediation returned at `43a82d34b`. `RD-113` property 4 is amended a second time: a page labels the open view by an element in the view, or by `aria-label`. [The remediation's return](#the-remediations-return) rules on it and on the implementer's other points, and _Work_ item 17 is the rest. **Ready for the implementer's item 17, then the recheck.**

## Readings

- **The page** [`components/search`](https://m3.material.io/components/search/specs), in the spec copy at release `2026-12-01_23-50-07`:
  - _Specs_, _Tokens & specs_: _"The **search bar** set only contains tokens for the unfocused search bar. The **search view** set contains all other tokens when interacting with search, including all styles and layouts."_
  - _Configurations_: the contained style, and the divided style, which is baseline.
  - _Measurements_, _Search bar_: the container is 360dp to 720dp wide and 56dp tall. Its margins are 24dp unfocused and 12dp focused. Figure `specs-13` puts each 24dp icon in a 48dp target, 4dp from the container's edge and 4dp from the label.
  - _Measurements_, _Focused search_, contained: the full-screen container fills the window. The docked container is 360dp to 720dp wide and 240dp to two thirds of the screen tall. Figure `specs-17` draws the full-screen bar with 12dp margins. Figure `specs-18` draws the docked bar, a 2dp gap, and the results container below it.
  - _Color_: in the full-screen layout the results lie on surface container low, and the bar is surface container high. In the docked layout the bar and the results are surface container high. Figures `specs-9` and `specs-10` draw neither with a shadow, and `specs-4`, docked over a page, draws none either.
  - _Guidelines_, _Focused search layouts_: _"**Docked** opens a list below the search bar, with a scrim covering main content"_, and _"**Full-screen** expands to fill the screen"_. _Adaptive design_: docked for medium and expanded windows, full-screen by default for compact ones.
  - _Guidelines_, _Icons & icon buttons_: the leading side holds a navigational icon button or a non-functional search icon. The trailing side holds one or two icons or icon buttons. Focused search can show a clear button.
  - _Behavior_: _"The **back** icon releases focus, dismisses any suggestions or results, and returns the search bar to its original state."_ A person executes a search with Enter or by selecting a result. _"When search results are queried, the input text should remain visible, but not in focus."_
  - _Accessibility_: _Autosuggest_, the change of results must be announced. _Keyboard navigation_: Tab between interactive elements; _"**Space** or **Enter**: Activate the search text field for input"_; arrows between result items. _Labeling elements_: the hinted text is the label. Results use the list component.
- **The store's sets** `md.comp.search-bar` (49 tokens) and `md.comp.search-view` (36). Each has one deprecated token, its `container.surface-tint-layer.color`. Each has `container.elevation` at `md.sys.elevation.level3`, and neither has a shadow colour. No set in the store has a scrim opacity: `md.sys.color.scrim` is its only scrim token.
- **The board** (`.coordinator/landing-screenshots/sketch-3/`, in the main checkout, read and not copied): every page's top bar has a search field, `flex: 0 1 300px`, 48px tall, fully rounded, `surface-container-high`, with a 22px search icon, an `<input type="search">` with the placeholder _Search_ and a bordered `⌘K` `<kbd>`, 16px from the start and 8px from the end. The phone's top bar has a search icon button. No results surface is drawn.
- **material-x at `138bb965a`:**
  - `mx-menu` and `mx-select` own their open state as a popover (`repo:RD-72` property 4, `repo:RD-91` property 4). Nothing in the package opens a `<dialog>`, or makes the page inert.
  - `mx-list` is `role="list"`, and each interactive item is its own tab stop. No list moves focus with the arrow keys.
  - `mx-split-button` draws an `mx-icon-button` that the page names through `secondarylabel`: the package has no strings of its own.
  - `TextFieldCore` transfers the host's `aria-*` to its field and fires its own `change`.
  - `mx-top-app-bar` has the slots `lead`, the default one and `trail`.
- **The probe** [`probes/view-platform.ts`](probes/view-platform.ts), output in [`checks/view-platform.txt`](checks/view-platform.txt), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2, with a `<dialog>` in a custom element's shadow tree:
  - one Escape in a field of `type="search"` holding text clears it and leaves the dialog open in Chromium and Firefox, and closes the dialog in WebKit. In a field of `type="text"` it closes the dialog in all three;
  - closing returns focus to the element that opened the dialog, in all three;
  - `closedby="any"` closes it on a click outside, in all three;
  - with a slotted button before an `autofocus` field, `showModal()` focuses the field, in all three;
  - `position-anchor` on the view's part, with `anchor-name` on another element's part, both set by the page, places the dialog on that element, with `anchor()` and `anchor-size()` in `calc()`, in all three. Inherited from a `display: contents` host, it places it only in Chromium.

## What `RD-110` asks of this unit

The landing plan lists what W3 owes the site ([on #528's branch](https://github.com/ausginer/material-x/blob/4cd50b9dc/.plan/landing-design-1/landing-design-plan.md#the-components-the-site-needs)):

- **A bar in `mx-top-app-bar`'s trailing slot, with a trailing slot of its own for the ⌘K hint:** met, by the bar's `trail` slot. V1 places it in the top app bar.
- **A view whose results a page provides, such as `mx-list-link-item` elements:** met, by the view's default slot.
- **Escape closes it, and focus returns to the bar:** met when the bar opened it. A view opened by a shortcut returns focus to the element that had it, which is the platform's behaviour and the place the user left. A page that wants the bar focused focuses it on `close`.
- **The index, the ⌘K shortcut and the ranking are the site's:** met (`RD-113` property 5).
- **The full-screen view is modal:** met, and the docked one is modal too, because its scrim covers the page.
- **Search builds the library's first modal surface:** it does, as the view's `<dialog>`. Nothing is extracted for the modal rail (N4) or the dialogs now. Each extracts what it shares when it is built (`CONTRIBUTING.md` §2.2).

## The elements

### `mx-search-bar`

|  |  |
| --- | --- |
| Tag, entry | `mx-search-bar`, `search/search-bar` in `files.json`, typed in `react.ts` |
| Category | Native container: `<button type="button" class="host" part="impl" aria-haspopup="dialog">` |
| Slots | `icon`: the leading icon, an `mx-icon`. Default: the hinted search text, which names the button. `trail`: trailing content that isn't interactive, such as a `<kbd>` hint |
| Part | `impl`, the button |
| ARIA | The host's `aria-*` attributes reach the button, as `TextFieldCore`'s reach its field |
| Attributes, properties, events, CSS properties | None of its own. The button's `click` is the page's |

### `mx-search-view`

|  |  |
| --- | --- |
| Tag, entry | `mx-search-view`, `search/search-view` in `files.json`, typed in `react.ts` |
| Category | Native container: `<dialog class="host" part="impl" closedby>`. `closedby` is `any` in the docked layout, and `closerequest` in the full-screen one |
| Attributes | `layout`: `'docked'`. Omitted, full-screen. `placeholder`: the hinted text, and the field's and the dialog's name |
| Property | `value`: the field's text, read and set |
| Methods | `showModal()`, `close()` |
| Event | `close`, at the host, each time the view closes. The field's `input` reaches the host's listeners as it is |
| Slots | `lead` and `trail`: the header's leading and trailing content. Default: the results |
| Parts | `impl`, the dialog. `field`, the input, as the text fields name theirs |
| The field | `<input type="text" role="searchbox" autofocus enterkeyhint="search" autocomplete="off">`, named by `placeholder` through `aria-label` unless the host has `aria-label` or `aria-labelledby`, which reach the field |
| CSS properties | None |

The page opens the view, for example:

```html
<mx-search-bar id="search-bar" aria-keyshortcuts="Meta+K">
  <mx-icon slot="icon">search</mx-icon>
  Search
  <kbd slot="trail" aria-hidden="true">⌘K</kbd>
</mx-search-bar>
<mx-search-view id="search" layout="docked" placeholder="Search">
  <mx-icon slot="lead">search</mx-icon>
  <mx-list><!-- the page's results --></mx-list>
</mx-search-view>
<style>
  #search-bar::part(impl) {
    anchor-name: --site-search;
  }
  #search::part(impl) {
    position-anchor: --site-search;
  }
</style>
```

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.search-bar` | `container.color`, `.height`, `.shape`; `icon.size`; `leading-icon.color`, `trailing-icon.color`; `supporting-text.*`, with `hover.` and `pressed.supporting-text.color`; `contained.no-actions.leading-space`, `.no-actions.trailing-space`; `leading-icon.leading-icon-label-space`, `trailing-icon.label-trailing-icon-space`; `hover.` and `pressed.state-layer.color` and `.opacity`; `focus.indicator.thickness`, `.outline.offset`, `.color` | `container.elevation` (`RD-113` property 7); `input-text.*`, since the bar has no field; `avatar.*`, `contained.avatar.target-size`, `contained.leading-space`, `.trailing-space`, `.icon-label.gap`, `.trailing-actions.*`, for interactive actions (property 10); `leading-space`, `trailing-space`, the spaces that the contained style's replace; `contained.leading-margin`, `.trailing-margin`, the page's margins, except where the view reads one; `contained.motion.spring` (property 10) |
| `md.comp.search-view` | Both layouts: `container.color`; `header.input-text.*`, `header.supporting-text.*`; `header.leading-icon.color`, `header.trailing-icon.color`; `leading-space`, `trailing-space`, `leading-icon.leading-icon-label-space`, `trailing-icon.label-trailing-icon-space`. Full-screen: `contained.background.color`, `full-screen.container.shape`, `full-screen.header.container.height`, `contained.full-screen.bar.container.height`, `contained.leading-margin`, `.trailing-margin`. Docked: `docked.header.container.height`, `contained.docked.bar.shape`, `.docked.bar-results.gap`, `.docked.results.shape`, `contained.leading-margin` | `container.elevation` (property 7); `docked.container.shape` and `divider.color`, the divided style's; `contained.icon-label.gap`, the same space as `leading-icon.leading-icon-label-space` measured from a 48dp target |
| By name | `md.comp.search-bar.container.shape`, the full-screen bar's shape, which _Search bar container_ says stays the same when focused; `md.comp.search-bar.contained.leading-margin`, from which the docked header widens; `md.sys.color.scrim` | — |

**The header's content.** The view's header and the bar place a 24px icon column `leading-space` from the start and the text `leading-icon.leading-icon-label-space` after it, and mirror that at the end. Slotted content is centred on its column, so a 48px icon button's target overlaps the space around its icon, as the figures draw it. Without leading content the text starts `leading-space` from the start, and without trailing content it ends `trailing-space` from the end. In the bar, the spaces are its `contained.no-actions.*` ones.

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- the bar's maximum width, 720px (_Measurements_, _Search bar_, the Container's Width row);
- the docked view's width, 360px to 720px, and its height, 240px to two thirds of the window (_Measurements_, _Focused search_, the Docked container rows);
- the scrim's opacity, 32%. No page of the copy states it and the store has none. It is the value commonly used for Material's scrim, not confirmed in a source read here, and the owner judges it in V3.

The docked header's widening is `md.comp.search-bar.contained.leading-margin` minus `md.comp.search-view.contained.leading-margin` on each side, 12px, before the width is clamped. The docked header stays centred on its anchor.

## Required properties and their witnesses

Every spec row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. Rows name no engine, except the accessibility tree rows, which read Chromium's tree because it is the only one a row can read, as `repo:RD-99`'s P11 does. Each such property is also held by a row on its mechanism in every engine.

| # | Property (`RD-113`) | Witness |
| --- | --- | --- |
| S1 | **The bar's box.** `container.height` tall, fully rounded, `container.color`, no `box-shadow`. In a 1000px block container it is 720px wide, and in a 400px one 400px. A width on its part `impl` sets it. | A spec row at both widths. It fails with a fixed or content width, or with `container.elevation`'s shadow. |
| S2 | **The bar's content.** The icon is `icon.size`, `contained.no-actions.leading-space` from the start, in `leading-icon.color`. The hinted text is `leading-icon.leading-icon-label-space` after it, in `supporting-text`'s type and colour, on one line, and ends with an ellipsis when it doesn't fit. The trail is `contained.no-actions.trailing-space` from the end, in `trailing-icon.color`. Without an icon, the text is at the leading space. | A spec row per configuration, LTR and RTL. It fails if RTL doesn't mirror. |
| S3 | **The bar's states.** Hovered with real pointer input and pressed with the pointer commands: the state layer's colour and opacity are the set's, on the bar's box and shape, and the hinted text takes the state's colour. Focused with Tab: the focus indicator has `focus.indicator.thickness`, `.outline.offset` and `.color`, and follows the bar's shape. Focused by a click: no indicator. | A spec row per state. |
| S4 | **The bar's button.** One tab stop. Its role is `button`, with `aria-haspopup="dialog"`. Its name is the default slot's text, and leaves out the trail's `aria-hidden` content. A host `aria-label` names it instead, and so does a host `aria-labelledby` that references an element of the page. A host `aria-keyshortcuts` reaches it. Enter, Space and a click on the icon, the text or the trail each fire one `click` that the host's listeners receive. `focus()` on the host focuses the button. | Browser rows with real input, on the button's attributes. In Chromium's tree, the button's role, name, `haspopup` and `keyshortcuts`. It fails with the trail outside the button. |
| S5 | **Opening.** `showModal()` opens the view, as a modal dialog. The field takes focus, also with a focusable `lead`. A button of the page outside the view can't take focus while it is open. | Browser rows: `:modal` on the part `impl`, the focused field, and `focus()` on the page's button leaving it unfocused. It fails with `show()`, or, in Chromium, without `autofocus`. Firefox and WebKit focus the field without it (reviewer-8 of the feature proof), and the report gives the reason that its probe establishes. |
| S6 | **Closing.** One Escape closes the view, with text in the field, and the text stays. `close()` closes it. In the docked layout a click on the scrim closes it. In each case focus returns to the element that had it when the view opened, and `close` fires once at the host. | Browser rows with real input, per layout. It fails with a field of `type="search"`, without `closedby`, or without the host's `close`. |
| S7 | **The field.** Its role is `searchbox`. `placeholder` is its placeholder and its name, and the dialog's name. A host `aria-label` names both instead, and so does a host `aria-labelledby` that references a heading of the page. A host `aria-describedby` that references an element of the page describes the field. `value` reads the typed text and sets it. Typing fires `input` at the host's listeners. Enter neither closes the view nor fires anything of the view's. | Browser rows on the field's attributes and with real typing. In Chromium's tree, the dialog's and the field's roles and names. |
| S8 | **Full-screen.** The view covers the window, in `contained.background.color` and `full-screen.container.shape`. Its header is `full-screen.header.container.height` tall. The bar in it is `contained.full-screen.bar.container.height` tall, centred in the header, `contained.leading-margin` and `.trailing-margin` from the window's sides, in `container.color` and `md.comp.search-bar.container.shape`. The results start below the header, and scroll while the header stays. No `box-shadow`, and no visible scrim. | A spec row at 412×915 with results taller than the window, LTR and RTL. |
| S9 | **Docked.** On a page-named anchor 300px, 500px and 800px wide, the header's top is the anchor's top, its centre is the anchor's, and it is 360px, 524px and 720px wide. It is `docked.header.container.height` tall, in `container.color` and `contained.docked.bar.shape`. The results are `contained.docked.bar-results.gap` below it, in `container.color` and `contained.docked.results.shape`. With no results the view is 240px tall. With many it is two thirds of the window tall, and the results scroll inside. The scrim is `md.sys.color.scrim` at 32%. No `box-shadow`. | A spec row per anchor width, LTR and RTL, and with no and with many results. It fails without the clamp, or when the header widens by another amount. |
| S10 | **The header's content.** `lead` is centred on a 24px column `leading-space` from the bar's start, and the field starts `leading-icon.leading-icon-label-space` after it. `trail` is centred on a column `trailing-space` from the end, `trailing-icon.label-trailing-icon-space` after the field. Without `lead`, the field starts at `leading-space`. Slotted icons take `header.leading-icon.color` and `header.trailing-icon.color`. The placeholder is in `header.supporting-text`'s type and colour, the text in `header.input-text`'s. | A spec row per layout, with an `mx-icon` and with an `mx-icon-button` in each slot, LTR and RTL. |
| S11 | **Results are the page's.** Slotted content is laid out in the results in order. A slotted `mx-list` keeps its `list` role, and its `mx-list-link-item`s their links, inside the dialog. Tab moves from the field through the header's `trail` to the results. | Browser rows, and Chromium's tree under the dialog. |
| S12 | **Arrow keys** (property 9). ArrowDown in the field focuses the first interactive list item among the results. ArrowDown and ArrowUp move between the items of all the slotted lists, as one group. ArrowUp on the first returns to the field. | Browser rows with real key presses, two lists of three items. **Written after W2 merges,** with W2's own rows as their model. |

**Witnesses for the implementer's report, in Chromium:**

- the field as `type="search"`: S6's Escape row fails;
- `autofocus` removed from the field: S5's row with a focusable `lead` fails;
- `closedby` removed: S6's docked scrim row fails;
- the host's `close` not fired: S6's event row fails;
- the trail slot moved outside the button: S4's click on the trail fails;
- the docked width not clamped: S9 fails at 300px and 800px;
- the full-screen bar's margins from the bar set's 24px: S8 fails.

**Engines.** Dialog focus, Escape, light dismiss, anchor positioning and the accessibility tree differ between engines, so the unit asks for a feature proof. The feature proof reads the dialog's and the field's names in Firefox's and WebKit's own trees with a probe, as the badge's review read its B5.

## Visual rows

`tests/search/search.visual.browser.test.ts`, which adds six baselines and changes none. The pull request opens with `record-baselines` once the rows are in.

- **V1:** an `mx-top-app-bar` 1000px wide with a headline, and in its `trail` an `mx-search-bar` 300px wide, with a search icon, _Search_ and a `⌘K` `<kbd>`, beside an `mx-link-button` and two `mx-icon-button`s, as the board's top bar.
- **V2:** V1 with `dir="rtl"`.
- **V3:** a docked view open on V1's bar, in a 1200×800 window, with a search icon in `lead`, _but_ typed, a clear `mx-icon-button` in `trail`, and an `mx-list` of three `mx-list-link-item`s under a _Results_ line. The scrim is visible.
- **V4:** a full-screen view in a 412×915 window, with a back `mx-icon-button` in `lead`, the placeholder showing, and five results.
- **V5 and V6:** V1 and V3 in forced colors, through the existing emulation command. The bar's box and the docked header must stay visible. No row asserts it, and the owner reads it.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | Both elements' packages registered from their `styles/*/tokens.ts` |
| spec | `tests/search/search-bar.spec.browser.test.ts`, `search-view.spec.browser.test.ts` | S1 to S3, S8 to S10 |
| browser | `tests/search/search-bar.browser.test.ts`, `search-view.browser.test.ts` | S4 to S7, S11, and S12 after W2 |
| visual | `tests/search/search.visual.browser.test.ts` | V1 to V6 |
| suites that list elements | `tests/axe.browser.test.ts` (the view open, in both layouts), `traits-baseline.browser.test.ts`, `press-target`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The two elements, as each suite lists the others |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## What this unit needs from W2

W2, roving focus in `@ydinjs/core` (`RD-110` property 1), is planned in parallel. S12 applies it to:

- items that are the interactive list items of every `mx-list` slotted into the view, light-DOM descendants of the view and not its children, as one group across lists;
- a group entered from an element outside it, the field, by ArrowDown, and left back to it by ArrowUp on the first item;
- items that only take focus, links among them, with no selection.

If W2's controller can't take such a group, the implementer stops (below). The coordinator relays this section to W2's architect.

## Documentation pages

**`src/search/search.mdx`** and **`search.stories.tsx`,** one page for both elements, as Material's one page:

- the bar as one entry point, and an icon button or a shortcut as others, each calling `showModal()`;
- the two layouts, chosen by the page's window size class, and the two CSS rules that anchor a docked view;
- the results as `mx-list`s, and a `role="status"` element that announces their number;
- the page's `lead` and `trail`: a search icon or a back button that calls `close()`, and a clear button that sets `value`;
- Enter through `keydown`, the `close` event, and returning focus to the bar;
- the shortcut hint: an `aria-hidden` `<kbd>` in `trail`, and `aria-keyshortcuts` on the bar, which names each shortcut that the page's handler takes;
- the results on the view's surface: the page sets the slotted list items' `--md-list-item-container-color`, as `RD-113` property 5 says;
- what isn't built yet: interactive actions on the bar, the motion, the search app bar.

## Work

1. `src/search/`:
   - `search-bar.ts`, `search-bar.tpl.html`, `styles/bar/` (`tokens.ts`, `main.styles.css`);
   - `search-view.ts`, `search-view.tpl.html`, `styles/view/` (`tokens.ts`, `main.styles.css`).
2. `files.json`, `package.json`'s exports through the usual build, and `react.ts`.
3. The rows above, except S12, the visual rows, and the documentation pages.
4. After W2 merges: merge `origin/main` into this branch, then S12's rows and the view's arrow keys.
5. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
6. `RD-113`'s status sentence once the pull request has its number.

For #542's feature proof, on this branch, added on 2026-12-05. [The feature proof's findings](#the-feature-proofs-findings) says which finding each item repairs:

7. **Firefox's right-to-left docked view** (reviewer-1): the docked header covers the anchor's top, centred on it, in each engine and in either direction, with no script and no engine condition. S9's right-to-left rows pass in Firefox. The probe that finds the placement is committed in `probes/`, with its output in `checks/`, in the three engines and both directions.
8. **`aria-labelledby` and `aria-describedby`** (reviewer-2), as amended `RD-113` properties 2 and 4 say, in the bar and the view. S4's and S7's rows with a host `aria-labelledby` that references an element of the page, and S7's with `aria-describedby`. Each fails, in each engine, with the id copied as an attribute.
9. **The results' surface and the forced-colors edge** (reviewer-3), as amended properties 5 and 7 say. A row under forced colors, through the existing emulation command, with a slotted `mx-list` of `mx-list-link-item`s that no page rule styles: the docked results' edge is `CanvasText` on each of its sides beside every item. It fails with the edge as `d0616c5a5` draws it. The documentation sets the items' container colour, and V3, V4 and V6 do as it does.
10. **The `hidden` suite** (reviewer-4): `tests/core/hidden.browser.test.ts` opens `mx-search-view` before its rows, so that _should have a box without it_ and _should be hidden with it_ each read an open view. The rows pass in the three engines.
11. **The tree rows** (reviewer-5) run in Chromium only, as `repo:RD-99`'s P11 rows do.
12. **V4** (reviewer-6) captures the window, so that its image holds the full-screen view's 12px margins and the results' start.
13. **V6** (reviewer-7) holds nothing that changes over time, the field's caret included.
14. **S9's _top of the anchor_ rows** (reviewer-9) fail without `inset-block-start: anchor(top)` in WebKit too, or the report says, from a probe, why WebKit places the header there without it.
15. **The shortcut** (reviewer-10): the documentation's `usageSnippet` and the story declare the same `aria-keyshortcuts`, which names each shortcut that `openSnippet` takes.
16. **The report** gains the remediation: the witnesses of items 7 to 9 and 14 in Chromium, W2's probe for S5 (reviewer-8), the size reading if it changes, `verify` on the new head, and the amendment's status sentence in `RD-113`'s paragraph of 2026-12-05 once the commit after it names #542. The pull request gets `record-baselines` again, since V3, V4 and V6 change.

For the remediation's return, added on 2026-12-05:

17. **A label in the view** (`RD-113` property 4, amended again): in Chromium's tree, with the view open, a host `aria-labelledby` that references a heading slotted into the view names the dialog and the field by it. **Witness:** it fails with the ids copied as at `16bb3eae4`. The documentation's _Accessibility_ says that `aria-labelledby` on the view references an element in the view, and that one of the page outside it doesn't name the open view in every browser. The second amendment's status sentence follows in a commit after it. If Chromium doesn't name the open view by a slotted element either, the implementer stops and returns the reading.

The pull request opens after step 4. The bar's state layer, ripple and focus indicator may reuse the button family's helpers on `.host`. Which helpers, and how the view's sheet draws both layouts, are the implementer's.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `search/search-bar`, `search/search-view` and `complete`, by composition (`CONTRIBUTING.md` §15).

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than the Chromium tree rows and a forced-colors row in WebKit, which Playwright doesn't emulate there;
- the page-named anchor doesn't place the docked view through the parts in an engine, or the clamp can't be expressed without script;
- the field doesn't take focus at opening, or one Escape doesn't close the view, in an engine;
- an engine renders the slotted results outside the top layer, or the scrim doesn't cover them in the docked layout;
- W2's controller can't take the group that [What this unit needs from W2](#what-this-unit-needs-from-w2) describes;
- the bar's button can't hold its three slots and stay the bar's box;
- the docked results can't draw an edge that slotted content doesn't cover, without styling the slotted content.

## The feature proof's findings

Routed on 2026-12-05 by the architect, from the [feature proof](../reviews/search-1/feature-proof-claude.md) at `d0616c5a5`. Ten are repaired on this branch, keep their local ids and are rechecked before the unit is accepted. reviewer-11 outlives the branch and is #550. The tiers are the review's.

- **reviewer-1, tier A: Firefox places a right-to-left docked view off the window.** To the implementer, as item 7. `RD-113` property 6 already requires it. If no placement holds in Firefox without script or an engine condition, the stopping boundary's second bullet applies, and the implementer returns with the probe.
- **reviewer-2, tier A: a host `aria-labelledby` names nothing.** A decision, made as `RD-113`'s amendment of 2026-12-05 to properties 2 and 4: an attribute that references elements by id reaches the shadow tree as the elements, in the bar too, and `aria-describedby` with it, because the same copy loses both. `mx-slider` and `mx-select` already do it. Item 8, to the implementer.
- **reviewer-3, tier A: slotted list items paint their own surface over the results, and over the docked results' edge in forced colors.** A decision, made as the amendment to properties 5 and 7: the page sets the items' container colour, through the list's existing property, and the view's edge is whole whatever is slotted. The view doesn't style its results' items. Item 9, to the implementer.
- **reviewer-4, tier B: the `hidden` suite fails for `mx-search-view`.** The suite reads a closed view. A decision for the behaviour the review read, made as the amendment to property 3: `hidden` doesn't close the view, as it doesn't close a `<dialog>`. Item 10, to the implementer.
- **reviewer-5, tier B: the tree rows fail in Firefox and WebKit.** Item 11, to the implementer. The plan already said they read Chromium's tree. Nothing is decided.
- **reviewer-6, tier B: V4 captures the fixture's frame.** Item 12, to the implementer. Nothing is decided.
- **reviewer-7, tier B, plausible: V6 records the caret.** Item 13, to the implementer, whether or not the caret blinks on the runner, because the row's property is that the capture doesn't change over time.
- **reviewer-8, tier B: W2 survives in Firefox and WebKit.** The plan's witness line asked for more than the engines need. It now says the row fails without `autofocus` in Chromium, and the report gives the reason from a probe, as item 16. `RD-113` property 3 holds in all three. Nothing else is decided.
- **reviewer-9, tier B: S9's rows pass without `anchor(top)` in WebKit.** Item 14, to the implementer. If the probe finds WebKit's placement is the dialog's static position, the rows place the view's host where that position isn't the anchor's top.
- **reviewer-10, tier B: the documented shortcut.** Item 15, to the implementer. Nothing is decided.
- **reviewer-11, tier C: `architecture.md`'s native containers.** Registered as #550, whose body states what the section says. It is a documentation change of `.agents/docs/`, in a pull request of its own.

**The recheck** is the reviewer's, in the three engines, limited to the ten findings, items 7 to 16, and the rows they change. Its baselines inspection covers the images that the new proposal changes.

## The remediation's return

Ruled on 2026-12-05 by the architect, from the [report](search-report.md)'s _Remediation_ at `43a82d34b`, on the coordinator's task.

- **A host `aria-labelledby` while the view is open.** A decision, made as `RD-113`'s second amendment of 2026-12-05 to property 4: the view gives the referenced elements in each engine, a page's element outside the open view is inert and Chromium names nothing by it, and the view doesn't copy text. A page puts the labelling element in the view, or gives `aria-label`. Item 17. Firefox's and WebKit's trees with a page's element weren't read, and the property doesn't depend on them.
- **Item 7, the docked view's physical `left`:** accepted. Property 6 asks for the header centred on the anchor, and the physical inset holds it in either direction in the three engines. Keeping a widened header inside the window at its edge, which `anchor-center` did, is no property.
- **Item 9, the edge on the dialog's `::after`:** accepted. Property 7's edge is whole whatever is slotted, and the row reads it.
- **Item 14:** accepted as reviewer-9's second option. The report's probe gives the reason: in WebKit a box with `position-anchor` and automatic block insets sits at the anchor's top, so no row can fail without `anchor(top)` there.
- **Item 16:** accepted, as S5's witness line already says.
- **The forced-colors edge row skipped in WebKit:** accepted, as the package's forced-colors rows in WebKit are, because Playwright's WebKit doesn't emulate forced colors. The stopping boundary's first bullet names it. The row's property is read in Chromium and Firefox, and in WebKit by no instrument.

## Differences from the board

`RD-108` property 1 says the decision governs where a board and a decision differ, and names the difference:

- **The bar is 56px tall,** not 48px (`RD-113`, _Rejected_). Its 300px width is the site's, set on the part.
- **The trailing space is 16px,** `contained.no-actions.trailing-space`, not 8px.
- **The bar is a button,** not an `<input type="search">`. It looks the same at rest.
- **The view isn't drawn.** Its look is Material's, from the sets.

## Not read

- The design's HTML beyond the top bar's search field, and the briefs beyond their search hint.
- The pages `components/app-bars` beyond its search tokens, and `components/lists` beyond what the list's own record says.
- `md.comp.search-bar`'s and `md.comp.search-view`'s values in contexts other than the rendered one.
