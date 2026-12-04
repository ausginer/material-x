# Feature proof of #362 after ruling 10: recheck of `fp-1` to `fp-3`

**Verdict: pass. `fp-1`, `fp-2` and `fp-3` are resolved, and there is no new finding.** Accept the work once #363's baselines land: `verify` on the head fails only on Chromium's four select visual rows, which wait on #363, as on the earlier head.

- **Reviewed:** `material-x/select-1` at `a27916a54`, in slot f, detached. The diff is `90183125b..a27916a54`: `checks/keyboard-reveal-20.txt`, `select-report.md`, and two lines of `select.browser.test.ts`. #362's description was read at the same time.
- **Subject:** my [feature proof](feature-proof-ruling-10-claude.md) at `b4bef0e06`, against #365 r2 with `repo:RD-72` at `9616ce37e`.
- **`verify`:** run [46280738398](https://github.com/ausginer/material-x/actions/runs/46280738398) on `a27916a54`.
  - `firefox` and `webkit` pass. In WebKit, `select.browser.test.ts` has 109 rows with 3 skipped. In Firefox it has 109 rows with 1 skipped, and the `ArrowDown` row passes. `select-motion.browser.test.ts` passes in both.
  - `chromium` fails only on the four rows of `select.visual.browser.test.ts`. Its `select.browser.test.ts` has 109 rows with 1 skipped, and the `ArrowDown` row passes.

## The findings

| Finding | Status | Evidence |
| --- | --- | --- |
| `fp-1`, the `End` row's tally | **resolved** | The reading's line 13 and the report say 16 passed and 4 failed, at runs 4, 7, 8 and 19, as the runs record. |
| `fp-2`, the `ArrowDown` row's pointer | **resolved** | Before the menu opens, the row runs `commands.pointerMove(1, 1, 1)`, Playwright's `page.mouse.move`. The menu is at `left: 20px`, so the pointer is away from it, alone and in the file's run. The report says so, and it says that the 20 runs were made alone, before the move. My WebKit series with this same line is in [`checks/webkit-runs.txt`](checks/webkit-runs.txt). |
| `fp-3`, the pull request's description | **resolved** | It states the `tabindex` claim through `AttributeClaimer`, #365's rows and skips, and the row counts at the head with WebKit's. |

The report no longer suggests an expected failure for the `ArrowDown` row. It cites the whole-file readings, and property 4's skip stands.

The description's _For the architect, before review_ item 1 still reads 6,876 B, where its `tabindex` paragraph has 7,044 B. It is labelled as the report's list from before review, and the plan's ruling 1 accepted that reading. It isn't a finding.

## Runs

- **Chromium, unmutated:** `select.browser.test.ts`, 108 passed and 1 skipped.
- **Mutations, repeated in the three engines for the row that changed:** M1 and M2 of the first proof's [reading](checks/mutations.txt), on core rebuilt with each.
  - M1 fails both rows in Chromium and Firefox.
  - M2 fails the `ArrowDown` row in Chromium and Firefox, and the `End` row passes, as before.
  - In WebKit, both rows are skipped.
  - Core's source and build were restored after each, and the slot's tree was clean.

— REVIEWER
