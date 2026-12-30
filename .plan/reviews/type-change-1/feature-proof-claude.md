# PR #1309, a text field's form submits the value that the field has after its type changes (#1294): feature proof

**Files were read at** `3a717c87a`, the head of `material-x/type-change-1`, against the merge base `8e2c928db`. Mutations and probes ran in the worktree, and each was reverted.

**Governing record:** [#1294](https://github.com/ausginer/material-x/issues/1294) revision 1. The pull request's description was read as a claim.

**Verdict: both properties of #1294 are proved in Chromium, Firefox and WebKit. There are no findings, and nothing blocks.**

## Findings

None, on the code, on its tests or on the contract.

## What holds

- **Property 1.** The five rows pass in the three engines, and all five fail in each without the `sync` call, as the description says. A [probe](probes/type-change.browser.test.ts.txt) of 25 sequences finds the form value equal to `value`, and `:state(populated)` exactly when `value` isn't empty, in each engine. They include a `type` set by its property, a `url`, a form reset and a disabled field.
- **Property 2.** Its row passes in the three engines. It fails when the repair writes the `value` property, and when the change of `type` fires an `input` or a `change`. In the probe, a typed field whose `type` changes fires the same events as a native input, also when it then loses the focus.
- **A form that is really submitted,** which the contract lists as not read, sends what a native input sends in the three engines: `?f=` for `abc` in a `number`, and `?f=a%40b.c` for the `email` with spaces.
- **A value typed in a prerendered `type=email` field before the upgrade** is submitted without its spaces, with no event.
- **`mx-multiline-text-field`** has no change in its source or its size, and its rows pass.

## The removal of `type`

A native input and the element differ there in Firefox and WebKit. After `value="abc" type="number"` loses its `type`, the native input has `abc` again and the element has `""`. Property 1 compares the element with itself and asks for neither, and the element's `value` there was the same before this unit.

The row for the removal can't show that the removal itself writes. The mutation `no-sync-on-removal` survives it in the three engines. This isn't a finding, because the mutation is equivalent for the documented types: once the element has sanitized its value, none of the probe's removals of one changes that value again. It shows only with `type="checkbox"`, which the element doesn't document, and there the unit's code is right.

## Comments and JSDoc

The `comments` agent read the unit from `8e2c928db` to `3a717c87a` and has no findings. It read `TextFieldCore.ts` and `text-field.ts` whole, and lines 1–140 and 765–885 of `text-field.browser.test.ts`. Its growth report, run with the script of `repo/comment-checks-1`:

```text
No JSDoc of an exported declaration or its member changed.
```

The unit adds four comments, and changes or removes none, so no condition for a caller can be lost. The new JSDoc of `sync` keeps `documentation.md` §5.1, and §5.4 as it is on `main`, because this branch doesn't have that section yet.

## Affected files

Run here, one engine at a time, and all pass: the five files of `tests/text-field`, and seven other files that test a text field's value, state, validity, properties or ARIA. The [readings](checks/readings.txt) name them.

- **Chromium:** 1296 rows pass and 2 are skipped.
- **Firefox:** 1283 pass and 15 are skipped.
- **WebKit:** 1285 pass and 13 are skipped.

`verify` passes on this head in [run 52810941217](https://github.com/ausginer/material-x/actions/runs/52810941217), in Chromium alone.

## Mutations

**Repeated in the three engines,** each with the [script](probes/mutate.mjs.txt). The same rows fail in each engine.

| Mutation | Rows that fail |
| --- | --- |
| `no-sync`: no write after a change of `type` | 5 |
| `sync-first`: the write comes before the input has its type | 4 |
| `form-value-only`: the state isn't written | 3 |
| `state-only`: the form value isn't written | 5 |
| `writes-value`: the repair writes the `value` property | 1 |
| `fires-input` and `fires-change`: the change of `type` fires the event | 1 each |
| `no-sync-on-removal`: no write when `type` is removed | 0, equivalent for the documented types |

**Read from the implementer's record alone:** none.

## Not covered

- Safari itself.
- `verify` in Firefox and WebKit, which a pull request doesn't run. The other files that only render a text field, such as `axe` and `traits-baseline`, were read in `verify`'s Chromium alone.
- A restored form after a navigation in a field with a `type`. `form-state-restore` passes, and its text field has none.
- Images. The unit has no baselines proposal, and `verify`'s `chromium` job passes with the committed ones.
- A merge with `main`, which is three commits ahead. Git merges the two without a conflict, and none of the three changes the text field's source or its tests.

## Evidence

[Readings](checks/readings.txt), and the probes [`type-change`](probes/type-change.browser.test.ts.txt) and [`mutate`](probes/mutate.mjs.txt).
