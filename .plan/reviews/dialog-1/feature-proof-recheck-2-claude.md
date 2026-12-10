# #664's feature proof, second recheck at `9dad55800`: `reviewer-6`

The reviewer reads PR #664 (`Fixes #659`) on `material-x/dialog-1` at **`9dad55800`**, in slot e, clean and equal to `origin`. The recheck reads `ca55c4023..9dad55800` against `reviewer-6` of the [recheck](feature-proof-recheck-claude.md) at `5a9ceaa18`, with [`repo:RD-151`](../../decisions/RD-151.md), decisions at `5ea4857b3`. The implementer's record is [`dialog-report.md`](../../dialog-1/dialog-report.md) §_Remediation of #664's recheck_.

**Verdict: accepted at `9dad55800`, on two conditions.**

- `reviewer-6` is resolved. With `reviewer-1` to `reviewer-5` resolved at `5a9ceaa18`, none of the feature proof's findings is open.
- `verify` 48317333884 on this head fails only the eight V rows in Chromium, which have no reference images until #665 merges. Everything else passes in the three engines.
- **Conditions:**
  - the owner accepts #665's baselines;
  - after #665 merges into `material-x/dialog-1`, `verify` passes on that head.

## `reviewer-6`: resolved

`9dad55800` changes `tests/dialog/dialog.spec.browser.test.ts` only, outside the records. D8's new row scrolls the full-screen content to 200px, closes the dialog, replaces the content with one sentence, and opens the dialog again. It expects a `scrollTop` of 0 and the header's resting `header.container.color` and `.elevation`.

The readings ([`checks/recheck-2-reopen.txt`](checks/recheck-2-reopen.txt)), one engine at a time, the source restored after:

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `9dad55800`, unmutated | the file: 49 passed | D8: 3 passed | D8: 3 passed |
| the read at opening removed ([`reopen-mutate.py`](../../dialog-1/checks/witnesses/reopen-mutate.py)) | D8 passes | **the new row fails**, and it alone | D8 passes |

The mutation passes in Chromium and WebKit, and the row's comment says why: Chromium and WebKit fire a `scroll` at the reopening, which drops the state, and Firefox fires none. The recheck's probe read that `scroll` in Chromium and WebKit ([`checks/recheck-reopen.txt`](checks/recheck-reopen.txt)). So the row holds the read in the engine where the read decides, as `reviewer-6`'s required property asks. The implementer's record didn't run WebKit, and this recheck reads it.

## `verify` 48317333884

- **`firefox` 148350927277 and `webkit` 148350927545 pass.**
  - Firefox: 8680 passed, 1 expected fail and 383 skipped.
  - WebKit: 8446 passed, 3 expected fail and 615 skipped.
  - The dialog's files pass in both: `dialog.spec.browser.test.ts` has 49 rows, with 2 skipped in WebKit. `dialog.browser.test.ts` has 51 rows, with 4 skipped in Firefox and 3 in WebKit. `dialog-motion.browser.test.ts` has 5 rows, 2 skipped.
- **WebKit skips one row more than in 48311893860,** in `reduced-motion.browser.test.ts` (82 tests, 1 skipped). It is the file's own skip for #655's stale media result, which happens only in WebKit, and the unit doesn't change that file.
- **`chromium` 148350927371** fails 8 rows of 11167, the eight V rows of `dialog.visual.browser.test.ts`, each with _"No existing reference screenshot found"_. Every other row passes, the dialog's three other files included. The `verify` job fails on those 8 rows.

## The baselines

Proposal #665 was recorded at `5a9ceaa18`. `9dad55800` changes no visual row and no source, so the images that the `baselines` pass approved at `5a9ceaa18` are what this head's V rows draw. The owner accepts the baselines.

## Open

- The owner accepts #665's baselines, and #665 merges into `material-x/dialog-1`.
- `verify` passes on the head after that merge. Until then nothing is proposed for merging.
- No finding is open.
