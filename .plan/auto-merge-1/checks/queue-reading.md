# The merge queue's acceptance readings — step 3

Read by the architect on 2026-12-03, as `Lodin` through `gh` and `git`, on `repo/auto-merge-1` in slot g, for [`repo:RD-96`](../../decisions/RD-96.md) property 11 and the [plan](../auto-merge-plan.md)'s step 3. The ruleset is step 2's, updated at `2026-12-03T18:24:28Z`. The owner enqueued #469 and #474. For R6's second case, the coordinator ran `gh pr merge --auto 476` on the owner's explicit direction, and armed nothing else.

**R1 to R5 on #476 were read on 2026-12-03 by the architect, on `repo/auto-merge-2` in slot g,** after #476 landed, with the three pull requests that landed after it, #482, #484 and #485 ([below](#r1-to-r5-on-476)).

## The entries

| Pull request | Head | Armed | Enqueued | Merge group commit, on | `merge_group` run | Landed |
| --- | --- | --- | --- | --- | --- | --- |
| #469 | `0decb14e6` | 18:02:48Z, before the queue existed | 18:37:04Z, at position 1 | `4abdd0e8a`, on `3d15cd7d9` | 47175884932, success | 18:54:13Z as `4abdd0e8a` |
| #474 | `aa0ccd175` | 18:26:53Z, `gh pr merge --auto 474` | 18:41:26Z, at position 2 | `67ec4a685`, on `4abdd0e8a` | 47176691905, success | 18:58:50Z as `67ec4a685` |
| #476 | `b6d71511e` | 19:45:04Z, `gh pr merge --auto 476`, after `verify` passed | 19:45:06Z, at position 1 | `cf991dc63`, on `67ec4a685` | 47188496234, success at 20:01:53Z | 20:02:18Z as `cf991dc63` |
| #482 | `e84a3d0f2` | 20:02:12Z (`AutoMergeEnabledEvent`) | 20:02:39Z, at position 1 | `aa6a53d3c`, on `cf991dc63` | 47191681094, success at 20:19:05Z | 20:19:23Z as `aa6a53d3c` |
| #484 | `c4d7d55a3` | enqueued at once, with no `AutoMergeEnabledEvent` | 20:03:08Z, at position 2 | `016020b42`, on `aa6a53d3c` | 47191773308, success at 20:04:52Z | 20:19:24Z as `016020b42` |
| #485 | `a404270a7` | enqueued at once, with no `AutoMergeEnabledEvent` | 20:05:50Z, at position 3 | `d46c1b1be`, on `016020b42` | 47192275290, success at 20:07:24Z | 20:19:25Z as `d46c1b1be` |

#476's last two cells said _"47188496234, in progress at 19:50:24Z"_ and _"not yet"_ until R1 to R5 were read on it. They and the rows of #482, #484 and #485 were written 2026-12-03 on `repo/auto-merge-2`, and _Still to read_ lost its item _"R1 to R5 on #476, when it lands"_. A position is counted from the queue's timeline events: #476 left the queue at 20:02:18Z, before #482 entered it.

## R1 to R7

- **R1 — holds.** The commit that lands on `main` is the merge group's commit itself, so its tree is the one `verify` read.
  - #469: `4abdd0e8a`, tree `7452ff848`, on which run 47175884932 passed.
  - #474: `67ec4a685`, tree `c15f43402`, on which run 47176691905 passed. Its group was built on #469's group commit while #469 was still in the queue, and `4abdd0e8a` is what landed beneath it.
- **R2 — holds.** `main` is `3d15cd7d9` → `4abdd0e8a` → `67ec4a685`: one commit for each pull request, each the child of the one before. Each subject is the pull request's title and its number, such as `(#469)`. Each body is the co-author trailers, as the squash commits before the queue had, such as `3d15cd7d9`. `git rev-list --merges 3d15cd7d9..origin/main` is empty.
- **R3 — holds.** Each landed commit got a push run of `verify`, and neither push run cancelled the other.
  - `4abdd0e8a`: run 47179027628, full mode. `deploy` published it: the `github-pages` deployment of `4abdd0e8a` was created at 18:56:35Z. `measurements` stored its reading: the run's `size-reading` artifact, 937 bytes. Attempt 1's conclusion is _failure_, from one job: `webkit` passed its test step and was then cancelled at 8m02s, because it _"exceeded the maximum execution time of 8m0s"_. `verify.yml` gives `webkit` `timeout-minutes: 8`. The coordinator re-ran the failed job as attempt 2. The cancellation isn't the queue's: see observation O1.
  - `67ec4a685`: run 47179891233, success, reduced mode. `ci-scope` found _B_ at `67ec4a685` itself, through the merge group's full run 47176691905, and the range holds only records. So `deploy` and `measurements` were skipped, as `repo:RD-15` skips them on any `[noci]` push on `main`. The queue doesn't change that.
- **R4 — holds for the head branch. The retarget is PENDING.** `repo/default-theme-1` was deleted at 18:54:16Z and `material-x/button-height-1-record` at 18:58:52Z (`HeadRefDeletedEvent`), and `git ls-remote` lists neither. Neither pull request had an upper pull request, so the retarget isn't read.
- **R5 — holds.** `Closes #458`: #458 closed as completed at 18:54:15Z, and the _Work Queue_ project's workflow set its item to _Done_ at 18:54:19Z. #474 says `Refs #463`, which closes nothing, and #463 was already closed by #467.
- **R6 — holds.**
  - #474: `gh pr merge --auto 474` while its `verify`, run 47173024119, was pending, enabled auto-merge at 18:26:53Z (`AutoMergeEnabledEvent`) and didn't enqueue it. The run passed at 18:41:24Z, and #474 was enqueued at 18:41:26Z.
  - #469: auto-merge was enabled at 18:02:48Z, before the queue existed. Its `verify`, run 47172629134, passed, and #469 was enqueued at 18:37:04Z with no new action (`AddedToMergeQueueEvent`, enqueuer `Lodin`). An auto-merge request from before the queue enqueues as one made after it.
  - **Second case — holds.** #476's `verify`, run 47176277888 on its head `b6d71511e`, passed at 18:58:55Z. The coordinator ran `gh pr merge --auto 476` at 19:45:04Z, by its own reading, and #476 was in the queue at 19:45:06Z, at position 1 (`enqueuedAt`), with `autoMergeRequest` null. Its timeline has `AddedToMergeQueueEvent` at 19:45:07Z, enqueuer `Lodin`, and no `AutoMergeEnabledEvent`: the command enqueued it at once, without enabling auto-merge first.
- **R7 — holds.** #479, the baselines proposal into `material-x/split-button-size-1`, was merged by `Lodin` at 19:44:12Z as `8776b8e66` (`MergedEvent`), with no merge queue or auto-merge event in its timeline.
  - `8776b8e66` is a squash commit with one parent, `8ff6b8123`, the branch's head before it. Its diff from that parent is the diff of #479's head `b20ae54d1` from its merge base `e10efafbf`, byte for byte. Its message is the title with `(#479)` and the co-author trailer.
  - That is the shape of #470's merge into `repo/default-theme-1` at 17:53:21Z, before the queue: `d76217590` on `f77d01c29`, committed by GitHub.
  - The branch then has `a1b6c0e55` on `8776b8e66`. The head branch `baselines/material-x/split-button-size-1` was deleted at 19:44:15Z, and `git ls-remote` doesn't list it.

## R1 to R5 on #476

Read 2026-12-03 by the architect, on `repo/auto-merge-2`, at `origin/main` `d46c1b1be`.

- **R1 — holds.** #476 landed as `cf991dc63`, the merge group's commit itself, tree `7c90a919d`, on which `merge_group` run 47188496234 passed at 20:01:53Z. `MergedEvent` at 20:02:18Z names `cf991dc63`.
- **R2 — holds.** `cf991dc63` has one parent, `67ec4a685`. Its subject is #476's title and `(#476)`, and its body is the co-author trailer. `git rev-list --merges 67ec4a685..origin/main` is empty.
- **R3 — holds.** Push run 47191566971 on `cf991dc63`, attempt 1, success, full mode. `deploy` published it: the `github-pages` deployment of `cf991dc63` was created at 20:05:10Z. `measurements` stored its reading: the run's `size-reading` artifact, 937 bytes. The next push run on `main`, on `aa6a53d3c`, started at 20:19:25Z, after this one ended at 20:18:41Z, so neither could cancel the other.
- **R4 — holds for the head branch. The retarget is still PENDING.** `repo/tokens-42-1` was deleted at 20:02:20Z (`HeadRefDeletedEvent`), and `git ls-remote` doesn't list it. No pull request had it as its base.
- **R5 — holds.** `Closes #460`: #460 closed as completed at 20:02:22Z (`ClosedEvent`, closer #476), and the _Work Queue_ project's workflow set its item from _In progress_ to _Done_ at 20:02:26Z.

### What #482, #484 and #485 add

- **No stack, and no failure.** Each has `main` as its base, and no pull request has its head branch as a base. Each left the queue with the reason _merged_, so R8 hasn't happened. Their head branches were deleted at 20:19:25Z to 20:19:27Z.
- **R1 and R2 hold on each.** Each landed as its merge group's commit, `aa6a53d3c`, `016020b42` and `d46c1b1be`, each the child of the one before, with no merge commit.
- **An entry lands only after the entries ahead of it.** #484's and #485's `merge_group` runs passed at 20:04:52Z and 20:07:24Z, and both landed at 20:19:24Z and 20:19:25Z, a second after #482, whose run passed at 20:19:05Z. Each group was built on the group ahead of it while that one was still in the queue, as #474's was on #469's.
- **A `[noci]` entry behind an unlanded one is verified in reduced mode.** #484's and #485's runs chose reduced mode: _"[noci], and every path in the range is a record or Markdown"_. #482, the entry ahead, changes only Markdown, and its own run was full. The log doesn't print the base it found, so whether the range held #482's paths isn't read.
- **R3 on the three is in progress.** Push runs 47194696884 on `016020b42` and 47194700711 on `d46c1b1be` passed in reduced mode, skipping `deploy` and `measurements` as `repo:RD-15` does on a `[noci]` push. Run 47194692842 on `aa6a53d3c` was still in progress at the reading.

## `RD-96` property 8, on the `merge_group` runs

- Run 47175884932, on #469's group: `scope` chose full mode, because `4abdd0e8a`'s message carries no `[noci]`. Every full-mode job passed. In `chromium`, the Codecov step was skipped. `measurements`, `deploy` and `records` were skipped.
- Run 47176691905, on #474's group: `scope` read _H_ as `67ec4a685`, the group's commit, whose message carries `[noci]` from #474's title. It chose full mode, because _"the last fully verified commit can't be found: Error: gh api repos/ausginer/material-x/actions/runs/47141490589/jobs?per_page=100 failed"_. The same call as `Lodin` at 19:00Z answers. `findBase` asks for the jobs of every successful run that is an ancestor of _H_ at once, with `Promise.all`, and the error doesn't say why the call failed. Full mode is `RD-15`'s answer when no base is found, so the entry is verified in full, not under-verified. See observation O2.

## Observations

- **O1 — `webkit`'s time limit is within seconds of its run time.** `verify.yml` gives the job `timeout-minutes: 8`, 480 seconds. Among the 30 latest runs of `verify`, pull request, `merge_group` and push alike, its 15 longest completed jobs took 450 to 476 seconds. Attempt 1 of run 47179027628 took 482, with every step passing, and was cancelled. The file's comment says that each timeout is about twice the job's longest observed run, so this one no longer is. A job cancelled this way fails `verify`. On a `merge_group` run that would drop a sound entry from the queue (R8), and on a push it fails `main`'s run. It doesn't come from the queue, and it doesn't fail R3. Registered as [#480](https://github.com/ausginer/material-x/issues/480), with every run of the job in [`webkit-timeout-reading.txt`](webkit-timeout-reading.txt), which found a second cancellation at the limit, on a pull request.
- **O2 — `ci-scope`'s base lookup failed once on a `merge_group` run.** Run 47176691905's `scope` couldn't read one run's jobs. `findBase` requests the jobs of every candidate run at once, and the error doesn't carry the cause, so whether it was a rate limit or another failure isn't known. The safe answer, full mode, followed. One occurrence isn't a finding. If it recurs, the record of the cause comes first.

## Still to read

- **R4's retarget,** on the first landed pull request that has an upper pull request.
- **R8 and R9,** when they first happen.
