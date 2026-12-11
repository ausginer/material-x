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
- A page's element that sets `--_motion` changes the motion of the elements below it. The name is private to the package, which doesn't guard it (`repo:RD-153` property 7).

## Button

### Fulfilled requirements

- `mx-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` render a native `<button>` as `.host`, so keyboard activation, `disabled` and removal from the tab order are built in (`src/button/button.tpl.html`, `src/button/icon-button.tpl.html`, `src/button/switch-button.tpl.html`, `src/button/switch-icon-button.tpl.html`).
- A button is disabled when its own `disabled` or its group's is set. One function in `useButtonCore` reads both and sets the internal button's native `disabled`, so native `disabled` behavior is preserved on the button-based variants (`src/button/ButtonCore.ts`).
- The host's `aria-*` attributes, `aria-label` among them, are copied to the internal `<button>` or `<a>` by `useARIA`, except `aria-labelledby` and `aria-describedby`, whose ids don't resolve in a shadow tree. For those, `useARIAReferences` gives the internal control the host's `ariaLabelledByElements` and `ariaDescribedByElements` on each connect and each change, whether the page sets them by the attribute's ids or by the property. A name or a description by reference then reaches the node that takes focus (`packages/core/src/controllers/useARIA.ts` with `withoutReferences`, and `src/core/utils/useARIAReferences.ts`, both called from `src/button/ButtonCore.ts`; `tests/core/utils/useARIAReferences.browser.test.ts`; #693's [report](../../.plan/aria-relations-1/aria-relations-report.md)). Every native container of the package does the same.
- `mx-link-button` removes `href`, applies `aria-disabled` and sets `tabindex="-1"` when disabled, by its own `disabled` or its group's, which prevents focus and activation (`useDisableableLinkable` in `packages/core/src/traits/linkable.ts`, passed to `useButtonCore` from `src/button/link-button.ts`).
- A visible focus indicator is drawn on `.host:focus-visible` with the focus-indicator tokens (`src/core/styles/focus/focus.styles.css`, `src/button/styles/default/main.styles.css`).
- The switch variants' `.host` is a `<button type="button" role="switch">`. Its accessible name comes from its content, so `<mx-switch-button>Enabled</mx-switch-button>` is named _"Enabled"_. `aria-checked` is `"false"` from the first render and follows the host's `checked` (`src/button/switch-button.tpl.html`, `src/button/switch-icon-button.tpl.html`, `src/button/SwitchCore.ts`).
- The switch variants are controlled, as `mx-checkbox` and `mx-radio` are. `Space`, `Enter`, a pointer click and a `<label>` that names the host fire `click`, then `input`, then `change`, and change no state. `aria-checked`, the `checked` custom state and the form value change only when the consumer sets `checked`, so assistive technology never announces a state that the switch doesn't draw (`src/button/SwitchCore.ts`). An application that wants the switch to toggle sets `checked` in a `change` handler.
- The switch variants' `error` gives `.host` `aria-invalid="true"` and `required` gives it `aria-required="true"`. `useValidatable` writes them to the button directly, so neither state reaches a second node. Chromium's accessibility tree reports the button as invalid (`packages/core/src/traits/validatable.ts`, called from `src/button/SwitchCore.ts`; `tests/validatable.browser.test.ts`).

### Missing requirements

None known.

## Button Group

### Fulfilled requirements

- `mx-button-group` and `mx-connected-button-group` set `role="group"` on the host, providing an accessible grouping for contained controls (`src/button-group/button-group.ts`, `src/button-group/connected-button-group.ts`).
- Button group properties (`color`, `size`, `shape`, `disabled`) are shared to child buttons via context, so group styling stays consistent with the host (`src/button-group/useButtonGroupCore.ts`, `src/button/useButtonCore.ts`).
- `mx-connected-button-group` implements roving tabindex with Arrow/Home/End navigation across enabled buttons to support segmented control keyboard interaction (`src/button-group/connected-button-group.ts`).

### Missing requirements

- There is no labeling mechanism on the host (`aria-label` or `aria-labelledby`) or in templates, so groups can be exposed without an accessible name unless the consumer provides one (`src/button-group/button-group.ts`, `src/button-group/button-group.tpl.html`). [Docs]

## FAB

### Fulfilled requirements

- The component renders a native `<button>` inside the shadow DOM, so Enter/Space activation and button semantics are handled by the browser (`src/fab/fab.tpl.html`).
- Slotted label text is rendered inside the internal button, so extended FABs with visible text expose a native button name (`src/fab/fab.tpl.html`).
- `disabled` is forwarded to the internal `<button>`, so disabled FABs are unfocus-host and non-interactive (`src/fab/fab.ts`, `src/fab/fab.tpl.html`).
- The host's `aria-label` is copied to the internal `<button>` or `<a>`, so an icon-only FAB is named by `aria-label` on the host. The host's `aria-labelledby` and `aria-describedby` reach it as the elements of `ariaLabelledByElements` and `ariaDescribedByElements`, as in the Button section (`src/fab/FABCore.ts`, `packages/core/src/controllers/useARIA.ts`, `src/core/utils/useARIAReferences.ts`).
- Focus indicator styles are provided via the shared focus tokens and `:focus-visible` rules applied to `.host` (`src/core/styles/focus/focus.styles.css`, `src/fab/fab.ts`).
- The internal button explicitly sets `type="button"`, preventing accidental form submission (`src/fab/fab.tpl.html`).

### Missing requirements

- None noted.

## List

### Accessibility test notes

- `mx-list` exposes `role="list"` through `ElementInternals` (`src/list/list.ts`).
- Each item's host is its `listitem`, through `ElementInternals`, and has a box (`src/list/ListItemCore.ts`). No template carries a `role`, and the host's `role` attribute stays the consumer's.
- The host has a box because WebKit parents an item's shadow content by its box and its slotted light-DOM nodes by the DOM: past a `display: contents` host, the button, the link or the label text ends up outside its `listitem`. With a box, each item's content, control and slotted nodes are inside its `listitem` in Chromium, Firefox and WebKit.
- `mx-list-item` has no inner element: its shadow root holds the slots and their `.content` wrapper directly, and its host is its box (`src/list/styles/item/static-box.styles.css`). `mx-list-button-item` and `mx-list-link-item` wrap their `<button>` or `<a>` `.host`, which keeps its own role, name and focus. Their shadow roots delegate focus, which reaches the control through a box host in every engine.
- A consumer's `tabindex` on an `mx-list-item` host makes the host a tab stop, as on any element with a box, and the item doesn't suppress it. Its accessible node is its `listitem`, with no node of its own.
- In `mx-sortable-list`, a handle-less `mx-list-item` takes focus on its host, which is its `listitem`: the item writes `tabindex="0"` and the arrow-key description there where the consumer hasn't set them, and when it gains a handle or leaves the list it removes only the values that are still its own: a value anyone else writes or removes, at any time, is the consumer's (`src/list/useSortable.ts`). Its focus indicator draws on `:host(:focus-visible)`. The focused item is announced with its role and has no node of its own around it. `.plan/list-sortable-1/checks/list-a11y-roles.txt` reads Chromium's tree with the focused item.
- A drag lifts the item's host into the top layer, so the list keeps no gap for it.
- `tests/list/list-roles.browser.test.ts` checks the structure in every engine of the gate, and Chromium's own accessibility tree through CDP: one `listitem` per item, below the list, with each button and link inside its item and keeping its role and name. Firefox's and WebKit's trees were read with the probe in `.plan/list-roles-1/probes/list-roles.ts`.
- Interactive items keep their native control semantics: `mx-list-button-item` is operable and exposed as a button, and `mx-list-link-item` is exposed as a link, and is removed from the tab order when disabled (`src/list/list-button-item.ts`, `src/list/list-link-item.ts`).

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
- **Single selection is not enforced.** Each radio is its own control, so native radio grouping does not apply and same-named radios can all be checked simultaneously; the host application must enforce mutual exclusion. Pinned by `test/radio/radio.browser.test.ts`. [Docs]

These three gaps share one root cause and one intended fix: a grouping component (`mx-radio-group`) owning the wrapper role, accessible name, roving tabindex, and single-selection logic. `src/radio/spec-consistency.md` records this as a deliberate deferral, not a defect in `mx-radio` itself. Until it exists, the obligation sits with the host application and is documented in `src/radio/radio.mdx`.

## Text Field

### Fulfilled requirements

- Native `<input>` and `<textarea>` are used for single- and multi-line entry, so core text input semantics and IME behavior are provided by the browser (`src/text-field/text-field.tpl.html`, `src/text-field/multiline-text-field.tpl.html`).
- Focus delegation is enabled at shadow root creation, so pointer/focus interaction targets the internal editable field (`src/text-field/TextFieldCore.ts`).
- `disabled`, `inputmode`, `readonly` and `type` are forwarded to the internal field, preserving core native field behavior for those attributes (`src/text-field/TextFieldCore.ts`, `src/text-field/text-field.ts`).
- `error` gives the internal field `aria-invalid="true"` and `required` gives it `aria-required="true"`, written to the field directly by `useValidatable`. Chromium's accessibility tree reports the field as invalid and required (`packages/core/src/traits/validatable.ts`, called from `src/text-field/TextFieldCore.ts`; `tests/validatable.browser.test.ts`).
- Host `aria-*` attributes are mirrored to the internal field via `useARIA`, allowing consumer-provided ARIA naming/description/state (`src/text-field/TextFieldCore.ts`, `packages/core/src/controllers/useARIA.ts`).
- Slot observers conditionally add/remove `label`, `support`, and `counter` IDs in `aria-labelledby` / `aria-describedby` only when slot content is present and when the corresponding host ARIA attribute is not explicitly set; fallback IDs are also restored immediately when host `aria-labelledby` / `aria-describedby` is removed at runtime (`src/text-field/TextFieldCore.ts`, `packages/core/src/controllers/useARIA.ts`, `packages/core/src/controllers/useSlot.ts`).
- The visible shadow-DOM label is now natively associated with the internal control via `for="field"` and matching internal `id="field"`, so label activation behavior such as clicking the label to focus the field is preserved for both single-line and multiline variants (`src/text-field/text-field-core.tpl.html`, `src/text-field/text-field.tpl.html`, `src/text-field/multiline-text-field.tpl.html`).
- Focus indicator is shown via underline/outline changes on `:focus-within`, which matches expected text-field focus behavior (`src/text-field/styles/default/main.styles.css`, `src/text-field/styles/outlined/main.styles.css`).

### Missing requirements

- `autocomplete` and the native constraint attributes `minlength`, `maxlength`, `pattern`, `min`, `max` and `step` are not forwarded to the internal `<input>`/`<textarea>`. The constraint attributes are left out by design: validation is the consumer's, through `setCustomValidity`, and the field has no native validators. `required` announces the field as required and doesn't block submission (`src/text-field/TextFieldCore.ts`). [Docs]
