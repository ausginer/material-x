# PR #1103, the rows that answer the feature proof: recheck

**Files were read at:** `10594dc7f`, the head of `material-x/tooltip-press-1` and of PR #1103. **Change reviewed:** against `522984f58`, the commit of the [feature proof](feature-proof-claude.md).

**Governing records:** the feature proof's feature-1 and feature-2, #1014 r3, and [`repo:RD-155`](../../decisions/RD-155.md) property 4. The implementer's [report](../../tooltip-press-1/tooltip-press-report.md) and [readings](../../tooltip-press-1/checks/mutations.txt) were read as claims.

**Lens:** feature proof, of what the remediation changed.

**Verdict: feature-1 and feature-2 are repaired, and the recheck raises no finding.** Acceptance still waits for `verify` on this head.

**`verify` is pending:** in run 51815507878 on this head, `static`, `windows`, `docs` and `measurements` passed, and `chromium`, `firefox` and `webkit` were running when this was written.

## Scope

- **Read:** the whole diff. Outside the record, it changes two test files and no source, also since `e0ddfcc2a`, where the feature proof proved the behavior.
- **Ran in Chromium, Firefox and WebKit, one engine at a time** ([readings](checks/recheck.txt), [script](probes/recheck-run.mjs.txt)): the two changed files, each of the four rows of the page's own element alone, `tests/tooltip` without its visual rows, and the mutations below.
- **Ran once:** `lint` and `fmt-check` on the two test files, which pass.
- **Baselines:** no proposal is recorded and no visual row changes, so no inspection is owed.
- **Not covered:** the other affected files of the feature proof, whose source and tests didn't change. The limits of the feature proof on Safari, a phone, a pen and a real touch stand.
- **Other sessions ran tests in the container at the same time.**

## feature-1: repaired

_"a page's own element with the state open should stay closed on a hover"_ no longer depends on what ran before it. Its markup has no `autofocus`, so the document doesn't focus the element on insertion.

| Reading | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The row alone | passes | passes | passes |
| Its describe block alone | 4 pass | 4 pass | 4 pass |
| Its file alone, 4 runs | passes in each | passes in each | passes in each |
| The row alone, with the hook of `8bbc48fc7` | fails | fails | fails |
| The row alone, when the hover doesn't read the state (M2) | fails | fails | fails |

At `e0ddfcc2a`, the describe block alone failed in the three engines, and the file alone failed in WebKit in 6 runs of 6.

**The row that needs `autofocus` keeps its subject.** The row of the focus that a popover gives now sets the property once the element is in the closed popover. It passes alone in the three engines, and still fails when the focus that waits for a task doesn't read the state (M4).

## feature-2: repaired

Each sentence of property 4 now has a row that fails with its mutation, in the three engines:

- **"a list that opened during … the 500 ms counts" (R1):** _"should stay closed on a long touch when it opens during the touch, and leave the default of its touchend"_ fails, and it alone.
- **"until it has left the anchor and the tooltip and come back" (R2):** _"should stay closed when the pointer moves to another element of the anchor after the press"_ fails for `mx-tooltip` and for `mx-rich-tooltip`, and they alone.

The three new rows also fail with the hook of `8bbc48fc7`.

## The mutations

**Repeated in the three engines.** The numbers are failed rows of the two files.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1 the press leaves the time of the hover running | 12 | 10 | 10 |
| M2 the hover doesn't read the state | 5 | 5 | 5 |
| M3 the focus doesn't read the state | 1 | 1 | 1 |
| M4 the focus that waits for a task doesn't read it | 1 | 1 | 1 |
| M5 the long press doesn't read the state | 3 | 2 | 2 |
| M6 the `touchend` is cancelled over an open surface | 3 | 2 | 2 |
| R1 the long press reads the state at the `pointerdown` | 1 | 1 | 1 |
| R2 the press forgets the hover | 2 | 2 | 2 |
| The hook of `8bbc48fc7` | 23 | 20 | 20 |

The engines differ by the rows of the pen and of the real touch, which only Chromium runs. The implementer's counts for M2, M4, R1, R2 and the old hook, and his counts of the unmutated files, read the same for me.

**Not repeated:** M7 to M12 and R3 to R7. The feature proof read each of them in the three engines, and neither their source nor the rows that catch them changed.

## Findings

None.
