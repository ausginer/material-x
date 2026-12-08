# A connected group's members have their final corners in the first frame (#614, #611 r2): third recheck, of `recheck-2`

**Files were read at:** `0c7eced4d`, the head of `material-x/group-corner-first-frame-1`, in slot `d`, clean. **Diff reviewed:** `1814b80bb..0c7eced4d`, one commit.

- It adds one row to `packages/material-x/tests/button-group/button-group-first-frame.browser.test.ts`. No product source changes.
- The implementer's account is the report's [_Recheck 2 `recheck-2`_](../../group-corner-first-frame-1/group-corner-first-frame-report.md), with its [runs](../../group-corner-first-frame-1/checks/recheck-2-row.txt).

**Lens:** whether `recheck-2` of the [second recheck](recheck-2-claude.md) is closed. `noorder` is re-run in each engine. The rest of the second recheck isn't reopened. The evidence is [`checks/recheck-3-runs.txt`](checks/recheck-3-runs.txt) and [`checks/recheck-3-ci.txt`](checks/recheck-3-ci.txt), run with [`probes/recheck2.sh`](probes/recheck2.sh).

**Verdict: accepted at `0c7eced4d`. `recheck-2` is closed, and this recheck has no findings.**

## `recheck-2`: closed

- **The row** is _"should start no corner transition when a member is prepended in the task that inserts the group and the page reads a member's style"_. In one task, it inserts an empty `mx-connected-button-group`, appends two `mx-button` members and prepends a third. It reads the prepended member's `border-radius`, and one frame later expects no corner transition under the group. That is the mechanism probe's _order_ row without the read of the ends in the task. The transitions alone fail it, as the second recheck read them.
- **`noorder` fails it in each engine.** It is the only failing row, with `expected [ …(8) ] to deeply equal []`, in Chromium, Firefox and WebKit, as the second recheck's probe read 8 transitions. At the head, Chromium passes the three witness files, 36 of 36.
- **The required property holds:** a row fails in each engine when an announcing member that precedes the last member joins without the slot read.
- **The implementer's table** also lists the new row among the failures under `main` and `silent`. Neither mutation reads the slot for a member that precedes the last at its connection. I didn't re-run them.

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| head | 36 passed | CI: passed | CI: passed |
| `noorder` | **the new row fails**, 8 transitions | **the same** | **the same** |

## Other checks

- **`verify` run 48151542777 on `0c7eced4d` concluded success,** read after it completed ([CI](checks/recheck-3-ci.txt)).
  - `scope` chose full mode.
  - `button-group-first-frame.browser` ran 5 rows, `parent-child.browser` 27 and `parent-child-sequences.browser` 4, and passed in Chromium, Firefox and WebKit.
- **The merge with current `main`, `ecf24990b`, has no conflict.** On the merged tree, built, Chromium passes the three witness files, 36 of 36.

**Not covered.** The other mutations, which a new row can only add failures to. The implementer's re-run gives their counts.
