# #624, every element declares its private custom properties: the baselines and acceptance

**Files read at `e752fa721`**, the head of `material-x/private-props-declared-1` and of #624, in slot b. The last commit before it that changed more than records is `0a520e9c0`, the merge of `main`.

Written by the reviewer on 2026-12-08. This record concludes the [feature proof](feature-proof-claude.md) by its other author, which found #217 r1 met with no findings and held acceptance for a baselines proposal at the head. Its findings and mutations stand as that report gives them, and aren't repeated here.

**Verdict: #624 is accepted at `e752fa721`.**

- **No baselines proposal is owed.** The recording at the head found every baseline matching.
- **#625 is superseded.** Its one image stands for `474c1c5f8`, which the merge of `main` replaced. Whether to close it is the owner's call.
- **`verify` passed:**
  - run 48165273999 on `0a520e9c0`, with every engine job;
  - run 48176243668 on `e752fa721`, which is records-only: `scope` and `records`.

## The recording at the head

Run [48176308911](https://github.com/ausginer/material-x/actions/runs/48176308911) of `baselines.yml` took the workflow's _"Every baseline matches on the runner"_ path ([evidence](checks/baselines-run.txt)):

- **`record` checked out `e752fa721`.** It ran `just test --project visual/material-x --update` there, and its 22 files and 106 rows passed. The split button's visual file was among them.
  - The `--update` flag rewrites only a baseline whose comparison failed or that didn't exist, so a passing run rewrites none.
- **The artifact holds only `environment.txt` and an empty `files.txt`.** `files.txt` is the list of baselines that `git status` finds added or changed.
- **`propose` exits at its first branch when `files.txt` is empty.** That branch writes _"Every baseline matches on the runner at $SHA. Nothing was pushed or opened."_ to the step summary, and pushes nothing.
  - The summary itself wasn't read: the check run's `output` carries no summary.
  - Every other path pushes `baselines/<branch>`. #625's head is still `3fee126e8`, committed on 2026-12-07, so nothing was pushed.

So on the runner, the head draws each visual row as `main`'s baselines hold it. That repeats what `verify`'s `chromium` job found on `0a520e9c0`, where every visual row passed against `main`'s baselines.

## #625

- **What it records.** #625 proposes one image, `split-button-sizes-chromium-linux.png`, recorded at `474c1c5f8` before the merge of `main`.
- **Blob `c452a01df`** is the image it proposes. The baseline at `474c1c5f8`, at `main` and at the head is blob `bb2e0766e`.
- **What the head draws.** The head's drawing matches the baseline on the runner, so it isn't the drawing that #625 recorded.
- **Merging #625 would change the baseline.** It would replace a baseline that the head matches with one recorded for a tree that no longer exists.
- **Not inspected.** The feature proof launched no `baselines` pass on #625, because it wasn't recorded at the head. I launch none, because no proposal exists at the head.

## Limits

- Why `474c1c5f8` drew the split button differently wasn't read. That commit is gone from the unit's tree, and the merge brought `main`'s changes to `split-button.ts`, `ButtonCore.ts` and `useCore.ts`, as the feature proof lists.
- No row was run locally for this record. The recording and `verify` are CI's.
