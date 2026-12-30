# Feature proof: the FAB menu's rows when the browser draws no frame for a while (#1280, #1285)

By the reviewer, on the coordinator's task, 2026-12-30.

**Verdict: both properties of #1280 r2 hold for the eleven rows, in each engine that a property's witness names or this proof owes.** Nothing stands against their repair. The limit of the fifth wait repairs nothing: `reviewer-1`, tier B, is the architect's to rule on before the unit is accepted. The cause that the implementer left open is found. It is partly a defect of the FAB menu in WebKit, which `main` has too: `reviewer-2`, tier A.

**The [recheck at `17d0a7bf4`](#recheck-at-17d0a7bf4) finds that property 3 of #1280 r4 holds,** and nothing that blocks. What is above it is the review at `46dea44b2`.

- **Read at** `46dea44b2`, against `c55101975`, the merge base with `origin/main`. No commit on `origin/main` after it changes `src/fab-menu/` or `tests/fab-menu/`.
- **Contract:** [#1280](https://github.com/ausginer/material-x/issues/1280) r2, read with `.scripts/finding.sh`. It names no decision. `repo:RD-196` property 11 is read for `reviewer-2`.
- **The change:** one test file, and records. No visual row changes, so no baselines proposal is owed.
- **`verify`** passes on the head, in [run 52662599655](https://github.com/ausginer/material-x/actions/runs/52662599655). Its `firefox` and `webkit` jobs are skipped, so the two engines are read locally.

## What holds

The runs are in [checks/proof.txt](checks/proof.txt), by its part numbers.

| Reading | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The whole file, unmutated (1) | 214 pass | 214 pass | 214 pass |
| Property 2: the eleven rows, with a closing that never hides the layer (2) | 11 fail | 11 fail | 11 fail |
| Property 1: the eleven rows, with no frame for 1.5 s from the start of each wait (3.1) | not run | not run | 11 pass |
| The same with the limit back at 1 s, two runs (3.2) | not run | not run | 11 fail in both |

- **Property 1's witness is sharper here than in the implementer's record.** There, two of the eleven passed once with the old limit. Here each of them fails in both runs.
- **In the mutated runs each row fails in 10 to 12 s,** with the state that it read and not with the test's own time limit.
- **#1285 says that one row stopped another pull request twice,** and it did, in runs 52638297879 and 52646980002, both in WebKit.

## Findings

### reviewer-1

**Tier B. The limit of 10 s doesn't repair the fifth wait: when its rows fail, the state that they wait for never comes.**

- **Current behavior.** The eight rows _should have no step in the size and shape of a … button when …_ wait until the FAB menu is open or closed and the elevation has a transition. In 18 failures that I made, at the committed limit, the FAB menu is open, the elevation is at its end value with no transition, and it stays so for the 10 s, while the browser draws up to about 600 frames (part 4). All 18 are on opening in WebKit, as the implementer's three were. There are two ways to it:
  - **The release comes late** (16 of the 18). The press lowers the elevation from 8 to 6. When that motion has ended before the release, the opening sets the elevation to 8 with no transition. That is `reviewer-2`. **It needs no pause:** with only a delay of 300 to 800 ms before the release, 8 rows of 8 fail (4.3), and with 200 ms 1 of 2. Chromium and Firefox pass each row with a delay of up to 400 ms.
  - **The first frame comes late** (2 of the 18, one in each order, and one of them with no pause). The row stops each motion at its start, at the event `transitionrun`. When the frame that brings the event is late, the motion has already ended and there is nothing to stop. The wait starts after that.
- **The limit is also not what property 1 needs.** With the pause from the start of the wait, the wait passes at its first poll. The implementer's 168 measured waits took 27 ms at most, and the pause usually comes later than that. So his 27 runs couldn't show anything of the limit, and he says that they don't.
- **Why it is a problem.** The rows can still stop a pull request in the merge queue, on a slow runner and without a withheld frame. The failure now takes 10 s in place of 1 s. The comment at `MOTION_WAIT` and the report count this wait among those that a longer limit helps, and #1285 calls the cause open.
- **What I conclude and didn't read:** that the implementer's three failures had these causes. His logs have the same reading, `[true, false]`, on opening, on a loaded machine, but not the button's events.
- **Required property.** The eight rows pass in WebKit however late the release or the first frame comes, or the record says that they can fail so and why. What the unit says of the fifth wait's limit is true.

For the architect: whether the limit stays on this wait, and whether the rows' repair is this unit's or a finding of its own. The contract doesn't list the wait, and property 1 holds for its rows with either limit when the pause starts with the wait.

### reviewer-2

**Tier A, and not from this unit: in WebKit, the elevation of the FAB menu's button steps from 6 to 8 in one frame when a held press opens it.**

- **Current behavior.** With a mouse, a press on the closed FAB lowers its elevation to 6. When the press is held until that motion has ended and is then released, the FAB menu opens and the elevation is 8 in the next frame. No `transitionrun` comes for it. That is so in 3 of 3 readings with a press of 600 ms, with no pause and no change of the component (part 6, [probe](probes/held-press.browser.test.ts.txt)).
- **Where it doesn't happen:** in Chromium and Firefox, which draw 5 frames between the two values, in WebKit when an open FAB menu closes, and in WebKit for an `mx-fab` alone. At 300 ms in WebKit the end of the press's motion still runs, and the elevation moves.
- **The requirement.** `repo:RD-196` property 11: the elevation moves on `expressive.fast-effects`, in every engine that the package supports.
- **Why it is a problem.** A person who presses for about half a second sees the shadow step while the rest of the button moves. It is also the first cause in `reviewer-1`.
- **Evidence for the cause, not a proof:** `useOpenPart.ts` says that in WebKit an element whose ancestor enters the top layer has no earlier style, and reads the style after the popovers are shown. By then the button is hovered and no longer pressed, so the style that the opening starts from can already have 8.
- **Required property.** The elevation moves to its new value when a press of any length opens the FAB menu, in the three engines.

`main` has it: this unit changes no source. No issue that names the FAB with its elevation or shadow describes it. It is proposed for an issue of its own.

## Read, and not a finding

- **_should move the elevation when the pointer leaves the open button_,** with its own limit of 1 s, passes in 14 of 14 rows with the pause asked for 0 to 80 ms before the pointer's move (part 5). I made no failure of it.
- **The other wait in the fifth wait's rows,** an `expect.poll` with the default limit of 1 s for the press, passes in 28 of 28 rows with the pause asked for before the press (4.4). The pause may not have come inside that short wait.

## Mutations

- **Repeated in the three engines:** the closing that never hides the layer (property 2).
- **Repeated in WebKit alone:** the limit back at 1 s, with the pause (property 1). The contract's witness names WebKit, and the script stops WebKit's process only.
- **Read from the implementer's record:** none.

## Not run

- Chromium and Firefox with a pause of the frames. The issue lists them as not read.
- The default limits in `slider.browser.test.ts` and `press-target.browser.test.ts`, which the issue also leaves out.
- The two rows that `material-x/menus-close-first-1` adds with the same wait.
- A quiet machine: other sessions ran browsers during these runs, with a load of 13 to 61 on 12 cores. The counts of the failures with a delay of 50 to 200 ms depend on that load.
- A full run of `verify` in Firefox and WebKit.

## Recheck at `17d0a7bf4`

By the reviewer, on the coordinator's task, 2026-12-30. The contract is #1280 r4, and the subject is the change since `6cbfd5bb1`: one line of the test file, the report, the architect's readings with their probe, and the description of #1285.

**Verdict: property 3 holds, and nothing blocks.** `reviewer-1` is answered in this unit, and `reviewer-2` by #1305. Two new findings, both tier C, are about the records. The proof of properties 1 and 2 stands, because the change doesn't touch `waitForState` or its callers.

- **The limit.** The wait of the eight rows is again `main`'s, without a limit of its own. `MOTION_WAIT` is used by `waitForState` alone, and its comment is right for the waits that are left.
- **The failure is short again.** With 600 ms before the release, one of the two opening rows failed in WebKit, with `[true, false]`, and the whole row took 2.8 s. At the limit of 10 s, such a wait alone took 10 s. The two closing rows passed ([checks/recheck.txt](checks/recheck.txt), part 2).
- **The whole file, unmutated,** passes in Chromium, Firefox and WebKit, 214 of 214 in each (part 1). The report and #1285 name Chromium alone for this code, which was true when they were written.
- **No comment, record or description says that a longer limit repairs the eight rows.** The report and #1285 name #1305 and #1306 as the causes, and say that this unit repairs neither.
- **`verify`** is [run 52808492158](https://github.com/ausginer/material-x/actions/runs/52808492158). Its `chromium` job passes, and so do its other jobs that ran. Its `firefox` and `webkit` jobs are skipped, so the two engines are read locally.

### reviewer-3

**Tier C. The architect's probe for #1305 can't be applied: `git apply` refuses it as corrupt.**

- **Current behavior.** `probes/level-read-before-the-opening.patch.txt` ends inside its last line, and its hunk names one line more than it has. `git apply` says _corrupt patch at line 11_.
- **Why it is a problem.** `checks/held-press.txt` and #1305 rest on it, and #1305's repair starts from it. The change is one line and can be read in the file, so no reading is in doubt.
- **Required property.** The patch applies to the sources that its record names.

Two older probes, `withhold-in-repaired-rows.patch.txt` and `withhold-before-the-last-input.patch.txt`, apply at `d58ed8344` and no longer at the head, because their context has the fifth wait's old limit. The report names the first as the way to make property 1's pause and doesn't say at which commit.

### reviewer-4

**Tier C. Two statements about the eight rows are less exact than the readings.**

- **"The motion never comes."** The report's _Outcome_ and #1285 say of every failure that the motion that the rows wait for never comes. That is so for #1305. For #1306 the motion came and ended before the wait began, as the report's own _Limits_ says. What never comes in both is the state that they wait for. The conclusion, that a longer limit doesn't help, is right for both.
- **The runs with the limit of 10 s are no longer explained.** The report says that three rows failed with the pause, in two of eleven runs, and no longer that these were the runs with the limit of 1 s. `checks/witnesses.txt` also has 27 runs with the pause and the limit of 10 s, with no failure. The report used to name them, and to say that no measured wait took more than 27 ms, so they show nothing of the limit. Without that, a reader who compares the two counts can conclude that the longer limit helped, which property 3 rules out.
- **Required property.** The report and the description say of each cause what its readings show, and the report says why the 27 runs are no evidence for the limit.

### Mutations of the recheck

- **Repeated in the three engines:** none. The change removes no mechanism of properties 1 and 2.
- **Run in WebKit alone:** the delay before the release, because the failure exists only there.

### Not checked in the recheck

- Properties 1 and 2 again, with the pause or the mutation.
- The architect's readings in `checks/held-press.txt`, by a run. Their counts agree with their lines, and with #1305 and #1306. Five rows of part 4 have no line, as the file says.
- Whether the repairs that #1305 and #1306 recommend are right.
- The rows merged with `main` after `c55101975`. No commit there changes `src/fab-menu/` or `tests/fab-menu/`.
