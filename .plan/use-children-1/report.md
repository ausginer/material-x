# useChildren on core's lifecycle hook, and the array copy in the consumer that keeps it — report

Implements the [plan](use-children-plan.md), rulings 1 to 4, for #738, on `material-x/use-children-1`. Written by the implementer on 2026-12-13. The sources were read at `c6ad06a51`, where `useChildren.ts` and `useSortable.ts` are as at `3a8f000fd`, and the change is `ec2af672e`. Every reading below is Chromium's. Firefox and WebKit are CI's `verify`.

## The change

- `packages/material-x/src/core/utils/useChildren.ts`: `useConnected(host, read)` replaces `use(host, { connected: read })`. `shared` is gone, with its assignments and the copy before the append, so a join by announcement appends to `children` in place and the getter returns `children`. `ChildrenCallbacks.update`'s JSDoc and the `@returns` of `useChildren` state the array's contract from ruling 2. The `slotchange` listener and the capture listener don't change (ruling 1).
- `packages/material-x/src/list/useSortable.ts`: when `update`'s comparison finds a change, it stores a copy of `current`. Its comment says why: drag holds the items until the drop.
- `packages/material-x/tests/list/sortable-list.browser.test.ts`: W-3's row, as ruling 4 amends it, in the `motion` block.
- **The callers.** `origin/main` at `ee813207c` changes no source file under `packages/material-x/src` since `3a8f000fd`, and no caller of `useChildren` is new (_The work_, step 3).

## Witnesses

| # | Reading | Evidence |
| --- | --- | --- |
| W-1, W-2 | The three W-1 files and `tests/button`, `button-group`, `list`, `select`, `navigation`, `tabs` and `chip`: 42 files, 1412 passed and 1 skipped, both at the base sources and at the head. No existing row changed | [`checks/suites-base-chromium.txt`](checks/suites-base-chromium.txt), [`checks/suites-head-chromium.txt`](checks/suites-head-chromium.txt) |
| W-1 mutations | At the head, `r1` (`useChildren.ts` as at `33341b195`) fails the read count, _"should read the slot of %s as often for 200 children as for 50"_, for `mx-connected-button-group`, `mx-navigation-rail`, `mx-select` and `mx-sortable-list`. `upgrade` (the read's `customElements.upgrade()` loop put back) fails the stack row, _"should construct and connect no page element nested in slotted content while it reads its slot (#611)"_, which looks for `useChildren` on the stack | [`checks/mutations-head-chromium.txt`](checks/mutations-head-chromium.txt) |
| W-3 | At the base sources: 4 of 4 runs pass unmutated, and 4 of 4 fail under `nocopy` with D's row `{animations: 0, off: 0}`, which confirms [`checks/w3-rebased.txt`](checks/w3-rebased.txt). At the head: 4 of 4 pass unmutated, and 4 of 4 fail when `useSortable` stores `current` without a copy, with the same reading | [`checks/mutations-head-chromium.txt`](checks/mutations-head-chromium.txt) |

The mutations were applied by hand to the working tree and reverted. Each W-3 run is `-t 'appended during a pointer drag'` on `tests/list/sortable-list.browser.test.ts`. The `nocopy` runs at the base aren't saved as a transcript of their own. Their reading is the one above, and it matches the architect's.

## W-4: size

Brotli bytes, from `aube exec just size --json` at the head, and at the merge base's `useChildren.ts` and `useSortable.ts`, read in one session ([`checks/size.txt`](checks/size.txt)):

| Row                                   |  Base |  Head |   Δ |
| ------------------------------------- | ----: | ----: | --: |
| `button/split-button`                 | 11142 | 11133 |  -9 |
| `button-group/button-group`           |  5287 |  5285 |  -2 |
| `button-group/connected-button-group` |  5877 |  5855 | -22 |
| `chip/chip-set`                       |  4046 |  4031 | -15 |
| `navigation/navigation-bar`           |  1865 |  1844 | -21 |
| `navigation/navigation-rail`          |  2746 |  2753 |  +7 |
| `list/sortable-list`                  | 10630 | 10623 |  -7 |
| `select/select`                       |  9465 |  9430 | -35 |
| `tabs/tabs`                           |  4039 |  4048 |  +9 |
| `tabs/link-tabs`                      |  3608 |  3638 | +30 |
| `complete`                            | 54453 | 54421 | -32 |

**The joint figure is `complete`, −32 bytes.** The flag's removal takes out a variable, four assignments, the copy and the getter's body, in every parent. The copy that moves into `useSortable` is a spread in one branch. Of the parents, only `navigation/navigation-bar` and `navigation/navigation-rail` didn't reach `useConnected` before. The rail pays for the import (+7), and the bar's savings outweigh it (−21). `tabs/tabs` (+9) and `tabs/link-tabs` (+30) grow even though they lose the flag and gain no module, since both already reached `useConnected`. That is Brotli's context changing around the edited module, not code that they add. No row has a ceiling here, as the plan says (`CONTRIBUTING.md` §15).

## Not read

- Firefox and WebKit, which CI's `verify` runs on the pull request's head.
- Safari, as the plan says.
