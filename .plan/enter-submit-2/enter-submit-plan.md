# Enter in a text field submits its form — plan

**Planned 2026-12-25 by the architect, on `material-x/enter-submit-2`,** for [#1135](https://github.com/ausginer/material-x/issues/1135), from `main` at `4e6cd36db`. The finding has the required properties and their witnesses, and [`repo:RD-251`](../decisions/RD-251.md) the mechanism, its limits and its reasons. This plan restates none of them. The unit is ready for an implementer.

## What a page and its users see

- Enter in `mx-text-field` submits its form, through the first submit button, native or the package's.
- A page changes nothing, unless it has a listener of its own for Enter in a form. Such a listener prevents the key's default, or the form is submitted twice.

## Readings

1. **The evidence of #1135,** by #1136: what Enter does today in the package's fields and in native ones.
2. **What a native field does, event by event** ([probe](probes/implicit-submission.browser.test.ts.txt), readings in [Chromium](checks/implicit-submission-chromium.txt), [Firefox](checks/implicit-submission-firefox.txt) and [WebKit](checks/implicit-submission-webkit.txt)):
   - `keydown`, `keypress`, `change`, the button's `click` and `submit` come in this order, in one task. A task that a `keydown` listener sets runs after all of them.
   - **With a modifier key:** Shift with Enter submits in the three engines. Control, Alt and Meta submit in Firefox alone.
   - A held Enter submits again at each repeat. A read-only field submits. A disabled text field counts among the text fields, and a date input doesn't.
   - The first submit button counts also when it is hidden, and when it is an image.
   - **A `<form>` in the shadow tree** around the `<input>` is submitted in Firefox alone.
   - **An Enter that closes a dialog at `keydown`** goes on as a `keypress` at the element that gets the focus back. There it submits that element's form, or presses the button, in the three engines, unless the `keydown` was prevented. The pickers' plans use this.
3. **The approach in the package's own elements** ([rows](probes/approach.browser.test.ts.txt), readings in [Chromium](checks/approach-chromium.txt), [Firefox](checks/approach-firefox.txt) and [WebKit](checks/approach-webkit.txt)), with a scratch form of the two hooks that isn't kept: each case that the probe has does what the finding asks, in the three engines. It has no key of an input method. A click on an `mx-button` is listed twice there, because the probe listens in the capture phase above it.
4. **The size** ([readings](checks/size.txt)): 111 bytes in the text field's entry and about 210 in `complete`.

## Approach

**`@ydinjs/core` gets `useImplicitSubmission`, and `mx-text-field` calls it.** `RD-251` has the choice between the event, the task and the mark of a button, with what was rejected. The rest is the implementer's:

- **The hook's arguments are the host and the element of its shadow tree that hears the key.** The time picker will give it the element around its two fields, and not one `<input>`.
- **It is called by `mx-text-field` and not by the core** that it shares with the multi-line field.
- **The `type` that decides a button's activation and the `type` that makes it a submit button** are read by one piece of code, so that they can't come apart.

## Work

1. **Core:** the hook, its entry in `files.json` and `package.json`, its line in core's README, and what `useFormActivation` adds. Both hooks' JSDoc says what the pair does.
2. **`mx-text-field`:** the call, and one paragraph of its JSDoc on Enter in a form.
3. **The rows** that #1135 names. The hook's own are in core's suite with a minimal host, as `useFormActivation`'s are, and the elements' in material-x's. Those with a key use real keys, except the two that dispatch a key of an input method.
4. **The documentation** that #1135 property 5 names.
5. **The records:** the status sentences of `RD-251` and of `RD-125`'s amendment of 2026-12-25, once the pull request has its number. The pull request says `Closes #1135`, and its description names the size of the three entries.

**Not in this unit:** `.agents/docs/accessibility.md` has a section on the text field. A line there on Enter is project documentation and goes in a unit of its own.

## Who waits for it

- **The date and the time pickers** (#936, #939) use the hook in their fields. Their decisions and rows for Enter are on `proto/date-pickers-1` and `proto/time-pickers-1`.
- **The scroll field** (#956): `repo:RD-225` property 10, on `proto/scroll-field-1`, already says that Enter with `mode="input"` does what it does in `mx-text-field`. It stands, and that element calls the hook.

## Stopping boundary

The implementer returns to the architect when an engine doesn't fire `keypress` for a plain Enter in the field, when the hook needs more of the form than `RD-251` property 6 allows, or when an existing row submits a form that it didn't submit before.

## Not read

- A real input method, a phone, and Safari itself. That an input method's Enter fires no `keypress` is the reason to need no rule for it, and is taken from how the browsers submit their own fields at that event.
- Control with Enter in Chromium with a real keyboard. Playwright's key fires no `keypress` there.
- Password managers and autofill, on which nothing here acts.
