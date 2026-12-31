# PR #973: feature proof of the tab indicator's transition (#745 r4)

**Files read at:** `a920c7061`, the head of `material-x/tabs-replay-1`, from `main` at `55f1570bb`. The source is that of `26c764ef9`.

**Subject:** #745 at revision 4, property 8 of [`repo:RD-160`](../../decisions/RD-160.md), the [plan](../../tabs-replay-1/tabs-replay-plan.md), the [report](../../tabs-replay-1/tabs-replay-report.md), and the change to `src/tabs` and to two test files. One session decided, planned and implemented the unit, so the plan and the contract's text are judged too.

**Verdict: findings.** The change does what #745 r4 asks, in the three engines, and the motion that must stay is the same. One finding is a behavior that the plan didn't read and that is worse than on `main` in Chromium. One is a witness that passes on a wrong motion. One is internal.

| Finding | Tier | About |
| --- | --- | --- |
| reviewer-1: tabs in a `<details>` that closes with the selection play the whole motion when it opens, in Chromium | A | the plan and the contract, and the source |
| reviewer-2: the row for a tab that is selected again passes when the tab's old motion goes on | B | the plan and the contract, and the row |
| reviewer-3: the sheet still unsets the two private properties that are gone | C | the source and the report |

## reviewer-1 (A): a box that closes without `display: none` keeps the motion, and Chromium now plays all of it at the return

**Contract.** #745: the motion plays with no selection when tabs that were hidden right after one are shown. Property 1 names three causes: the panel, `display: none` and removal. The plan's design, point 2: _"A lost box takes the motion along."_ Its last section: _"A selection while the indicator has no box draws it in place when the box comes."_

**Observed.** A closed `<details>`, `hidden="until-found"` and `content-visibility: hidden` skip their content and don't remove its style. The script still reads a width there, and the engine keeps the style at the former tab's place. The first frames after the box opens again, in px from the line's place ([output](checks/closed-box.txt), three runs each, the same for `<details>` and `until-found`):

| Selected and closed in one task | `main`, Chromium | The branch, Chromium | The branch, Firefox | The branch, WebKit |
| --- | --- | --- | --- | --- |
| Open again after 100ms | -545 56 54 44 31 | **-600 -545 -423 -284 -157 -59 6** | -600 43 56 54 44 | the motion's end |
| Open again after 1000ms | -545 0 0 0 | **-600 -545 -423 -284 -157 -59 6** | -600 0 0 0 | in place |

- **In Chromium the branch plays the whole motion, however long the box was closed;** it did so after 120 frames too. `main` shows the motion's end when the box opens within its 348ms, and otherwise the former place for one frame at most.
- In Firefox and WebKit the branch reads as `main` does ([output](checks/readings.txt)).
- When the box closes one second after the selection, the line is in place in each engine.
- When a timer selects and the next frame's callback closes, and when the page selects in a closed box, Chromium reads the same on both sources: the motion's end, or one frame at the former place. The plan's last section is therefore wrong for these boxes, on both sources.
- A closed popover and a closed `<dialog>` have `display: none`. The branch repairs both.

**Whom it reaches by correct use.** A page that holds `mx-tabs` or `mx-link-tabs` in a `<details>` or in a `hidden="until-found"` section, and closes it in the task that selects a tab, as a section menu that closes on a choice does. This is #745's own case, _"selects a tab and leaves its view in one step"_, with another way to leave. I know no real page that does it. The repository's site has none.

**If it stays.** In Chromium, such a page shows the line slide once at the next opening, with no selection. The resting place is right.

**About the plan:** the probe's 42 ways hold no skipped box, so _"42 of 42"_ doesn't establish the general sentence of point 2. The contract's list of causes leaves these out and doesn't say so. Whether the property covers them is the architect's.

**Required property.** Either the line is in its place when a skipped box returns, or the contract says that these boxes are outside it. In the second case, the change from `main` in Chromium is accepted knowingly.

## reviewer-2 (B): the row for a tab that is selected again can't tell the former tab's place from the tab's own running motion

**Contract.** `repo:RD-160` property 8: the indicator moves from the place of the former item's. The plan's design, point 3: a motion that starts while another runs on the same indicator starts over, at the former tab's place. The witness, added in #745 r3: select the last tab, another during the motion, _"and the last again in the same task"_.

**Observed.** The second selection draws the other tab's line where the last tab's line is at that moment. In the same task, the last tab's own motion is at that place too. So a source that never starts the motion over passes the row. **M6** returns at once from `moveIndicatorFrom` while the indicator's own motion runs:

- all 252 rows of `tests/tabs` and `reduced-motion` pass in Chromium. In Firefox 245 pass and 7 are skipped;
- in WebKit the row fails. Neither the row nor the contract gives a reason for the difference;
- with three frames between the two selections, M6 starts the motion at 630px while the line is at 279px, a jump of 351px. The head starts it at the line, 338px and 338px.

**Whom it reaches.** Nobody today: the head is right in the three engines, also with frames between the selections. A person who presses three tabs within a third of a second would see a regression.

**If it stays.** The behavior that the plan states as point 3 can break with every row passing in Chromium, where development runs.

**About the plan:** the witness's steps come from the contract, and the row follows them.

**Required property.** A row fails, in each engine, on a source where the tab's earlier motion goes on.

## reviewer-3 (C): the sheet still unsets `--_from-x` and `--_from-scale`

The plan's work, item 1, and the report say that the two private properties are gone. `src/tabs/styles/tab/main.styles.css`, lines 297 and 298, still declares both as `initial`, under a comment that says the list holds the properties _"that this sheet reads"_. Nothing reads or writes them now. It reaches no consumer, beyond two declarations in the shipped sheet. If it stays, the comment and the report are wrong. It concerns the source and the report, not the plan.

## The contract's changes in r3 and r4

**Neither revision narrowed a property.** I compared the five stored versions of the issue's text.

- Property 1's sentence and its causes are those of r1. The witnesses name the motion's start and end instead of the two animation events, which a transition doesn't fire.
- The witness of the panel hidden during the motion now fails _"there without the `animationcancel` listener"_, on `a6a375170`, instead of _"when nothing clears the state"_. The new source has no state, so the old source is the only place where that failure exists. It fails there in the three engines.
- r4 moves a reading to the evidence, and the witness still says that the row fails.
- The witness that r3 adds is reviewer-2.

## What holds

- **Property 1:** the seven rows pass. On `main`'s source six of them fail, and the one that hides the panel during the motion passes, as #745 says, in the three engines.
- **Property 2:** the row hides the panel at `transitionstart`. The report's 40 runs are read from its record. Here the two rows passed 21 runs each in each engine.
- **What a user sees otherwise stays.** For `mx-tabs` and `mx-link-tabs`, primary and secondary, fixed and scrollable, left-to-right and right-to-left, the line's left edge and width at six moments of the motion, the duration and the number of animations are the same as on `main`, in each engine ([output](checks/readings.txt)).
- A selection during a motion starts where the moving line is. Under reduced motion the line is in place from the selection's task on. A tab that was just added, and a selection in the task of the return, move as on `main`.
- **No image changes:** `verify` passes the nine visual rows of the tabs against the present baselines, so no proposal is owed.

## Runs

**`verify`:** [run 51091010399](https://github.com/ausginer/material-x/actions/runs/51091010399) passes on `a920c7061`. `tabs-reduced-motion`, `reduced-motion`, `tabs`, `link-tabs`, both spec files and `private-properties` pass in its `firefox` and `webkit` jobs.

**Chromium, here:** 228 rows of the five affected behavior files pass.

**Mutations repeated in the three engines** ([output](checks/mutations.txt)), as failed rows:

| Mutation                                 | Chromium | Firefox | WebKit |
| ---------------------------------------- | -------- | ------- | ------ |
| M1 `src/tabs` of `main`                  | 8        | 8       | 8      |
| M2 the same without `animationcancel`    | 11       | 11      | 12     |
| M3 no transition in the sheet            | 8        | 8       | 8      |
| M4 no layout read between the two places | 7        | 7       | 7      |
| M5 the running motion not ended first    | 1        | 1       | 1      |
| M6 the running motion goes on (mine)     | **0**    | **0**   | 1      |

None is read from the implementer's record alone. In M3 and M4, the rows that wait for the motion's start fail because it never starts, and not on the line's place.

**One failure that I can't explain.** The row _"mx-tabs in place when its container has no display in the selection's task"_ failed once in Firefox, on its third repeat, while other sessions loaded the machine. I didn't keep its message. It then passed 248 runs in Firefox, 122 of them with every core busy, and it passes in `verify`. I don't report it as a finding.

## Beside the unit

- **No row reads the motion's easing.** With `linear` in its place, no further row fails in Chromium, on the branch or on `main`. The readings above show that the easing is unchanged.
- The line that grows from the window's left edge is `main`'s, and isn't judged here.

## Not read

- Safari itself, the painted pixels, and `moveBefore()`.
- `main` in Firefox and WebKit with the probe of the closed box: the comparison there is the other probe's.

# Recheck at `c84e4e8ad`, for #745 r5

**Files read at:** `c84e4e8ad`, with `main` at `be900149d` merged. The source is that of `74b570264`. Written by the reviewer on 2026-12-23, on the coordinator's task. The [report's answers](../../tabs-replay-1/tabs-replay-report.md#the-answers-to-the-feature-proof) and the plan's last section are part of the subject.

**Verdict: accepted, with one new finding of tier B.** The three findings are repaired, and I know no wrong behavior. The new finding is a missing row, and no behavior depends on it now. I don't hold the merge for it. Whether the row is added before the merge is the architect's decision.

| Finding | Tier | State |
| --- | --- | --- |
| reviewer-1: a box that closes without `display: none` | A | **Repaired,** for the narrower property that we agreed on |
| reviewer-2: the row for a tab that is selected again | B | **Repaired** |
| reviewer-3: two declarations that do nothing | C | **Repaired** |
| reviewer-4: no row for a box under `content-visibility: auto` | B | **New** |

## The discussion about reviewer-1

One round, and we agreed. It was about the property, and the code is proved below.

- **The architect accepted the three findings with their tiers,** and proposed a narrower property. A tab that is selected in a skipped box is in its place. A box that is skipped after the selection may show the rest of the motion, or the old place in its first frames.
- **I agreed, with one condition and two changes to the text.** The condition: a tab that is selected again in the closed box, during its own earlier motion, stays inside the property. His draft broke that case in the three engines. The changes: the bound is two frames and not _"its first frames"_, and the plan names the change from `main` under `content-visibility: auto`.
- **He accepted all of it.** #745 r5 and the plan have it.

**Given up by name:** the rest of the motion in a box that opens before the motion's end, and the old place for at most two frames. `main` does both.

## reviewer-1: repaired

- **A tab selected in a skipped box is in its place, with no animation, from the task of the opening on.** This holds in the three engines for `<details>`, `until-found`, `content-visibility: hidden` and `auto`, and for `mx-tabs` and `mx-link-tabs` ([output](checks/recheck-readings.txt)).
- **The case that I found in the draft holds:** the tab that is selected again reads 0 in every run, in the four boxes and the three engines. So does another tab that is selected there while the first one's motion runs.
- **No whole motion plays at a late opening.** A box that closed during the motion and opened after 700ms was in place from the third frame on in each of 192 runs. The old place showed for no frame or one, and for two in Firefox under `auto`. The bound is exact.
- **Each part of the repair has a row that fails without it:** M7 to M10 below.

## reviewer-2: repaired

M6, which no row caught in Chromium and Firefox, now fails two rows in each engine. M5 and M12, the two ways not to end the running motion in time, fail the row in each engine too.

## reviewer-3: repaired

The sheet no longer declares the two properties, nothing in `src/tabs` names them, and the report is corrected.

## reviewer-4 (B): no row fails when tabs under `content-visibility: auto` play the whole motion again

**Contract.** #745 r5, property 3, names the boxes that it covers: a closed `<details>`, `hidden="until-found"`, _"or one that `content-visibility` skips"_. The plan's design, point 5, relies on `checkVisibility()` _"with `contentVisibilityAuto`"_.

**Observed.** M11 removes that option. Every row passes: the two files in the three engines, and all of `tests/tabs` in Chromium. The behavior breaks in the three engines. Tabs are scrolled out of view in a `content-visibility: auto` box, the page selects the fourth tab, and the box is scrolled back after 100ms. The shift in px, in the task of the return and in the next frames:

| Source | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The head | 0 in each | 0 in each | 0 in each |
| M11 | -600 42 42 54 44 | -600 -600 -600 -547 -430 -287 | -596 -596 43 56 51 |

The three rows use a `<details>`, which `checkVisibility()` reports without the option.

**If it stays.** The head is right, so nobody sees anything today. If the option is lost, a tab that the page selects out of view slides when it is scrolled into view soon after, and no run reports it. I know no page that has tabs in such a box. The repository's site has none.

**About the contract:** its witness names rows in a `<details>` only, and the rows follow it. I agreed to the property and didn't say this in the round.

**Required property.** A row fails, in each engine, on a source that treats a box skipped by `content-visibility: auto` as drawn.

## The row that unit 6 of #900 saw fail

**This unit's rows don't do that.** _"secondary tabs in a primary tab's panel, during the motion"_ passes in 40 of 40 runs in each engine, on a loaded machine. On `main` at `be900149d`, with its own rows and source, it fails in 18 of 40 in Chromium here. The other 17 rows of the group passed 40 of 40 in each engine too. That includes the one that failed once in Firefox in the first review and that I couldn't explain.

## The merge of `main`

The changed source follows the rules that `be900149d` brought. `to` holds a call's result, the script reads `indicator.style` in place, and nothing calls `internals` on another host. Nothing in `main`'s part touches `src/tabs` or `tests/tabs`.

## Runs of the recheck

**`verify`:** [run 51311090806](https://github.com/ausginer/material-x/actions/runs/51311090806) passes on `c84e4e8ad`. The affected files pass in its `firefox` and `webkit` jobs, and the nine visual rows of the tabs pass, so no baselines proposal is owed.

**Chromium, here:** 320 rows of `tests/tabs`, `reduced-motion` and `private-properties` pass.

**What stays the same:** the 16 curves of the first review are equal to `main`'s in each engine, and the plan's probe reads 42 of 42.

**Mutations repeated in the three engines** ([output](checks/recheck-mutations.txt)), as failed rows:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1 `src/tabs` of `main` | 10 | 10 | 10 |
| M2 the same without `animationcancel` | 13 | 13 | 14 |
| M3 no transition in the sheet | 9 | 9 | 9 |
| M4 no layout read between the two places | 8 | 8 | 8 |
| M5 the running motion never ended | 4 | 4 | 4 |
| M6 the running motion goes on | 2 | 2 | 2 |
| M7 `src/tabs` of `7f46a0f9b` | 3 | 2 | 2 |
| M8 no last layout read | 1 | 0 | 0 |
| M9 the width in place of `checkVisibility()` | 2 | 2 | 2 |
| M10 `checkVisibility()` before the running motion is ended | 1 | 1 | 1 |
| M11 `checkVisibility()` without `contentVisibilityAuto` (mine) | **0** | **0** | **0** |
| M12 the running motion ended after the own place is read | 2 | 1 | 1 |

None is read from the implementer's record alone. M8 fails in Chromium only, and the plan says why: only Chromium starts the transition when it next draws the indicator.

**Not read:** Safari itself, and the painted pixels.
