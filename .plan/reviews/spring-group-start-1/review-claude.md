# #715, the repair of #709: review

**Files read at `237cd2c94`**, the head of `material-x/spring-group-start-1` and of #715, from `origin/main` at `95685845e`, in slot d with a detached head. Written by the reviewer on 2026-12-11, on the coordinator's task.

**Governing records:** finding [#709](https://github.com/ausginer/material-x/issues/709) r0, tier C, and its required property; [`repo:RD-156`](../../decisions/RD-156.md) property 5, its first bullet; the implementer's [report](../../spring-group-start-1/report.md) and [readings](../../spring-group-start-1/checks/group-start.txt).

**Scope:**

- **In scope:** the one row that #715 adds to `packages/material-x/tests/button/press.spec.browser.test.ts`, _"should start the neighbours’ springs in the task of the member’s, for a press and for its release"_, with its helper `springsStartedBy`, and the report against #709's required property.
- **Not reviewed:** the rest of the file, and S2-10's other rows, which #715 doesn't change.

**Verdict: accepted at `237cd2c94`.** The row meets #709's required property in Chromium, Firefox and WebKit, no finding is raised, and `verify` passed on the head. #709 has a tier label, so the architect's acceptance of its closure follows this review.

## The required property

#709 requires a row that fails in each engine when the neighbours' springs start in a later task than the member's spring, for a press and for its release. Its failure must not depend on whether a frame runs before the row reads.

**The row meets it.** It doesn't read the extent. It reads which springs each input's dispatch starts. A listener on the window in the capture phase records the members' animations before the `pointerdown` or the `pointerup` reaches the button. One in the bubble phase reads them after the target's listeners. Both run in the input's task. No frame and no timer can run between them, so a spring that starts in a later task isn't in the difference, however soon it starts.

The review's mutations, run one engine at a time ([script](probes/mutate.sh), [readings](checks/review.txt)):

| Source | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | passes | passes | passes |
| `squeeze-next-frame`, #709's | fails | fails | fails |
| `squeeze-late`, #709's | fails | fails | fails |
| `press-late`: the press's neighbours a timer later, the release's at once | fails | fails | fails |
| `release-next-frame`: the release's neighbours a frame later, the press's at once | fails | fails | fails |
| `same-task-microtask`: the neighbours in a microtask of the input's task | passes | passes | passes |

- **The press and the release are witnessed separately.** #709's two mutations delay both. Under `press-late`, the diff misses the neighbours in `onPress` alone. Under `release-next-frame`, it misses them in `onRelease` alone.
- **The row doesn't fail a start that property 5 allows.** Under the control, the neighbours start in a microtask of the input's task, and the row passes in each engine. A native event runs the microtasks after each listener, before the window's bubble listener runs.
- **Unmutated,** the row passed 10 runs of 10 in each engine. The whole file passes in Chromium, 67 rows.
- **The implementer's readings agree:** the row passes unmutated in the three engines, and fails under `squeeze-next-frame` and `squeeze-late` in each.

**The row's claim is a little narrower than property 5's.** It requires that the neighbours start in the dispatch of the same pointer event as the member, not merely in the same task. A group that started them from another event of the input's task, such as `mousedown`, would fail it. In the code, `button-group.ts` starts the neighbours' springs from the member's press callback, as #709's evidence says. That callback runs in the dispatch of the member's `pointerdown` and `pointerup`: the unmutated row reads all three springs there in each engine. So the narrower claim holds of the code, and this is noted and isn't a finding.

## `verify`

**Passed on `237cd2c94`:** run [48787246160](https://github.com/ausginer/material-x/actions/runs/48787246160). Every job passed, except `records` and `deploy`, which were skipped.

- `chromium`: 345 files passed.
- `firefox`: 242 passed and 1 skipped.
- `webkit`: 241 passed and 2 skipped.

## Findings

None. The pass covered the scope above and found nothing to report.
