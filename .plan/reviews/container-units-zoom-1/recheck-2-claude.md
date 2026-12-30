# The linear progress indicator's own scroll: second recheck

**Files read at `8720a907b`,** the head of `material-x/container-units-zoom-1` (#1240). The change since the ruling is `5436aac41..8720a907b`. Written by the reviewer on 2026-12-29, on the coordinator's task.

**Contract:** [#1236](https://github.com/ausginer/material-x/issues/1236) r2, property 7, and [`repo:RD-274`](../../decisions/RD-274.md) at `8720a907b`. **Scope:** what the [ruling](../../container-units-zoom-1/container-units-zoom-ruling.md#the-recheck-that-is-owed) calls the recheck that is owed. The implementer's [report](../../container-units-zoom-1/container-units-zoom-report.md) was read as a claim.

**Verdict: accepted, with no finding.** Property 7 holds in Chromium, Firefox and WebKit, in both directions, and its two rows witness it in both. At `zoom: 1` the indicator is drawn as at `338f10d58`. The [first recheck](recheck-claude.md)'s `recheck-1` is closed, and so is the pull request's text of `recheck-3`.

## The surviving mutation: `margin-left`

**The rows witness property 7 in both directions. The mutation survives because it has the property too.**

- **Each row holds its own direction.** With the margin from left to right only, the `rtl` row fails alone. With it from right to left only, the `ltr` row fails alone. Both are so in the three engines, with a `scrollWidth` of 64 in place of 30.
- **`margin-left` leaves nothing to scroll from right to left either.** The ruler then lies over the host's end side, from −34px to 30px of a host of 30px. But the element's scroll range is 0 in the three engines, and it is no tab stop in Chromium and Firefox. `margin-right` and an end margin do the same ([readings](checks/recheck-2/own-scroll.txt)).
- **It works only because the ruler has no height.** With `margin-left` and a ruler 1px high, the host scrolls again from right to left and the `rtl` row fails, in the three engines. With the start margin and the same height it doesn't scroll. So the start side is the safer one, as the sheet's comment says, and the row would catch the other side as soon as the side matters.

No row on the margin's side is owed, because #1236 asks for no scroll and not for a place of the ruler.

## What holds

- **Property 7 beyond the row.** With each of 10, 30, 63, 64 and 100px, `overflow` of `auto`, `hidden` and `scroll`, three zooms, with a value, without one and wavy, the indicator has nothing to scroll in the three engines. The box around it scrolls as it does with a plain block of 4px. In Chromium and Firefox, Tab passes over an indicator of 30px, where it stops at `338f10d58`.
- **Firefox's `scrollWidth` of 64** for a narrow indicator without `overflow`, which the first recheck read, is gone too.
- **An indicator 0px wide still scrolls by 4px,** and that isn't the ruler's: the same element without a ruler does so too. Nobody sees such an indicator, so it is no finding.
- **`zoom: 1` against `338f10d58`,** in 96 states of the indicator, three narrow ones among them ([readings](checks/recheck-2/zoom-one.txt)). In Firefox and WebKit none differs. In Chromium three do, and both pictures of each came from `338f10d58` too in repeated runs. The pictures of one state differ in 2 to 12 color values of the page, and `338f10d58` differs from itself in the same way.
- **The diff.** The sheet gains the one declaration and its reason, and the reason is true. The clips and the carousel don't change. No JSDoc changes.
- **The description of the pull request** says what the ruling asked: WebKit's grid, the new rows, and the size of 60 bytes. Its sentence that the last rows fail without the margin in the three engines is true.
- **The records.** The report has the row, its mutation and the corrected sentences on the grid. The amendment's status in `repo:RD-274` names #1240.

## What ran

- **The indicator's four test files, unmutated,** one engine at a time ([readings](checks/recheck-2/runs.txt)):

| Engine   | Passed | Failed | Skipped by their own conditions |
| -------- | ------ | ------ | ------------------------------- |
| Chromium | 104    | 0      | 0                               |
| Firefox  | 102    | 0      | 2                               |
| WebKit   | 100    | 0      | 4                               |

- **Mutations in the three engines:** the ruler without its margin fails both rows. `margin-left` survives. The margin in one direction only, for each direction, and `margin-left` with a ruler 1px high fail one row each, as above.
- **Mutations read from the implementer's record:** none on this change. The others belong to the form that the first recheck read.
- **One reading was thrown away.** Two of my scripts changed the sheet at the same time, so the last three mutations were read again, one after the other. The sheet is restored.
- **`verify`,** [run 52620034143](https://github.com/ausginer/material-x/actions/runs/52620034143) on `8720a907b`: it passes, the visual rows in Chromium included. It ran no Firefox and no WebKit.
- **Baselines.** The unit has no proposal and no label, and the stored images pass, so no inspection is owed.

**Not read:** the site's rows in Firefox and WebKit, which the implementer's report has; the carousel, the labels and the rows of the other files with the margin; Tab in WebKit; the size, which was read from the report; a vertical writing mode; and Safari itself.
