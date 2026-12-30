# Feature proof: the FAB menu's elevation after a held press, and the rows that stop its motion (#1305, #1306, #1316)

By the reviewer, on the coordinator's task, 2026-12-30.

**Verdict: the three properties of #1305 r2 and the two of #1306 r1 hold, in each engine that a property or this proof names. Nothing blocks.** One finding, `reviewer-1`, tier A, isn't from this unit and stays without a repair: in WebKit, the elevation can still step when a short press opens a FAB menu that is closing. It is proposed for an issue.

- **Read at** `f27467c38`, against `17d0a7bf4`, the last commit of #1285 that changes a test. The three later commits change only records.
- **Contract:** [#1305](https://github.com/ausginer/material-x/issues/1305) r2 and [#1306](https://github.com/ausginer/material-x/issues/1306) r1, read with `.scripts/finding.sh`, and `repo:RD-196` properties 5, 10 and 11 at the same commit. The runs began at r1 and r0. The later revisions change only the links to the evidence.
- **The change:** one read of a style in `useOpenPart.ts` with its comments, one new row, and eight rows that stop their motions in another event. No visual row changes, so no baselines proposal is owed.
- **`verify`** passes on the head, in [run 52818105915](https://github.com/ausginer/material-x/actions/runs/52818105915). Its `firefox` and `webkit` jobs are skipped, so the two engines are read locally.

## What holds

The runs are in [checks/proof.txt](checks/proof.txt), by its part numbers.

| Reading | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The FAB menu's behavior, accessibility and spec files, unmutated (1) | 283 pass | 279 pass, 4 skipped | 279 pass, 4 skipped |
| The new row, 20 times (2) | not run | 20 pass | 20 pass |
| #1305, 1: the new row without the first read (3) | passes | passes | fails |
| #1305, 2: the eight rows with the last input 0 to 800 ms late (4) | not run | 40 pass | 40 pass |
| The same without the first read (4) | not run | not run | 8 of 40 fail |
| #1305, 3: the file without the line that scrolls the items (5) | 6 fail | 6 fail | 6 fail |
| #1306, 1: no frame for 1.5 s, new rows and old rows (8) | not run | not run | 64 pass; 3 of 64 fail |
| #1306, 1: late events, new rows and old rows (8) | not run | not run | 8 pass; 8 of 8 fail |
| #1306, 2: the size as `padding`, the corners as `border-radius` (9) | 8 pass | 8 pass | 8 fail |

- **The two mutations that pass in Chromium and Firefox aren't findings.** Both faults are WebKit's, and the contracts name it.
- **The elevation moves in the frames too, and not only in the `click`** (11). The new row reads the transition in the `click` and no frame after it, so I read the frames. In WebKit, after a press of 600 and 900 ms on the closed FAB, a transition starts from 6 in 6 of 6 openings, and frames between 6 and 8 are drawn. Without the read none starts in 6 of 6. Chromium and Firefox start one in each.
- **It also moves when the FAB menu was closing at the press and its layer has gone at the release** (14). With the press's own motion ended, a transition starts in 23 of 23 such openings in WebKit, and in 0 of 21 without the read. In some of the 23, the probe closed the layer itself.
- **The comments of `useOpenPart` are true in WebKit.** With a read between the two popovers, the rows of the scrolling fail (6). Without the second read, 13 rows of the opening fail (7).
- **The eight rows stop what they should in Firefox as well** (10). The report says it of Chromium and WebKit. In each engine, `:hover` and `:active` are right in the three events, and each motion is at 0 there.

## Findings

### reviewer-1

**Tier A, and not from this unit: in WebKit, the elevation of the FAB menu's button can step to 8 when a short press opens a FAB menu that is still closing.**

- **Current behavior.** The FAB menu closes, a mouse press on the button follows, and the release comes while the layer is still shown and before the press's own motion of the elevation has ended. In 4 of 23 such openings no transition of the elevation starts, and it is 8 in the `click` and in each frame after it. In the other 19 it moves (parts 12 and 14).
- **It is the same without the unit's change:** 4 of 20. An opening during closing doesn't reach the new read.
- **Where it doesn't happen:** once the press's motion has ended, a transition starts in 25 of 25 openings with the layer shown. That is why #1305 property 1 holds: it asks only for an opening after that motion has ended.
- **The requirement.** `repo:RD-196` property 11, the elevation moves in every engine that the package supports, and 11.4, an opening during closing continues from what is drawn.
- **Why it is a problem.** The press's motion takes 138 ms there, so a quick second press after a close is such a press. The shadow then steps while the size moves.
- **The record says more than that.** The implementer's report says that in an opening during closing _"the elevation already moves there in WebKit"_. It holds after the press's motion has ended, and not always before.
- **Not established:** the cause, and how large the drawn step is. The probe reads no style before the `click`, because such a read could start the motion itself. The machine was loaded, so the share of 4 in 23 isn't a rate for a person's browser.
- **Required property.** When a press of any length opens a closing FAB menu, the elevation goes on from what is drawn, in the three engines.

For the architect: whether it is an issue of its own. #1318 has the same opening, but its subject is the scroll position.

## Read, and not a finding

- **A very short press can start no transition.** With the layer shown or hidden, none starts in WebKit when no `transitionrun` came before the release, in 11 of 11 openings (part 14). I conclude, and didn't read, that no frame had drawn the button lower, so nothing steps.
- **After a press by `Space`,** held for 600 ms with a pointer resting on the button, the elevation is 8 in the `click` with no transition in the three engines, and in WebKit without the read too (part 11).

## Mutations

- **Repeated in the three engines:** the first read removed, the line that scrolls the items removed, and the size as `padding` with the corners as `border-radius`.
- **Repeated in WebKit alone,** because the contract's witness names it: the delayed release without the read, the withheld frames and the late events on the old rows. The read between the popovers and the second read removed are mine, for the comments, which are about WebKit.
- **Read from the implementer's record:** none.

## Not run

- An opening during closing that loses its scroll position, which is #1318's. I read its evidence and didn't repeat it.
- Touch, a pen, reduced motion, and Safari itself.
- Chromium and Firefox with frames withheld.
- The new row 20 times in Chromium, which the implementer's record has.
- The merge with `main`. The pull request's base is `main` now and conflicts with it. This proof is of `f27467c38` alone.
- A quiet machine: the load was 22 to 65 on 12 cores.
- The visual rows, which are CI's, and the package's shared rows that also draw a FAB menu.
- A full run of `verify` in Firefox and WebKit.

## Recheck after the merge of `main`

By the reviewer, on the coordinator's task, 2026-12-30. **Read at** `2441203dd`. **Subject:** that commit alone, the merge of `main` (`2c1e243f7`) into `713f0327e`.

**Verdict: the proof holds on the merged tree, with no new finding. Closing waits for `verify` on this head.** It ran when this was written ([run 52833170660](https://github.com/ausginer/material-x/actions/runs/52833170660)), with Chromium's jobs only. `reviewer-1` stays as it is, for the architect.

- **The three conflicts** were in the lower unit's report, one of its probes and its feature proof. Each is `main`'s text, byte for byte. The unit changed none of them.
- **The unit's code is the same.** `src/fab-menu/` and `tests/fab-menu/` are identical at `f27467c38` and at the merge. Against `main`, the code of the unit is `useOpenPart.ts` and `fab-menu.browser.test.ts` alone.
- **What `main` brings doesn't reach the FAB menu's behavior.** Of the files that the FAB menu and its tests import, directly or through others, it changes three: `ripple.ts`, where a literal function replaces an equal one, core's `runtime.ts`, which loses an export that nothing used, and `useChildren.ts`, which neither the FAB menu nor the menu calls.
- **The FAB menu's behavior and accessibility files, unmutated:** 224 pass in Chromium, and 220 pass with 4 skipped in Firefox and in WebKit, as before the merge.
- **The new row without the first read** fails in WebKit on the merged tree, with no transition in the `click`, as in part 3.

The runs are in part 15 of [checks/proof.txt](checks/proof.txt).

**Not run on the merged tree:** the spec file, which `verify` runs in Chromium, the other mutations and the probes. Their files are the same as at `f27467c38`.
