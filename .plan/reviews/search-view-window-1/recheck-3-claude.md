# PR #779, a docked search view that stays whole in the window: third recheck

**Files were read at:** `5e688278d`, the head of `material-x/search-view-window-1` and of PR #779, in slot d, clean and equal to `origin`. **Change reviewed:** from `234d0e9b5`, which the [second recheck](recheck-2-claude.md) read, to `5e688278d`. The source is `d7b6978d9`'s, and the merge of `origin/main` at `a1a4504b2` is included. Each mutation was reverted after its run.

**Governing records:** #770 r6, with [`repo:RD-113`](../../decisions/RD-113.md) property 6 and its sixth amendment, at `0b2017643`. The plan's [_The second recheck's findings_](../../search-view-window-1/search-view-window-plan.md#the-second-rechecks-findings), and the [report](../../search-view-window-1/search-view-window-report.md#the-second-rechecks-findings).

**Lens:** feature proof. Every claim comes from my own reading or from a run I made, unless it names the record that it comes from.

**Verdict: #779 is accepted at `5e688278d`.** proof-8 is repaired, the gap has its row, every witness that #770 r6 adds fails with its mutation in the three engines, and `verify` passes. One finding is new, proof-9, of tier C: a row that is missing. The source is right there, and the acceptance doesn't wait for it.

**Is there another fault in how the view takes its place? No, I found none at this head.** proof-9 is about the same place, but it is of another kind: a mutation of that code that no row catches.

## The second recheck's findings

| Finding | State | How |
| --- | --- | --- |
| proof-8, a view that opens or docks while another popover opens or closes | Repaired | Nothing throws, the view is on its bar as `showModal()` returns or as `layout` is set, and the reads of the next two frames follow. Its five rows fail with `234d0e9b5`'s source in the three engines (B4), and when the refusal isn't passed over (C1) |
| The gap, an `auto` popover that passed every row | Closed | The new row fails with an `auto` popover in the three engines (P2), and no other row does |

The row for a surface that opens later, which the architect added, fails in the three engines when the popover is kept shown from the start (K).

## A refused read against a plain one

My [probe](probes/recheck-3-probe.browser.test.ts.txt) compares a read that the browser refuses to make in the top layer with a plain one, in the three engines ([readings](checks/recheck-3-probes.txt)).

- **_T_: 132 cases in each engine.** They are an opening, an opening again and a docking, at four moments, in 11 places of the bar or the view: right to left, two CSS `zoom`s, the bar out of the window on two sides and at its edge, 30 results, a pane that the page scrolled, a transformed and contained ancestor of the view, and a modal dialog of the page. In 131 the view has the same box as in the plain case, at once, as first drawn and later.
- **The one that differs isn't the unit's.** With the bar and an open view in a modal dialog of the page, the view has no box after the <kbd>Escape</kbd> that closes the popover, because that <kbd>Escape</kbd> closes the view or the page's dialog too. It is the same at `c12cc75a8` in the three engines.
- **_U_: other moments.** Nothing throws in any of them, and the view is on its bar: a `hint` and a `manual` popover, a popover that another one closes, `blur` in a closing popover, an open popover that the page removes, the page's own modal dialog as it opens and closes, and two openings in one listener. A click outside the popover closes it and then the view, as at `main`.
- **The limit that the decision names holds as written.** With a page's effect on the part `impl`, the view can be off its bar as `showModal()` returns, and is on it in the next frame. It is drawn off only when the page acts in a frame callback, for one frame. The architect's [probe](../../search-view-window-1/probes/refused-read.browser.test.ts.txt), run again at the head, gives the 118 lines of his record in each engine.

## What the page sees of a read

Nothing that I found, as property 6 now says (_V_ and _P_). A `resize`, a docking and a refused docking leave the focus, the selection in the field with its direction, the selection in the results, an open `auto` popover and the page's scroll position as they were. None of them gives the window a focus, selection, scroll, toggle or transition event from the read. After an opening in a `beforetoggle` listener, <kbd>Escape</kbd>, a click on the scrim and `close()` each close the view, fire one `close` and return the focus.

With the pointer over an open popover, a refused docking comes with pointer and mouse events. The page's other popover, which opens under the pointer, gives them: in WebKit they are the same with `main`'s source, which reads nothing.

## What the earlier rechecks accepted

The changed read still holds it. Each earlier probe was run again in the three engines and compared with the second recheck's record, line by line:

| Probe | Result |
| --- | --- |
| The first recheck's: 1740 cases of a CSS `zoom`, 28 of a bar that the page moves, and the page's styles | The same lines. No case has a fault |
| The architect's `page-styles`, 130 lines | The same lines. One line in Firefox has `blur` and `close` in the other order, which varies from run to run at both heads |
| The second recheck's _F_ to _J_, _K_ and _L_ | The lines of proof-8 no longer throw and are on the bar, or whole in the window. In Firefox, the view that was 1484px above the window is at 0. The others are the same |

The merge `df989747e` has the same tree as git's own merge of its parents, and changes nothing in `packages/`.

## Findings

### proof-9: no row fails when the measured element stays in the top layer after a read, without a box

**Tier C.** A missing row, and no fault in the source. **For the architect,** who decides whether #770 takes the witness, and then for the implementer. It doesn't block #779.

- **Contract.** #770's witness _In a surface that opens later_ says that its row _"fails when the measured element stays in the top layer between reads"_. The plan says that the row _"keeps the popover from being left shown"_.
- **Current behavior.** With M8, a read ends by taking the element's box away and doesn't hide the popover. The element then stays in the top layer from the first read on. All 176 rows pass, in the three engines. The row opens its view once, and the fault needs an element that an earlier opening left shown. K fails because it shows the popover before the page's dialog opens.
- **Why it is a problem.** M8 breaks property 6 in an ordinary page. The bar and the view are in a dialog of the page that closes and opens again. From the second time on, the view is 212 to 288px off its bar's centre in Firefox and WebKit, and at the window's top left corner in Chromium, until it closes. A later change of the read can bring this fault with every row passing.
- **What limits it.** The head has the view on its bar each time, with a modal dialog and with a popover of the page, in the three engines. When a read ends with neither `hidePopover()` nor the box taken away, a row fails in Chromium and Firefox, as the implementer's record says.
- **Evidence.** M8 in the [mutations](checks/recheck-3-mutations.txt), and [probe _Q_](probes/recheck-3-surfaces.browser.test.ts.txt) at the head and with M8, in the [readings](checks/recheck-3-probes.txt).
- **Required property.** A row fails when the element stays in the top layer after a read, in whatever way. Or the record says that the row holds only an element that is shown before the surface opens.

## Mutations

**Repeated in the three engines,** over the 176 rows of the window file and the view's spec file, as the number that fail ([runner](probes/run-recheck-3-mutations.sh.txt), [output](checks/recheck-3-mutations.txt)):

| Mutation of `src/search` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 0 | 0 | 0 |
| B4: as at `234d0e9b5` | 5 | 5 | 5 |
| C1: the refusal isn't passed over | 5 | 5 | 5 |
| L: a refused read is left to the next frames | 3 | 3 | 3 |
| D1: a refused element gets no box | 3 | 3 | 3 |
| D2: a box in the dialog, and not a popover | 5 | 5 | 5 |
| K: the popover is kept shown | 1 | 1 | 1 |
| P2: an `auto` popover | 1 | 1 | 1 |
| M7: the box is kept between reads, in the dialog | 2 | **0** | **0** |
| M8: the popover is left shown after a read, without a box | **0** | **0** | **0** |
| P3: a removed view is read | 1 | 1 | 1 |
| P4: a view without a box is read | 1 | 1 | 1 |
| R4: one later read, in the next frame alone | 1 | 1 | 1 |
| R6: no later read at an opening or a docking | 4 | 4 | 4 |
| R7: no read at once at a docking | 2 | 2 | 2 |
| R8: no read at once at an opening | 3 | 3 | 3 |

- **M7 isn't a finding.** The two rows that fail in Chromium read the fault itself, a place from before the page scrolled. They pass in Firefox and WebKit because the place is right there with M7, so nothing is wrong there for a row to catch. #770 places this fault in Chromium, and names WebKit as an engine where a kept box passes. Why Firefox renews this box wasn't read.
- **M8** is proof-9.

**Read from the implementer's record:** _the element keeps its box between reads_, which keeps it in the top layer too, with 1, 1 and 0. His [record](../../search-view-window-1/checks/second-recheck-witnesses.txt) has the same counts as mine for each mutation that we share. The mutations whose lines didn't change since `234d0e9b5`, R1, R9, M6, M12, M13 and P5 to P7, stand from the second recheck.

## The report and the pull request's description

Both say what the branch does. These agree with my runs or with CI: 58 rows, five that fail at `234d0e9b5`, 701 passing rows (my 861, less 159 of `axe` and 1 of `traits-baseline`), and 334 and 113 bytes in the pull request's size comment. The status sentence of `RD-113`'s sixth amendment names #779. The description still says that this recheck is owed.

## Scope

- **Read:** the diff from `234d0e9b5`, the merge, #770 r6, #799 r0, `RD-113`, the plan, the report and the readings that they cite.
- **Ran, in slot d:** the affected files unmutated in Chromium, 9 files and 861 rows, which pass. Then the mutations and the probes in the three engines, one at a time. The first Firefox run of _T_ to _V_ and the two runs after it stopped while other sessions had the machine at a load of 124. They gave no reading, and each was repeated at a load below 24.
- **CI:** `verify` run `49791150266` on `5e688278d` succeeds. The affected files pass in its `chromium`, `firefox` and `webkit` jobs, but for `axe`, whose rows run in Chromium alone ([extract](checks/recheck-3-ci.txt)). It merged the head into `a1a4504b2`. `origin/main` is now at `6cda2cc2c`, which changes no file of `search`.
- **Baselines:** no proposal exists and no image changed, so the `baselines` pass has nothing to inspect.
- **Not covered:**
  - Safari, the browser's page zoom and pinch zoom, and classic scrollbars in Chromium and Firefox;
  - a composition in the field, such as an input method's, during a read;
  - the cost in time of the reads;
  - a vertical writing mode, as in the second recheck;
  - a bar in a popover that itself opens or closes at that moment. The view then has no anchor, which the JSDoc says isn't supported, and it is off its bar at `main` too.

## Next

#779 can go on to merging by the coordinator. proof-9 goes to the architect.
