# A script that hands out record identifiers — plan

**Status: answered, and decided as [`repo:RD-76`](../decisions/RD-76.md).** The owner answered Q1 and Q2 with (a) on 2026-11-29 ([below](#questions-for-the-owner)). The unit is ready for an implementer, and merges after stage 4 ([Unit](#the-unit)). The paragraph below is as first written. Written by an architect on 2026-11-29, on the coordinator's task, on `repo/record-ids-1` from `origin/main` at `b8b21286f`. Nothing is minted: [the last section](#proposed-record-entry) proposes one decision, to be minted on the owner's answers. The labels `ID-…` are local to this plan. The owner's second change, the `record-baselines` label, is a unit of its own, on `repo/baselines-label-1`.

**The owner's words,** 2026-11-29, translated by the coordinator: _"The architect leads only because he's the one who hands out numbers. I think that's wrong, and we should write a script that hands out IDs in sequence, so the problem doesn't come up at all."_ And his direction: _"Rules exist so that everything works briskly and doesn't break… If rules get in the way, we remove them."_

## The answer in short

- **`.scripts/next-id.sh <scope>:<family>` reserves the next number and prints its address,** such as `repo:RD-76` (`ID-1`). Any architect, in any slot, runs it when they mint (`ID-4`).
- **The next number is one more than the highest in use anywhere on this machine** (`ID-2`): on every branch on `origin`, on every local branch, in every worktree's files, committed or not, and in a ledger of the numbers the script has handed out. The ledger is in the repository's shared `.git`, so every slot and the main checkout read and write the same file.
- **One lock makes two runs give two numbers** (`ID-3`). Reading the ledger and appending to it happen under the lock.
- **After the cut-over, only decisions and drag's invariants are minted:** `RD`, `DRD`, `DRO` and `DRI`. `RF`, `RQ` and `DRF` freeze at stage 4's merge, and a finding is an issue that GitHub numbers ([Readings](#readings)).
- **The single minter goes:** `agent-workflow.md`'s _"Only the main slot's architect mints…"_, `coordinator.md`'s routing of every identifier to that architect, and `RD-64` property 8 (`ID-5`).
- **One unit, on this branch, merged after stage 4** ([Unit](#the-unit)). It changes the same lines of `agent-workflow.md` and `coordinator.md` that stage 4 changes.

## Inputs

`repo:RD-56` (the cut-over) and its stage 4 on `repo/findings-cutover-1` at `16a038f38`, `RD-63`, `RD-64` (a file per decision, its property 8 _"The single minter stays"_), `RD-66` and `RD-67` (the collision); `agent-workflow.md` §Parallel units; `coordinator.md` §Several units; `coordinator-setup.md` §Direct send and §Slots; `review-findings.md`; `documentation.md` §6; `.scripts/entry.ts` and its `SCOPES`; the duplicate check's [plan](../duplicate-address-check-1/duplicate-address-check-plan.md); `verify.yml`'s `scope` job.

## Readings

Taken on 2026-11-29 at `origin/main` `b8b21286f`, after `git fetch origin`.

1. **What is still minted after the cut-over.** Stage 4 freezes `RF-` at `RF-160`, `RQ-` at `RQ-3` and `DRF-` at `DRF-58`. After its merge a finding is an issue, and a new question is in the decision that answers it, so no `RQ-` is minted (`RD-56`'s note of 2026-11-29 on `repo/findings-cutover-1`). Four families remain, each a `####` heading that the resolver reads:

   | Family     | Where                             | Highest in use |
   | ---------- | --------------------------------- | -------------- |
   | `repo:RD`  | `.plan/decisions/`                | `RD-75`        |
   | `drag:DRD` | `packages/drag/.plan/decisions/`  | `DRD-72`       |
   | `drag:DRO` | `packages/drag/.plan/decisions/`  | `DRO-21`       |
   | `drag:DRI` | `packages/drag/.plan/contract.md` | `DRI-22`       |

   `RI-` is named in `review-findings.md` and has no entry. The bare `D-`, `F-`, `Q-` and `I-` are drag2's and retired (`RD-5`). A review's local labels, such as `reviewer-1`, and a plan's, such as `SE-D1`, are local to their file and need no allocator. `RD-64` to `RD-75`, twelve decisions, were minted in four days.

2. **The collision of 2026-11-26.** `RD-66` was committed on `repo/mutations-1` at 16:12 UTC (`08b72380c`), and `repo/session-context-1`'s decision was committed as `RD-67` at 16:14 (`5a7cf7e75`). Its plan, written at 10:33 (`32eee348a`), had read `RD-65` as the highest. No commit on any ref holds a second `RD-66`, so the coordinator's account of two architects taking one number is read as a collision caught before the commit. Each architect read `origin` by hand, and neither could see the other's unpushed number.

3. **Every unpushed number on this machine is in one repository.** Each slot is a worktree of the main checkout, whose `.git` holds every slot's commits (`coordinator-setup.md` §Slot limits). `git worktree list` gives 9 worktrees, the main checkout and slots `b` to `h` among them, and `refs/heads` holds 347 branches beside `origin`'s 24 ([reading](checks/reading.txt), [probe](probes/reading.sh)). Every role session starts on this machine (`coordinator-setup.md` §Direct send, step 2).

4. **The reading is fast.** One `git grep` over the 371 refs takes 41 to 225 ms per family, and the worktrees' files are read as files. The highest number on a ref and in a working tree agree today for each family ([reading](checks/reading.txt)).

5. **What the repository already catches.** Two branches that mint one decision add one file, which git reports as a conflict at the second merge (`RD-64` property 8), and `.scripts/entry.sh --duplicates` in `verify.yml`'s `scope` job fails a tree that claims an address twice. Neither sees two open branches that hold one number, because neither tree holds it twice (the duplicate check's [plan](../duplicate-address-check-1/duplicate-address-check-plan.md#where-it-runs)).

## ID-1 — The command

- **`.scripts/next-id.sh <scope>:<family>`** prints one address, such as `repo:RD-76`, and exits 0. A wrapper around `next-id.ts`, as `entry.sh` is around `entry.ts`.
- **The families it hands out are named in `entry.ts`'s scope rows,** so a new scope or family is still one row: `RD` for `repo`, and `DRD`, `DRO` and `DRI` for `drag`. A frozen or retired family (`RF`, `RQ`, `DRF`, a `drag2` family) and an unknown one are refused with exit 64 and a sentence that says where a finding goes. Until stage 4 merges, a finding's number is minted as today.
- **It writes no record file.** The architect writes the entry under the printed address.

## ID-2 — The highest number in use

The next number is one more than the highest of these, read for the family:

1. **Every ref of the shared repository:** `refs/heads/*` and `refs/remotes/origin/*`, after a `git fetch origin`. A branch committed and not pushed is in `refs/heads`.
2. **Every worktree's files,** from `git worktree list`, tracked or not, committed or not: an entry written and not committed is read there. A worktree whose path doesn't exist, such as a slot on a volume that isn't mounted, is skipped, and the script says so.
3. **The ledger:** every number that the script has handed out, kept or not. A number reserved and not yet written is only here.

Each source is read for the family's headings in the scope's current-state documents, with the resolver's own heading pattern, so that a number in an index, on a branch from before `RD-64`'s move, is read too.

**A fetch that fails** is tried again once, because two sessions that fetch at once fail on a ref's lock (seen on 2026-11-29). If it fails again, the script stops with git's message and reserves nothing.

**Numbers never go back.** A reserved number that is never written is a gap, and the next run gives the number after it. A gap costs nothing: no check in `.scripts/` or `.github/` and no rule in `.agents/docs/` reads a series as dense.

## ID-3 — The ledger and the lock

- **The ledger is a file in the repository's common `.git` directory** (`git rev-parse --git-common-dir`), which every worktree shares. It isn't tracked and isn't pushed. One line per number: the address, the time, the worktree and the branch.
- **Reading the ledger, choosing the number and appending it happen under one exclusive lock,** so two runs at once give two numbers. The fetch and the reading of refs and worktrees happen before the lock, and the ledger, read under the lock, covers what another run reserved meanwhile.
- **A lock left by a process that died doesn't block forever.** How it is detected is the implementer's.
- **A lost ledger is rebuilt by the reading,** as on the first run: every number already written is on a ref or in a worktree.

## ID-4 — Who mints

**Any architect, in any slot, mints a record identifier,** with the script, at the moment they write the entry. The role's authority doesn't change: only an architect mints, amends, supersedes or renumbers a decision (the role definitions, and `agent-workflow.md` §Roles). What goes is the slot: the main slot's architect has no other privilege.

Consequences:

- **The coordinator reserves no number.** It names a decision to be minted, and the architect who records it runs the script. Today it reserves them by hand, as `RD-72` for `material-x/select-1`.
- **A plan proposes a decision without a number,** and a decision's status no longer says which number was the highest on `origin` when it was minted. The ledger has the reservation.
- **An architect asked for a challenge** still proposes and doesn't record (`agent-workflow.md` §Architecture challenges): the limit comes from that task's boundary, and not from the slot.

## ID-5 — What it changes in the documents

Applied to `main`'s text after stage 4 merges:

- **`agent-workflow.md` §Parallel units,** _Who runs where_: the rule that only the main slot's architect mints, amends, supersedes or renumbers a record identifier, and that an architect in another slot proposes, becomes: any architect mints with `.scripts/next-id.sh`, in any slot. _A decision is a file_: _"The single minter prevents it"_ becomes the script.
- **`coordinator.md`,** the paragraph on several units: _"Route every record-identifier change to the main slot's architect, and count each index conflict that neither the single minter nor the stack order prevented"_ is removed. The count was `RD-17` property 6's condition for a split, which `RD-64` superseded, and no document reads it.
- **`findings.md`'s** _"The main slot's architect registers"_ is stage 4's, which changes it.
- **`CONTRIBUTING.md`'s** _Reading one entry of a record_ gains the command beside `entry.sh`, with a row in its change record.
- **`RD-64` property 8** gets a dated note: the decision that mints this plan supersedes _"The single minter stays"_. Written by the architect with `RD-76`, on this branch, so the implementer owes no edit to it.
- **The review conventions,** added by `RD-76`'s amendment on `reviewer-6` of the [feature proof](../reviews/record-ids-1/feature-proof-claude.md) at `2be5cc151`. They are in [the words](#the-review-conventions-words) below.

### The review conventions' words

**What has to hold:** no document tells a pass, a summary or the consolidator to propose, mint or register a numbered id, or to keep a high-water mark for one. A number comes from `next-id.sh` or is an issue's, and a pass's ids stay in its review file. The words below meet it, and an implementer who finds a closer wording may use it if it meets the same property.

- **`review-findings.md` §Artifacts,** the paragraph that opens _"A summary proposes canonical ids; the register that owns the family assigns them"_, is replaced whole by:

  > **A number comes from its allocator, and no review allocates one.** A decision's number, and each number of a family that a scope's row in `entry.ts` names as `minted`, comes from `.scripts/next-id.sh`, which an architect runs when the entry is recorded (`repo:RD-76`). A finding's number is its issue's, which GitHub allocates. A summary proposes a decision without a number.

  The next paragraph, _"No pass or summary gives a finding a number"_, stays. So does _"A summary's headings must not claim the ids they propose"_: a heading that opens with the grammar still claims an id, and this ruling doesn't read that rule further.

- **`consolidator.md`, the paragraph _"Then consolidate"_:** from _"and propose canonical `I-` ids and decisions for the register"_ to the paragraph's end, the text becomes:

  > and propose decisions without a number: the architect who records one takes it from `.scripts/next-id.sh`. A finding that outlives the branch is proposed for an issue, which the architect opens: the mapping is `Local → #N`, filled in when the issue exists, and no summary numbers a finding.

- **`consolidator.md`, the paragraph _"Allocate each canonical prefix independently"_:** the first two sentences become one, and the third stays:

  > **A mechanical witness you cite must prove every claim you attach to it.** Where it proves only part, say which part, and what remains unestablished.

- **`agent-workflow.md` §Records and concise returns,** the paragraph on the repository's record: its last sentence, _"Allocation and local-to-canonical proposals follow `review-findings.md`"_, becomes _"How a number is given, and a review's local ids, follow `review-findings.md`."_

None of the four has a change record of its own. `RD-76`'s amendment keeps what they said before.

## The unit

**One unit on `repo/record-ids-1`:** this plan, its decision, `next-id.ts` and `next-id.sh`, their tests, and `ID-5`'s documents. One pull request. The script and the rule that uses it are one change, as `RD-64`'s resolver rows and documents were in #302.

**It merges after stage 4,** because both change _Who runs where_ in `agent-workflow.md` and the paragraph in `coordinator.md`, and the script's refusal of `RF`, `RQ` and `DRF` describes the frozen registers. The implementation can start before stage 4 merges. Its documents are then written on `main`'s text after it.

### Tests

In the `repo` Vitest project, `.scripts/next-id.node.test.ts`, on a fixture repository with a bare `origin`, as `entry.node.test.ts` builds one:

- **Each source:** a number only on `origin`, only on a local branch that isn't pushed, only in another worktree's untracked file, only in an index on a branch from before the move, and only in the ledger, each gives the number after it.
- **Concurrency:** ten runs started at once give ten different consecutive numbers. **Witness:** without the lock, this row fails. The implementer makes the race reproducible, such as by holding one run between its reading of the ledger and its append.
- **Refusals:** a frozen family, a retired scope, an unknown scope and a bare family exit 64. A fetch that fails twice reserves nothing.
- **A worktree whose path is missing** is skipped and named.
- **A gap:** a reserved number that isn't written isn't handed out again.

The `.ts` checks of `handoff.md` apply, with the repository-level commands, and the Markdown checks for the documents.

## Questions for the owner

**Q1 — How far does a reservation reach?**

- **(a) This machine, recommended.** The ledger is in the shared `.git`, and the script reads every ref and every worktree ([`ID-2`](#id-2--the-highest-number-in-use)). That is every writer: each role session starts here (reading 3). Nothing new on GitHub, and minting works offline once the fetch has run. A clone elsewhere, such as a cloud session, that mints without pushing is still caught by git's conflict on the file and by `--duplicates` (reading 5), and the second branch takes the next number before it merges.
- **(b) GitHub too.** Each number is also a ref on `origin`, such as `refs/record-ids/repo/RD-76`, created only when it doesn't exist, which the server checks when it takes the push. That reaches every clone. It costs a new namespace of shared refs, which `handoff.md`'s _push nothing else_ doesn't allow without his word, a probe that the repository's rulesets accept it, and a push on each mint, which fails offline.

**Q2 — Who records an owner's answer?**

- **(a) Any architect, in any slot, recommended** ([`ID-4`](#id-4--who-mints)). An architect reads the answer against the decisions that have landed since the plan: `RD-72` recorded _"all (a)"_ and found that `RD-75`, merged after its plan was written, changed one of its rows.
- **(b) The coordinator too,** with the script, when the owner picks a plan's recommendations as they stand. That saves one session for each answer. An answer that meets a newer decision then reaches the implementer unread.

## Proposed record entry

**One decision, to be minted on the owner's answers:** `ID-1` to `ID-5`, with Q1 and Q2, pointing here. At this writing the highest `RD-` on any ref is `RD-75`, so `RD-76` and `RD-77` are free for this unit and the baselines label's. Until this unit lands, the coordinator reserves them by hand. It supersedes `RD-64` property 8 and `agent-workflow.md`'s single minter, and makes `coordinator.md`'s count obsolete.

No finding is proposed.

## Revisions

- **2026-11-29:** the first plan, with Q1 and Q2 open.
- **2026-11-29, this revision:** the owner answered _"ID Q1-Q2 (a)"_, relayed by the coordinator, and the proposed entry is minted as `RD-76` in slot `b`, under the coordinator's reservation. `RD-64` property 8's dated note is written with it. Nothing that landed on `main` after `b8b21286f` touches the plan: `7495d2b5f` (#340) is `tproc`'s token tables.
- **2026-11-29, on the feature proof:** `reviewer-6` is ruled in this unit. `ID-5` gains [the review conventions' words](#the-review-conventions-words), and `RD-76` property 6 lists them. The paragraph described canonical ids, which `RD-56` already ended, but its reason, that no allocator exists for a series numbered by hand, is false only after this unit. The four places are a few sentences, and no other open branch changes them.
