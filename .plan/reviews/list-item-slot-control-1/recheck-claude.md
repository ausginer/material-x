# A list item's actions slot (#628, #279 r3): recheck of `reviewer-1`

**Files were read at:** `4cd7fee51`, the head of `material-x/list-item-slot-control-1`, detached in slot `e`, clean, after `aube install` and `just _package-builds`. **Diff reviewed:** `dbc07dae4..4cd7fee51`, one commit.

- It adds an import of `src/icon/icon.ts` to `packages/material-x/tests/list/list-item-actions.browser.test.ts`, with a comment that gives its reason.
- No product source changes.
- The implementer's account is the report's [_Review `reviewer-1`_](../../list-item-slot-control-1/implementation-report.md), with its [transcript](../../list-item-slot-control-1/checks/reviewer-1-mutations.txt).

**Lens:** whether `reviewer-1` of the [feature proof](feature-proof-claude.md) is closed. m7 is re-run in each engine, and m4 is re-run because the implementer's count differs from the proof's. The rest of the proof isn't reopened. The evidence is [`checks/recheck-runs.txt`](checks/recheck-runs.txt) and [`checks/recheck-ci.txt`](checks/recheck-ci.txt), run with the proof's [`probes/run.sh`](probes/run.sh).

**Verdict: accepted at `4cd7fee51`. `reviewer-1` is closed, and the recheck has no findings.**

## `reviewer-1`: closed

- **The fixture.** With `mx-icon` defined, each icon button has its real size, and `actions` stays under its 50% cap. So `trail`'s own rule decides `trail`'s width, as the finding's required property asks. The row and its bound are unchanged.
- **m7, the static item's `.primary` as `display: contents`,** now fails _"should keep trail within half of the primary area and the actions’ size"_ for `mx-list-item` in Chromium, Firefox and WebKit. In Chromium, the two sortable rows that the proof recorded also fail. Firefox and WebKit skip those rows.
- **This matches the proof's probe.** With `mx-icon` defined, the probe read `trail` at 170 px under m7, past the row's bound of 140 px, and 126 px at the head.
- **The bound.** It is still #279 r3's `(item − actions) / 2`, which is looser than half of the primary area by half of `actions`' margins. The proof noted that as the property's own wording, and the recheck doesn't change that.

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| head | 571 passed | CI: passed | CI: passed |
| m7 | **3 fail:** the `mx-list-item` `trail` row, and 2 sortable rows | **1 fails:** the `mx-list-item` `trail` row | **1 fails:** the same |
| m4 | 2 fail: the two state-layer rows | 4 fail: the two state-layer rows and the two ripple rows | 4 fail: the same 4 |

## m4's count in Firefox

- **This run reads 4 in Firefox,** as the proof's table did. The implementer's run read 3.
- **The difference is in the ripple rows only.** The proof counts them as a side effect of m4 in Firefox and WebKit. In the implementer's run, Firefox failed the ripple row for the link item alone; here it failed both.
- **m4's own witnesses fail in every run in each engine.** They are the two state-layer rows, _"should draw no state layer while the pointer is over the action"_. So the varying count doesn't make m4's witness unsound, and it isn't a finding. Why the side-effect rows vary isn't read.

## Other checks

- **`verify` run 48148297376 on `4cd7fee51` concluded success,** read after it completed ([CI](checks/recheck-ci.txt)).
  - `scope` chose full mode.
  - `list-item-actions.browser` passed 22 rows in Chromium, Firefox and WebKit.
- **The merge with current `main`, `ecf24990b`, has no conflict.** On the merged tree, built, Chromium passes the five files, 571 of 571, in `browser*` and `spec*`.

**Not covered.** The other eight mutations, which this change can't reach except through the fixture's icon size. The proof's table stands for them, and the implementer's re-run reads the same counts for them.
