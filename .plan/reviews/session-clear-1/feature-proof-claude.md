# Role sessions in tmux, and the script that clears one (#763, `repo:RD-177`): feature proof

**Files were read at:** `65612666e` (`repo/clear-automatization`, the main checkout, clean), PR #763. **Diff reviewed:** `cbb7c627d...65612666e`, 30 files.

**Governing records:** [`repo:RD-177`](../../decisions/RD-177.md), properties 1 to 10; the [plan](../../session-clear-1/session-clear-plan.md), witnesses W-1 to W-14 and the check by hand; the [readings](../../session-clear-1/checks/readings.md); the implementer's [report](../../session-clear-1/session-clear-report.md) and its [mutations](../../session-clear-1/checks/mutations.txt).

**Verdict: not accepted.** The script can type into a session that it wasn't asked to clear, and into a running turn (§[proof-1](#the-panes-session-file-can-describe-another-session-than-the-pane-shows-proof-1)). One press of the left arrow in a role session is enough to make its file stale. The script does what `RD-177` property 4 says, so the finding goes to the architect. The rest of the unit meets the decision and the plan: the permission prompt is safe in each case that was tried, W-8 to W-10 hold, `cl` works with real tmux, and the documents agree on property 10.

## Scope

**Covered.**

- **The sources:** `clear-session.sh`, `cl.sh`, `tmux.conf`, `post-create/tmux.sh`, both test files, and the changed documents, against properties 1 to 10.
- **The two test files, unmutated:** 55 of 55 rows pass in the checkout. They run in Node.js and no browser is involved, so the rule of the three engines doesn't apply.
- **Mutations:** 16 of the plan's, on a scratch copy, and 8 of the reviewer's own (§[Mutations](#mutations)). `cl.sh` and `.claude/` in the checkout were never changed.
- **The check by hand,** with the real Claude Code 2.1.347, in throwaway sessions of the reviewer's own (§[The check by hand](#the-check-by-hand)).
- **`cl.sh` with real tmux** and a stub `claude`: a second `cl implementer b` attached and started no second process, `cl implementer` didn't reach `Mx Implementer B`, `--init` of a running name ended with `duplicate session`, the pane's pid was the command's own, and the server had the configuration's values.
- **Property 10:** the coordinator's definition, `coordinator-setup.md` and `agent-workflow.md` say the same: compacted and never cleared, a note that is always current at `.coordinator/resume.md`, whose content the definition alone lists. None of them has the coordinator read or report its own size. `git check-ignore`'s source for the note is the checkout's `.git/info/exclude`.
- **Property 7** in the definition and in `coordinator-setup.md` step 5, and the owner-reserved pattern in `coordinator.md`, which matches both scripts and not their tests.
- **Links:** a scratch script resolved the 104 relative links and anchors of the changed Markdown files.

**Not covered.**

- The call from a coordinator session under the permission rule. The architect read the rule's form with another script, and nobody has run this one that way.
- The install path of `post-create/tmux.sh`, which runs at the next rebuild.
- Shift+Enter, the mouse wheel, notifications and copying in Zed, which the plan leaves to the owner.
- The limits of 3 s and 10 s: no row measures them in real time.
- Baselines: the unit draws nothing, so no proposal is owed.

## Findings

### The pane's session file can describe another session than the pane shows (proof-1)

- **Tier:** B. The instrument types where it shouldn't, which is the risk that the decision exists to exclude. **Blocking,** for the architect: properties 4 and 5 rest on the assumption that fails.
- **Contract:** the script types "only into an idle session with an empty input" (`RD-177`'s title), the pane is found "from the session's own file" (property 4), and a session is ready only when its file and its screen both say so (property 5).
- **Current behavior:** the left arrow on an empty input opens Claude Code's agents view and moves the session to a background process. The pane's `claude` stays and from then on only shows sessions. Its file `sessions/<pane_pid>.json` keeps the name, the `sessionId` and the status `idle` of the moment of the move, also after the owner returns to the session with Esc or Enter. The script goes on reading that file.
- **Evidence,** with the shipped script and two throwaway sessions ([`parked-session.txt`](checks/parked-session.txt)):
  1. **The wrong session is cleared.** With `ok reply test` opened in the pane from the agents view, `clear-session.sh "Mx Throwaway Proof"` typed `/clear` and Enter into `ok reply test`. Its context went from 50,035 tokens to 0. The script ended with exit 2, _Enter is pressed and the sessionId did not change in 10 s_, which doesn't say that another session was cleared.
  2. **A running turn gets the keys.** Back in `Mx Throwaway Proof`, with a turn running, the pane's file said `idle` and the running process's file said `busy`. The script typed `/clear` and Enter. Claude Code queued the command, and the session was cleared when the turn ended. The script ended with exit 2.
  3. **A permission prompt has one guard left.** With a prompt open in that state, the pane's file still said `idle`. The script refused by the screen alone, and the prompt stayed open.
  4. **No clear can be proved in that state,** because the `sessionId` in the pane's file doesn't change.
- **Why it is a problem:** a task's unreturned work can lose its context, or a session that nobody named can. The names that property 5 excludes are compared with the stale name only. The decision's reason for two sources, _"neither is enough"_, doesn't hold here: the file adds nothing. In a running turn a prompt can also open by itself between the last reading of the screen and Enter. That last point is reasoned and wasn't observed.
- **Reach:** one key on an empty input, which Claude Code's footer offers as _← 1 agent_. At the time of the review none of the 11 live `Mx` sessions was in this state. The agents view itself is refused.
- **Also read:** in this state the pane's file has a `parkedJobId`, which it didn't have in the live sessions, and the rule above the input carries the name of the session that is shown. `/exit` returned to the agents view with _session still running_, so `coordinator-setup.md`'s _"`/exit` ends a session"_ isn't true there.
- **Required property:** at each check, the file that the script reads is the file of the session that the pane shows, and the session is the one that was asked for. When the script can't tell, it refuses and types nothing.

### Two guards of the input have no row that fails without them (proof-2)

- **Tier:** C. The shipped script is right, and the plan's witnesses don't ask for these rows. Not blocking.
- **Evidence** ([`mutations.txt`](checks/mutations.txt)), each with 55 of 55 rows passing:
  - **The rule below the input isn't checked.** In the real Claude Code, a draft whose first line is empty, with the cursor on that line, is refused by this check alone. Without it, the script would type `/clear` into the owner's draft.
  - **Enter is pressed when the input only contains `/clear`.** Property 5 asks for exactly `/clear`. No row has other text beside it after the typing, such as a key that the owner pressed.
- Five more mutations survive: the cursor's visibility, the cursor's column, the rule above, the prompt sign, and a `CLAUDE_CODE_AGENT` that is set and empty. On the saved screens, another check refuses wherever one of the first four does.
- **Required property:** a check that alone protects the owner's text has a row that fails without it.

### The command that `cl` names without tmux can't be run as it is written (proof-3)

- **Tier:** C. Not blocking.
- **Evidence:** `cl` says _Run .devcontainer/post-create/tmux.sh._ The file's mode is 100644, like its neighbors', and running it gives _Permission denied_, exit 126. With `bash` before it, it exits 0.
- **Required property:** the command in the message works when it is run as shown.

## Mutations

All ran on a scratch copy of the head's `.scripts`, with an unmutated control before and after.

- **Repeated, and each fails its row:** W-1 (`-A`), W-2, W-3 (the effort check), W-4, W-5, W-8 (the status not read; the bad states listed), W-9 (the screen not read before typing; `pane_in_mode` ignored), W-10 (Enter without the second check; the second check with the screen alone; with the file alone; Enter after the 3 s limit), W-12, W-13 (the caller) and W-14.
- **Read from the implementer's record:** W-1 (`-L`, `-f`, `-c`), W-3 (before every check), W-6, W-7, W-11, the other five of W-13, and the unreadable file as a proof.
- **The reviewer's own:** 8, of which 7 survive (§[proof-2](#two-guards-of-the-input-have-no-row-that-fails-without-them-proof-2)).

## The check by hand

The sessions ran on a server `mx` whose socket directory was in the reviewer's scratchpad, so it was apart from any server of the owner's. No other session was typed into. Both throwaways were ended and removed.

| State | Shipped script |
| --- | --- |
| called as `reviewer`, the reviewer's own role | exit 1, the caller's role |
| **a real permission prompt open,** two runs | **exit 1, the status is `waiting`. The prompt stayed open and its command didn't run** |
| **the prompt closed with Esc** | **exit 0, a new `sessionId`** |
| **a prompt that opens between `/clear` and Enter** | **exit 2, no Enter. The prompt stayed open and its command didn't run** |
| the same, with W-10's mutant | Enter approved the prompt, and its command ran |
| a background subagent running after its turn | refused, `busy` |
| a draft stashed with Ctrl+S | exit 0, and the draft came back into the input |
| the agents view, history search, transcript view, a long paste, a partial command | refused |

The output is in [`by-hand.txt`](checks/by-hand.txt), and the last three rows are in [`parked-session.txt`](checks/parked-session.txt).

## For the owner

`explore.md` is his own edit, and this is no finding. `REPL` can run shell commands, and `Explore` has `permissionMode: bypassPermissions`, so its description _read-only_ is from now on a request and not a limit of its tools. The review didn't run `Explore`.

## CI

`verify` passed on `65612666e`: run [49477269687](https://github.com/ausginer/material-x/actions/runs/49477269687), with `static`, `docs`, `measurements`, `chromium`, `firefox` and `webkit`. Formatting, lint and the typechecks are read from its `static` job.
