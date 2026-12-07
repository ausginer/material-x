# #214: text fields and the slider restore their value after a navigation

The implementer's report for #214 r2, decisions read at `e2d372ee9`, implemented on `614c22266`. Revision 2 rules this report's two cases for the architect, which the last section records.

## Firefox's `on`, read first

[`checks/restore-probes.txt`](checks/restore-probes.txt), from [`probes/restore-order.mjs`](probes/restore-order.mjs) and [`probes/restore-fixture.browser.test.ts.txt`](probes/restore-fixture.browser.test.ts.txt), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2:

- With the elements defined before the form is parsed, each engine hands each form-associated element its own state.
- With them defined after parsing, Chromium and WebKit still do. Firefox hands states out by an order that depends on the order of definition, and not by element. A text element's state reached the checkbox-like element, and, with `mx-checkbox` defined before the text fields, the checkbox's `on` reached `mx-text-field`, whose own state was lost.
- Firefox also sets the element's form value to the state that it hands over, before the callback runs. Chromium and Firefox leave `mx-checkbox`'s form value `on` after the restore, while the checkbox is unchecked.

So a repair that writes the state it is given would put `on` in a text field.

## The repair

- **Core (`packages/core/src/element.ts`):** `formStateRestoreCallback(state, mode)` passes both to each `formStateRestore` controller, with the types `FormStateRestoreState` and `FormStateRestoreMode`.
- **`TextFieldCore` and `mx-slider`:** while the value is the user's or a script's, `setFormValue` takes the state `<tag name>:<value>`. While it follows the `value` attribute, the state is `null`, so there is nothing to restore, as for a native field that wasn't edited. A `formStateRestore` controller, registered with `use`, restores only a string state that begins with the element's own tag name. Then it writes the value and the form value again, without an event. It writes the form value on every restore, so Firefox's write of another element's state doesn't stay.
- **The controlled elements (property 3):** `CheckableCore` (`mx-checkbox`, `mx-radio`, `mx-switch`), `SwitchCore` (`mx-switch-button`, `mx-switch-icon-button`) and `mx-select` each register a `formStateRestore` controller. It writes the form value again from the element's state: `checked` and `value`, or the selected option. It changes no state and fires no event.
- **Property 4:** the pages of `mx-text-field` and `mx-multiline-text-field` have a section _After a navigation_, and the slider's page a bullet in _Value and events_. Each says that the value comes back after a Back navigation that the back/forward cache doesn't serve. It also says that the value isn't restored when the browser hands the element another element's saved state, and that Firefox does so when the elements are defined after parsing, by their order of definition.

## Witnesses

`packages/material-x/tests/form-state-restore.browser.test.ts` walks an iframe's history. The page's module script defines the elements after the form is parsed, and an `unload` listener keeps the page out of the back/forward cache. Each row reads the native field, the element's `value`, its form value, its drawing, where it has one, and the `input` and `change` events that reached the document.

- **Property 1, first row,** for each of the three elements: the user types, or presses ArrowRight twice on the slider, and a checked `mx-checkbox` is defined last. It expects the user's value.
- **Property 1, second row:** the same, with `mx-checkbox` defined first. It expects the user's value or the attributes' value, a form value equal to `value`, and a drawing that agrees.
- **Property 2:** `packages/core/tests/element.browser.test.ts`, _"should pass the restored state and its mode to formStateRestore hooks (#214)"_.
- **Property 3,** one row each for `mx-checkbox`, `mx-radio`, `mx-switch`, `mx-switch-button`, `mx-switch-icon-button` and `mx-select`: the page sets `checked`, or the select's `value`, by property, and the markup doesn't. It expects the markup's state, no form entry and no event.

All 12 rows pass in Chromium, Firefox and WebKit.

**Mutations**, each run in the engines named:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `packages/material-x/src` at `614c22266` | 11 of 12 fail | 11 of 12 fail | the 3 first rows of property 1 fail |
| the tag-name check removed (any string state restored) | not run | the second row fails for both text fields | not run |
| the controlled elements' controllers removed | the 5 checkable rows fail | the 5 checkable rows fail | none fails |
| `packages/core/src` at `614c22266` (the core row) | fails | not run | not run |

`mx-select`'s row passes in every mutation, so it doesn't discriminate in today's engines. WebKit leaves the controlled elements' form values as they are. Chromium fails the second row at `614c22266` for the slider too: it writes the state that it hands over into the form value.

## Verification

- Chromium: core's browser suite, 515 passed, and material-x's whole browser suite, 3235 passed and 12 skipped. The witness file also passes in Firefox and WebKit.
- Format, lint and both packages' typecheck on each changed file.
- The 12 Chromium failures reported for #617 and #619 (`search-view.browser.test.ts`, `link-icon-button.browser.test.ts`) came from a stale build of `@ydinjs/core` in slot g. They are gone after `aube exec just build` in `packages/core`.

## The two cases, ruled in revision 2

- **Firefox, with a definition order that hands an element another's state.** With `mx-checkbox` defined before the text fields after parsing, `mx-text-field` gets the checkbox's `on` and never its own state. Revision 2 accepts this as the engine's limit. The element takes no other element's state, keeps its attributes' value, and its form value equals its `value` (property 1's second row). The pages document it (property 4).
- **`mx-checkbox`'s form value after a restore** was `on` in Chromium and Firefox while it was unchecked. Revision 2's property 3 asks each controlled element's form value to follow its state, and the controllers above write it.
- **Autofill (`'autocomplete'`)** isn't read. The repair ignores a state without the element's tag name, so an autofilled value isn't written.

## The feature proof's findings (2026-12-07)

On #621's [feature proof](../reviews/form-state-restore-1/feature-proof-claude.md), read at `f54039503` and merged with `main` at `8cc4c3b20`.

- **`reviewer-2`, fixed at `57757bd34`.** `probes/restore-order.mjs` is formatted, and `oxfmt --check . '!packages/**'` passes.
- **`reviewer-1`, stopped for a ruling.** The cause is read, and a sound repair needs a ruling on how the row's history traversal is isolated. The evidence is [`checks/webkit-history.txt`](checks/webkit-history.txt), with the instrumentation in [`probes/webkit-history-instrumentation.diff.txt`](probes/webkit-history-instrumentation.diff.txt).
  - **It fails only beside other files.** The file alone passed six runs out of six in WebKit, with the cores busy. The whole material-x browser project failed the row in three runs out of eight. WebKit runs the files in parallel (`fileParallelism`), and Firefox runs them serially.
  - **The wait that times out is the one after `history.back()`, not the navigation away.** The frame goes from the other page to `about:blank` and stays there. CI's `:100:9` is that wait, in the source that CI ran.
  - **The navigation away adds an entry, after the form page has loaded.** At the navigation away, the form page's `readyState` is `complete`, its load event has finished, and so has the tester's and the top document's. `history.length` grows from 32 to 33, and from 4 to 5, in the two failures.
  - **So `history.back()` traverses the tab's history, which the parallel files' frames also write to.** A length of 32 counts entries that the row didn't make. In the failures, the entry before the row's own has the row's frame at `about:blank`. Why WebKit records that entry wasn't read.
  - **The traversal can reach another file's frame as well.** It goes back one step in the tab, so it can step back another frame's navigation.
  - **What needs a ruling is how the traversal is isolated.**
    - Run the file with no other file beside it in WebKit, which changes the shared browser config's parallelism (`repo:RD-12` property 11).
    - Traverse with the Navigation API, whether WebKit confines it to the frame not read.
    - Another top-level browsing context, where the keyboard reaches the tester page and not that context.
    - No repeat and no retry is proposed.
