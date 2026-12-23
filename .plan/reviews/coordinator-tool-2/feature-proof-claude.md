# #998 (Closes #986): feature proof

**Files read at `d24fb8053`** (`d24fb805376b5af12540daff46f870f3612e7e63`), the head of `repo/coordinator-tool-2` and of #998, in slot g, against `origin/main` at `be900149d`.

Written by the reviewer on 2026-12-23, on the coordinator's task.

**Governing records:** [`repo:RD-229`](../../decisions/RD-229.md) and its [plan](../../coordinator-tool-2/coordinator-tool-2-plan.md), and [`repo:RD-214`](../../decisions/RD-214.md) and [`repo:RD-177`](../../decisions/RD-177.md) as they are on this branch.

**Verdict: no blocking finding. #998 is accepted at `d24fb8053`, on the condition that `verify` run [51306981776](https://github.com/ausginer/material-x/actions/runs/51306981776) passes on it.** The run was in progress when this was written: `static` had passed, and `chromium`, `firefox`, `webkit`, `docs` and `measurements` were pending. Four findings don't block: three of tier B and one of tier C. No wrong `ready` was found. `push` can push over a head that it hasn't checked, when another push lands in the last seconds of its wait (reviewer-1).

## Scope

- **Read:** the source of the new and changed `.scripts/coordinator*` files, the rows of `coordinator-commands.node.test.ts` and the fixture, the four documents, and the records. In `coordinator.node.test.ts`, the rows were run and mutated, and only their names were read. `edit` and `arm` were read for what this unit changes.
- **Ran locally:** both test files unmutated, 219 of 219 rows; the 39 mutations of [checks/mutations.md](checks/mutations.md); `oxfmt --check` and `git diff --check` on the changed files, both clean; the relative links and anchors of the eight Markdown files, with a scratch script. Its one report is a link inside the plan's code block, which is text for another file. Lint and the type check are CI's `static`, and weren't run again.
- **Ran for real, reading only:** `status` with every part, `status memory`, and `failures` on the 40 newest failed runs and on the plan's runs 49555838769 and 49511475876, and the functions with which `board` and `start` read the board and an item.
- **Engines:** the unit has no browser row. Its files are in the `repo` project, which runs in Node.js, so the mutations ran in Node.js only, and Firefox and WebKit owe this unit nothing.
- **The implementer's mutations:** the branch and the pull request list none. Every mutation here is this review's.
- **Not run:** any command that writes, against the real board, issues, sessions or `.coordinator/`; `send`, because it types into a session; #963's move of the files, which has its own recheck.
- **No baselines proposal is owed:** the unit draws nothing.

## The properties

| `RD-229` | Reading |
| --- | --- |
| 1. Nine commands, the roles, each entry alone | **Holds.** Without the role check, the row of another role fails |
| 2. `amend` | **Holds.** The passage that is there twice and the line that would become or stop being an entry have rows that fail without their checks |
| 3. `status` | **Holds,** also for real: 16 sessions, each with its tokens, and the memory. The coordinator's own isn't listed |
| 4. `wait` | **Holds.** The state file of today's version reads: `status` gave its unconfirmed report. The rows of L-1 to L-4 fail without their mechanisms |
| 5. `prepare` | **Holds,** also with the real `clear-session.sh` ([below](#prepare-with-the-real-script)) |
| 6. `start` | **Holds** in scratch repositories. Each check that was removed fails a row |
| 7. `board` | **Holds** against the stub. Its reads also ran for real: the live board has the field `Status` with _In progress_ and _Done_, and an issue, an open and a merged pull request and an unknown number read as the code expects. GitHub's schema has the fields that both writes name. No status was written |
| 8. `push` | **Holds except for reviewer-1** |
| 9. `failures` | **Holds,** also for real. The 40 runs have 60 failed jobs, and each has a failure or a `tail`. Only the two formatting failures have a `tail`. The two `ENOENT` tests and the docs smoke page, which no annotation names, are there from the log |
| 10. The functions in the session | `run` and `background` work as written, against `status` and `failures`. The lookup in `send` finds the one interactive session for each of the 15 names other than this session's own. reviewer-2 is about what `send` doesn't cover |

## `prepare` with the real script

The unit's rows have a stub in place of `clear-session.sh` and of tmux. This probe ran the real script and the real tmux, on a server of its own (`TMUX_TMPDIR` and `CLAUDE_CONFIG_DIR` in a scratch directory), with a program in each pane that draws Claude Code's input box and writes a session file. One call with `clear: true` gave, in 21 s:

| Session | Result |
| --- | --- |
| clears, and is busy for 1.5 s | `ready: true`, `cleared: true`, the new id |
| ignores `/clear` | `cleared: null`, the old id, "Enter is pressed and the sessionId did not change in 10 s" |
| clears, and stays busy | `cleared: true`, not ready, the new id |
| has unsent text | `cleared: false`, "the input has text" |
| no such session, and `Mx Architect Explainer` | `cleared: false`, each with the script's line |

**One limit.** What a live Claude Code writes as `status` between the new `sessionId` and the end of `/clear` isn't in `RD-177`'s readings, and wasn't read here, because live sessions were off limits. `prepare` takes the first `idle`. The old `clearSend` waited 2 s before its first reading. If the file says `idle` before `/clear` is done, `ready` comes early. The first live clears can show it.

## Findings

### reviewer-1 — `push` pushes over a head that it hasn't checked, when another push lands during its last reading

**Tier B.** Not blocking.

- **Contract:** `RD-229` property 8 pushes "after `verify` has passed on the branch's pushed head". The plan: "When someone else moves the head while it waits, it goes on with the new head".
- **Behavior:** a reading takes the head from `origin`, then asks GitHub for the pull request, and then pushes. Nothing ties the push to the head that was read. When a new head lands in that time and is in the commit's history, git accepts the push as a fast-forward.
- **Evidence:** a scratch repository, with `gh`'s answer held. The pushed head had passed. While `gh` was held, the next commit was pushed to the branch, and then the answer was released. `push` pushed its commit at once, after one call of `gh`, and printed `pushed: true` with the old head's run. The new head's `verify` was never read. The row "should wait for the run of a head that moves while it waits" moves the head during an earlier reading, so it doesn't reach this case.
- **How wide:** one connection to `origin` took 2.2 s here, and the time has a fetch, a call of `gh` and the push's own connection. So it is a few seconds, in the last reading only, and only when another session pushes to the same branch.
- **Consequence:** the push cancels the new head's run, which is what the command exists to prevent, and the result names a run of another head.
- **Required property:** the commit is pushed only while the branch is at the head whose `verify` was read.

### reviewer-2 — The documents tell the coordinator to send in three cases in which `send` refuses, and don't say how

**Tier B.** Not blocking.

- **Behavior:** `send` always goes through `prepare`. So it refuses in each of these cases, which [`.claude/agents/coordinator.md`](../../../.claude/agents/coordinator.md) allows:
  - a busy session, for "an owner's interruption or a correction" (§Sending);
  - a session of more than 300,000 tokens that the owner told the coordinator to keep, after he says to send (§Sessions: "ask him");
  - a session whose clear isn't proved, when "the owner tells you to send" and `prepare` still refuses it.
- **What is missing:** no document names the direct call for them, `SendMessage` to `<name> [<ref>]`. §Sessions says to add the `[ref]` when two names are the same, and only a comment in the code of `send` says that this is common: 8 of the 15 other role sessions had an offline namesake in `ListAgents`. `RD-229`'s table gives `sendRaw` a place as "a few lines in `coordinator.md`", and the only such lines are inside `send`, after its check.
- **Consequence:** after a compaction, the coordinator has a refusal and no written way on. It can loop, clear a session that the owner wanted kept, or write its own helper again, which is what #986 is about.
- **Required property:** the documents say how to send when the owner's word or a correction overrides `prepare`.

### reviewer-3 — The owner's stop word for unsafe clears names a script that the coordinator no longer calls by name

**Tier B.** Not blocking.

- **Behavior:** [`coordinator-setup.md` §tmux](../../../.agents/docs/coordinator-setup.md#tmux) tells the owner what to do when a session can move to the background again, which makes a clear unsafe: "Tell the coordinator to stop using `clear-session.sh` until it is repaired". The coordinator now clears with `prepare`. Its definition says that it never runs `clear-session.sh` itself, and neither the definition nor `coordinator.md` says that `prepare` runs it. The usage text and step 5 of `coordinator-setup.md` do, and _Start_ doesn't name that document.
- **Consequence:** a coordinator that knows only what it reads after a compaction can take the owner's word as already met, and go on with `clear: true`.
- **Required property:** the owner's instruction and the coordinator's documents name the same act.

### reviewer-4 — No row shows that `push` waits for a run that is pending for more than 10 readings

**Tier C.** Not blocking.

- **Evidence:** the mutation that also counts a pending reading as one without a run passes every row of `push`. With it, `push` would refuse each run that is pending for 10 minutes. The rows have at most one pending reading in a row.
- **The code is right:** a probe with 25 pending readings and then a passed one pushed after the 26th.
- **Required property:** a row fails when `push` gives up on a pending run.

## Observations, not findings

- **`start` reads `origin`'s branches as the last fetches left them,** and no fetch prunes. This checkout has 221 remote refs, and `origin` has 39 branches. So a slot whose branch was merged and deleted passes today. After a `git remote prune`, the same slot is refused with "is on no branch of origin". That is `RD-229` property 6 as written, but [`coordinator-setup.md`](../../../.agents/docs/coordinator-setup.md#slots) lets a unit take "a slot whose branch is merged".
- **`comment: null` and `board: false` have no cause,** as the plan's interface says. A call of `board` gives the status's cause.
- **A refusal can be too long for `run`.** Claude Code cuts a failed command's output: 11,000 characters arrived whole, and 20,000 didn't parse. `run` then throws the cut text. The longest list of paths among the last 60 commits of `main` has 4,437 characters, so one refusal of `arm` doesn't reach it. Output with exit 0 arrives whole: 100,610 characters of `failures` parsed.
- **The permission rule `Bash(.scripts/clear-session.sh *)`** in `.claude/settings.json` is the owner's (`RD-177` property 9). It names a script that the coordinator no longer runs directly, and no rule names `coordinator.sh`.
