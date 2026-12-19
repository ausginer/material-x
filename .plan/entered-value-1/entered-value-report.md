# A prerendered text field or slider holds its value in the markup, and keeps what the reader entered

#742 r1 and #778 r1, decisions at `d62fd5325`, on `material-x/entered-value-1`, with `main` at `7850fc2e6` merged in as `68af1c85f`. The decision is `repo:RD-189`, and the [plan](entered-value-plan.md) has the design. The rows were read in Chromium, and the other engines are CI's.

**The repairs, in the plan's order.**

1. **#742:** `TextFieldCore`'s `value` attribute handler writes the inner field's `defaultValue` after its value, so a serialized root holds the attribute (`RD-189` property 1). The fixture's new page, `packages/site/tests/fixture/pass/pages/values.astro`, holds the two fields, and joins PL-2's and PL-3's paths.
2. **#778, the slider's default value:** the range has `min="0"` in `slider.tpl.html`, and takes `0` when the host's `min` is absent or isn't a number. It takes the host's `value` as its `value` attribute (properties 1 and 2). A slider joins `values.astro`. The row _"should never write the value attribute of the input"_ is gone.
3. **#778, the edited value:** `packages/material-x/src/core/utils/readEdit.ts` reads the declarative root's `.input` before the new root is attached. `TextFieldCore` writes the edit and its selection to its field and is dirty. The slider takes the number as the one asked for last. Neither takes a restored form state when there is an edit. The slider's sheet has a rule for `:host(:not(:defined)) .input` under `(pointer: coarse)` (properties 3 to 8). The three elements' doc comments have a **Prerendering** paragraph (#778's property 1).
4. **#778, the filter:** `tree-filter.ts` starts its query from the field's `value` (#778's property 2).

**The rows.**

| Property | Rows |
| --- | --- |
| `RD-143` 3, #742 | `snapshot-fixture.node.test.ts`, _"#742: the value of a text field before the upgrade"_: 4 rows, off and held |
| `RD-189` 1 and 2, fields | `text-field.browser.test.ts`, _"%s default value in the root (#742)"_: 8 rows for each field |
| `RD-189` 1 and 2, slider | `slider.browser.test.ts`, _"mx-slider default value in the root (#778)"_: 8 rows |
| `RD-189` 3 and 6 | `entered-value.browser.test.ts`: 4 rows for each of six cases, the three elements with and without `value`, and _"should stay empty after the upgrade"_. The form state after a navigation is in `form-state-restore` |
| `RD-189` 3 and 4 | `form-state-restore.browser.test.ts`, _"a restore of a prerendered element (#778)"_: 3 rows for each element. Two are without `value`. _"should give the browser the value entered in a prerendered %s with a value attribute before its upgrade as its state to restore"_ has `value="Ada"` edited to `Adabc`, or `value="30"` moved to 32 |
| `RD-189` 5 | `entered-value.browser.test.ts`: a backward selection for each field, and `type=email` and `type=number` |
| `RD-189` 7 | `entered-value.browser.test.ts`, _"a prerendered %s without an edit (#778)"_: a row for each element |
| `RD-189` 8 | `snapshot-fixture.node.test.ts`, _"#778: a pointer on a prerendered slider"_, Chromium alone: a finger, then a key; a mouse |
| #778 property 2 | `spec-page.node.test.ts`, _"should apply the text typed in the prerendered filter before the page’s scripts ran (#778)"_ |

`tests/support/frame-page.ts` holds the frame page that `form-state-restore.browser.test.ts` had, and can hold its definitions until the row releases them. The file's rows from before pass unchanged.

**The mutations,** each read in Chromium, and then reverted:

- No `defaultValue` write: the 12 serialization rows of the fields fail. With it written before the value, the two caret rows fail.
- No `min` on the range: the step row fails. No `value` attribute on the range: 7 of the slider's 8 rows fail.
- An upgrade that reads no declarative control: 29 rows of `entered-value` and `form-state-restore` fail, all of properties 3 to 5. The 3 rows of property 7 pass, as does every row from before the unit. The filter's row fails.
- On the [review ruling](review-ruling.md), the 3 rows with a `value` attribute, [read](checks/value-attribute-restore.txt) in Chromium. An upgrade that reads no declarative control fails them, with the 6 other #778 rows of the file. An upgrade that counts the prerendered control's value as an edit whenever it isn't empty, and a slider's whenever it isn't 50, fails these 3 rows alone.
- A restored state that replaces an edit: the 3 rows of property 4 fail.
- No coarse-pointer rule, and the filter's query starting empty: the finger's row and the filter's row fail. The mouse's row passes.

**What the design read and the code doesn't do.** The plan's reading 3 says that an `email` or a `number` field takes its caret at the start when the value is written before its type. The prototype wrote the type first. The value is now written while the field has the template's type, and _"should put the next key of a type=%s field at the end of the value"_ passes without the type's write in Chromium, Firefox and WebKit. The [readings](checks/entered-value-2026-12-17.txt) give that caret, in section 3, for the prototype's first form, which also wrote the default value before the value. So the code doesn't write the type. `RD-189` property 5 holds.

**Size,** in Brotli bytes, from `.scripts/size-reading.ts`. _Before_ is `7850fc2e6`. _Prototype_ is the plan's prototype patch on the same base:

| Row                               | Before | Prototype | After |
| --------------------------------- | ------ | --------- | ----- |
| `slider/slider`                   | 4436   | 4576      | 4576  |
| `text-field/multiline-text-field` | 5325   | 5435      | 5460  |
| `text-field/text-field`           | 11501  | 11630     | 11633 |
| `complete`                        | 54917  | 55116     | 55141 |

The other rows don't change. With the type's write put back, the three rows and `complete` read as the prototype's: removing that call costs 25 B in `multiline-text-field` and `complete` after Brotli. The code that the contract needs doesn't include the call, so it stays out (`CONTRIBUTING.md` §11), and the owner may rule otherwise (§17).

**Runs.** In Chromium: material-x's three projects, 9464 passed; the site's rows, 615 of 616 passed. The one that failed is PL-3's _"should draw / at 1280px, off, as upgraded"_ in `snapshot.node.test.ts`, on Home, and it passed when run again alone. In Firefox and WebKit: the two caret rows.

**Not read:** Firefox and WebKit for the rest, which CI runs; Safari; a physical phone and a pen.
