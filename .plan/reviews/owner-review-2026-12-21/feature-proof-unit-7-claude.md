# Unit 7 of the owner's review, the other components' hooks and the names: feature proof

**Files read at `b8d246696`,** the head of `material-x/component-hooks-1` (#1009), in slot b. The unit's diff is `d80bf83bd..b8d246696`. Written by the reviewer on 2026-12-23, on the coordinator's task. Unit 6 (#996), which the branch is on top of, isn't part of this review.

**Governing records:** [`repo:RD-205`](../../decisions/RD-205.md), [`RD-206`](../../decisions/RD-206.md), [`RD-207`](../../decisions/RD-207.md), `CONTRIBUTING.md`, and the [plan](../../owner-review-2026-12-21/owner-review-plan.md#unit-7-the-other-components)'s unit 7. The implementer's record is [`unit-7.md`](../../owner-review-2026-12-21/unit-7.md).

**Verdict: accepted at `b8d246696`.** I found no difference that a user of the package can see. `verify` passes on this head in the three engines. The four findings are of tier C and don't block the unit. The [recheck](#recheck-at-b7b5e810b) accepts `b7b5e810b`.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: `accessibility.md` still has the old paths of the three moved files | C | the implementer |
| `reviewer-2`: the record says that no row reads the mutation `m13`, and one does | C | the implementer |
| `reviewer-3`: six behaviours that the unit moved have no row | C | the architect decides whether to add them |
| `reviewer-4`: a lint message allows a case that this branch's `RD-206` doesn't have | C | the coordinator, by the order of the merges |

## Findings

### The old paths in `accessibility.md`: `reviewer-1`, tier C

- **Contract.** The plan says that [`accessibility.md`](../../../.agents/docs/accessibility.md) names `src/list/useSortable.ts`, _"whose path changes with the move"_.
- **Current behavior.** Lines 55, 178 and 454 name `src/button/useGroupMember.ts`, `src/list/useSortable.ts` and `src/tooltip/useTooltipBehavior.ts`, which don't exist any more. No commit of the unit changes the document. `unit-7.md` says that the document _"names all three moved files"_, but not that it still has the old paths.
- **Why it is a problem.** A reader follows the path to a file that isn't there.
- **Required property.** The document names the files where they are.

### The record of `m13`: `reviewer-2`, tier C

- **Current behavior.** `unit-7.md`, its readings and the description of #1009 say that seven mutations fail no row. `m13`, the connected group without its `keydown` listener, fails _should follow the focused control after a click and a letter_ in `button-group-focus.spec.browser.test.ts`, in Chromium and in WebKit. The mutations ran on the behaviour rows only, and this is a spec row.
- **Why it is a problem.** The record asks for a row that exists.
- **Evidence.** Section 2 of the [readings](checks/unit-7-readings.txt). In Firefox the row passes, because there the letter doesn't show the focus. The row's comment says that this is the engine's choice.
- **Required property.** The record says which mutations no row reads.

### Six moved behaviours without a row: `reviewer-3`, tier C

- **Current behavior.** The code is right in the three engines, on the base and on the head. A later change can lose each of these behaviours, and every row still passes. My probes fail for each, in the three engines.

| What can be lost | Where | What a user would notice |
| --- | --- | --- |
| The chip set reads the direction of an arrow before the controller moves focus (`x1`, mine) | `chip-set.ts`: `useBackwardKey` is called before `useRovingTabindex` | After a change of direction, an arrow lands on the wrong button of an input chip |
| `remove` is heard in the capture phase (`m6`) | `useRemovedFocus.ts` | Focus is lost when the chip's own listener removes the chip |
| `removeonly` moves the tab stop to the remove button (`m8`) | `useTabStops.ts` | Tab skips a set whose tab stop is a remove-only chip |
| A disabled link gets no `tabindex` in a toolbar or a group (`m11`) | `useLinkTreatment.ts` | `focus()` on the anchor focuses a disabled link. A press doesn't |
| The connected group chooses its tab stop again after each read (`m12`) | `useConnectedMembers.ts` | A switch button that joins through its `slot` attribute is a second tab stop. The chip set has the same gap (`x3`) |
| A cancelled ArrowDown moves nothing (`m17`) | `useResultsKeyboard.ts` | The page can't keep focus in the search field |

- **Why it is a problem.** The first row is the one that this unit makes easier to lose. The order was visible inside one constructor, and now it depends on the order of two calls and a `@remarks`.
- **Whether the unit owes them.** It doesn't: the plan says _"Rows owed: none new"_, and the gaps are older than the unit. But #974 changes `input-chip.ts`, whose tab stops are the third row, so I would add at least the first three before its conflict is resolved.
- **Evidence.** Section 2 of the [readings](checks/unit-7-readings.txt), and the probes on the [moved behaviours](probes/unit-7-moved-behaviour.browser.test.ts.txt) and on the [order and the joins](probes/unit-7-order-and-joins.browser.test.ts.txt), which can become the rows.
- **Required property.** A row fails when one of these behaviours is lost, or the architect decides that it needs none.

### The lint message and Q1 of `RD-206`: `reviewer-4`, tier C

- **Current behavior.** Both messages of `ydin/no-alias` allow _"a read taken out of a hot loop"_ and cite `RD-206`. On this branch `RD-206` has two cases, and its Q1, about that loop, is open. #1005 records the owner's answer as the third case, and isn't merged.
- **Why it is a problem.** If #1009 merges first, `main` has a message whose record says the opposite. Both pull requests also change `RD-206`.
- **Required property.** #1005 is on `main` before this message is.

## The seven mutations that failed no row

| Mutation | Its row |
| --- | --- |
| `m13` | exists (`reviewer-2`) |
| `m6`, `m8`, `m11`, `m12`, `m17` | none, and each loses something (`reviewer-3`) |
| `m15`, the circle that still counts as connected while it is out | **none owed.** The path keeps the old shape while the circle is out, but at its return the first frame is the same as without the mutation, in the three engines |

## The behavior

- **The order of listeners holds.** For the 57 elements, I recorded each `addEventListener` call of a construction, on the base and on the head. On each target, for each event and phase, the same listeners are there in the same order. Calls on different targets or events changed places in the input chip and the connected group, which nothing can observe.
- **The order of lifecycle callbacks holds, except in the slider.** Its disconnection now ends the press after an observer of its ARIA references stops, and before it on the base. Neither reads the other. Its `formDisabled` callback is now two, in the order of the old one's two steps.
- **What ends on a disconnection is the same:** the slider's press, the checkbox's reveals, the search view's `resize` listener and the circle's connection. `m2`, `m9` and `m16` fail for the first three.
- **The state that moved** has the same start and the same writers. I read each constructor against its hooks.
- **What is built:** the CSS is the same, and the public declarations differ only in the path of the moved `useGroupMember`.

## The properties

| Property | Reading |
| --- | --- |
| `RD-205` 1, 3 and 4 | **Hold** for the plan's table. The extra constructors, the chip set's, the navigation rail's and the two link buttons', are covered by property 1, and I agree with doing them here |
| `RD-205` 2, no `use` in a constructor | **Holds.** Each `use` that is left is in a hook |
| `RD-205` 5 and 6 | **Hold** (`m3`, `m4`) |
| `RD-205` 8, nothing changes | **Holds,** as above |
| `RD-206` 1 to 3 | **Hold.** I read each variable that starts from a name or a member, and each kept one has its reason |
| `RD-206` 4 | **Holds,** except where the plan says otherwise (below) |
| `RD-207` | The unit changes no observer. The connected group's waits for unit 8, as the plan has it |

**For the architect, neither blocks the unit:**

- **The `pointerdown` listener in `press.ts` uses only the event's fields,** so `RD-206` property 4 wants them in the parameter. The plan names this place under _read in place_, and the unit follows the plan.
- **The dialog's constructor keeps two listeners of one behaviour,** the host's own `cancel` and `close`. By the reading of property 1 that brought in the four constructors, it would be a hook too. The plan doesn't name it.

## The size

**The 339 B are the listed order's reading, and the usual cost is about 210 B.** Brotli's result depends on the order of the modules. With the same imports in 40 orders, the unit costs from 68 to 389 B, and 209 on average.

- **The hooks cost 617 bytes minified,** 302 B of the 339, and about 210 on average. That is some 39 bytes for each of the 16 new hooks: its function, its parameters and its call. The most is in the slider (151), the chip set (116) and the search view (115). The files that only moved cost nothing.
- **The names cost 96 bytes minified,** 37 B of the 339, and nothing on average.
- **I found nothing worth avoiding without giving up a rule.** The cost is the hooks' boundaries, which `RD-205` properties 1, 3 and 7 ask for. The one spare read that I found, in `useRemovedFocus`, is 2 bytes.
- The 48 rows of the implementer's table reproduce, before and after.

## What ran

- **CI:** `verify`'s run 51314245043 on `b8d246696` passes, with `chromium`, `firefox`, `webkit`, `docs` and `measurements`. No baseline changes, so there is no proposal to inspect.
- **Chromium, unmutated:** 135 files of material-x, 8327 rows passed and 11 skipped. Core passed 569 rows, and the lint plugin 32.
- **Mutations repeated in the three engines:** the implementer's `m1` to `m17`, all of them. His counts in Chromium reproduce, except `m13`. `m4` fails its one row in Firefox, as he says. `m1` and `m2` each fail one more row in Chromium, a touch row that runs only there.
- **Mutations read from his record:** none.
- **Mine, in the three engines:** `x1` and `x3` (`reviewer-3`), and `x2`, the connected group without its `focusin` listener, which rows catch.
- **Not run by me:** the visual rows, the documentation site, and the root lint and typecheck, which CI ran.

**For later:** `tooltip/useTooltipBehavior.ts`, which #991 and #1013 (for #1007) change, is now `tooltip/hooks/useTooltipBehavior.ts`, with one comment added.

## Recheck at `b7b5e810b`

**Files read at `b7b5e810b`,** in slot b, on 2026-12-23. The range is `df06e38a7..b7b5e810b`. The governing records are the plan's [rulings after the feature proof](../../owner-review-2026-12-21/owner-review-plan.md#unit-7-after-the-feature-proof) and the implementer's [record of them](../../owner-review-2026-12-21/unit-7.md#after-the-feature-proof).

**Verdict: accepted at `b7b5e810b`.** `verify` passes on this head in the three engines. Each new row fails when its behaviour is lost, in the three engines, and nothing changes for a user. One new finding and one that is still open are of tier C and don't block the unit.

| Finding | State |
| --- | --- |
| `reviewer-1`: the old paths in `accessibility.md` | **open.** Lines 55, 178 and 454 still have them, and neither the plan nor `unit-7.md` says who corrects them |
| `reviewer-2`: the record of `m13` | closed |
| `reviewer-3`: six behaviours without a row | closed |
| `reviewer-4`: the lint message and `RD-206` | not in this range. It still depends on the order of the merges |
| `reviewer-5`: the record says that no navigation shows the select's restore, and one does | new, tier C, the implementer's |

### The rows

I removed each behaviour and ran the changed test files in Chromium, Firefox and WebKit. The same rows fail in each engine, and only the rows of the behaviour that was removed.

| Rows | What was removed | New rows that fail, in each engine |
| --- | --- | --- |
| The chip set's order of the two `keydown` listeners | `x1` | 2 |
| Focus after a chip's own `remove` listener | `m6` | 1 |
| The tab stop of a remove-only chip | `m8` | 1 |
| The disabled link in a toolbar | `m11` | 2, one for each toolbar |
| The connected group's tab stop after a join | `m12` | 1 |
| The same in `mx-tabs` and `mx-link-tabs` | the call in `TabsCore.ts` | 2 |
| The cancelled ArrowDown in the search view | `m17` | 1 |
| The select: Alt+Space | its condition | 1 |
| The select: Alt with other keys, closed and open | the two conditions | 3 and 6 |
| The select: keys with Meta | `metaKey` | 2 |
| The select: a later label | the `slotchange` listener | 1 |
| The select: the form value after a restore | `useFormStateRestore` | 1 |
| The press: another pointer's release | the comparison of the ids | 1 |

- **The select's rows with Alt and Meta don't differ** between the engines.
- **The row that nobody asked for is right to be there.** `usePress` says that it listens for _"that pointer's release"_, and this range renames both sides of that comparison. By his record, no other row reads it, and none of the nine changed files has one.

### The restore row is enough: `reviewer-5`, tier C

**The row does what a browser does.** For a select that is defined before its form, Chromium and Firefox write the old form value and then call `formStateRestoreCallback`. The row does the same two steps, and it fails without the hook in the three engines.

**A navigation does need the hook.** My [probe](probes/unit-7-restore.browser.test.ts.txt) defines `mx-select` in a classic script, as a page with one bundled script does. The page sets `value`, goes away and comes back, and the markup selects nothing:

| The page | The form submits, without the hook |
| --- | --- |
| The script is before the form, and the select has options | the old value in Chromium. Nothing in Firefox and WebKit |
| The script is before the form, and the select has no options | the old value in Chromium and in Firefox. Nothing in WebKit |
| The script is after the form | nothing, in the three engines |

With the hook, the form submits nothing in every case.

- **Current behavior.** `unit-7.md` says _"No navigation that I tried shows the property"_, and _"A page that writes its form after the definition gets no restore in Chromium"_. The first is true of the pages that he tried. The second isn't true of a page whose parser reaches the form after the definition.
- **Why it is a problem.** A reader can conclude that the hook does nothing in a browser, and remove it with its row.
- **Required property.** The record says that a navigation needs the hook, and which one.
- **Whether a row with a navigation is owed.** I don't think so. The row that exists holds the behaviour in the three engines.

### The source

- **`useDialogEvents`: nothing changes.** The two listeners have the same code, on the same element, at the same place in the constructor. Without the `cancel` listener eight rows of the dialog fail, and without `close` six, in each engine. So it owes no row, as the ruling says.
- **`press.ts`: nothing changes.** The parameter reads four fields that don't change after the event is made. The conditions, the order of the listeners and the timer are the same.
- **The rulings are followed:** the hook is in `dialog/hooks/`, the `scroll` listener stays in the constructor, and `dragstart` keeps its event.

### The record of `m13`

It is right now. `unit-7.md` counts ten mutations that fail a row in Chromium, one more in Firefox and six that failed none, which is 17. The [readings](../../owner-review-2026-12-21/checks/unit-7.txt) name the spec row, and the description of #1009 agrees.

### What ran for the recheck

- **CI:** `verify`'s run [51347839804](https://github.com/ausginer/material-x/actions/runs/51347839804) on `b7b5e810b` passes in each job, `chromium`, `firefox` and `webkit` among them. It is the unmutated pass in Firefox and WebKit.
- **Chromium, unmutated:** 111 files, 6524 rows passed and 15 skipped.
- **Mutations repeated in the three engines:** all 16 of this range, in section 5 of the [readings](checks/unit-7-readings.txt). None is read from his record alone.
- **Not repeated:** the sizes, and the visual rows, which are CI's. No baseline changes, so there is no proposal to inspect.
- **Not covered:** the merge of `main`, which gets its own recheck.
