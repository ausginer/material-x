# The changed tool on every open finding, after #414's Amendment 5

**Read 2026-12-02 by the implementer, in slot e,** for the plan's _Live_ step 3. The open findings are the open issues with a `tier:` label in `gh issue list --state all --limit 1000 --json number,state,labels`, as `findings.md` §Searching gives it. Each tool was run as `node <tool> <number>`:

- the changed tool, `.scripts/finding.ts` as this unit's commit has it;
- #446's tool, at `f5a134932`, written out with `git show`;
- `origin/main`'s tool, at `645d9f52a`, written out the same way.

No issue was changed.

| Issue | The changed tool | #446's tool, `f5a134932` | `origin/main`, `645d9f52a` |
| --- | --- | --- | --- |
| #326 | `0: #326 r1 tier:A OPEN https://github.com/ausginer/material-x/issues/326` | `0: #326 r1 tier:A OPEN https://github.com/ausginer/material-x/issues/326` | `0: #326 r1 tier:A OPEN https://github.com/ausginer/material-x/issues/326` |
| #365 | `0: #365 r2 tier:A OPEN https://github.com/ausginer/material-x/issues/365` | `0: #365 r2 tier:A OPEN https://github.com/ausginer/material-x/issues/365` | `0: #365 r2 tier:A OPEN https://github.com/ausginer/material-x/issues/365` |
| #401 | `0: #401 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/401` | `0: #401 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/401` | `0: #401 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/401` |
| #403 | `0: #403 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/403` | `0: #403 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/403` | `0: #403 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/403` |
| #409 | `0: #409 r3 tier:B OPEN https://github.com/ausginer/material-x/issues/409` | `0: #409 r3 tier:B OPEN https://github.com/ausginer/material-x/issues/409` | `0: #409 r3 tier:B OPEN https://github.com/ausginer/material-x/issues/409` |
| #414 | `0: #414 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/414` | `0: #414 r5 tier:A OPEN https://github.com/ausginer/material-x/issues/414` | `1: #414's Amendment 1 was edited at 2026-12-02T17:57:40Z` |
| #426 | `0: #426 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/426` | `0: #426 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/426` | `0: #426 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/426` |
| #428 | `0: #428 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/428` | `0: #428 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/428` | `0: #428 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/428` |
| #435 | `0: #435 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/435` | `0: #435 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/435` | `0: #435 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/435` |
| #437 | `0: #437 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/437` | `0: #437 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/437` | `0: #437 r0 tier:A OPEN https://github.com/ausginer/material-x/issues/437` |
| #438 | `0: #438 r0 tier:C OPEN https://github.com/ausginer/material-x/issues/438` | `0: #438 r0 tier:C OPEN https://github.com/ausginer/material-x/issues/438` | `0: #438 r0 tier:C OPEN https://github.com/ausginer/material-x/issues/438` |
| #447 | `0: #447 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/447` | `0: #447 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/447` | `0: #447 r0 tier:B OPEN https://github.com/ausginer/material-x/issues/447` |

**The changed tool prints all 12,** #414 at r5. **#446's tool prints all 12 too.**

**`origin/main`'s tool refuses #414,** for Amendment 1's edit. That edit is #446's case, and `main` has no exception for an edited amendment until #446 merges. The plan's step 3 says that the tool at `origin/main` prints each finding. That holds only once #446 is on `main`, because this branch is stacked on it.
