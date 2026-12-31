# The still row of shapes on Home (#1040, `repo:RD-237`): feature proof

**Files read at `846c54ef4`**, the head of `repo/site-shape-row-1` and of #1050, in slot g. Written by the reviewer on 2026-12-23, on the coordinator's task. **Change reviewed:** `a387d1071..846c54ef4`: Home's page, its styles and `home.node.test.ts`, with the unit's records.

**Governing records:** [`repo:RD-237`](../../decisions/RD-237.md) and the [plan](../../site-shape-row-1/site-shape-row-plan.md).

**Verdict: the unit isn't accepted at `846c54ef4`.** The row on the page has the decision's six properties in Chromium, Firefox and WebKit, within the limits below. One of HM13's own tests fails in Firefox on every run, so `verify` fails on the head (`reviewer-1`, tier B). It is the only finding. No head is accepted yet.

## The properties

| Property of `RD-237` | State | Evidence |
| --- | --- | --- |
| 1. The six shapes, in order, each in its role | holds | HM13's colours and outlines pass in the three engines. A shape with another one's outline fails it |
| 2. The first shapes that fit, each whole | holds | HM12 passes in the three engines. [My sweep](probes/sweep.ts.txt) reads each window width from 320px to 1300px, and each seventh at a device scale of 1.5. In each engine the row breaks the property at no width. It has three shapes from 320px to 455px and six from 1024px, where the room is 880px wide ([readings](checks/probes.txt)) |
| 3. The room's place and size, and nothing moves | holds | HM12 reads the room's height, and HM1 the page that arrives in parts. [My probe](probes/moved.ts.txt) compares Home's 12 sections with the row and with the room emptied, at 23 widths: none moves, in the three engines ([readings](checks/moved.txt)). The implementer compared with the base's build, in Chromium |
| 4. The colours are the scheme's | holds | HM13's pick of Blue passes in light and in dark in the three engines. In [my probe](probes/decor.ts.txt), _Vibrant_ and _Expressive_ change the six colours too |
| 5. Drawn in forced colours | holds | In Chromium and Firefox the six shapes are drawn and none has the page's background. They have the scheme that the engine gives the page, which isn't always the emulated one in Firefox (`reviewer-1`). Playwright's WebKit has no forced colours |
| 6. A decoration | holds | The room has no accessibility snapshot, no tab stop, no animation and no transition. A press changes no colour and no place, and the cursor stays `auto`. With scripts disabled, the row has the same fit and the same colours |

`RD-237`'s status sentence names #1050, and `RD-108` and `RD-173` have their dated notes. The unit changes nothing that a visual row draws, so it has no baselines proposal, and the `baselines` pass doesn't apply. The look is the owner's to judge.

## Findings

### reviewer-1, tier B: HM13's forced-colours test in the dark scheme fails in Firefox

- **Current behavior.** _"should keep the scheme's colours in forced colours in the dark scheme"_ (`home.node.test.ts:1213`) expects the dark scheme's six values. In Firefox the row has the light scheme's.
- **Evidence.** It fails in `verify`'s `firefox` job on the head, as that job's only failure ([readings](checks/ci-verify.txt)). Locally it failed in all five Firefox runs that included it: the three rows unmutated, the test alone, and the three mutations of HM13. In forced colours, Firefox computes `color-scheme` as `normal` on every element. With dark emulated, the page's background is white, its text is black and `light-dark()` gives the light value, while `(prefers-color-scheme: dark)` matches ([readings](checks/forced-scheme.txt), [probe](probes/forced-scheme.ts.txt)). The row is drawn with the light scheme on that white page ([Firefox](checks/firefox-412-dark-forced.png), [Chromium](checks/chromium-412-dark-forced.png)).
- **Why it is a problem.** The test takes the emulated scheme for the page's scheme, which is wrong in Firefox. The plan's clause for HM13, that no shape has the page's background, holds there. The unit can't merge while `verify` fails.
- **Required property.** HM13 passes in Chromium and Firefox, in both schemes, and still fails in each when the forced-colours rule is removed.

## For the architect

This is a question on property 5's words and not a finding. In Firefox's forced colours, the bar's _Dark_ switch doesn't change the row, because `light-dark()` there doesn't follow the site's scheme. In Chromium the switch changes the row, while the page's background stays the system's. I read _"the page's scheme"_ as the one that the engine draws the page in, so the property holds in both. If it means the switch's scheme, Firefox doesn't have it.

## Mutations

My runs edit the built files, not the sources, and each edit was put back ([transcript](checks/mutations.txt), [probe](probes/mutate.ts.txt)).

- **Repeated in the three engines,** each caught in each engine, except as the next point says: the least width under 600px removed, the clip removed, the gap removed, the 112px cap of a shape removed, the room's height changed, a shape with another one's outline, a role replaced by its default value, `forced-color-adjust` removed, `aria-hidden` removed, a word of text in the room, and a shape that takes focus.
- **`forced-color-adjust` removed** is caught in Chromium and Firefox. It survives in WebKit, where the two tests are skipped, as the plan's _"in an engine that has them"_ allows. In Firefox the dark test fails without the mutation too, so there only the light test shows it.
- **Read from the implementer's record alone:** none. All seven of its mutations are in the list above.

## Runs

- **Chromium, local, on a fresh build of the head:** `home`, `picker`, `output`, `gates` and `theme`, 175 tests, pass ([output](checks/chromium-unmutated.txt)).
- **Firefox and WebKit, from `verify`:** [run 51379947461](https://github.com/ausginer/material-x/actions/runs/51379947461) on the head. The same files pass in `webkit`, with HM13's two forced-colours tests skipped. In `firefox`, `home` has the failure above and the others pass. `gates` and `theme` run in Chromium only.
- **HM1, HM12 and HM13, local,** as the task asked: 53 pass in Chromium, 52 of 53 in Firefox, and 51 in WebKit, which skips two.

## Not covered

- **A dark forced palette in Firefox.** Playwright's Firefox drew a white page with every preference that I tried, so I have no reading of the row on a dark one.
- **The implementer's sizes,** 6.7 KB and about 1.5 KB in Brotli, are read from its record.
- **The merge with `main`,** which is five commits ahead at `d49db633b`. It merges without a conflict, and I ran nothing on the result. S7 and #1048 aren't on `main`.
