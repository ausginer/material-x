# Plan: the script that hands out a record's number works with any number of branches (#1282)

**Decided 2026-12-30 by the architect,** on the coordinator's task for #1282, from `main` at `c55101975`. The contract is #1282. It mints no decision: [`RD-76`](../decisions/RD-76.md) says which number the script hands out, and its design stays.

**Amended 2026-12-30 by the architect,** at `4021839b5`, on `reviewer-1` and `reviewer-2` of the [feature proof](../reviews/next-id-stack-1/feature-proof-claude.md) at `4b4bfb99f`, relayed by the coordinator. A file that git can't read leaves the reading incomplete too, so the change has a fourth item and #1282 a second numbered property. The plan also names the second limit. Before the amendment, the change had three items, and the known limit was the length of a string alone. The fourth item goes to an implementer, because the session that did the unit has another task.

## Who does it

One architect session does the whole unit, as [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit) allows:

- **The solution exists.** `RD-76`'s script already reads the right numbers. `gitOrFail`, in the same file, already reserves nothing whenever `git` fails. The unit makes the script's maximum work for any number of values, and gives the reading of the branches the same refusal.
- **It is in one package,** the repository's own scripts, in `.scripts/records/next-id.ts`.

## What the readings say

[The readings](checks/readings.txt) are by two probes, [`headings.ts`](probes/headings.ts) and [`dry-run.ts`](probes/dry-run.ts). The second runs a copy of the script that doesn't write to the ledger.

- **The number of values grows with the branches.** Each branch repeats every decision's heading. For `repo:RD`, 821 branches give 121,347 numbers, and the worktrees and the ledger add theirs. The script passes each number as an argument of one `Math.max` call, and such a call fails at about 124,000 arguments.
- **Only `repo:RD` fails today.** `drag:DRD` has 62,582 numbers on the branches, and the script still gives its next one.
- **The size of git's output grows the same way.** `repo:RD`'s headings are 18 MB, and the script accepts 64 MiB.
- **A reading that is cut off counts as a complete one.** The script gives the status 1 to a `git` that a signal stopped, or whose output passed the limit. For `git grep`, 1 means that nothing matched. So the script goes on with the numbers that it has and exits 0. When the highest number is only on a branch that it didn't read, it hands out a number that is already in use.
- **git skips a file that it can't read, without a status of its own.** `git grep` reports a file whose object is missing, or that it may not open, as an error on standard error, and exits 0 or 1 as if it had read it. A damaged file or a missing directory object gives 128. The reviewer read it at `4b4bfb99f` ([reading](../reviews/next-id-stack-1/checks/edges.txt)), and the architect read the missing object again at `4021839b5`, with the same result.
- **A complete reading writes nothing on standard error.** At `4021839b5`, `git grep` over this repository's 830 refs prints 18.8 MB of headings and no byte on standard error.

## The change

1. **The maximum is computed over a list,** not over arguments.
2. **git's output has no limit.** The output is as large as the branches make it, and the script needs all of it.
3. **A `git` that didn't end by itself has a status of its own,** and the reading of the branches accepts only 0 and 1.
4. **A reading of the branches in which `git grep` writes to standard error counts as incomplete,** and the script's message passes git's text on. git's message is the only sign of a skipped file. Any output there counts, not only a line that opens with `error:`: a complete reading writes nothing there, and a refusal that a mere warning would cause still reserves nothing and says why.

**Not adopted:**

- **A larger stack for the script,** as with `node --stack-size`. It moves the limit, and the number of branches passes it again.
- **To read each branch's numbers once,** such as by the tree of its decisions. It makes the script faster and needs a new way to read the branches. The defect doesn't need it.
- **To delete old branches.** It hides the defect, and only the owner may ask for it.
- **To count only git's `error:` lines** as a sign of a skipped file. It depends on the wording of git's messages, and a complete reading has nothing on standard error to tell apart.
- **A finding of its own for a file that git can't read.** #1282 says that the script refuses when it couldn't read all the branches, the fault is in the same check of the same call as the stopped `git`, and its repair is a few lines. A unit of its own would cost more than the repair.
- **To pass the refs to `git grep` in batches.** It removes the limit on arguments below, which is about 40 times the repository's branches, and the defect doesn't need it.

**Known limits.** Past each of them, the script fails with exit 1 and reserves nothing ([the review's reading](../reviews/next-id-stack-1/checks/edges.txt)):

- **Node holds at most about 512 MiB in one string.** git's output passes it with 600 MiB of headings.
- **The system limits the total size of a command's arguments,** and the script passes each branch's name to `git grep`. With names as long as this repository's, 35,000 branches work and 45,000 stop with `spawn E2BIG`. The repository has 830.

## Witnesses

#1282 has them, the fourth change's under its property 2. The rows are in `next-id.node.test.ts`. Each of the first three changes, taken back alone, fails its own row ([the reading](checks/mutations.txt)). After the repair, the script gives the next number of each family on this repository, and refuses when `git grep` is stopped ([the reading](checks/readings-after.txt)).

## The work

1. `next-id.ts`: the three changes.
2. The three rows.
3. The readings after the change, in `checks/`.
4. After the feature proof, by an implementer: the fourth change, its row, the mutation that takes it back alone, and the readings after it.

The script's interface doesn't change, so neither do `CONTRIBUTING.md` and `agent-workflow.md`.
