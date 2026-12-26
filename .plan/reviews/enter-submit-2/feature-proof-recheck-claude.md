# PR #1144, Enter in `mx-text-field` submits its form: recheck

**Files were read at:** `1809b750c`, the head of `material-x/enter-submit-2` and of PR #1144. **Change reviewed:** from `da0104ebd`, which the [first proof](feature-proof-claude.md) read: the amended decision `ed17c5713`, the merge `bec93d12a` of `main` at `4e6a142e8`, and the repair `1809b750c`.

**Governing records:** #1135 r2, [`repo:RD-251`](../../decisions/RD-251.md) at `ed17c5713`, and the [plan](../../enter-submit-2/enter-submit-plan.md), _The repair after the feature proof_.

**Lens:** feature proof.

**Verdict: accepted at `1809b750c`, with no finding.** The four findings of the first proof are resolved, and with a real keyboard `mx-text-field` submits as `RD-251` says in the three engines. `verify` run `51968536923` passes on this head.

## Scope

- **Read:** the whole change of the hook, the three new rows, the decision's amendment, the plan, the report and the pull request's description.
- **Chromium, locally, unmutated:** four files of core's hooks, 38 of 38 tests, and material-x's behavior and spec files of the text fields, the buttons, the button groups and the slider, with those on validity, restored state and entered values, 2907 passed and 2 skipped.
- **Firefox and WebKit, unmutated:** from `verify` run `51968536923`. Both jobs pass, with `text-field-enter` 29 of 29, `useImplicitSubmission` 23 of 23 and `useFormActivation` 8 of 8 in each.
- **Mutations in the three engines:** all of the repair's, M15 to M17. The others are the first proof's, whose mechanisms the repair doesn't change.
- **The merge:** its tree is the one that Git makes from its two parents without help, so it has no edit of its own. The changes of `main` in it are #1137's and #1143's, and this recheck didn't review them.
- **Baselines:** the repair draws nothing, and no proposal exists, so no inspection is owed.
- **Not covered:** a real input method, a phone, Safari itself, and a real keyboard on Windows and macOS. Control with J in Firefox is a command of the browser that ended that run. The architect's reading has it for a native field.

Other sessions used the container at the same time. This recheck ran one engine at a time.

## The findings of the first proof

| Finding | What was observed | Result |
| --- | --- | --- |
| `reviewer-1`, Control with Enter in Chromium | A real Control with Enter submits nothing from `mx-text-field`, as from a native field. Control with Shift and with the keypad's Enter are the same. The decision, the JSDoc and the code say one thing | resolved |
| `reviewer-2`, Alt and Meta | `RD-251`'s known limit now names Firefox alone, with Alt, with Meta, and with Control and Shift. The readings agree with it, and in Chromium and WebKit the two fields do the same with each key | resolved |
| `reviewer-3`, the microtask in Firefox | `RD-251`, _A task of its own_, says why no row can show it there | resolved |
| `reviewer-4`, only a real `<input>` counts | The new row in core's suite fails without the check, in the three engines | resolved |

[The readings](checks/recheck-real-keyboard.txt) press ten keys in a native field and in the built `mx-text-field`, with a `<button>` and with an `mx-button`. At each `keypress` whose `charCode` is 13 the three fields submit, and at each other one none does. The only differences are Firefox's known limit, where no `keypress` fires.

## The mutations

The failed rows are the same in Chromium, Firefox and WebKit ([output](checks/recheck-mutations.txt)).

| Mutation | Failed rows, core and material-x |
| --- | --- |
| M15, the `key` alone | 0 and 1, the row for the `charCode` 10 |
| M16, any control of a text type counts | 1 and 0, the row for an element that isn't an `<input>` |
| M17, another `charCode` | 12 and 16, the row for the `charCode` 13 among them |

## The size

**The implementer's explanation holds: the 250 bytes come from Brotli and not from the code.** This recheck bundled the text field's entry with and without the unit, on material-x's sources from before and after the merge, and compressed each in several ways ([readings](checks/recheck-size.txt)). It gets the same numbers as the report. The unit with its repair adds:

| Measure | Before the merge | After the merge |
| --- | --- | --- |
| Minified, not compressed | +546 | +546 |
| gzip, level 9 | +220 | +222 |
| zstd, level 19 | +213 | +208 |
| Brotli, level 9 | +199 | +192 |
| Brotli, level 11, which `just size` reads | +150 | +250 |

- **The unit's own code didn't grow.** The merge doesn't change its minified size, and the repair's one condition has the same length as the one that it replaces.
- **Only Brotli's top level moves.** A small change of the text moves its result by more than the change itself. `main`'s own change of the text field shows it too: its text is 47 bytes longer, gzip and zstd make it longer, and Brotli at level 11 makes it 49 shorter. So `main`'s reading was low, and part of the 250 is that.
- **For the closure:** the unit costs the text field about 200 to 220 bytes by the measures that don't move. Neither the 110 of `da0104ebd`, which `RD-251` and the pull request name, nor the 250 is wrong as a reading, but neither is exact as the code's cost.
- **`mx-button`** has 8151 bytes before and after the merge, 65 more than without the unit, and its minified text is 108 bytes longer.

## Reproduction

- [The real key](probes/recheck-real-keyboard-run.cjs.txt), with its [page](probes/recheck-real-keyboard-page.html.txt). Its keyboard is the first proof's [`keys.py`](probes/real-keyboard-keys.py.txt), with the two keys that the probe names.
- [The bundles and their compressors](probes/recheck-bundle.cjs.txt).
