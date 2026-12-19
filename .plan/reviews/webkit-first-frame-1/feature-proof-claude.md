# Feature proof: a closed menu, select, tooltip or search view doesn't hold back WebKit's first frame

- **Reviewed:** `c939bb0f003c2d0fabc6ea256b93b79ad2735e5f`, on `material-x/webkit-first-frame-1` (#866), from `0372eddc7`.
- **Contract:** #858 r0. Its body names no decision. `repo:RD-78`, `repo:RD-148` property 3 and `repo:RD-62` were read as the plan cites them.
- **Plan and record:** [`webkit-first-frame-plan.md`](../../webkit-first-frame-1/webkit-first-frame-plan.md), with its probes and checks.
- **Verdict: not accepted at this head.** The code meets properties 1 and 2 in every reading below, and every mutation that removes a mechanism is caught where the engine shows it. One finding, `reviewer-1`, tier B, returns to the implementer: the rows of property 1 after the element's script can't fail on the old sheets, and the record and the description state a narrower hold than WebKit's. `verify` passed on the head.

## What was read

| Required property | Reading |
| --- | --- |
| 1, before the element's script | Met. In WebKit, the rows of the menu, the select, the plain and the rich tooltip and the docked search view fail with the six sheets of `origin/main`, and pass at the head. The full-screen search view's row passes on both, as the finding says. |
| 1, after the element's script | Met by the code, and not witnessed: `reviewer-1`. A probe with the menu's own sheet, adopted while the document parses, holds the frame with the old sheet and draws at once with the new one ([readings](checks/during-parse.txt)). |
| 2, the place, size and motion of opening and closing | Met. The existing placement and motion rows pass unchanged in Chromium, and no existing test file changes. The five rows of `closing-place.browser.test.ts` read a flipped menu, a select's menu as wide as its field, a flipped plain and rich tooltip, and a menu whose page sets `position-try-fallbacks: none`, in every frame of their closing. |
| 2, `repo:RD-78` | Met. The page's `position-try-fallbacks: none` stands over the menu's own while it is open and while it closes; M4 shows that the row would see an animation's value standing over it. |
| 3, FN3 in WebKit with scripts disabled | Not owed at this head. #857 is open, and the body gives the change to the pull request that merges second. |

- **The unmutated pass** ([readings](checks/unmutated.txt)). Chromium ran locally: the 22 affected files, `tests/first-paint`, `tests/closing-place` and the files of `tests/menu`, `tests/select`, `tests/tooltip` and `tests/search` other than the visual ones, gave 1034 passed and 7 skipped. Firefox and WebKit: `verify`'s run [50493198971](https://github.com/ausginer/material-x/actions/runs/50493198971) on the head passed, and the 22 affected files pass in its `firefox` and `webkit` jobs, where `closing-place` skips by its condition. As a control for the mutations, the two new files also ran locally in each: 12 passed, and `closing-place` skips, because `CSS.supports('overlay', 'auto')` is false there.
- **A closing popover in Firefox and WebKit** has no drawn frame: `closing-place` with its condition removed reads 0 frames for each of its five elements in both ([probe](probes/closing-frames.browser.test.ts.txt), [readings](checks/closing-frames.txt)). The plan read this in WebKit only. So the rows' condition is sound, and the toggle's animation has nothing to hold there.
- **The search view** reads its place only after `showModal()` has set `open` (`search-view.ts`, `showModal()` and `readPlace()`), so `.host[open] .anchor` matches whenever a read happens. The existing rows of the docked view's place pass.
- **Reduced motion:** `vite-custom-element-assets`' `css/motion.ts` leaves an `infinite` animation alone, and `settleAnimations` passes over an animation whose iterations are `Infinity` (`tests/browser.ts`), as the plan says.
- **The description of #866** agrees with the readings, except the sentence of `reviewer-1`.
- **Baselines:** the `baselines` run [50493198802](https://github.com/ausginer/material-x/actions/runs/50493198802) on the head recorded no added or changed image. Its `propose` step found an empty list and opened nothing, so there is no proposal and no image to inspect. The `baselines` pass wasn't launched.
- **Not covered:** Safari itself, and visual, which is CI's.

## Mutations

Each mutation was applied to the head's file and restored after its run ([readings](checks/mutations.txt)). M1 to M4 are the implementer's, and M5 to M7 are this review's.

| Mutation | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| M1, the six sheets of `origin/main` | `first-paint` | Survives | Survives | 5 fail, before the script |
| M2, the menu's hold animation removed | `closing-place` | 2: the menu and the select | not drawn | not drawn |
| M3, the tooltips' hold animation removed | `closing-place` | 2: both tooltips | not drawn | not drawn |
| M4, the menu's keyframes set its fallbacks | `closing-place` | 1: `position-try-fallbacks: none` | not drawn | not drawn |
| M5, the select's `--_menu-min-inline-size` removed | `closing-place`, `select.browser` | 2 | 1 | 1 |
| M6, the menu's toggle never on while open | `tests/menu`, `select.browser`, `closing-place` | 30 and 2 | 30 | 30 |
| M7, the tooltips' toggle never on while open | `tests/tooltip`, `closing-place` | 9 and 2 | 4 | 8 |

- **M1 survives in Chromium and Firefox** because they draw the page at once with the old sheets, as the finding says.
- **M2 to M4 change only the closing state,** which Firefox and WebKit don't draw, and `closing-place` skips there. They ran in Chromium. _Not drawn_ is that reading, not a run.
- **In Firefox and WebKit,** M5 ran `select.browser` alone, and its row _"should be at least as wide as the field"_ fails. M6 ran `menu.browser` and `select.browser`, and M7 ran `tooltip.spec` and `rich-tooltip.spec`.
- **M7 fails 4 rows in Firefox and 8 in WebKit** because the right-to-left rows of T6 and T7 are `it.fails` in Firefox (`isMisplacedByFirefox`), before this unit.

## Findings

### `reviewer-1` (tier B): the rows after the element's script can't fail on the old sheets

- **Finding:** property 1 holds _"before the element's script has run and after"_. The six rows after the script pass with the six sheets of `origin/main` in WebKit (M1), so they witness nothing of the repair. A case after the script that does hold the frame on the old sheets exists, and no row reads it.
- **Current behavior / contract:** each row after the script defines the element in a module and inserts the element and the text after the parse. The plan's reading 2 says _"material-x's script always runs after the parse, so a defined element never brings the hold back"_, and the description says _"WebKit holds the frame only for what the parser reads"_. But an element whose shadow root adopts the menu's sheet while the document parses holds the frame: a classic script that defines it in the head, or after the element, gives no first contentful paint in 1.5 s with the old sheet, and 7 to 13 ms with the new one. A classic bundle, or an `async` module that arrives before the parse ends, runs the element's script there.
- **Why it is a problem:** a row that passes on the defect isn't a witness, and the record and the description tell the next reader that the case after the script can't hold, which a reading contradicts.
- **Evidence:** M1 in [mutations.txt](checks/mutations.txt): 7 rows pass in WebKit, the six after the script among them. [during-parse.txt](checks/during-parse.txt), with its [probe](probes/during-parse.ts.txt): the menu's sheet as written, adopted by an element that a classic script defines while the document parses, in WebKit 27.2.
- **Required property:** a row of property 1 after the element's script fails in WebKit with the six sheets of `origin/main` and passes at the head. The plan's reading 2 and the description of #866 state no case of the hold narrower than the readings show.
- **Route:** the implementer. Where the implementer holds that property 1's witness owes no failing row after the script, the architect rules on the body's witness.

## Observations

None of these breaks a required property.

- **The six rows before the script are the witness.** They serialize each element's adopted sheets as the engine under test reads them, so a mutation of a sheet reaches the page, as M1 shows.
- **The 7 rows that Chromium skips** in the affected files are outside the two new files, which run all 17 rows there.
