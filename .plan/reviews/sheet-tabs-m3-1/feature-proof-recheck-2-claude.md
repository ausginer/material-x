# Second recheck: the tabs' line in forced colors as a box of its own

**Reviewed 2026-12-31 by the reviewer,** [#1329](https://github.com/ausginer/material-x/pull/1329) for [#1301](https://github.com/ausginer/material-x/issues/1301).

- **Files read at:** `c20e5577d` on `material-x/sheet-tabs-m3-1`. The repair is the commits after `138890210`: the bar's sheet and one test file.
- **The contract:** [`repo:RD-291`](../../decisions/RD-291.md) as amended on 2026-12-31, with property 8, and _After the recheck_ in the [plan](../../sheet-tabs-m3-1/sheet-tabs-m3-plan.md).
- **Evidence:** [readings and mutations](checks/recheck-2.txt), and the probes for the [bar](probes/recheck-2.browser.test.ts.txt), the [line under a CSS zoom](probes/recheck-2-zoom.browser.test.ts.txt) and the [site's code card](probes/recheck-2-card.ts.txt).

## Verdict

**The repair holds, and no finding blocks the merge.** `reviewer-8`, `reviewer-9` and `reviewer-10` of the [recheck](feature-proof-recheck-claude.md) are repaired.

**The owner can merge #1331 as it is.** CI drew the 14 images again at `c20e5577d`, and each is the proposal's file, byte for byte.

**Acceptance waits for `verify`.** It fails on this head for those 14 images and nothing else, so it has to pass on the head that has #1331.

| Finding | Tier | Claim | Blocks |
| --- | --- | --- | --- |
| `reviewer-12` | A | In forced colors, a few styles on the part `bar` still stretch or remove the line, and property 8 says that none does | No |
| `reviewer-13` | A | In forced colors, with a CSS `zoom` below 1, the line is missing at some positions | No |
| `reviewer-14` | B | No row reads the line of a scrolled bar right to left | No |

The first two are the architect's to answer. I don't hold the merge for them, because both need an unusual page.

## Findings

### reviewer-12 (A, for the architect): some styles on the part still change the line

- **Current behavior / contract:** property 8 says that _"no style that the page sets on the part `bar` […] changes its size or place, removes it, or draws it over the labels"_. In forced colors, three do:

| The page's style on the part | The line |
| --- | --- |
| `overflow: visible`, on a scrollable bar | Crosses the whole page, past both ends of the bar |
| `position: static` | Is not at the bar |
| A `::after` of the page's own, with its own place and size | Is not drawn |

- **Why it is a problem:** a page that lets a scrollable bar wrap on a wide screen, with `flex-wrap: wrap` and `overflow: visible`, gets a line across everything beside the bar. The other two are rarer. The line's image reaches 100000px past its box, and only the bar's own clip ends it.
- **Evidence:** the pixels in Chromium and Firefox. With the sheet of `2ec18cd37`, `overflow: visible` leaves the line at the bar's width.
- **Required property:** the line ends at the bar's edges whatever the bar's `overflow` is, or property 8 names the styles that it covers. As it stands, it is wider than the unit needs: no drawing inside the bar can hold against every style.

### reviewer-13 (A, for the architect): with a CSS zoom below 1, the line can be missing

- **Current behavior / contract:** property 5 gives the line the same place in forced colors. With `zoom` at 0.67, 0.75, 0.8 or 0.9 on the tabs, the line isn't drawn at some fractional positions of the bar:

| Forced colors, positions without a line, of 10 | `ec126313b` (a border) | `2ec18cd37` | Now |
| --- | --- | --- | --- |
| Chromium, scrollable | 0 | 0 | 1 to 3 |
| Chromium, fixed | 0 | 0 | 0 |
| Firefox, both layouts | 0 | 1 to 4 | 1 to 4 |

- **Why it is a problem:** the bar has no lower edge there. At a zoom of 1 and above, every position has its line.
- **Evidence:** ten positions for each zoom, in both engines. In Firefox the line outside forced colors is missing at the same positions, from a rule that this unit didn't write.
- **Required property:** the line is drawn at every position, or the record accepts the loss below 1.
- **Not read:** a browser zoom below 100%. Playwright's Firefox drops an ordinary border there too, so it gives no reading.

### reviewer-14 (B): no row reads a scrolled bar right to left

- **Current behavior / contract:** the line's image reaches past its box at both ends, because a bar scrolls to the left in one direction and to the right in the other. T6 reads a scrollable bar left to right only.
- **Why it is a problem:** with the image past the right end only, all 24 rows pass, so a later change can lose the line of a scrolled bar right to left unseen.
- **Evidence:** the mutation survives in Chromium and Firefox. The line itself is right today: I read it right to left at three scroll positions in both.
- **Required property:** a row fails when the line doesn't reach the end of a scrolled bar right to left.

## The coordinator's questions

- **Property 3:** the line reaches both padding edges, at the start, the middle and the end of the scroll, in both directions, with 52px and 20px of padding too. The bar has nothing more to scroll in either axis.
- **T4:** a press on the line's pixel is the tab's. The rows pass in both engines in forced colors, and in the three without them.
- **The site's code card in forced colors:** right. The bar is 48px. Its last pixel is the line across its 592px, and the snippet starts right below it. The page's `background-image: none` doesn't remove it, as property 8 says. The last pixel selects its tab. Without forced colors the line is hidden, as before. I read a new build of the site with this sheet, in Chromium and Firefox, and in WebKit without forced colors.

## What holds

| Finding of the recheck | Now |
| --- | --- |
| `reviewer-8` | Repaired. With `background: red`, `transparent` or `background-size: auto`, the bar is `Canvas` and the line 1px |
| `reviewer-9` | Repaired. A system color, a transparent bar and both opt-outs have their effect again |
| `reviewer-10` | Repaired. T6 fails when the tabs aren't forced |
| `reviewer-11` | The text of #1337 is an architect's |

- **A border of the page on the part** goes below the line, as it does without forced colors.
- **Nothing else moved:** 48 states in forced colors, at rest and focused, have the same pixels with the old sheet and this one, in both engines. The rest of the sheet is unchanged.
- **The affected files, unmutated:** the five behavior and spec files of the tabs pass, with 321 rows in Chromium, 314 in Firefox and 290 in WebKit. The others are skipped by their own conditions.

## Mutations

WebKit skips the forced-colors rows, so these ran in Chromium and Firefox:

- **The record's, repeated:** the sheet of `2ec18cd37`, one shorthand with `!important`, a sticky box, the tabs not forced, a box that takes presses, the image inside its box, the bar not positioned, and the box forced. Each fails its rows in both, except the last, which fails in Firefox alone, as the record says.
- **Mine:** the border of `ec126313b`, no `fill` and a line of 2px fail. The image past the right end only survives (`reviewer-14`).
- **Read from the implementer's record alone:** none.

## The images

CI's run [52875495044](https://github.com/ausginer/material-x/actions/runs/52875495044) at `c20e5577d` uploaded what it drew. I compared the 14 files with #1331 at `3829e5319`, and all are identical. The `baselines` pass of the last recheck inspected those same files, so no image needs another inspection.

## The comments

**The agent `comments` read the repair and has no findings.** It read whole `src/tabs/styles/bar/main.styles.css`, `src/tabs/styles/tab/main.styles.css` and `tabs-reduced-motion.browser.test.ts`, and parts of `tests/browser.ts` and `tabs.fixtures.ts`. It couldn't check two claims on browsers. The mutations and the readings here confirm both: Firefox draws the border image only outside forced colors, and the image gives the bar nothing to scroll. Its growth report:

```
No JSDoc of an exported declaration or its member changed.
```

## Not covered

- **The site's rows in Firefox and WebKit.** The merge queue runs them.
- **Safari and Windows' own high contrast.** Forced colors are Playwright's emulation.
