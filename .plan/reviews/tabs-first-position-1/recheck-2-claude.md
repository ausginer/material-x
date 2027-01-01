# PR #1241, the tabs' indicator and the bar's first position (#1233, #1234, #1274): short recheck

**Files were read at:** `a205bbef8`, the head of `material-x/tabs-first-position-1` and of #1241. The rows and the comment are at `b96519667`. Mutations ran in the slot, and each was reverted.

**Governing records:** [#1233](https://github.com/ausginer/material-x/issues/1233) revision 1, [#1234](https://github.com/ausginer/material-x/issues/1234) revision 3 and [#1274](https://github.com/ausginer/material-x/issues/1274) revision 0, with [`repo:RD-270`](../../decisions/RD-270.md) at `a205bbef8`. The scope is the end of the [ruling](../../tabs-first-position-1/recheck-ruling.md#what-the-implementer-owes) on the [recheck](recheck-claude.md): what changed since `22d49fb15`. The [report](../../tabs-first-position-1/tabs-first-position-report.md) was read as a claim.

**Verdict: the three contracts are proved at `a205bbef8`,** in Chromium, Firefox and WebKit. `recheck-1` and `recheck-2` are repaired, and so are the two rows of #1274. **I have no findings.** What the recheck proved at `f431a1c98` stands, because the only change in `packages/material-x/src/` since is the comment.

**`verify` passes on this head,** with the tests in Chromium ([run 52633231552](https://github.com/ausginer/material-x/actions/runs/52633231552)). Its Firefox and WebKit jobs are skipped, so I ran those engines locally. The unit has no baselines proposal, and nothing that a visual row draws has changed.

## What was owed

| Owed | State | Evidence |
| --- | --- | --- |
| The three rows of #1234 revision 3, for each element | Done | They pass in the three engines, and each fails with its mutation |
| The two rows of #1274, property 1 | Done | They pass with each `nextFrame()` 500ms late, in the three engines |
| The two rows of #1274, property 2 | Done | Both fail in the three engines when a selection starts no motion |
| The comment of `recheck-2` | Done | The JSDoc of `useTabsBehavior` names the item that is selected in the first frame, as `takePosition()` in `useBarScroll.ts` decides |
| No other line of `packages/material-x/src/` | Kept | The diff since `22d49fb15` |

## The rows

The tabs' three behavior files, unmutated ([readings](checks/recheck-2-rows.txt)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Chromium |    193 |                              0 |      0 |
| Firefox  |    186 |                              7 |      0 |
| WebKit   |    181 |                             12 |      0 |

**The three new rows, alone, passed ten runs of ten** in each engine, for both elements.

**With each `nextFrame()` 500ms late:**

| Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The motion's file | 77 pass | 77 pass | 72 pass, 5 skipped |
| The three new rows, for both elements | 6 pass | 6 pass | 6 pass |
| The two rows of #1274, as they were at `22d49fb15` | 2 pass | **2 fail** | 2 fail |

**Firefox had the defect of #1274 too,** which the issue lists as not read. The repair covers it, so nothing is owed.

## Mutations

The counts are of failing rows, of 193 ([rows](checks/recheck-2-mutations.txt), [script](probes/recheck-2.mjs)). **All were repeated in the three engines, with the same count in each:**

| Mutation | Failing rows | Which |
| --- | --: | --- |
| The bar takes over the declarative root's position in each frame | 2 | The new row on an upgrade |
| A selection doesn't ask the bar for its first position | 2 | The new row of a hidden tab that is selected |
| A read of the items doesn't ask the bar for its first position | 2 | The new row of a hidden tab that is appended |
| A selection starts no motion | 43 | Both rows of #1274 among them |
| The bar doesn't take over the declarative root's position | 2 | The older row on an upgrade |
| The source of `6262be76c` | 8 | The older row on an upgrade among them |
| Mine: a hidden item postpones the first frame, which `RD-270` rejects | 4 | Both new rows of a hidden tab |
| Mine: only the page's first selection starts a motion | 7 | #1274's _should move it again_ among them |

- **The older row on an upgrade** now shares its fixture with a new row, and still fails with both of its mutations.
- **#1274's second row** stops at the first motion when no selection starts one. My last mutation shows that it also needs the second motion, which its title names.
- **Chromium's counts are the report's.** None is read from the implementer's record alone. The report's other mutations are those of the [recheck](recheck-claude.md#mutations), and weren't repeated.

## Not read

- The merge with #1255, which reached `main` during this recheck and conflicts with this branch. That merge gets its own recheck.
- The shared files that use the tabs, the visual contracts and the site's rows. No source that they test has changed since the recheck ran them.
- The package's other files in Firefox and WebKit, which the merge queue runs.
- Safari itself, and the painted pixels.
