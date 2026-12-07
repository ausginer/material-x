# A connected group's members have their corners in their first frame (#611): the report

**Implemented 2026-12-07 by the implementer, on `material-x/group-corner-first-frame-1`,** on the coordinator's task for #611 r0, decisions at `e2d372ee9`, from `origin/main` at `e2d372ee9`.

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
