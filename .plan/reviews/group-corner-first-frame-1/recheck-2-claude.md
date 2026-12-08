# A connected group's members have their final corners in the first frame (#614, #611 r2): second recheck

**Files were read at:** `22d00cec4`, the head of `material-x/group-corner-first-frame-1`, in slot `d`, clean, after `aube install` and `just _package-builds`. It merges `origin/main` at `de4f4ed88` into `05be6ab60`. **Diff reviewed:**

- **`f5d0bef8e..05be6ab60`,** #611 r2's repair `68fcfa80f`: `useChildren.ts`, `ButtonGroupCore.ts`, `connected-button-group.ts` and property 3's row in `parent-child.browser.test.ts`. The implementer's account is the report's [§#611 r2](../../group-corner-first-frame-1/group-corner-first-frame-report.md), with its [witnesses](../../group-corner-first-frame-1/checks/witnesses-r2.txt) and [scale reading](../../group-corner-first-frame-1/checks/scale-r2.txt).
- **The merge `22d00cec4`,** read with `git show --cc` and against `git merge-tree`.

**Governing records:** #611 r2, read with `.scripts/finding.ts 611 r2`, and the architect's [second ruling](../../group-corner-first-frame-1/review-ruling.md) on `recheck-1` of the [first recheck](recheck-claude.md). `repo:RD-125` property 1. Decisions are at `9da8c4080`. The coordinator's task relays the architect's reading that nested announcements are a no-op.

**Lens:** recheck of `recheck-1` against #611 r2 property 3 and the ruling, every r2 mechanism under mutation in the three engines, and the merge. Nothing is repaired. The evidence is [`checks/recheck-2-runs.txt`](checks/recheck-2-runs.txt), [`checks/recheck-2-ci.txt`](checks/recheck-2-ci.txt), [`probes/recheck2.sh`](probes/recheck2.sh) and three probes: [linear](probes/reviewer-linear-probe.browser.test.ts), [nested](probes/reviewer-nested-probe.browser.test.ts) and [mechanism](probes/reviewer-mechanism-probe.browser.test.ts).

**Verdict: not accepted at `22d00cec4`.**

- **`recheck-1` is resolved.**
  - An in-order insertion reads the parent's slot once, for 50 children as for 200, in each engine.
  - An announcement joins its child with set lookups and one `compareDocumentPosition`.
  - The whole-list read runs on `slotchange`, on connection, and in one read queued in a microtask.
- **Nested announcements are a no-op,** as the architect read. The parent ignores an announcer nested in an assigned element, in each engine.
- **The merge is right.** Its one hand-resolved hunk keeps both import lines, and nothing else differs from git's merge.
- **`verify` run 48141232111 passes on the merge** in full mode.
- **`recheck-2`, tier B.** The listener's other branch has no witness: _"Otherwise it reads its slot"_, for a child that doesn't follow the last one. With that check removed, every row passes in each engine. Yet a member prepended in the task that inserts a connected group then gets the wrong end, and 8 corner transitions start in its first frame, against #611 property 1.

## `recheck-1`: resolved

**#611 r2, property 3:** _"the parent's work over all of its children runs a number of times that doesn't grow with the number of children … A child that connects without a `slotchange`, such as one defined after its parent, still joins, and the parent's update includes it."_

- **The mechanism matches the ruling.** The listener on the slot reads the event's target.
  - **It returns** when the target has no receiver, is held already, or isn't assigned to this slot.
  - **It joins the target alone** when the target follows the last child exactly, or there is no child. The join is a release, a hold, a copy-on-write append and `append`. It then queues one read, unless one is queued. No `update` runs.
  - **Otherwise it reads the slot.**
  - Each read clears the queued flag, so the `slotchange` read that follows an insertion makes the queued one do nothing.
  - `Set`s replace both `includes` comparisons.
- **The connected group's `append`** moves `group-last` to the joined member, when it is shown. It gives `group-first` too when the group has no shown member. Read against `markEnds`, the ends match what a full read would give for a member that follows the last one.
- **Property 3's row** counts the slot's `assignedElements()` calls. At the head it reads 1 and 1 for 50 and 200 children in each of the four parents. Under `r1` (`useChildren.ts` as at `33341b195`), it reads 51 and 201 and fails in each engine.
- **The time.** The linear probe times the setter (sync) and to a task after it (settled). It takes the median of three `innerHTML` insertions of 1000, 2000 and 4000 children, one run per engine:
  - **Chromium:** the head's sync time grows about linearly from 1000 to 4000, as `main`'s does.
  - **Firefox:** the head's sync time grows at most about linearly, and reads above `main`'s at 4000, for example the group at 221 ms against 170. Load differed between the two runs (8.6 against 4.8), so the readings overlap.
  - **WebKit:** sync time grows faster than linearly at the head and on `main` alike, with the head at or below `main` at each size.
  - The ruling's reading has no ceiling, and the property counts reads. So none of this is a finding.
- **Outside this unit.** `mx-select`'s settled time grows faster than linearly in each engine on `main` too: in Chromium, 7528 ms at 4000 against 176 at 1000. That cost is the select's update over its options at one read, and #611 doesn't cover it.

## Nested announcements

- **The probe** inserts one assigned element holding N nested announcers, for N = 50 and 200:
  - a `<div>` of `mx-button`s in `mx-connected-button-group`;
  - a `<div>` of `mx-option`s in `mx-select`;
  - an `mx-list` of `mx-list-item`s in the trail slot of an item of `mx-sortable-list`.

  It counts the reads of the parent's slot, and whether a nested list item got the sortable list's description.

- **At the head, and under `main`'s `useChildren`:** 1 read for 50 and for 200 in each parent, and no nested item described, in Chromium, Firefox and WebKit. **Under `r1`:** 51 and 201 reads, and 52 and 202 in the list.
- **What the listener reads of a nested target.** It looks the target up in its own receivers map and held set. For a nested target of a child kind, such as the nested list item, it also reads `assignedSlot`, which is not this slot, and returns. That read is of the event's target, which the platform gave the slot. The relayed reading of the architect counts this as a no-op, and this recheck doesn't reopen it.

## Mutations

**Repeated in the three engines,** one at a time, over `button-group-first-frame`, `parent-child` and `parent-child-sequences`, 35 rows. Failing rows:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 35 passed | 35 passed, and CI | 35 passed, and CI |
| `main`: `useChildren.ts` as at `afa7232ef` | property 1's 3 rows | the same 3 | the same 3 |
| `r1`: as at `33341b195` | property 3's 4 rows, `expected 201 to be 51` | the same 4 | the same 4 |
| `upgrade`: the `upgrade()` loop put back | property 2's row | the same | the same |
| `silent`: no listener | property 1's 3, and _"…once it is defined"_ | the same 4 | the same 4 |
| `noappend`: the group gives an announced member no end | property 1's 3 | the same 3 | the same 3 |
| `noqueue`: a join queues no read | none; in `sortable-list.browser`, the 2 _"definition order"_ rows | none; the same 2 | none; the same 2 |
| `noorder`: a target that precedes the last child joins alone, appended | **none, nor in the wide suites** | **none** | **none** |
| `nocopy`: the join appends in place to the array given out | none, nor in the wide suites | none | none |

- **The first six match the implementer's record,** which ran them in Chromium.
- **`noqueue` is witnessed,** by `sortable-list.browser`'s rows that define the list before its items. With no queued read, a later-defined item joins with no update, and the list doesn't move it. The mechanism probe reads the same gap in a connected group: two switches defined after their group both stay in the tab order, `[0,0]` against `[0,1]` at the head, in each engine.
- **`nocopy` has no consequence that I could find.** With the copy removed, `mx-sortable-list`'s `update` keeps the array that grows, so it sees no change. But an item appended during a drag still takes the drop: `["B","C","A"]` in each engine, as at the head. The wide Chromium suites pass too. That isn't a finding. Whether the copy is needed is a question for the cleanup lens.
- **`noorder` is `recheck-2`.** The wide suites are `tests/button`, `button-group`, `list`, `select` and `navigation` with the parent-child files, 1132 rows in `browser*`.

## The merge `22d00cec4`

- **One conflict, in the imports of `navigation-item.ts`.** `git merge-tree --write-tree 05be6ab60 de4f4ed88` marks it and conflicts nowhere else. The merge's tree differs from that tree only in this hunk and in the report's new merge section.
- **The resolution keeps both lines,** `main`'s `FocusForwarding` import first and the branch's `useConnectionAnnouncement` import after it, in path order. Against `main`, the file gains only the branch's import and `useConnectionAnnouncement(this)`. #626's `compose` type and `useFocusForwarding(this, anchor)` are kept.
- **Nothing else that `main` brought in touches `useChildren` or its users.** `useRovingTabindex.ts` (#616) changes the `focused` getter only. `menu.ts` (#631) uses no `useChildren`.
- **`verify` run 48141232111 on `22d00cec4` concluded success,** read after it completed ([CI](checks/recheck-2-ci.txt)).
  - `scope` chose full mode.
  - Chromium ran 313 files, Firefox 218 with 1 skipped, and WebKit 217 with 2 skipped.
  - `parent-child` (27 rows), `parent-child-sequences` (4) and `button-group-first-frame` (4) passed in each engine.

## Findings

### `recheck-2`: no row witnesses the read for a member that doesn't follow the last one (tier B)

- **Finding.** When an announcing child doesn't follow the parent's last child, the listener reads the slot instead of joining it alone. The `noorder` mutation joins it alone instead, appended after the last child. It passes every row of the three witness files, and of the wide Chromium suites, in Chromium, Firefox and WebKit.
- **What a consumer sees under it.** The mechanism probe's _order_ row builds a connected group in one task:
  - it inserts an empty `mx-connected-button-group`;
  - appends members B and C, then prepends A;
  - reads A's style, and reads the corner transitions one frame later.

  At the head, A has `group-first` and C `group-last` in that task, and no transition starts. Under `noorder`, A has `group-last` and B `group-first`, and the queued read corrects them after the style read, so 8 `border-radius` transitions start in the group's first frame. Each engine reads the same.

- **Why it is a problem.** #611 property 1 requires final corners in the first frame and no corner transition there, _"whether or not the page reads a style or a layout value in the task that inserts them"_. Here the members are inserted in the task that inserts the group. The ruling makes the slot read the path for every announcement that isn't the next in order. Property 1's rows insert members in order only, so they don't reach this branch. A mutation of a mechanism the unit delivers then breaks the property and passes in every engine. The witness set for property 1 is unsound in that respect.
- **Required property.** A row fails, in each engine, when an announcing member that precedes the last member joins without the slot read. For example, a connected group inserted in one task with a member prepended after others are appended, a style read, and no corner transition one frame later. The mechanism probe's _order_ row is one such row.

**Not covered.** Safari. An insertion in reverse order or into the middle, for its cost: the ruling's _Not read_ names it, and each such child reads the slot.
