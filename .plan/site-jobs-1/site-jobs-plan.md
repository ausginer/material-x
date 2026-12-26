# The site's tests in jobs of their own

The plan for #1124 and for the unit after it, by the architect on `repo/site-jobs-1`, read at `b29dc48bf` on 2026-12-26. [`repo:RD-254`](../decisions/RD-254.md) has the properties, and the issues have their witnesses. This plan has the readings, the approach and the work.

**Two units, one after the other, each with its own branch and pull request.** The first is #1124, on this branch. The second is #1151 with #1152, on a new branch from `main` once #1124 has merged. The owner merges both, because they change `.github/`.

## Readings

1. **#1124's readings hold on `main` after #1128.** In [the queue's full run](checks/base-run.txt) of `b29dc48bf`, the site's rows took 11 minutes of `chromium`'s 37, 7 of `firefox`'s 39 and 7 of `webkit`'s 25, without the site's builds before the first test. `chromium` had the slowest common processor.
2. **`rows/site` is the site's project in Chromium, and `rows/site/firefox` and `rows/site/webkit` are the others.** At 5.1.0, Vitest leaves out a project that any `!` pattern matches, and then takes the ones that a pattern without `!` matches. Listed with `vitest list --filesOnly`:

   | Job             | Patterns                      | Test files |
   | --------------- | ----------------------------- | ---------- |
   | `chromium`      | `!rows/site*`                 | 403        |
   | `site-chromium` | `rows/site`                   | 27         |
   | `firefox`       | `*/firefox` and `!rows/site*` | 281        |
   | `site-firefox`  | `rows/site/firefox`           | 24         |

   The full run had 430 files in `chromium` and 305 in `firefox`, so none is lost.

3. **`measurements` builds the site for nothing.** In run 51970785405 it loaded the site's 27 test files and skipped all 1049 of their tests, after the site's builds. The step took 3 minutes 28 seconds.
4. **Coverage:** [`coverage.txt`](checks/coverage.txt). The site has 1866 of the report's 13324 lines, and 379 of them count as hit.
5. **What merged since 2026-12-16:** [`merged-units.txt`](checks/merged-units.txt), read with [`merged-units.sh`](probes/merged-units.sh).
6. **The landing of #1128 works as `RD-248` says.** The push run of `b29dc48bf`, 51976003250, skipped `firefox` and `webkit`, after a full run of the queue on the same commit.

## The first unit: #1124

**What changes:**

- **`verify.yml`:**
  - the three jobs. Each needs `scope` and `system-deps`, runs the root `just test` with its one project and without measurement rows, and prints its processor, on which its time depends. `site-firefox` and `site-webkit` also install Chromium, because the site's build serializes its pages in it (`repo:RD-143`);
  - `firefox` and `webkit` install their own engine alone;
  - the patterns of the table above, and `!rows/site*` in `measurements`;
  - `verify`'s list and its script, and the comments that say what a job has.
- **`JOBS` in `.scripts/checks/ci-scope.ts`.** Its tests, `verify-workflow.node.test.ts` and the coordinator's reading of the mode take the jobs from there.
- **Coverage:** `packages/site/` leaves the report in `.scripts/vitest/vitest-config.ts`, and `codecov.yml`'s list repeats it, as its comment says.
- **The comment at `SITE_PARSE_OPTIONS` in `packages/site/tests/snapshot.node.test.ts`** says that `verify` runs these rows with coverage, which ends. The limit stays, because a local run with `--coverage` still needs it, and the comment says that.
- **`test-architecture.md`** has its two sentences on this branch already. They describe the workflow after the change, so they merge with it.
- **`RD-254`'s status sentence,** for properties 1 to 3, with the pull request's number.

**The runs, which give the witnesses and the limits together:**

1. **Before the reading,** the package jobs keep their limits, and the site's jobs have 40 minutes.
2. **The pull request's first run** is full, because it changes `.github/`.
3. **A second full run has a row of the site that fails in WebKit alone.** It is a commit on a temporary branch from the same head, started with `gh workflow run verify.yml --ref <branch>`, so there is no second pull request. `verify` fails because of `site-webkit`, and the other five test jobs give their second reading. Delete the branch after it.
4. **Property 1 compares that run with the queue's run on the commit of `main` that the branch last merged,** with [`run-projects.ts`](probes/run-projects.ts). A run started by hand tests the branch's own commit, while a pull request's run tests its merge with `main`, which may have moved. The `repo` project gains the tests that this unit adds, and nothing else differs. For `b29dc48bf`, the queue's run is [`base-run.txt`](checks/base-run.txt).
5. **The limits come from both runs,** in `checks/split-runs.txt`. Their commit gets the third full run, which is the head's `verify`.

A full run takes about 110 runner minutes and 40 minutes on the clock. If a job gives no reading, because it failed for another reason, run it again.

**After the merge,** the coordinator reads two runs: the queue's is _full_, and `main`'s push run is _chromium_, with `site-chromium` successful and `site-firefox` and `site-webkit` skipped. If either isn't, the owner reverts the pull request.

**Review:** a feature proof. It reads the runs above, and no row or source of a package changes, so it runs no engine itself.

## The second unit: #1151 and #1152

They share one pull request, because both change the one classification of paths in `ci-scope.ts`, and _site_ mode needs the corrected one.

**What changes:**

- **`ci-scope.ts` and its tests:** the mode, its place after the paths that keep a run full, the base of a `[noci]` commit in a pull request, and `isRecordPath`. Its header states the rules.
- **`verify.yml`:** the conditions, `verify`'s script, and `records`' second test file. `records` now runs in two modes, and `chromium`, `windows` and `measurements` in two of four. `verify-workflow.node.test.ts` reads conditions of one comparison today, so it changes with them.
- **`.scripts/coordinator/`:** the mode's name in the interface text and its tests.
- **`test-architecture.md` §Which run tests in which engines,** with these texts:
  - the first row of the table becomes _"A pull request | No, unless it changes …"_ as today, and a paragraph follows the table: _"**A pull request that changes only the site,** beside records and documents, runs the site's tests in Chromium and no other package's, with the checks of `static`, `docs` and `records` (`repo:RD-254`). The merge queue tests every package before it lands."_
  - in the paragraph after the table, _"Each of these runs also has every other job of the gate except `records`"_ becomes _"Each of these runs, except a pull request's that changes only the site, also has every other job of the gate except `records`"_.
- **`RD-254`'s status sentence,** for properties 4 to 10.

**On GitHub, before the merge:** the unit's own pull request is full, so it can't show the mode. A pull request into the unit's branch that changes one source file of the site shows it, and a second push to it, of a record with `[noci]`, shows property 7. Together they take about 40 runner minutes. Close it unmerged and delete its branch, as #1127 did.

**Review:** a feature proof.

## A text for a documentation unit

#1153 corrects two documents, in a pull request of its own. Its texts are in [`squash-texts.md`](squash-texts.md), and its question is the owner's.

## Not read

- No run was made with the split. The times after it are #1124's estimates.
- Whether more than two of the site's files at a time would be faster now that nothing else runs in the job. The unit keeps two, so that its reading says what the split alone does.
- What `components.node.test.ts` repeats (#1124, question 1 (b)).
