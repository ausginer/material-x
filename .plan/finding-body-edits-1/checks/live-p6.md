# The changed tool on every open finding, before any record is posted

**Read 2026-12-02 by the implementer, in slot e,** with `.scripts/finding.ts` as this unit's commit has it. The open findings are the open issues with a `tier:` label in `gh issue list --state all --limit 1000 --json number,state,labels`, as `findings.md` §Searching gives it. Each was run with `node .scripts/finding.ts <number>`. No issue was changed.

## The plan's stopping checks

For each finding, read with `gh api graphql` (`userContentEdits(first: 100) { totalCount nodes { editedAt diff } }`): the newest version's `diff`, normalized as the tool normalizes, equals the body, and no two versions have the same `editedAt`. Both hold for all 12. No version has a `null` text.

| Issue | Versions | Newest `diff` is the body | `editedAt` unique |
| ----- | -------: | ------------------------- | ----------------- |
| #326  |        2 | yes                       | yes               |
| #365  |        3 | yes                       | yes               |
| #401  |        6 | yes                       | yes               |
| #403  |        0 | none listed               | none listed       |
| #409  |        4 | yes                       | yes               |
| #414  |        7 | yes                       | yes               |
| #426  |        0 | none listed               | none listed       |
| #428  |        0 | none listed               | none listed       |
| #435  |        0 | none listed               | none listed       |
| #437  |        0 | none listed               | none listed       |
| #438  |        0 | none listed               | none listed       |
| #447  |        0 | none listed               | none listed       |

## The tool's output: exit code and first line

```text
#326 exit 0: #326 r1 tier:A OPEN https://github.com/ausginer/material-x/issues/326
#365 exit 0: #365 r2 tier:A OPEN https://github.com/ausginer/material-x/issues/365
#401 exit 0: #401 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/401
#403 exit 0: #403 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/403
#409 exit 0: #409 r3 tier:B OPEN https://github.com/ausginer/material-x/issues/409
#414 exit 1: #414's body was saved at 2026-12-02T17:58:31Z as r2 after Amendment 2; 2026-12-02T17:58:47Z as r2 after Amendment 2
#426 exit 0: #426 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/426
#428 exit 0: #428 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/428
#435 exit 0: #435 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/435
#437 exit 0: #437 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/437
#438 exit 0: #438 r0 tier:C OPEN https://github.com/ausginer/material-x/issues/438
#447 exit 0: #447 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/447
```

**One refusal, #414,** for the two edits at `2026-12-02T17:58:31Z` and `2026-12-02T17:58:47Z` that the plan's reading 2 names. The run stops here, as the plan's _Live_ step 2 says. The architect posts #414's record, and step 3, a second run on every open finding, follows it.
