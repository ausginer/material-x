# #998 (Closes #986): feature proof

**Files read at `d24fb8053`** (`d24fb805376b5af12540daff46f870f3612e7e63`), the head of `repo/coordinator-tool-2` and of #998, in slot g, against `origin/main` at `be900149d`.

Written by the reviewer on 2026-12-23, on the coordinator's task.

**Governing records:** [`repo:RD-229`](../../decisions/RD-229.md) and its [plan](../../coordinator-tool-2/coordinator-tool-2-plan.md), and [`repo:RD-214`](../../decisions/RD-214.md) and [`repo:RD-177`](../../decisions/RD-177.md) as they are on this branch.

**Rechecked on 2026-12-23: #998 is accepted at `0cec5eefc`, on the condition that `verify` passes on it,** as the [recheck](#recheck-at-0cec5eefc) says. The run that the verdict below waits for was cancelled by the next push, so it gives no reading. The rest of this report is as it was written at `d24fb8053`.

**Rechecked again on 2026-12-23, after the move to `.scripts/coordinator/`: #998 is accepted at `3b3f64115`, and `verify` passed on it,** as the [second recheck](#recheck-at-3b3f64115) says. It also says when the acceptance covers the merge of `main` after #963.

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

## Recheck at 0cec5eefc

**No blocking finding. #998 is accepted at `0cec5eefc`** (`0cec5eefcb92e9f5b8c79ad934a715f3ef8db839`), **on the condition that `verify` run [51312526129](https://github.com/ausginer/material-x/actions/runs/51312526129) passes on it.** reviewer-1 to reviewer-4 are resolved, and the addition to `prepare` holds. One new finding, reviewer-5, is of tier B and doesn't block. Written by the reviewer on 2026-12-23, on the coordinator's task.

- **Read:** `d24fb8053..0cec5eefc`, whole. What it doesn't change stands as proved above.
- **From CI:** nothing yet. Run 51312526129 was pending when this was written, and none of its jobs had started.
- **Ran locally:** both test files, 223 of 223 rows; the eight mutations of [checks/mutations.md](checks/mutations.md#at-0cec5eefc), each of which fails a row; the probes below; `oxfmt --check` and `git diff --check`, both clean. Lint and the type check are left to CI's `static`.
- **Not run,** as before: any command that writes against the live systems, and a push to GitHub.

| Subject | Reading |
| --- | --- |
| reviewer-1, a head that lands during the last reading | **Resolved.** The hook compares the head that the push's own connection found with the head whose `verify` was read. Without the hook, with a hook that lets every head through, or without the new wait, the new row fails |
| reviewer-1, a head that lands after the hook has its reading | **Resolved.** Probed: the branch moved while the hook ran. `origin` refused the update, and `push` read the new head's run before it pushed. When the new head wasn't in the commit's history, `push` refused, and the other head stayed on the branch |
| Property 8, "never with force" | **Holds.** The push has no force option, and a push that fails without a moved head is refused with `origin`'s text |
| reviewer-2, the way to send | **Resolved** for the three cases that it named. The code block of `coordinator.md` ran as it is, with stand-ins for the tools: `send` sends after `ready: true` and nothing after a refusal, and `sendUnchecked` takes the interactive session of two with one name. reviewer-5 is a fourth case |
| reviewer-3, the owner's stop word | **Resolved.** The owner's text names `prepare` with `clear: true`. The role definition says that `prepare` runs `clear-session.sh`, and what to do on either wording |
| reviewer-4, a long pending run | **Resolved.** The mutation that survived now fails the new row |
| New: 2 s of `idle` after a clear | **Holds.** Probed with the real `clear-session.sh` and tmux on a server of its own. A session that was `idle` for 0.8 s after its new id, then busy for 3 s, was `ready` only after that, in 6.9 s. One that stayed `idle` took 2.8 s. What a live Claude Code writes is still unread, so a first `idle` of more than 2 s would pass |

### A session of more than 300,000 tokens that stops in the middle of its task has no permitted message (reviewer-5)

**Tier B.** Not blocking. The first proof's reviewer-2 missed this case.

- **Contract:** [`.claude/agents/coordinator.md`](../../../.claude/agents/coordinator.md) §Returns: "If an idle notice arrives without a closing message, check the repository, then ask the session once."
- **Behavior:** when that session has more than 300,000 tokens, `send` without a clear refuses. `sendUnchecked` is allowed "only in these three cases", and this is none of them: the session isn't busy, the owner didn't say to keep it, and no clear was typed. §Sessions says of such a refusal "clear that one", and also "Clear only after you have verified the session's last return", which there isn't. A correction to an idle session of that size, and an answer to its question, have the same gap.
- **How likely:** `status sessions` had one role session at 299,308 tokens and another at 293,159 during the first proof.
- **Consequence:** a coordinator that follows the text either sends nothing, or clears a session in the middle of its task and loses that context. Before this unit, the token limit was a rule for tasks alone, and nothing refused the question.
- **Required property:** the documents say how to reach a session about the task that it still has, whatever its size.

### For the architect's correction of the records

The coordinator said that an architect corrects "three functions" in the plan. The same change is due in more places:

- **`RD-229` property 10** lists three functions, and `sendUnchecked` is a fourth.
- **`RD-229` property 5 and the plan's §`prepare`** say that it waits until the session is idle, and not for 2 s of it. A session that becomes idle just before the 20 s are up gets up to 2 s more.
- **The description of #998** says "three functions" and 219 rows.

## Recheck at 3b3f64115

**No blocking finding. #998 is accepted at `3b3f64115`** (`3b3f64115de9a6b81758febb35cb69c1aa062133`), **on the condition that `verify` run [51337593651](https://github.com/ausginer/material-x/actions/runs/51337593651) passes on it.** reviewer-5 is resolved. One new finding, reviewer-6, is of tier B and doesn't block. Written by the reviewer on 2026-12-23, on the coordinator's task.

- **Read:** `a1becbb64`, whole; what the two merges changed in the unit's own files and documents; and both merges against the merge that git makes by itself. The rest of what they bring is `main`'s and #963's, and wasn't reviewed again.
- **Ran locally:** the seven test files of `.scripts/coordinator/`, `.scripts/records/`, `cl.sh` and `clear-session.sh`, 422 of 422 rows, 223 of them the unit's; four mutations, each of which fails a row; `oxfmt --check` and `git diff --check`, both clean; and `status sessions memory`, for real, from the new folder.
- **From CI:** `static`, `docs` and `measurements` had passed on `3b3f64115` when this was written. `chromium`, `firefox` and `webkit` were in progress. The run then passed whole, the three engines included, so the condition is met. The run that the first recheck waited for, 51312526129, was cancelled, so it gives no reading.
- **Not run,** as before: any command that writes against the live systems.

| Subject | Reading |
| --- | --- |
| `2351f1060`, the merge of `main` | It is exactly git's own merge, without a conflict |
| `3b3f64115`, the merge of #963's branch | Two files conflicted, `coordinator-checkout.ts` and `coordinator.node.test.ts`, and the resolution keeps both sides. Beyond them, the merge moves the unit's new files, corrects three relative paths, copies the whole folders in the fixture as `RD-224`'s plan says, and adds one sentence each to `RD-224` and to the unit's plan |
| The unit's code against `0cec5eefc` | Only paths differ, with #963's own changes: `.scripts/shared/` in the reserved paths, and its rows. The logic of no command changed |
| `RD-224` property 5, what the command runs | **Holds.** The command's code imports only `coordinator/`, `shared/` and Node.js. Only the tests' fixture imports from `vitest/` |
| Paths that the documents name | Each `.scripts/` path outside the records exists, except the two that `RD-224`'s plan expects |
| reviewer-5, a message about the open task | **Resolved.** The role definition, `coordinator.md`, `RD-229` property 10 and the plan say the same: four cases, and the limit of 300,000 tokens is for a new task only. §Returns names `sendUnchecked` for the question. The command didn't change, and `prepare` still refuses above the limit |

| Mutation                                                 | Rows that fail |
| -------------------------------------------------------- | -------------- |
| `prepare` looks for `clear-session.sh` in its own folder | 5              |
| `push` looks for its hook in the root of `.scripts/`     | 1              |
| `start` looks for the slots inside the main checkout     | 16             |
| `arm` doesn't reserve `.scripts/shared/`                 | 1              |

### After a refused clear, the owner's word to send has no permitted way (reviewer-6)

**Tier B.** Not blocking. The text was the same at `0cec5eefc`, and both earlier passes missed it.

- **Contract:** [`coordinator-setup.md`](../../../.agents/docs/coordinator-setup.md#direct-send) step 5 tells the owner that when a session can't be cleared, such as one with an open prompt or one outside tmux, the coordinator "holds the task until you clear the session or tell it to send". On `main`, the role definition says the same for a refused clear: it holds the task until, among others, "the owner tells you to send". The unit's plan says that the three results of a clear "keep today's rules".
- **Behavior:** the role definition now has the owner's word only for `cleared: null`. For `cleared: false` it says to hold the task and call `prepare` again. `prepare` without a clear refuses a session outside tmux, one that isn't idle, and one above 300,000 tokens. `sendUnchecked` is "only in these four cases", and a task after a refused clear is none of them, unless the owner told the coordinator to keep the session.
- **How wide:** an idle session of at most 300,000 tokens with unsent text isn't affected, because `send` without a clear reaches it.
- **Consequence:** the owner says "send", and a coordinator that follows its text holds the task or asks him again.
- **Required property:** the owner's instruction and the role definition agree on what his word to send does after a clear that typed nothing.

### The merge of `main` after #963

**The acceptance covers that merge when the command below exits 0 on it.** A merge with a conflict owes a recheck ([`coordinator.md`](../../../.agents/docs/coordinator.md#arm-a-pull-request)). The command is that recheck, made in advance, for this one merge. When it exits with anything else, the merge needs a reading. `verify` must pass on the final head in both cases.

**Rehearsed** with a squash of #963 at `9ce83f0c9` onto `main` at `ed73d0c24`. The merge conflicts in the four files that the implementer named, and in no other. Everything outside them is the same as in `3b3f64115`, so this branch's side of the four gives exactly its tree.

In bash, in a checkout that has fetched `origin`, with the merge commit as the argument:

```bash
check_merge() {
  a=3b3f64115de9a6b81758febb35cb69c1aa062133
  files='.plan/decisions/RD-224.md
.scripts/coordinator/coordinator-checkout.ts
.scripts/coordinator/coordinator.node.test.ts
.scripts/coordinator/coordinator.ts'
  git diff --quiet "$a" "$1^1" -- . ':(exclude).plan/reviews/coordinator-tool-2' &&
    git diff --quiet 9ce83f0c93192514f0fbf02d74b7580dca2ae7b0 "$1^2" -- $files &&
    git diff --quiet "$a" "$1" -- $files &&
    auto=$(git merge-tree --write-tree "$1^1" "$1^2" | head -n 1) &&
    [ "$(git diff --no-renames --name-only "$auto" "$1")" = "$files" ]
}

check_merge <merge commit> && echo covered
```

It holds when each of these is true:

1. since `3b3f64115`, the branch changed only this review's folder before the merge;
2. `main` has the four files as #963 has them at `9ce83f0c9`, so nothing else on `main` changed them;
3. the merge has the four files as `3b3f64115` has them;
4. every other file is as git merges it by itself. So another change on `main` doesn't stop it.

**Tried on nine made-up merges.** It holds for the right one, for one after a review commit, and for one with another change on `main`. It refuses conflict markers left in, an edit in one of the four, an edit in another file, another change of `main`'s that the merge lost, a change of one of the four on `main`, and a commit of code before the merge.

**A correction for reviewer-6 on this branch before the merge stops the command,** by the first condition. It then needs a reading of its own.
