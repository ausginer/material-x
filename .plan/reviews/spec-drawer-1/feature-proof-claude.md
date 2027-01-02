# The side sheet with the page tree, and the page's movement to a section: feature proof

By the reviewer on 2027-01-02, for #1396 and #1358. **Read at `dd1dae8d6`,** base `main` at `3c035d8d1`, against [`repo:RD-294`](../../decisions/RD-294.md) with its first three amendments and the [plan](../../spec-drawer-1/spec-drawer-plan.md) with witnesses 1 to 19.

**Not accepted at `dd1dae8d6`.** Two findings block: `feature-1`, a row that fails in WebKit, and `feature-2`, a jump to the place and back in WebKit. Everything else that property 1 to 9 ask for holds in the three engines. Step 8 of the plan, Back in the column, came after this commit. It isn't judged here, and needs a recheck with the two repairs.

## Findings

### A row of the movement fails in WebKit (`feature-1`, tier B, blocks)

- **Current behavior.** In `tree-sheet.node.test.ts`, _should lead to the start of … by the current page's link and by the round button alone_ fails for a component page in WebKit, in 5 of 6 runs without a mutation. It fails at the press on the round button: `expected 1 to be greater than 1`, because the page doesn't move.
- **Why.** The row opens the sheet, then refuses the sheet's module and reloads. WebKit doesn't ask for the module again after the reload, so the refusal never happens, and the button opens the sheet, as it should. Read in 7 of 8 loads of a component page. With no opening before the reload, the button leads to the start in 12 of 12.
- **Why it is a problem.** The page is right and the row is wrong. The merge queue runs this row in WebKit, and `verify` on the pull request doesn't. The implementer's run passed, so the row can pass by chance.
- **Evidence.** [readings](checks/readings.txt), _p5_, and the [probe](probes/p5.ts.txt).
- **Required property.** The row reads the round button without the sheet in each engine, whatever the browser has kept from an earlier load.

### In WebKit, a second press during a movement shows the place first (`feature-2`, tier A, blocks)

- **Contract.** Property 9: _"No frame shows the place before the movement"_, _"Another press on a link starts a new movement from where the page is"_, and the movement is _"the same in each browser"_.
- **Current behavior.** In WebKit, when a second press on a section's link comes up to about 200 ms after the first, the page is at the section, goes back by 660 to 870px, and moves there again. A double-click on one link is enough: from the top of Buttons to _Specs_, the places were 0, **2748**, 2084, 2413, 2624, 2730, 2748.
- **How often.** In 3 of 8 double-clicks. With two presses by script, in 5 of 8 at 60 ms, 2 of 8 at 120 ms, 1 of 8 at 200 ms, and none from 300 ms on. An earlier run had 6 of 8 at 120 ms. Chromium and Firefox never did it. A press alone, and a press after the first movement has ended, are right in the three engines.
- **Evidence.** [readings](checks/readings.txt), _p3 and p4_. The places are read after each frame, as the unit's rows read them.
- **No row reads it.** The plan has no witness for a second press, although property 9 has a sentence on it. That is a gap of the plan too.
- **Limit.** This is Playwright's WebKit on Linux, on a busy machine. Safari wasn't read.
- **Required property.** A second press gives what the first one gives: from the press on, the page only gets nearer to the new place, in each engine.

### A comment promises more of the browser than it does (`feature-3`, tier C)

- **Current text,** `movement.ts` line 31: _"The browser adds the step to the history, keeps the place of the press for Back and sets the place from which Tab goes on."_
- **Why it is a problem.** `tree-sheet.ts` line 30 says that a browser keeps the place only when the step's address has no fragment, and that the link's own fragment adds no step. `to-top.ts`, which this unit removes, had that condition at its caller. `moveTo` is exported, and two of its three callers don't meet the condition.
- **Required property.** The reader of `moveTo` learns what Back needs, or `moveTo` needs nothing of its caller. Step 8 changes this code anyway.

## Findings on the plan, for the architect

- **`plan-1`, tier B: property 9's second press has no witness,** as `feature-2` says.
- **`plan-2`, tier C: _"a key stops it"_ is wider than its reason.** The reason is the reader's own scroll, and witness 17 says _"a key that scrolls"_. Each key stops the movement now, Shift too. Enter pressed twice on a section's link leaves the page 1,100 to 1,800px short of the heading, in the three engines. Without the movement, the page was at the heading after the first press.
- **`plan-3`, tier C: no property says what Back does while the sheet is open.** When the step before is on the same page, the page goes to that step's place behind the open sheet, and the sheet stays open and locked, in the three engines. Closing it then works, and the reader is at the earlier place. In Chromium, a page that comes back from the back/forward cache after a link of the sheet to another page has the sheet open. A page that is loaded again has it closed. Android's Back wasn't read.

## What holds

| Subject | Reading, in the three engines unless it says otherwise |
| --- | --- |
| Name and tree | A dialog named _Pages_ or _Components_, with a heading, the button _Close_ and the navigation landmark with the filter and the groups |
| Focus | On _Close_ at the opening, by mouse, Enter and Space. Back on the control that opened it after Escape and after _Close_. Tab goes from _Close_ to the filter and the list |
| Place | The page doesn't move behind the sheet: wheel, End, and in Chromium a finger on the scrim and past the list's end |
| Back during the movement | After 20, 150 and 400 ms, in the sheet, in the column and on a component page: at the place of the press, 9 of 9 in each engine. These pages were opened without a fragment in the column |
| Wheel, finger and key during it | Each stops it where the page is, and the page is then the reader's. The finger was read in Chromium alone. My real turns of the wheel reached Chromium only after the movement had ended, so there the unit's row, which sends the event in the page, is the reading |
| Time | At most about 500 ms in Chromium and Firefox, near and far. WebKit drew few frames here, and took 0.3 to 1 s on the busy machine |
| Reduced motion | One jump, in the sheet and in the column |
| Without the script | At 320, 360 and 839px both controls are shown, and a section's link jumps to its heading. At 840px neither control is shown |
| Widths | At 320 and 360px, 48px of the page stays beside the sheet. At 839px the sheet is 320px wide. At 840 and 1280px there is no control and the column is as before. The spec page is never wider than its window |
| Light and dark | The sheet, the control at the top and the round button, on both kinds of page at the five widths, looked at in Chromium. No fault |
| A turned phone | With the sheet open, 390×844 to 844×390 closes it and puts the tree in its column |

## Where it meets #1349

The two branches merge without a conflict (`git merge-tree`, `e8b4943d1` with `6af81cb45`). Two things are left for the second of them.

- **ET3** presses the tree's control and expects the disclosure to be open, for both lists, `.component-tree` and `.spec-tree`. The press now opens the sheet.
- **The list in the sheet is wider than its area at 320px with every text at 200%:** by 21px on the spec page and 15px on the component page. _Bidirectionality & RTL_, _Advanced customizations_, _manifest.json_ and _Communication_ with its count don't fit. In the sheet the list has 224px, and in place it has 272px, so #1349's rows don't show it. At 240px, and with the root's font size at 200%, all fits. The plan already gives the sheet to the second unit under `RD-292`, so this isn't a finding on this one.

Both also change `spec.styles.css`, `components.styles.css` and `spec-page.node.test.ts`, in different places.

## What ran

| Rows | Engine | Result |
| --- | --- | --- |
| `tree-sheet`, `spec-page`, `components`, `snapshot` and the gates, on a fresh build | Chromium | 572 of 572 pass |
| `tree-sheet`, `spec-page`, `components` and `snapshot`, on the same build | Firefox | 561 pass and 2 fail |
| The same | WebKit | 560 pass and 3 fail |

The 2 that fail in both read the output of builds that the site refuses, which these runs left out. They pass in Chromium. The third in WebKit is `feature-1`. `verify` passed on `480beb2d0` with its tests in Chromium (run 53239916422), and only records changed after it.

**Mutations repeated in the three engines** ([record](checks/mutations.txt)), by the implementer's numbers: 1a, 1b, 2a, 2b, 3, 5a, 6a, 6c with 11, 12, 7, 8, 10a, 13a (the jump of before), 13b, 13c, 13e, 14, 15, 16, 17a, 17b, 18, and the two on a reload. They were made in the built files. Each required property's own mutation is caught in each engine. Where engines differ, a record says why:

- **6c with 11:** the press on another section's link fails in Chromium alone, as R5 says.
- **13e,** the time counted from the press, passes in WebKit. The code says that a frame's time _can_ be earlier, and WebKit didn't show it.
- **The two on a reload** each concern one engine, as the comment of `section-bar.ts` says.

**Three of my own:** the mode of the browser's restoration not reset, and the place not kept while the reader scrolls, are caught in each engine. The opener not focused before the opening passes in each, because the code is there for Safari, which no run here reads.

**Read from the implementer's Chromium record:** 2c, 4, 5b, 10b, the second 11 and 13d.

**The comments pass** read `3c035d8d1` to `dd1dae8d6` and gave one finding, which I confirmed in the code and report as `feature-3`. It read whole: `ComponentTree.astro`, `components-entry.ts`, `section-bar.ts`, `[...address].astro`, `PageTree.astro`, `SpecTree.astro`, `TreeButton.astro`, `movement.ts`, `opens-elsewhere.ts`, `page-start.ts`, `spec-entry.ts`, `tree-controls.ts`, `tree-sheet.ts`, `show-current-page.ts`, `section-mark.ts`, `tree-sheet.node.test.ts`, `open-with-images.ts`, and `to-top.ts` at the base. It read in part: `[name].astro`, both style sheets, `components.node.test.ts` and `spec-page.node.test.ts`. Its growth report:

```
packages/site/src/components/section-bar.ts | setUpSectionBar | 465 -> 548 words (+83) | growths in a row on main before it: 1, from 430 words
```

That JSDoc only gained a paragraph, so no condition of the old text is lost.

**No baselines proposal:** the unit changes no visual row.

## Not read

- A real phone, Android's Back, Safari, and a screen reader. The tree was read through Playwright.
- Back in the column on a page opened at a section's address, which step 8 changes. The same step covers a tree that is open in place under 840px: in Chromium, Back led there to the section's start too.
