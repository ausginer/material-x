# PR #779, a docked search view that stays whole in the window: second recheck

**Files were read at:** `234d0e9b5`, the head of `material-x/search-view-window-1` and of PR #779, in slot d, clean and equal to `origin`. **Change reviewed:** from `c12cc75a8`, which the [first recheck](recheck-claude.md) read, to `234d0e9b5`, the merge of `origin/main` at `cb0f253de` included. Each mutation was reverted after its run.

**Governing records:** #770 r5, with [`repo:RD-113`](../../decisions/RD-113.md) property 6 and its fifth amendment, at `32cb46cfc`. The plan's [_The recheck's findings_](../../search-view-window-1/search-view-window-plan.md#the-rechecks-findings), and the [report](../../search-view-window-1/search-view-window-report.md). #799 r0 for what `showPopover()` refuses.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made, unless it names the record that it comes from.

**Verdict: #779 isn't accepted at `234d0e9b5`.** proof-5, proof-6 and proof-7 are repaired, the merge is right, and `verify` passes. But the repair of proof-5 brings one new fault: `showModal()` throws when the page calls it while another popover opens or closes, and the view then isn't placed (proof-8). In Firefox it can open wholly outside the window, which is the fault that #770 is about.

## The first recheck's findings

| Finding | State | How |
| --- | --- | --- |
| proof-5, the page's effects on the dialog | Repaired | Its four rows pass, and fail with `c12cc75a8`'s source and with a hidden element in place of the popover, in the three engines. My first probe has the header on the bar with each style that had put it off. The architect's probe, run again at the head, has no fault in 120 lines in each engine, under a CSS `zoom` too |
| proof-6, the read at once at an opening | Repaired | The new row fails in the three engines when an opening reads only in the next frames (R8) |
| proof-7, the comment on `max-block-size` | Repaired | It says that two thirds of the window _can_ be rounded down inside `min()`, and names no engine. M13 shows it in Chromium |

The first recheck's grid of 1740 cases of a CSS `zoom` has no fault in any engine, and its 28 cases of a bar that the page moves are on the bar by the second frame.

## The measured element as a popover

**What the page can see: nothing that I found.** In the three engines ([readings](checks/recheck-2-probes.txt), _G_):

- an opening, a `resize` and a docking give the window no `beforetoggle`, `toggle`, focus, scroll or transition event from the element, and a `MutationObserver` on the document sees only the page's own change of `layout`;
- an `auto`, a `manual` and a `hint` popover and an `mx-menu` that are open in the view stay open and on top, and focus stays where it is.

**Where it can fail:**

- **While another popover opens or closes,** it throws. This is proof-8.
- **A removed view, a hidden one, and one in an ancestor with `display: none` or `content-visibility: hidden`** throw nothing (_J_ and _S_).
- **An inert ancestor, an open popover or an open modal dialog of the page around the view** changes nothing (_J_).

## The row for a removed view

The changed row is right. It watches the dialog's `checkVisibility()`, and it fails in the three engines when the listener stays after the removal (M12). The report's reason holds: a read of a removed view now ends at that call, so the former row would have passed. The new row, for a view that the page removes in the task that opened it, fails in the three engines without the guard (P3), which also gives uncaught errors there.

## The merge

`3c8e3fd6c` has the same tree as git's own merge of `32cb46cfc` and `cb0f253de`, so nothing was resolved by hand. Outside the records, the branch changes six files against `cb0f253de`, four in `src/search` and two in `tests/search`. `origin/main` is still at `cb0f253de`, and it is what `verify` merged the head into.

## Findings

### proof-8: opening or docking the view while another popover opens or closes throws, and leaves the view unplaced

**Tier A.** New with the repair of proof-5. **For the architect,** because #770 has no witness for it and the plan's _Design_ 1 chose the popover, and then for the implementer.

- **Contract.** `RD-113` property 6: the docked view is whole in the window, and _"After an opening or a docking, the view is also at the anchor's present place as soon as `showModal()` returns or the attribute is set."_ `search.mdx` says that the page opens the view _"from any other entry point"_.
- **Current behavior.** A browser refuses `showPopover()` during another popover's opening or closing, as #799 says. The view now calls it in each read. The page code runs in such a moment in a `beforetoggle` listener, at the focus that a closing popover returns, and at the focus of an opening popover's `autofocus` element. At each of them, in the three engines:
  - **`showModal()` throws `InvalidStateError`** after the dialog has opened. The view is open and modal, and the page's code after the call doesn't run.
  - **`layout="docked"` on an open view** gives the page an uncaught error.
  - **No later read is started either,** because the throw comes before the two frames are requested. The view is at the stylesheet's fallback, or at the place of its last opening, until the next `resize` event.

| Opened while another popover opens or closes | Head | `c12cc75a8` | `main` |
| --- | --- | --- | --- |
| Any opening | throws | doesn't throw | doesn't throw |
| The first opening, the bar scrolled out above, Firefox | the view is 1484px above the window | whole, at 0 | 1484px above the window |
| Opened again after the page scrolled by 250px, the three engines | the header is 250px below its bar | on its bar | on its bar |
| The page then scrolls by 120px under a first opening, the three engines | the view moves with the page | stays in place | moves with the page |

- **Why it is a problem.** The second line is #770's first case again: the scrim covers the page, focus is in the field, and no search is on the screen. An ordinary page can reach it. With `mx-menu`, whose documentation names `beforetoggle`, it happens when the page opens the view as the menu closes, and when <kbd>Escape</kbd> in the menu returns focus to a field that opens the view at focus.
- **What limits it.** A menu item's `click`, a popover's `toggle`, and a button in an `mx-tooltip`, with the pointer or with <kbd>Enter</kbd>, don't throw, and the view is on its bar. The documented snippets don't reach the fault.
- **Evidence.** [Probe](probes/recheck-2-probe.browser.test.ts.txt), test F, for the moments at the head, at `c12cc75a8` and at `main`, in the three engines. [Probe L](probes/recheck-2-window.browser.test.ts.txt) for the bar scrolled out above, and [probe K](probes/recheck-2-entry.browser.test.ts.txt) for the package's own components. [Readings](checks/recheck-2-probes.txt) of all.
- **Required property.** Opening or docking the view while another popover opens or closes throws nothing, and property 6 holds for that view as for any other. Or the decision names the limit and what the view then does.

## Mutations

**Repeated in the three engines,** over the 169 rows of the window file and the view's spec file, as the number that fail ([runner](probes/run-recheck-2-mutations.sh.txt), [output](checks/recheck-2-mutations.txt)):

| Mutation of `src/search` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 0 | 0 | 0 |
| B3: as at `c12cc75a8` | 4 | 4 | 4 |
| P1: a hidden element, and not a popover | 4 | 4 | 4 |
| P2: an `auto` popover | **0** | **0** | **0** |
| P3: a removed view is read | 1 | 1 | 1 |
| P4: a view without a box is read | 1 | 1 | 1 |
| P5: the browser's insets of a popover are kept | 2 | 2 | 2 |
| P6: the browser's margin of a popover is kept | **0** | **0** | **0** |
| P7: the browser's padding and border of a popover are kept | 29 | 34 | 28 |
| M7: the element keeps its box between reads | 1 | 1 | 0 |
| R1: the lengths not divided by the zoom | 3 | 3 | 3 |
| R4: one later read, in the next frame alone | 1 | 1 | 1 |
| R6: no later read at an opening or a docking | 2 | 2 | 2 |
| R7: no read at once at a docking | 1 | 1 | 1 |
| R8: no read at once at an opening | 1 | 1 | 1 |
| R9: no listener for the resize | 5 | 6 | 5 |
| M6: `showModal()` on an open view reads | 1 | 1 | 1 |
| M12: the listener stays after a removal | 1 | 1 | 1 |
| M13: the division inside `min()` | 2 | 0 | 0 |

- **P2 isn't equivalent, and no row fails.** An `auto` popover closes the page's open menu in the view at each `resize`, in the three engines (_G with mutation P2_). The source is right, and neither `RD-113` nor #770 names the property, so this isn't a finding. The architect can add a witness when he rules on proof-8.
- **P6 is equivalent here.** The browser's margin is `auto`, which is 0 for a box with one inset on each axis.
- **M7 passes in WebKit,** as #770 and the row's comment say. **M13** is a matter of the comment alone, as proof-7 said.

**Read from the implementer's record alone:** none. His [record](../../search-view-window-1/checks/recheck-witnesses.txt) has the same counts for each mutation that we share.

## The report and the pull request's description

Both say what the branch does. These agree with my runs or with CI: 51 rows, four that fail at `c12cc75a8`, one for the read at once, 694 passing rows (my 854, less 159 of `axe` and 1 of `traits-baseline`), and 322 and 156 bytes in the pull request's size comment. The status sentence of `RD-113`'s fifth amendment names #779. One limit: the description's _"now always whole in the window, wherever its bar is"_ doesn't hold for proof-8.

## Scope

- **Read:** the diff from `c12cc75a8`, the merge, #770 r5, #799 r0, `RD-113`, the plan, the report and the readings that they cite.
- **Ran, in slot d:** the affected files unmutated in Chromium, 9 files and 854 rows, which pass. Then the mutations and the probes in the three engines, one at a time. Other sessions were open on the machine.
- **CI:** `verify` run `49740858609` on `234d0e9b5` succeeds. The affected files pass in its `chromium`, `firefox` and `webkit` jobs, but for `axe`, whose rows run in Chromium alone ([extract](checks/recheck-2-ci.txt)).
- **Baselines:** no proposal exists and no image changed, so the `baselines` pass has nothing to inspect.
- **Not covered:**
  - Safari, the browser's page zoom and pinch zoom, and classic scrollbars in Chromium and Firefox;
  - whether a screen reader says anything at a read;
  - the cost in time of the reads;
  - a vertical writing mode, which property 6 doesn't name. A docked view is off its bar there at `main`, and differently with this unit, at `c12cc75a8` already.

## Next

proof-8 goes to the architect, for the ruling and a witness in #770, and then to the implementer. A recheck then covers what changed.
