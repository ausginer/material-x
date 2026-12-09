# #183 revision 1 — draft, not posted

Drafted by the architect on 2026-12-07 at `bc6ed6450`. Writing to #183 was refused by the planning session's permission settings, so #183 is still at revision 0. Posting it follows [`findings.md` §A frozen entry](../../.agents/docs/findings.md#a-frozen-entry) and §Amending: edit the body with the text below and the label `tier:A`, post Amendment 1, lock the issue, and run `node .scripts/finding.ts 183 r1`.

## The body

```text
No material-x component follows the user's setting for reduced motion: buttons, lists, text fields, FABs and the ripple animate as usual. When done, with that setting on, movement, size and shape change instantly, while color and opacity still animate and the loading and progress indicators keep the motion that shows they are working. Size: large.

## What happens

- At `ac309bf46`: these transitions and animations of position, size and shape take their time under `prefers-reduced-motion: reduce`, because no rule reads the preference for them: the button's border radius and padding; the split button's border radius and icon rotation; the checkbox's `clip-path` keyframes; the radio's `clip-path`; the FAB's `--_level` and the extended FAB's grid columns and gap; the list item's `--_level` and border radius; the text field's notch, its prefix's and suffix's `transform`, and its label's `translate`, `scale` and `font-size`.
- At `ac309bf46`: the switch, the select, the menu, the navigation item and rail, and the loading and progress indicators each have a hand-written `prefers-reduced-motion` rule. The menu's zeroes its fade as well as its growth.
- At `ac309bf46`: the ripple animates its scale and drift in script and reads no preference. It measures its minimum visible time, 225 ms, from the scale animation's `currentTime`.
- At `bc37ef008`, as `repo:RF-107` read it: every computed transition of those components is the same with and without the preference in Chromium, Firefox and WebKit, and so are the animations that start on a press, on a check and on a FAB's opening. After an arrow key, a sortable list item's `--_level` still transitions for 650 ms in Chromium and Firefox while its flight is instant.

## Why it is a problem

A user who asks the system for less motion gets it from almost every component, for 150 to 650 ms each time. The owner called it a rather global slip in accessibility when `repo:RF-107` was registered.

## Required property

[`repo:RD-148`](https://github.com/ausginer/material-x/blob/material-x/reduced-motion-1/.plan/decisions/RD-148.md), properties 1 to 9; [`repo:RD-84`](https://github.com/ausginer/material-x/blob/main/.plan/decisions/RD-84.md), property 4.

- **Witness of `RD-148` properties 2 to 4:** node rows of `@ydinjs/vite-custom-element-assets` that compile CSS through its `transform`. For each class of property 3, a transition and an animation, as a shorthand and as longhands, find the multiplier in the duration and the delay of each motion segment and in no other. A `transition-property` after a shorthand in the same rule decides the class, one duration over a motion property and a colour gives one duration per property, and an infinite animation is unchanged. Each case of property 4 fails the compile with an error that names the file and the declaration. Expected to fail at `ac309bf46`, which has no such visitor.
- **Witness of `RD-148` properties 1 and 5:** a node row over the built package: the host sheet has one rule that sets the multiplier, `0` under `prefers-reduced-motion: reduce`, and each multiplier in each built sheet names the property that it sets. A mutation in which the visitor writes the source name in the production build fails it. Expected to fail at `ac309bf46`.
- **Witness of `RD-148` property 6:** a node row over `packages/material-x/src`: the only sheets with a `prefers-reduced-motion` rule are the host sheet and the three indicators' sheets, and no source sheet names the multiplier. Expected to fail at `ac309bf46`. The switch's, the navigation item's and rail's, and the indicators' existing reduced-motion rows pass on the repair, with their reduce rules removed.
- **Witness of `RD-148` property 7:** the select's reduced-motion rows, opened and closed under `reduce`, find the menu's fade with its duration without the preference and its growth with `0s`. They replace the rows that read `0s` for every duration. Expected to fail at `ac309bf46`.
- **Witness of `RD-148` property 8:** under `reduce`, a press of `mx-button` finds the ripple's scale and drift animations with a duration of 0 and its exit fade with 150 ms. A press held for longer than 225 ms, with the preference and without it, starts the exit fade during the release's own event dispatch, as a listener that runs after the ripple's in that dispatch finds. Expected to fail at `ac309bf46` under `reduce`. Without the preference it is expected to fail too, by reading: the scale lasts 138 ms.
- **Witness of `RD-148` property 9:** the sortable list's landing rows under reduced motion pass unchanged, and a row finds the same computed `--_drag-duration` and `--_ripple-duration` on an element with the preference and without it.
- **Witness of `RD-84` property 4:** the loading and progress indicators' reduced-motion rows, the #401 rows included, pass unchanged on the repair.

1. **Under `reduce`, a material-x element's motion takes no time, and its colour and opacity keep theirs,** in each engine at `repo:RD-20`'s floor. Each transition and each finite animation of a property that `RD-148` property 3 counts as motion has a duration of `0s`, whatever `--md-*-duration` the consumer sets. Each one of a property that keeps its time has the duration that it has without the preference, the consumer's when one is set. Without the preference nothing changes. Witness: one row per case of the plan's sweep, an element in a state that its attributes or its public behaviour set, which emulates the preference and reads the computed `transition-property` and `transition-duration`, and `animation-name` and `animation-duration`, of the host, of each node of its shadow tree, nested trees included, and of their `::before` and `::after`. Each case names the motion property that it expects, and finds it with a duration over `0s` without the preference, so that no case passes with nothing to read. One row per public `--md-*-duration`, of the button, the checkbox, the radio, the FAB, the list item and the text field, sets it to `1s` and finds the motion at `0s` and the colour or opacity at `1s`. Rows that press a button, check a checkbox, hover a FAB, focus a text field, and lift a sortable list item with a pointer and move it with an arrow key read the animations that run in the element's trees, and find none of a motion property with a duration over 0. Expected to fail at `ac309bf46` for the button, the split button, the checkbox, the radio, the FAB, the list item and the text field in each engine. The arrow-key row is expected to fail in Chromium and Firefox, where the move starts the `--_level` transition. For the elements whose reduce rules `RD-148` property 6 removes, the mutation that leaves the visitor out of `transform` fails their rows.
2. **A resting appearance doesn't depend on an animation's end,** in each engine at `repo:RD-20`'s floor. Under `reduce`, right after a state change, each node of the element's trees has the values of its motion properties that it has without the preference once its animations have finished. Witness: for each state change of property 1's rows that press, check, hover, focus, lift or move, a row reads those values under `reduce` in the task of the change, and compares them with the values without the preference after each animation of the element's trees has been finished. Expected to fail at `ac309bf46` for the same elements as property 1.
3. **A change to the preference takes effect for the next transition or press, without a reconnect,** in each engine at `repo:RD-20`'s floor. That holds for an element connected after the change once another element had been drawn and removed, #401's sequence. Witness: an `mx-button` and an `mx-checkbox`, connected without the preference, then pressed or checked with it, then without it, find the durations of property 1 each time. A row with #401's sequence finds them in the element connected afterwards. Expected to fail at `ac309bf46`.

## Evidence

- At `ac309bf46`, on `material-x/reduced-motion-1`: [the inventory](https://github.com/ausginer/material-x/blob/material-x/reduced-motion-1/.plan/reduced-motion-1/checks/motion-inventory.txt) of every transition and animation in `packages/material-x/src`, with each segment's class, the ripple's script and `compileCSS`'s order of the renaming and `transform`.
- At `ac309bf46`, on `material-x/reduced-motion-1`: [the plan](https://github.com/ausginer/material-x/blob/material-x/reduced-motion-1/.plan/reduced-motion-1/reduced-motion-plan.md), with the sweep's cases and a [size estimate](https://github.com/ausginer/material-x/blob/material-x/reduced-motion-1/.plan/reduced-motion-1/checks/size-estimate.txt).
- At `bc37ef008`: `repo:RF-107`'s [readings](https://github.com/ausginer/material-x/blob/main/.plan/observations-6/checks/reduced-motion.txt) in the three engines.
- At `3410bba45`: the [multiplier's readings](https://github.com/ausginer/material-x/blob/main/.plan/observations-6/checks/motion-visitor.txt) in the three engines: with the multiplier at 0, a motion transition takes no time and a colour keeps its time, with and without a consumer's duration, and for an `!important` rule.

## Not read

- The ripple's wait after a long press, with the preference and without it, is read from `ripple.ts` only.

Revision 1

— ARCHITECT
```

## Amendment 1

```text
### Amendment 1

The contract moves into this body from `repo:RF-107` on `main`, because two decisions change it. On the coordinator's task for #183, by the architect, while planning the repair.

- **`repo:RD-84` property 4,** decided on 2026-12-01 on the owner's answers, keeps the loading and progress indicators' activity motion under reduced motion. `RF-107` property 1 asked for every motion animation to take no time. Property 1 now covers finite animations, and `RD-84` property 4 governs the infinite ones.
- **`repo:RD-148`** records the mechanism that the owner chose in `RF-107`: a multiplier that the build writes into each motion duration, and one rule in the host sheet. It also states `RF-107`'s constraints, the ripple's reading of the preference at each press and its minimum visible time, and the menu's fade. Its properties are named here, with their witnesses.
- **The witnesses** now name each element and observation, and say what fails at `ac309bf46`. A computed duration is the same in the three engines, so most rows fail in each of them before the repair.
- **The description** names the indicators, and the tier is `RF-107`'s, A.

> No material-x component respects the user's setting for reduced motion: buttons, lists, text fields, FABs and the ripple all animate as usual. When done, with that setting on, movement, size and shape change instantly, while color and opacity still animate. Size: large.
>
> Record: `repo:RF-107`.
>
> — COORDINATOR

— ARCHITECT
```
