# Chips — plan

**Status: decided as [`repo:RD-154`](../decisions/RD-154.md), as amended on the owner's answers, with no question open. Ready for an implementer on this branch.** Written by the architect on 2026-12-10, on the coordinator's task for #681, a member of epic #420, on `material-x/chip-1` from `origin/main` at `f5b0ee879`. Where the decision and this plan differ, the decision governs. Size: large.

**Amended 2026-12-10 by the architect,** on the owner's answers to [the owner's questions](#the-owners-questions), all (a), relayed by the coordinator from `77b37af84`, with the decisions read at `f5b0ee879`. Each answer is the recommended option. `RD-154` is amended: properties 13 to 15 state the answers, and properties 1, 2, 3, 12 and 16 follow them. The tokens, C1, C3, C5 and C18 follow Q1 (a); the elements' table and the documentation follow Q2 (a); C20, a witness, V11, the documentation and the stopping boundary follow Q3 (a).

**Amended 2026-12-10 by the architect a second time,** on finding `reviewer-1` of #690's [feature proof](../reviews/chip-1/feature-proof-claude.md), with `RD-154`'s second amendment. C10 and C20 gain rows that call the host's `click()`, and the witnesses gain three mutations. Before this amendment, C10 and C20 had no row that called a host's `click()`.

**Amended 2026-12-11 by the architect a third time,** on finding `recheck-1` of #690's [recheck](../reviews/chip-1/feature-proof-recheck-claude.md), at `e8e616bda`, on the coordinator's task. The ruling is a row in #690, and neither a finding of its own nor no action. `RD-154` property 2, as amended, already gives every listener at the host one `click`, a listener that a page adds before the element is defined included, as a page does when it defines the element after rendering it. The input chip's host listener holds that for such a listener only through its capture phase, and the recheck's mutation C1, that listener in the bubble phase, fails no row in any engine. The rows that hold it cost one implementer pass and a short recheck, which #690 has anyway for its merge of `main`. C10's and C20's host `click()` rows now hold for a listener added before the definition, and the witnesses gain C1. `RD-154` doesn't change. Before this amendment, those rows didn't say when the page's listeners were added.

## Readings

- **The page** [`components/chips`](https://m3.material.io/components/chips/specs), in the spec copy at page release `2026-11-19_06-20-01`, with the store's values at release `2026-12-01_23-50-07`. The figures were read at 2px per dp, ±1dp.
  - _Specs_, _Tokens & specs_: the token module shows four sets, `Chip - Assist`, `Chip - Filter`, `Chip - Input` and `Chip - Suggestion`. It doesn't show `md.comp.chips` (Q1).
  - _Specs_, the four anatomies: container, label text, leading icon; the filter and the input chip add a trailing icon; the suggestion chip's figure shows no icon, and its tokens and its measurements give a leading icon.
  - _Specs_, the measurements tables: height 32dp; _"8dp corner radius"_; icon 18dp; label centred in the block axis and start-aligned; padding 16dp, 8dp with an icon; _"Padding between elements 8dp"_. The input chip's table adds the avatar, 24dp with a 12dp corner radius, 4dp before it and 8dp after it, and _"Target size for close icon Min 48dp"_.
  - _Specs_, figure `specs-8`: a filter chip is 16 | label | 16; selected, 8 | check 18 | 8 | label | 16; with a trailing icon, 8 | check | 8 | label | 8 | icon 18 | 8. Figure `specs-12`: an input chip is 12 | label | 8 | close 18 | 8; with an avatar, 4 | avatar 24 | 8 | label | 8 | close 18 | 8.
  - _Specs_, figure `specs-7`: the filter chip's states, flat and elevated, unselected and selected, every one with 8dp corners. Selected chips show a leading checkmark.
  - _Guidelines_, _Usage_: _"Chips aren't buttons"_; chips appear as a set, and _"Don't display a single chip by itself"_; sets can scroll horizontally.
  - _Guidelines_, _Anatomy_: _"All chips are slightly rounded with an 8dp corner"_; elevate only on an image or a dynamic background; label text of 20 characters or fewer, in the buttons' type; a leading icon, logo or circular image; _"The trailing icon is present for input and filter chips. On input chips, it's required and must be used to remove the chip"_; _"Secondary actions (such as a trailing icon button for **Remove**) must have a 48x48dp interaction target that doesn't interfere with the chip's primary action … apply a minimum width of 88dp to the chip, or 42dp to the label text"_.
  - _Guidelines_, _Filter chips_: _"Tapping on a filter chip activates it and appends a leading checkmark icon"_; multi-select, or single-select, which _"offers an alternative to segmented buttons, radio buttons, or single select menus"_; _"All chip sets on a page should be either single-select or multi-select"_; a trailing icon to remove the chip or open a menu, in medium and expanded windows.
  - _Guidelines_, _Input chips_: editing, Backspace from a text field's cursor selecting and then deleting a chip, reordering and moving between fields, expanding by a container transform; the trailing icon at the end side, mirrored in right-to-left text.
  - _Guidelines_, _Suggestion chips_, _Placement_: _"Keep an 8dp minimum space between chips. Chips must also have a minimum 48dp target size"_; _"Chip labels will truncate when in a wrapped layout, and when they are wider than the full width of the window"_. Figure `guidelines-49` marks 8dp between chips and 16dp between rows.
  - _Accessibility_: _"A chip that performs an action should present the same semantics as a button"_. Keyboard: Tab _"Moves focus to enabled chip or chip group"_; Space or Enter _"Activates, selects, or deselects the focused chip"_; Backspace or Delete _"Removes currently focused input chip"_; Arrows _"Moves focus between chips"_. _Labeling elements_: an icon or image within a chip is hidden; a basic chip's and a selectable chip's web role is _gridcell_; _"Remove icon (no other action): 'Remove {chip content}'"_; with two actions, _"'{chip content}.' Then 'Remove {chip content}'"_, as _button or checkbox_. _Input chip remove action_: _"If a chip only has a remove icon, the entire chip and icon are one focusable element. If a chip has a second action, like select, then the chip content and remove icon are two separate focusable elements."_ _Showing chip interactivity_: a label before the set, interactive page context, the **outline** role, or an interactive label or leading icon.
- **The store's sets,** from the manifest's _Chips_ table, which carries five: `md.comp.chips` (76 tokens, 18 deprecated), `md.comp.assist-chip` (51, 1), `md.comp.filter-chip` (107, 16), `md.comp.input-chip` (107, 28), `md.comp.suggestion-chip` (51, 1).
  - The four variant sets give the colours, outlines, elevations, state layers and disabled opacities; `container.height` 32px; `container.shape` `corner.small`, 8px; the icon sizes, 18px; the input chip's avatar, 24px, `corner.full`. The input chip's set has no `elevated.*` tokens: it is flat.
  - `md.comp.chips` gives the paddings that the variant sets don't: `filter.padding.leading` and `.trailing` 16px, `input.padding.leading` and `.trailing` 12px, `with-leading-icon.padding.leading` 8px, `input.with-avatar.padding.leading` 4px, `with-trailing-icon.padding.trailing` 8px, `padding.vertical` 6px. Each equals the page's figure. It also gives what no figure shows: `unselected.container.shape` `corner.medium`, 12px; `selected.container.shape` `corner.full`; `pressed.container.shape` `corner.small`, 8px, with `pressed.container.shape.motion` `md.sys.motion.spring.fast.spatial`; and `gap.horizontal` 4px.
  - No set gives the space between the icon and the label, the space between chips, the remove icon's target or the chip's minimum width.
- **The default theme's contrasts** weren't read: every colour is a token, and Material's 3:1 for the label is the theme's.
- **material-x at `f5b0ee879`:**
  - `mx-switch-button` (`src/button/SwitchCore.ts`) is a `<button role="switch">` that fires `input` and `change` from the button's command after `click`, and changes no state. `mx-connected-button-group` gives its members its tab stop through `useRovingTabindex` with `applyTabStop`, and each member's receiver in `groupMembers` applies it inside the member's shadow tree (`RD-126`).
  - `useRovingTabindex` (`packages/core/src/controllers/useRovingTabindex.ts`) moves by the arrows of an axis, Home and End, wraps by default, mirrors ArrowLeft and ArrowRight in right-to-left text, ignores a key whose default is prevented, and skips an item with `disabled` or `hidden`.
  - `repo:RD-146` puts an interactive list item's secondary actions beside its native element, inside the host's box.
  - `repo:RD-95` gives every control under 48dp a 48dp target, outside its layout; `mx-split-button`'s `secondarylabel` names its trailing button, required.
  - `repo:RD-148` and `repo:RD-149` on `main`; `repo:RD-153`, on `material-x/doc-motion-1`, replaces how the multiplier is set, from the merge of #671's pull request.
  - The `Selectable` trait in `@ydinjs/core/traits/selectable.js` gives `selected`.
  - `repo:RD-110` property 6: the site's v1 needs no chip.

## The elements

|  | `mx-assist-chip`, `mx-suggestion-chip` | `mx-filter-chip` | `mx-input-chip` | `mx-chip-set` |
| --- | --- | --- | --- | --- |
| Entry | `chip/assist-chip`, `chip/suggestion-chip` | `chip/filter-chip` | `chip/input-chip` | `chip/chip-set` |
| Category | Native container: `<button class="host" part="impl">` | Native container: `<button class="host" part="impl" aria-pressed>` | Native control: the host is the box; `<button part="impl">` and `<button part="remove">` | Host box, role `toolbar` through its internals |
| Attributes | `disabled`, `elevated` | `disabled`, `elevated`, `selected` | `disabled`, `removelabel` (required), `removeonly` | None |
| Events | `click` | `click`, then `input` and `change` | `click` from the primary button; `remove` | None of its own |
| Slots | Default (label), `icon` | Default (label), `icon` | `avatar`, `icon`, default (label) | Default: the chips |
| Parts | `impl` | `impl` | `impl`, `remove` | None |
| CSS properties | None | None | None | None |

Every entry is in `files.json`, typed in `react.ts`, and in `preflight-restore.css`. The link forms, `mx-link-assist-chip` and `mx-link-suggestion-chip`, are a later unit's (`RD-154` property 14).

A page writes, for example:

```html
<mx-chip-set aria-label="Filter by type">
  <mx-filter-chip selected>Images</mx-filter-chip>
  <mx-filter-chip>Videos</mx-filter-chip>
</mx-chip-set>

<mx-chip-set aria-label="Recipients">
  <mx-input-chip removelabel="Remove Ping Qiang">
    <img slot="avatar" src="ping.jpg" alt="" />
    Ping Qiang
  </mx-input-chip>
</mx-chip-set>
```

and answers a filter chip's `change` by toggling its `selected`, and an input chip's `remove` by removing the element.

## Decisions

`RD-154` records each, with its reasons and what it rejects. In short:

1. **Four elements named by Material's variants, and a set** (property 1).
2. **Buttons from native `<button>`s** (property 2): the assist and suggestion chips are buttons, the filter chip a toggle button with `aria-pressed`, the input chip a native control with a primary and a remove button. No chip is a link (Q2) or form-associated.
3. **The page removes an input chip** (property 5): `remove` from the remove button, Backspace or Delete, and no `click` from the remove button.
4. **The filter chip's checkmark** takes the leading icon's place (property 6).
5. **`mx-chip-set` is a toolbar with one tab stop** (properties 7 and 8): the arrows move through each action, an input chip's two included.
6. **Selection is the page's** (property 9), single-select included.
7. **Focus after a removal** goes to the chip that took the removed one's place (property 10), and **the announcement is the page's** (property 11).
8. **The drawing** (property 12): 32px tall, one line, the 48px targets, the input chip's 88px minimum, and forced colors.
9. **Motion** (property 16): the ripple, the state layers and the elevated chips' levels, under the reduced-motion multiplier. No corner moves.
10. **The shape from the variant sets** (property 13, Q1): 8px corners in every state, and `md.comp.chips` for the paddings alone.
11. **No link forms in this unit** (property 14, Q2): a later unit adds them.
12. **A remove-only input chip** (property 15, Q3): `removeonly` makes the primary button `inert`, and the remove button the chip's one stop.

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.assist-chip`, `md.comp.suggestion-chip` | `container.height`, `.shape`; `label-text.*` and its colour in each state; the leading icon's colour in each state and its size; `flat.outline.*`, `flat.focus.outline.color`, `flat.disabled.outline.*`; `elevated.container.*` and the elevations of each state; the state layers of hover, focus and pressed; `disabled.*`; `focus.indicator.*` | `dragged.*` (out of this unit); `elevated.container.shadow-color`, which the shared elevation reads as `md.sys.color.shadow` |
| `md.comp.filter-chip` | As above, for `unselected` and `selected`; `with-leading-icon.*.leading-icon.color`, which the checkmark draws too; `flat.selected.container.color`, `flat.selected.outline.width`; `elevated.selected.container.color`; `flat.disabled.selected.container.*` | `with-trailing-icon.*` and `dragged.*` (out of this unit) |
| `md.comp.input-chip` | As above, `unselected`; `with-trailing-icon.unselected.*.trailing-icon.color` and `.size` for the remove icon; `with-avatar.avatar.*` and `with-avatar.disabled.avatar.opacity` | `selected.*` and `dragged.*` (out of this unit) |
| `md.comp.chips` | The paddings of [Readings](#readings): `filter.padding.*`, `input.padding.*`, `with-leading-icon.padding.leading`, `input.with-avatar.padding.leading`, `with-trailing-icon.padding.trailing` | Its three `container.shape` tokens, `pressed.container.shape.motion`, `gap.horizontal`, and everything that a variant set gives (Q1 (a)) |

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- the space between an icon or the avatar and the label, 8px (_Specs_, each measurements table's _Padding between elements_ row), and between the label and the remove icon, 8px (figure `specs-12`);
- the space between chips, 8px, and between rows, 16px (_Guidelines_, _Suggestion chips_, _Placement_, and its figure `guidelines-49`);
- the input chip's minimum width, 88px, and the remove icon's 48×48px target (_Guidelines_, _Anatomy_, _Trailing icon_; _Specs_, the input chip's _Target size for close icon_ row);
- the 48px target of every chip (`repo:RD-95` property 2);

**Differences from the page:** none.

## Required properties and their witnesses

Every spec row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. Each row runs for every chip element it names. Rows name no engine, except the accessibility tree rows, which read Chromium's tree as `repo:RD-99`'s P11 does, and each such property is also held by a row on its mechanism in every engine.

| # | Property (`RD-154`) | Witness |
| --- | --- | --- |
| C1 | **The container** (12). 32px tall. Flat: `flat.outline.color` at `flat.outline.width` along the shape, no fill, level 0. Elevated: `elevated.container.color`, `elevated.container.elevation`'s shadow, no outline. The input chip is flat only. The corners are the variant set's `container.shape`, 8px on each corner, at rest, hovered, focused, pressed, selected and disabled, and no `border-radius` transition runs (Q1). | A spec row per element, flat and elevated, LTR, and per state for the corners. It fails with a pressed or a selected chip whose corners aren't 8px. |
| C2 | **The label** (12). `label-text.type` and `.color`, one line, centred in the block axis. In a set 100px wide, a long label ends with an ellipsis and the chip is no wider than the set. | A spec row per element; a spec row for the ellipsis. |
| C3 | **The paddings and the leading content** (4, 12). Without leading content, the assist, filter and suggestion chips' label starts and ends at the padding without an icon; the input chip's starts at 12px and its remove icon is 8px after the label and 8px from the end. With an `icon`, the 18px icon is at the padding with an icon, in its colour, and the label 8px after it. With an `avatar`, the 24px circular avatar is 4px from the start, and the label 8px after it. Each padding compares with its `md.comp.chips` token, and each space between elements with its literal (Q1). | A spec row per element and per leading content, LTR and RTL. It fails with the paddings swapped between the two cases. |
| C4 | **The states** (12). Hover, focus and pressed draw each set's state layer colour and opacity, over unselected and selected filter chips; an elevated chip's hover, focus and pressed levels; a flat chip's focus outline colour. | A spec row per state and element, after real pointer and key input. |
| C5 | **The focus indicator** (2, 12). `focus.indicator.color`, `.thickness` and `.outline.offset` along the chip's shape after a real Tab. In an input chip: along the chip's shape for the primary button, and around the 18px remove icon for the remove button; with `removeonly`, along the chip's shape for the remove button (C20). | A spec row per element; the input chip's two buttons. |
| C6 | **The selected filter chip** (2, 6, 12). `selected` draws `flat.selected.container.color`, no outline, `selected.label-text.color`, and a checkmark 18px wide in `with-leading-icon.selected.leading-icon.color` at the padding with an icon, with the label 8px after it. An `icon` slot's content isn't drawn while selected. Elevated: `elevated.selected.container.color` and its level. The button's `aria-pressed` is `true`, and `false` without `selected`. In Chromium's tree, a toggle button, pressed and not pressed, named by the label, with no node for the checkmark. | Spec rows, flat and elevated, with and without an `icon`, LTR and RTL; a browser row for `aria-pressed`; a Chromium tree row. It fails without the checkmark. |
| C7 | **Disabled** (3, 12). `disabled` disables the native buttons, and the chip draws the set's `disabled.*` label, icon, avatar and outline colours and opacities; an elevated chip's container at `elevated.disabled.container.*` and level 0; a selected filter chip's `flat.disabled.selected.container.*`. A real click and Enter fire no `click`, `input`, `change` or `remove`. | Spec rows per element; a browser row. |
| C8 | **Forced colors** (12). An elevated chip draws a 1px `CanvasText` edge along its shape; a flat chip keeps its outline; a selected filter chip is filled with `Highlight`, its label and checkmark `HighlightText`; a disabled chip is `GrayText`, and a selected disabled filter chip is filled with `GrayText`. | A spec row per case under the existing emulation command. Like the package's other forced-colors rows, it is skipped in WebKit, which Playwright doesn't emulate. |
| C9 | **The targets** (12). A press 7px above and 7px below a chip's box activates it. A press on the input chip 20px from the remove icon's centre toward the label, inside the 48×48 target and over the primary button, fires `remove` and no `click`. An input chip with a one-letter label is 88px wide. | Browser rows with real pointer input. The 88px row fails without the minimum. |
| C10 | **Activation** (2). A real click, Enter and Space on an assist, suggestion or filter chip, and on the input chip's primary button, fire one `click` at the host. On a filter chip, `input` then `change` follow it, and `selected` doesn't change. A `click` whose default a page listener prevents fires neither. `click()` on each chip's host gives listeners on the host and on the document what a real click on its button gives them: one `click` from an assist or suggestion chip, `click`, `input` and `change` from a filter chip, and one `click` and no `remove` from an input chip (2, as amended on `reviewer-1`). `click()` on a disabled input chip's host gives no `click`. The input chip's `click()` rows hold for a listener that the page adds to the host before the element is defined, as well as for one that it adds after (`recheck-1`). | Browser rows with real input; browser rows that call the host's `click()`. It fails with a filter chip that writes `selected`. The input chip's rows fail with a host listener that stops every `click` aimed at the host, with one that lets it through unchanged, and with one that adds the primary button's `click` without stopping the host's. |
| C11 | **Removal** (5). A real click on the remove button fires one `remove` at the host, which bubbles and isn't cancelable, and no `click` at the host. Enter and Space on the focused remove button do the same. Backspace and Delete on the focused primary button and on the focused remove button fire one `remove` each, and their keydown's default is prevented. After `remove`, the chip is still in the document. `removelabel` is the remove button's accessible name. In Chromium's tree, two buttons, named by the label and by `removelabel`. | Browser rows with real input; a Chromium tree row. It fails when the remove button's `click` reaches the host, and without Backspace's `preventDefault()`. |
| C12 | **The set's box and role** (7). The host has the role `toolbar` through its internals, and the page's `aria-label` names it. Chips are 8px apart inline and rows 16px apart, and chips wrap to a new row. A page's `flex-wrap: nowrap; overflow-x: auto` on the host gives one row that scrolls. In Chromium's tree, a toolbar named by the page with the chips' buttons below it. | A spec row for the gaps, LTR and RTL; a browser row for the role and the page's CSS; a Chromium tree row. |
| C13 | **The set's keyboard** (8). With page buttons before and after a set of a filter chip, an input chip, a disabled assist chip and a suggestion chip: Tab from the first page button reaches the filter chip, and the next Tab the page's second button. ArrowRight moves filter → input primary → input remove → suggestion → filter; ArrowLeft goes back the same way, landing on the input chip's remove button from the suggestion chip. In RTL the arrows are mirrored. Home and End reach the first and the last chip. ArrowUp and ArrowDown move nothing. Shift+Tab back into the set reaches the chip that had focus last. A chip with `hidden` is skipped. | Browser rows with real key presses. They fail with every chip a tab stop, and without the input chip's arrows. |
| C14 | **Chips outside a set** (8). Each chip's button is a tab stop, and an input chip's two buttons are two; ArrowRight and ArrowLeft move between an input chip's buttons. | A browser row with real key presses. |
| C15 | **Selection is the page's** (9). In a set of filter chips, the arrows fire no `input` or `change`, and Space and Enter fire them and change no `selected`. A page handler that unselects the others gives one selected chip at a time. | A browser row. It fails with selection that follows focus. |
| C16 | **Focus after a removal** (10). Backspace on a focused input chip whose page removes it in its `remove` handler: focus is on the next chip's first action. The same with the last chip: on the previous chip. The same with a removal in a `setTimeout` of 50 ms: the same chip. A removal in a `setTimeout` after a real Tab out of the set: focus stays on the page element. The only chip removed: focus is where the platform puts it. A `remove` that the page doesn't answer: focus stays on the chip. | Browser rows with real key presses, in every engine. The first row fails without the set's step, and the Tab row with a step that ignores where focus went. |
| C17 | **`hidden`** (7). A chip and a set with `hidden` aren't drawn and have no node in Chromium's tree. | `tests/core/hidden.browser.test.ts` lists the five elements. |
| C18 | **Reduced motion** (16). Under `prefers-reduced-motion: reduce`, an elevated chip's level change takes no time, and the ripple's scale and drift take none. | `tests/reduced-motion.browser.test.ts` lists the five elements; a browser row on an elevated chip's running transitions. |
| C19 | **A change of `selected` is at once** (16). After `selected` changes, the filter chip's width and colours are their final values in the next frame, and no animation runs on it but the ripple's. | A browser row. |
| C20 | **A remove-only input chip** (15, Q3). With `removeonly`: Tab from a page button before the chip reaches the remove button, and the next Tab the page button after it. In a set, the arrows stop on the chip once. The primary button never takes focus, and a real click on the label fires no `click`. A real click on the remove icon, Enter, Space, Backspace and Delete on the remove button fire one `remove` each. In Chromium's tree, the chip has one button, named by `removelabel`, and no node holds the label's text. A one-letter label's chip is narrower than 88px. Removing `removeonly` gives the two buttons back, as C11 and C13 read them. `click()` on the host gives listeners on the host and on the document no `click` and no `remove` (15, as amended on `reviewer-1`), a listener that the page adds to the host before the element is defined included (`recheck-1`). | Browser rows with real input; a Chromium tree row; C5's spec row for the focus indicator; a browser row that calls the host's `click()`. It fails without `inert` on the primary button. The `click()` row fails with a host `click` let through unchanged, and with one replaced by the remove button's activation. |

**Witnesses for the implementer's report, in Chromium:**

- the filter chip's `aria-pressed` removed: C6's browser row fails;
- the checkmark not drawn: C6's selected spec row fails;
- a filter chip that writes `selected` at its `click`: C10 fails;
- the remove button's `click` reaching the host: C11's click row fails;
- Backspace's `preventDefault()` removed: C11's Backspace row fails;
- the input chip's minimum width removed: C9's 88px row fails;
- every chip a tab stop in a set, the roving controller removed: C13's Tab row fails;
- the input chip's arrows removed: C13's remove-button row fails;
- the set's step after a removal removed: C16's first row fails;
- the step that moves focus whether or not focus left: C16's Tab row fails;
- the elevated chip's forced-colors edge removed: C8's elevated row fails;
- the 16px between rows replaced by 8px: C12's gap row fails;
- a pressed chip drawn with `md.comp.chips`'s 12px `unselected.container.shape`: C1's pressed row fails;
- `inert` removed from a remove-only chip's primary button: C20's Tab and tree rows fail;
- the input chip's host listener stopping every `click` aimed at the host, as at `b76d780e8`: C10's input chip `click()` row fails;
- that listener letting the `click` through unchanged: C10's disabled input chip `click()` row and C20's `click()` row fail;
- a remove-only chip's host `click` replaced by the remove button's activation: C20's `click()` row fails;
- the input chip's host listener in the bubble phase, `recheck-1`'s C1: C10's input chip `click()` row and C20's `click()` row fail for a listener added before the element is defined.

**Engines.** Focus at a removal, the targets' overlap, the arrows in right-to-left text and the accessibility tree differ between engines, so the unit asks for a feature proof. The feature proof reads Firefox's and WebKit's trees for C6, C11 and C12 with a probe.

## Visual rows

`tests/chip/chip.visual.browser.test.ts`, which adds baselines and changes none. The pull request opens with `record-baselines` once the rows are in.

- **V1:** an assist chip, flat, with an `icon`.
- **V2:** V1 elevated.
- **V3:** a suggestion chip, flat, without an icon.
- **V4:** a set of filter chips, one selected without an icon, one selected with an `icon`, one unselected.
- **V5:** V4 elevated.
- **V6:** an input chip with an avatar, and one without.
- **V7:** V6 with `dir="rtl"`.
- **V8:** a set that wraps to two rows, with the input chip's remove button focused by real arrow keys.
- **V9:** disabled chips: an assist chip, a selected filter chip, an input chip with an avatar.
- **V10:** V4 and V2 in forced colors, through the existing emulation command.

- **V11:** a set with a remove-only input chip whose remove button a real Tab focused, beside an input chip with a primary button.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The chips' packages registered from their `styles/tokens.ts` |
| spec | `tests/chip/chip.spec.browser.test.ts` | C1 to C8, C12's gaps |
| browser | `tests/chip/chip.browser.test.ts`, `chip-set.browser.test.ts` | C6's `aria-pressed`, C7 to C20 but C8 |
| visual | `tests/chip/chip.visual.browser.test.ts` | V1 to V11 |
| suites that list elements | `tests/axe.browser.test.ts` (a set of each chip, a selected filter chip and an input chip), `hidden.browser.test.ts`, `reduced-motion.browser.test.ts`, `traits-baseline.browser.test.ts`, `private-properties.browser.test.ts`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The five elements, as each suite lists the others |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

`src/chip/` gets one `.mdx` page and one `.stories.tsx` per chip element, and one for the set:

- which variant serves which purpose, from Material's _Variants_ table, and that chips aren't buttons: a final or a main action is a button;
- chips in a set, with the set named by the page, and a label before it, as Material's _Showing chip interactivity_ asks;
- a leading icon with `aria-hidden="true"` and an avatar with `alt=""`, which Material hides;
- `elevated` only on an image or a dynamic background;
- a filter set that the page keeps single-select in its `change` handler, and one page keeping every set the same kind;
- an input chip's `removelabel` in the page's language, the page removing the element at `remove`, focus moving to the next chip, and the page announcing the removal, with `document.ariaNotify` where the engine has it and a polite live region of the page's where it doesn't;
- `removeonly` for an input chip whose only action is removal, such as a tag in a form, with `removelabel` holding the label's text;
- a set that scrolls in one row, through the page's CSS on the host;
- a menu from a chip: a `click` listener that calls `showPopover({ source })` on an `mx-menu`, as `RD-125` property 4 has it;
- the 48px targets, and a scroll container's padding, as `RD-95` properties 5 and 6 ask each component page to say.

## Work

1. A probe, in the three engines, of what each engine fires when the page removes a focused element of a shadow tree from a set's slot: `focusout` and its `relatedTarget`, and the slot's `slotchange`. Its output goes in `checks/`, and C16's mechanism follows it.
2. `src/chip/`: a core shared by the four chips, the five elements, their templates and `styles/` (`tokens.ts` and the sheets). The shared core reuses the button family's shared styles (focus, press target, elevation, ripple) without `ButtonLike`'s `color`, `size` and `shape`, and without a button group's membership.
3. `files.json`, `package.json`'s exports through the usual build, `react.ts` and `preflight-restore.css`.
4. The rows above, the visual rows, and the documentation pages.
5. A report in this directory: the probe's readings, the witnesses' failing rows, the size reading, and `verify`'s state on the head.
6. `RD-154`'s status sentence once the pull request has its number.

How the set lands on an input chip's remove button, and how the input chip's host draws one container under two focus indicators, are the implementer's, inside the package and through `RD-126`'s receivers.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for each of the five entries, for `complete`, and for `complete` without them, by composition (`CONTRIBUTING.md` §15). The snackbar's reading on `material-x/snackbar-1` read `button/button` at 5853 B, `button/switch-button` at 6400 B and `button-group/connected-button-group` at 5638 B. A chip has one token set where a button has a colour's and a size's, and no group membership, so each chip's entry is expected to read near `mx-button`'s. A reading returns to the architect with the composition of the entry when a chip's entry is above 7 KB, the set's above 4.5 KB, or the five entries add more than 10 KB to `complete`.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than the Chromium tree rows and the forced-colors rows in WebKit;
- the probe shows an engine in which the set can't tell a removal of its focused chip from focus that left the set;
- landing on an input chip's remove button, or the input chip's arrows, needs a change to `@ydinjs/core`'s `useRovingTabindex`;
- an input chip's remove target can't take presses over the primary button's without changing the primary button's own target;
- the size reading crosses a limit of [Size](#size);
- `inert` doesn't take a remove-only chip's primary button out of focus, presses and the accessibility tree together, in an engine.

## The owner's questions

**Answered 2026-12-10 by the owner,** relayed by the coordinator: Q1 (a), Q2 (a) and Q3 (a). No question is open. `RD-154`'s amendment of that day records the answers, as its properties 13 to 15, and the decision governs where the options below differ from it. The chosen options' rows are in the table above: Q1's in C1, C3, C5 and C18, and Q3's as C20. Q2's later unit is the coordinator's to file as an issue.

### Q1 — Which token set draws the chips' shape?

The store's _Chips_ table carries five sets. The page's token module shows four of them, one per variant, and every figure, table and guideline of the page draws 8dp corners. The fifth, `md.comp.chips`, isn't on the page: it gives the paddings, which equal the figures', and a shape that no figure shows: 12px corners unselected, full corners selected, and 8px corners while pressed, moving on `md.sys.motion.spring.fast.spatial`. `repo:RD-90` property 1 makes a component's expressive sets the requirement, and the token the requirement where it differs from a redline; it doesn't say which of two sets of one table is the expressive one.

- **(a) Recommended, and chosen: the page's four sets, and `md.comp.chips` for the paddings alone.** 8px corners in every state, no corner motion, 8px between an icon and the label. The page, its four sets and its figures agree, and the paddings read from a token rather than a figure. `md.comp.chips` reads as a set that the site doesn't publish yet; a later unit adopts it once the page shows it.
  - _Rows:_ C1's corners are `container.shape` of each variant set, 8px on each corner, in every state; C3's paddings compare with `md.comp.chips`'s tokens. _Witness:_ a pressed chip with 12px corners fails C1.
- **(b) `md.comp.chips` wherever it gives a part,** and the four sets for the colours that it doesn't give. Unselected chips have 12px corners, a selected filter chip full corners, and a pressed chip 8px, with the corner moving as a spring that `RD-148` stops under reduced motion. Its `gap.horizontal`, 4px, is the space between an icon and the label. Every figure of the page differs.
  - _Rows:_ C1 per state, unselected, selected and pressed; C18 and a motion row for the morph on the spring's `linear()` easing (`repo:RD-107`). _Witness:_ the morph removed fails the pressed row.
- **(c) The page's four sets alone,** and the paddings as literals from the figures. The drawing is (a)'s, with five literals that a token gives.

### Q2 — Are the link forms in this unit?

Material's page has no link chip; Material Web's assist and suggestion chips take an `href`. `repo:RD-122` property 10 left the link forms of other elements to later units, and the site's v1 needs no chip (`repo:RD-110` property 6).

- **(a) Recommended, and chosen: no link forms in this unit.** A later unit adds `mx-link-assist-chip` and `mx-link-suggestion-chip` without breaking a page, as `RD-122` added the icon button's and the FAB's.
- **(b) `mx-link-assist-chip` and `mx-link-suggestion-chip` in this unit:** each drawn as its chip from a native `<a>`, with `href`, `target` and `disabled` as `mx-link-button` has them (`repo:RD-124`), the default and `icon` slots, and `elevated`. No filter or input link form: a link can't carry a toggle or a second action.
  - _Rows:_ each link form's C1 to C5 as its chip's; Enter follows the link and fires one `click`, Space doesn't activate it; without `href`, no link role and no tab stop; a disabled link form loses `href` and is `aria-disabled`; in a set, the arrows reach it. Two entries, and V-rows beside their chips.

### Q3 — Can an input chip have removal as its only action?

Material: _"If a chip only has a remove icon, the entire chip and icon are one focusable element"_, labelled _"Remove {chip content}"_. A page's tags in a form, for example, have nothing else to do. `RD-154` gives every input chip a primary button, whose `click` is the page's.

- **(a) Recommended, and chosen: a `removeonly` attribute.** The primary button is `inert`: it isn't focusable and has no node in the accessibility tree, and a press on it does nothing. The remove button is the chip's one focus stop and one arrow stop in a set, named by `removelabel`, and its focus indicator goes along the chip's shape, so that the whole chip reads as one focusable element. A press on the remove icon, Enter, Space, Backspace and Delete fire `remove`. The 88px minimum doesn't apply.
  - _Rows:_ Tab reaches the remove button alone; in a set, the arrows stop on it once; Chromium's tree has one button, named by `removelabel`, and the label's text is in no other node; the focus indicator along the chip's shape; a press on the label fires nothing. _Witness:_ `inert` removed fails the tree row and the Tab row.
- **(b) No remove-only form in this unit.** A page's input chip always has a primary button, which may do nothing. A later unit adds the attribute without breaking a page.

## Not read

- Material's videos: the filter chip's selection, the assist chip's confirmation, the input chip's Backspace, its expansion and its overflow in a text field. Playwright's engines weren't used for them. The selection's change at once follows from the page's text and figures alone.
- Whether `md.comp.chips` is published on another Material page or platform, such as Compose's chip tokens. Q1 rests on the web page and the store.
- How a screen reader announces a toolbar of toggle buttons, and a removal followed by a move of focus. No instrument of the repository reads an announcement.
- The engines' focus events at a removal from a slot, which the plan's first work item probes.
- The default theme's contrasts of the chips' labels and outlines.
