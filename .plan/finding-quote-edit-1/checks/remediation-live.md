# The remediated tool on #414 and on every open finding

**Read 2026-12-02 by the implementer, in slot h,** with `.scripts/finding.ts` as the remediation's commit has it, and with the tool at `bc9ca554a` written out with `git show`.

- **#414:** `node .scripts/finding.ts 414` exits 0. Its first line is `#414 r4 tier:A OPEN https://github.com/ausginer/material-x/issues/414`, and its output has the line `Edited: Amendment 1 at 2026-12-02T17:57:40Z`. Amendment 1 lists one edit, at `2026-12-02T17:57:40Z` by the owner's account, and Amendment 4 records it and was posted at `2026-12-02T18:14:34Z`, after it. The whole output is in [`remediation-live-414-r4.txt`](remediation-live-414-r4.txt).
- **Every open finding:** the open issues with a `tier:` label, listed with `gh issue list --state open --limit 300 --json number,labels`, are the 12 below. Each tool ran `node <tool> <number>` on each. Both print all 12, with the same first line.

| Issue | The tool at `bc9ca554a` | The remediated tool |
| --- | --- | --- |
| #326 | prints `#326 r1 tier:A OPEN https://github.com/ausginer/material-x/issues/326` | prints, the same |
| #365 | prints `#365 r2 tier:A OPEN https://github.com/ausginer/material-x/issues/365` | prints, the same |
| #401 | prints `#401 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/401` | prints, the same |
| #403 | prints `#403 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/403` | prints, the same |
| #409 | prints `#409 r3 tier:B OPEN https://github.com/ausginer/material-x/issues/409` | prints, the same |
| #414 | prints `#414 r4 tier:A OPEN https://github.com/ausginer/material-x/issues/414` | prints, the same |
| #426 | prints `#426 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/426` | prints, the same |
| #428 | prints `#428 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/428` | prints, the same |
| #435 | prints `#435 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/435` | prints, the same |
| #437 | prints `#437 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/437` | prints, the same |
| #438 | prints `#438 r0 tier:C OPEN https://github.com/ausginer/material-x/issues/438` | prints, the same |
| #447 | prints `#447 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/447` | prints, the same |
