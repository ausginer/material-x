# The tool with the ruling on fp-1 and fp-2, on every open finding

**Read 2026-12-02 by the implementer, in slot e,** for the plan's _Live_ step 1, run again as the [ruling on fp-1 and fp-2](../finding-body-edits-plan.md#ruling-of-2026-12-02-on-the-feature-proofs-fp-1-and-fp-2) asks. The tool is `.scripts/finding.ts` as this unit's commit has it, with the boundary of item 2.2. The open findings are the open issues with a `tier:` label in `gh issue list --state all --limit 1000 --json number,state,labels`, as `findings.md` §Searching gives it. Each was run with `node .scripts/finding.ts <number>`. No issue was changed.

**Every open finding prints,** 11 of 11, #447 at r1. #403, open at the earlier runs, is closed now.

```text
#326 exit 0: #326 r1 tier:A OPEN https://github.com/ausginer/material-x/issues/326
#365 exit 0: #365 r2 tier:A OPEN https://github.com/ausginer/material-x/issues/365
#401 exit 0: #401 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/401
#409 exit 0: #409 r3 tier:B OPEN https://github.com/ausginer/material-x/issues/409
#414 exit 0: #414 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/414
#426 exit 0: #426 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/426
#428 exit 0: #428 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/428
#435 exit 0: #435 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/435
#437 exit 0: #437 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/437
#438 exit 0: #438 r0 tier:C OPEN https://github.com/ausginer/material-x/issues/438
#447 exit 0: #447 r1 tier:B OPEN https://github.com/ausginer/material-x/issues/447
```
