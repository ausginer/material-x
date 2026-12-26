# Enter in a text field submits its form — report

#1135 r1, decisions at `5ffb2398d`, on `material-x/enter-submit-2`, with `main` at `9c69b0142` merged in as `b6e38b0c8`. The decision is [`repo:RD-251`](../decisions/RD-251.md), and the [plan](enter-submit-plan.md) has the design. The rows were read in Chromium, and the other engines are CI's.

**What changed.**

- **`@ydinjs/core` has `useImplicitSubmission(host, target)`,** a public entry. It listens for `keypress` on `target`, and in a task of its own walks the form's `elements` once.
- **`useFormActivation` keeps its hosts in a `WeakSet`.** `isSubmitButton`, in the same module, reads the `type` for the activation and for the hook. The module has to export it for the hook, so it is marked `@internal` and isn't in the API reference.
- **`mx-text-field` calls the hook** with its `<input>`. `TextFieldCore` doesn't change.
- **The documentation** is in the four places that property 5 names, and in the JSDoc of `mx-text-field`. The `@event click` lines of `mx-button` and `mx-icon-button` name Enter in a text field as a source of a `click` aimed at the element, which `CONTRIBUTING.md`, _Component listeners_, asks for.

**Two choices that the decision doesn't state.**

- **When the field is out of the document by the time of the task, nothing is clicked or submitted,** as `CONTRIBUTING.md`, _Component listeners_, asks of work that stands in for a native activation. A page's listener for the key or for `change` can remove the form. A row in core's suite covers it.
- **A native text field is an `HTMLInputElement` of one of the seven types,** and not any control with such a `type`. `mx-multiline-text-field` has the `type` property too, and it isn't a single-line field.

**The rows.**

| Property | Rows |
| --- | --- |
| `RD-251` 1, #1135 4 | `text-field-enter.browser.test.ts`: one for `mx-multiline-text-field` and one for `mx-slider` |
| `RD-251` 2 | The same file: a row for each `type` beside two fields. `useImplicitSubmission.browser.test.ts`: a host of `useFormActivation` with a name of its own |
| `RD-251` 3, #1135 2 | The same file: a cancelled `click`, and a disabled `<button>`, `mx-button` and `mx-button` of a disabled group, each before a second button that isn't disabled |
| `RD-251` 4, #1135 3 | The same file: Shift, a prevented `keydown` and `keypress`, and the two keys of an input method. Core: a prevented `keypress` above the form, and a stopped propagation |
| `RD-251` 5, #1135 2 | The same file: one field, two fields, a disabled native field, and a checkbox with a date input. Core: each of the seven types, and six others |
| #1135 1 | The same file: `<button>`, `mx-button` and `mx-icon-button`, each with one field and with two |

**The mutations.** Each of the 14 fails at least one row ([readings](checks/mutations-chromium.txt)). Without the hook in `mx-text-field`, which is the state before the repair, 14 of the 27 rows fail, the six of property 1 among them.

**Checks,** in Chromium: core's whole suite, and material-x's behavior and spec rows of the text fields, the buttons, the button groups and the slider, with the files on validity, a disabled `<fieldset>`, restored state, entered values, axe, private properties and default keywords. No row from before the unit changed. Lint and typecheck pass in both packages, and the legacy scan has no finding.

**Size,** in Brotli bytes by `just size`, both read on 2026-12-26 on one installed tree:

| Entry | Before | After | Change | `RD-251`'s estimate |
| --- | --- | --- | --- | --- |
| `text-field/text-field` | 12339 | 12449 | +110 | +111 |
| `button/button` | 8086 | 8151 | +65 | +17 |
| `button/icon-button` | 8457 | 8432 | −25 | +6 |
| `text-field/multiline-text-field` | 5832 | 5832 | 0 | 0 |
| `complete` | 57957 | 58134 | +177 | about +210 |

`mx-button` costs 48 bytes more than the estimate, and `mx-icon-button` 31 less, for the same code of core. How well each bundle compresses is the likely cause, which wasn't examined.

**Not read.**

- Firefox and WebKit with this implementation, which are CI's.
- A real input method, a phone and Safari itself, as in the plan.
- Control with Enter in Chromium on a real keyboard. Playwright's key fires no `keypress` there. If a real one does, the hook submits, because it has no rule for modifier keys.

**The repair after the feature proof,** added 2026-12-26 for #1135 r2, decisions at `ed17c5713`, with `main` at `4e6a142e8` merged in as `bec93d12a`. The hook now acts on a `keypress` whose `charCode` is 13, in place of one whose `key` is `Enter`, so Control with Enter submits nothing in Chromium. This replaces what _Not read_ says of that key. ESLint's `no-deprecated` is disabled for that one line.

| Finding | Row | Fails on |
| --- | --- | --- |
| `reviewer-1` | `text-field-enter.browser.test.ts`: a dispatched `keypress` of Control with Enter whose `charCode` is 10 submits nothing | A hook that looks at the `key` alone (M15) |
| `reviewer-1` | The same file: a dispatched `keypress` of Enter whose `charCode` is 13 submits | A hook that takes another `charCode` (M17) |
| `reviewer-4` | `useImplicitSubmission.browser.test.ts`: a form-associated element of the type `text` that is neither an `<input>` nor a host of the hook doesn't count | A hook that counts any control of such a type (M16) |

M15 and M16 fail these rows alone ([readings](checks/mutations-repair-chromium.txt)). The row for a form that leaves the document existed, and still fails without the check (M10).

The size, in Brotli bytes on the merged tree:

| Entry | `main` | Without the repair | With the repair | Unit against `main` |
| --- | --- | --- | --- | --- |
| `text-field/text-field` | 12290 | 12526 | 12540 | +250 |
| `button/button` | 8086 | 8151 | 8151 | +65 |
| `button/icon-button` | 8457 | 8432 | 8432 | −25 |
| `text-field/multiline-text-field` | 5840 | 5840 | 5840 | 0 |
| `complete` | 58081 | 58333 | 58244 | +163 |

The repair costs the text field 14 bytes. Before the merge, the unit cost it 110. The same code costs 236 on the new `main`, whose own change of the text field took 49 bytes from the entry. How the bundle compresses is the likely cause, which wasn't examined.

The repair wasn't run with a real keyboard. The rows dispatch the two events, with the `charCode` that the [architect's readings](checks/keypress-charcode.txt) give.

**Owed by project documentation,** in a unit of its own: the _Text Field_ section of `.agents/docs/accessibility.md` says nothing of Enter in a form. It owes a line that Enter in `mx-text-field` presses the form's first submit button, native or the package's, through `useImplicitSubmission`, and that a prevented `keydown` or `keypress` stops it.
