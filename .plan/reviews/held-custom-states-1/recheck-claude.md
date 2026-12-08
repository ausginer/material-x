# An element holds its custom states' set (#634, #627 r0): recheck of `reviewer-1`

**Files were read at:** `924648510`, the head of `material-x/held-custom-states-1`, detached in slot `c`, clean, after `aube install` and `just _package-builds`. **Diff reviewed:** `ca4ed21b8..924648510`. It holds the merge of `main` at `a73c67d11` (`d73a23e1f`) and the change `e0efb27ad`, which touches:

- the witness, `packages/material-x/tests/custom-states-collected.browser.test.ts`;
- a `requestGC` browser command in `tests/support/memory-commands.node.ts`, registered in `commands.node.ts` and declared in `browser-commands.ts`;
- the implementer's runner, [`witness-m1.sh`](../../held-custom-states-1/witness-m1.sh).

It also holds the implementer's [report](../../held-custom-states-1/held-custom-states-report.md) for `reviewer-1`, with its [WebKit transcript](../../held-custom-states-1/checks/witness-webkit.txt).

**Lens:** whether `reviewer-1` of the [feature proof](feature-proof-claude.md) is closed: m1 is re-run in each engine, the new control is mutated, and the Safari skip is read against the repository's rules. The feature proof's verdict on the repair isn't reopened. The evidence is in [`checks/recheck-runs.txt`](checks/recheck-runs.txt), [`checks/recheck-ci.txt`](checks/recheck-ci.txt) and [`probes/recheck.sh`](probes/recheck.sh).

**Verdict: accepted at `924648510`. `reviewer-1` is closed, and the recheck has no findings.**

## The change

- **`collect` requests a full collection, a task apart, for up to 3 rounds, until the set's `WeakRef` is empty.** It no longer allocates and yields for up to 100 rounds. The request is Playwright's `page.requestGC()`, through the new command.
- **Each row makes a control `WeakRef`** to an object that nothing holds, before it creates its element. After the loop, the row requires the control to be empty.
  - A run with no collection that could take the set now fails on the control. Before, it read a set that was never at stake and passed. That pass was `reviewer-1`'s cause.
  - In Chromium and Firefox, which keep the set, the loop runs its 3 rounds, and the control shows that the collections happened.
- **The file is skipped in Safari,** with `describe.skipIf(server.browser === 'safari')`. Safari runs through WebDriver, which can't request a collection. See [the skip](#the-safari-skip).

## Mutations

**Repeated in the three engines,** one engine at a time. Each run reads the witness file alone, and then the file beside `button-disabled-press.browser`. In WebKit, the implementer's runner also runs each row alone.

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 2 and 194 passed | CI: passed | 5 runs: 2 and 194 passed each time |
| m1: core's `#states` removed, core rebuilt | passed | passed | **5 runs: both rows fail each time, alone and beside.** Each row alone, 2 runs: it fails each time. |
| g0: `requestGC` returns without a collection | both rows fail on the control, `expected {} to be undefined` | the same | the same |
| m1 and g0 |  |  | both rows fail on the control |

- **Under m1 in WebKit, each row fails on its own reading,** in 10 runs of the file and 4 of the rows alone. The text field reads `expected false to be true`, and the ripple row reads `expected [ Animation{}, Animation{} ] to have a length of +0 but got 2`. Neither failure depends on what else runs. That is `reviewer-1`'s required property, and the implementer's 5 runs of each configuration read the same.
- **m1 passes in Chromium and Firefox,** because those engines keep the set. #627's _What happens_ records that, and the feature proof said so. "Each engine that runs the file" therefore means WebKit for m1. The other engines run the file and check the control.
- **g0 shows that the control is the guard.** With no collection, the rows fail in each engine instead of passing. Under m1 and g0 in WebKit, the set survives the three rounds, and the row fails on the control instead of reading a set that was never collected. Before the change, that case passed.

## The Safari skip

- **It is justified.**
  - Safari runs only through WebDriver, and the command throws for any provider other than Playwright, so the rows can't request a collection there.
  - Without a requested collection, the control would fail. And without the control, the row would be the run-dependent instrument of `reviewer-1`.
  - `switch-motion.browser.test.ts` skips Safari in the same way for `emulateReducedMotion`, another Playwright-only command.
- **It is recorded.** The file's comment says why Safari is skipped, and so does the report's _The change_.
- **What it leaves.** Real Safari is outside the gate (`test-architecture.md`, CI section), so the gate's coverage doesn't change. The gate's witness of #627 is Playwright's WebKit, the engine of #627's reading. In Safari the repair is the same engine-independent field, and only its witness is missing.

## Other checks

- **`verify` run 47934336217 on `924648510` concluded success,** read after it completed ([CI](checks/recheck-ci.txt)).
  - `scope` chose full mode.
  - `custom-states-collected.browser` (2 rows) and `button-disabled-press.browser` (192 rows) passed in Chromium, Firefox and WebKit.
- **The merge with current `main`, `de4f4ed88`, has no conflict.** On the merged tree, built, Chromium passes the two files, 194 of 194.
- **#627's witness text** describes a loop that allocates garbage. The witness now requests collections instead. The bounded loop, the `WeakRef` and the readings are as the text describes them. The change is what `reviewer-1` required for "fails there before the repair on every run", so it isn't reported as a finding.

**Not covered.** Safari, which the file skips. WebKit under load: a control that survived a requested collection would fail the row and not pass it.
