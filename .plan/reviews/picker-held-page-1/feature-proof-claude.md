# PR #1335, three rows of Home's bar: feature proof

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
