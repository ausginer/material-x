# A disabled button's colors, checked or without a container: the plan

**By the architect, 2026-12-28, on `material-x/disabled-buttons-1`, from `main` at `58ebc6642`,** for #1185 r0 and #1188 r1. The properties and their witnesses are in the two issues. One architect session has the whole unit, one branch and one pull request, which closes both.

**No decision is minted.** Both repairs make the package draw what Material's token sets and figures give. No public surface changes, and no question is open.

## Why one session has the whole unit

The two conditions of [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit) hold:

- **One package:** `packages/material-x`, and in it the button's style sheets alone.
- **Solutions that the project has:**
  - `notDisabled` in `src/button/styles/utils.ts`, the guard that keeps a hover or a press rule off a disabled button and leaves the rule's specificity as it is;
  - a disabled container opacity of 0, with which a toolbar takes the container from its disabled buttons (`src/toolbar/styles/color/tokens.ts`, `repo:RD-199` property 2);
  - the `selected.disabled` state, which the outlined button's checked sheet already renders as a rule for both states at once.

## The approach

1. **A checked rule doesn't apply to a disabled button (#1188).** The renderer of the button family's rules gives each checked rule the guard `notDisabled`, except the rule of `selected.disabled`. The disabled rule of the color, which stands in an earlier sheet and is as specific, then applies.
2. **A disabled standard or outlined icon button has a container opacity of 0 (#1185).** The rule is in the icon button's own sheet, `src/button/styles/icon/main.styles.css`, so `mx-button` doesn't get it. The sheet comes after the outlined one, which the icon buttons share with `mx-button`.
3. **A checked outlined button that is disabled states two more values in `selected.disabled`:**
   - the container's opacity, because the rule of point 2 would otherwise take the container from a checked outlined `mx-switch-icon-button` (#1185 property 2);
   - no outline, because the guard of point 1 also takes away the checked rule's transparent outline. #1188 doesn't name the outline. Material's figures draw none on a checked outlined button that is disabled (`specs-12.png` of the buttons, `specs-10.png` of the icon buttons), and the button draws none at present.

## Why this and not another way

- **A `selected.disabled` rule for each color,** as the outlined set has for its container, also repairs #1188. It repeats the disabled colors of each set in five packages, and a color that is added later has the fault again. The guard removes the cause in one place.
- **Another order of the sheets,** with the disabled rules after the checked ones, would split each color's sheet in two and change what every element adopts.
- **A transparent container color for the disabled standard button** doesn't reach the sheet: the package leaves out a value that equals the resting state's. The opacity isn't at rest, so it is kept.
- **An icon button's own package for `outlined`** would repeat most of `mx-button`'s sheet for one value.

## The rows

A new file, `packages/material-x/tests/button/button-disabled.spec.browser.test.ts`, has the witnesses of both issues, each disabled by its own attribute and by a group that gives the color. It also has the outline of a disabled outlined icon button, and the missing one of a checked outlined button.

**Mutations,** each alone, each failing a row:

| Mutation | Fails |
| --- | --- |
| The guard isn't given to the checked rules | #1188 property 1 |
| The disabled colors are given to every checked button | #1188 property 2 |
| The icon sheet's rule is removed, or names one of its two colors | #1185 property 1 |
| The opacity of 0 is in the outlined sheet, or in the rule for every disabled button | #1185 property 2 |
| `selected.disabled` has no opacity | #1185 property 2, the checked outlined icon button |
| `selected.disabled` has no outline | the outline of a checked outlined button |

**The affected files run in Chromium, Firefox and WebKit** here, because the merge depends on selectors and `verify` runs Chromium alone.

## Beside this unit

- **`mx-switch-icon-button` with `color="elevated"`,** checked and disabled, gets the disabled colors too, because it takes `mx-switch-button`'s elevated sheet. Material has no such button, neither issue asks for it, and no row fixes it.
- **`repo:RF-87` (#141)** stays open. The rows here are the disabled part of what it asks for.
- **#1171** changes `src/button/styles/default/main.styles.css`, which this unit doesn't touch. The two merge in either order.

## Baselines

None is expected to change. No visual row draws a disabled icon button or a checked disabled toggle button outside forced colors, and in forced colors the sheets name system colors for them. `verify` shows it.

## Evidence

- The [container's readings](https://github.com/ausginer/material-x/blob/repo/observations-12/.plan/observations-12/checks/disabled-container.txt) and [probe](https://github.com/ausginer/material-x/blob/repo/observations-12/.plan/observations-12/probes/disabled-container-and-unfolding.browser.test.ts.txt), and the [checked button's readings](https://github.com/ausginer/material-x/blob/repo/observations-12/.plan/observations-12/checks/disabled-toggle.txt) and [probe](https://github.com/ausginer/material-x/blob/repo/observations-12/.plan/observations-12/probes/disabled-toggle.browser.test.ts.txt), in the three engines at `cf722139f`, on `repo/observations-12` (#1187).
- The approach was tried on this branch before the plan was committed: at `58ebc6642`, the rows of #1185 property 1 and #1188 property 1 fail in Chromium, and with the approach every row passes.

## Not read

The dark theme. The colors are the theme's own properties, and no rule here reads the scheme.
