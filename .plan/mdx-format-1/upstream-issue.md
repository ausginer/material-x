# The upstream issue for `repo:RD-158` — a draft for the owner

**Drafted 2026-12-10 by the architect,** on `repo/mdx-format-1` at `b8cb4b1c4`, on the coordinator's task for #683. [`RD-158`](../decisions/RD-158.md) property 4 lifts the exception when oxfmt keeps an MDX snippet's code. This draft asks for that. The owner files it, and nothing has been posted. The readings are in [`checks/upstream.txt`](checks/upstream.txt).

## Where it belongs: oxfmt

**File it with oxfmt, in `oxc-project/oxc`.** Prettier causes the damage, but Prettier already has a report and a fix.

- **Prettier has the report.** prettier/prettier#17906 is this case: an exported multi-line template literal in MDX, rewritten after a blank line. It was closed on 2026-07-24 with a comment that names prettier/prettier#19696.
- **Prettier's fix isn't released.** #19696 was merged into Prettier's `mdx` branch, and not into `main`. 3.10.2, the latest release, doesn't contain it. A new Prettier issue would duplicate #17906, and Prettier's maintainers would close it.
- **oxfmt decides when the fix reaches the repository.** oxfmt bundles its own copy of Prettier for MDX. A maintainer's comment on oxc-project/oxc#23661 says that oxfmt delegates MDX to Prettier. oxc-project/oxc#24608 tracks a native MDX formatter. Either way the lifting condition is met in an oxfmt release. So the issue asks oxfmt to take Prettier's fix when it is released, or to cover the case in its native formatter.
- **The alternative is a comment on oxc-project/oxc#24608** with the same reproduction, as a case that the native formatter must keep. oxfmt's maintainers may close a new issue as Prettier's, as #23661 was. The owner chooses. The text below works for either.

## The draft

**The title and the body are in [`upstream-issue.txt`](upstream-issue.txt),** ready to paste. They are kept out of this Markdown file because oxfmt formats a fenced `mdx` block in Markdown as MDX, and so damages the reproduction ([reading](checks/upstream.txt), item 3). `**/*.mdx` in `ignorePatterns` doesn't reach an embedded block.
