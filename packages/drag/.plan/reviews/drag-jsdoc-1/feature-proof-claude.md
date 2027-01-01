# The JSDoc of `@ydinjs/drag` by the rule: feature proof

**Lens:** `reviewer`, feature proof of [#1369](https://github.com/ausginer/material-x/pull/1369), for #1296. The contract is [`repo:RD-260`](../../../../../.plan/decisions/RD-260.md) properties 1 to 6 and 9, and [`documentation.md` §5](../../../../../.agents/docs/documentation.md#5-source-comments). Requested by the coordinator on 2027-01-01.

**Commit read:** `7a023cb41` on `drag/jsdoc-1`, from `main` at `2ab179851`.

**After the repairs:** the unit is accepted at `4de63267b`, as the [second recheck](#second-recheck-at-4de63267b) says, once `verify` passes there. The verdict below is the one on `7a023cb41`.

**Verdict:** no condition that a caller has to meet is lost, and the built code is the same. Two sentences or examples can mislead a reader, `reviewer-1` and `reviewer-2`, and the unit isn't accepted before they are answered. `reviewer-3` to `reviewer-5` are smaller.

## Scope

**Covered:** each JSDoc that differs in the 13 source files, the record, its probes and outputs, the status sentences of `repo:RD-260`, and the pull request's description.

**Not covered:** the JSDoc that the record lists as left, except where a changed one depends on it. The site's rows weren't run again.

**CI:** `verify` passed on `7a023cb41`, with the browser jobs in Chromium only.

**Baselines:** no proposal is owed, because nothing that is drawn changes.

## Findings

### `reviewer-1` (tier B): `dropTargets` says that an accepted drop stays where it was dropped, and it doesn't

- **Where:** `src/free-drag/drop-targets.ts:170`: _"An accepted drop stays where it was dropped, so commit it in `onEnd`, as here."_
- **Current behavior:** at the release, the library restores the inline styles that the lift wrote, before `onEnd` runs. An accepted drop that nothing commits is back at its old place.
- **Why it is a problem:** the sentence gives a false reason for a condition that the caller has to meet. A reader who believes it can leave the commit out. The new JSDoc of `freeDrag` says the opposite, and rightly: the library restores the styles that it wrote.
- **Evidence:** the row _an accepted drop that nothing commits is back at its old place_ of the [probe](probes/review.browser.test.ts.txt), in the three engines. In the code, `FreeDragOperation.settle` names no landing for an accepted drop, and `Session.#conclude` releases the lift before `end`.
- **From before the unit:** the first half of the sentence. The unit made it the reason for the commit, with "so".
- **Required property:** the text on an accepted drop is true of a page that commits nothing, and says what happens without the commit.

### `reviewer-2` (tier B): the example of `items` cancels the drag when the dragged item is at the start

- **Where:** `src/sortable/behavior.ts:35`: _"a row is added during a drag"_, with `prepend`.
- **Current behavior:** when the item's gap is the first one, as at the start of a drag of the first row, `prepend` ends the drag with `canceled` and `sortable:collection-invalidated`. A gap survives only while its two neighbors stay next to each other, or while it stays at the same end of the list (`reconcileCollection`).
- **Why it is a problem:** neither `items` nor `SortableController.invalidate`, both rewritten, says that a change next to the gap cancels the drag. The example shows a change that does it for the first row, and the text presents it as a way to go on. Only the README says _"a lost neighbor or a removed item cancels the drag"_.
- **Evidence:** the row _a row prepended while the gap is at the start_ of the probe, in the three engines. The implementer's row of the same example moves the item down before it calls `prepend`, so it doesn't meet this.
- **Not a lost condition:** the old text didn't say it either.
- **Required property:** a reader of the example, or of the member that it calls, learns that such a change can end the drag.

### `reviewer-3` (tier C): four sentences give the reader nothing to do

Each is true, and each was in the old text in other words. Property 2 of `repo:RD-260` asks that the reader can act on an edge case, and the unit rewrote these sentences.

- **`y`, `src/sortable/y.ts:124`:** _"To find the nearest row, the library measures only rows that it hasn't measured since the last of these: those between the placeholder and the pointer, and one beyond."_ The sentence before it has the whole action. This one explains which rows are measured, "the last of these" has no clear reference, and what goes wrong without the call isn't said. This JSDoc had grown three times in a row before.
- **`landing`, `src/shared/landing.ts:116`:** _"The flight is added to the other animations of the visual, which is above its siblings until the flight ends."_
- **`landing`, the same paragraph:** _"and a `duration` function is still called."_
- **`layoutAnimation`, `src/sortable/layout-animation.ts:256`:** _"and its running one ends."_

### `reviewer-4` (tier C): `FreeDragController.invalidate` asks for a call that isn't needed

- **Where:** `src/free-drag.ts:46`: _"Makes the library read the bounds again, and during a drag the drop targets, at their next use. Call it when they move or change size"_.
- **Current behavior:** "during a drag" limits only the targets, so the bounds seem to need the call between drags too. Without an operation the call does nothing, and each activation marks the bounds stale by itself (`src/free-drag/behavior.ts:116`).
- **Why it is a problem:** a page adds calls that do nothing. `SortableController.invalidate` does say that none is needed between drags. The old text had the same limit, but not the instruction to call it.
- **Required property:** the text says when the call is needed, for the bounds as for the targets.

### `reviewer-5` (tier C): the example of `Drag.requestStep` doesn't say where its code goes

- **Where:** `src/kernel/drag.ts:58`.
- **Current behavior:** the example uses `drag`, whose type is only on the fence's line, which a reader doesn't see. The text doesn't say that `drag` is the one that `activate` receives, or that the listener is added there. `documentation.md` §5.4 asks that the text says what such a name is.
- **Required property:** the text says what `drag` is and where the code belongs.

## No condition is lost

I listed the conditions from the base's text before I read the new text or the record's list, and found each one in the new text:

- **`draggable`:** the connected root, the three styles of a handle, drawing in `start`, hooks as methods, nested roots, and `Escape`.
- **`Drag.requestStep` and `DraggableController`:** writing through a step from outside a hook, one run for the same function, no receiver, `null` after the drop or the decision, the scope of one operation, and calling methods on the controller.
- **`Behavior.activate`:** what can fail goes there, and what `null` and a throw give.
- **`items`:** no duplicates, DOM order, when the array is kept, both ways to change it with the two time limits, and the four callbacks in which it is never changed.
- **`PlaceholderFactory`, `y`:** the detached element, the inline size and margins, the order of the centers with its three cases, and the distance with its two cases.
- **`Lifter`, `acquire`:** one for each controller, `cancelLanding` in `use`, the first statement of `activate`, before any other `drag.use`, and the visual's single 2D box.

One fact went on purpose, and rightly: that without `landing` no landing target is measured. The caller does nothing differently for it. The record's 62 rows agree with my list.

## The other properties

| Property | Result |
| --- | --- |
| 1, the order | Holds. Each rewritten JSDoc starts with what the thing does or is for |
| 2, the place of an edge case | Holds except for `reviewer-3` |
| 3, who owes an example | Holds. The seven examples are on the declarations whose use needs several calls or a callback |
| 4, a new fact goes to its place | Holds |
| 5, the form | Holds. `just jsdoc-examples` ends without an error, and the implementer's hover probe gives the same output on a build of mine |
| 6, which JSDoc | Holds |
| 9, drag's task | The two status sentences name #1369, as `documentation.md` §6 asks |

- **The built code is the same.** I built both commits myself. The 61 JavaScript and declaration files are equal without comments, and the control differs. The tokens of the 13 sources are equal too.
- **The examples work in the three engines.** A script found each of the seven examples of the sources, without its imports, in the implementer's probe, word for word. Their rows and eight of mine pass in Chromium, Firefox and WebKit, against the sources and the published build: 30 of 30 in each ([output](checks/runs.txt)).
- **New claims that my rows confirm:** a position written in `onDrop` is lost, `data-drop-over` goes on `Escape` and on a destruction, arrow keys need the focus in the handle when there is one, a destruction gives no `onEnd`, `y` follows a pointer beside the list, an arrow made at each request runs each time, and a dialog stays open on `Escape`.
- **Drag's own test files weren't run again,** because the unit changes no test and the program is the same. No mutation is owed for the same reason, so none is repeated and none is read from the record.

## The `comments` pass

It read the diff from `55b8f56d5` to `7a023cb41`. It found no lost condition and six findings. I confirmed each in the code: `reviewer-1`, `reviewer-3` and `reviewer-4` are five of them. I don't report the sixth, that _"`requestDestroy()` during a drag ends it without `onEnd`"_ is out of place in `sortable`. It says what goes wrong when the condition before it, one controller for a changing list, isn't met, and §5.4 puts that there.

**Files that it read:**

- **Whole:** `free-drag.ts`, `free-drag/behavior.ts`, `free-drag/bounds.ts`, `free-drag/domain.ts`, `free-drag/drop-targets.ts`, `free-drag/geometry.ts`, `free-drag/operation.ts`, `kernel/admission.ts`, `kernel/behavior.ts`, `kernel/drag.ts`, `kernel/gesture.ts`, `kernel/session.ts`, `shared/focus.ts`, `shared/invalidation.ts`, `shared/landing.ts`, `sortable/axis.ts`, `sortable/behavior.ts`, `sortable/collection.ts`, `sortable/domain.ts`, `sortable/keyboard.ts`, `sortable/layout-animation.ts`, `sortable/operation.ts`, `sortable/placement.ts`, `sortable/xy.ts` and `sortable/y.ts`.
- **In part:** `draggable.ts` (the diff), `lift.ts` and `sortable.ts`.

**Its growth report:**

```text
packages/drag/src/sortable/y.ts | y | 131 -> 182 words (+51) | growths in a row on main before it: 3, from 7 words
packages/drag/src/draggable.ts | draggable | 179 -> 240 words (+61) | growths in a row on main before it: 1, from 151 words
packages/drag/src/sortable/layout-animation.ts | layoutAnimation | 34 -> 62 words (+28) | growths in a row on main before it: 1, from 20 words
packages/drag/src/sortable/placement.ts | PlaceholderFactory | 43 -> 71 words (+28) | growths in a row on main before it: 1, from 10 words
packages/drag/src/sortable.ts | sortable | 5 -> 158 words (+153) | no growth on main before it
packages/drag/src/free-drag.ts | freeDrag | 4 -> 109 words (+105) | no growth on main before it
packages/drag/src/lift.ts | Lifter | 26 -> 96 words (+70) | no growth on main before it
packages/drag/src/sortable/behavior.ts | SortableConfig.items | 162 -> 223 words (+61) | no growth on main before it
packages/drag/src/kernel/drag.ts | Drag.requestStep | 139 -> 197 words (+58) | no growth on main before it
packages/drag/src/free-drag/drop-targets.ts | dropTargets | 63 -> 116 words (+53) | no growth on main before it
packages/drag/src/kernel/gesture.ts | DraggableController.requestStep | 55 -> 96 words (+41) | no growth on main before it
packages/drag/src/lift.ts | Lifter.acquire | 78 -> 116 words (+38) | no growth on main before it
packages/drag/src/kernel/behavior.ts | Behavior.activate | 30 -> 58 words (+28) | no growth on main before it
packages/drag/src/kernel/gesture.ts | DraggableController.requestDestroy | 8 -> 34 words (+26) | no growth on main before it
packages/drag/src/sortable.ts | SortableController.invalidate | 20 -> 43 words (+23) | no growth on main before it
packages/drag/src/kernel/gesture.ts | DraggableController | 19 -> 40 words (+21) | no growth on main before it
packages/drag/src/free-drag.ts | FreeDragController.invalidate | 17 -> 35 words (+18) | no growth on main before it
packages/drag/src/kernel/gesture.ts | DraggableController.requestCancel | 10 -> 23 words (+13) | no growth on main before it
packages/drag/src/shared/landing.ts | landing | 63 -> 75 words (+12) | no growth on main before it
packages/drag/src/kernel/drag.ts | Drag.requestCancel | 9 -> 19 words (+10) | no growth on main before it
```

## Recheck at `14c5b5462`

Requested by the coordinator on 2027-01-01, after the repair of `reviewer-1` to `reviewer-5`.

**Verdict:** the five findings are closed, and the unit is accepted at `14c5b5462`. `verify` passed on it, with the browser jobs in Chromium only. One new finding, `reviewer-6`, is on two texts that the unit didn't change, and doesn't hold it.

**Scope:** the eight source files that the repair changes, its new rows, and the record's answers. For each changed text I read whether the code does what it says, and whether a caller who follows it gets that. The rest of the unit wasn't read again.

| Finding | Result | What shows it |
| --- | --- | --- |
| `reviewer-1` | **Closed** | An accepted drop on a target that nothing commits is back at its old place, also with a `landing` |
| `reviewer-2` | **Closed** | The text at `SortableController.invalidate` matches `reconcileCollection`. A row added on either side of the placeholder, or moved there, cancels the drag. One added beyond a neighbor, two far rows swapped, and a row removed beside the item's old place don't. A neighbor or the item itself removed in `onEnd` leaves the drop accepted |
| `reviewer-3` | **Closed** | The four sentences are gone, and none held a condition. What `y` says instead is true: without the call, the placeholder goes to the wrong place after a row grows |
| `reviewer-4` | **Closed** | Bounds and targets that change between two drags are right in the next one without a call. During a drag they need it |
| `reviewer-5` | **Closed** | The text says what `drag` and `measure` are and where the code goes. `items` says what `controller` is |

- **The runs:** the implementer's 17 rows and 15 of mine pass in Chromium, Firefox and WebKit against the sources, 32 of 32 in each ([probe](probes/recheck.browser.test.ts.txt), [output](checks/recheck-runs.txt)). I didn't run them against the published build, where the implementer's 17 pass in Chromium.
- **Only comments changed:** the eight files are equal without comments. The seven examples are in the probe word for word, and `just jsdoc-examples` ends without an error.
- **Mutations:** none is owed, because the program is the same. None is repeated, and none is read from the record.
- **Baselines:** no proposal is owed.

### `reviewer-6` (tier B, from before the unit): two other texts still say that an accepted drop stays where it was dropped

- **Where:** `README.md:134`, _"**An accepted drop stays where it was dropped:** nothing lands into the target, and `onEnd` commits the new parent or position"_, and `FreeDragConfig.onDrop` at `src/free-drag/behavior.ts:19`, _"accept to keep the visual where it was dropped"_.
- **Current behavior:** as in `reviewer-1`, the element is back at its old place unless the page commits the drop.
- **Why it is a problem:** the README now says the opposite of the repaired JSDoc of `dropTargets`. Both texts also say to commit in `onEnd`, so a reader who follows them whole gets the right result.
- **Why it doesn't hold the unit:** the unit changes neither text, and the README is outside #1296. My proof named only the sentence in `dropTargets`.
- **Required property:** each text on an accepted drop is true of a page that commits nothing.

### Two cases that the cancel rule's text leaves out

I don't report them as findings. Each is rare, and a sentence for it would cost every reader more than it gives.

- **An arrow key with a change in `onStart`:** the gap is then already where the key moves the item, while the placeholder is still beside the item. So a row removed at the new gap cancels the move, and a row added beside the placeholder doesn't.
- **The only item of a list:** each `invalidate()` cancels its drag, because its gap has no neighbor. That drag has nothing to reorder.

### The `comments` pass of the recheck

It read the diff from `634402adc` to `14c5b5462` and has no findings.

**Files that it read:**

- **Whole:** `free-drag.ts`, `free-drag/behavior.ts`, `free-drag/bounds.ts`, `free-drag/drop-targets.ts`, `free-drag/operation.ts`, `kernel/drag.ts`, `shared/landing.ts`, `sortable.ts`, `sortable/behavior.ts`, `sortable/collection.ts`, `sortable/domain.ts`, `sortable/operation.ts` and `sortable/y.ts`.
- **In part:** `sortable/layout-animation.ts` (without lines 61 to 97), `sortable/rect-index.ts`, `sortable/linear-shift.ts` and `lift.ts`.

**Its growth report:**

```text
packages/drag/src/sortable/y.ts | y | 182 -> 162 words (-20) | growths in a row on main before it: 3, from 7 words
packages/drag/src/sortable/layout-animation.ts | layoutAnimation | 62 -> 57 words (-5) | growths in a row on main before it: 1, from 20 words
packages/drag/src/sortable.ts | SortableController.invalidate | 43 -> 80 words (+37) | no growth on main before it
packages/drag/src/sortable/behavior.ts | SortableConfig.items | 223 -> 257 words (+34) | no growth on main before it
packages/drag/src/kernel/drag.ts | Drag.requestStep | 197 -> 214 words (+17) | no growth on main before it
packages/drag/src/free-drag.ts | FreeDragController.invalidate | 35 -> 45 words (+10) | no growth on main before it
packages/drag/src/free-drag/drop-targets.ts | dropTargets | 116 -> 123 words (+7) | no growth on main before it
packages/drag/src/shared/landing.ts | landing | 75 -> 48 words (-27) | no growth on main before it
```

## Second recheck, at `4de63267b`

Requested by the coordinator on 2027-01-01, after the repair of `reviewer-6`. The repair is read against `c02defbf0`.

**Verdict:** `reviewer-6` is closed, there is no new finding, and the unit is accepted at `4de63267b`. `verify` was still running there when this was written, and the unit isn't proposed for merging before it passes.

**Scope:** the JSDoc of `FreeDragConfig.onDrop`, the README's paragraph on drop targets, and the record's answer. Nothing else was read again.

- **Both texts are true.** The lift's release puts back every style that it wrote, and an accepted drop starts no landing, so without a commit the element is back at its old place. `onEnd` runs after the release, so a position written there stays.
- **A reader knows what to do.** Each text says to commit in `onEnd`, and then what happens without it. They now agree with the JSDoc of `dropTargets`.
- **No condition is lost.** The old JSDoc had two: commit in `onEnd`, after the release, and write no position in `onDrop`. Both are there. What went, _"accept to keep the visual where it was dropped"_, was the false sentence.
- **Only comments changed in the code:** `free-drag/behavior.ts` is equal to the one of `c02defbf0` without comments, and a control differs.
- **Engines:** nothing ran again. Rows of the [feature proof](probes/review.browser.test.ts.txt) and of the [first recheck](probes/recheck.browser.test.ts.txt) show an uncommitted drop without targets, with targets, and with a `landing`. They passed in Chromium, Firefox and WebKit, and the program is the same.
- **Mutations and baselines:** none is owed.

### The `comments` pass of the second recheck

It read the diff from `c02defbf0` to `4de63267b` and has no findings.

**Files that it read:**

- **Whole:** `free-drag.ts`, `free-drag/behavior.ts`, `free-drag/operation.ts`, `lift/landing.ts` and `shared/landing.ts`.
- **In part:** `lift.ts`, `free-drag/domain.ts` and `kernel/session.ts`.

**Its growth report:**

```text
packages/drag/src/free-drag/behavior.ts | FreeDragConfig.onDrop | 41 -> 51 words (+10) | no growth on main before it
```
