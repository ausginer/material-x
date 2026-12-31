# The still row of shapes on Home (#1040, `repo:RD-237`): recheck of the feature proof

**Files read at `ea8f0ca7c`**, the head of `repo/site-shape-row-1` and of #1050, in slot g. Written by the reviewer on 2026-12-24, on the coordinator's task. **Change reviewed:** `c7d055360..ea8f0ca7c`: HM13's forced-colours test, the last paragraph of `RD-237` and the implementer's record.

**Governing records:** [`repo:RD-237`](../../decisions/RD-237.md), with its paragraph of 2026-12-24, the [plan](../../site-shape-row-1/site-shape-row-plan.md) and the [feature proof](feature-proof-claude.md).

**Verdict: the unit is accepted at `ea8f0ca7c`.** `reviewer-1` is repaired, and `verify` passes in full on that head. One new finding, `reviewer-2` (tier C), is on a reason in `RD-237`'s new paragraph. It is the architect's, and it doesn't block: neither the page nor the test depends on that reason.

## reviewer-1 is repaired

| What the finding required | State | Evidence |
| --- | --- | --- |
| HM13 passes in Chromium and Firefox, in both schemes | holds | All 7 tests pass in each, locally and in `verify` |
| HM13 fails in each when the forced-colours rule is removed | holds | Both forced-colours tests fail in each engine |

**The test holds property 5 as the architect reads it.** The ruling's scheme is the one that the engine resolves `light-dark()` to. The test takes the scheme from the page's background instead. In both engines and under both emulated schemes, the two agree on the page that the test reads ([readings](checks/recheck-schemes.txt), [probe](probes/forced-scheme.ts.txt)). They differ in Chromium only after a press of the bar's _Dark_ switch, which the test doesn't make, as the implementer's report says.

The page's source hasn't changed since `846c54ef4`, so the feature proof's other readings stand. No visual row is affected, so the `baselines` pass doesn't apply. The coordinator reports that the owner has accepted the look.

## Finding

### reviewer-2, tier C: `RD-237`'s last reason, that following the switch in Firefox would need colours of the site's own, is wrong

- **Current contract.** The paragraph of 2026-12-24 says that a row that followed the _Dark_ switch in Firefox's forced colours _"would need colours that the site writes for that case alone"_.
- **Evidence.** In Firefox's forced colours, a `color-scheme` that a stylesheet gives the row takes effect, and the row then has the roles' own values for that scheme. With the switch's scheme given to the row in this way, the row followed a press of the switch, and no colour was written ([readings](checks/recheck-schemes.txt), [probe](probes/row-scheme.ts.txt)). The root and the row compute `normal` on the page as it is. That isn't so for every element, as the paragraph and my feature proof say: my first probe hadn't tried a `color-scheme` on the row.
- **Why it is a problem.** The record gives a cost that the alternative doesn't have, so a later reader would reject it for a wrong reason.
- **Required property.** The paragraph's reasons are true of Firefox. The ruling's other reasons aren't affected: the row doesn't disappear, no information depends on its colours, and the switch doesn't change the page's background or text there. Whether they are enough is the architect's to say.

## Mutations

My runs edit the built stylesheet, not the sources, and each edit was put back ([transcript](checks/recheck-mutations.txt), [probe](probes/mutate-forced.ts.txt)).

| In forced colours | Chromium | Firefox |
| --- | --- | --- |
| The forced-colours rule removed | both tests fail | both tests fail |
| One shape alone loses its colour | both tests fail | both tests fail |
| The shapes take the system's text colour | both tests fail | both tests fail |
| One shape always has the dark scheme's value | the light test fails | both tests fail |
| The row chooses the dark scheme | the light test fails | both tests fail |
| The row chooses the light scheme | the dark test fails | passes |

The last one passes in Firefox because the engine's own scheme is the light one there, so the mutation changes no colour. I ran none of these in WebKit, where both tests are skipped because Playwright's WebKit has no forced colours. No mutation is read from the implementer's record alone: its one mutation is the first row.

## Runs

- **Chromium, local, on a fresh build of the head:** the whole of `home.node.test.ts`, 109 tests, passes ([output](checks/recheck-mutations.txt)).
- **Firefox, local:** HM13 alone, 7 tests, passes.
- **Firefox and WebKit, from `verify`:** [run 51588817738](https://github.com/ausginer/material-x/actions/runs/51588817738) on the head. `home.node.test.ts` passes in both, with HM13's two forced-colours tests skipped in WebKit ([readings](checks/recheck-ci-verify.txt)).

## Not covered

- **A dark page in Firefox's forced colours.** Playwright's Firefox draws a white one under both emulated schemes, so both of HM13's tests read the light scheme there.
- **The merge with `main`,** which is 20 commits ahead at `4e34f649e`. It merges without a conflict, and I ran nothing on the result.
