# Accessibility

Note: `[Docs]` tag is for those requirements that cannot be fixed and considered an appropriate limitation we have to mention in documentation when documentation is ready.

## Reduced motion (every element)

### Fulfilled requirements

- **Under `prefers-reduced-motion: reduce`, an element's motion takes no time, and its colour, opacity and presence keep theirs** ([`repo:RD-148`](../../.plan/decisions/RD-148.md)). The build writes a multiplier into each duration and delay that animates a change of position, size or shape, and one rule sets it to 0 under the preference: the document sheet's, on the document's root, which `useCore` adds to `document.adoptedStyleSheets` once, so every element inherits it, an element connected in a page's own listener of a change of the preference included ([`repo:RD-153`](../../.plan/decisions/RD-153.md)). That holds whatever `--md-*-duration` the page sets. A menu, and so the select's popup, keeps its fade, and its growth takes no time. The ripple reads the preference at each press: its spread takes no time, and its fade keeps its 150 ms.
- An infinite animation is its component's decision: the loading and progress indicators keep the motion that shows activity, as their sections say ([`repo:RD-84`](../../.plan/decisions/RD-84.md) property 4). Their own rules for it query the multiplier with `@container style(--_motion: 0)` (`repo:RD-153` property 4).
- `tests/reduced-motion.browser.test.ts` reads every element's computed durations and the animations that a press, a check, a hover, a focus and a sortable item's lift and key move start, with the preference and without it, in Chromium, Firefox and WebKit. `tests/reduced-motion-document.browser.test.ts` reads elements connected in a page's listener of the change, in a microtask after it and after it, new ones and ones connected again, in the three engines.

### Missing requirements

- Reduced motion isn't verified in Safari, whose driver can't emulate the preference (`repo:RD-12` property 4).
- An element moved into another document reads no multiplier there. A frame that imports material-x adopts its own sheet into its own document (`repo:RD-153` property 8). `[Docs]`
- A page that assigns `document.adoptedStyleSheets` without the sheets that it read from it drops material-x's sheet, and material-x's motion then ignores the preference until the page loads again (`repo:RD-153` property 8). `[Docs]`
- In an engine without style queries for custom properties, the loading and progress indicators keep their full animations under the preference. The multiplier still applies (`repo:RD-153` property 8). `[Docs]`
- WebKit can miss a change of the preference that comes just after it freed memory. The page, material-x's elements included, then keeps the old setting until WebKit computes the root's style again (`repo:RD-153` property 8). `[Docs]`
- A page's element that sets `--_motion` changes the motion of the elements below it. The name is private to the package, which doesn't guard it (`repo:RD-153` property 7).

## Forced colors (every element)

### Fulfilled requirements

- **Under `@media (forced-colors: active)`, the parts that an element draws itself take system colors** ([`repo:RD-123`](../../.plan/decisions/RD-123.md)): `CanvasText` for content and edges, `Canvas` for a surface over other content, and `GrayText` in a disabled element. `tests/forced-colors/forced-colors.spec.browser.test.ts` reads them in Chromium and Firefox.
- **A container that Material draws by a fill or a shadow keeps a 1px edge,** such as a filled button, a FAB, a card, a menu or a dialog, because forced colors remove both. A text button, a standard icon button, a list item, the navigation bar and the top app bar have none.
- **A checked or selected element is filled with `Highlight`, under content in `HighlightText`.** When it is disabled, the fill is `GrayText` and the content `Canvas`. These are the switch, the checkbox, the switch buttons, the interactive list items, the option and the filter chip, and the indicator of the navigation item, which can't be disabled.
- **Content that the page puts on such a fill and doesn't color takes the fill's content color** ([`repo:RD-127`](../../.plan/decisions/RD-127.md)). An avatar in a list item is a `Canvas` surface with its content in `CanvasText`, and an image or a video keeps its own colors. A list item's `actions` slot is for controls, which draw themselves.
- **Content that the page colors keeps the page's colors on the fill,** whether the element became selected or was built so (`repo:RD-127` property 3, [`repo:RD-299`](../../.plan/decisions/RD-299.md)).
- **An error is a dashed edge,** in the text fields, the select and the checkbox.

### Missing requirements

- **A page that colors content of an element that can be checked or selected gives that content `color: inherit` under `@media (forced-colors: active)`.** An `<svg>` that the page colors with `fill` also needs `fill: currentcolor`, because `color` alone changes nothing there. Text on a background of the page's also needs `background: none`. The content then has the color of its place, selected or not. Without this, its contrast with the fill isn't guaranteed. `[Docs]`
- Forced colors weren't read in Safari or with a contrast theme of Windows.

## Press target (every element)

### Fulfilled requirements

- **The controls below take presses in an area of at least 48px in each axis where they are drawn smaller,** and the area changes neither their layout nor their look ([`repo:RD-95`](../../.plan/decisions/RD-95.md); `src/core/styles/press-target/press-target.styles.css`; `tests/press-target.browser.test.ts`). They are the buttons at `xsmall` and `small`, the split button's two parts at these sizes, the checkbox, the radio, the switch, the slider at `xsmall` and `small`, the filter chip and the input chip's two buttons.
- In a connected button group, the area reaches past a button only above and below it, because the buttons stand 2px apart.

### Missing requirements

- **Menu items, options and list items have no such area,** because they stand edge to edge (`repo:RD-95` property 1).
- **The page leaves room around a small control.** A container that clips its overflow also clips the area, and where another element is painted over it, that element takes the press. `[Docs]`

## Badge

### Fulfilled requirements

- `mx-badge` has no role and no tab stop. Its text is read where it stands in its container's name, after the destination, as in "Inbox 3" (`src/badge/badge.ts`, `src/badge/badge.tpl.html`, [`repo:RD-98`](../../.plan/decisions/RD-98.md); `tests/badge/badge.browser.test.ts`).
- `label` replaces the badge's text for assistive technology, as in "3 unread", and the text isn't read then.
- In forced colors, the badge keeps an edge, because its fill is removed (`src/badge/styles/main.styles.css`).

### Missing requirements

- **A small badge without `label` announces nothing.** The page gives the text in its own language. `[Docs]`

## Bottom Sheet

### Fulfilled requirements

- `mx-bottom-sheet` renders a native `<dialog>`, whose role is `dialog`. The host's `aria-label` names it, or an `aria-labelledby` that references a slotted element. The modal sheet makes the page outside it inert, and the standard sheet leaves the page interactive (`src/bottom-sheet/bottom-sheet.ts`, `src/bottom-sheet/bottom-sheet.tpl.html`, [`repo:RD-197`](../../.plan/decisions/RD-197.md); `tests/bottom-sheet/bottom-sheet.browser.test.ts`).
- Opening focuses a slotted element with `autofocus`, else the first slotted element that takes focus, else the dialog. `show({ initial: true })`, for a sheet that is open from the page's load, moves no focus. At the close, and not at the end of the motion, focus returns to the element that had it when the sheet opened.
- The drag handle is a native `<button>`, named by `handlelabel`, and the first of the sheet's controls in the Tab order. Firefox and Safari's engine stop at the dialog itself before it, which shows their focus ring, in forced colors too.
- The handle is 48px tall. `Enter`, `Space` or a press changes the sheet's height as a drag does, so no height needs a drag.
- From the close on, nothing in the sheet is in the accessibility tree or takes focus, also while the sheet slides out (`src/core/utils/useDialogLayer.ts`; `tests/bottom-sheet/bottom-sheet-motion.browser.test.ts`).
- Under reduced motion, the slide and the change of height take no time, and the scrim's fade keeps its time.
- In forced colors, the container has an edge (`src/bottom-sheet/styles/main.styles.css`; `tests/bottom-sheet/bottom-sheet.spec.browser.test.ts`).

### Missing requirements

- **The page names the sheet,** and gives `handlelabel` with `handle`. Without `handlelabel`, the handle has no name. `[Docs]`
- **An `aria-describedby` on the host doesn't reach the dialog.** `[Docs]`
- **The initial focus doesn't look inside a slotted element,** not for `autofocus` either. The page focuses a field of a slotted form itself, after it opens the sheet. `[Docs]`
- **A long text in which nothing takes focus needs `tabindex="0"`,** which the page sets. Tab doesn't stop at a scroller in Safari's engine, so the keyboard doesn't reach the text there without it. `[Docs]`
- **A page that removes the open sheet closes it first,** so that focus returns. `[Docs]`
- **The browser can close the modal sheet on an Escape whose `cancel` the page can't prevent.** `[Docs]`
- Before Safari 27.3, Escape in an open menu or select closes the modal sheet around it too, and a click on the scrim doesn't close the sheet ([#787](https://github.com/ausginer/material-x/issues/787)). `[Docs]`
- The handle doesn't announce which height the sheet has. `[Docs]`

## Button

### Fulfilled requirements

- `mx-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` render a native `<button>` as `.host`, so keyboard activation, `disabled` and removal from the tab order are built in (`src/button/button.tpl.html`, `src/button/icon-button.tpl.html`, `src/button/switch-button.tpl.html`, `src/button/switch-icon-button.tpl.html`). `mx-link-button` and `mx-link-icon-button` render a native `<a>` as `.host`, which is a link and a tab stop only with `href` (`src/button/link-button.tpl.html`, `src/button/link-icon-button.tpl.html`).
- A button is disabled when its own `disabled`, its group's or a `<fieldset>`'s is set. One function in `useButtonBehavior` reads them all and sets the internal button's native `disabled`, so native `disabled` behavior is preserved on the button-based variants (`src/button/ButtonCore.ts`).
- The host's `aria-*` attributes, `aria-label` among them, are copied to the internal `<button>` or `<a>` by `useARIA`, except `aria-labelledby` and `aria-describedby`, whose ids don't resolve in a shadow tree. For those, `useARIAReferences` gives the internal control the host's `ariaLabelledByElements` and `ariaDescribedByElements` on each connect and each change, whether the page sets them by the attribute's ids or by the property. A name or a description by reference then reaches the node that takes focus (`packages/core/src/controllers/useARIA.ts` with `withoutReferences`, and `src/core/utils/useARIAReferences.ts`, both called from `src/button/ButtonCore.ts`; `tests/core/utils/useARIAReferences.browser.test.ts`; #693's [report](../../.plan/aria-relations-1/aria-relations-report.md)). Every native container of the package that is a `<button>` or an `<a>` does the same, and the input chip does it for one of its two buttons, as the Chips section says.
- While `mx-link-button` or `mx-link-icon-button` is disabled, by its own `disabled` or its group's, its anchor has no `href` and no `tabindex`, so it can't take focus, and a click on it does nothing. It keeps the `link` role, and has its own `aria-disabled="true"`. A host's `aria-disabled` comes first, through `useARIA` (`useDisableableLinkable` in `packages/core/src/traits/linkable.ts`, passed to `useButtonBehavior` from `src/button/link-button.ts` and `src/button/link-icon-button.ts`).
- A visible focus indicator is drawn on `.host:focus-visible` with the focus-indicator tokens (`src/core/styles/focus/focus.styles.css`, `src/button/styles/default/main.styles.css`).
- The switch variants' `.host` is a `<button type="button" role="switch">`. Its accessible name comes from its content, so `<mx-switch-button>Enabled</mx-switch-button>` is named _"Enabled"_. `aria-checked` is `"false"` from the first render and follows the host's `checked`, unless the host has an `aria-checked`, which comes first (`src/button/SwitchCore.ts`, `packages/core/src/controllers/useARIA.ts`).
- The switch variants are controlled, as `mx-checkbox` and `mx-radio` are. `Space`, `Enter`, a pointer click and a `<label>` that names the host fire `click`, then `input`, then `change`, and change no state. The `checked` custom state and the button's own `aria-checked` follow the host's `checked`, so assistive technology announces the state that the switch draws, unless the consumer gives the host an `aria-checked`. The form value follows `checked` and the switch's own `value`. The consumer sets `checked`, or sets the `value` of the button group that holds the switch, and the group sets `checked` from it (`src/button/SwitchCore.ts`). An application that wants the switch to toggle sets `checked` in a `change` handler, or the group's `value` when the group has one.
- The switch variants' `error` gives `.host` `aria-invalid="true"` and `required` gives it `aria-required="true"`. `useValidatable` sets them as the button's own values, so neither state reaches a second node. A host's `aria-invalid` or `aria-required` comes first, through `useARIA`. Chromium's accessibility tree reports the button as invalid (`packages/core/src/traits/validatable.ts`, called from `src/button/SwitchCore.ts`; `tests/validatable.browser.test.ts`).

### Missing requirements

- **An `aria-label` on the host also names the host's own node,** so some assistive technology may meet the name twice ([#148](https://github.com/ausginer/material-x/issues/148)). It is so for every component of the package that copies the attribute to an element of its shadow tree, `mx-tabs` included. `[Docs]`
- **A page that colors the content of an `mx-link-button` does it inside `@media (forced-colors: none)`.** Otherwise Chromium's forced colors draw that content of a disabled link button as plain text, and not in `GrayText` ([`repo:RD-267`](../../.plan/decisions/RD-267.md)). `[Docs]`

## Button Group

### Fulfilled requirements

- `mx-button-group` and `mx-connected-button-group` set `role="group"` on the host, providing an accessible grouping for contained controls (`src/button-group/button-group.ts`, `src/button-group/connected-button-group.ts`).
- The group finds its buttons among the elements assigned to its slot, and gives each its `color`, `size`, `shape`, `disabled` and `value`. A button's own `color`, `size` and `shape` come first. A button in a disabled group is disabled, so it takes no focus and no activation (`src/button-group/ButtonGroupCore.ts`, `src/button/hooks/useGroupMember.ts`).
- `mx-connected-button-group` implements roving tabindex with Arrow/Home/End navigation across enabled buttons to support segmented control keyboard interaction (`src/button-group/connected-button-group.ts`).

### Missing requirements

- **The page names the group,** with `aria-label` or `aria-labelledby` on the host. Without either, the group has no name. `[Docs]`

## Card

### Fulfilled requirements

- `mx-card` is a static container. It has no role, adds no tab stop and handles no activation. A `role`, an `aria-*` attribute or a `tabindex` that the page sets on it stands, so a card with `role="article"` and an `aria-label` is a named article (`src/card/card.ts`; `tests/card/card.browser.test.ts`).
- A heading, a link or a button in `mx-card` keeps its own role, name and place in the tab order.
- `mx-link-card` renders a native `<a>` and `mx-button-card` a native `<button type="button">` as `.host`. The whole card is one target and one tab stop. Enter follows the link card, and Enter or Space activates the button card (`src/card/link-card.tpl.html`, `src/card/button-card.tpl.html`; `tests/card/link-card.browser.test.ts`, `tests/card/button-card.browser.test.ts`).
- An interactive card's name is its content's text. The host's `aria-*` attributes reach the `<a>` or the `<button>`, as in the Button section, so an `aria-label` on the host replaces the name (`src/card/InteractiveCardCore.ts`; `tests/card/interactive-card.behavior.ts`).
- Content with `inert` in an interactive card is no tab stop and no part of the card's name, and a click on it activates the card.
- The interactive cards' focus indicator is drawn outside the container on `.host:focus-visible` (`src/card/styles/interactive/main.styles.css`).
- In forced colors, the filled and the elevated `mx-card` draw an outline, because their fill and elevation are replaced (`src/card/styles/default/main.styles.css`; `tests/forced-colors/forced-colors.spec.browser.test.ts`).

### Missing requirements

- An interactive card doesn't check its content. A button, a link or another control in it needs `inert`, which the page sets. `aria-hidden` doesn't replace it: the control stays a tab stop. `[Docs]`
- A link card without `href` has no link role and is no tab stop, as an `<a>` without `href`. `[Docs]`
- Whether an `mx-card` that scrolls its content is a tab stop is the browser's choice: it is in Firefox, in Chromium only when Tab reaches nothing inside it, and not in WebKit. With `tabindex="0"`, a role and a name, it is a named tab stop in each. `[Docs]`

## Carousel

### Fulfilled requirements

- `mx-carousel` has the `list` role and each item the `listitem` role, through their internals. `mx-carousel-button-item` renders a native `<button>` and `mx-carousel-link-item` a native `<a>` as `.host`, named by the item's content and label, also when the label has faded in a small item (`src/carousel/carousel.ts`, `src/carousel/CarouselItemCore.ts`, [`repo:RD-222`](../../.plan/decisions/RD-222.md); `tests/carousel/carousel-focus.browser.test.ts`).
- The items that take focus are one tab stop. `ArrowLeft` and `ArrowRight` move between them, mirrored in right-to-left text, and stop at the ends, and `Home` and `End` reach the first and the last. In `full-screen`, `ArrowUp` and `ArrowDown` move instead. A plain, disabled or hidden item is skipped (`src/carousel/hooks/useItemFocus.ts`).
- The item that the keyboard focuses is brought to the large width. A press moves nothing.
- With no item that takes focus, the carousel is the tab stop, by a default `tabindex` that the page's own replaces, and the browser's keys scroll it.
- Under reduced motion, every item keeps the large width, and a change of the items or a press moves nothing (`tests/carousel/carousel-layout.browser.test.ts`, `tests/carousel/carousel-press.browser.test.ts`).
- In forced colors, each item has an edge, in `GrayText` when it is disabled (`src/carousel/styles/item/main.styles.css`; `tests/carousel/carousel.spec.browser.test.ts`).

### Missing requirements

- **The page names the carousel,** with `aria-label` or `aria-labelledby`. `[Docs]`
- **The page gives buttons for the previous and the next item,** for a visitor who can't scroll the carousel. `[Docs]`
- **A page that removes the focused item moves the focus first.** The carousel moves it nowhere. `[Docs]`
- In Firefox, the carousel is a tab stop before its items, as every scroll container is there. `[Docs]`
- **A page that colors the content of an `mx-carousel-link-item` does it inside `@media (forced-colors: none)`.** Otherwise Chromium's forced colors draw that content of a disabled item as plain text, and not in `GrayText` ([`repo:RD-267`](../../.plan/decisions/RD-267.md)). `[Docs]`

## Checkbox

### Fulfilled requirements

- The element is the checkbox: its internals carry the `checkbox` role, the checked state, the disabled state, `error` as invalid and `required`, so a `<label for>`, a wrapping `<label>`, `aria-label` and `aria-labelledby` on the element name one node (`src/checkbox/checkbox.ts`, `src/core/elements/CheckableCore.ts`; `tests/core/elements/CheckableCore-a11y.browser.test.ts`, [`repo:RD-133`](../../.plan/decisions/RD-133.md)).
- `indeterminate` is announced as mixed, whatever `checked` is.
- The element takes focus itself, by `tabindex="0"` unless the page sets one, and draws its focus indicator on `:host(:focus-visible)`. `Space` activates it, and no other key does. It takes presses in a target of 48 px.
- It is controlled: activation fires `click`, then `input`, then `change`, and changes no state, so assistive technology announces the state that the page sets.
- It is form-associated and submits `value` under `name` when checked. `indeterminate` doesn't change what it submits.

### Missing requirements

- `required` announces the checkbox as required and doesn't block submission, because validation is the page's, through `setCustomValidity`. `[Docs]`

## Chips

### Fulfilled requirements

- `mx-filter-chip` renders a native `<button>` as `.host`, named by the label in the default slot (`src/chip/filter-chip.ts`, `src/chip/filter-chip.tpl.html`, [`repo:RD-154`](../../.plan/decisions/RD-154.md); `tests/chip/chip.browser.test.ts`).
- `mx-filter-chip` is a toggle button: `aria-pressed` follows `selected`. It is controlled: activation fires `click`, then `input`, then `change`, and changes no state. Its checkmark isn't exposed (`src/chip/filter-chip.ts`).
- `mx-input-chip` has two native `<button>`s: the primary button, named by the label, and the remove button, named by `removelabel`. Each draws its own focus indicator. A press on the remove button, or `Backspace` or `Delete` on either button, fires `remove`. With `removeonly`, the remove button is the only one that is exposed and takes focus (`src/chip/input-chip.ts`, `src/chip/input-chip.tpl.html`).
- `mx-chip-set` has the `toolbar` role through its internals and is one tab stop. `ArrowLeft` and `ArrowRight` move through its chips' buttons, mirrored in right-to-left text, and wrap, and `Home` and `End` reach the first and the last chip. A disabled or hidden chip is skipped. Moving focus selects nothing. Another element in the set, such as an `mx-button`, is no item of it: a button is a tab stop of its own, which the arrow keys pass by (`src/chip/chip-set.ts`, [`repo:RD-287`](../../.plan/decisions/RD-287.md) property 2; `tests/chip/chip-set.browser.test.ts`).
- When the page answers `remove` by removing the chip that has focus, the set focuses the next chip that can take focus, or the previous one after the last (`src/chip/hooks/useRemovedFocus.ts`).
- `disabled` sets the native `disabled` of the chip's buttons.
- A name or a description that the page gives a chip, by `aria-label`, `aria-labelledby` or `aria-describedby` or by the two element properties, reaches the chip's button, as in the Button section. So does the text of a tooltip around it. In an input chip, that is the primary button, and the remove button has none of them. With `removeonly`, the description is the remove button's, and `removelabel` alone names it (`src/chip/filter-chip.ts`, `src/chip/hooks/useButtonARIA.ts`, `src/core/utils/useARIAReferences.ts`; `tests/core/utils/useARIAReferences.browser.test.ts`, `tests/chip/chip.browser.test.ts`).

### Missing requirements

- **The page names the set,** with `aria-label` or `aria-labelledby`. `[Docs]`
- **An input chip needs `removelabel`.** Without it, the remove button has no name. `[Docs]`
- **The page removes a chip and announces the removal.** The chip only fires `remove`. `[Docs]`
- A leading icon other than an `mx-icon` and an avatar are part of the chip's name, unless the page gives them `aria-hidden="true"` or `alt=""`. `[Docs]`

## Date Pickers

### Fulfilled requirements

- `mx-modal-date-picker` renders a native modal `<dialog>`, named by the text in its `label` slot, so the page outside it is inert (`src/date-picker/modal-date-picker.ts`, `src/date-picker/modal-date-picker.tpl.html`, [`repo:RD-218`](../../.plan/decisions/RD-218.md); `tests/date-picker/modal-date-picker.browser.test.ts`).
- Opening focuses the selected day, else today, else the nearest day that the calendar has. With `mode="input"`, it focuses the text field. Closing returns focus to the element that had it.
- Escape requests the close. The host fires `cancel`, which the page can prevent, then `close`. From the close on, nothing in the dialog takes focus or a press, also while the dialog fades out (`src/core/utils/useDialogLayer.ts`).
- The shown month is a `grid` named by its month and year, and the months beside it are inert. Each weekday is a column header with its full name, and each day's name is its full date. The selected day has `aria-selected`, and today has `aria-current="date"`. A day that can't be chosen is `aria-disabled` and still takes focus, so that a screen reader finds it (`src/date-picker/hooks/useMonthGrid.ts`; `tests/date-picker/modal-date-picker-calendar.browser.test.ts`).
- The days are one tab stop. The arrow keys move by a day and by a week, mirrored in right-to-left text, `Home` and `End` go to the ends of the week, and `PageUp` and `PageDown` move by a month, and with `Shift` by a year. `Enter` and `Space` select a day, and `Enter` on the selected day confirms it.
- `Shift+Y` or the button with the month's name opens the years, a `listbox` with one tab stop (`src/date-picker/hooks/useYearList.ts`).
- The buttons for the previous and the next month are named by the month that they go to.
- The text field is a way to give the date without the calendar. The dialog's label names it, and the format of a typed date, such as `MM/DD/YYYY`, describes it. `Enter` in it confirms. A text that gives no date that can be chosen keeps the dialog open and focuses the field, which is then invalid, and the text in the `error` slot is an `alert` (`src/date-picker/hooks/useDateInput.ts`).
- The names, the digits, the format and the calendar are those of the closest `lang` attribute (`src/date-picker/getLanguage.ts`, `src/date-picker/getDateLocale.ts`).
- Under reduced motion, the month changes at once, and the dialog's fade keeps its time (`src/date-picker/hooks/useScrollPool.ts`).
- In forced colors, the dialog has an edge, which gives way to the browser's focus ring while the dialog has the keyboard's focus. The selected day is filled with `Highlight`, and a disabled day is drawn in `GrayText` (`src/date-picker/styles/main.styles.css`, `src/date-picker/styles/month.styles.css`; `tests/date-picker/modal-date-picker.spec.browser.test.ts`).

### Missing requirements

- **The page gives every text.** The `label` slot names the dialog, and `inputlabel` and `pickerlabel` name the button that switches between the calendar and the text field. Without them, the dialog and the button have no name. The `empty`, `confirm`, `cancel` and `error` slots have no text of their own either. `[Docs]`
- **`aria-label`, `aria-labelledby` and `aria-describedby` on the host don't reach the dialog.** `[Docs]`
- **The page says which dates can be chosen.** A disabled day is drawn at 38% of its color, so its contrast is low. `[Docs]`
- **A page that removes the open picker calls `close()` first,** so that focus returns. A picker that `moveBefore()` moves stays open where the browser keeps it modal, as Chrome does. `[Docs]`
- **The browser can close the dialog on an Escape whose `cancel` the page can't prevent.** `[Docs]`
- An assistive technology that scrolls the months by more than half a month in one step doesn't change the month. The two buttons, `PageUp` and `PageDown` do (`repo:RD-218`, _Known limits_).
- The picker wasn't read in Safari or with a screen reader.

## Dialog

### Fulfilled requirements

- `mx-dialog` renders a native modal `<dialog>`, so the page outside it is inert, and Tab never reaches the page's elements. With `alert`, its role is `alertdialog`, and its content describes it (`src/dialog/dialog.ts`, `src/dialog/dialog.tpl.html`, [`repo:RD-151`](../../.plan/decisions/RD-151.md); `tests/dialog/dialog.browser.test.ts`).
- The slotted headline names the dialog and keeps its heading role. An `aria-label` on the host names it instead.
- Opening focuses a slotted element with `autofocus`, else the first slotted element that takes focus, else the dialog. Closing returns focus to the element that had it.
- Escape requests the close. The host fires `cancel`, which the page can prevent, then `close`.
- In forced colors, the basic dialog has an edge, which gives way to the browser's focus ring while the dialog has the keyboard's focus (`src/dialog/styles/main.styles.css`; `tests/dialog/dialog.spec.browser.test.ts`).

### Missing requirements

- **A dialog without a headline needs an `aria-label`** on the host. `[Docs]`
- **`aria-labelledby` and `aria-describedby` on the host don't reach the dialog** (`repo:RD-151` property 12). `[Docs]`
- **The initial focus doesn't look inside a slotted element,** not for `autofocus` either. The page focuses a field of a slotted form itself, after `showModal()`. `[Docs]`
- **A long text in which nothing takes focus needs `tabindex="0"`,** which the page sets. Tab doesn't stop at a scroller in Safari's engine, so the keyboard doesn't reach the text there without it. `[Docs]`
- **A dialog that the page moves or removes while it is open closes, and focus may not return to the element that had it.** A page that needs the focus back calls `close()` first. A dialog that `moveBefore()` moves stays open where the browser keeps it modal, as Chrome does (`src/core/utils/useDialogLayer.ts`). `[Docs]`
- **The browser can close the dialog on an Escape whose `cancel` the page can't prevent.** `[Docs]`
- Before Safari 27.3, Escape in an open menu or select closes the dialog around it too, and a click on the scrim doesn't close a dialog with `closedby="any"` ([#787](https://github.com/ausginer/material-x/issues/787)). `[Docs]`
- axe reports an alert dialog as unnamed, because it doesn't read the headline through the slot. Chromium's own tree has the name (`tests/axe.browser.test.ts`).

## Divider

### Fulfilled requirements

- `mx-divider` is decorative: its internals carry the role `none`, so it has no node in the accessibility tree and no tab stop, also between the items of an `mx-list` (`src/divider/divider.ts`; `tests/divider/divider.browser.test.ts`).
- A `role="separator"` that the page sets stands, and the separator's orientation follows `orientation`. An `aria-orientation` that the page sets comes first.
- In forced colors, the line is drawn in `CanvasText`.

### Missing requirements

- **The page sets `role="separator"`** on a divider that should be announced. An `aria-label` on a decorative divider makes it a node. `[Docs]`

## FAB

### Fulfilled requirements

- `mx-fab` renders a native `<button>` as `.host`, so Enter/Space activation and button semantics are handled by the browser (`src/fab/fab.tpl.html`). `mx-link-fab` renders a native `<a>` as `.host`, which is a link and a tab stop only with `href` (`src/fab/link-fab.tpl.html`).
- The label in the default slot names the FAB in each form, also while `extended` hides it, when the page gives no other name (`src/fab/FABCore.ts`; `tests/fab/fab-label.browser.test.ts`).
- `disabled`, `mx-fab`'s own or a `<fieldset>`'s, sets the internal `<button>`'s native `disabled`, so a disabled FAB takes no focus and no activation (`src/fab/fab.ts`). `mx-link-fab` has no `disabled`.
- The host's `aria-label` is copied to the internal `<button>` or `<a>`, so a FAB with nothing in its default slot is named by `aria-label` on the host. The host's `aria-labelledby` and `aria-describedby` reach it as the elements of `ariaLabelledByElements` and `ariaDescribedByElements`, as in the Button section (`src/fab/FABCore.ts`, `packages/core/src/controllers/useARIA.ts`, `src/core/utils/useARIAReferences.ts`).
- Focus indicator styles are provided via the shared focus tokens and `:focus-visible` rules applied to `.host` (`src/core/styles/focus/focus.styles.css`, `src/fab/fab.ts`).
- The internal button explicitly sets `type="button"`, preventing accidental form submission (`src/fab/fab.tpl.html`).

### Missing requirements

- **A FAB with nothing in its default slot needs an `aria-label`.** Without it, only an `aria-labelledby` on the host, or an icon that has a name, such as an `mx-icon` with `role="img"` and `aria-label`, names the FAB. `[Docs]`

## FAB menu

### Fulfilled requirements

- The FAB is one button, which turns into the close button while the FAB menu is open. Its `aria-expanded` says whether it is. It takes the host's `aria-label`, `aria-labelledby` and `aria-describedby`, and a tooltip's text (`src/fab-menu/fab-menu.ts`, `src/fab-menu/fab-menu.tpl.html`, [`repo:RD-196`](../../.plan/decisions/RD-196.md); `tests/fab-menu/fab-menu-a11y.browser.test.ts`).
- Each `mx-fab-menu-item` renders a native `<button>` as `.host`, named by its label (`src/fab-menu/fab-menu-item.ts`).
- Opening keeps focus on the FAB. `Tab` then goes through the items from the top, and an item that takes focus from the keyboard is scrolled clear of the button. No arrow key moves focus (`src/fab-menu/hooks/useRevealedFocus.ts`; `tests/fab-menu/fab-menu.browser.test.ts`).
- A press on the FAB, `Escape`, a press outside, `Tab` out of the FAB menu and an item's activation close it. An item with `keepopen` leaves it open. Focus that was in an item returns to the FAB at once, and no closing item takes focus or is in the accessibility tree. The FAB menu closes before the page's listeners on the item run, so focus returns to the FAB after a modal dialog that such a listener opens ([`repo:RD-280`](../../.plan/decisions/RD-280.md)).
- Under `prefers-reduced-motion: reduce`, the opening and the closing fade and move nothing.
- In forced colors, each item has an edge (`src/fab-menu/styles/item/main.styles.css`; `tests/fab-menu/fab-menu.visual.browser.test.ts`).

### Missing requirements

- **The page names the FAB menu,** with `aria-label` or `aria-labelledby`. `[Docs]`
- **A page that opens a dialog in another way while focus is in an item,** or in the `click` listener of an item with `keepopen`, calls `focus()` on the FAB menu at the dialog's `close` event. Otherwise focus is lost after the dialog (`repo:RD-280` property 7). `[Docs]`

## Icon

### Fulfilled requirements

- `mx-icon`'s slot is `aria-hidden`, so a glyph's name, a text or an SVG in it is part of no accessible name (`src/icon/icon.ts`, [`repo:RD-59`](../../.plan/decisions/RD-59.md); `tests/icon/icon.browser.test.ts`).
- An icon with a meaning takes `role="img"` and `aria-label` from the page, and its label is then part of the name of the control that holds it.

### Missing requirements

- **A control that shows only an icon needs a name from the page:** an `aria-label` on the control, or an icon with a meaning. `[Docs]`

## List

### Accessibility test notes

- `mx-list` exposes `role="list"` through `ElementInternals` (`src/list/list.ts`).
- Each item's host is its `listitem`, through `ElementInternals`, and has a box (`src/list/ListItemCore.ts`). No template carries a `role`, and the host's `role` attribute stays the consumer's.
- The host has a box because WebKit parents an item's shadow content by its box and its slotted light-DOM nodes by the DOM: past a `display: contents` host, the button, the link or the label text ends up outside its `listitem`. With a box, each item's content, control and slotted nodes are inside its `listitem` in Chromium, Firefox and WebKit.
- `mx-list-item` has no inner element: its shadow root holds the slots and their `.content` wrapper directly, and its host is its box (`src/list/styles/item/static-box.styles.css`). `mx-list-button-item` and `mx-list-link-item` wrap their `<button>` or `<a>` `.host`, which keeps its own role, name and focus. Their shadow roots delegate focus, which reaches the control through a box host in every engine.
- A consumer's `tabindex` on an `mx-list-item` host makes the host a tab stop, as on any element with a box, and the item doesn't suppress it. Its accessible node is its `listitem`, with no node of its own.
- In `mx-sortable-list`, a handle-less `mx-list-item` takes focus on its host, which is its `listitem`: the item writes `tabindex="0"` and the arrow-key description there where the consumer hasn't set them, and when it gains a handle or leaves the list it removes only the values that are still its own: a value anyone else writes or removes, at any time, is the consumer's (`src/list/hooks/useSortable.ts`). Its focus indicator draws on `:host(:focus-visible)`. The focused item is announced with its role and has no node of its own around it. `.plan/list-sortable-1/checks/list-a11y-roles.txt` reads Chromium's tree with the focused item.
- A drag lifts the item's host into the top layer, so the list keeps no gap for it.
- `tests/list/list-roles.browser.test.ts` checks the structure in every engine of the gate, and Chromium's own accessibility tree through CDP: one `listitem` per item, below the list, with each button and link inside its item and keeping its role and name. Firefox's and WebKit's trees were read with the probe in `.plan/list-roles-1/probes/list-roles.ts`.
- Interactive items keep their native control semantics: `mx-list-button-item` is operable and exposed as a button, and `mx-list-link-item` is exposed as a link, and is removed from the tab order when disabled (`src/list/list-button-item.ts`, `src/list/list-link-item.ts`). A selected item's control has the own `aria-current`, `"true"` on a button and `"page"` on a link, unless the host has an `aria-current`, which comes first (`src/list/ListInteractiveItemCore.ts`; `tests/list/list-item-selected.browser.test.ts`).

### Missing requirements

- The trees were read in Playwright's builds of Chromium, Firefox and WebKit, not in Safari or with a screen reader.

## Loading Indicator

### Fulfilled requirements

- `mx-loading-indicator` is a `progressbar` with no value, through `ElementInternals`: `ariaValueNow`, `ariaValueMin` and `ariaValueMax` are `null` (`src/loading-indicator/loading-indicator.ts`).
- It has no name of its own. The consumer names it with `aria-label` or `aria-labelledby` on the host, as its JSDoc and `src/loading-indicator/loading-indicator.mdx` say ([`repo:RD-84`](../../.plan/decisions/RD-84.md) property 2).
- It isn't a live region and doesn't set `aria-busy`. The region that is loading carries `aria-busy`, which the component page shows.
- It adds no tab stop.
- Under `prefers-reduced-motion: reduce`, the shape stops morphing and pulsing, and only turns slowly, which still shows activity.
- `tests/loading-indicator/loading-indicator-a11y.browser.test.ts` reads the role and the missing values through the internals in every engine of the gate, and Chromium's own tree through CDP: one `progressbar` node, named by `aria-label` and by `aria-labelledby`.

### Missing requirements

- **No automated check reports an unnamed indicator.** axe's `aria-progressbar-name` doesn't see a role set through `ElementInternals`, so the component page's instruction is the consumer's only guard.
- The trees were read in Playwright's builds of Chromium, Firefox and WebKit, not in Safari or with a screen reader.

## Linear Progress Indicator

### Fulfilled requirements

- `mx-linear-progress-indicator` is a `progressbar` through `ElementInternals`. While determinate, `ariaValueNow` is its `value`, `ariaValueMin` is `0` and `ariaValueMax` is its `max`, 1 when it's omitted. While indeterminate, the three are `null` (`src/progress-indicator/ProgressIndicatorCore.ts`).
- It has no name of its own. The consumer names it with `aria-label` or `aria-labelledby` on the host, as its JSDoc and `src/progress-indicator/linear-progress-indicator.mdx` say ([`repo:RD-84`](../../.plan/decisions/RD-84.md) property 2).
- It isn't a live region and doesn't set `aria-busy`. The region that is loading carries `aria-busy`, which the component page shows.
- It adds no tab stop.
- Under `prefers-reduced-motion: reduce`, a change of the value or of the wave takes no time and the wave doesn't travel. The indeterminate lines keep their motion, which still shows activity.
- `tests/progress-indicator/linear-progress-indicator-a11y.browser.test.ts` reads the role and the values through the internals in every engine of the gate, and Chromium's own tree through CDP: one `progressbar` node, named by `aria-label` and by `aria-labelledby`.

### Missing requirements

- **No automated check reports an unnamed indicator.** axe's `aria-progressbar-name` doesn't see a role set through `ElementInternals`, so the component page's instruction is the consumer's only guard.
- The trees were read in Playwright's builds of Chromium, Firefox and WebKit, not in Safari or with a screen reader.

## Circular Progress Indicator

### Fulfilled requirements

- `mx-circular-progress-indicator` is a `progressbar` through `ElementInternals`. While determinate, `ariaValueNow` is its `value`, `ariaValueMin` is `0` and `ariaValueMax` is its `max`, 1 when it's omitted. While indeterminate, the three are `null` (`src/progress-indicator/ProgressIndicatorCore.ts`).
- It has no name of its own. The consumer names it with `aria-label` or `aria-labelledby` on the host, as its JSDoc and `src/progress-indicator/circular-progress-indicator.mdx` say ([`repo:RD-84`](../../.plan/decisions/RD-84.md) property 2).
- It isn't a live region and doesn't set `aria-busy`. The region that is loading carries `aria-busy`, which the component page shows.
- It adds no tab stop.
- Under `prefers-reduced-motion: reduce`, a change of the value or of the wave takes no time and the wave doesn't travel. The indeterminate arc keeps turning, growing and shrinking without its quarter-turn spins, which still shows activity.
- `tests/progress-indicator/circular-progress-indicator-a11y.browser.test.ts` reads the role and the values through the internals in every engine of the gate, and Chromium's own tree through CDP: one `progressbar` node, named by `aria-label` and by `aria-labelledby`.

### Missing requirements

- **No automated check reports an unnamed indicator.** axe's `aria-progressbar-name` doesn't see a role set through `ElementInternals`, so the component page's instruction is the consumer's only guard.
- The trees were read in Playwright's builds of Chromium, Firefox and WebKit, not in Safari or with a screen reader.

## Menu

### Fulfilled requirements

- `mx-menu` has the `menu` role and each `mx-menu-item` the `menuitem` role, through their internals, and a `role` that the page sets on the menu stands. An item is named by all its text: its label, then its supporting text and its `trail` text, such as a shortcut. A disabled item is `aria-disabled` and still takes focus, so that a screen reader finds it (`src/menu/menu.ts`, `src/menu/menu-item.ts`, [`repo:RD-91`](../../.plan/decisions/RD-91.md); `tests/menu/menu-a11y.browser.test.ts`).
- Opening focuses the first item. `ArrowDown` and `ArrowUp` move through the items and wrap, `Home` and `End` reach the first and the last, and a typed character moves to the next item whose label starts with the typed text. `Enter` and `Space` activate the focused item (`tests/menu/menu.browser.test.ts`).
- The menu closes on an activation, unless the item has `keepopen`, and on `Escape`, and focus returns to the element that had it. On an activation, both happen before the page's listeners on the item run, so focus returns to that element after a modal dialog that such a listener opens too ([`repo:RD-280`](../../.plan/decisions/RD-280.md); `tests/menu/menu-closing.browser.test.ts`). `Tab` moves focus on and closes the menu once focus leaves it ([`repo:RD-188`](../../.plan/decisions/RD-188.md)).
- In forced colors, the menu's surface has an edge, and a disabled item is drawn in `GrayText`.

### Missing requirements

- **The page names the menu,** with `aria-label` or `aria-labelledby`. `[Docs]`
- **A page that opens a dialog in another way while focus is in the menu,** or in the `click` listener of an item with `keepopen`, calls `hidePopover()` on the menu first. Otherwise focus is lost after the dialog, except with `popover="manual"`, where the menu stays open (`repo:RD-280` property 7). `[Docs]`
- Before Safari 27.3, Escape in a menu inside an open dialog closes the dialog too ([#787](https://github.com/ausginer/material-x/issues/787)). `[Docs]`

## Navigation

### Fulfilled requirements

- `mx-navigation-bar` and `mx-navigation-rail` have the `navigation` role through their internals, so each is a landmark (`src/navigation/navigation-bar.ts`, `src/navigation/navigation-rail.ts`, [`repo:RD-99`](../../.plan/decisions/RD-99.md), [`repo:RD-105`](../../.plan/decisions/RD-105.md); `tests/navigation/navigation-bar.browser.test.ts`, `tests/navigation/navigation-rail.browser.test.ts`).
- `mx-navigation-item` renders a native `<a>` as `.host`, named by its label, then its badge. A selected item's link has `aria-current="page"`, unless the host has an `aria-current`, which comes first (`src/navigation/navigation-item.ts`; `tests/navigation/navigation-item.browser.test.ts`).
- Each item is a tab stop. Enter follows its link, and Space doesn't, as on every link. In the rail, Tab goes through the menu button, the FAB, then the items.
- In forced colors, the selected item's indicator is drawn in `Highlight`.

### Missing requirements

- **The page names the landmark,** with `aria-label` or `aria-labelledby`. `[Docs]`
- **The page keeps the menu button's `aria-expanded` and name in step with the rail's `expanded`.** The rail writes nothing on its slotted elements. `[Docs]`

## Drag (`@ydinjs/drag` sortable)

Reviewed 2026-11-06, with the production package. Tests: `packages/drag/tests/focus.browser.test.ts`, `order.browser.test.ts`, `input.browser.test.ts`, `sortable.browser.test.ts` and `landing.browser.test.ts`, run in Chromium, Firefox and WebKit. Updated 2026-11-07 for `drag:DRD-15` and `drag:DRD-17`, 2026-11-10 for `drag:DRD-33`, and 2026-11-15 for `drag:DRD-64`, which carried the handle and multi-press conclusions into this section.

### Fulfilled requirements

- **Reordering is operable from the keyboard.** `ArrowUp`/`ArrowLeft` move the focused row one slot toward the start and `ArrowDown`/`ArrowRight` one slot toward the end. An arrow key at the edge of the collection leaves the event untouched, so it keeps its native meaning.
- **Focus survives a reorder.** Moving a focused element sends focus to `body` in all three engines. The kernel records the focused element inside the item at the drop, through open shadow roots, and focuses it again after `end` if nothing has taken focus since. So a reorder in the verdict or in a custom behavior's `end` keeps focus, and two arrow presses in a row reorder twice, with no consumer code.
- **A keyboard restore scrolls, and a pointer restore does not.** A row moved off-screen by keyboard stays visible.
- **The lift does not move focus.** Promotion runs the popover focusing steps, which focus an `autofocus` descendant, and the lift puts focus back.
- **The library never takes focus** from an element the user or the consumer has focused since the drop, and it does not restore on destruction.
- **`Escape` cancels an in-flight drag** on both input paths. Once the operation has started, the key's default is prevented, so a modal dialog or an `auto` popover holding the list stays open. The key still propagates.
- **A `handle()` narrows both input modes identically.**
- **The placeholder is `aria-hidden`** and mirrors the dragged row's slot.
- **Every landing that `landing()` starts has zero duration with `prefers-reduced-motion: reduce`.**

### Missing requirements

- **The library provides no roles and no live-region announcement.** It is headless and never owns the consumer's markup. A consumer must supply `tabindex`, the list and listitem semantics and an announcement of the new order. **A row that cannot take focus cannot be reordered from the keyboard.** `[Docs]`
- **`layoutAnimation`'s row animations ignore `prefers-reduced-motion`.** A consumer who needs that omits `displacement` under the preference. `[Docs]`
- **A custom `Landing` handles `prefers-reduced-motion` itself.** The library applies the preference only to the landings that `landing()` starts. `[Docs]`
- **A `handle()` removes keyboard reordering unless the consumer makes the handle focusable.** A command starts only from focus inside the handle, so a focused row whose handle cannot take focus does not reorder. `[Docs]`
- **A multi-press keyboard mode is not supported:** picking up a row, moving it with several arrow presses and dropping it. Each press is one committed move, on two grounds:
  - **Parity.** The packages drag replaced also move one slot per key press, so nothing regresses.
  - **One press per move is a complete pattern.** It is a conventional accessible reordering pattern: each press commits one move the consumer can announce, and there is no carrying mode a user can get stuck in or forget to leave. Moving several slots without intermediate commits would need such a mode, with its own discoverability and escape problems.
- **Physical touch and pen are unverified.** Touch runs through Chromium's emulated input only.

## Radio

### Fulfilled requirements

- The element is the radio button: its internals carry the `radio` role, the checked state, the disabled state, `error` as invalid and `required`, so a `<label for>`, a wrapping `<label>`, `aria-label` and `aria-labelledby` on the element name one node (`src/radio/radio.ts`, `src/core/elements/CheckableCore.ts`; `tests/core/elements/CheckableCore-a11y.browser.test.ts`, `repo:RD-133`).
- The element takes focus itself, by `tabindex="0"` unless the page sets one, and draws its focus indicator on `:host(:focus-visible)`. `Space` activates it, and no other key does (`src/core/elements/CheckableCore.ts`, `src/radio/styles/default/main.styles.css`).
- The element is form-associated and submits `value` under `name` when checked (`src/core/elements/CheckableCore.ts`).

### Missing requirements

- **No `role="radiogroup"` and no accessible group name.** Nothing in the repo exposes radiogroup semantics, so a set of `mx-radio` elements is announced as unrelated radios rather than "N of M" within a named group (verified 2026-07-15 in Chromium: no `[role="radiogroup"]` is produced for same-named radios). [Docs]
- **No arrow-key roving.** Each `mx-radio` is its own tab stop; `ArrowDown`/`ArrowUp`/`ArrowLeft`/`ArrowRight` do not move or change selection within a group (verified 2026-07-15 in Chromium). This departs from the expected radio-group keyboard pattern, where the group is one tab stop and arrows select. [Docs]
- **Single selection is not enforced.** Each radio is its own control, so native radio grouping does not apply and same-named radios can all be checked simultaneously; the host application must enforce mutual exclusion. Pinned by `tests/radio/radio.browser.test.ts`. [Docs]

These three gaps share one root cause and one intended fix: a grouping component (`mx-radio-group`) owning the wrapper role, accessible name, roving tabindex, and single-selection logic. `src/radio/spec-consistency.md` records this as a deliberate deferral, not a defect in `mx-radio` itself. Until it exists, the obligation sits with the host application and is documented in `src/radio/radio.mdx`.

## Scroll Field

### Fulfilled requirements

- `mx-scroll-field` has one accessible control in each mode: a native `<input type="range">` while its number is scrolled, and a native `<input>` for text while it is typed. The other one is `hidden`. The control is the focus target and the one tab stop, and the scroll container with the numbers is `aria-hidden` (`src/scroll-field/scroll-field.tpl.html`, `src/scroll-field/hooks/useTyping.ts`, [`repo:RD-225`](../../.plan/decisions/RD-225.md)).
- The range reports its own value and bounds. Its keys are the field's own, because the number below is the higher one: `ArrowDown` and `ArrowRight` go to the next number in both text directions, and `Enter` or `Space` opens a typing (`src/scroll-field/range.ts`). Each press of an arrow key counts from the number that the press before it chose, also while the field still scrolls there, so quick presses add up when they turn back too (`src/scroll-field/hooks/useScrolling.ts`; `tests/scroll-field/scroll-field-scrolling.browser.test.ts`). An assistive technology's adjustment of the range fires `input` and `change`.
- The name comes from the first of these that is present: the host's `aria-labelledby`, the host's `aria-label`, a `<label>`. The host's `aria-describedby` describes the control. Both controls take them (`src/scroll-field/scroll-field.ts`).
- The host's other `aria-*` attributes are mirrored to both controls by `useARIA`, except `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. `aria-valuetext` goes to the range alone.
- `error` gives both controls `aria-invalid="true"`. In forced colors, a typed field with an error has a dashed edge.
- `disabled`, the host's own or a `<fieldset>`'s, sets both controls' native `disabled`, and the scroll container is `inert`.
- Escape takes back a typing that a key opened, and leaves a dialog around the field open.
- A press on the number above or below has a target 48px high, which reaches outside the field.
- With `prefers-reduced-motion`, the field goes to its number and draws its size at once.
- `tests/scroll-field` reads the names, the keys, the tab stop, the events, the typing and Chromium's own tree through CDP. `tests/axe.browser.test.ts` runs axe on both modes.

### Missing requirements

- **An `aria-label` or an `aria-labelledby` on the host also names the host's own node,** as in the slider ([#148](https://github.com/ausginer/material-x/issues/148)). A `<label>` doesn't. `[Docs]`
- A unit is the page's, in the name or in `aria-valuetext`, which the page writes again at each `input`. `[Docs]`
- `error` draws nothing while the number is scrolled, and the field draws no message. The page writes it. `[Docs]`
- The field wasn't read with a screen reader.

## Search

### Fulfilled requirements

- `mx-search-bar` renders a native `<button aria-haspopup="dialog">` as `.host`, named by its hinted text and the text in `trail`, such as a shortcut's hint, unless the page gives that `aria-hidden`. The host's `aria-*` attributes reach it, as in the Button section (`src/search/search-bar.ts`, `src/search/search-bar.tpl.html`, [`repo:RD-113`](../../.plan/decisions/RD-113.md); `tests/search/search-bar.browser.test.ts`).
- `mx-search-view` renders a native modal `<dialog>` that holds a native `<input>` with the `searchbox` role. `placeholder` names the field and the dialog, and the host's `aria-label` or `aria-labelledby` names both instead. The host's `aria-describedby` describes the field (`src/search/search-view.ts`; `tests/search/search-view.browser.test.ts`).
- Opening focuses the field, and closing returns focus to the element that had it. Escape closes the view, with or without text in the field.
- The interactive items of the results' lists are one tab stop. `ArrowDown` in the field focuses the first, `ArrowDown` and `ArrowUp` move between them across the lists, and `ArrowUp` on the first returns to the field.

### Missing requirements

- **The page announces a change of the results,** through a `role="status"` element. `[Docs]`
- **An `aria-labelledby` on the view has to reference an element in the view.** The open view makes the page outside it inert, and Chromium names neither the field nor the dialog by an element there. `[Docs]`
- **A long text in which nothing takes focus needs `tabindex="0"`,** which the page sets. Tab doesn't stop at a scroller in Safari's engine, so the keyboard doesn't reach the text there without it. `[Docs]`
- **A search view that the page moves or removes while it is open closes, and focus may not return to the element that had it.** A page that needs the focus back calls `close()` first. A search view that `moveBefore()` moves stays open where the browser keeps it modal, as Chrome does (`src/core/utils/useCloseOnRemoval.ts`). `[Docs]`
- Before Safari 27.3, a click outside doesn't close a docked view ([#787](https://github.com/ausginer/material-x/issues/787)). `[Docs]`

## Select

### Fulfilled requirements

- `mx-select` itself is the `combobox`, through its internals, with a `listbox` popup and its expanded state. Each `mx-option` is an `option` with its selected and disabled states, named by its label and its `trail` text. Focus stays on the select, and the active option is its active descendant (`src/select/select.ts`, `src/select/option.ts`, [`repo:RD-72`](../../.plan/decisions/RD-72.md); `tests/select/select-a11y.browser.test.ts`).
- The name comes from the first of these that is present: the host's `aria-labelledby`, its `aria-label`, the `label` slot, a `<label>`. The `support` slot describes the select, and then the text of a tooltip around it, unless the host has `aria-describedby`, which replaces both ([`repo:RD-223`](../../.plan/decisions/RD-223.md); `tests/tooltip/tooltip-description.browser.test.ts`). The value is the selected option's label.
- The select is one tab stop, by `tabindex="0"` unless the page sets one. The arrows, `Enter`, `Space`, `Home`, `End` and a typed character open the menu. While it is open, the arrows, `Home`, `End`, `PageUp`, `PageDown` and typed characters move the active option, past a disabled one. `Enter`, `Space` and `Tab` choose it, and `Escape` chooses nothing (`tests/select/select.browser.test.ts`).
- `error` is announced as invalid and `required` as required, unless the host has an `aria-invalid` or an `aria-required`. A disabled select, its own or a `<fieldset>`'s, takes no focus and no press.
- In forced colors, the menu has an edge, the selected option is filled with `Highlight` and the active one has an outline.

### Missing requirements

- **The listbox has no name,** because Chromium reads a listbox's name as part of the combobox's value while the menu is open (`repo:RD-72` property 6). `[Docs]`
- `required` doesn't block submission, because validation is the page's, through `setCustomValidity`. `[Docs]`
- Before Safari 27.3, Escape in an open select inside an open dialog closes the dialog too ([#787](https://github.com/ausginer/material-x/issues/787)). `[Docs]`

## Side Sheet

### Fulfilled requirements

- `mx-side-sheet` renders a native `<dialog>`, whose role is `dialog` in both variants. The slotted headline names it, and an `aria-label` on the host names it instead. The modal sheet makes the page outside it inert, and the standard sheet leaves the page interactive (`src/side-sheet/side-sheet.ts`, [`repo:RD-221`](../../.plan/decisions/RD-221.md); `tests/side-sheet/side-sheet.browser.test.ts`).
- Opening focuses the first slotted element with `autofocus`, else the first slotted element that takes focus, else the dialog. `show({ initial: true })`, for a sheet that is open from the page's load, moves no focus. At the close, and not at the end of the motion, focus returns to the element that had it when the sheet opened. When a standard sheet closes with focus outside it, focus stays there.
- A change of an open sheet between the two variants keeps focus in the sheet, and a person who types in a text field goes on typing, with the caret and the selection. When the element can't take focus again, the dialog has it, and no control does. Focus that was on the page moves to the modal sheet's dialog (`src/core/utils/useDialogLayer.ts`; `tests/side-sheet/side-sheet-change.browser.test.ts`).
- From the close on, nothing in the sheet is in the accessibility tree or takes focus, also while the sheet is still drawn.
- Under reduced motion, the opening and the closing take no time, and the scrim's fade keeps its time.
- In forced colors, the modal sheet and a detached one have an edge, which gives way to the browser's focus ring while the dialog has the keyboard's focus (`src/side-sheet/styles/main.styles.css`; `tests/side-sheet/side-sheet.spec.browser.test.ts`).

### Missing requirements

- **The page gives the sheet its close button,** with a name, and closes the sheet at its press. `[Docs]`
- **A sheet without a headline needs an `aria-label`** on the host. `aria-labelledby` and `aria-describedby` on the host don't reach the dialog. `[Docs]`
- **The initial focus doesn't look inside a slotted element,** not for `autofocus` either. The page focuses a field of a slotted form itself, after it opens the sheet. `[Docs]`
- **When a sheet that was open from the load closes with focus in it, the page moves the focus itself,** because nothing had it before the sheet opened. `[Docs]`
- **A long text in which nothing takes focus needs `tabindex="0"`,** which the page sets. Tab doesn't stop at a scroller in Safari's engine, so the keyboard doesn't reach the text there without it. `[Docs]`
- **A page that moves or removes an open modal sheet closes it first,** so that focus returns. `[Docs]`
- **The browser can close the modal sheet on an Escape whose `cancel` the page can't prevent.** `[Docs]`
- Before Safari 27.3, Escape in an open menu or select closes the modal sheet around it too, and a click on the scrim doesn't close the sheet ([#787](https://github.com/ausginer/material-x/issues/787)). `[Docs]`

## Slider

### Fulfilled requirements

- `mx-slider` renders a native `<input type="range">`, which is the focus target, the pointer target and the accessible node, so the slider role, the value, the bounds and the keyboard are the browser's (`src/slider/slider.tpl.html`, `src/slider/slider.ts`, [`repo:RD-55`](../../.plan/decisions/RD-55.md)). The slider is one tab stop.
- The name comes from the first of these that is present: the host's `aria-labelledby`, the `label` slot, the host's `aria-label`, a `<label>`. An empty `aria-label` isn't a source, and neither is a `label` slot with nothing to read, such as white space or an empty element. The host's `aria-describedby` describes the input (`src/slider/hooks/useSliderARIA.ts`, `src/core/utils/useARIAReferences.ts`).
- The host's other `aria-*` attributes are mirrored to the input by `useARIA`, except `aria-valuenow`, `aria-valuemin` and `aria-valuemax`: the native range reports its own value and bounds.
- `valuetext` is the input's `aria-valuetext`, so a value with a unit is announced as the page writes it. A host's `aria-valuetext` comes first. The value indicator shows the same text and is `aria-hidden`, so the value isn't announced twice.
- `error` gives the input its own `aria-invalid="true"`, and a host's `aria-invalid` comes first (`packages/core/src/traits/validatable.ts`).
- `disabled`, the host's own or a `<fieldset>`'s, sets the input's native `disabled`.
- The focus indicator is drawn on the handle while the input matches `:focus-visible`. In forced colors, the tracks, the handle, the stop indicator and the value indicator take system colors, because the native range is transparent (`src/slider/styles/default/main.styles.css`).
- `tests/slider/slider.browser.test.ts` reads the name's sources, the keys, the tab stop and the attributes on the input, and Chromium's own tree through CDP: one `slider` node, its name from each source, its description, value and bounds.

### Missing requirements

- **An `aria-label` or an `aria-labelledby` on the host also names the host's own node,** so some assistive technology may meet the name twice ([#148](https://github.com/ausginer/material-x/issues/148)). The `label` slot and a `<label>` don't. A page doesn't use an `aria-label` with either: a no-break space in the `label` slot takes the `aria-label`'s name away. `[Docs]`
- **In WebKit, the horizontal arrow keys don't mirror from right to left:** `ArrowRight` increases the value there. It is the native range's behavior. `[Docs]`
- A `<label>` or a referenced element that the page adds after the slider names it once the slider takes focus. A change of the `label` slot's text in place between empty and not empty is read then too. `[Docs]`
- Text in the `label` slot that isn't rendered, such as that of a `hidden` element, or that is hidden from assistive technology, such as that of an `mx-icon`, still counts as a label and gives no name, also beside a `<label>`. A page leaves the element out, or gives the icon a meaning by `role="img"` and `aria-label`. `[Docs]`
- `error` draws nothing. The page shows the error itself. `[Docs]`
- The slider's accessibility tree wasn't read in Safari, and the slider wasn't read with a screen reader.

## Snackbar

### Fulfilled requirements

- `mx-snackbar` is a polite `status` region through its internals, and stays in the accessibility tree while it is closed, so a screen reader announces the message when the snackbar opens and when the page changes it (`src/snackbar/snackbar.ts`, [`repo:RD-152`](../../.plan/decisions/RD-152.md); `tests/snackbar/snackbar.browser.test.ts`).
- Opening doesn't move focus, and the page stays operable. The action and the close button take focus in the page's order.
- Escape on an element in the snackbar closes it. When the snackbar closes with focus in it, focus returns to the element that had it before.

### Missing requirements

- **The page decides how long the snackbar shows,** by `timeout`. Without it, the snackbar stays open until something closes it. `[Docs]`
- **The page gives the shortcut that moves focus to the action,** which Material asks for, and documents it for its users. `[Docs]`
- **While a modal dialog is open, a snackbar outside it is inert.** The page puts the snackbar in the dialog. `[Docs]`

## Split Button

### Fulfilled requirements

- `mx-split-button` holds an `mx-button` and an `mx-icon-button` in a `group`, so what the Button section says of them applies. Each is a tab stop (`src/button/split-button.ts`, `src/button/split-button.tpl.html`; `tests/button/split-button.browser.test.ts`).
- The leading button is named by the default slot, and the trailing one by `secondarylabel` ([`repo:RD-58`](../../.plan/decisions/RD-58.md)). The trailing button's `aria-expanded` follows `open`.
- A description on the host, the page's or a tooltip's, reaches the leading button through `useARIAReferences`. The trailing button has none ([`repo:RD-223`](../../.plan/decisions/RD-223.md) property 5).
- `focus()` on the host focuses the leading button. A click beside the two buttons or between them focuses neither (`repo:RD-203` property 3).
- `disabled`, the host's own or a `<fieldset>`'s, disables both buttons.

### Missing requirements

- **`secondarylabel` is required.** Without it, the trailing button has no name. `[Docs]`
- **An `aria-label` on the host names neither button.** `[Docs]`
- **`autofocus` on a split button in a native dialog does nothing,** and in Firefox and WebKit the dialog's own initial focus skips it (`repo:RD-203`).

## Switch

### Fulfilled requirements

- `mx-switch` itself is the switch: its internals carry the `switch` role, the checked state, the disabled state, `error` as invalid and `required`, so a `<label for>`, a wrapping `<label>`, `aria-label` and `aria-labelledby` on it name one node. Its icons aren't exposed (`src/switch/switch.ts`, `src/core/elements/CheckableCore.ts`, [`repo:RD-93`](../../.plan/decisions/RD-93.md); `tests/switch/switch-a11y.browser.test.ts`).
- It takes focus itself, by `tabindex="0"` unless the page sets one. `Space` and `Enter` activate it. It takes presses in a target of 48 px.
- It is controlled, as `mx-checkbox` is.
- In forced colors, the track, the handle and the icons take system colors.

### Missing requirements

- **The switch has no label of its own.** The page names it. `[Docs]`
- `required` doesn't block submission, as in `mx-checkbox`. `[Docs]`
- `error` draws nothing. The page shows the error itself. `[Docs]`

## Tabs

### Fulfilled requirements

- `mx-tabs` has a `tablist` in its shadow tree, named by the host's `aria-label` or `aria-labelledby`. Each `mx-tab` renders a native `<button role="tab">` as `.host`, with `aria-selected`, named by its label and its badge, or by the host's `aria-label` (`src/tabs/tabs.ts`, `src/tabs/tab.ts`, [`repo:RD-160`](../../.plan/decisions/RD-160.md); `tests/tabs/tabs.browser.test.ts`).
- Each `mx-tab-panel` is a `tabpanel` named by the tab of its position, which controls it. Only the selected tab's panel is rendered (`src/tabs/tab-panel.ts`).
- `mx-link-tabs` is a `navigation` landmark, and each `mx-link-tab` renders a native `<a>` as `.host`. The selected one has `aria-current="page"`, unless its host has an `aria-current`, which comes first (`src/tabs/link-tabs.ts`, `src/tabs/link-tab.ts`; `tests/tabs/link-tabs.browser.test.ts`).
- Both sets are one tab stop, the selected tab. `ArrowLeft` and `ArrowRight` move focus, mirrored in right-to-left text, and wrap, and `Home` and `End` reach the first and the last tab. A hidden tab is skipped. Moving focus selects nothing: `Enter` or `Space` activates an `mx-tab`, and `Enter` follows an `mx-link-tab`.

### Missing requirements

- **The page names the set,** and gives a tab that shows only an icon an `aria-label`. `[Docs]`
- **A panel without a focusable element is no tab stop** unless the page gives it `tabindex="0"`. `[Docs]`
- **In WebKit, a tab in the shadow tree of a page's own element doesn't name a panel that the page passes on.** The element's author gives the panel an `aria-label` (`repo:RD-126` property 12). `[Docs]`
- An `aria-label` on `mx-tabs` or on a tab also names the host's own node. A tab's is between the tab list and the tab, which axe reports ([#148](https://github.com/ausginer/material-x/issues/148); `tests/axe.browser.test.ts`).

## Text Field

### Fulfilled requirements

- `mx-text-field` renders a native `<input>` and `mx-multiline-text-field` a native `<textarea>`, so core text input semantics and IME behavior are provided by the browser (`src/text-field/text-field.tpl.html`, `src/text-field/multiline-text-field.tpl.html`).
- Focus delegation is enabled at shadow root creation, so pointer/focus interaction targets the internal editable field (`src/text-field/TextFieldCore.ts`).
- `disabled`, `enterkeyhint`, `inputmode`, `readonly` and `type` are forwarded to the internal field, preserving core native field behavior for those attributes (`src/text-field/TextFieldCore.ts`, `src/text-field/text-field.ts`). `enterkeyhint` changes what the Enter key of an on-screen keyboard shows, and not what Enter does.
- In a form, `Enter` in `mx-text-field` clicks the first submit button, a native one, an `mx-button` or an `mx-icon-button`. When that button is disabled, nothing is submitted. In a form without a submit button, `Enter` submits the form only when the field is its one single-line text field. `preventDefault()` on the `keydown` or the `keypress` stops it. In `mx-multiline-text-field`, `Enter` adds a line (`packages/core/src/controllers/useImplicitSubmission.ts`, called from `src/text-field/text-field.ts`, [`repo:RD-251`](../../.plan/decisions/RD-251.md); `tests/text-field/text-field-enter.browser.test.ts`).
- `error` gives the internal field `aria-invalid="true"` and `required` gives it `aria-required="true"`, set as the field's own values by `useValidatable`. A host's `aria-invalid` or `aria-required` comes first, through `useARIA`. Chromium's accessibility tree reports the field as invalid and required (`packages/core/src/traits/validatable.ts`, called from `src/text-field/TextFieldCore.ts`; `tests/validatable.browser.test.ts`).
- Host `aria-*` attributes are mirrored to the internal field via `useARIA`, so an `aria-label` on the host names a field that has nothing in its `label` slot. The label in the slot comes first (`src/text-field/TextFieldCore.ts`, `packages/core/src/controllers/useARIA.ts`).
- The `label` slot names the internal field while the host has no `aria-labelledby`, and names it again once the host loses that attribute (`src/text-field/TextFieldCore.ts`).
- The `support` slot, then the `counter` slot, then the text of a tooltip around the field describe the internal field. The host's `aria-describedby` or `ariaDescribedByElements` replaces them all, and reaches the field as elements (`src/text-field/TextFieldCore.ts`, [`repo:RD-223`](../../.plan/decisions/RD-223.md); `tests/tooltip/tooltip-description.browser.test.ts`).
- The visible shadow-DOM label is now natively associated with the internal control via `for="field"` and matching internal `id="field"`, so label activation behavior such as clicking the label to focus the field is preserved for both single-line and multiline variants (`src/text-field/text-field-core.tpl.html`, `src/text-field/text-field.tpl.html`, `src/text-field/multiline-text-field.tpl.html`).
- Focus indicator is shown via underline/outline changes on `:focus-within`, which matches expected text-field focus behavior (`src/core/styles/field/field.styles.css`, `src/core/styles/field/outlined.styles.css`, `src/core/styles/field/utils.ts`).

### Missing requirements

- `autocomplete` and the native constraint attributes `minlength`, `maxlength`, `pattern`, `min`, `max` and `step` are not forwarded to the internal `<input>`/`<textarea>`. The constraint attributes are left out by design: validation is the consumer's, through `setCustomValidity`, and the field has no native validators. `required` announces the field as required and doesn't block submission (`src/text-field/TextFieldCore.ts`). [Docs]
- **`aria-labelledby` on the host doesn't reach the internal field.** Its ids are copied into the shadow tree, where they don't resolve. A `<label>` of the page doesn't name the field ([#148](https://github.com/ausginer/material-x/issues/148)). The `label` slot and an `aria-label` do.

## Toolbars

### Fulfilled requirements

- `mx-docked-toolbar` and `mx-floating-toolbar` have the `toolbar` role through their internals. The floating toolbar's orientation follows its `layout` (`src/toolbar/ToolbarCore.ts`, `src/toolbar/floating-toolbar.ts`, [`repo:RD-198`](../../.plan/decisions/RD-198.md); `tests/toolbar/toolbar.browser.test.ts`).
- The buttons that are the toolbar's own children are one tab stop. The arrows of the toolbar's axis move between them and wrap, `ArrowLeft` and `ArrowRight` mirrored in right-to-left text, and `Home` and `End` reach the first and the last. A disabled or hidden button is skipped.
- Any other control in the toolbar, the FAB included, keeps its own tab stop and its own keys.
- In forced colors, a toolbar has an edge (`tests/forced-colors/forced-colors.spec.browser.test.ts`).

### Missing requirements

- **The page names the toolbar,** with `aria-label` or `aria-labelledby`, and each icon button in it. `[Docs]`

## Tooltips

### Fulfilled requirements

- `mx-tooltip` and `mx-rich-tooltip` show a popover with the `tooltip` role, and their hosts have no role. The tooltip describes its anchor by its slotted text, through the anchor's `ariaDescribedByElements`, also while it is closed. The text reaches the node that takes focus of every focusable element of the package. In a split button, that is the leading button, and in an input chip the primary button, or the remove button with `removeonly`. A text field and a select take the text as a value, and read it after their own supporting text (`src/core/utils/descriptionContext.ts`, [`repo:RD-223`](../../.plan/decisions/RD-223.md); `tests/tooltip/tooltip-description.browser.test.ts`). A description that the page gives the anchor stands, an empty one included, and the tooltip's text describes the anchor again once the page removes it (`src/tooltip/tooltip.ts`, `src/tooltip/rich-tooltip.ts`, `src/tooltip/hooks/useTooltipBehavior.ts`, [`repo:RD-155`](../../.plan/decisions/RD-155.md); `tests/tooltip/tooltip.browser.test.ts`, `tests/tooltip/rich-tooltip.browser.test.ts`).
- A copy of an anchor that a tooltip describes is described by the tooltip around the copy. The attribute `data-mx-described`, which the tooltip sets on its anchor, tells the copy's empty `aria-describedby` from a page's. An empty description that the page writes on such a copy before the tooltip describes the copy doesn't stand. On a text field and a select, once defined, the tooltip sets neither attribute, so an empty description on their copy is the page's and stands (`repo:RD-155` properties 7 and 12, `repo:RD-223` property 3; `tests/tooltip/tooltip-copy.browser.test.ts`).
- A tooltip shows on hover, on a long press, and at once on a visible focus, around every focusable element of the package (`repo:RD-203` property 5). It stays while the pointer is on it, and Escape closes it.
- Opening doesn't move focus. A rich tooltip's actions take focus after the anchor, and focus in them keeps it open. Closing with focus on an action returns focus to the anchor.
- A rich tooltip with `persistent` shows on a click on its anchor, and not on hover or focus.

### Missing requirements

- **A tooltip whose text is its anchor's name describes the anchor too,** and a screen reader can read the word twice. The page writes an empty `aria-describedby` on the anchor in its markup (`repo:RD-155` property 12). `[Docs]`
- **A tooltip around a split button also shows on focus of the trailing button,** where its text isn't read (`repo:RD-223`). `[Docs]`
- **A page's own anchor of `display: contents` doesn't show the tooltip on focus,** only on hover and a long press (`repo:RD-155` property 12). `[Docs]`
- **In WebKit, an empty `aria-describedby` written over the tooltip's text changes nothing.** An empty list in `ariaDescribedByElements` takes the text off the anchor in every engine (`repo:RD-155` property 12). `[Docs]`
- **A tooltip's text in the shadow tree of a page's own element doesn't describe an anchor that the page passes on into it,** because an element can't refer to one of a shadow tree that it isn't in. The element's author passes the text on from the page too, or writes an `aria-description` on the anchor (`repo:RD-155` property 12). `[Docs]`
- **A tooltip's text that is in no element doesn't describe an anchor that the page passes on together with it,** because an anchor can refer to an element and not to a text. The page puts the text into an element, such as a `<span>` (`repo:RD-155` property 12). `[Docs]`
- **An action of a rich tooltip that opens a dialog calls `close()` on the tooltip first.** Otherwise focus is lost after the dialog (`repo:RD-280` property 8). `[Docs]`
- **A rich tooltip's actions aren't part of the description.** They are reached by Tab. `[Docs]`
- In an engine without `popover="hint"`, such as Safari before 27.3, Escape and a press outside don't close a transient tooltip, and two can be open together (`repo:RD-155` property 12). `[Docs]`

## Top App Bar

### Fulfilled requirements

- `mx-top-app-bar` has no role and no tab stop of its own, and exposes no landmark. A `role` that the page sets on it stands, so the page's own bar takes `role="banner"` (`src/top-app-bar/top-app-bar.ts`, [`repo:RD-54`](../../.plan/decisions/RD-54.md) property 6; `tests/top-app-bar/top-app-bar.browser.test.ts`).
- The headline is the page's own element in the default slot, such as a heading of the level that the page needs, and keeps its role.
- Tab goes through `lead`, the headline and `trail` when the page writes them in that order.
- The element that the bar keeps in the top layer to follow the scroll position holds nothing, draws nothing and takes no hit (`src/top-app-bar/top-app-bar.tpl.html`).

### Missing requirements

- **The page sets the landmark.** Without `role="banner"`, the bar isn't one. `[Docs]`
- **The pinned bar covers focused and targeted content** unless the page's scroller has `scroll-padding-block-start`, which the component can't set for the page. `[Docs]`
