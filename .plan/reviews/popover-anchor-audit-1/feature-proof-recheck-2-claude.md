# #773's second recheck: proof-6 to proof-8

The reviewer's second recheck of pull request #773. It reads branch `material-x/popover-anchor-audit-1` at **`a6ab4930bad1ce23e6424b1710125f967bb2da95`**, the change `6e0d58a95..a6ab4930b`, against the [first recheck](feature-proof-recheck-claude.md), [`repo:RD-178`](../../decisions/RD-178.md), #776 r1, #775 r1, #365 r5 and #780 r0. The change is records only, and the source is `e148763e1`'s.

**Verdict: proof-6 to proof-8 are closed, and the unit is accepted at this head.** `RD-178`'s order passes each witness of #775, #776 and #365's property 5 in Chromium, Firefox and WebKit.

**Three findings are new, each tier C and each about a witness in an issue's body.** None changes `RD-178` or needs a commit on this branch. Each is owed before the unit that repairs its issue starts:

- **#775's property 1 describes a row that passes in today's Chromium** (proof-9).
- **#365's new row passes in today's WebKit when it waits for the whole entry** (proof-10).
- **#780's search view row doesn't read <kbd>ArrowDown</kbd> from the field, where the recorded patch leaves the item cut** (proof-11).

**`verify` run [49519340883](https://github.com/ausginer/material-x/actions/runs/49519340883) on `a6ab4930b` passes.** It is the reduced run of a records change: `scope` and `records` ran, and the engines' jobs were skipped. The last full run is [49495083129](https://github.com/ausginer/material-x/actions/runs/49495083129) on `8c8f00802`, whose source is the same.

## Scope

- **Read:** the diff, the four issues with `node .scripts/finding.ts`, the pull request's description, and the code that #780 names in `menu.ts` and `search-view.ts`. The relative links of the two changed documents resolve to their files, and so does each link of the four issues to a file on the branch or on `main`, by a scratch script. I didn't check the anchors by script.
- **Run, in slot h, one engine at a time:**
  - each witness as a row, in the three engines and four states of the source: as shipped, with `RD-178`'s order, with #780's patch, and with both ([probe](probes/recheck-2-witnesses.browser.test.ts.txt), [readings](checks/recheck-2-witnesses.txt));
  - the architect's `focus-reveal` in Firefox, as shipped and with both patches, and his `focus-hold` in WebKit, as shipped ([comparison](checks/recheck-2-reproduction.txt));
  - the time at which #365's row presses its keys, in WebKit ([probe](probes/recheck-2-key-time.browser.test.ts.txt), [readings](checks/recheck-2-key-time.txt)).

  The source was restored after each patched run.

- **Mutations: none.** The change adds no test and no mechanism. None was repeated, and none was read from a record.
- **Baselines: none owed.** The unit draws nothing, and there is no proposal.
- **Not covered:** the architect's `focus-reveal` readings in Chromium and WebKit, and those with `scrollIntoView`, which I read and didn't repeat. Safari.

## Proof-6 to proof-8

| Finding | Closed by |
| --- | --- |
| proof-6 | #776 r1, whose row reads the last item with the list scrolled to its end; #780 r0, which registers Firefox's cut; and the plan's rulings, which don't accept the cut as a limit |
| proof-7 | #775 r1, whose witness names the field's top edge |
| proof-8 | `RD-178`'s corrected reason, which says what the first reading has and cites the first recheck's reading of `mx-menu` |

| Witness | As shipped | With `RD-178`'s order |
| --- | --- | --- |
| #776, 15 items in 1280x720 and 8 items in 740x360 | Fails in the three engines | Passes in the three engines |
| #776, the height of two items | Passes in the three engines | Passes in the three engines |
| #775, the field's top edge 140px from the bottom, and a window 260px high | Fails in Chromium, passes in the two others | Passes in the three engines |

**#780 holds.** The architect's 38 lines in Firefox are identical in my run, as shipped and with both patches. The issue's two rows fail in Firefox alone as shipped, and pass in the three engines with its patch, with `RD-178`'s order and without it. So the plan's _"before or after"_ holds for them. <kbd>Home</kbd> and a typed character, which the issue names as not read, pass in the menu with the patch.

**`focus-hold` holds in substance.** In WebKit as shipped, the position is lost 10 times out of 10 after <kbd>End</kbd> and after 8 <kbd>ArrowDown</kbd>, as #365 says. After 15 and 25 it was lost 10 times out of 10 in my run, and 6 and 3 times in his, so those two counts vary from run to run.

The pull request's description agrees with the records now.

## Findings

### #775's property 1 describes a row that passes in today's Chromium: proof-9, tier C

- **Finding:** #775's property 1 changes the row _"should show at least three options when shrunk"_ to read _"the number of whole options within the window and off the field"_, and says that it fails in Chromium at `e148763e1`. It passes there.
- **Why it is a problem:** the property exists because the row passes today in spite of the fault. The row that it asks for does so too.
- **Evidence:** [the readings](checks/recheck-2-witnesses.txt), shipped, Chromium, 60 options and the field's top at 580: the menu is 2644px high from the window's top, and 14 whole options are within the window and off the field, 13 above it and one below. With `RD-178`'s order there are 13. The text is r0's, and the first recheck missed it. The issue's other rows do fail there.
- **Required property:** the row that property 1 describes fails in Chromium at `e148763e1`, and passes with the repair.

### #365's new row passes in today's WebKit when it waits for the whole entry: proof-10, tier C

- **Finding:** #365's property 5 asks for a row that presses its keys _"once the opening's animations have ended"_, and says that today's WebKit fails both of its readings. Once every animation has ended, today's WebKit passes them.
- **Current behaviour:** in WebKit, after the entry's keyframes end, the menu's `scale` transition starts, and restarts, until about 1.1 seconds after the press. Chromium and Firefox don't start it. WebKit loses a position that the keys give while it runs.
- **Why it is a problem:** the row can pass with no repair. `menu.browser.test.ts`, where the row goes, has `finishEntry`, which finishes those transitions too (#585).
- **Evidence:** [the readings](checks/recheck-2-key-time.txt), WebKit, the middle of the focused item in view 500ms later:

  | The keys are pressed after | Shipped, 8 <kbd>ArrowDown</kbd> | Shipped, <kbd>End</kbd> | `RD-178`'s order, both |
  | --- | --- | --- | --- |
  | The animations listed at first have ended, as in `focus-hold` | 0 of 10 | 0 of 10 | 10 of 10 |
  | Every animation has ended | 10 of 10 | 10 of 10 | 10 of 10 |
  | `finishEntry` | 10 of 10 | 4 of 10 | 10 of 10 |

- **Required property:** the witness says when the keys are pressed, so that today's WebKit fails the row on each run. The body's reading of `mx-menu` says that it was made while the menu's `scale` transition ran.

### #780's search view row doesn't read ArrowDown from the field: proof-11, tier C

- **Finding:** #780's property 2 covers focus that moves to an item _"from another item or from the field"_. Its row reads only the moves between items. In Firefox, the recorded patch passes the row and leaves the item cut when focus comes from the field.
- **Why it is a problem:** a repair like the recorded one passes the witness and doesn't meet the property. The plan says of that patch that it _"holds in the three engines"_.
- **Evidence:** [the readings](checks/recheck-2-witnesses.txt), Firefox, a docked view of 30 items in a 1280x760 window, the results scrolled by 30px: after <kbd>ArrowDown</kbd> in the field, the first item is cut by 30px of its 56px, as shipped and with the patch. Chromium and WebKit show it whole. In `search-view.ts`, the field's own `keydown` listener calls `first.focus()`, so `onKeyFocus`, which the patch uses, doesn't run. The issue lists this path under _Not read_.
- **Required property:** the witness of property 2 reads a move from the field into scrolled results, and fails in Firefox at `e148763e1`.

## Next

The architect amends #775, #365 and #780 for proof-9 to proof-11. The merge doesn't wait for that, but a prompt for a unit that repairs one of them does. `verify` has to pass on the commit that adds this recheck before the pull request is armed.
