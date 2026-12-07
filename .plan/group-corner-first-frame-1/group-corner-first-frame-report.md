# A connected group's members have their corners in their first frame (#611): the report

**Implemented 2026-12-07 by the implementer, on `material-x/group-corner-first-frame-1`,** on the coordinator's task for #611 r0, decisions at `e2d372ee9`, from `origin/main` at `e2d372ee9`.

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
