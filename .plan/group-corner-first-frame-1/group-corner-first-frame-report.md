# A connected group's members have their corners in their first frame (#611): the report

**Implemented 2026-12-07 by the implementer, on `material-x/group-corner-first-frame-1`,** on the coordinator's task for #611 r0, decisions at `e2d372ee9`, from `origin/main` at `e2d372ee9`.

## The merge of `origin/main` at `de4f4ed88` (2026-12-08)

On the coordinator's task, `05be6ab60` merges `origin/main` at `de4f4ed88`. One file conflicts: `src/navigation/navigation-item.ts`. Its `main` side comes from #626 (`f5c1d6de6`, `mx-navigation-item` forwards `focus()` to its anchor), not from #616.

**The conflict is one hunk, in the imports.** This branch added `useConnectionAnnouncement` from `../core/utils/useConnectionAnnouncement.ts`, and `main` added `type FocusForwarding` and `useFocusForwarding` from `../core/traits/focus-forwarding.ts`, both after the `ripple.ts` import. The resolution keeps both, `main`'s first, so the imports stay in path order. Git merged #626's other two hunks with no conflict: `typeof FocusForwarding` in the `compose` type and `useFocusForwarding(this, anchor)` after `useLinkable`. The branch's `useConnectionAnnouncement(this)` after `navigationItems.set(this, {})` was also merged without a conflict. No line of either side changed.

No other file was changed by both sides. #616 changes only `RovingItems.focused` in `@ydinjs/core`'s `useRovingTabindex.ts`, which reads `:focus-within` on each item. Neither the announcement nor `useChildren` reads it, so r2's behavior holds: the announcement joins its child in constant time, and the whole-list read runs in a microtask.

**Checks on the merge.** `@ydinjs/core` and `@ydinjs/material-x` were built. The affected files were run in each engine: `parent-child`, `traits-baseline`, `core/traits/focus-forwarding`, and every non-visual browser file under `tests/navigation/` and `tests/button-group/`, `button-group-first-frame` included. That is 23 files. Chromium passed 693. Firefox and WebKit each passed 690 and skipped 3, the Chromium-only rows of `navigation-bar` and `navigation-rail`. `just fmt`, `just lint-fix` and `just lint` ran on `navigation-item.ts` with nothing to report, and `just typecheck` passed.

## #611 r2: an announced child joins alone (2026-12-07)

**Implemented 2026-12-07 by the implementer,** on the coordinator's task for #611 r2, decisions at `9da8c4080`, under the architect's [second ruling](review-ruling.md) on `recheck-1` of the [recheck](../reviews/group-corner-first-frame-1/recheck-claude.md). The branch merges `origin/main` at `ac309bf46` (`f5d0bef8e`), and the repair is `68fcfa80f`. It changes no decision. The section after this one describes the announcement, which stands, and its `useChildren` read, which this one replaces.

### What changed

- **`packages/material-x/src/core/utils/useChildren.ts`.** The announcement's listener reads only its target, and the position of the target after the last child:
  - **A target with no receiver, a target the parent holds, or one that isn't assigned to the slot** changes nothing. The first is no child; the second's move within the slot fires `slotchange`; the third is nested in an assigned element. So an element nested in an undefined wrapper no longer causes the extra read that the first ruling's probe read.
  - **A target that follows the last child** (`compareDocumentPosition` gives exactly `FOLLOWING`, or there is no child) joins alone: the joining parent runs the holder's release, keeps its own and runs `join`, then the target is appended and `append` runs. No `update` runs. The join queues one read in a microtask, unless one is queued.
  - **Any other target,** one that precedes the last child, or a last child that left the tree, makes the parent read the slot, as before.
  - **Each read clears the queued read,** so a `slotchange` read that runs first makes the queued one do nothing. An insertion in order therefore reads the slot once: property 3's row counts 1 call for 50 children and 1 for 200, in each of the four parents.
  - **Constant time per announcement.** A `Set` of the held children replaces `includes`, in the announcement and in the read's two comparisons. The array of children is appended in place, and copied once first when it was given to `update` or a caller since it was made, because `mx-sortable-list`'s `update` keeps the array and compares the next one with it element by element.
  - **`ChildrenCallbacks` gains `append`,** which runs after a join by announcement with the joined child. The JSDoc states the triggers and the cost.
- **`packages/material-x/src/button-group/ButtonGroupCore.ts`.** `useButtonGroupMembers` takes `append` as a fourth parameter and passes it on.
- **`packages/material-x/src/button-group/connected-button-group.ts`.** A member that joins by announcement and isn't `hidden` becomes the last end, and the member that was the last end loses it. It becomes the first end when the group has none. The read that the join queues observes the member's `hidden` and moves the tab stop. `mx-button-group`, `mx-select`, `mx-sortable-list` and the navigation containers pass no `append`: their `update` runs at that read.

### Rows

- **Property 3,** in `packages/material-x/tests/parent-child.browser.test.ts`, _an insertion of children into a connected parent (#611)_: for each of `mx-select`, `mx-sortable-list`, `mx-navigation-rail` and `mx-connected-button-group`, connected, an `innerHTML` of 50 children and then of 200. `vi.spyOn` records `HTMLSlotElement.prototype.assignedElements`'s calls through the insertion and a task after it, and the row counts those whose `this` is the parent's unnamed slot. It expects the two counts to be equal.
- **Properties 1 and 2:** the rows of the r1 section, unchanged.

### Witnesses

[`witnesses.sh`](witnesses.sh) gains the mutations `r1` and `noappend`, and its `upgrade` and `silent` mutations follow the new read. From the repository's root at `68fcfa80f`, in Chromium; the transcript is [`checks/witnesses-r2.txt`](checks/witnesses-r2.txt). It runs the first-frame file and both parent-child files, 35 rows.

| Mutation | Failing rows in Chromium |
| --- | --- |
| none | none: 35 passed |
| `main`: `useChildren.ts` as at `afa7232ef` | the three property 1 rows |
| `r1`: `useChildren.ts` as at `33341b195` | the four property 3 rows. Each reads 51 calls for 50 children and 201 for 200, against 1 and 1 at the head |
| `upgrade`: the `upgrade()` loop put back | the property 2 row |
| `silent`: no listener for the announcement | the three property 1 rows, and _"should become a child of a button group once it is defined"_ |
| `noappend`: the group gives an announced member no end | the three property 1 rows |

The `noappend` row shows that #611 property 1 now rests on the group's `append`, since a join by announcement runs no `update`.

### The scale probe

The reviewer's [scale probe](../reviews/group-corner-first-frame-1/probes/reviewer-scale-probe.browser.test.ts), median of three `innerHTML` insertions, ms, with `useChildren.ts` as at the head, as at `main` (`afa7232ef`) and as at `33341b195`, in one run per engine ([transcript](checks/scale-r2.txt)). Load from other slots rose from about 20 to 37 during the Firefox runs.

| N = 1000 (500) | Chromium head | Chromium `main` | Chromium `33341b195` | Firefox head | Firefox `main` | Firefox `33341b195` |
| --- | --: | --: | --: | --: | --: | --: |
| `mx-select` | 14 (6) | 10 (6) | 345 (91) | 105 (61) | 92 (55) | 552 (215) |
| `mx-sortable-list` | 22 (8) | 12 (11) | 163 (39) | 190 (98) | 72 (54) | 155 (64) |
| `mx-navigation-rail` | 30 (18) | 21 (15) | 205 (47) | 168 (88) | 93 (47) | 151 (77) |
| `mx-connected-button-group` | 28 (12) | 23 (15) | 1215 (279) | 227 (114) | 98 (32) | 390 (131) |

- **Chromium:** the head is within a few milliseconds of `main` at each size, and grows with N as `main` does.
- **Firefox:** the first round reads the head up to about twice `main` for three parents. A second round, `main` then the head, read 102, 137, 142 and 213 ms for `main` and 78, 126, 147 and 149 ms for the head, at 1000 in the table's order. Under this load the two hooks' Firefox readings overlap, and a run that separates them needs a quieter machine. Each head reading grows about linearly from 100 to 1000, as `main`'s does.

### Other checks

- **Chromium, the affected files,** as the recheck ran them: `tests/button`, `tests/button-group`, `tests/list`, `tests/select`, `tests/navigation` and both parent-child files, in `browser*` and `spec*`: `Test Files 48 passed (48)`, `Tests 2748 passed | 1 skipped (2749)`. No row that passes at `33341b195` fails, so the stop that the ruling names for a select's or a list's `update` at the microtask doesn't apply.
- **Chromium, every material-x project:** `Test Files 126 passed (126)`, `Tests 7044 passed | 13 skipped (7057)`.
- **Format, lint and typecheck** pass on the four changed files in material-x. Lint asked for `??=` and a named counting function in lines that this change wrote; the row then took `vi.spyOn`, which needs neither.

### Not read

- WebKit, which CI runs.
- The size of the change. No material-x row has a limit.
- An insertion in reverse order or into the middle, which reads the slot at each child, as the ruling says.

## #611 r1: a child announces its connection (2026-12-07)

**Implemented 2026-12-07 by the implementer,** on the coordinator's task for #611 r1, decisions at `0a4dba01c`, under the architect's [ruling](review-ruling.md) on `reviewer-1` of the [feature proof](../reviews/group-corner-first-frame-1/feature-proof-claude.md). The branch merges `origin/main` at `afa7232ef`, which was `main`'s head when the slot switched, later than the `356799acc` that the task named. The repair is `49b8701f8`. The sections after this one describe the first repair at `d987e1a58`, which this one replaces: the `customElements.upgrade()` loop and its size table no longer hold.

### What changed

- **`packages/material-x/src/core/utils/useConnectionAnnouncement.ts`, new.** `useConnectionAnnouncement(host)` dispatches an `Event` of type `CHILD_CONNECTED` on `host` on each connection. The event doesn't bubble and isn't composed. Both are `@internal`.
- **Which children announce.** Every element that a `useChildren` parent holds as a child calls the hook beside the registration of its receiver: the button family in `button/ButtonCore.ts` (the members of `mx-button-group` and `mx-connected-button-group`), `mx-list-item`'s kinds in `list/ListItemCore.ts` (`mx-sortable-list`), `mx-option` in `select/option.ts` (`mx-select`), and `mx-navigation-item` in `navigation/navigation-item.ts` (`mx-navigation-bar` and `mx-navigation-rail`).
- **`packages/material-x/src/core/utils/useChildren.ts`.** The read calls no `customElements.upgrade()`. The parent listens for `CHILD_CONNECTED` on its slot in the capture phase and reads its slot, reading nothing of the event. **The `whenDefined()` wait is gone:** every row of `tests/parent-child.browser.test.ts` and `tests/parent-child-sequences.browser.test.ts` passes without it, _"should become a child of a button group once it is defined"_ included, because an element defined later announces its connection when it upgrades. The JSDoc says which triggers read the slot.
- **The event is internal.** Its type is no public event: `custom-elements.json` and the READMEs don't list it, and no published declaration names it, since both exports are `@internal`.
- **No material-x code calls `customElements.upgrade()`:** `grep -rn "customElements.upgrade" packages/material-x/src` finds nothing at `49b8701f8`.

### Rows

In `packages/material-x/tests/button-group/button-group-first-frame.browser.test.ts`:

- **Property 1:** the two rows of the first repair, `getComputedStyle()` and `offsetWidth`, and a new row that inserts an `mx-connected-button-group` of three `mx-button` members and an `mx-split-button` through a container's `innerHTML`, reads a member's style, and one frame later expects no `border-radius` transition in any shadow root under them.
- **Property 2:** a row inserts, through a container's `innerHTML`, an `mx-connected-button-group` holding an `mx-button` with a page's custom element inside it and an undefined `x-never-defined` with a page's custom element inside it. The page's element records, in its constructor and its `connectedCallback`, whether `useChildren`'s module is on the call stack, read from an `Error`'s stack with no frame limit. The row expects each of the four records to say it isn't.

### Witnesses

[`witnesses.sh`](witnesses.sh), from the repository's root at `49b8701f8`, in Chromium, Firefox and WebKit; the transcript is [`checks/witnesses.txt`](checks/witnesses.txt). It runs the first-frame file and both parent-child files.

| `useChildren.ts` | Failing rows, in each of the three engines |
| --- | --- |
| at `49b8701f8` | none: 31 passed |
| as at `main` (`afa7232ef`) | the three property 1 rows |
| the `upgrade()` loop put back | the property 2 row |
| no listener for the announcement | the three property 1 rows, and _"should become a child of a button group once it is defined"_ |

So property 1 holds in every engine, and no parent-child row that passes on `main` fails.

### Other checks

- Chromium: every material-x project passes, 126 files, 7029 tests passed and 13 skipped.
- Typecheck passes in material-x after `@ydinjs/core`'s build, and format and lint pass on every changed file.

### Size

`just size-reading` at `49b8701f8`, and again with the five changed sources taken from `afa7232ef`, Brotli bytes ([`checks/size-head.json`](checks/size-head.json), [`checks/size-main.json`](checks/size-main.json)). No material-x row has a limit. Only the rows that changed:

| Entry                                 | `main` | `49b8701f8` | Change |
| ------------------------------------- | -----: | ----------: | -----: |
| `button/button`                       |   5519 |        5544 |    +25 |
| `button/icon-button`                  |   5797 |        5821 |    +24 |
| `button/link-button`                  |   5515 |        5542 |    +27 |
| `button/link-icon-button`             |   5934 |        5932 |     −2 |
| `button/switch-button`                |   6061 |        6083 |    +22 |
| `button/switch-icon-button`           |   6490 |        6502 |    +12 |
| `button/split-button`                 |   9032 |        9068 |    +36 |
| `button-group/button-group`           |   3850 |        3790 |    −60 |
| `button-group/connected-button-group` |   5235 |        5189 |    −46 |
| `navigation/navigation-bar`           |   1543 |        1485 |    −58 |
| `navigation/navigation-item`          |   4107 |        4140 |    +33 |
| `navigation/navigation-rail`          |   2223 |        2177 |    −46 |
| `list/list-item`                      |   2886 |        2911 |    +25 |
| `list/list-button-item`               |   5404 |        5450 |    +46 |
| `list/list-link-item`                 |   5655 |        5671 |    +16 |
| `list/sortable-list`                  |  10425 |       10403 |    −22 |
| `select/option`                       |   2164 |        2200 |    +36 |
| `select/select`                       |   9130 |        9072 |    −58 |
| `text-field/text-field`               |   9301 |        9329 |    +28 |
| complete                              |  44487 |       44498 |    +11 |

Each child entry pays for the hook and the event. Each parent entry saves the `whenDefined()` wait and its set. The runtime cost is one event dispatch at each connection of a child. The parent reads its slot once more for each child that connects after its own read.

## The cause

The group already reads its slot when it connects, and a group that a page creates with `createElement` marks its ends then. That happens before the page can read anything, so nothing transitions. A split button's group and parts come from a template that `useShadowDOM` clones with `template.content.cloneNode(true)`. The clone belongs to the template's document, so its custom elements upgrade only when they connect. When a split button is inserted, the group upgrades and connects first and reads its slot. Its parts aren't upgraded yet, so it finds no members. `useChildren` then waits for `customElements.whenDefined()`, which has already resolved, and reads the slot again a microtask later. A style read in between gives the parts their first style without the end states, and the states then transition the outer corners.

## What changed

- **`packages/material-x/src/core/utils/useChildren.ts`.** Each read upgrades an assigned element that isn't defined, with `customElements.upgrade()`. An element whose definition exists becomes a child in that read, so a template's parts join when their parent connects. An element without a definition is left as before, and the read after `whenDefined()` still finds it. The JSDoc says so.
- **`packages/material-x/tests/button-group/button-group-first-frame.browser.test.ts`.** Property 1's witness inserts, in one task, an `mx-connected-button-group` with three `mx-button` members and an `mx-split-button`. It reads the first member's `getComputedStyle()`, or in the second case its `offsetWidth`. One frame later, it reads `getAnimations()` of every shadow root under the two elements and expects no `border-radius` transition. The row doesn't use `settleAnimations`.

## Witness

[`checks/first-frame-rows.txt`](checks/first-frame-rows.txt), in Chromium. With `useChildren` as at `e2d372ee9`, both cases fail. Each reads the split button's four outer-corner transitions: the leading part's left corners and the trailing part's right corners. With the repair, both pass. The standalone group starts no transition, even before the repair: it is created upgraded, as _Not read_ in the issue asked.

## Other checks

- material-x's `browser` and `spec` projects in Chromium pass: 113 files, 6409 tests passed and 13 skipped.
- material-x's typecheck passes, and format and lint pass on both changed files.

## Size

Brotli, in bytes, from material-x's size bench, at `e2d372ee9` and with the repair. Only the entries that changed are listed.

| Entry                                 | Before | After | Change |
| ------------------------------------- | ------ | ----- | ------ |
| `button/split-button`                 | 9022   | 9019  | −3     |
| `button-group/button-group`           | 3850   | 3869  | +19    |
| `button-group/connected-button-group` | 5235   | 5228  | −7     |
| `navigation/navigation-bar`           | 1543   | 1567  | +24    |
| `navigation/navigation-rail`          | 2223   | 2239  | +16    |
| `list/sortable-list`                  | 10413  | 10442 | +29    |
| `select/select`                       | 9116   | 9125  | +9     |
| complete                              | 44492  | 44445 | −47    |

The loop and the `customElements.upgrade()` call are the cost in each entry that uses `useChildren`. The entries that shrink do so through compression. The runtime cost is one `:defined` match for each assigned element at each read.

## Visual references

None is expected to change. The split button's visual rows captured the end states after the transitions; without the transitions, they capture the same states. The visual project runs only in CI.

## Not covered

- Firefox and WebKit weren't run locally. CI's `verify` runs them.
- Later changes of the ends, as the issue excludes.

## Recheck 2 `recheck-2`: the slot read for a member that precedes the last one

**Finding** ([recheck 2](../reviews/group-corner-first-frame-1/recheck-2-claude.md)). With the `noorder` mutation, a member that precedes the group's last member joins alone instead of making the group read its slot. That mutation passed every row in the three engines.

**Row.** `button-group-first-frame.browser.test.ts` gets _"should start no corner transition when a member is prepended in the task that inserts the group and the page reads a member's style"_. It is the review's _order_ probe as a row. In one task, it inserts an empty `mx-connected-button-group`, appends two members, prepends a third and reads that member's `border-radius`. One frame later, it reads that no corner transition runs.

**Runs** ([`checks/recheck-2-row.txt`](checks/recheck-2-row.txt)). These come from the review's [`probes/recheck2.sh`](../reviews/group-corner-first-frame-1/probes/recheck2.sh), over the three witness files and 36 rows, one engine at a time:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none (the head) | 36 pass | 36 pass | 36 pass |
| `noorder` | the new row fails | the same | the same |
| `main` | property 1's 3 rows and the new row | the same 4 | the same 4 |
| `r1` | property 3's 4 rows | the same 4 | the same 4 |
| `upgrade` | property 2's row | the same | the same |
| `silent` | property 1's 3, the new row, and _"…once it is defined"_ | the same 5 | the same 5 |
| `noappend` | property 1's 3 | the same 3 | the same 3 |
| `noqueue`, `nocopy` | none, as in the review | none | none |

`main` was not merged, because this fix doesn't need it.
