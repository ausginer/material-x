# Report: role sessions run in tmux, and the coordinator clears them

**Implements [`repo:RD-177`](../decisions/RD-177.md)** by the [plan](session-clear-plan.md), on `repo/clear-automatization` from `97a1392d7`.

## What changed

- **[`cl.sh`](../../.scripts/cl.sh)** replaces itself with `tmux -L mx … new-session`, with `-A` on a resume only, and has the profile `explainer`. The refusal without tmux comes before a slot is created, so it leaves no worktree behind.
- **[`clear-session.sh`](../../.scripts/clear-session.sh)** is properties 4 to 6.
- **[`tmux.conf`](../../.devcontainer/tmux.conf)** has the probe's settings, and **[`post-create/tmux.sh`](../../.devcontainer/post-create/tmux.sh)** installs tmux.
- **The documents** that the plan's step 5 names.
- **The owner's three edits,** as he left them: `explore.md`, `devcontainer.json` and the permission rule in `settings.json`. The second round changes `explore.md` again.

**Where the script differs from the probe script:**

- A `sessionId` that can't be read is no proof of a clear. The probe compared the two values only, so a session file that was missing or half-written after Enter counted as a new id. A file without a `sessionId` at the start is a refusal.
- A `CLAUDE_CODE_AGENT` that is set and empty is a refusal, as property 5 says.
- `awk` runs in the C locale, so the result doesn't depend on the caller's.

## Verification of the first round

At `65612666e`. The [second round](#second-round) has the present counts.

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

## Second round

Input: `e4c938d70`, with `RD-177`'s amendment for `proof-1` and the [feature proof](../reviews/session-clear-1/feature-proof-claude.md)'s `proof-2` and `proof-3`.

**What changed:**

- **`proof-1`:** `tmux.conf` sets `CLAUDE_CODE_DISABLE_AGENT_VIEW=1` and drops Ctrl+Z. `clear-session.sh` refuses a file with a `parkedJobId`, and a screen whose rule above the input doesn't have exactly the asked name. It reads both before the typing and before Enter. One `jq` run reads the status and `parkedJobId`, so a file that can't be read is a refusal. [coordinator-setup.md](../../.agents/docs/coordinator-setup.md#tmux) says what is turned off, and the sign that the switch no longer holds.
- **`proof-2`:** rows for the rule below the input and for text after `/clear`, on two new screens of a real session: `empty-first-line` and `typed-clear-and-text`. The other surviving mutations have rows too: the cursor's visibility and column, the prompt sign, and a caller with an empty role. The mutation of the rule above is now W-16's.
- **`proof-3`:** `cl` prints `Run: bash <checkout>/.devcontainer/post-create/tmux.sh`, with the absolute path, because `cl` runs from any directory. A row runs the printed command.
- **`explore.md`:** `permissionMode: bypassPermissions` is removed, as the owner asked, and `REPL` stays. No document or test said that `Explore` bypasses permissions.

**Verification:**

- **Rows:** `cl.node.test.ts` has 25 and `clear-session.node.test.ts` has 44, W-15 to W-18 included, and all pass. The `repo` project passes with 401. Format, lint and the root typecheck are clean.
- **Mutations:** all 43, the first round's included, ran against the new scripts, and each fails a row ([output](checks/mutations-2.txt)). Enter without the second check is among them.

**By hand,** with the shipped configuration and the real Claude Code 2.1.347 ([output](checks/by-hand-2.txt)):

| Check | Result |
| --- | --- |
| 1. the left arrow on an empty input, then Ctrl+Z, from an attached terminal | nothing happened. The session answered a prompt, and the script cleared it, exit 0 |
| 2. a finished subagent opened from `/tasks` | exit 1, the name above the input. Nothing typed |
| 3. a server without the switch, the left arrow, then Esc | exit 1, the session is in the background. Nothing typed |
| a real permission prompt open, repeated with the new script | exit 1, the prompt stayed open and its command didn't run. After Esc, exit 0 |

- Check 3 ran again after its refusal was reworded, with the same result.
- The servers had a `TMUX_TMPDIR` of their own, apart from the owner's. Both throwaways are ended, and the one of check 3 is removed with `claude stop` and `claude rm`. The owner's global `settings.json` has the same checksum before and after.
- The agents view of check 3 listed other sessions of the owner's. The output leaves those lines out.

## Open

- **After a Claude Code upgrade, check 1 is worth repeating,** because nothing else shows that the switch still holds.

- **The owner's switch** of the running sessions to tmux, and his look at Shift+Enter, the mouse wheel, notifications and copying in Zed ([For the owner](session-clear-plan.md#for-the-owner)).
- **The first `cl` starts the server, and the server keeps that terminal's environment** for every later session. So start it from an ordinary terminal and not from a shell inside a Claude Code session, whose variables, such as `CLAUDE_CODE_AGENT`, every session would inherit.
- **The install path of `post-create/tmux.sh`** runs at the next rebuild.
- **The recheck** of the second round.
