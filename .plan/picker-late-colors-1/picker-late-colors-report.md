# The color picker's rows wait for the files of the first pick: the report

**Implemented 2026-12-31 by the implementer, on `repo/picker-late-colors-1`,** on the coordinator's task for #1345 r1, from `3761ac9fd`. The issue has the causes and the properties. The readings are in [`readings.txt`](checks/readings.txt), and only `packages/site/tests/rows/picker.node.test.ts` changes.

## What changed

- **The file sets one limit for its polls, 15 s,** with `vi.setConfig` before its rows, and restores the configuration after them. No poll of the file names a limit.
- **The two rows with another tab** no longer give their poll the row's own limit.
- **The four rows of #1261 that read the line and the gap** poll the page's colors for the chosen seed after they choose it, before its first image.
- **The four rows _"should mark the page's seed alone after …"_ have a limit of 90 s,** which the issue doesn't name. Each loads the picker's files three times, on three pages, and the tests' server lets no browser keep them. With the files 10 s late, the rows need more than 30 s, the default limit. They took 33 to 34 s with `schemes.json` late, and 42 to 56 s with both files late on a busier machine.

15 s is more than the 10 s of property 1, and less than the 30 s of a row with one load.

## Witnesses, in Chromium

| Property | Case | Result |
| --- | --- | --- |
| 1 | The whole file, `schemes.json` 1.5 s late | 93 passed |
| 1 | The same, with the file at `3761ac9fd` | 10 failed: the eight polling rows and the two rows of Home's bar in #1261 |
| 1 | The eight polling rows and the four rows of #1261, `schemes.json` 10 s late | All pass |
| 1 | The whole file, the picker's script and `schemes.json` 10 s late | 93 passed |
| 2 | The rows of #1261 without their wait, `schemes.json` 10 s late | The two rows of Home's bar fail, and the two of the popover pass |
| 3 | Without the file's limit, `schemes.json` 1.5 s late | The eight polling rows and the two rows with another tab fail |
| 3 | Blue's colors expected after the press on Coral | Both rows with another tab fail with the difference in the colors, and not with the row's timeout |

With nothing late, the whole file passes: 93 rows. The change of the four rows' limit from 60 s to 90 s came after these runs, and the four rows were then run again with both files 10 s late.

## How the runs were made

[`rows.config.mts`](probes/rows.config.mts.txt) runs the rows against one build of the site, without the tests' own builds, and puts each delay or mutation into the files as they are loaded. It uses [`no-build.ts`](../picker-held-page-1/probes/no-build.ts.txt) of #1330's unit. Each pass with a delay in the table comes from a run whose log has the line `case late` for each file that was late.

## Not read

- Firefox and WebKit, which the review and the merge queue run.
- The rows of other files that pick a seed, which #1345 doesn't cover.
