# PR #1144, Enter in `mx-text-field` submits its form: feature proof

**Files were read at:** `da0104ebd`, the head of `material-x/enter-submit-2` and of PR #1144. The code is `dd52ece46`, and the commit after it changes only two decisions' status. **Change reviewed:** against `main`, from `9c69b0142`.

**Governing records:** #1135 r1, [`repo:RD-251`](../../decisions/RD-251.md) and the [plan](../../enter-submit-2/enter-submit-plan.md). The [report](../../enter-submit-2/enter-submit-report.md) was read as a claim.

**Lens:** feature proof.

**Verdict: the implementation does what #1135 r1 and `RD-251` say, in the three engines, and no defect of it was found.** `verify` run `51962152507` passes on this head. One finding of tier A, `reviewer-1`, is about the decision: with a real keyboard in Chromium, Control with Enter submits from `mx-text-field` and not from a native field. The architect rules on it before the closure. The three others are of tier C.

## Scope

- **Read:** the whole diff, the hook against `RD-251` property 6, and the four places of the documentation.
- **Chromium, locally, unmutated:** four files of core's hooks, 37 of 37 tests, and material-x's behavior and spec files of the text fields, the buttons, the button groups and the slider, with those on validity, a disabled `<fieldset>`, restored state, entered values and the dialog, 3000 passed and 2 skipped.
- **Firefox and WebKit, unmutated:** from `verify` run `51962152507`, whose `firefox` and `webkit` jobs pass. `text-field-enter` has 27 of 27 in both, `useImplicitSubmission` 22 of 22 and `useFormActivation` 8 of 8.
- **Mutations repeated in the three engines:** the author's M1 to M7 and M10, his M8 in another form, and this review's R1. **In Chromium alone:** this review's R2 to R4. **Read from the author's Chromium record:** M9 and M11 to M14.
- **Probes:** a real key in the three engines, the plan's approach probe with the implementation in the three engines, a native field and `mx-text-field` in the same forms in the three engines, and the size.
- **Baselines:** the unit changes no style, no template and no visual row, and has no proposal, so no inspection is owed.
- **Not covered:** a real input method, a phone, Safari itself, and a real keyboard on Windows and macOS.

Other sessions used the container at the same time. This review ran one engine at a time.

## Findings

### Control with Enter submits in Chromium, and a native field doesn't: `reviewer-1`, tier A, the decision's

- **Current behavior:** in Chromium 158 on Linux, a real Control with Enter fires a `keypress` with the `key` `Enter` and the `keyCode` 10. A native `<input>` submits nothing at it. A host of `useImplicitSubmission` clicks the submit button and submits the form. The keypad's Enter with Control is the same. In Firefox both submit, and in WebKit neither does.
- **Contract:** `RD-251` property 4 has no rule for modifier keys, for the reason that _"the browsers submit their own fields at that event"_, and its _Why_ says that in Chromium the browser _"has already decided"_ about modifier keys there. The code follows the property. The reason doesn't hold for this key in Chromium.
- **Why it is a problem:** a person or a page that uses Control with Enter for something else gets a submission that a native field wouldn't make. The hook's JSDoc says that it submits _"as the browser does for a native text field"_.
- **Evidence:** the [readings](checks/real-keyboard.txt), by an X server's test keyboard in a headed browser. Playwright's key fires no `keypress` there, so neither the plan's readings nor a row can show it. The author's report named the case as unread.
- **Required property:** the decision says what Control with Enter does in Chromium, and the code and the JSDoc agree with it.

### The decision's limit on Alt and Meta doesn't hold for a real keyboard: `reviewer-2`, tier C, the decision's

- **Current text:** `RD-251`, _Known limits_, says of Alt or Meta with Enter: _"In Chromium and WebKit neither submits."_ The plan's reading 2 says that Control, Alt and Meta submit in Firefox alone.
- **Observed,** in the [same readings](checks/real-keyboard.txt) on Linux: Meta with Enter submits in Chromium and in WebKit, and Alt with Enter in WebKit. The native field and the hook do the same in each case, so no user sees a difference.
- **Required property:** the decision's text on modifier keys holds for a real keyboard, or says that it was read with Playwright's.

### In Firefox, no row tells a task from a microtask: `reviewer-3`, tier C, the record's

- **Current behavior:** the mutation M5, which reads the event in a microtask, fails 9 rows in Chromium and in WebKit, and none in Firefox.
- **Cause:** with Playwright's key, Firefox runs the microtask after all listeners of the key. With a real key it runs between two listeners, as in the other engines ([readings](checks/real-keyboard.txt)). So `RD-251`'s reason for a task holds in Firefox, and the test's key can't show it there.
- **Why it is a problem:** a mutation that a row catches in one engine and not in another needs a reason in the row or the contract, and neither has it.
- **Required property:** the record says why Firefox's rows can't show it.

### No row covers the choice that only a real `<input>` counts: `reviewer-4`, tier C, the implementer's

- **Current behavior:** without `control instanceof HTMLInputElement`, all 57 rows pass (R3).
- **Why it is a problem:** the check decides a case. Without it, an `mx-text-field` beside an `mx-multiline-text-field` whose `type` is `text`, in a form without a submit button, no longer submits. A native field submits there. `type` isn't a documented attribute of the multi-line field, so few pages can reach the case.
- **Required property:** a row fails when a control that isn't a native `<input>` or a host of the hook counts as a text field.

## The two choices, and the size

- **Nothing is submitted when the field has left the document.** This agrees with a native field in the three engines: when a listener for `keydown`, `keypress` or `change` removes the form or the field, nothing is submitted. One detail differs. When the form is removed at `keypress` or `change`, the browser still clicks the native button, and the hook doesn't. `CONTRIBUTING.md`, _Component listeners_, asks for no submission there and doesn't speak of the click. A form that only moves within the document is submitted by both. The author's row fails without the check, in the three engines.
- **Only a real `<input>` counts.** It is the literal reading of `RD-251` property 5, _"its own hosts, and native inputs"_, and a native field does the same. `reviewer-4` is about its row alone.
- **`mx-button` grows by 65 bytes in place of 17.** The author's five numbers after the change were read again and are the same. The ones before it were not. The 48 more come from the activation using the same function as the hook. With `main`'s own reading of the `type` kept beside it, `mx-button` has 8103 bytes, which is the estimate. But then the text field has 58 more and the whole library 34 more than now ([readings](checks/size.txt)). `RD-251` property 2 requires the one function, so the growth buys what the decision asks for.

The [readings](checks/native-and-package-chromium.txt) of both choices are also in [Firefox](checks/native-and-package-firefox.txt) and [WebKit](checks/native-and-package-webkit.txt).

## The properties

| Property | What was observed | Result |
| --- | --- | --- |
| `RD-251` 1, one hook of core | A public entry, called by `mx-text-field` alone. The multi-line field and the slider do what they did | holds |
| 2, the submit button | A host of `useFormActivation` counts by its `type`, under any name. One function reads the `type` for the activation and the hook | holds |
| 3, the button's `click()` | The button is the `submitter`. A disabled one, also by its group or its `<fieldset>`, and a canceled `click` submit nothing | holds |
| 4, the `keypress` and the task | A prevented `keydown` or `keypress` stops it from any element, a stopped propagation doesn't, and `change` comes first | holds as written, with `reviewer-1` on its reason |
| 5, without a submit button | It submits with one text field, counts the seven types and disabled fields, and leaves out the other types | holds |
| 6, what it reads | The form's `elements`, whether each is a known host or an `<input>`, and its `type`. It keeps nothing of them and looks at no other time | holds |
| #1135 1 to 4 | The rows of each property, in the three engines | hold |
| #1135 5, the documentation | `text-field.mdx` in both places, `button.mdx` and `icon-button.mdx` say each thing that the issue names | holds |

**The buttons' own activation is unchanged.** `type` absent, `submit` or an unknown word submits, `reset` resets and `button` does nothing, as before. The rows of `useFormActivation` and of the buttons weren't edited and pass in the three engines.

**The plan's approach probe,** run with the implementation, gives the plan's readings line for line in the three engines.

## The mutations

The [output](checks/mutations.txt) has the rows. Except for M5, the failed rows are the same in the three engines.

| Mutation | Whose | Property | Failed rows, core and material-x |
| --- | --- | --- | --- |
| M1, the text field without the hook | The author's | 1 | 0 and 14 |
| M2, `type === 'submit'` alone | The author's | 2 | 3 and 11 |
| M3, at `keydown` | The author's | 4 | 1 and 3 |
| M4, the event read at once | The author's | 4 | 2 and 7 |
| M5, the event read in a microtask | The author's | 4 | 2 and 7, and none in Firefox |
| M6, the form submitted in place of the `click` | The author's | 3 | 4 and 15 |
| M7, a submission at every Enter without a button | The author's | 5 | 8 and 4 |
| M8, the hook also in the multi-line field and the slider | The author's, changed | 1 | 0 and 2 |
| M10, no check of the document | The author's | The first choice | 1 and 0 |
| R1, no check of `defaultPrevented` | This review's | 4 | 1 and 1 |
| R2, the hook's own hosts not counted | This review's | 5 | 14 and 3, in Chromium |
| R3, no check for an `<input>` | This review's | The second choice | **None,** in Chromium |
| R4, the button's `type` not read | This review's | 2 | 3 and 2, in Chromium |

## Reproduction

- [The real key](probes/real-keyboard-run.cjs.txt), with its [page](probes/real-keyboard-page.html.txt) and its [keyboard](probes/real-keyboard-keys.py.txt).
- [A native field and the package's in the same forms](probes/native-and-package.browser.test.ts.txt).
