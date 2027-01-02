# PR #1360, ten rows of the color picker: feature proof

**Files were read at:** `0f7275768`, the head of `repo/picker-late-colors-1` and of PR #1360, against the base `3761ac9fd`.

**Governing record:** issue #1345 r1. The [unit's report](../../picker-late-colors-1/picker-late-colors-report.md) was read as a claim.

**Verdict: accepted against #1345 r1.** Its three required properties hold in Chromium, Firefox and WebKit, and `verify` passes on this head. There are three findings of tier C: two on the contract's text and one on a comment. None holds the merge. The limit of 90 s that the implementer gave four rows is needed, and the architect rules on it with late-1.

| Required property of #1345 | Result |
| --- | --- |
| 1. Each row passes with the picker's files up to 10 s late | Holds. The whole file passes in the three engines with `schemes.json` 1.5 s late, and the eight polling rows, the two rows with another tab and the four rows of #1261 pass with it 10 s late |
| 2. No row reads what a first pick produces before a wait has seen it | Holds, by reading each pick of the file. Without the new wait and with 10 s, the two rows of Home's bar in #1261 fail in the three engines |
| 3. One limit, set once, shorter than each polling row's | Holds. 15 s, against rows of 30, 90 and 120 s. A state that never comes failed each row that was tried with the difference |

## The limit of 90 s

**The four rows _"should mark the page's seed alone after …"_ need a limit above the default of 30 s, by property 1 itself.** Each loads the picker's files on three pages, one after the other, so files that are 10 s late take 30 s alone.

| The four rows, nothing else changed | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| At 30 s, `schemes.json` 10 s late | All time out | All time out | All time out |
| At 90 s, `schemes.json` 10 s late | Pass in 34 to 35 s | Pass in 36 to 38 s | Pass in 45 to 48 s |
| At 90 s, the script and `schemes.json` 10 s late | Pass in 36 to 39 s | Pass in 35 to 37 s | Pass in 36 to 39 s |

- **Property 3 needs it too.** With colors that never come after the last press on Blue, and nothing late, the rows failed with the difference after 21 to 22 s in Chromium, 30 to 36 s in Firefox and 23 to 27 s in WebKit. Two of the four in Firefox took longer than 30 s, so the default limit would have hidden their difference.
- **90 s isn't far above the need.** The longest pass is 48 s here and 56 s in the implementer's readings. 60 s would also have passed in each run, with 4 s to spare in the slowest.
- **Its cost:** a row that hangs outside a poll holds its run for 90 s in place of 30 s.
- **The report's reason is true of `schemes.json`, and not always of the script.** It says that the server lets no browser keep the files. With both files late, WebKit asked for `schemes.json` 12 times and for the script 8 times, so it kept the script 4 times. The rows still wait three times.

## Findings

### The contract doesn't say that three loads need a longer row limit (late-1)

**Tier C, a finding on the contract.**

- **Contract:** property 1 asks the eight polling rows to pass with `schemes.json` 10 s late. Nothing in #1345 r1 names a row's own limit, except that the polls' limit is shorter.
- **Current behavior:** four of the eight can't pass so with the limit that they had, as the first table shows. The repair that #1345 recommends, alone, doesn't meet property 1.
- **Why it is a problem:** whoever reads the contract later sees a limit that it doesn't account for, and can remove it. With nothing late the rows still pass.
- **Required property:** the contract accounts for the limit of the rows that load the picker's files more than once.

### One of the eight rows doesn't fail each time without the repair (late-2)

**Tier C, a finding on the contract.**

- **Contract:** properties 1 and 3 say that with `schemes.json` 1.5 s late and a limit of 1 s, the eight polling rows fail, by property 1 each time.
- **Current behavior:** _"should show a change in the bar in the popover and in the page's colors"_ fails only at times. After its first pick it presses a variant and the switch and reads the controls, and then it polls. On a slow machine these steps take most of the 1.5 s.

  | Without the file's limit, 1.5 s late | Chromium | Firefox | WebKit |
  | ------------------------------------ | -------- | ------- | ------ |
  | Runs in which the row passed         | 2 of 5   | 4 of 5  | 1 of 5 |

- **The other seven failed** in each run in the three engines, and so did the two rows with another tab without the file's limit.
- **Why it is a problem:** a pass of this row with 1.5 s doesn't show a repair, and a later reader can take it for a fault in the witness.
- **Required property:** the witness names for this row a delay with which it fails each time without the repair. Such a delay wasn't looked for.

### A comment names a case and not what follows from it (late-3)

**Tier C.** The `comments` agent found it, and this review confirmed it in the code.

- **Current behavior:** the comment on the new wait ends with "An arrow key of an earlier seed's turn can have made the first pick." (`picker.node.test.ts`, lines 2414 and 2415). It is true: the first turn clicks Green, which the page already has, and `focusWithKeys` then picks Blue and Green again.
- **Why it is a problem:** it doesn't say what the reader must not do. #1345 does: a wait after the first pick alone isn't enough, because the page has Green's colors before the files load. Whoever moves the wait to the first turn gets the fault of #1261's rows back, and only a late file shows it.
- **Required property:** the comment says why each turn waits, or it doesn't have the sentence.

## Property 2, by reading

- **In the popover,** each pick comes after `openPicker`, which waits for the popover, and the popover opens only after both files have loaded and the picker is mounted.
- **In Home's bar,** each read of the colors or the entry after a first pick is a poll, or follows one that saw the picked state. The picker writes the colors and the entry in one effect.
- **The turn of Green in #1261** takes images while the files that the arrow key asked for load. The wait before them saw Green's colors, and the picker, once it has loaded, applies only the last pick, which is Green again.
- **The rows of #1057** pick in Home's bar and take images with no wait. They read the seed, a black state layer and a white check, which no theme changes.

## Runs of the whole file

`picker.node.test.ts`, one engine at a time, while other sessions used the machine:

| Engine   | Nothing late          | `schemes.json` 1.5 s late |
| -------- | --------------------- | ------------------------- |
| Chromium | 93 passed             | 93 passed                 |
| Firefox  | 92 passed, 1 skipped  | 92 passed, 1 skipped      |
| WebKit   | 74 passed, 15 skipped | 74 passed, 15 skipped     |

The skipped rows have an engine condition that the unit doesn't change. `verify` passes on this head in [run 53065333406](https://github.com/ausginer/material-x/actions/runs/53065333406), with the site's rows in Chromium only.

## Mutations

**Repeated in the three engines:**

| Case | Result |
| --- | --- |
| The file at `3761ac9fd`, 1.5 s late | The eight polling rows fail. In Firefox one row of Home's bar in #1261 fails too. The contract says that a pass of those two shows nothing with 1.5 s |
| Without the wait in #1261, 10 s late | The two rows of Home's bar fail, and the two of the popover pass |
| Without the file's limit, 1.5 s late | The rows with another tab and the polling rows fail, except for late-2 |
| Blue's colors expected after the press on Coral | Both rows with another tab fail with the difference, after 18 s in Chromium, 23 and 27 s in Firefox and 19 s in WebKit |
| Without the 90 s, 10 s late | The four rows time out |
| An entry, or colors, that never come in the four rows | Each fails with the difference |

**The 27 s in Firefox are near the row's 30 s.** The poll takes 15 s of them, and the rest of the row took 12 s at a load of 54. On a slower machine such a failure can end in the row's timeout. Property 3 asks for a shorter limit, which this is.

**Read from the implementer's record:** the whole file with the script and `schemes.json` 10 s late, in Chromium.

## Comments

The agent `comments` read `packages/site/tests/rows/picker.node.test.ts`, the one code file of the unit: its diff, the parts around each changed comment and most of the rows that poll, and not all of its lines. Its one finding is late-3. Its growth report: "No JSDoc of an exported declaration or its member changed." The unit removes two texts, on the parameter `limit` and on the old limit of the poll after Coral. Both went with what they described, so no condition is lost.

## Scope

- **Read:** the whole diff, each pick and each poll of the file, the picker's sources that they wait for, and `setConfig`, `resetConfig` and `expect.poll` in Vitest 5.1.0.
- **The build** was made by this review at the head, after `data-store.json` was deleted (#1276).
- **`main`** at `b45776b88` merges with no conflict, and changes neither the file nor the picker's sources since the base. The merged tree wasn't run.
- **Baselines:** the unit changes nothing that a page draws, so there is no proposal.
- **Not read:** the rows outside the filter with files 10 s late in Firefox and WebKit, and the rows of other files that pick a seed, which #1345 leaves out.

The readings are in [`readings.txt`](checks/readings.txt), and the cases in [`rows.config.mts`](probes/rows.config.mts.txt).
