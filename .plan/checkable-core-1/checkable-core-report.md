# `mx-checkbox` and `mx-radio` move onto the switch's core: the report

The implementation of #562 (`repo:RD-133`), on `material-x/checkable-core-1`, against the [plan](checkable-core-plan.md). Implemented in slot e from `a74232511`. The checks are in [`checks/implementation.txt`](checks/implementation.txt).

## What changed

- **C1, the core.** `HostCheckableCore.ts` is `CheckableCore.ts`, with `useCheckableCore` and `useCheckableBehavior`, and the `<input>` core is deleted. `CheckableCoreProps` is the traits' props, and `SwitchProperties` is that type. `useCheckableCore` adopts the press-target sheet and the activator's sheet, `core/elements/styles/activator.css.ts`, which holds the `.activator` rule that the switch's sheet had. It sets the internals' `ariaChecked` to `false` until `checked` is set.
- **The inert flag.** `useCheckableBehavior(host, activator, anchor, keys, firesWhenChecked)`. While the host is checked, an activation fires `input` and `change` only if `firesWhenChecked` is set. The `click` fires either way. The checkbox and the switch pass `true`, the radio `false`.
- **C2, the templates.** Each element's template is the switch's activator around its parts: the checkbox's `.press-target`, `.indicator`, `.icon` and `.ripple`, and the radio's `.press-target`, `.off`, `.on` and `.ripple`. The activator has no part.
- **C3, the elements.** The checkbox's role is `checkbox` and the radio's `radio`, and both pass `[]` as `keys`. Each passes `.ripple` to `useRipple`, and adopts the focus-indicator sheet, `core/elements/styles/main.css.ts`. The checkbox's `checked` and `indeterminate` handlers set `ariaChecked` to `mixed` while `indeterminate` is set, and otherwise to `checked`. They run after the core's. `input.indeterminate` and the `change` listener that restored it are gone. The JSDoc drops `@csspart impl`, names the four ways to name the element and lists the `@state`s.
- **C4, the sheets.**
  - `.activator` is a one-cell grid in both elements' sheets, so the parts keep their boxes in the activator, which is now their containing block.
  - The focus layer is `:host(:focus-visible) .activator .ripple::before`. The extra `.activator` keeps it above the ripple's `:host(:hover) .ripple::before`.
  - The focus indicator is on `:host(:focus-visible) .indicator` in the checkbox and `:host(:focus-visible) .off` in the radio.
  - The checkbox's box, `:host::after`, has empty alternative text (`content: '' / ''`). With `content: ''`, Chromium adds a `generic` node inside the checkbox, and N2 fails. Empty alternative text drops that node and keeps the box.
- **C5, the documents.**
  - `architecture.md` lists both elements under _Host box_.
  - `checkbox.mdx` and `radio.mdx` name the four ways to name the element. They no longer have the `impl` line or the radio's `<input type="radio">` sentence, and they say that `Space` alone activates the element.
  - `checkbox/spec-consistency.md` names the mixed state. Both elements' focus-ring lines name the shared sheet, not the core.
  - In `accessibility.md`, the radio's fulfilled requirements describe the host as the control.

## Validation anchors

The element that each element passes the core, at which reported messages point:

| Element       | Anchor       |
| ------------- | ------------ |
| `mx-checkbox` | `.indicator` |
| `mx-radio`    | `.off`       |
| `mx-switch`   | `.handle`    |

## Rows

New rows:

| Row | Where |
| --- | --- |
| N1, N2 | `tests/core/elements/CheckableCore-a11y.browser.test.ts`, _"%s accessibility tree"_, Chromium only. The tree rows for the checked, fieldset-disabled and invalid states are there too |
| N3, N9 | the same file, _"%s accessibility through the platform"_, every engine |
| N4 | `tests/checkbox/checkbox.browser.test.ts`, _"mx-checkbox mixed"_. Chromium's tree reading is in the a11y file, _"mx-checkbox mixed in the accessibility tree"_ |
| N5 to N8 | `tests/core/elements/CheckableCore.browser.test.ts`, over the three elements. N7 runs for the checkbox and the radio, and the radio has a same-named sibling |

The arrow, `Home` and `End` rows of N7 wait for the page's scroll to stop, then reset it. Those keys scroll the page, as they do on a native control. Chromium's smooth scroll then moved the next row's element away from its press while the press ran. Run alone, a file's checkbox rows failed _"should fire click, input and change on a press"_. The full file passed only because of its order.

Every row passes in Chromium: material-x's full suite, 114 files. The core file, the a11y file and the checkbox's and radio's browser files pass in Firefox and WebKit, 143 rows. CI runs the rest in those engines.

## Witnesses

Each mutation was applied alone, in Chromium, and failed its row (`checks/implementation.txt`):

| Mutation | Row that fails |
| --- | --- |
| the role left out of the checkbox's or the radio's `aria` | N1, N2, the tree's states and N3 |
| the activator without `aria-hidden` | N2's _"should have no node inside the checkbox"_ |
| the `mixed` branch removed | N4's two `mixed` rows, and the tree's `mixed` row |
| the checkbox's handlers ordered before the core's | N4's _"should be mixed while indeterminate, with checked unset and set"_ |
| `delegatesFocus: true` | N5's four focus rows for each element |
| `'Enter'` in the checkbox's or the radio's `keys` | N7's _"should fire nothing on Enter"_ |
| the radio's flag set to `true` | N8's _"should fire click and neither input nor change while checked"_ |
| `part="impl"` on the activator | N9's _"should have no part impl"_ |

## Changed rows

| Row | Change | Reason |
| --- | --- | --- |
| `CheckableCore.browser.test.ts`, the synchronize-to-control rows (`checked` property and attribute, `value`, `name`, `disabled`), _"should retarget a host click to the internal control"_, _"should delegate focus to the native control"_ | gone | the control they read is gone |
| the same file, the event interface and flag rows, the unchecked-after-click and change-handler rows, the external label row | read the host | the host is the control |
| `checkbox.browser.test.ts`, _"should use a native checkbox control"_ and _"should synchronize indeterminate to the native control"_ | gone, N4 replaces the second | no native control |
| the same file, _"should stay indeterminate … after a click without a handler"_ | reads the host and `:state(indeterminate)` | as above |
| `radio.browser.test.ts`, _"should use a native radio control"_ | gone | no native control |
| the same file, the grouping row | expects `first.checked` and says why | same-named radios still don't group |
| `validatable.browser.test.ts` | the two elements' `control` is `null` | as the switch's |
| `focus-layer.spec.browser.test.ts` | `control: null` for the checkbox, the checkbox with `error` and the radio; `tabTo` expects the host focused and no focused element in its shadow root | the host is the control |
| `axe.browser.test.ts` | the `label` violations for `mx-checkbox > #input`, `mx-radio > #input` and `#c > #input` are gone, and the run reports none for the two elements | no `<input>` to be unnamed |
| `ripple.browser.test.ts` | presses at `.host`, or at the host where it is the control | neither element has `.host` or an `<input>` |
| `ripple-wiring.browser.test.ts` | measures `.host`, without the dead `input` branch | the checkbox and the radio already were in it, and are boxes themselves |
| `CheckableCore.spec.browser.test.ts` and its fixtures | renamed `checkbox-radio.spec.*`; the description says they read the two elements' shared drawing; the rows are unchanged | not the core's rows |

No visual row runs locally. The drawing should be unchanged: the parts keep their boxes, and empty alternative text doesn't draw. CI's visual rows check this.

## Sizes

Brotli, `just size`:

| Entry               | Before  | After   | Change |
| ------------------- | ------- | ------- | ------ |
| `checkbox/checkbox` | 4.81 kB | 5.14 kB | +6.9%  |
| `radio/radio`       | 4.27 kB | 4.59 kB | +7.5%  |
| `switch/switch`     | 5.25 kB | 5.31 kB | +1.1%  |

- **The checkbox and the radio** carry the host-control behaviour that the `<input>` gave them before:
  - focus by `tabindex` (`AttributeClaimer`);
  - `Space` with `:state(pressed)`;
  - `useFormDisabled` and `useConnected`;
  - the activator's command handler, sheet and button.

  The traits' `use*` functions and `useClickActivation` are gone. The plan expected this trade. The two entries don't share the switch's chunk, so the gain is larger than the loss.

- **The switch** grows by 60 B. The activator rule moved from its sheet into a sheet module that the three elements share, and the core has the `firesWhenChecked` branch. The switch has no code of its own beyond that.

## Repair of `reviewer-1`

From `3cdd035e6`, on the [feature proof](reviews/feature-proof-claude.md#reviewer-1)'s finding. The keyboard-focused host of `mx-checkbox` and `mx-radio` drew the browser's own focus ring, besides Material's indicator.

- **Change:** `outline: none` on each element's `:host`, as `mx-switch`'s `:host` has. The indicator is still the `.indicator` outline on `:host(:focus-visible)`, so each element draws Material's indicator and focus layer and nothing else, as it did before the move.
- **Row:** `focus-layer.spec.browser.test.ts` › _focus indicator_ › _"should draw no browser focus ring on the host on keyboard focus"_. It checks each case's host after `Tab`: the button, the two switch buttons, the checkbox, the checkbox with `error` and the radio. It is not a visual row, so it runs in Firefox and WebKit too, where no visual row runs.
- **Witness:** with the two `outline: none` declarations removed, the row fails for the checkbox, the checkbox with `error` and the radio in Chromium (3 failed, 5 passed).
- **Runs, with the repair:**
  - Chromium: the `spec` project's `focus-layer`, checkbox and radio files, 116 passed and 1 skipped, and the `browser` project's checkbox, radio and `core/elements` files, 162 passed;
  - Firefox and WebKit: the new row, 8 passed in each;
  - the material-x typecheck passes.
- **Visual rows:** not run locally, because the baselines are CI's (see the feature proof's _Not covered_). The repair removes only the ring that CI's two failing images showed. The recorded baselines have no ring, so they are expected to pass unchanged, and none is recorded again. CI's `chromium` job checks this.
- **Sizes**, Brotli: `checkbox/checkbox` 5.14 kB, unchanged; `radio/radio` 4.60 kB, +0.01 kB; `switch/switch` 5.31 kB, unchanged.
