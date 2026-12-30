# Plan: the script that hands out a record's number works with any number of branches (#1282)

**Decided 2026-12-30 by the architect,** on the coordinator's task for #1282, from `main` at `c55101975`. The contract is #1282. It mints no decision: [`RD-76`](../decisions/RD-76.md) says which number the script hands out, and its design stays.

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

## The change

1. **The maximum is computed over a list,** not over arguments.
2. **git's output has no limit.** The output is as large as the branches make it, and the script needs all of it.
3. **A `git` that didn't end by itself has a status of its own,** and the reading of the branches accepts only 0 and 1.

**Not adopted:**

- **A larger stack for the script,** as with `node --stack-size`. It moves the limit, and the number of branches passes it again.
- **To read each branch's numbers once,** such as by the tree of its decisions. It makes the script faster and needs a new way to read the branches. The defect doesn't need it.
- **To delete old branches.** It hides the defect, and only the owner may ask for it.

**Known limit:** Node holds at most about 512 MiB in one string. Past that, the script fails and reserves nothing.

## Witnesses

#1282 has them. The rows are in `next-id.node.test.ts`. Each of the three changes, taken back alone, fails its own row ([the reading](checks/mutations.txt)). After the repair, the script gives the next number of each family on this repository, and refuses when `git grep` is stopped ([the reading](checks/readings-after.txt)).

## The work

1. `next-id.ts`: the three changes.
2. The three rows.
3. The readings after the change, in `checks/`.

The script's interface doesn't change, so neither do `CONTRIBUTING.md` and `agent-workflow.md`.
