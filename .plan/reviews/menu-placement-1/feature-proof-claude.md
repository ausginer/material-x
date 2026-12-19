# Where mx-menu and the select's menu open: feature proof

The reviewer's feature proof of pull request #805. It reads branch `material-x/menu-placement-1` at **`ddce63a756bff89d9935077fc8c92f676c5bf9be`** against #365 r7, #768 r4, #769 r1, #775 r3 and #776 r2, with [`repo:RD-178`](../../decisions/RD-178.md) and [`repo:RD-180`](../../decisions/RD-180.md) at `f622d12f0`, and the unit's [plan](../../menu-placement-1/menu-placement-plan.md) and [report](../../menu-placement-1/menu-placement-report.md).

**Verdict: not accepted at this head, for one finding of tier A.** #365, #768, #769 and #776 are met. #775 isn't met whole: its rows pass, but `RD-178` property 3, which it names, doesn't hold when the room grows while the menu is open.

- **proof-1, tier A, blocks:** the select's menu goes past the page's `--md-select-menu-max-block-size` when the room below it grows while it is open. It kept the bound before the unit. For the architect, whose ruling accepted the reason, and then the implementer.
- **proof-2, tier B, doesn't block:** no row reads the third place of `RD-178` property 2. For the implementer.
- **proof-3, tier C, doesn't block:** the report understates which rows of the select fail in WebKit without the largest height. For the implementer.

## The five findings

| Finding | Result | What it rests on |
| --- | --- | --- |
| #365 | Met | Its rows pass 20 times in a row in WebKit, and fail there on the old stylesheets, except the `ArrowDown` with the pointer away, which #365 says passes on some runs. The limits and their paragraph are gone |
| #768 | Met | The rows fail on the old stylesheets where #768 says so: 10 of the menu's 10 in each engine, and 8, 6 and 6 of the select's 8 in Chromium, Firefox and WebKit. Both pages say what it asks for |
| #769 | Met | The two rows fail on the old stylesheets in Chromium and WebKit. Firefox's rows pass in CI. Both pages say the limit |
| #775 | Not whole | The rows and property 1 hold, and so does the page. `RD-178` property 3 doesn't (proof-1) |
| #776 | Met | The two rows fail on the old stylesheets in the three engines. The page says what it asks for |

**The scroll position in WebKit holds.** I read it on 90 combinations of element, place, direction, key or set position, and pointer, 4 runs each ([readings](checks/webkit-position.txt)). The largest loss is 1px. It occurs only where no side has room for three items, and the last item is whole in each run there. With the room below at 135.5px nothing is lost. Without the 1px bound in one sheet, that element's row fails in WebKit, and only that row.

**The places hold when a menu opens.** 300 random places, in each engine, give the place, the width, the height and the cut labels that the two decisions ask for, with no exception ([readings](checks/places.txt)). With the old stylesheets, 144 of the 300 differ in Chromium.

**The menu's page is right about a menu beside its button.** With `position-area: right span-bottom` and a label wider than the window, the menu starts at the button's edge with `max-inline-size: 100%`, and covers the button without it, in the three engines ([readings](checks/inline-end.txt)).

## Scope

- **`verify`:** run [49838860130](https://github.com/ausginer/material-x/actions/runs/49838860130) is a full run on the head and passes. It tested the head merged into `df988287b`, so it includes #779. The affected files pass in its `firefox` and `webkit` jobs: the files of `tests/menu/` and `tests/select/`, and those of the chip, the split button, the tooltip, `hidden`, reduced motion and the private properties. The files that skip an engine whole are `axe` in both and `forced-colors.spec` in WebKit.
- **Run in Chromium, unmutated:** the same files, `axe` and `forced-colors.spec`: 18 files, 1631 passed, 4 skipped.
- **Run in slot c, one engine at a time,** the source restored after each changed run:
  - the page's bound while the room changes, in three states of the source ([probe](probes/bound-and-room.browser.test.ts.txt), [readings](checks/bound-and-room.txt));
  - the random places ([probe](probes/places.browser.test.ts.txt)) and the position in WebKit ([probe](probes/webkit-position.browser.test.ts.txt)).
- **Mutations repeated in the three engines** ([readings](checks/mutations.txt)): the old stylesheets; the logical base place; the right-to-left place; `max-content`; the largest width, removed and moved to `--fit`; for each element the largest height, its three items and its 1px; the page's bound; `--fit`, `--fit flip-inline` and each flip; `--fit` at the sixth place; the `0px` of `anchor-size()`.
  - Five are caught in some engines only, and the contract says why. The two of the direction pass in Firefox, which misplaces both. `--fit` at the sixth place fails in Chromium alone, and the 1px of each sheet in WebKit alone.
  - One mutation survives in each engine: no `flip-inline` (proof-2).
- **Read from the implementer's record and not repeated:** the 20px of the largest width, which no row reads.
- **Baselines: none to inspect.** There is no proposal, and the visual rows pass in CI's Chromium with the images as they are.
- **Not covered:**
  - Safari, as asked, and touch, a pinch zoom, a vertical writing mode, and an anchor partly outside the window;
  - a wheel in WebKit, which the test commands don't have. I set the position with the pointer on an item instead;
  - a classic scrollbar in Firefox and WebKit;
  - the report's sizes, which I didn't build again.

**#806 conflicts with this branch** in `tests/menu/menu.browser.test.ts` and `tests/select/select.browser.test.ts`, by a trial merge of the two heads. The second of the two to merge has to resolve it.

## Findings

### The select's menu goes past the page's bound when the room grows: proof-1, tier A

- **Finding:** a select that opens where no side has room for three options, and then gets more room below, shows a menu higher than its `--md-select-menu-max-block-size`.
- **Current behaviour:** there the menu is in the menu's own `--fit`, whose largest height is `100%`. The select has no bound of its own in that place any more. The browser keeps the place while the menu fits it, and a menu in `--fit` always fits. So the menu grows with the room.
- **Contract:** `RD-178` property 3: _"A select whose `--md-select-menu-max-block-size` is smaller than three options is no higher than that bound."_ The select's published documentation says of it: _"Bounds the menu's block size below the space available."_.
- **Why it is a problem:** a page that bounds its menu gets one as high as the window after the window grows, as when it is resized with the menu open. Before the unit, the menu went back to its bound. The stylesheet's comment, the report and the plan's ruling all say that `--fit` needs no bound. That holds when the menu opens, and not after.
- **Evidence** ([readings](checks/bound-and-room.txt)), 60 options, with the menu open throughout:

  | What changes | Bound | Head | Before the unit |
  | --- | --- | --- | --- |
  | The window grows from 1280x200 to 1280x720 | 120px | 604px in the three engines | 120px in the three engines |
  | The same | 200px | 604px in the three engines | 200px in the three engines |
  | The page scrolls by 95px in a 1280x250 window | 150px | 189px in WebKit. Chromium and Firefox keep the 94px of the opening | 150px in WebKit |

  With the fallback list and the bounded `--fit` of the plan's own [patch](../../menu-placement-1/probes/placement.patch.txt) in the select's sheet, each of these menus is at its bound or lower, and the rows of both files pass in the three engines. No row reads a bound in that place: the unit's row for property 3 has room below.

- **Required property:** in Chromium, Firefox and WebKit, the select's menu is no higher than the page's bound in each place that it can be in, also after the room changes while it is open. A row reads it, and fails at `ddce63a75`.

### No row reads that a menu near the inline end opens below first: proof-2, tier B

- **Finding:** with `flip-inline` removed from the menu's fallbacks, every row of `tests/menu/menu.browser.test.ts` and `tests/select/select.browser.test.ts` passes in the three engines.
- **Current behaviour:** the program is right at the head. Without the entry, a menu 4px from the window's inline end with room both above and below opens above its anchor, and not below. The rows near the inline end have their anchor 40px from the window's top, where only below has room, and `--fit flip-inline` gives the same place there.
- **Why it is a problem:** `RD-178` property 2 orders the places, _"below, at the inline end; above, at the inline end"_, and nothing would show that the order is lost. The report says that _"each rule, removed or replaced alone, fails rows of its own in Chromium"_, and its record has no run without a flip.
- **Evidence:** [the mutations](checks/mutations.txt), _No flip-inline_. In [a probe](checks/inline-end.txt) in the three engines, with the anchor 350px from the top of a 1280x720 window and four items, the menu and the select's menu are below at the head and above without the entry, left to right and right to left.
- **Required property:** a row for a menu near the window's inline end, with room both above and below, reads that it opens below. It fails without `flip-inline`.

### The report understates what fails in WebKit without the select's largest height: proof-3, tier C

- **Finding:** the report says that without the select's largest height, in WebKit, _"#365's `End` row alone of the five"_ fails. Four of the five fail.
- **Evidence:** three runs at `ddce63a75` ([readings](checks/mutations.txt)) fail the `End` row, the selected option, the `ArrowDown` with the pointer on an option, and the set position. The unit's [record](../../menu-placement-1/checks/mutations.txt) has _"4 failed, 98 passed, 31 skipped"_ for that run, where a whole run of the file skips 2. So about 29 rows didn't run, and the record doesn't say so.
- **Why it is a problem:** the sentence says that three of #365's witnesses don't see their mechanism removed, and they do.
- **Required property:** the report and its record say what a whole run gives.

## Next

The architect rules on proof-1, because the plan's ruling accepts the select without a `--fit` of its own for a reason that doesn't hold. The implementer then repairs it, with the rows of proof-1 and proof-2 and the text of proof-3. A recheck reads what that changes, and `verify` has to pass on its head.
