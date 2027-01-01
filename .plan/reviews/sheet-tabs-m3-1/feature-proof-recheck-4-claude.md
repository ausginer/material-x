# Fourth recheck: the tabs' bar in forced colors without its containment

**Reviewed 2027-01-01 by the reviewer,** [#1329](https://github.com/ausginer/material-x/pull/1329) for [#1301](https://github.com/ausginer/material-x/issues/1301).

- **Files read at:** `b8696ed18` on `material-x/sheet-tabs-m3-1`. The repair is that commit: the bar's sheet and one test file. I also read its record, `7184bd163`, and the merge of `main`, `ccc84b0b6`.
- **The contract:** [`repo:RD-291`](../../decisions/RD-291.md) as amended on 2027-01-01 at `fe71120cd`, and _After the third recheck_ in the [plan](../../sheet-tabs-m3-1/sheet-tabs-m3-plan.md).
- **Evidence:** [readings and mutations](checks/recheck-4.txt), and [this recheck's probe](probes/recheck-4.browser.test.ts.txt). The three probes of the third recheck ran again too.

## Verdict

**Both findings are repaired as the plan rules, and I have no new finding.** Nothing holds the merge. `verify` passes on this head.

| Finding | Now |
| --- | --- |
| `reviewer-15`, the page around the tabs | Repaired. Every reading is the same in forced colors as outside them, in Chromium and Firefox |
| `reviewer-16`, the comment's reason | Repaired. The comment gives the reach and the scrolling as the reason for a border image, and says apart from that what the image fills |

## What the coordinator asked

- **T8 fails with its witness.** With `contain: layout` in place of `position: relative`, its two rows fail in Chromium and Firefox, and no other row does: 33 in place of -1 for the title, and 0 in place of 300 for the scroll.
- **No image changes.** The images of both components are those of #1331 at `3829e5319`, byte for byte, and `verify` draws them the same on this head. 96 pictures of the tabs in forced colors and 96 outside them also have the same pixels as with the sheet of `88cc02b6b`, in both engines.
- **The merge is the automatic one.** Git's own merge of `0bb6dc87f` and `123f97c75` gives the same tree as `ccc84b0b6`.
- **The description of #1329** has the four changes that the plan asks for.

**What the earlier proofs accepted holds:**

- **The page around the tabs.** I read a title beside the tabs with three alignments, tabs inside a line of text, a page's own scrolling box at three widths, focus on the last tab in that box in both directions, and a page's fixed and absolute boxes in a tab. None changes in forced colors. With the sheet of `88cc02b6b`, the same probes show 28 differences in Chromium.
- **The line.** It is the bar's last pixel at seven zooms, right to left at the scroll's end. It stays there when the page sets `relative`, `sticky` or `absolute`, a `z-index` or a `will-change` on the part `bar`.
- **`position: static`** does what `RD-291` says: the line is at the bottom of the nearest positioned box.
- **The site's code card** is right in a build of this head. In forced colors, in Chromium and Firefox, its last pixel is the line across its 592px. Without them, the line is hidden in the three engines. The last pixel selects its tab in each.

## The affected files

I ran the five behavior and spec files of the tabs, the four of the bottom sheet, the axe file and the traits' baseline, after the merge and one engine at a time.

| Engine | Result |
| --- | --- |
| Chromium | 561 rows pass. The axe file ran out of its 30s in this run, and its 183 rows pass when it runs alone |
| Firefox | 549 rows pass, and the axe file is skipped by its own condition |
| WebKit | 505 rows pass, with the forced-colors rows and the axe file skipped by their own conditions |

**The site's rows** pass in Chromium in `verify`'s [run 53072525846](https://github.com/ausginer/material-x/actions/runs/53072525846) on this head: 1356 rows, with those of the code card and of the component pages.

## Mutations

WebKit skips the forced-colors rows, so these ran in Chromium and Firefox. Each fails the rows that should catch it in both, except the last one:

- **The record's:** T8's witness, the image past the right end only, the border without the size, the size without the border, and a box that takes presses.
- **Mine:** `contain: layout` beside `position: relative`, which fails T8's two rows, and no position on the bar, which fails 17 rows.
- **Mine, and it survives:** `will-change: transform` in place of `position: relative`. The plan says that this case has no row, so it isn't a finding.
- **Read from the implementer's record alone:** none. The line on `::after` and the sheet of `c20e5577d` are from the third recheck, and the line's own styles haven't changed since.

## The images

**I didn't start the `baselines` pass again,** because no image changed after its inspection in the first recheck.

## The comments

**The agent `comments` read the repair and has no finding.** It read `src/tabs/styles/bar/main.styles.css` whole and lines 1020 to 1335 of `tabs-reduced-motion.browser.test.ts`. I agree with it: the sentence that went described the containment, and no fact of the reworded one is lost. Its growth report:

```
No JSDoc of an exported declaration or its member changed.
```

## Not covered

- **The site's rows in Firefox and WebKit.** The merge queue runs them.
- **Safari and Windows' own high contrast.** Forced colors are Playwright's emulation.
- **`main` after `123f97c75`.** It has two more commits, and they merge without a conflict. Nothing ran on that merge.
