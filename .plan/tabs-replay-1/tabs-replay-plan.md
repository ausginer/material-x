# The tab indicator's motion is a transition: the plan

**By the architect, 2026-12-22, on `material-x/tabs-replay-1`, from `main` at `55f1570bb`,** for #745. The motion's contract is property 8 of [`repo:RD-160`](../decisions/RD-160.md), which stands as written. The other properties and the witnesses are in #745. One branch and one pull request, which closes #745. The same session decides and implements, as a trial that the owner approved on 2026-12-22.

## The design

**The active indicator's motion is a CSS transition of its `transform`, in the tab's sheet, and no longer a CSS animation that a custom state starts.** When the page selects a tab after another, the tab's script draws the indicator at the former tab's place and width with no transition, reads the layout, and removes what it wrote. The sheet's transition then moves the indicator from there to its own place.

What follows from it:

1. **Nothing says afterwards that the tab was selected by a motion.** No custom state, custom property or inline style stays once the selection's call has returned, so nothing has to be cleared and no listener clears it.
2. **A lost box takes the motion along.** An engine starts a transition only from the style that it computed for the element before. An element that wasn't rendered, or was out of the document, has none when its box returns.
3. **A motion that starts while another runs on the same indicator starts over,** at the former tab's place. The script ends the running one before it reads the indicator's own place. On `main`, that reading is taken while the indicator still moves, so a tab that is selected again during its own motion starts at a wrong place.
4. **The build's multiplier reaches the transition,** as it reached the animation, so reduced motion still takes no time ([`repo:RD-148`](../decisions/RD-148.md)).

**Rejected:**

- **To clear the state on each way to lose the box.** No event reports a box that is lost before the animation starts. A `ResizeObserver` reports it only in a later frame, and a box that returns in the same task is never reported.
- **To clear the state right after the animation is created.** An animation ends when its name leaves the computed style.
- **`Element.animate()`.** Its animation goes on while the indicator has no box and shows the rest of the motion when the box returns, no sheet holds its duration, and property 8 of `repo:RD-160` rules it out.

## The readings

[The probe](probes/tabs-transition.browser.test.ts.txt) loses and returns the box in 42 ways: by each cause of #745, for the container and for an ancestor; in the selection's task, in it after a layout read, and once the motion has started; and for ten frames or within one task. [Its output](checks/tabs-transition.txt), for Chromium, Firefox and WebKit:

| Reading | `main` | The transition |
| --- | --- | --- |
| Ways in which the indicator is in place, with no animation, from the task of the return on | 6 of 42 in each engine | 42 of 42 in each engine |
| Where the motion of a tab that is selected again during its own motion starts, from the former tab's indicator | 142px to 162px away | 0px |
| The indicator's place on each frame of a plain selection | the same curve | the same curve |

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
   - the running motion not ended before the indicator's own place is read.
6. **The record:** a report in this directory.

**What stays as it is.** A selection while the indicator has no box draws it in place when the box comes. A box that is hidden and shown in one task with no style read between them was never lost, and its motion goes on.
