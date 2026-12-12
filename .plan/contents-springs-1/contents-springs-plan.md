# Values that animations move, on elements with a box — plan

The plan of [`repo:RD-168`](../decisions/RD-168.md), for #728. It holds the readings, the audit and the work. The decision holds the properties, and #728 holds the witnesses. Written 2026-12-12 by the architect, on `material-x/contents-springs-1` from `origin/main` at `5b774957c`.

## Readings

**The probe:** [`probes/contents-springs.browser.test.ts.txt`](probes/contents-springs.browser.test.ts.txt), run at `5b774957c` in Chromium, Firefox and WebKit under Playwright. **Its output:** [`checks/contents-springs.txt`](checks/contents-springs.txt). Every reading goes through a ResizeObserver on an element whose size is drawn from the animated value. Between the start of a recording and its end, the probe awaits frames with `requestAnimationFrame` alone and reads nothing from style or layout. Each line counts the frames and the observer's deliveries in them.

- **The mechanism, without material-x.** A registered `<number>` that inherits is moved on an outer `<div>`, and an inner `<div>`'s width is drawn from it. Three animations are read: a Web Animation, a CSS transition and `Spring`, each lasting about 4 s. In 40 frames, Firefox delivers 2 to 4 sizes when the outer element is `display: contents`, and 39 when it is `display: block`. Chromium and WebKit deliver 39 in both cases. A `getComputedStyle` after the recording finds the current value in every case, because Firefox's style flush from script updates the animations it throttles.
- **A button's press.** A real mouse press on `mx-button`, with a slotted element whose width is drawn from `--_press`, read over 30 frames pressed and 30 released. In Firefox, the host as it ships (`display: contents`) delivers 3 sizes pressed and 1 released. The last of each is the target, drawn when the animation finishes. With the host forced to `inline-flex` it delivers 21 and 13. Chromium and WebKit deliver 21 to 22 and 13 to 15 in both cases.
- **The repair on the real button.** `Spring` on `--_press`, with the host `display: contents` as it ships. In Firefox, the spring on the host delivers 3 and 1, and the same spring on the native `.host` delivers 21 and 13, as Chromium and WebKit do in both cases.
- **A standard group's squeeze.** A real mouse press on the middle member of three, read on each member's `.host` border box. In Firefox each member delivers 3 sizes pressed and 4 released. Chromium delivers 15 and 17 to 18, and WebKit 12 and 16 to 17.
- **The FAB's elevation on hover.** The real mouse moved onto `mx-fab`, with a slotted element whose width is drawn from `--_level`, read over 40 frames. In Firefox the host as it ships delivers 3 sizes, and with the host forced to `inline-flex` 21. Chromium and WebKit deliver 21 to 22 in both cases.

**Gecko's source.** In `dom/animation/KeyframeEffect.cpp`, `KeyframeEffect::CanThrottle()` returns `true` when `GetStyleFrame()` is null, with the comment that an effect whose target has no frame needs no update on the main thread. The comment's example is a `display: none` subtree. An element with `display: contents` has no frame, and its descendants inherit its animated values and draw them. Read on 2026-12-12 from the `gecko-dev` mirror's `master`, at a commit that the mirror didn't name. The owner's Firefox 160 profile of Storybook (#728's first comment, not tracked) agrees: after the release, style runs every 130 to 170 ms, from other causes.

**Why CI missed it.** The rows of `repo:RD-156` read `getComputedStyle` or `getAnimations()`, which flush style. Firefox then updates the throttled animation, so the rows read the current value.

## The audit

Every `Spring`, every other Web Animation, and every CSS transition and animation in `packages/*/src`, read on `main` at `5b774957c` and on the open stack's branches: #721 `material-x/spring-list-press-1`, #725 `material-x/actions-lift-1`, #726 `material-x/link-drag-press-1`, #727 `material-x/spring-switch-1`, and #713 `material-x/tabs-1`. The hosts whose sheets set `display: contents` are the button family's, the split button's, the chip's, the dialog's, the FAB's, the navigation item's, the search bar's and view's, and on #713 the tab's.

| What moves | On | Box | Affected |
| --- | --- | --- | --- |
| `--_press`, `Spring` in the press module (`button/press.ts` on `main`, `core/animations/press/press.ts` on #721 and above) | the button family's host | none | **yes** |
| `--_squeeze-before`, `--_squeeze-after`, `Spring` in `button-group.ts` | each standard group member's host | none | **yes** |
| `--_level`, CSS transition in `fab/styles/default/main.styles.css` | `mx-fab`'s and `mx-link-fab`'s host | none | **yes** |
| `--_press`, the same module, on #721 and #727 | `mx-list-*-item`'s host, `mx-switch`'s host | yes | no |
| `--_level`, CSS transition in `list/styles/item/main.styles.css` | the list item's host | yes | no |
| the button's resting corners and spaces, its colours, the extended FAB's unfold, the dialog's opacity | `.host` and its children | yes | no |
| the ripple's three Web Animations | `.ripple` | yes | no |
| the navigation item's and the tab's indicators | `.indicator` | yes | no |
| `translate` and `z-index`, Web Animations in `packages/drag` | the dragged item and its rows | the consumer's element | no: they don't inherit, so nothing below the target draws them |

## The stack

None of #721, #725, #726, #727 or #713 waits for this unit, and this unit changes none of their properties. The list items' and the switch's press values are on hosts with a box, so `RD-168` property 1 holds for them as they are. The implementation starts once #721 is on `main`, because the press module moves there, by merging `main` into this branch. #726 and #727 change the same module: the one that merges after this unit, or before it, takes the other's change in the usual merge.

## Work

1. The press module moves the press value on an element that its caller gives, and keeps its lifecycle on the host. The button family gives its native element. The list items and the switch give their host, as now.
2. The standard group moves each member's squeeze values on the member's native element, from the registry that `useButtonBehavior` fills.
3. The FAB declares its level and the level's transition on its native element. The elevation layers that the native element draws are computed from the level there: the FAB's sheet declares the layers on `.host` again, or the shared elevation sheet computes them where the level is set. The implementer chooses, and records which.
4. `Spring`'s JSDoc in `@ydinjs/core` gets `RD-168` property 5's sentence.
5. The rows that read the press value from the host's `getAnimations()` read it from the element that the press module moves.
6. #728's witnesses, in the files that #728 names.

**Stopping condition.** A witness that passes in Firefox at `5b774957c`, or a reading that a value moved on a native element still doesn't reach a descendant at frame rate, stops the unit and returns to the architect.

## Witness 2's form

The implementer's [report](report.md) reads #728's witness 2 passing under its second change, M2: the squeeze springs on the members' hosts and the press value on the native element. The architect read the row's form again at `ded204d76`, in Firefox. **The probe:** [`probes/witness-2-form.browser.test.ts.txt`](probes/witness-2-form.browser.test.ts.txt). **Its output:** [`checks/witness-2-form-firefox.txt`](checks/witness-2-form-firefox.txt).

- **Counted from the press, with every member's spring slowed.** The first and the last members draw 33 to 35 sizes in 40 frames under M2, and 35 at the head. The pressed member's press moves on its native element in the same frames, and Firefox then draws the hosts' squeezes at each frame too. The readings don't settle why: the press is an animation that Firefox doesn't throttle, and the width that it draws also lays the page out again, which the observer reads. Either way, this form can't tell `RD-168` property 3 apart from M2.
- **Counted once the pressed member's animations have ended.** The middle member's spring is left as it ships, and the first and the last members' springs are slowed. After the press, the probe waits 25 frames, about 415 ms, until no animation of the middle member or of its shadow tree runs. The only animations still running are then the first and the last members' squeezes. In the next 40 frames, those two members draw 40 sizes each at the head and none under M2. The middle member draws none in either state, because nothing that it draws moves then.
- **What this changes.** #728's witness 2 takes the second form, from its revision 2. `RD-168` doesn't change, and nothing in this unit's source does. No reading says that a value moved on a native element misses a frame, so the stopping condition above isn't met.

## For the owner: a report to Gecko

Filing it is the owner's choice. Nobody checked Bugzilla for a duplicate, because it refused the architect's automated search. The reduced case:

```html
<!doctype html>
<style>
  @property --x {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }
  #outer {
    display: contents;
  }
  #inner {
    width: calc(var(--x) * 300px);
    height: 20px;
    background: teal;
  }
</style>
<div id="outer"><div id="inner"></div></div>
<script>
  outer.animate([{ '--x': 0 }, { '--x': 1 }], {
    duration: 3000,
    fill: 'forwards',
  });
</script>
```

- **Expected:** the bar grows smoothly for 3 s, as it does in Chromium and Safari, and in Firefox with `#outer { display: block }`.
- **Actual, in Firefox:** the bar is still, or moves only when something else restyles the page, and jumps to 300px when the animation finishes. A CSS transition of `--x` on `#outer` does the same. A `getComputedStyle()` from script draws the current value.
- **Probable cause:** `KeyframeEffect::CanThrottle()` returns `true` when the target has no frame, but a `display: contents` element's descendants inherit its animated values and draw them.
