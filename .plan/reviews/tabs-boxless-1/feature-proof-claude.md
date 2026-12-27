# Feature proof of the tab indicator when the former tab has no box (#975 r1)

**Files read at:** `1a92a4a6a`, the head of `material-x/tabs-boxless-1`, against its base `b6add72fc` of #973. No pull request is open yet.

**Subject:** #975 at revision 1, the [report](../../tabs-boxless-1/tabs-boxless-report.md), and the change to `src/tabs/TabCore.ts`, `src/tabs/utils.ts` and one test file.

**Verdict: one finding, of tier A, for the architect.** Every witness of #975 is met in the three engines, and the motion that must stay is the same. The finding is a narrow case that property 1 covers and that the change doesn't reach. It isn't a regression: the base does the same. The unit's `verify` is pending.

| Finding | Tier | About |
| --- | --- | --- |
| reviewer-1: a tab that is selected again goes on with its earlier motion when the former tab is replaced or moved to another set in the same task | A | the source and the contract |

## reviewer-1 (A): the earlier motion goes on when the set has already released the former tab

**Contract.** #975, property 1: the new tab's indicator is in its place with no motion _"when the former tab was removed in the same task"_, and _"also when an earlier motion of the new tab hasn't ended"_. It leaves out one case, a selection in a **later** task than the removal.

**Observed.** The page selects tab B and, about four frames later, tab C. In that same task it closes C and selects B again. With `remove()` alone, B is in place. In these three cases B's first motion goes on, for `mx-tabs` and `mx-link-tabs` ([output](checks/forgotten-tab.txt)):

| In the task of the selection | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| C is replaced by a new tab, or removed and a new tab added before the last one | from 35 to 36px away, 18 frames | from 33 to 42px, 18 to 19 frames | from 16 to 20px, 18 to 19 frames |
| C is moved into a set that is hidden | from 36px, 18 frames | from 39px, 19 frames | from 17px, 18 frames, and from 0px, 15 frames |
| C is moved into a set that is shown | from 36px, 18 frames | from 32 to 42px, 18 frames | from 17 to 24px, 18 frames |

- The distance is where B's motion was, so it changes with the moment.
- The last case is outside the property's words, because C has a box there.
- With no earlier motion of B, each of these cases is in place.
- When the new tab is added after the last one, B is in place too.

**Why it happens.** A join that isn't after the last tab, and a join by another set, make the container drop C at once, in the page's own call. The container then has no former tab, so it never calls `moveIndicatorFrom`, which is where the running motion is ended.

**Whom it reaches.** A page that selects B, then C within about a third of a second, and then replaces C and returns to B. I know no page that does it.

**If it stays.** The line finishes the motion that it had, from near its place. It doesn't come from the window's edge. #975's text then claims more than the package does.

**Required property.** Either B is in its place in these cases too, or the contract leaves them out by name, as it does the selection in a later task. The choice is the architect's.

## What holds

**Property 1.** The [probe](probes/former-tab.browser.test.ts.txt) reads 19 ways to leave or to hide, in 14 combinations of element, variant, direction and layout. Each is in place, with no animation, from the selection's task on, in the three engines ([output](checks/former-tab.txt)):

- the former tab removed, with `display: none`, with the `hidden` attribute, or with a `slot` that doesn't exist;
- the former tab moved into an element that isn't drawn, into a hidden set, or into another shown set;
- the whole set hidden, or out of the document, and back in the same task or later;
- the set in a closed `<details>`, in `hidden="until-found"` or under `content-visibility: hidden`, also with the former tab removed there;
- a tab selected again during its own motion, with the former tab removed or hidden.

Without the check, eight of the 19 start at the window's left edge with no width, in each engine. The other eleven were in place before.

**The reverse.** With a box, the motion runs in each of 14 cases, and its place and width at four moments are equal to those without the check, in 196 of 196 readings in each engine. The cases include a former tab with `visibility: hidden`, `opacity: 0`, `content-visibility: hidden`, `until-found` or `inert`, one that was hidden and is shown again, one that closes just after the selection, and the next selection after one that was drawn in place.

**Property 2.** The row passes at the head and at the base's source. It fails without `contentVisibilityAuto` in Chromium, Firefox and WebKit, and it is the only row that does. It also checks that the browser skips the box. This closes reviewer-4 of #973's proof.

**Reduced motion:** each case that the probe can set up is in place in each engine, for both elements.

**The present rows** keep their expectations: the test file only gained rows.

## Runs

**`verify`: pending.** The branch has no run, because its pull request waits for #973. Firefox's and WebKit's pass of the affected files, and the visual rows, wait for it. No baselines proposal exists at this head, and none is expected, because no resting place changes. If one appears, its inspection is owed.

**Chromium, here:** 326 rows of `tests/tabs` (behavior and `spec`), `reduced-motion` and `private-properties` pass.

**The new rows are stable:** the six passed six more runs in each engine.

**Mutations repeated in the three engines** ([output](checks/mutations.txt)), as failed rows of the changed file:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 0 of 31 | 0 of 31 | 0 of 26, 5 skipped |
| Without the check | 5 | 5 | 5 |
| The check in `TabsCore.ts`, as a skipped call | 1 | 1 | 1 |
| `checkVisibility()` without `contentVisibilityAuto` | 1 | 1 | 1 |
| No motion ever starts (mine) | 9 | 9 | 9 |

The first four rows equal the implementer's record. No mutation is read from that record alone.

## Beside the unit

- **A former tab moved to a shown element that isn't a set,** with the selection in the same task: the line starts from the tab's new place, outside the set. The tab has a box, so #975 doesn't cover it, and the base does the same.

## Not read

- The sizes in the report, which are read from the record only.
- Safari itself, and the painted pixels. The readings are the indicator's box.
