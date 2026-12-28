# #1204's second recheck: the pressed corner's limit has a row, and the comments give Firefox's error

The reviewer's short recheck of pull request #1204, after the [answers to the recheck](../../zoom-lengths-1/feature-proof-answers.md#the-answers-to-the-recheck), against `#1201 r5` and [`repo:RD-268`](../../decisions/RD-268.md) with its two dated corrections. It reads branch `material-x/zoom-lengths-1` at **`baa437352`**, from `7c93051be`. The code is that of `fcb342fd3`, and the commit after it changes one record only.

**Verdict: accepted at `baa437352`, with no new finding.** The two findings of the [first recheck](feature-proof-recheck-claude.md) are repaired, and `verify` passes on this head. Everything else that the first recheck accepted stands, because the source of the unit is the same without its comments.

## The findings of the first recheck

| Finding | Result | Evidence |
| --- | --- | --- |
| `reviewer-5`: the error of Firefox's arctangent | Repaired, in `RD-268` and in the two sheets | I ran the author's [sweep](../../zoom-lengths-1/checks/arctangent-error.txt) again in the three engines, and each line is the same. The comments' four errors, and the limit of 50px for the rounding, agree with it |
| `reviewer-6`: no row holds the limit of the pressed corner | Repaired. The row on a long shape fails when either number alone has no limit | The mutations below |

## What changed from `7c93051be`

- **The two sheets change in comments only.** Without comments and white space, each is the same text as at `86014300b`.
- **The row on a long shape** reads the corner at rest, before the press, and again at the end of the press. Each reading has its own assertion.
- **The merge of `main` at `d9f161b2d`** has no conflict and no change by hand. `main` and the unit changed no file in common since `a3782fd28`.
- **No image changes.** Against `main`, the unit adds and changes no screenshot, so there is no baselines proposal to inspect. The five new images in the diff from `7c93051be` are the side sheet's, from `main`.

## Mutations

Each removes `min(…, 9999px)` from one number, in both rules of `interactive-box.styles.css`. I ran `list-item-press.spec` with each in Firefox, which alone has the fault.

| Mutation | Firefox | The assertion that fails |
| --- | --- | --- |
| No limit of the resting number alone | 4 of 103 fail | At rest, line 293 |
| No limit of the pressed number alone | 4 of 103 fail | Pressed, line 294 |

The four rows are `calc(infinity * 1px)` on the two elements, without `actions` and with them. The numbers are the author's. The rows on `9999px` pass, as they should, because the arctangent is positive there.

- **Repeated in the three engines:** none. The answers ask for these two in Firefox.
- **Read from the first recheck:** all the others.

## Scope

- **`list-item-press.spec`, unmutated,** passes in Chromium, Firefox and WebKit: 103 tests in each. It is the only test file that the unit changed since `7c93051be`.
- **`verify`** passes on `baa437352`, run 52303745433. Its Chromium job runs 421 files, and they pass, the visual rows included. Its Firefox and WebKit jobs are skipped, as on each pull request.
- **How the runs were made:** in slot r, one engine at a time, after a new build of the packages, while other sessions used the machine. The sheet was restored after the mutations.
- **Not run again:** the unit's other test files in Firefox and WebKit with `main` merged. The author's report has them, 372 tests in each engine.
- **Still open, and not mine:** the owner may object to the mixed corner that draws 0px. The sentence in `CONTRIBUTING.md` that names #1201 is on #1157's branch only, and #1157 is open.
