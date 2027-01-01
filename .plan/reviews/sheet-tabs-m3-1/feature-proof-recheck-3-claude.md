# Third recheck: the tabs' line in forced colors as an element of the component

**Reviewed 2027-01-01 by the reviewer,** [#1329](https://github.com/ausginer/material-x/pull/1329) for [#1301](https://github.com/ausginer/material-x/issues/1301).

- **Files read at:** `88cc02b6b` on `material-x/sheet-tabs-m3-1`. The repair is `eaa77bb51`: the bar's sheet, the two templates and one test file. I also read the merge of `main`, `4dca975ed`.
- **The contract:** [`repo:RD-291`](../../decisions/RD-291.md) as amended on 2026-12-31 at `6edd32abc`, and _After the second recheck_ in the [plan](../../sheet-tabs-m3-1/sheet-tabs-m3-plan.md).
- **Evidence:** [readings and mutations](checks/recheck-3.txt), and the probes for the [bar](probes/recheck-3.browser.test.ts.txt), the [page around it](probes/recheck-3-page.browser.test.ts.txt) and the [site's code card](probes/recheck-3-card.ts.txt).

## Verdict

**The three findings are repaired as the plan rules, and the repair brings one new defect, which I hold the merge for.** In forced colors, the page around the tabs changes (`reviewer-15`). The cause is the plan's own choice of `contain: layout`, so the answer is the architect's.

| Finding | Tier | Claim | Blocks |
| --- | --- | --- | --- |
| `reviewer-15` | A | In forced colors the bar has no baseline, and a page can't scroll to tabs that are wider than the bar | Yes |
| `reviewer-16` | C | The sheet's comment gives a wrong reason for the image, and no longer says why it is a border image | No |

`verify` passes on this head.

## Findings

### reviewer-15 (A, for the architect): in forced colors the tabs move the page around them

- **Current behavior / contract:** property 5 says that in forced colors _"the sizes and the places are the same"_. With `contain: layout` on the bar, two things differ there, in Chromium and Firefox:

| The page | Outside forced colors, and in them at `c20e5577d` | In forced colors now |
| --- | --- | --- |
| A 16px title beside the tabs, in a flex row with `align-items: baseline` | On the labels' line | 31px lower, below the labels and at the bar's bottom |
| Fixed tabs that the page makes 150px wide, in its own 300px box with `overflow: auto` | The box scrolls 300px, to the last tab | The box doesn't scroll. Two of the four tabs can't be reached |

- **Why it is a problem:**
  - **The baseline** needs only an ordinary page: a heading and the tabs in one row. Tabs that are `inline-block`, `inline-flex` or `inline-grid` in a line of text move the same way.
  - **The scroll** needs a page that sizes the tabs itself, which is rarer, but the loss is larger. Focus on the last tab doesn't bring it into view either, so a keyboard user's focus is out of sight.
  - **Both are in the mode that exists for reading,** and both are this repair's. `position: static` on the part, which the containment repairs, is a rarer page than the first one.
- **Two sentences of `RD-291` are wrong for the same reason.** Property 8 says of `overflow: visible` on a scrollable bar that _"the tabs and their labels stay as they are"_, and its reason that _"every tab and its label can still be read"_. In a page's scroller, 317px of them can't be reached now.
- **Evidence:** the same probe with the sheet and templates of `c20e5577d` and of this head. With the containment replaced by `position: relative` from the page, both readings are again those outside forced colors, and the line is still drawn. No row reads either one, so the suite passes.
- **Required property:** in forced colors, the bar's baseline and what a page can scroll to are the same as outside them, and the line still holds its place for the styles that property 8 names.

### reviewer-16 (C): the comment's reason doesn't fit its sentence

- **Current behavior / contract:** the bar's sheet says: _"The image fills both, because it can reach beyond its box and gives the bar nothing to scroll."_
- **Why it is a problem:** the image fills the size and the border because of `fill 0 / 0`. The reason given is why a border image was chosen at all, which the earlier comment said: _"A border image, because it can reach beyond its box and gives the bar nothing to scroll."_ The comment now doesn't name a border image, so _"Firefox draws one only outside forced colors"_ has nothing clear to refer to.
- **Evidence:** lines 54 to 58 of `src/tabs/styles/bar/main.styles.css`, against the same comment at `4dca975ed`.
- **Required property:** the comment says why the line is a border image, and doesn't give that as the reason for its fill.

## The coordinator's questions

| Finding of the second recheck | Now |
| --- | --- |
| `reviewer-12`, `position: static` and the page's own `::after` | Repaired. The line is drawn with both, and the page's box has its own look |
| `reviewer-12`, `overflow: visible` | Outside property 8, as the plan rules. Its reason is part of `reviewer-15` |
| `reviewer-13` | Repaired. T7 passes in both engines. I also read seven zooms from 0.25 to 1.75, right to left at the scroll's end, and no position lost its line |
| `reviewer-14` | Repaired. T6 fails when the image reaches past one end only, whichever end it is |

- **T6 and T7 fail with their witnesses,** in Chromium and Firefox, in the rows that the implementer's record names.
- **The conflict kept both sides.** Neither `main` nor the branch lost a line in the tabs' fixtures or in their behavior file, and #1326's sources are `main`'s.
- **What the earlier proofs accepted holds,** except for `reviewer-15`. 96 pictures of the tabs have the same pixels with the sheet of `c20e5577d` and with this one, in forced colors and outside them, in both engines. T4 passes, so a press on the line is still the tab's.
- **The site's code card in forced colors is right,** in Chromium and Firefox. The bar is 48px, its last pixel is the line across its 592px, and the snippet starts right below it. The last pixel selects its tab. Without forced colors the line is hidden in the three engines.
- **The element itself** is `aria-hidden`, isn't a part, takes no focus, and is displayed only in forced colors.

## The affected files

I ran the five behavior and spec files of the tabs, the four of the bottom sheet, the axe file and the traits' baseline.

| Engine | Result |
| --- | --- |
| Chromium | 560 rows pass. The axe file didn't start here |
| Firefox | 548 rows pass, and the axe file is skipped by its own condition |
| WebKit | 505 rows pass, with the forced-colors rows and the axe file skipped by their own conditions |

- **The axe file** loads every component first, and ran out of its 30s three times while another session held the processors. I read it from `verify`'s [run 53059289361](https://github.com/ausginer/material-x/actions/runs/53059289361) on this head, where it passes in Chromium.
- **WebKit ran beside the other two engines,** and not alone as the rule asks. Nothing failed in it, so I didn't repeat it.

## Mutations

WebKit skips the forced-colors rows, so these ran in the other two:

- **The record's, repeated in Chromium and Firefox:** the sheet of `c20e5577d`, the image past the right end only, `position: relative` without the containment, the border without the size, the size without the border, the line on `::after`, and a box that takes presses. Each fails its rows in both.
- **Mine, in both:** the box forced. It fails five rows in Firefox and none in Chromium, as in the last recheck: only Firefox drops a border image in forced colors.
- **Mine, in Chromium alone:** the image past the left end only, no `fill`, and an image width of 1. Each fails.
- **Read from the implementer's record alone:** none.

## The images

**No image changed after its inspection.** The 14 files at this head are those of #1331 at `3829e5319`, byte for byte. The `baselines` pass of the first recheck inspected them, and `verify` draws them the same on this head. So I didn't start the pass again.

## The comments

**The agent `comments` read the repair and has one finding,** which I confirmed in the code as `reviewer-16`. It read `src/tabs/styles/bar/main.styles.css` whole, the diff of the two templates, and the diff and parts of `tabs-reduced-motion.browser.test.ts`. It couldn't check the claims on browsers, and the mutations here confirm them. Its growth report:

```
No JSDoc of an exported declaration or its member changed.
```

## Not covered

- **The site's rows in Firefox and WebKit.** The merge queue runs them.
- **Safari and Windows' own high contrast.** Forced colors are Playwright's emulation.
