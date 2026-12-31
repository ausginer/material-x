# PR #1302, the line of a seed swatch: feature proof

**Files were read at:** `9bb394ad4`, the head of `repo/swatch-line-1` and of PR #1302. Its last commit that changes more than records is `02b43a595`. Mutations, probes and the runs in Chromium and WebKit were made in a copy of the tree outside slot f.

**Governing records:** [`repo:RD-284`](../../decisions/RD-284.md) and the [plan](../../swatch-line-1/swatch-line-plan.md), which was read as a claim.

**Verdict: accepted.** The five properties of `RD-284` hold in Chromium, Firefox and WebKit, and what the decision keeps is kept. There is one finding, of tier C: no row reads the line and the gap in forced colors, where they are right today. `verify` passed on this head in run 52802710555, whose site rows ran in Chromium only.

| Property of `RD-284` | Result |
| --- | --- |
| 1. The line has the swatch's color, 10% darker or lighter, in every state | Holds in the three engines. It also follows a scheme that the visitor chose against the system's |
| 2. A gap in the panel's color, all around | Holds in the three engines |
| 3. All three inside the shape's size, at the stated widths | Holds in the three engines, for the four shapes |
| 4. The line has at least 3:1 with the panel | Holds. The least of the 48 schemes is 3.37:1 light and 3.72:1 dark by this review's own calculation, 0.01 under the decision's figures |
| 5. Nothing is hidden with the focus, and the ring is as it was | Holds in the three engines |
| Kept: the boxes, `RD-277` property 5, #1057's tick | Holds in the three engines |
| Kept: #1042 in forced colors | Holds in Chromium and Firefox. Playwright doesn't emulate forced colors in WebKit |

## Finding

### No row reads the line and the gap in forced colors (swatch-1)

**Tier C.**

- **Contract:** `RD-284` keeps #1042 in forced colors, "where the line and the gap have the visitor's background". The plan gives #1042's and #1057's rows, unchanged, as the witness.
- **Current behavior:** it is right. With forced colors on, a swatch's box has the background, the seed's color and the tick, and no fourth color, for the four projects in Chromium and Firefox ([readings](checks/readings.txt), part 3).
- **Evidence:** with `forced-color-adjust: none` on the line and the gap, both keep the site's colors. #1042's and #1057's 18 rows pass in Chromium and in Firefox ([mutations](checks/mutations.txt)). They read the middle and the tick only.
- **Why it is a problem:** a gap in the site's panel color would then be a ring on the visitor's background, and nothing would fail.
- **Required property:** a row fails when the line or the gap has another color than the visitor's background in forced colors.

## For the owner, when he looks at the pages

**On a screen with one image pixel to a CSS pixel, the line is fainter in places than its color says.** It isn't a finding: a line of 1 to 2px is mixed with the colors beside it there, the earlier line was too, and #1071 has the rows read at a larger scale for this reason. The plan names it as not read, so it was read here.

- **At two image pixels,** every part of every line has 3.37:1 or more.
- **At one,** some directions around the shape are under 3:1. The table has their number, of 360, in Chromium. The other engines are close to it.

| Swatch, in the default theme | Now | The gray line before |
| ---------------------------- | --- | -------------------- |
| Material X's green, light    | 100 | 91                   |
| Material X's blue, light     | 16  | 81                   |
| Material X's blue, dark      | 54  | 12                   |
| `drag`'s first, light        | 85  | 41                   |
| `drag`'s second, dark        | 59  | 9                    |
| `core`'s second, dark        | 25  | 7                    |

So the new line is clearer for some swatches and fainter for others, most of all blue, violet and olive in the dark scheme. The colors are the owner's decision, and the pictures that he chose from have two image pixels.

The author's pictures of the built swatches agree with [option 8](../../swatch-line-1/option-8.png) for the four projects, light and dark, at rest and with the focus. Nothing else in them stands out.

## Runs

The affected files are `picker.node.test.ts` and `project-colors.node.test.ts`, unmutated:

| Engine   | Result                                           |
| -------- | ------------------------------------------------ |
| Chromium | 148 pass                                         |
| Firefox  | 147 pass, 1 skipped by its condition             |
| WebKit   | 132 pass, 11 skipped by their condition, 1 fails |

**The failure in WebKit isn't the unit's.** `PK12: Home's bar`, "should show them in each frame that draws a control, with no transition, while the page arrives in parts", needs the engine to draw a frame between two parts of a page, 40ms apart. It drew none, at a load of about 45 on the machine. On its own the row passes in 4 of 4 runs with the unit's style, and in 4 of 4 with the style before it. The row can fail this way on a busy machine, whatever the branch. Two searches of the issues found none for it.

**One more timeout in WebKit:** `hover` of a row of #1261 took over 30 s once, in an unmutated run of the mutation script. The row passes in the full run and in 3 of 3 runs of its group alone.

**One reading of its own:** half way through a swatch's turn, the line and the gap are whole and as wide as at rest, in the three engines.

## Mutations

**Repeated in the three engines,** the author's:

- the swatch's own color in the line, black in both schemes, and the state layer over the line (properties 1 and 4);
- no gap (2);
- the line 3px larger, the gap without the turn, and the gap sized and not scaled (3);
- no stacking context.

Each fails in the three engines, but for one. The sized gap passes in WebKit, and the plan and the style's comment say why: only Chromium and Firefox round the position. In Chromium the first seven ran against #1261's rows, and B-6's results are the author's.

**The reviewer's own, in the three engines:**

| Mutation | Result |
| --- | --- |
| A gap of 1px or 3px, a line of 1px or 2px | Each fails, in the rows of at least two projects |
| The middle in the line's color | Fails |
| The focus ring over the line (5) | Fails |
| The line and the gap keep their colors in forced colors | **Passes** in Chromium and Firefox: swatch-1. WebKit skips those rows |
| The gap turns without a transition | **Passes.** No property covers the turn, so it isn't a finding |

**Read from the author's Chromium record:** the style before the unit, the gap in the page's color, a swatch of 50px, and the swatch's own color in the rows' calculation.

## Scope

- **Baselines:** the site has no visual rows, and the pull request has no `record-baselines` label, so there is no proposal to inspect.
- **Not run:** real Safari; forced colors in WebKit; the other files of the site's rows in Firefox and WebKit; the pages served as the owner sees them, in place of which the built pages and the author's pictures were read.
- **Owed later:** a recheck of the merge with `main` once #1270 is in, which this review doesn't cover.
- **Void runs:** from 18:30 to 18:47 UTC two of the reviewer's mutation scripts ran at once in the copy, by the reviewer's mistake. Their results were discarded, the copy's build was restored and compared with the slot's, and the mutations were run again.

The probes are in [`probes/`](probes/). They run in a copy of the tree, from a folder `review/` at its root.
