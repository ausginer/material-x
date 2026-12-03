# #414, read with the finding tool before and after the change

**Read 2026-12-02 by the implementer, in slot h,** after #414's Amendment 4 was posted ([issuecomment-7354199094](https://github.com/ausginer/material-x/issues/414#issuecomment-7354199094)), with its line `Edited: Amendment 1 at 2026-12-02T17:57:40Z` and the body at Revision 4.

- **This branch's tool,** at `fd2253800`: `node .scripts/finding.ts 414` exits 0. Its first line is `#414 r4 tier:A OPEN https://github.com/ausginer/material-x/issues/414`, and its output has `Revision 4` and the record line. The whole output is in [`live-414-r4.txt`](live-414-r4.txt).
- **The tool at `origin/main`,** `be07abc74`: its `.scripts/finding.ts`, written out with `git show`, run with `node <copy> 414`, exits 1 with nothing on standard output, and standard error says `#414's Amendment 1 was edited at 2026-12-02T17:57:40Z`.
