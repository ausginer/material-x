# #212: a disabled fieldset disables the buttons, the split button, the FAB and the text fields

The implementer's report for #212 r1, decisions read at `e2d372ee9`, implemented on `614c22266`.

## The repair

Each element takes the platform's disabled state of a form-associated host through `useFormDisabled`. That state is set by the host's own `disabled` or by a disabled fieldset around it.

- `ButtonCore.ts`, `useButtonBehavior`: the button is disabled while its own `disabled`, the platform's state or its group's says so. `mx-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` take it. The link buttons aren't form-associated and keep their own `disabled` and their group's.
- `split-button.ts`: its two actions are in its shadow tree, where no fieldset reaches. The platform's state of the host sets its internal group's `disabled`, and the host's `disabled` is no longer transferred to the group on its own.
- `fab.ts`: `mx-fab` is form-associated, as #212's property 3 asks under `repo:RD-125` property 1, and the platform's state disables its `<button>`. It reads no ancestor.
- `TextFieldCore.ts`: the platform's state disables the input or textarea, in place of the transfer of the host's attribute.

The consumer's `disabled` attribute and property aren't written.

## Witnesses

`packages/material-x/tests/fieldset-disabled.browser.test.ts`:

- Property 1, for each of the eight elements: no focus from `focus()` or from Tab, no `click`, `input`, `change` or `secondaryaction` from Space, typing or a press on each native control, an unchanged text field value, and the drawn styles of each shadow element equal to those of the element with its own `disabled`.
- Property 2: `mx-button` in a connected button group in three orders of removal, and `mx-fab` and `mx-text-field` in two. Each order stays unfocusable until the last source goes, then takes focus, and `disabled` reads `false` with no attribute. A row also reads that a fieldset doesn't change the consumer's `disabled`.
- Property 3: property 1's rows for `mx-fab`.

**Mutation.** With `src/` at `614c22266`, in Chromium, 27 of the 40 rows fail. The drawing rows pass there except `mx-fab`'s, because each other host already matches `:disabled` in a disabled fieldset. `mx-split-button`'s `focus()` row passes too: its host doesn't take focus from a script.

`tests/__snapshots__/traits-baseline.json` records `mx-fab`'s static `formAssociated`.

## Verification

- Chromium: the witness file, 40 passed. The package's whole browser suite: the same 12 failures as on `main` at `e2d372ee9` (`search-view.browser.test.ts`'s #594 rows and one `link-icon-button.browser.test.ts` row), and the rest pass.
- Format, lint and the package's typecheck on each changed file.

## Limits

- Firefox and WebKit were not run locally; CI runs them.
