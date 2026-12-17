# Feature proof: a button's label stays on one line

- **Reviewed:** `1ab1927df58810c996ae3887d1587370ae4fdc1c`, on `material-x/button-one-line-1` (#818), from `3b6e73927`.
- **Contract:** #294 r4, `tier:A`, with the decisions at `025b5097b`: [`repo:RD-146`](../../decisions/RD-146.md) property 6, as amended on 2026-12-17.
- **Verdict: accepted at `1ab1927df`.** #294 r4's seven properties and `RD-146` property 6 are met in Chromium, Firefox and WebKit. The review has no finding.

## What was read

| Required property | Reading |
| --- | --- |
| 1. One line in any container | Met. m1 fails its rows in each engine. |
| 2. Never narrower than the label | Met. m1 and m2 fail its rows. As the finding says, m2 fails the column and the grid rows of the three single buttons and none of the split button. |
| 3. A page can let the label break | Met. m4, m5 and m6 fail its rows. |
| 4. A label that fits keeps its drawing | Met. The probe's seven kinds of label have the same width and height with `main`'s two sheets, for each of the four buttons at each size, in each engine. The visual rows pass in CI, and the diff has no baseline. |
| 5. A button in `trail` and in `actions` of a list item | Met. m3 fails the rows of `actions`, and m8 those of `trail`. |
| 6. The documentation | Met, by reading: the six pages of the buttons and the groups, `list.mdx` at both slots, the JSDoc of `actions` in the three list items, and the comments in the two sheets and the two test files. |
| 7. The icon buttons | Met. m2 fails its six rows. |
| `RD-146` property 6 | Met. m3 fails the rows of a control 200px wide, and m7 the rows that keep the slot within half of the item for a control that can get narrower. |

- **The unmutated pass.** In Chromium, locally, the files of `tests/button`, `tests/button-group` and `tests/list` other than the visual ones pass: 43 files, 2374 rows. Firefox and WebKit are from `verify`'s run [50021295676](https://github.com/ausginer/material-x/actions/runs/50021295676), which passes on the reviewed head. The affected files pass in both jobs.
- **Baselines:** there is no proposal, and none is owed. Every visual row passes in that run's `chromium` job against the committed baselines. No image was inspected.
- **`main`:** at `f5e56f7be` it has two later commits, neither in `packages/material-x`, and the branch merges with it without a conflict.

## Mutations

Each was run in the three engines over 589 rows: the unit's three test files and `list-item-actions.browser.test.ts` ([script](probes/mutations.ts); readings in [Chromium](checks/mutations-chromium.txt), [Firefox](checks/mutations-firefox.txt) and [WebKit](checks/mutations-webkit.txt)). The same rows fail in each engine.

| Mutation | Property | Rows that fail, in each engine |
| --- | --- | --- |
| Before the repair | All | 55 |
| m1: the button without `white-space: nowrap` | 1, 2, 5 | 43 |
| m2: the button without `min-inline-size` | 2, 7 | 15 |
| m3: `actions` without `min-inline-size` | 5, `RD-146` 6 | 12 |
| m4: the button without `overflow-wrap: normal` | 3 | 4 |
| m5: `nowrap` that a page can't override | 3 | 16 |
| m6: the button without its height cap | 3 | 8 |
| m7: `actions` without its maximum | `RD-146` 6 | 3 |
| m8: `trail` without its minimum | 5 | 56 |

- **Firefox's first run of m2 is no reading.** It ran 516 of the 589 rows, without the three files of the `browser` project, so it was run again. The cause wasn't looked for.
- **Read from the implementer's record, in Chromium only:** _trail takes no more of the shrinking than the label_ and _trail without its maximum of half of the item_. The unit doesn't change either declaration.

## Cases beyond the rows

The [probe](probes/layout.ts.txt) has 3354 cases. None breaks a property in [Chromium](checks/layout-chromium.txt), [Firefox](checks/layout-firefox.txt) or [WebKit](checks/layout-webkit.txt). With `main`'s two sheets, 3171 do in each.

- **Properties 1 and 2, 2640 cases:** the four buttons at the five sizes, with and without an icon, in six containers 80px wide, row flex among them. Each is read plain, and with ten declarations of `white-space`, `overflow-wrap`, `word-break`, `line-break` or `text-wrap` on the container, the element or the part.
- **The groups, 60 cases:** both groups at the five sizes, with three kinds of button. The members stay in one row, each at its full width.
- **Property 7, 270 cases:** the three icon buttons at the five sizes and the three widths, in the six containers, 10px wide.
- **Property 5, 384 cases:** the four buttons in both slots of the three list items, in both directions, with and without a leading icon. The button is inside an item 1px wider than the button, the leading child and the spaces.

## Not covered

- **A button in a dialog, a snackbar or a card,** which #294 names as not read. By their sheets, a basic dialog's actions wrap, and so does a snackbar's action. A full-screen dialog's actions stay in one row. None was run.
- **The repository's stories and the site's pages,** beyond the rows that CI runs.
- Safari, and text enlarged without zoom.

## Findings

None.

One sentence of the implementer's [report](../../button-one-line-1/button-one-line-report.md) is too wide, and nothing depends on it. It says that every new row that states the repair fails before it, except two. _Should keep one line of a button of two words_ also passes before it for `mx-list-button-item` at 300px, in both directions, because the label fits there. The finding doesn't ask that row to fail.
