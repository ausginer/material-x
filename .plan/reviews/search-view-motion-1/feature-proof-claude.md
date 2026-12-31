# PR #1102, the search view opens and closes with motion: feature proof

**Files were read at:** `74a9e7ac1`, the head of `material-x/search-view-motion-1` and of PR #1102. Runs and mutations were made in a worktree of its own at that commit, and each mutation was reverted.

**Governing records:** #1083 r2, [`repo:RD-246`](../../decisions/RD-246.md), and the [plan](../../search-view-motion-1/search-view-motion-plan.md) with its rulings, at `c1ed6852c`. The [report](../../search-view-motion-1/search-view-motion-report.md) was read as a claim.

**Verdict: #1102 isn't accepted at `74a9e7ac1`.** `verify` fails there on three points, and all three are the unit's: a visual row changes, a row of `repo:RD-153` fails, and rows of the view's place fail in Firefox. The motion itself does what `RD-246` says in the three engines, with one gap (proof-4). The clip that the results keep at rest also cuts their focus ring in Firefox (proof-2).

## Findings

### The docked view's image changes at rest

**proof-1, tier A.** For the architect to rule on: the plan stops for a changed baseline.

- **Current behavior:** _should match a docked view open on the bar_ fails on GitHub's runner with 116 pixels. The view's _Clear_ icon is drawn with subpixel antialiasing, and in the committed image with grayscale antialiasing. Its place and shape are the same.
- **Contract:** the plan says that no baseline should change, and names a changed one as a reason to stop. The report and the pull request's description say that no screenshot should change.
- **Evidence:** with subpixel text, as on the runner, the head fails in each of three runs, and its image is byte-identical to CI's. The base's source passes in two. The head without the `clip-path` that the docked results have at rest passes in two. So that clip causes it.
- **Why the calculation missed it:** it is right for the corners, which differ by 1 level here. But it was made where Chromium draws no subpixel text, and there this change can't be seen. My first comparison, without that text, passed too.
- **Required property:** the resting view draws its committed image, or the architect accepts the change and the image goes through a baselines proposal.

### The results' focus ring is cut off in Firefox

**proof-2, tier A.**

- **Current behavior:** Firefox focuses a scrolling results area that holds nothing focusable, such as a long message. In a docked view its focus ring was 3px wide, two blue and one white. At the head only the innermost blue pixel is left.
- **Why it is a problem:** it is a change at rest, not in the motion, and it takes most of a keyboard user's focus indicator away. The clip lies 1px outside the results, and the browser draws the ring outside them.
- **Evidence:** _The focus ring_ in the [readings](checks/readings.txt), base and head. In Chromium and WebKit, Tab doesn't focus this area, on the head, so they draw no ring.
- **Required property:** at rest, the results' focus ring is drawn as before the unit.

### The row that lists the sheets with the multiplier fails

**proof-3, tier B.**

- **Current behavior:** `reduced-motion.node.test.ts:173` fails, in CI and locally, and passes on the base. The view's sheet has `@container not style(--_motion: 0)`, and the row allows the name in the document sheet and the three indicators' sheets only.
- **Contract:** [`repo:RD-153`](../../decisions/RD-153.md) property 4 lets a component's own reduced-motion rule query the multiplier, and names the indicators' rules. Neither `RD-246` nor the plan's rulings mention that the view is now one of them. Whether `RD-153`'s list grows is the architect's call.
- **A second gap in the same file:** the row that checks each built style query (property 5) matches only `@container style(`, so it doesn't see the view's `not style(`. I read the built sheet: it names `--mx-rh`, as the document sheet does. So the build is right, and no row holds it.
- **The report's list of runs** doesn't name this file.
- **Required property:** the rows of `RD-153` state which sheets may query the multiplier, the view's included if that is accepted, and check the name in each built query.

### The rows of the view's place read a frame of the motion

**proof-4, tier B.**

- **Current behavior:** in Firefox, `search-view-window.browser.test.ts` fails in 4 rows in CI, and in 5, 5 and 7 of 60 in my three runs, not always the same ones. The header's center is off by 0.00002px.
- **Contract:** #1083's witness for property 5 says that the rows of `RD-113` property 6 pass. The plan says that rows which read the header's box right after an opening wait for the motion's end. These don't.
- **Evidence:** all pass on the base. With the header's entry animation removed, 60 of 60 pass, twice. So the view's place is right, and the rows read the header while it widens. The file was run in Chromium only, and there the values are exact.
- **Required property:** the rows read the place after the motion, or read what doesn't move, and pass in the three engines on repeated runs.

### A view that opened hidden starts its header inside a wide bar

**proof-5, tier A, small.** For the architect: repair it, or narrow property 1.

- **Current behavior:** a docked view opened under the host's `hidden` and then shown has read no anchor. With a bar of 720px its header starts 696px wide, 12px inside the bar on each side, in the three engines.
- **Contract:** `RD-246` property 1: a header that lies on its bar starts in the bar's own box, _at any width of the bar_. Bars of up to 696px are right, because the fallback is 12px.
- **Evidence:** `hidden720` in the [readings](checks/readings.txt). The rows for this case check the closing box, with a bar of 500px.

## The properties

| `RD-246` | State | How |
| --- | --- | --- |
| 1, the header's start | Met, but for proof-5 | The rows, and seven pairs of window and bar from 380 to 1280px in the three engines |
| 2, the results and the scrim | Met in motion | The scrim fades once in each engine. At rest, proof-1 and proof-2 |
| 3, full-screen | Met | One fade in each engine, and 24px to 12px |
| 4, closing | Met | Drawn back in Chromium, also with Escape. Firefox and WebKit draw no frame of a closed view |
| 5, the view's box | Met; its witness fails in Firefox | proof-4. The box also stays when the page removes the results on `close` |
| 6, no delay | Met | While a view closes, Tab and Shift+Tab move through the page, not the view. `close` fires once for each closing, in a burst of four too |
| 7, reduced motion | Met | The rows and the sweep. proof-3 is about its form |
| 8, forced colors | Met in Chromium and Firefox | WebKit isn't emulated |
| 9, the two limits | As stated | A view opened again while it closes ends in its resting box |

The four rulings are implemented as written. The report's point 2 speaks of every backdrop in WebKit, and ruling 2 and the source's comment correct it.

## Mutations

**Repeated in the three engines,** each caught in Chromium by the row that owns it, except the one that only WebKit shows: a docked start of always 12px; no widening of the header; no unfolding; no entry of the scrim; the scrim by a transition in every engine, and by an animation in every engine; no `@starting-style` on the full-screen view; a full-screen start at the view's margins; no transition of `overlay`, and of `display`; no box written at the closing; the place read while the view closes; a dialog that moves in the entry; a `close()` that waits for 138 ms; the exit's start under reduced motion too; the forced-colors edge without its entry.

- **Not caught in Firefox and WebKit, as the contract explains:** the transitions of `overlay` and `display`, the box at the closing, the place read while closing, and the exit under reduced motion. These engines draw no closing view. The scrim's animation in every engine is what they already have. The edge isn't read in WebKit.
- **The scrim by a transition in WebKit:** my probe shows the fault, a scrim that goes from 0.99 to 0 and fades in again. But the row gave no result: the run hadn't ended after 90 s with that row alone, or after 560 s with the file. The report records it as a failing row. I didn't establish why it doesn't end.

**Read from the implementer's Chromium record:** results that scale, a docked view that fades whole, the header on the effects spring, and the edge without its exit.

## Runs

- **CI:** [`verify` 51802398665](https://github.com/ausginer/material-x/actions/runs/51802398665) on the head. `webkit` passes. `chromium` fails in the rows of proof-1 and proof-3 only, and `firefox` in proof-4's only.
- **Chromium, locally:** `tests/search/` and the reduced-motion sweep, 434 passed. The axe, first-paint, core, dialog, forced-colors and support files, and others beside them, 1961 passed and proof-3's row failed.

## Scope and limits

- **The baselines inspection is pending:** no proposal is recorded. I viewed CI's image for proof-1.
- **Read here, and open in the report:** results that are added while the view opens. The view ends in the right box, with the results whole.
- **Not read:** a released Safari, a slow device, and the site's rows, which are the implementer's record.
- **What `verify` still has to show,** on the next head: `chromium` with the visual and node rows, `firefox` with `search-view-window.browser.test.ts`, and `webkit` again.

The [readings](checks/readings.txt) are by the probes in `probes/`.
