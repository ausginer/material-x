# #865's feature proof, recheck: #778's restore rows with a `value` attribute

**Read at `201537db93e076b2a280e8a8fe638eedd4a37c88`** on `material-x/entered-value-1`, on the coordinator's task. The governing texts are #742 r1 and #778 r1, with the decisions at `d62fd5325`, and the architect's [review ruling](../../entered-value-1/review-ruling.md) at `4ede4da10`. The [feature proof](feature-proof-claude.md) read `9ae75706b`, and it stands for everything outside this recheck's scope.

## Scope

The change `4ede4da10..201537db9` adds three rows to `packages/material-x/tests/form-state-restore.browser.test.ts`, the implementer's [readings](../../entered-value-1/checks/value-attribute-restore.txt) and two lines of the [report](../../entered-value-1/entered-value-report.md). It changes no source. This recheck reads what the ruling owes: the three rows, their two mutations in the three engines, and the report's account of them. The affected file is `form-state-restore.browser.test.ts`, and no source changed, so no other file is affected.

## `reviewer-1`: closed

The ruling's items 1 to 3 hold at the head.

1. **The rows.** Under _"a restore of a prerendered element (#778)"_, _"should give the browser the value entered in a prerendered %s with a value attribute before its upgrade as its state to restore"_ runs for `mx-text-field`, `mx-multiline-text-field` and `mx-slider`. Each prerenders the element with `name=element value=…` and holds its definition. It types `{End}bc` into the field's control, which has `value="Ada"`, or presses ArrowRight twice on the slider's control, which has `value="30"`. Then it navigates away and back, and upgrades the element. It reads `value` and the form value as `Adabc`, or as 32 and `"32"`. These are P1's cases, and they read the sixth item of #778's witness of property 3 with a `value` attribute.
2. **The witnesses** fail the rows in the three engines (below).
3. **The report** names the rows in its table, and the two mutations and their readings in its list.

Item 4 doesn't apply: the rows pass on the head, and the head changes no source since `9ae75706b`.

## Verification

- **Unmutated, Chromium, locally:** `form-state-restore.browser.test.ts`, 21 passed.
- **Firefox and WebKit, from CI:** `verify`'s run [50493668039](https://github.com/ausginer/material-x/actions/runs/50493668039) on `201537db9` concluded `success`. In its `firefox` and `webkit` jobs, `form-state-restore.browser.test.ts` passes with 21 tests. Its `chromium` job passed too.
- **A merge with `origin/main` at `5c8e2e5b8`** has no conflict (`git merge-tree`).
- **Baselines:** the change draws nothing, the pull request has no `record-baselines` label, and no proposal exists. No image was inspected.

## Mutations

Both are literal replacements in `src/core/utils/readEdit.ts` ([definitions and readings](checks/recheck-restore-rows.txt)), repeated in the three engines, one engine at a time, and reverted after their runs. They are the two that the ruling names. Forms and restoration are among the mechanisms that engines implement differently, so neither is read from the implementer's record alone. Each cell gives the rows of the file that fail, out of 21.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M5, an upgrade that reads no declarative control | 9 | 9 | 9 |
| N, an upgrade that counts the prerendered control's value as an edit whenever it isn't empty, and a slider's whenever it isn't 50 | 3 | 3 | 3 |

- **M5** fails the 9 #778 rows in each engine: the 3 new rows, the 3 restore rows without `value` and the 3 rows of property 4. Every row from before the unit passes. With the attribute, the restored element gives `Ada` or 30, the attribute's value.
- **N** fails only the 3 new rows in each engine. Without `value`, the control is empty or at 50 after the navigation back, so N gives the same answer as the code, and those rows can't tell them apart. With the attribute, N counts the attribute's value as an edit, and the element gives `Ada` or 30. So N is caught only because the rows have a `value` attribute: no row before this change read that form.
- **The rows have the same names in the three engines,** and the counts match the implementer's Chromium readings.

## Findings

None. This recheck found no new defect in its scope, and `reviewer-1` is closed.

## Acceptance

The ruling makes #778 r1's acceptance conditional on three things: the rows on the branch, a recheck that read them and their witnesses, and a passing `verify` on the head. All three hold at `201537db9`. The feature proof accepts #865 at `201537db9`, with `verify` 50493668039 passed. The ruling had already accepted #742 r1 for closure, and that acceptance stands at this head, which adds only the rows.

## Not covered

- What the feature proof lists under _Not covered_, unchanged.
- A restore of an element whose `value` attribute a script changed between the visits. #778 asks for no witness of that case.
- The other affected files of the unit, which this change doesn't touch. `verify` runs them on the head, and it passed.
