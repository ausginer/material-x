# The coordinator's helper functions as commands

**Status: decided 2026-12-23 as [`repo:RD-229`](../decisions/RD-229.md), and implemented by #998.** `RD-229` has the required properties and the reasons. This plan has the interface, the work, the witnesses and the readings. For #986.

**One unit, one pull request, on this branch,** `repo/coordinator-tool-2`. The owner merges it, because it changes `.scripts/coordinator*`, `.agents/docs/` and `.claude/agents/`.

**#963 moves the command's files** to `.scripts/coordinator/` (`repo:RD-224`), and isn't merged. The work can start before it. If #963 merges first, merge `main` here and put the new files in that folder. If this unit merges first, #963 moves them. The new files' names start with `coordinator-` in both cases, so the reserved prefix covers them. **On 2026-12-23, #963's branch was merged into this one,** and the new files are in that folder.

## The interface

The names and the fields are part of the decision. What isn't here is the implementer's. The usage text has all of it, as for the four commands that exist.

```text
.scripts/coordinator.sh edit '<operations>'
.scripts/coordinator.sh status [<part>...]
.scripts/coordinator.sh wait [<report>]
.scripts/coordinator.sh arm '<pull requests>'
.scripts/coordinator.sh prepare '<sessions>'
.scripts/coordinator.sh start '<units>'
.scripts/coordinator.sh board '<items>'
.scripts/coordinator.sh push <branch> <commit>
.scripts/coordinator.sh failures <run>...
```

### `edit`: the operation `amend`

```ts
type Amend =
  | { op: 'amend'; ask: string; old: string; new: string }
  | { op: 'amend'; task: string; old: string; new: string };
```

- **The text** is the entry without its heading, or without its mark `- **<id>:**`.
- **`previous`** has `null` for it, because the caller gave the text that it took away.

### `status`: its parts

```ts
// The parts: pullRequests, slots, sessions, memory, unconfirmed.
type Status = {
  pullRequests?: PullRequest[]; // as today
  slots?: Slot[]; // as today
  unconfirmed?: number | null; // as today
  sessions?: Array<{
    name: string;
    status: string; // Claude Code's word, or 'in the background'
    id: string;
    tokens: number | null; // null: no reading of this session
  }> | null; // null: tmux or a session file couldn't be read
  memory?: { anon: number; limit: number | null } | null; // in MiB
};
```

- **A part that isn't asked for isn't in the output.** An unknown part is a wrong form.
- **Only `pullRequests` calls `gh`.**

### `wait`

The report's form doesn't change. `RD-229` property 4 says which changes end it.

- **The state file of today's version is read as it is.** The coordinator has one on disk.

### `prepare '<sessions>'`

```ts
type Prepare = { session: string; clear: boolean };

type Prepared = {
  sessions: Array<
    | { session: string; ready: true; cleared: boolean; id: string }
    | {
        session: string;
        ready: false;
        cleared: boolean | null; // null: typed, and not proved
        id: string | null;
        refused: string;
      }
  >;
};
```

- **`clear-session.sh`'s exit** gives `cleared`: 0 is `true`, 1 is `false`, 2 is `null`. `refused` has its line.
- **After a clear, it waits up to 20 s until the session has been `idle` for 2 s,** because the file may say `idle` before `/clear` is done. A session that isn't idle by then is `ready: false` with `cleared: true`. One that becomes idle just before the 20 s are up gets up to 2 s more.
- **`id`** is the session's id at the end of the call. After `cleared: null`, a different id in `status sessions` shows that the clear came through.
- **The sessions of one call are prepared at the same time.** A name given twice is a wrong form.

### `start '<units>'`

```ts
type Start = { slot: string; branch: string; issues: number[]; base?: string };

type Started = {
  units: Array<
    | {
        slot: string;
        branch: string;
        started: true;
        head: string;
        issues: Array<{
          issue: number;
          comment: string | null;
          board: boolean;
        }>;
      }
    | { slot: string; branch: string; started: false; refused: string[] }
  >;
};
```

- **The comment** is `Slot `, the slot in code marks, `, branch `, the branch in code marks, `, base `, the base in code marks, a full stop, an empty line and `— COORDINATOR`.
- **`comment: null` or `board: false`** makes the exit 1. The caller writes the comment itself, or calls `board`.
- **A slot or a branch given twice** is a wrong form, and so is a name that `git check-ref-format --branch` refuses.

### `board '<items>'`

```ts
type Board = { item: number; status: string };

type OnBoard = {
  items: Array<
    { item: number; set: true } | { item: number; set: false; refused: string }
  >;
};
```

- **`status`** is an option's name as the board has it, such as `In progress`. A name that the board doesn't have is refused with the names that it has.

### `push <branch> <commit>`

```ts
type Pushed =
  | { branch: string; commit: string; pushed: true; verify: string | null }
  | { branch: string; commit: string; pushed: false; refused: string[] };
```

- **`commit`** is a full SHA. `verify` is the URL of the run that it waited for, and `null` when the commit was already pushed.
- **It reads as `wait` does:** once a minute, and 10 failed reads in a row exit 1 with `gh`'s message.
- **`verify` as `none`** can mean that GitHub hasn't created the run yet. It is refused after 10 readings in a row.
- **When someone else moves the head while it waits,** it goes on with the new head, if the commit has that head in its history.

### `failures <run>...`

```ts
type Failures = {
  runs: Array<{
    run: string; // the URL
    finished: boolean;
    jobs: Array<{
      job: string;
      conclusion: string;
      step: string | null;
      failures: Array<{
        title: string | null;
        path: string | null;
        line: number | null;
        message: string;
      }>;
      tail: string | null;
      log: string | null; // the cleaned log's path
    }>;
  }>;
};
```

- **`<run>`** is a run's number or its URL, which `status` and `wait` print.
- **The annotation `Process completed with exit code …`** is no failure, and neither is a notice or a warning.
- **A `FAIL` line that no annotation names** is a failure with the line as its title. Its message is the log's text up to the next `FAIL` line, the next line that GitHub marks with `##[error]`, or 40 lines. The two are compared without brackets and repeated spaces: the annotation has `[rows/site] tests/…`, and the log `FAIL   rows/site  tests/…`.
- **`tail`** is the last 40 lines before the failed step's end, only when `failures` is empty.
- **The job `verify`** is left out when another job failed, because it only repeats their results.
- **The logs** are in a directory of their own under the system's temporary directory. `log` is `null` when GitHub has no log.

## The work

1. **The commands,** in the usage text's order, each with its witnesses. One commit for each command is enough.
   - **Node.js's built-in modules, `git`, `gh` and `tmux`** are what the code can use, and `clear-session.sh` for `prepare`.
   - **Existing code is used where it is the same thing:** `verify`'s reading, the slots, the lock, and the condition that a pull request is armed.
2. **`.agents/docs/coordinator.md`:**
   - **A new section, _Call the command from the session_,** with the four functions [below](#the-functions-that-stay-in-the-session), and the rule of `RD-229` property 10 for a new helper.
   - **§Follow the pull requests:** `opened` and `head` end `wait` only for a baselines proposal or a fork. A proposal's new head owes the inspection of its changed images. A `verify` that failed is read with `failures`.
   - **§Route one bounded task:** `start` at a unit's start.
3. **`.claude/agents/coordinator.md`:**
   - **§Sessions:** a session is cleared and checked with `prepare`. The three cases keep today's rules: ready, send; refused with nothing typed, tell the owner and try again when you next act; typed and not proved, tell the owner and never ask for a clear again until the id changed. The rules on when to clear stay.
   - **§Sending:** the four cases for `sendUnchecked`, as `RD-229` property 10 says.
   - **§The coordinator's command:** the new commands in one sentence each, and a link to the new section. `wait` and `push` run in the background.
4. **`.agents/docs/coordinator-setup.md`:** step 5 of _Direct send_ names `prepare`, and §Context readings names `status sessions` in place of the `jq` command. The lines of the owner's status line script stay.
5. **`.agents/docs/work-queue.md` §The board:** the coordinator sets a status with `board`, and starts a unit with `start`.
6. **The records:** the status sentences of `RD-229` and of the notes in `RD-214` and `RD-177`, once the pull request has its number. The pull request says `Closes #986`.
   - **When `RD-224` is on this branch,** add this note at its end. If this unit merges first, the unit of #963 adds it.

     ```md
     **Changed 2026-12-23 by [`repo:RD-229`](RD-229.md):** `coordinator.sh`'s code also runs `clear-session.sh`, which stays in the root. `RD-96` property 3.2 reserves it by its name, so property 5's purpose holds.
     ```

**The implementer runs none of the commands that write against the real repository, board, sessions or files.** `status` and `failures` only read, and each is run for real: `status` once with every part, and `failures` for the runs of [reading 3](#readings).

**After the merge, the coordinator** reads the new section, defines the four functions, and deletes `.coordinator/repl.js`, `.coordinator/follow.sh` and the note's line about them. Its running session keeps the old role definition until it restarts, so the section is in `coordinator.md`, which it reads after each compaction.

## The functions that stay in the session

```js
globalThis.coordinator = '/workspaces/material-x/.scripts/coordinator.sh';

// The command's JSON, also for a refusal. Throws the text of an error.
globalThis.run = async (...args) => {
  const { stdout, output } = await $`${coordinator} ${args}`.nothrow();
  try {
    return JSON.parse(stdout);
  } catch {
    throw new Error(output);
  }
};

// Sends without any check of the session. The `[ref]` is needed, because
// offline Remote Control sessions can have the same name.
globalThis.sendUnchecked = async (session, summary, message) => {
  const listing = await tools.ListAgents({});
  const { ref } = listing.sections
    .flatMap(({ rows }) => rows)
    .find(({ name, type }) => name === session && type === 'interactive');

  return await tools.SendMessage({
    to: `${session} [${ref}]`,
    summary,
    message,
    notify_when_idle: true,
  });
};

// Sends only to a session that `prepare` calls ready.
globalThis.send = async (session, clear, summary, message) => {
  const { sessions } = await run(
    'prepare',
    JSON.stringify([{ session, clear }]),
  );

  return sessions[0].ready
    ? await sendUnchecked(session, summary, message)
    : sessions[0];
};

// Runs `wait` or `push` beside the next scripts, and logs its end.
globalThis.background = (...args) => {
  $`${coordinator} ${args}`
    .timeout(7_200_000)
    .nothrow()
    .then((result) => log(args[0], result.running ?? result.output));
};
```

- **After two hours,** a `wait` without a change moves to the background, and the log has its task and its file.
- **Two sessions with one name in `mx`** make `prepare` refuse, so `send` finds the one that it checked.

## Witnesses

In `coordinator.node.test.ts`, or in a second file beside it when that one gets too large, with today's scratch repository and stub `gh`. `prepare` gets a stub `clear-session.sh` and a stub `tmux`. The paths of the memory files and the waiting times are settable for the tests.

| # | Row | Fails when |
| --- | --- | --- |
| E-1 | an `amend` of an `ask` and of a `task` changes the passage and no other byte, also in an entry that was changed by hand; one after a `replace` of the same entry in the batch sees the new text | the entry is printed again, or the text is read before the batch |
| E-2 | refused, with neither file changed: a passage that isn't there, one that is there twice, an empty one, a line break in either text, and a replacement that would make a line start or stop being an entry or a section | the first match is taken, or the result isn't read again |
| E-3 | an `amend` that takes the note over its limit is refused | the size is checked for other operations only |
| S-1 | `status sessions memory` has those two parts and makes no call of `gh`; `status` has every part; an unknown part exits 64 | the parts are only filtered from a full reading |
| S-2 | of two session files with one name, the one whose process has a pane is listed; the coordinator's isn't; the tokens of a context file with another session id are `null`; without tmux, `sessions` is `null` and the other parts are there | the files are listed without the panes, or an old reading passes |
| L-1 | an opened pull request and two moves of its head don't end `wait`; the next failed `verify` does, and its report has `opened`, and for a pull request that was known one `head` from the last report's head to the present one | the quiet changes end it, are dropped, or are reported one by one |
| L-2 | a baselines proposal that opens, its new head, and a fork's pull request that opens each end `wait` | the event's kind alone decides |
| L-3 | a `wait` that is killed after a quiet change: the next one reports the change with the next event. A conflict that was reported, went away with a new head and came back is reported again | the quiet changes are in memory only, or nothing is saved until an event ends the wait |
| L-4 | a state file that today's version wrote is read, and nothing in it is reported again | the new field is required |
| P-1 | without a clear: an idle session with 300,000 tokens is ready; one with 300,001, one without a reading, a busy one, one in the background and an unknown name are refused; `clear-session.sh` never runs | a missing reading passes as small |
| P-2 | with a clear: exit 0 and a session that is busy and then idle is ready; one that stays busy is `cleared: true` and not ready; exit 1 is `cleared: false`; exit 2 is `cleared: null`; the script ran once for each | exit 1 and 2 give the same result, or a refusal is tried again |
| P-3 | two sessions, the first refused: the second is ready, the exit is 1, and standard error is empty | one refusal ends the call |
| T-1 | from a clean, pushed slot: the branch is at `origin/main` as fetched in the call and tracks nothing, each issue has the exact comment and is _In progress_ | the last fetch's `main` is used |
| T-2 | refused, with the slot's branch and GitHub unchanged: a changed file, an untracked file, a head that `origin` doesn't have, the main checkout, a branch that exists only here, one that exists only on `origin`, an unknown base, a closed issue | a check runs after the switch |
| T-3 | an entry without `issues` exits 64 and an empty list passes; a base that isn't `main` is the branch's start and is in the comment | the list is optional |
| T-4 | a comment that fails: `started: true`, `comment: null`, the status is still set, and the exit is 1 | the failure hides that the slot has switched |
| B-1 | a status is set by its name, with the ids that the board has in the answer, also for a pull request and for an item that wasn't on the board | an id is written in the code |
| B-2 | refused without a write: _Done_, a name that the board doesn't have, a closed item, an unknown number; another item of the call is set | the closed state isn't read |
| U-1 | `verify` pending and then passed: the commit is pushed after the second reading, and not before | it pushes without waiting |
| U-2 | nothing is pushed, and the exit is 1: `verify` failed or cancelled, a commit that doesn't have the pushed head in its history, no open pull request, one that is armed, one that is queued; `main` exits 64 | a refused case reaches `git push` |
| U-3 | the head moves while it waits: it waits for the new head's run; a second call after the push succeeds and pushes nothing | the first head's result is used |
| F-1 | from saved answers: a test's annotation gives its title, place and message; the exit-code annotation, notices and warnings aren't there | every annotation is a failure |
| F-2 | an error without a stack, which has a `FAIL` line and no annotation, is a failure with its text, beside one that has an annotation and isn't there twice | only the annotations are read, or the two aren't matched |
| F-3 | a formatting failure, with neither, has `tail`; a job that ran out of time has GitHub's sentence as its failure | a job has nothing to read |
| F-4 | the saved log has no time stamps and no color codes, and has every other line | lines are filtered |
| R-1 | with `CLAUDE_CODE_AGENT` as `implementer`: `prepare`, `start`, `board` and `push` refuse and call nothing, and `status` and `failures` run | a new command lacks the check |

## Readings

Read by the architect on 2026-12-23.

1. **What the coordinator calls.** In the calls of its session from 2026-12-22, a day of heavy work, the text `follow(` is in 181, `note(`, `N(` or `rep(` in 300, `sendTo(` or `sendRaw(` in 98, `clearSend(` in 92, `board(` in 66 and `queue(` in 49, and `status` in 4. 113 read a run or its log. The counts are by a search of the text, so a call that defines a function counts too. They show the order of size and no more.
2. **The session files and `ListAgents` agree.** 17 sessions had a pane in `mx`. `ListAgents` leaves out the session that calls it, so 16 could be compared, in one script. The two gave the same state for the 15 role sessions. The coordinator's own was `shell` in one and `busy` in the other, read a moment apart. For all 17, the context file had the session's present id. The directory of session files also has many files of processes that ended, several with the name of a live session.
3. **Annotations and logs.** In 43 failed runs of `verify`, the newest ones, 69 jobs failed or were cancelled. In all the test jobs but two, the number of titled annotations is the number of the log's `FAIL` lines. The two are in run 49555838769: a test failed with an `ENOENT` error that has no stack, and got no annotation. The same run has a lint failure, whose two errors have annotations, and a job that ran out of time, with an untitled one. Run 50655145840 has a formatting failure, with no annotation but the exit code's. Run 49511475876 has a failure of the docs smoke test, whose `FAIL` line only the log has. The most failures in one job were 8, so what GitHub does with many more wasn't read. The `FAIL` lines cover that case.
4. **A log's size.** The log of job 157797389139 has 5,227 lines, and 152 of them name `DragFault`, an error that the drag tests cause on purpose. Its one failure is one annotation of about 800 characters.
5. **New branches.** From 2026-12-22 on, nearly every branch that the coordinator made started at `origin/main`, three started at another branch, and two already existed.
6. **The function `run` works as written,** for `status` and for a usage error, in a REPL script against this branch. The lookup of the `[ref]` in `send` works too. The rest of `send`, and `background`, weren't run, because their commands don't exist yet.
7. **`ListAgents` has names twice.** Beside the running sessions, it lists offline Remote Control sessions, and several of them have the name of a running one, such as `Mx Architect`.
