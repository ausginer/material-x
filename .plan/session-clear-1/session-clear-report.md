# Report: role sessions run in tmux, and the coordinator clears them

**Implements [`repo:RD-177`](../decisions/RD-177.md)** by the [plan](session-clear-plan.md), on `repo/clear-automatization` from `97a1392d7`.

## What changed

- **[`cl.sh`](../../.scripts/cl.sh)** replaces itself with `tmux -L mx … new-session`, with `-A` on a resume only, and has the profile `explainer`. The refusal without tmux comes before a slot is created, so it leaves no worktree behind.
- **[`clear-session.sh`](../../.scripts/clear-session.sh)** is properties 4 to 6.
- **[`tmux.conf`](../../.devcontainer/tmux.conf)** has the probe's settings, and **[`post-create/tmux.sh`](../../.devcontainer/post-create/tmux.sh)** installs tmux.
- **The documents** that the plan's step 5 names.
- **The owner's three edits,** as he left them: `explore.md`, `devcontainer.json` and the permission rule in `settings.json`.

**Where the script differs from the probe script:**

- A `sessionId` that can't be read is no proof of a clear. The probe compared the two values only, so a session file that was missing or half-written after Enter counted as a new id. A file without a `sessionId` at the start is a refusal.
- A `CLAUDE_CODE_AGENT` that is set and empty is a refusal, as property 5 says.
- `awk` runs in the C locale, so the result doesn't depend on the caller's.

## Verification

- **Witnesses:** W-1 to W-14 are in [`cl.node.test.ts`](../../.scripts/cl.node.test.ts) (24 rows) and [`clear-session.node.test.ts`](../../.scripts/clear-session.node.test.ts) (31 rows), and all pass. A stub `sleep` lets the limits of 3 s and 10 s pass at once, so no row measures them in real time.
- **Mutations:** 29, at least one for each witness, and each fails its row ([output](checks/mutations.txt)).
- **W-10's mutation, Enter without the second check, was run.** Both rows failed: the stub got Enter on the permission prompt, and Enter in the session whose status was `waiting`. Two more mutations make the second check read one source alone, and each fails the row of the other source.
- **Format, lint and the root typecheck** are clean on the changed files. Lint doesn't apply to shell scripts and Markdown here.
- **`post-create/tmux.sh`** ran where tmux is installed, did nothing and exited 0. Its install path hasn't run.

## The check by hand

One throwaway session, `Mx Throwaway Probe`, on the server `mx`, with Claude Code 2.1.347 ([output](checks/by-hand.txt)):

| State | Script |
| --- | --- |
| the question whether to trust the folder | exit 1, no pane runs a session with the name |
| called with this session's own role, `implementer` | exit 1, the caller's role |
| **a real permission prompt open** | **exit 1, the status is `waiting`. The prompt was still open, and its command hadn't run** |
| **the prompt closed with Esc** | **exit 0, cleared: a new `sessionId`, 0 tokens** |
| unsent text in the input | exit 1, the text stayed |
| `/clear` already in the input | exit 0, cleared |

- The screens before and after the run at the prompt differ only in the turn's elapsed time.
- The first wait for the prompt ended too early, so the output has one more run, made as the prompt opened. It refused too.
- Apart from the second row, the script ran with `CLAUDE_CODE_AGENT` unset, because this session is an implementer's. The call from a coordinator session under the permission rule wasn't made.
- The throwaway was started with `cl`'s tmux command and not with `cl`, whose names are those of live sessions. It ended with `/exit`, and the server ended with it.

## Open

- **The owner's switch** of the running sessions to tmux, and his look at Shift+Enter, the mouse wheel, notifications and copying in Zed ([For the owner](session-clear-plan.md#for-the-owner)).
- **The first `cl` starts the server, and the server keeps that terminal's environment** for every later session. So start it from an ordinary terminal and not from a shell inside a Claude Code session, whose variables, such as `CLAUDE_CODE_AGENT`, every session would inherit.
- **The install path of `post-create/tmux.sh`** runs at the next rebuild.
- **The feature proof** repeats the check by hand.
