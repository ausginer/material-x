# PR #1335, three rows of Home's bar: feature proof

**The [recheck at `c050ae01e`](#recheck-of-the-repair-at-c050ae01e) accepts the unit against #1330 r1.** What comes before it is the review of `eb9f0df91`.

**Files were read at:** `eb9f0df91`, the head of `repo/picker-held-page-1` and of PR #1335, against the base `530e24e10`.

**Governing record:** issue #1330 r0. The [unit's report](../../picker-held-page-1/picker-held-page-report.md) was read as a claim.

**Verdict: accepted against #1330 r0.** Its three required properties hold in Chromium, Firefox and WebKit. There are three findings: one of tier B, which the unit didn't cause and which keeps two of the three rows failing at random, and two of tier C on the records. The architect decides whether the first belongs to #1330 before the pull request closes it.

| Required property of #1330 | Result |
| --- | --- |
| 1. The rows with another tab pass when `main` comes late | Holds. With `polling: 100` removed and the body 500 ms late, both time out in Chromium |
| 2. The row in parts passes however late the first part and the fonts are | Holds. With the first pause at 40 ms again and the fonts 2 s late, it fails in the three engines |
| 3. The row in parts fails when a frame draws the controls too early | Holds. Without the rule, it fails in the three engines, with nothing late, with late fonts and with a busy thread |
| The site's sources don't change | Holds: one test file and records |

## Findings

### The two rows with another tab still fail at random on a slow browser, at a later step (held-1)

**Tier B.** An instrument that can fail on unchanged code. The base has it too.

- **Contract:** #1330's description says that "the three tests pass however late the browser is". Its property 1 covers only the wait for `main`, so the unit meets the property and not the description.
- **Current behavior:** the rows' last step presses Coral and reads the page's colors with `expect.poll` (`picker.node.test.ts`, lines 1924 to 1927), whose limit is Vitest's default of 1 s. This press is the first to load the picker's files, and the page then computes the theme. When that takes over 1 s, the row fails.
- **Evidence, all in the [readings](checks/readings.txt):**
  - **At random:** the row with a stored theme failed so in 2 of the first 4 WebKit runs, at loads of 48 and 49 from the other sessions. One had late fonts, and one the old wait for `main`.
  - **Forced:** with `schemes.json` 1.5 s late, both rows fail in the three engines at the head, and in Chromium and WebKit at the base, where they were read.
  - **On one processor core, in WebKit:** the table below.
  - **The page is right.** With a limit of 15 s and the same late file, both rows pass in the three engines, 1.6 to 1.9 s after the press.
- **Why it is a problem:** it is the problem of #1330: such a failure can remove an entry from the merge queue.
- **Required property:** the two rows pass on a page that is right, however long the picker's files and the theme take after the press, within the row's own time limit.
- **Not read:** the file's five other polls of the colors with the same limit, at lines 1410, 1693, 1780, 1986 and 1995.

| The row with a stored theme, on one core | Passes | Fails at the colors | Times out |
| --- | --- | --- | --- |
| Head, 31 runs | 22 | 7 | 2 |
| Base, 26 runs | 18 | 8 | 0 |

**The two timeouts have another cause, which wasn't found.** A run that wrote its steps stopped at the first read of the frames, after the wait for `main` and the pause of 500 ms: WebKit never answered `page.evaluate`. The other runs took 3 to 22 s. A run with the limit of 15 s stopped too, and so did one at the base, whose step is lost. So this isn't the wait that the unit changed. It was seen only on one core.

### The unit's report says more than the unit does (held-2)

**Tier C.**

- **Current behavior:** the report's title is "Three rows of Home's bar pass however late the browser is".
- **Why it is a problem:** it is true of the row in parts and false of the two others, by held-1. A reader who meets the next random failure would look for another cause.
- **Required property:** the record claims for the two rows what was changed and read: they pass however late `main` comes.

### A witness of #1330 doesn't show its defect each time (held-3)

**Tier C, a finding on the contract.**

- **Contract:** property 2 says that at `223dbc631` the row in parts fails with the page's thread busy for 2 s.
- **Current behavior:** in Chromium it fails only at times. The implementer read 2 failures in 5 runs at the base. This review read 2 in 3 with the first pause at 40 ms again, and 3 in 3 in Firefox and in WebKit.
- **Why it is a problem:** one pass of the old row in that case doesn't say that the witness was made wrongly, and one pass of the new row proves little.
- **Required property:** the witness of property 2 is one that fails each time without the repair. The late fonts are: they failed each time, in the three engines.

## The implementer's two departures

Both are from the issue's recommended form, and no required property is against them.

- **The first cut is after the first control, and the wait is at the first pause.** This loses no drawn part. In the built page, the one cut that is gone was exactly where the controls start: 20 parts became 19.
- **The frames are compared before the count of frames with a part.** Without the rule, the row now reports the frames that it drew, and no longer the text of the random failure. Both checks remain.

**The row opens `material-x/` for a real reason:** with `/`, it times out, because the redirect is cut too and draws no control.

## Mutations and delays

**Repeated in the three engines, on the unit's rows:**

| Case | Rows with another tab | Row in parts |
| --- | --- | --- |
| Body 500 ms late, and 5 s late | Pass | Passes |
| Fonts 2 s late | Pass in Chromium and Firefox. In WebKit one fails by held-1 | Passes |
| Fonts 10 s late, past the page's limit of 3 s | Pass | Passes |
| Thread busy for 2 s | Pass | Passes |
| Without `polling: 100`, body 500 ms late | Time out in Chromium, as #1330 says. Pass in Firefox. In WebKit one fails by held-1 | Passes |
| First pause at 40 ms, fonts 2 s late | Not run | Fails |
| First pause at 40 ms, thread busy for 2 s, three runs | Not run | Fails in 2, 3 and 3 |
| Without the rule: nothing late, fonts late, thread busy | Not run | Fails |
| The controls shown before the script has run, but after their last part | Not run | Fails |

**Read from the implementer's record:** the old rows with each delay in Chromium, and the thread busy for 5 s.

## Runs of the whole file

`picker.node.test.ts`, unmutated, one engine at a time while other sessions used the machine:

| Engine   | Passed | Skipped |
| -------- | ------ | ------- |
| Chromium | 91     | 0       |
| Firefox  | 90     | 1       |
| WebKit   | 76     | 11      |

These are the implementer's numbers. The first runs in Firefox and WebKit were stopped by this review's own limit of 400 s, with no failure until then, and were repeated.

`verify` passed on this head in run 52854940857, whose site rows ran in Chromium only.

## Comments

The agent `comments` read `packages/site/tests/rows/picker.node.test.ts`, the one code file of the unit, and has no findings. This review read the three added comments against `serve.ts` and agrees. Its growth report: "No JSDoc of an exported declaration or its member changed." No comment was removed.

## Scope

- **With the branches beside it:** `git merge-tree` of the head with #1302 and with #1314 has no conflict. #1302 doesn't touch the three rows, and #1314 keeps the rule and the markup that they read. The merged trees weren't run.
- **The build** was the one in slot e, whose sources are those of the head. No new build was made here. `verify` made its own.
- **Baselines:** the unit changes nothing that a page draws, so there is no proposal.
- **Not read:** the row of `page-change.node.test.ts` that #1330 leaves out, and the rows of #1075.

The cases are in [`rows.config.mts`](probes/rows.config.mts.txt).

## Recheck of the repair, at `c050ae01e`

**Verdict: accepted against #1330 r1.** Property 4 holds in the three engines, held-1 to held-3 are closed, and `verify` passes on this head. One new finding, held-4, is tier C, is on the text of #1345, and doesn't hold the merge.

**Read at** `c050ae01e`, 2026-12-31, against `33624ede5`. **Scope:** the whole diff of the repair, which is one test file and the unit's records. The [readings](checks/recheck-readings.txt) are this review's, and the implementer's were tested as claims.

| Finding | Reading |
| --- | --- |
| held-1 | Closed by property 4. The poll of the colors after the press on Coral has the row's own limit |
| held-2 | Closed. The title and the claims now say what the rows wait for, and what was read in which engine |
| held-3 | Closed by the amendment. The issue and the report both name the late fonts as the witness that fails each time |

### Property 4

| Case, on the two rows with another tab | At `530e24e10` | At `c050ae01e` |
| --- | --- | --- |
| `schemes.json` 1.5 s late | Both fail in the three engines, at the colors after Coral | Both pass in the three engines |
| The picker's script and `schemes.json` 5 s late | Not run | Both pass in the three engines |
| Nothing late, the row with a stored theme, WebKit on one core that is busy with other work | Fails 6 times of 8, at the same colors | Passes 8 times of 8 |

- **The last case is the random failure itself,** with no file delayed. The runs of the two commits alternated.
- **On one core with no other work,** the row passed 12 times of 12 at the head. The base wasn't run so, and the machine was quieter than in the first review, so this alone shows little.
- **The timeout in WebKit that the first review saw on one core** didn't come back in these 20 runs at the head. Its cause is still not known.
- **Colors that never come right** fail both rows with `Test timed out in 30000ms` and without the difference, as the report says. The row after them still passes. #1330 recommends this limit, and #1345 property 3 asks for the difference.

### New finding

#### held-4 (C), on the text of #1345: a part of its witness doesn't fail each time, and its outline rows have another name on `main`

- **Contract:** #1345 r0 says that with `schemes.json` 1.5 s late nine rows fail in Chromium at `c050ae01e`, the outline row of Home's bar in the light scheme among them.
- **Current behavior:** the eight rows that poll failed in this review's run too. The outline row passed, in Chromium, Firefox and WebKit. It takes its image right after the press, so the load decides.
- **The name:** on `main` at `99a70c674`, #1302 has replaced the four rows _"should have the theme's outline color all around …"_ with _"should have the seed's darker or lighter color in the line and the panel's in the gap …"_. By reading, they still take each image after a press with no wait for the theme. They weren't run.
- **Why it is a problem:** a pass of the outline row with 1.5 s doesn't show a repair, and whoever looks for the named rows after the merge doesn't find them.
- **Required property:** the issue names the rows that `main` has, and its witness for the row of Home's bar in the light scheme is one that fails each time without the repair.

### The implementer's other rows

**They are #1345's and not this unit's.** Its _Not read_ has Firefox and WebKit, and this review read them: with `schemes.json` 1.5 s late, the same eight rows fail in each of the three engines, and the four outline rows pass.

### Runs of the whole file

`picker.node.test.ts` at `c050ae01e`, unmutated and with nothing late, one engine at a time while other sessions used the machine:

| Engine   | Passed | Skipped |
| -------- | ------ | ------- |
| Chromium | 91     | 0       |
| Firefox  | 90     | 1       |
| WebKit   | 76     | 11      |

### Mutations

- **Repeated in the three engines:** the poll at its old limit, as the file of `530e24e10` with `schemes.json` late.
- **Repeated in Chromium:** the colors of Blue expected after the press on Coral.
- **Read from the implementer's record:** `schemes.json` 10 s late, in Chromium.
- **Not repeated:** the mutations of properties 1 to 3. The repair changes nothing that they read.

### The `comments` agent

It has no findings on `33624ede5` to `c050ae01e`. It read `packages/site/tests/rows/picker.node.test.ts` in part: lines 1 to 330 and most of 1600 to 1960, with a search of the rest. Its growth report: "No JSDoc of an exported declaration or its member changed." The repair adds two comments and removes none. This review read both against the code and agrees: the row's call passes `task.timeout`, and the row checks that no picker file was requested before the press on Coral.

### CI, `main` and scope

- **`verify` [run 52869720937](https://github.com/ausginer/material-x/actions/runs/52869720937) passes on `c050ae01e`,** with the site's rows in Chromium only.
- **`main` at `99a70c674` merges with no conflict,** and the merged file has the waits of properties 1 and 4. The merged tree wasn't run. The merge queue runs it.
- **The build** was the one in slot e again. No source of the site has changed since, so no new build was made.
- **Baselines:** the unit changes nothing that a page draws, so there is no proposal.

The cases are in [`recheck.rows.config.mts`](probes/recheck.rows.config.mts.txt).
