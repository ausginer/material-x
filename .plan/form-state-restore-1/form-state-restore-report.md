# #214: text fields and the slider restore their value after a navigation

The implementer's report for #214 r1, decisions read at `e2d372ee9`, implemented on `614c22266`.

## Firefox's `on`, read first

[`checks/restore-probes.txt`](checks/restore-probes.txt), from [`probes/restore-order.mjs`](probes/restore-order.mjs) and [`probes/restore-fixture.browser.test.ts.txt`](probes/restore-fixture.browser.test.ts.txt), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2:

- With the elements defined before the form is parsed, each engine hands each form-associated element its own state.
- With them defined after parsing, Chromium and WebKit still do. Firefox hands states out by an order that depends on the order of definition, and not by element. A text element's state reached the checkbox-like element, and, with `mx-checkbox` defined before the text fields, the checkbox's `on` reached `mx-text-field`, whose own state was lost.
- Firefox also sets the element's form value to the state that it hands over, before the callback runs. Chromium and Firefox leave `mx-checkbox`'s form value `on` after the restore, while the checkbox is unchecked.

So a repair that writes the state it is given would put `on` in a text field.

## The repair

- **Core (`packages/core/src/element.ts`):** `formStateRestoreCallback(state, mode)` passes both to each `formStateRestore` controller, with the types `FormStateRestoreState` and `FormStateRestoreMode`.
- **`TextFieldCore` and `mx-slider`:** while the value is the user's or a script's, `setFormValue` takes the state `<tag name>:<value>`. While it follows the `value` attribute, the state is `null`, so there is nothing to restore, as for a native field that wasn't edited. A `formStateRestore` controller, registered with `use`, restores only a string state that begins with the element's own tag name. Then it writes the value and the form value again, without an event. It writes the form value on every restore, so Firefox's write of another element's state doesn't stay.
- `mx-checkbox`, `mx-radio`, `mx-switch`, `mx-switch-button`, `mx-switch-icon-button` and `mx-select` register no `formStateRestore` controller (property 3).

## Witnesses

- Property 1: `packages/material-x/tests/form-state-restore.browser.test.ts`, one row per element. The form runs in an iframe whose history the row walks. It holds a native field, the element and a checked `mx-checkbox`, and an `unload` listener. The user types, or presses ArrowRight twice on the slider. After `history.back()`, the row reads the native field's value, the element's `value`, its form value, its drawing (`:state(populated)`, or the track's `--_fraction`) and the `input` and `change` events that reached the document. It passes in Chromium, Firefox and WebKit, and fails in each with `packages/material-x/src` at `614c22266`.
- Property 2: `packages/core/tests/element.browser.test.ts`, _"should pass the restored state and its mode to formStateRestore hooks (#214)"_. It fails with `packages/core/src` at `614c22266`.
- Property 3: for the review to read.

## Verification

- Chromium: core's browser suite, 515 passed, and material-x's whole browser suite, 3226 passed and 12 skipped. The witness file also passes in Firefox and WebKit.
- Format, lint and both packages' typecheck on each changed file.
- The 12 Chromium failures reported for #617 and #619 (`search-view.browser.test.ts`, `link-icon-button.browser.test.ts`) came from a stale build of `@ydinjs/core` in slot g. They are gone after `aube exec just build` in `packages/core`.

## Cases that #214 doesn't name, for the architect

- **Firefox, with a definition order that hands an element another's state.** With `mx-checkbox` defined before the text fields after parsing, `mx-text-field` gets the checkbox's `on` and never its own state. The repair keeps the field empty, with an empty form value, and doesn't restore the user's text. Property 1 can't hold there, because Firefox doesn't hand the state over. The witness defines the checkbox last, where each engine hands each element its own state, so it doesn't exercise the tag-name check.
- **`mx-checkbox`'s form value after a restore,** in Chromium and Firefox, is `on` while it is unchecked: the engines write it, and property 3 gives the checkbox no restore. Not read for the other controlled elements.
- **Autofill (`'autocomplete'`)** isn't read. The repair ignores a state without the element's tag name, so an autofilled value isn't written.
