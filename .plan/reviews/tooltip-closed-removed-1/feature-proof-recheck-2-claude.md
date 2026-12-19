# Feature proof, second recheck: the report's sentence on `RD-152`

- **Reviewed:** `c824f77402b502e6c06a8941eaf1b1c517659ba9`, on `material-x/tooltip-closed-removed-1` (#844). The diff read is `22be12c95..c824f7740`, one commit that changes one line of [the report](../../tooltip-closed-removed-1/tooltip-closed-removed-report.md).
- **Contract:** #840 r2 and #812 r4, decisions at `22f66383d`, as the [earlier recheck](feature-proof-recheck-claude.md) read them at `e9f2efc65`.
- **Scope:** `reviewer-2` only, the report's first paragraph. The earlier recheck's readings of the code, the pages and the tests stand, because `git diff --stat e9f2efc65 c824f7740` names only that recheck and the report.
- **Verdict: `reviewer-2` is closed and the head is accepted.** The recheck has no finding.

## What was read

| Required property | Reading |
| --- | --- |
| `reviewer-2`: the report's account of `RD-152` agrees with the decision at the commit that it names | Met. Line 3 now says: _"#845's is `repo:RD-152` properties 4 and 10. At `22f66383d`, property 4 has its fourth amendment, Firefox's exception for `moveBefore()`, which owes no code and no documentation, and #845's repair doesn't touch it."_ `git show 22f66383d -- .plan/decisions/RD-152.md` gives that amendment, which says _"no code and no documentation is owed"_, and changes no other property. Property 10 is not changed there, and the line no longer says of it that it doesn't change. |

- **Nothing else says the old sentence.** In the report, `RD-152` is named only on line 3. Its other _"don't change"_ is line 32, about the sizes' rows.
- **#845's repair doesn't touch property 4:** it makes `show()` call `showPopover()` on a closed snackbar only, as the earlier recheck read, and property 4's amendment is about a removal and a move.
- **`verify`:** run [50476613993](https://github.com/ausginer/material-x/actions/runs/50476613993) on `c824f7740` passed. It is a records run, and its engine jobs are skipped. The last commit before it that changed more than records is `e9f2efc65`, whose run [50471109772](https://github.com/ausginer/material-x/actions/runs/50471109772) passed with its `chromium`, `firefox`, `webkit`, `docs` and `measurements` jobs, as the earlier recheck read.
- **Local runs and mutations:** none. The commit changes a sentence of the record, so it has no mechanism to remove and no file to run.
- **Baselines:** no proposal, as before. Nothing was inspected.
- **Not covered:** Safari, as before.

## Findings

None.
