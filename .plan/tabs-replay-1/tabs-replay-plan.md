# The tab indicator's motion is a transition: the plan

**By the architect, 2026-12-22, on `material-x/tabs-replay-1`, from `main` at `55f1570bb`,** for #745. The motion's contract is property 8 of [`repo:RD-160`](../decisions/RD-160.md), which stands as written. The other properties and the witnesses are in #745. One branch and one pull request, which closes #745. The same session decides and implements, as a trial that the owner approved on 2026-12-22.

**Amended 2026-12-23** after the [feature proof](../reviews/tabs-replay-1/feature-proof-claude.md), by agreement with its reviewer: a box that skips its content, in points 2, 5 and 6 of the design, in the readings and in _What stays as it is_, and the witness of a tab that is selected again. #745 has both from revision 5 on. Point 2 said that a lost box takes the motion along and named no box that keeps its style. The last section said that a selection while the indicator has no box draws it in place, which was wrong for a skipped one.

## The design

**The active indicator's motion is a CSS transition of its `transform`, in the tab's sheet, and no longer a CSS animation that a custom state starts.** When the page selects a tab after another, the tab's script draws the indicator at the former tab's place and width with no transition, reads the layout, and removes what it wrote. The sheet's transition then moves the indicator from there to its own place.

What follows from it:

1. **Nothing says afterwards that the tab was selected by a motion.** No custom state, custom property or inline style stays once the selection's call has returned, so nothing has to be cleared and no listener clears it.
2. **A lost box takes the motion along.** An engine starts a transition only from the style that it computed for the element before. An element that wasn't rendered, or was out of the document, has none when its box returns. A box that only skips its content isn't lost, and points 5 and 6 are about it.
3. **A motion that starts while another runs on the same indicator starts over,** at the former tab's place. The script ends the running one before it reads the indicator's own place. On `main`, that reading is taken while the indicator still moves, so a tab that is selected again during its own motion starts at a wrong place.
4. **The build's multiplier reaches the transition,** as it reached the animation, so reduced motion still takes no time ([`repo:RD-148`](../decisions/RD-148.md)).
5. **A tab that is selected while the browser doesn't draw its indicator starts no motion.** `checkVisibility()` with `contentVisibilityAuto` says so for an indicator without a box and for one in a box that skips its content: a closed `<details>`, a `hidden="until-found"` section, or one under `content-visibility`. The script asks after it has ended a motion that still runs, so an earlier motion of that tab doesn't show either.
6. **The motion starts in the selection's task.** The script reads the layout once more after it has removed what it wrote. Without that read, Chromium starts the transition only when it next draws the indicator. In a box that closes in the selection's task, that is when the box opens again, however late.

**Rejected:**

- **To clear the state on each way to lose the box.** No event reports a box that is lost before the animation starts. A `ResizeObserver` reports it only in a later frame, and a box that returns in the same task is never reported.
- **To clear the state right after the animation is created.** An animation ends when its name leaves the computed style.
- **`Element.animate()`.** Its animation goes on while the indicator has no box and shows the rest of the motion when the box returns, no sheet holds its duration, and property 8 of `repo:RD-160` rules it out.
- **Point 6 without point 5.** In Firefox, a transition that starts in a closed box waits for the first drawing, so a tab that is selected in a closed `<details>` would play the whole motion when it opens. On `main` it doesn't.
- **To leave a skipped box out of the contract,** with no code for it. In Chromium, the transition would then replay a whole motion where `main` doesn't.

## The readings

[The probe](probes/tabs-transition.browser.test.ts.txt) loses and returns the box in 42 ways: by each cause of #745, for the container and for an ancestor; in the selection's task, in it after a layout read, and once the motion has started; and for ten frames or within one task. [Its output](checks/tabs-transition.txt), for Chromium, Firefox and WebKit:

| Reading | `main` | The transition |
| --- | --- | --- |
| Ways in which the indicator is in place, with no animation, from the task of the return on | 6 of 42 in each engine | 42 of 42 in each engine |
| Where the motion of a tab that is selected again during its own motion starts, from the former tab's indicator | 142px to 162px away | 0px |
| The indicator's place on each frame of a plain selection | the same curve | the same curve |

**A box that skips its content** has probes of its own, [the architect's](probes/skipped-box.browser.test.ts.txt) and [the reviewer's](probes/skipped-box-review.browser.test.ts.txt), with [one output](checks/skipped-box.txt). The boxes are a closed `<details>`, `hidden="until-found"` and `content-visibility: hidden`, and one under `content-visibility: auto` that is scrolled away:

| Reading, in the three engines | The design |
| --- | --- |
| A tab is selected while the box is skipped; in a `<details>` and under `content-visibility: hidden`, also again during its own motion | in place: with no animation from the task of the opening on in a `<details>` and under `content-visibility: hidden`, and from the first frame on in the others, where the probe reads the place alone |
| The box is skipped after the selection and drawn again one second later | in place from the third frame on at the latest |
| The 42 ways above | 42 of 42 |

## The work

1. **The script,** `moveIndicatorFrom` in `src/tabs/TabCore.ts`, and **the sheet,** `src/tabs/styles/tab/main.styles.css`, as designed. The two states, the two `@keyframes`, the two private properties and the two listeners go.
2. **The rows** of #745, in `tests/tabs/tabs-reduced-motion.browser.test.ts`. The rows that hide the tabs after the motion no longer wait for its end event, which clears nothing now.
3. **`tests/reduced-motion.browser.test.ts`:** the row of `mx-tab` reads the `transform` transition in place of the keyframes. The transition is in the sheet for every tab, so the row selects nothing.
4. **The documentation:** `tabs.mdx` says that the indicator moves, and stays true.
5. **Mutations,** each alone, each failing a row:
   - `src/tabs` of `55f1570bb`, where the rows that wait for the motion's start wait for `animationstart`;
   - the same without its `animationcancel` listener;
   - the sheet without the transition;
   - no layout read between the former place and the own one;
   - the running motion not ended before the indicator's own place is read;
   - no motion while the indicator's own motion runs;
   - no last layout read;
   - the test of the indicator's width in place of `checkVisibility()`;
   - `checkVisibility()` before the running motion is ended.
6. **The record:** a report in this directory.

## What stays as it is

- A selection while the indicator has no box draws it in place when the box comes.
- A box that is hidden and shown in one task with no style read between them was never lost, and its motion goes on.

**What a skipped box may still show,** which #745's property 3 leaves out by name. The indicator ends in its place in each case, and `main` does both:

- **The rest of the motion,** when the box is skipped after the selection and drawn again before the motion's duration has passed.
- **The place where the motion was when the box was skipped, for at most two frames** after the box is drawn again. The transition of a plain element in a `<details>` does it too in Chromium and Firefox, so it is the browser's drawing. No event reports a box that starts to skip its content, except one under `content-visibility: auto`.

**One change from `main`:** when a page puts tabs into a `content-visibility: auto` box that is in view and selects another tab in the same task, the indicator is in its place at once. The browser still counts a box that it has never drawn as skipped. In Chromium, `main` plays the motion there, from a place that nobody has seen. Once the box has been drawn, a selection moves the indicator as before.
