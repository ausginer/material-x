# Feature proof: the colors of a disabled button (#1185, #1188, PR #1190)

By the reviewer, on the coordinator's task, 2026-12-28.

- **Read at** `5a498845d`. The base is `main` at `58ebc6642`.
- **Contract:** #1185 r1 and #1188 r2, and the [plan](../../disabled-buttons-1/disabled-buttons-plan.md).
- **Outcome: not ready to accept, for one finding of tier A.** The unit does what both issues ask, in the three engines. It also changes a disabled outlined split button, which neither the issues nor the plan names, and draws its two halves differently. The architect rules on it.

## Finding

### reviewer-1: a disabled outlined split button has a gray leading half and an empty trailing half

**Tier A. A regression of this unit, in the three engines, light and dark. For the architect: the contract causes it.**

- **Observed:** in `<mx-split-button color="outlined" disabled>`, the leading button has the container `on-surface` at 0.1 and the trailing one has none. At the base, both have it. A disabled fieldset gives the same result.

  | Base, `58ebc6642` | This unit, `5a498845d` |
  | --- | --- |
  | ![Both halves of the disabled outlined split button are gray.](checks/split-button-58ebc6642.png) | ![The leading half is gray and the trailing half is empty.](checks/split-button-5a498845d.png) |

  Each picture has an enabled and a disabled split button, first `outlined`, then `tonal`. The icons show as letters because the tests' icon font lacks them.

- **Cause:** the trailing half is an `mx-icon-button` in a connected group that gives the color, and the leading half is an `mx-button`. The icon button's new rule reaches the first and not the second.
- **Why it is a problem:** one control looks as if only its leading half were disabled or filled. `outlined` is a documented color of the element.
- **What Material says:** the [split button's page](../../../m3-spec/pages/components/split-button.md) gives the element the colors of _buttons_, and its token table for `outlined` is `md.comp.button.outlined`, whose disabled container is at 0.1. Its figure of the states (`specs-6.png`) draws both halves of a disabled filled one in the same gray. The page has no figure of a disabled outlined one, and its _States_ section names the icon buttons' specs beside the buttons'. So the page favors the gray for both halves, and doesn't settle it alone.
- **The contract:** #1185 property 1 names `mx-icon-button` with a color of its group, without an exception, and property 2 doesn't name the split button. By the letter, the code is right. The plan says that `mx-button` doesn't get the rule, and doesn't say that a split button has one of each. Its sentence that the repairs draw what Material gives doesn't hold here.
- **No row shows it.** The affected files pass, and no visual row draws a disabled outlined split button.
- **Required property:** the two halves of a disabled split button have the same container in each color. The contract says which one an outlined split button has, and a row reads both halves.

## What holds

- **#1185 property 1.** `standard` and `outlined` draw no container in the three icon buttons, disabled by themselves or by a group. The icon is `on-surface` at 0.38, and the outline stays.
- **#1185 property 2.** Each button that the property names keeps its container.
- **#1188 property 1.** A checked, disabled button has the disabled container, label and icon in each color that the property names, and a `standard` one has no container.
- **#1188 property 2.** No enabled button changes at all.
- **Nothing else changes, except `reviewer-1` and the elevated icon button below.** I compared 5040 readings before and after, in each engine ([readings](checks/before-and-after.txt)). The checked shape, the sizes, the spacing and the shadows are the same. A toolbar's buttons without a color are the same.
- **The missing outline of a checked, disabled outlined button** agrees with Material's figures, `specs-12.png` of the buttons and `specs-10.png` of the icon buttons.

**What the author hadn't read:**

- **The dark theme:** the same states change as in the light one, and each takes the theme's `on-surface`. I set a dark palette on the page. Material's dark figures agree.
- **`mx-switch-icon-button` with `color="elevated"`,** checked and disabled: it had `primary` at 0.1 under an `on-primary` icon, and now has `on-surface` at 0.1 and 0.38, as an unchecked one. No row covers it. Material has no such button, the plan says so, and the new colors are the readable ones, so I report no finding.
- **Forced colors,** in Chromium: nothing visible changes.

**PR #1189,** at `2d1516075`, merges with this branch without a conflict. Its rule sets `forced-color-adjust` on an `<svg>` icon of an unchecked button, which no rule of this unit sets. I didn't run the two together.

## The plan

Apart from `reviewer-1`, I found nothing wrong in it. The cause that it gives for #1188 is right. The guard keeps the specificity of the checked rules. Its reasons against the other ways hold as far as I read them, and I didn't build those. Each of its mutations fails the rows that it names.

## What ran

- **CI:** `verify` [52197222236](https://github.com/ausginer/material-x/actions/runs/52197222236) passed on this head, with Chromium alone.
- **Unmutated, one engine at a time:** `tests/button/`, `tests/button-group/`, `tests/toolbar/`, `tests/forced-colors/`, `fieldset-disabled` and `private-properties`, 38 files. An expected failure counts as passed here.

  | Engine   | Passed | Failed | Skipped |
  | -------- | ------ | ------ | ------- |
  | Chromium | 1947   | 0      | 0       |
  | Firefox  | 1930   | 0      | 17      |
  | WebKit   | 1715   | 0      | 232     |

- **Mutations repeated in the three engines:** 13, the plan's nine and four of mine ([readings](checks/mutations.txt), [script](probes/mutations.mjs.txt)). Each fails, with the same rows in each engine. The plan's nine have the counts of the author's record.
- **Mutations read from the author's record:** none.
- **My probes:** [before and after](probes/before-and-after.browser.test.ts.txt) in the three engines, and the [split button's picture](probes/split-button.browser.test.ts.txt) in Chromium.
- **Images:** the unit has no baselines proposal, and `verify` passed without one. No inspection is owed.
- **Other sessions used the machine at the same time.** No run failed for that reason.
- **Not covered:** Safari itself, the visual rows outside CI, the stories, and the size readings beyond the `measurements` job, which passed.
