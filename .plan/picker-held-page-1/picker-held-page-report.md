# What three rows of Home's bar wait for: the report

**Implemented 2026-12-30 by the implementer, on `repo/picker-held-page-1`,** on the coordinator's task for #1330 r0, from `530e24e10`, and on 2026-12-31 for r1, which adds property 4. The issue has the causes. The readings are in [`readings.txt`](checks/readings.txt), and only `packages/site/tests/rows/picker.node.test.ts` changes.

## What changed

- **The two rows with another tab** look for `main` every 100 ms and not at each frame. After the press on Coral, their poll of the page's colors waits as long as the row's own limit, which it reads from the row, and not 1 s.
- **The row of the page in parts** has its first cut after the first control and no longer before the controls. The server sends the next part once the row's recorder has a frame of the first one. The later pauses stay 40 ms.
- **That row opens `material-x/`,** because `/` is a redirect that the server would split too.
- **It compares the frames before it asks for a frame of a part.** A page that draws the controls too early now fails with the frames that it drew. In the old order it failed with `expected 0 to be greater than 0`, the text of the random failure.

The issue recommends a wait at the second pause, because its first cut is before the controls. With the cut moved, the wait is at the first pause, and no part's number depends on the text before the controls.

## Witnesses

In Chromium. Property 4's were also read in Firefox and WebKit, with the same results.

| Property | Case | At `530e24e10` | With the change |
| --- | --- | --- | --- |
| 1 | The page's body 500 ms late | Both rows with another tab time out | Both pass |
| 2, the discriminating witness | Each font file 2 s late | The row in parts fails | Passes |
| 2 | The page's thread busy for 2 s | The row in parts fails in 2 of 5 runs | Passes in 4 of 4 |
| 2 | The page's thread busy for 5 s | The row in parts fails in 1 of 3 runs | Passes in 3 of 3 |
| 3 | Without the rule that hides the controls, nothing late | Not run | The row in parts fails |
| 3 | Without the rule, each font file 2 s late | Not run | The row in parts fails |
| 4 | `schemes.json` 1.5 s late | Both rows with another tab fail at the colors after Coral | Both pass |
| 4 | `schemes.json` 10 s late, in Chromium only | Not run | Both pass |

- **The late fonts are property 2's discriminating witness.** The busy thread doesn't make the old row fail each time, so a pass in that case alone doesn't show the change. The load was 28 to 51.
- **The case that #1330 left open passes:** the row in parts in Chromium with the body 500 ms late.
- **With the change, the others of the three rows pass in each case of properties 1 to 3.**
- **Colors that never come right now fail the two rows with `Test timed out in 30000ms`,** after 30 s and without the difference in the colors. That was read with the colors of Blue expected after Coral. It is the cost of a poll as long as the row's limit.

## The whole file, with nothing late

| Engine   | Passed | Skipped |
| -------- | ------ | ------- |
| Chromium | 91     | 0       |
| Firefox  | 90     | 1       |
| WebKit   | 76     | 11      |

The three rows pass in each engine. The skipped rows are the file's own conditions on the engine. These runs were made before the change of the poll after Coral. With it, the whole file was run again in Chromium: 91 passed.

## The other rows of the file with `schemes.json` 1.5 s late

A reading, without a repair: one run of the whole file in Chromium, with 9 failed and 82 passed. The lines are those at `eb9f0df91`.

| Line | What the row reads there, with a limit of 1 s | Result |
| --- | --- | --- |
| 1410 | The colors after a change in the bar | The one row fails |
| 1693 | The colors after a seed pressed before the upgrade | The one row fails |
| 1743 | The stored entry after the first press on Blue | The four rows _"should mark the page's seed alone after …"_ fail |
| 1780 | The colors after the last press on Blue, in the same four rows | Not reached in that run. With 20 s for the polls of the entry at 1743 and 1752, all four fail here |
| 1986 | The colors after a press on Dark | Passes. This press loads no picker file |
| 1995 | The colors after the first pick | Both rows of HM9 fail |

**One more row fails, and not at a poll:** _"should have the theme's outline color all around …"_ of Home's bar in the light scheme (#1071). After its first press on Blue it takes the image without a wait for the theme, and reads the starting theme's colors. The same row in the dark scheme passed with 1.5 s and failed with 4 s. The rows of the popover passed with both.

## How the runs were made

[`rows.config.mts`](probes/rows.config.mts.txt) runs the rows against one build of the site at `530e24e10`, without the tests' own builds, and puts each delay into the files as they are loaded. For property 4, the base is the old test file on that same build. It turns off Vitest's `fsModuleCache`. With that cache on, a run got the files as an earlier run had loaded them, and no case took effect. The first five readings of a case were made that way, and they aren't in the record. Neither is a set made before the row's two checks changed places, which passed and failed in the same cases.

## Not read

- The delays of properties 1 and 2 and the removed rule in Firefox and WebKit, by this unit. The [review](../reviews/picker-held-page-1/feature-proof-claude.md) read them.
- The other rows of the file with `schemes.json` late in Firefox and WebKit.
- The row of `page-change.node.test.ts` that #1330 names as not read.
