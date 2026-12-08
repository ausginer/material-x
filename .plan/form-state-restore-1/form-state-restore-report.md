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
  - **It failed only beside other files.** The file alone passed six runs out of six in WebKit, with the cores busy. The whole material-x browser project failed the row in three runs out of eight.
  - **The wait that times out is the one after `history.back()`, not the navigation away.** The frame goes from the other page to `about:blank` and stays there. CI's `:100:9` is that wait, in the source that CI ran.
  - **The navigation away adds an entry, after the form page has loaded.** At the navigation away, the form page's `readyState` is `complete`, its load event has finished, and so has the tester's and the top document's. `history.length` grows from 32 to 33, and from 4 to 5, in the two failures. In the failures, the entry before the row's own has the row's frame at `about:blank`.
  - **The mechanism is the [architect's ruling](#the-architects-ruling-on-reviewer-1-2026-12-07) below.** Files that run in parallel are in separate browser contexts, so they don't write to the row's history; the entries before the row's own come from the files that ran earlier in the same tab. The row's form page was the frame's first navigation from its initial `about:blank`, which replaces that entry, and WebKit sometimes recorded it so that `history.back()` reached the frame at `about:blank`. This report's first reading, that the parallel files' frames write to the tab's history, doesn't hold.

## The architect's ruling on `reviewer-1` (2026-12-07)

**Ruled 2026-12-07 by the architect, on `material-x/form-state-restore-1` at `03fdfa327`,** on the coordinator's request. The row stays in the parallel WebKit project, and it goes back only to a history entry that it made itself, by a navigation of its own frame from a completely loaded document. No configuration, decision or source changes.

**Read in Vitest 5.1.0's source, at `node_modules/@vitest/browser-playwright/dist/index.js` and `node_modules/@vitest/browser/dist/client/__vitest_browser__/orchestrator-DKafhqt6.js`:**

- **Files that run in parallel don't share a tab.** Each browser session opens its own page in its own browser context (`openBrowserPage` calls `createContext(sessionId)`, then `context.newPage()`). A page is its own top-level browsing context, so its history is its own.
- **Within a tab, the files run one at a time.** The orchestrator runs a session's files in sequence, each in a new tester iframe that replaces the last one.

So the history that the row traverses isn't written by the files beside it. The entries before the row's own come from the files that ran earlier in the same tab. That explains why the file alone, the first file in its tab, has a short history. The report's reading that parallel files' frames add entries to the row's history doesn't hold. The run's observations still hold: `history.back()` lands on an entry where the row's frame shows `about:blank`.

**The defect that the ruling repairs.** The row's form page is the frame's first navigation from its initial `about:blank` document. By HTML, that navigation replaces the initial entry and doesn't add one. How WebKit recorded it in the failures, so that the entry before the navigation away shows the frame at `about:blank`, wasn't read. The row depends on that recording, and it doesn't control the recording. Parallelism changes the timing and the tab's earlier history, and so it makes the failure more likely. It isn't the mechanism.

**What the row owes:**

1. **The frame's first navigation isn't the form page.** The frame first loads a page of the row's own, such as an empty blob page. When that document is completely loaded, after its `load` event has finished, the row navigates the frame to the form page. HTML adds an entry for a navigation from a completely loaded document that isn't the initial `about:blank` document. The entry that `history.back()` reaches from the other page is then one that the row made.
2. **The navigation away also starts from a completely loaded document,** as it does now: at that point the instrumentation read `readyState` `complete` and the `load` event finished.
3. **`history.back()` stays.** Chromium, Firefox and WebKit implement it. Nothing else in the tab navigates while the row runs, so one step back reaches the row's own form entry. The row may check that the form navigation and the navigation away each added one entry to `history.length`, but it doesn't have to.
4. **The change is in `navigateAndBack`, so it applies to all 12 rows,** and each row still passes in the three engines.

**What the implementer's evidence owes:**

- **The reading that found the failure, repeated on the repair:** the whole material-x browser project in WebKit with file parallelism on, at least eight runs, with the result of each run. This is evidence in the record, and no row repeats itself, so 591-Q1 (c) is kept. If any run fails the row, the unit stops and returns to the architect with what `whenAt` saw.
- **The first mutation row, run again:** `packages/material-x/src` at `614c22266` in Chromium, Firefox and WebKit. The repair changes the navigation of every row, and the mutation shows that the rows still catch the defect.
- **A correction of this report's paragraph on parallel files.** Its observations stay. The mechanism it gives is replaced with a reference to this ruling.

**Rejected:**

- **Run the file in WebKit with no other file beside it** (`repo:RD-12` property 11). Parallel files are in separate browser contexts, so this removes no entry from the row's history. A serial run still runs the file after other files in the same tab. It would also give up the 39 to 48 % shorter WebKit test step that property 11 recorded, for every file.
- **The Navigation API's `navigation.back()`.** It reaches the frame's own previous entry. That doesn't help when that entry is the one recorded wrongly, and whether WebKit implements it for a frame wasn't read. Repair 1 needs nothing that each engine doesn't already implement.
- **A separate top-level browsing context.** `userEvent.keyboard` sends keys to the tester page, so real input wouldn't reach the form. Rows 1 and 2 need real input.
- **A retry or a repeated row.** 591-Q1 (c).

## The ruling applied (2026-12-07)

On `8cef36057` merged with `main` at `e2d372ee9`, in slot `b`. The change is `09df4a5d8`.

- **`navigateAndBack` (all 12 rows).** The frame first loads a page of the row's own, an empty blob page that marks its body a task after its `load` event. `whenAt` waits for that mark, so the document is completely loaded. Then the row navigates the frame to the form page, so the entry that `history.back()` returns to is one that the row made. The navigation away and `history.back()` are unchanged, and there is no retry.
- **All 12 rows pass** in Chromium, Firefox and WebKit, one run each.

**The whole material-x browser project in WebKit, file parallelism on, 8 runs** ([`webkit-project.sh`](webkit-project.sh), [`checks/webkit-project.txt`](checks/webkit-project.txt)). This is evidence in the record, and no row repeats itself.

- No #214 row failed in any run.
- 7 runs passed whole: 2947 passed, 3 expected fail, 350 skipped.
- Run 1 failed one row, `button-disabled-press.browser.test.ts`'s _"should start no ripple when pressed"_. That is #627's intermittent WebKit failure, whose repair (#634) isn't on this branch.

**The first mutation, `packages/material-x/src` at `614c22266`, run again** ([`mutation-src.sh`](mutation-src.sh), [`checks/mutation-src.txt`](checks/mutation-src.txt)). The results are the same as in _Witnesses_:

| Engine   | Rows that fail                        |
| -------- | ------------------------------------- |
| Chromium | 11 of 12: every row but `mx-select`'s |
| Firefox  | 11 of 12: every row but `mx-select`'s |
| WebKit   | 3 of 12: property 1's first rows      |

**Checks.** `just fmt`, `just lint` and `just typecheck` in `packages/material-x` are clean on the changed file. _The feature proof's findings_ now gives the ruling's mechanism in place of the parallel-files reading, and keeps the observations.
