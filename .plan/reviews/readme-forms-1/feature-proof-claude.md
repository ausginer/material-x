# PR #701 — feature proof of the material-x README's form-associated components (#417)

**Files read at:** `65d9a901c`, the head of PR #701 (`material-x/readme-forms-1`), from `origin`, checked out detached in slot e. Its base is `origin/main` at `09f936a2e`. The source claims were also read at `origin/main`'s tip, `61be9392a`. The head didn't change during the review.

**Subject:** the change to `packages/material-x/README.md` (one file, 5 lines added and 1 removed). The paragraph lists the form-associated components in three groups:

1. `mx-checkbox`, `mx-radio`, `mx-switch`, `mx-switch-button`, `mx-switch-icon-button`, `mx-select`, `mx-slider`, `mx-text-field` and `mx-multiline-text-field` _"submit a value under their `name`"_;
2. `mx-button` and `mx-icon-button` _"submit or reset the form, by their `type`"_;
3. `mx-fab` and `mx-split-button` _"submit nothing: they only follow a disabled `<fieldset>` around them, as every form-associated component does"_.

**Verdict: no findings.** Each sentence holds in the source and in the three engines, and the list is complete on `main`.

## `verify`

Run [48590374723](https://github.com/ausginer/material-x/actions/runs/48590374723) on `65d9a901c` passed: `chromium`, `firefox`, `webkit`, `static`, `docs`, `measurements`, `scope` and `system-deps` (3). `records` and `deploy` were skipped.

## Readings

1. **The list is complete.** At `61be9392a`, 13 classes of `packages/material-x/src` set `static override formAssociated = true`: `button`, `icon-button`, `split-button`, `switch-button`, `switch-icon-button`, `checkbox`, `fab`, `radio`, `select`, `slider`, `switch`, `text-field` and `multiline-text-field`. No defined element's class extends one of them. The README's three groups name these 13, each once. The chips aren't on `main`.

2. **The mechanisms, in the source at `61be9392a`:**
   - group 1: `ElementInternals.setFormValue` in `CheckableCore` (`mx-checkbox`, `mx-radio`, `mx-switch`), `SwitchCore` (`mx-switch-button`, `mx-switch-icon-button`), `TextFieldCore` (both text fields), `select.ts` and `slider.ts`;
   - group 2: `useFormActivation` in `button.ts` and `icon-button.ts`, which submits for `type="submit"` and no `type`, resets for `type="reset"`, and does nothing for `type="button"`;
   - group 3: `fab.ts` and `split-button.ts` call `useFormDisabled` and neither `setFormValue` nor `useFormActivation`;
   - _"as every form-associated component does"_: each of the 13 reaches `useFormDisabled`, directly or through `useButtonBehavior` (`mx-button`, `mx-icon-button`, and the switch buttons through `SwitchCore`), `CheckableCore` or `TextFieldCore`.

3. **The three groups in a page, in Chromium, Firefox and WebKit** ([`probes/readme-forms.browser.test.ts`](probes/readme-forms.browser.test.ts), [transcript](checks/readme-forms.txt)). The probe was copied into `packages/material-x/tests/` to run, and deleted after. The results are the same in the three engines:
   - `new FormData(form)` of a form that holds the 13 components, each with a `name`, has 9 entries, one for each component of group 1 (`checkbox=on` … `multiline-text-field=m`). None of groups 2 and 3 adds an entry;
   - a click on the native button of `mx-button` and `mx-icon-button` submits the form for no `type` and for `type="submit"`, with the host as `submitter`, resets it for `type="reset"`, and does nothing for `type="button"`. `mx-fab` and `mx-split-button`'s leading action do neither, for each `type`;
   - in a `<fieldset disabled>`, each of the 13 matches `:disabled`, has a disabled element in its shadow tree (other than `mx-select`, which has none), and doesn't take focus from `focus()`. `mx-split-button`'s disabled element is its connected button group.

4. **Elsewhere.** No other document of the repository lists the form-associated components. The pull request's description agrees with the change.

## Not read

- Form state restoration after a navigation, and `formResetCallback`. The README doesn't mention them.
- Whether `mx-button`'s `name` and `value` are added as the submitter's entry when it submits. The README doesn't claim it.
