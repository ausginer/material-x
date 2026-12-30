# The linear progress indicator and the carousel under a CSS zoom in WebKit: recheck

**Files read at `338f10d58`,** the head of `material-x/container-units-zoom-1` (#1240), against `f22b69630`. Written by the reviewer on 2026-12-29, on the coordinator's task. The new form was read whole, and not only its changed lines.

**Contract:** [#1236](https://github.com/ausginer/material-x/issues/1236) r1 and [`repo:RD-274`](../../decisions/RD-274.md), with the [ruling](../../container-units-zoom-1/container-units-zoom-ruling.md). The implementer's [report](../../container-units-zoom-1/container-units-zoom-report.md) was read as a claim.

**Verdict: the code and the rows of `338f10d58` are accepted.** Properties 1, 2, 4, 5 and 6 of #1236 hold in Chromium, Firefox and WebKit, and the six findings of the [feature proof](feature-proof-claude.md) are closed. Property 3 holds but for `recheck-3`, where the drawing changes from wrong to right and the property's exception is too narrow. The three new findings go to the architect, and none needs to hold the code. **`recheck-2` is about the rule in `CONTRIBUTING.md`, so it needs the architect's answer before the owner merges.**

| Finding | Tier | Whose |
| --- | --- | --- |
| `recheck-1`: an indicator narrower than 64px that a page makes a scroll container scrolls by an empty part, and is a tab stop | A, a narrow case | the architect |
| `recheck-2`: the new rule asks for a percentage where the property takes one, and the indicator's own sheet doesn't do so in `clip-path` | C | the architect: the rule or the sheet |
| `recheck-3`: in WebKit, the indicator's width changes in every column of a grid, and the records name only an `auto` one | C | the architect for the contract and the decision, the implementer for the pull request's text |

## The first findings

| Finding | Status |
| --- | --- |
| `reviewer-1`, the columns | Closed. The five cases of the first probe, and two more with columns of 30px and of a fixed height, are as on `main` ([readings](checks/recheck/places.txt)). A ruler 1000px high fails both new rows in the three engines |
| `reviewer-2`, the label's text | Closed. With subpixel text on, the eight carousels are the same as on `main`, and a control page shows that it was on ([readings](checks/recheck/zoom-one.txt)). `verify` passes with the stored images |
| `reviewer-3`, the height in a label | Closed. `cqh`, `cqmin`, `cqmax`, and rules on the height and the orientation read as on `main` ([readings](checks/recheck/zooms-and-page.txt)) |
| `reviewer-4`, CP6 | Closed. `site-chromium` passes on this head, and the row is unchanged |
| `reviewer-5`, the comment on `.host` | Closed. `.host` is the nearest container of both slots again |
| `reviewer-6`, a known size that is too small | Accepted by the ruling. A ruler 4px wide still survives in the three engines, in both elements |

## Findings

### An indicator that scrolls itself: `recheck-1`, tier A

- **Current behavior.** A page gives an indicator 30px of width and `overflow: auto`. Its `scrollWidth` is 64 in place of 30, and it scrolls by 34px, in the three engines. In Chromium and Firefox it is then a tab stop, which it isn't on `main`. With `overflow: hidden` it scrolls only by a script, and is no tab stop. Firefox gives the `scrollWidth` of 64 for any indicator narrower than 64px, without `overflow` too ([readings](checks/recheck/places.txt)).
- **Not affected.** A scroll container around the indicator, which the row reads, and an indicator of 64px or more.
- **What it violates.** `repo:RD-274` property 3: the ruler _"adds nothing to the page's layout or scroll"_. The sheet's comment says the same. A page's rule on the host is allowed by `repo:RD-78`.
- **How narrow it is.** I know no page that does this, because an indicator has nothing to scroll.
- **Required property.** The ruler adds nothing to the host's own scroll either, or the decision and the comment name the case as a cost.

### The rule and the sheet beside it: `recheck-2`, tier C

- **Current behavior.** `CONTRIBUTING.md` says that a sheet _"measures a container by a percentage where the property takes one, and otherwise divides the container unit by the browser's error"_. Property 1 of `repo:RD-274` says the same. In the indicator's sheet, the clips of the track's three pieces and of each line's `svg` use the divided unit, in `clip-path: inset()`, which takes a percentage.
- **Evidence.** With `100%` in place of `var(--_width)` in both clips, all rows of the indicator's two test files pass in the three engines, the ones on the zoom included ([readings](checks/recheck/runs.txt)). The architect's experiment for the ruling had the divided unit there too, so the implementer followed it.
- **Why it is a problem.** Nothing drawn is wrong. But the first sheet that a reader of the rule opens doesn't follow it, and #1236 requires property 1.
- **Required property.** The rule and the sheet agree. Either the sheet uses percentages in the two clips, or the rule and property 1 allow the divided unit in a sheet that needs it elsewhere anyway.

### WebKit's grid: `recheck-3`, tier C

- **Current behavior.** On `main`, WebKit lays an indicator out over the whole width of a grid at first, in **each** column that I tried and from left to right: `1fr 1fr`, `100px 1fr`, `1fr auto`, `minmax(0, 1fr) auto`, `auto auto` and `auto 1fr`. After a change of the grid's width it is right. With the new form it is right at once, and has the column's width as in Chromium and Firefox ([readings](checks/recheck/places.txt)).
- **What it contradicts.** The exception in #1236 property 3, the cost in `repo:RD-274` and the pull request's description name only an `auto` column, where the indicator becomes 0 wide. So they describe the repair of a fault as a cost, and leave out the more usual columns, where it gains.
- **Required property.** The three texts name what changes: the indicator has its column's width from the first layout.

## The questions of the task

**The added row is right and belongs to the unit.** It reads that an indicator sized by its content is 0 wide, as on `main`. Without the host's `container-type`, that row alone fails, in the three engines, because the ruler's 64px become the indicator's width. The ruling's form keeps the host a container and doesn't say why, so without the row nothing would hold it.

**The time of a frame isn't proven either way.** The machine never got quiet: the load average was 48 to 50. I read the shortest times of nine interleaved rounds, with `main` against itself as a control. `main` differs from itself by as much as the new form differs from it ([readings](checks/recheck/cost.txt)). So neither this reading nor the report's shows a cost, and neither excludes a small one.

**The text in `CONTRIBUTING.md`:**

- **The facts are true.** WebKit applies a `zoom` twice to a container unit, the error is a registered number, and the ruler has no height and stands outside the measured container, in both sheets. No other sheet in `packages/` has a container unit. The row in the change record is true.
- **The instruction isn't followed by the indicator's sheet:** `recheck-2`.

**`carousel.mdx`'s sentence is true.** In WebKit, inside a page's own size container, a rule for an element inside the slotted one reads the page's container, and a rule for the slotted element itself reads the item.

## What holds

- **The zoom.** In WebKit, the indicator's readings are now the same as Chromium's in every case: zooms from 0.3 to 3, nested, on the element itself, and changed while it is drawn, in both directions. The labels' opacity is within 0.005 of the one at `zoom: 1` ([readings](checks/recheck/zooms-and-page.txt)).
- **`zoom: 1`.** Of 576 states without the grid, none differs in Firefox and WebKit. In Chromium five do, all of the indicator's. Four of them are the same two pairs of pictures, which change sides between `main` and the new form. In the fifth, in forced colors, `main` also gives two pictures in repeated runs of the page with the grid. So I read them as the noise that the report names ([readings](checks/recheck/zoom-one.txt)).
- **The layout around both elements** in ten more cases, among them a float, a table, a flex row and carousels of 70 and 90px, in both directions and at three zooms: only `recheck-1` and `recheck-3` differ. Chromium prints the same number of pages.
- **The form needs a `container-type` without layout containment,** because the ruler must not become the containing block of the parts. MDN's compatibility data has that since Chrome 129, Firefox 133 and Safari 18.4, so each browser of the package's floor has it. No record says so.
- **The status of `repo:RD-274`** names #1240, as the documentation model asks.

## What ran

- **The 29 affected files, unmutated,** one engine at a time, without the visual rows ([list and readings](checks/recheck/runs.txt)):

| Engine   | Passed | Failed | Skipped by their own conditions |
| -------- | ------ | ------ | ------------------------------- |
| Chromium | 1563   | 0      | 0                               |
| Firefox  | 1354   | 0      | 209                             |
| WebKit   | 1335   | 0      | 228                             |

- **`verify`,** [run 52583008626](https://github.com/ausginer/material-x/actions/runs/52583008626) on this head: every job that ran passes. It ran no Firefox and no WebKit.
- **Mutations repeated in the three engines:**
  - **Fail in WebKit alone,** as #1236 expects: the indicator's width and the label without the division.
  - **Fail in all three:** a ruler 1000px high, a size container around the label inside `.host`, a host that is no container, a positioned ruler in the indicator and in the item, and each error without its registration.
  - **Survive in all three:** a ruler 4px wide in each element, which the ruling accepts, and the wavy stop indicator by `100cqw`, which shrinks where the line already covers it.
- **Mutations read from the implementer's record:** the gap, the lines' ends, the track's pieces and a line's clip by `100cqw`.
- **Baselines.** The unit has no proposal and no label, and the stored images pass, so no inspection is owed.
- **One build started above the memory limit** of the task, at about 11.8 GB. The later runs started below it.

**Not read:** Safari itself, a vertical writing mode, forced colors in WebKit, and the site's rows in Firefox and WebKit, which the implementer's report has.
