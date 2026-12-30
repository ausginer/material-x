# Three rows of Home's bar pass however late the browser is: the report

**Implemented 2026-12-30 by the implementer, on `repo/picker-held-page-1`,** on the coordinator's task for #1330 r0, from `530e24e10`. The issue has the causes. The readings are in [`readings.txt`](checks/readings.txt), and only `packages/site/tests/rows/picker.node.test.ts` changes.

## What changed

- **The two rows with another tab** look for `main` every 100 ms and not at each frame.
- **The row of the page in parts** has its first cut after the first control and no longer before the controls. The server sends the next part once the row's recorder has a frame of the first one. The later pauses stay 40 ms.
- **That row opens `material-x/`,** because `/` is a redirect that the server would split too.
- **It compares the frames before it asks for a frame of a part.** A page that draws the controls too early now fails with the frames that it drew. In the old order it failed with `expected 0 to be greater than 0`, the text of the random failure.

The issue recommends a wait at the second pause, because its first cut is before the controls. With the cut moved, the wait is at the first pause, and no part's number depends on the text before the controls.

## Witnesses, in Chromium

| Property | Case | At `530e24e10` | With the change |
| --- | --- | --- | --- |
| 1 | The page's body 500 ms late | Both rows with another tab time out | Both pass |
| 2 | Each font file 2 s late | The row in parts fails | Passes |
| 2 | The page's thread busy for 2 s | The row in parts fails in 2 of 5 runs | Passes in 4 of 4 |
| 2 | The page's thread busy for 5 s | The row in parts fails in 1 of 3 runs | Passes in 3 of 3 |
| 3 | Without the rule that hides the controls, nothing late | Not run | The row in parts fails |
| 3 | Without the rule, each font file 2 s late | Not run | The row in parts fails |

- **The busy thread doesn't make the old row fail each time,** as #1330 r0 says it does. The load was 28 to 51. So this case alone is a weak witness, and the late fonts are the strong one for property 2.
- **The case that #1330 left open passes:** the row in parts in Chromium with the body 500 ms late.
- **With the change, the other rows of each case pass.**

## The whole file, with nothing late

| Engine   | Passed | Skipped |
| -------- | ------ | ------- |
| Chromium | 91     | 0       |
| Firefox  | 90     | 1       |
| WebKit   | 76     | 11      |

The three rows pass in each engine. The skipped rows are the file's own conditions on the engine.

## How the runs were made

[`rows.config.mts`](probes/rows.config.mts.txt) runs the rows against one build of the site at `530e24e10`, without the tests' own builds, and puts each delay into the files as they are loaded. It turns off Vitest's `fsModuleCache`. With that cache on, a run got the files as an earlier run had loaded them, and no case took effect. The first five readings of a case were made that way, and they aren't in the record. Neither is a set made before the row's two checks changed places, which passed and failed in the same cases.

## Not read

- The delays and the removed rule in Firefox and WebKit with this form of the change. The issue has them with the recommended form.
- The row of `page-change.node.test.ts` that #1330 names as not read.
