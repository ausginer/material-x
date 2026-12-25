# Firefox and WebKit in the merge queue only

The plan of the unit for #1127, by the architect on `repo/ci-engines-1`, read at `a33cc48d2` on 2026-12-25. [`repo:RD-248`](../decisions/RD-248.md) has the properties, and #1127 has their witnesses. This plan has the readings, the approach and the work. The implementer continues on this branch, and one pull request carries everything. The owner merges it, because it changes `.github/` and `.agents/docs/`.

**The rule texts are already on this branch,** in `test-architecture.md`, `coordinator.md`, `handoff.md` and the roles `reviewer` and `implementer`. They describe the workflow after the change, so they merge with it and not in a pull request of their own. Earlier or later, a review would read engines from a run that doesn't have them.

## Before the unit starts

- **#1125 is on `main`** and merged into this branch. It changes the time limits of the jobs that this unit touches.
- **#1119 changes the first paragraph of `test-architecture.md` §CI policy too.** Whichever merges second keeps both texts. #1119's _"in every full run"_, of the `windows` job, becomes _"in every run that isn't reduced"_.

## Readings

1. **Minutes and failures:** [`verify-runs.txt`](checks/verify-runs.txt), with the [probe](probes/verify-runs.ts) that reads them again for any period. The input's shares hold (27 % and 14 %). Its count of pull request runs that failed only in Firefox or WebKit was 10 on 8 branches, and this reading has 11 on 9.
2. **Removals from the queue:** [`queue-removals.txt`](checks/queue-removals.txt). All six were random. So the threshold of the input, _more than one pull request a day_, was already passed on 2026-12-23, and `RD-248` property 11 counts only a removal that needed a change.
3. **The queue's commit is `main`'s commit.** The rule lands one entry at a time, and each of the 146 push runs since 2026-12-16 has the queue's successful run on its own commit. The queue's run had ended at least 3 seconds before the push run was created, and `scope` asks later still.
4. **`ci-scope.ts` as it is** would make `[noci]` useless on a branch with code: it counts a run only when `firefox` and `webkit` succeeded.
5. **`system-deps`** saves the engines' packages under the branch of its run, and other branches read only `main`'s (`RD-21`, _Why_). The input didn't have this.
6. **`readVerify` in `coordinator-github.ts`** calls every run with `static` a full one. No command decides anything by the mode, and `status` and `wait` print it.
7. **A release** requires a successful push run on the tagged commit, and accepts a reduced one. That stays true, and `release-check.ts` doesn't change.

## The approach

**`scope` names one of three modes, and the jobs read only the mode.** No job has a condition on the event for this. The table of jobs by mode is then in one place for the job conditions, for the `verify` job and for the reading of the last verified commit, or a test holds the places together. The same mode serves a pull request and `main`, because they leave out the same two jobs.

**What changes:**

- **`.scripts/checks/ci-scope.ts` and its tests:** properties 2 to 5. A pull request's run needs its base branch's commit, which the checkout of `scope` has. The checkout of a pull request's run is its merge commit, and `HEAD_SHA` is its head.
- **`verify.yml`:** the conditions of the jobs, the `verify` job, and the comments that say what a run has. `firefox` and `webkit` alone read _full_.
- **`.scripts/coordinator/`:** property 12, with its tests and the interface text of `coordinator.ts`. A run whose jobs don't yet say which mode it has stays `null`.
- **`RD-248`'s status sentence,** with the pull request's number.

**#1124 follows** and adds the site's jobs: its Firefox and WebKit jobs belong to the _full_ mode alone, by property 1. So a new job in one of the lists should be one edit.

## How the witnesses are taken

1. **The node tests** cover each line of property 2, both sides of property 3, each path of property 4, and property 5 with and without the full run.
2. **The `verify` job's step** is run with given results of the jobs, for each mode.
3. **The unit's own pull request gets a full run,** by property 4. So it can't show the _chromium_ mode.
4. **A second pull request shows it before the merge:** a throwaway branch from this one, with this branch as its base, that changes one source file's comment. A second push to it changes a record, with `[noci]`. Close it unmerged and delete its branch. It costs about 45 minutes of runners.
5. **The landing shows the rest.** The unit's own entry in the queue runs the new workflow, and so does its push run. The coordinator reads that the first is _full_ and the second _chromium_. If either isn't, the owner reverts the pull request.

## After it

- **After a week,** run the probe for that week and compare the minutes and the removals with `RD-248`'s table.
- **`RD-65`'s documentation unit** (#300) moves a review's mutations to a workflow. It then amends `RD-248` property 7 with `RD-62` property 5.

## Not read

- No run was made with the new scheme.
- How long a review's Firefox and WebKit runs take, and how much memory, while other slots work.
- Which of the 11 pull request runs failed for a real defect.
- How many pull requests property 4 keeps full.
