# #597, roving focus undoes its own `tabindex`: feature proof

**Files read at `2d43a59cf`**, the head of `core/roving-undo-1` and of #597, from `origin`, detached in slot f. `2d43a59cf` merges `origin/main` at `42699a18c` (#595) into the implementation at `c12098048` and its record at `01ef32e01`. `origin/main` has since moved to `da853fbc0` (#596), which touches neither the controller nor the trait.

Written by the reviewer on 2026-12-07.

**Governing records:** #594 r2, decisions at `2d43a59cf`, including [`repo:RD-145`](../../decisions/RD-145.md), [`repo:RD-144`](../../decisions/RD-144.md) as amended, [`repo:RD-111`](../../decisions/RD-111.md) with its dated note of 2026-12-07, and `repo:RD-20`'s engine floor. Also the [plan](../../roving-undo-1/roving-undo-plan.md), the implementer's [report](../../roving-undo-1/roving-undo-report.md) and [witness record](../../roving-undo-1/checks/implementation-witnesses.txt).

**Verdict: no findings. #597 is accepted at `2d43a59cf`.**

- The repair holds #594 property 1 and `RD-145` properties 1 and 2 in Chromium, Firefox and WebKit, and the merge kept #595's controller.
- `verify` run [47808249470](https://github.com/ausginer/material-x/actions/runs/47808249470) passed on `2d43a59cf` in every job: `chromium` 10,445 passed, `firefox` 8,095 passed and `webkit` 7,859 passed, with no failure.
- No visual row changes, so the unit has no baselines proposal to inspect.

## The repair against the record

- **`RD-145` property 1, `useRovingTabindex`.**
  - Without `applyTabStop`, the default write is a closure that records an item's `tabindex` attribute, or `null`, in `former` when the map doesn't hold the item yet. Then it sets `tabIndex`.
  - `read`, before `items.value = value`, gives each element of `former` that isn't among the new items its recorded attribute back through `setAttribute`, which removes the attribute for `null`. Then it deletes the element from the map. `read` is the only place that assigns the items: the slot's `slotchange`, a `childList` record of the nested observer, and a later definition all go through it, as `RD-145`'s _Why_ says.
  - **A write before the read that sees an element leave,** such as Chromium's `focusout` inside `remove()` (plan, reading 4), finds the element in the map and records nothing. So the next read gives back the value from before the first write.
  - **An element that comes back** is a new key after its earlier one was deleted. So a second leave gives back the attribute from just before it became an item again.
  - **With `applyTabStop`,** the closure isn't created, the map stays empty and the walk doesn't run. `RD-144`'s "writes nothing" holds.
- **The plan's departures** put the map in `useRovingTabindex`'s closure rather than in `RovingItems`, and walk the map rather than the previous items. The report states them. Every key of the map is an item of the previous read, so walking it reaches the same elements, and the departures touch no property.
- **`RD-145` property 2, `useDisableableLinkable`.** A disable keeps the anchor's own `tabindex` before it removes it, and re-enable writes that value back, or none, in place of the host's. The function returns early when the state doesn't change, so a second disable can't overwrite the kept value with the removed one. The JSDoc remark says so.
- **The merge at `2d43a59cf`.** Against `42699a18c`, the controller differs only by `RD-145`'s map, walk, `setAttribute` import and JSDoc. `writeTabIndex`, which only the default write called, is gone. `applyTabStop`'s JSDoc is main's, with _"and gives none back"_ added. The test files only add rows. So #595's mechanism and rows stand, and they pass below.
- **#594's other properties.** `RD-113` property 9 and `RD-116` properties 1 and 2 hold: the view's arrow-key and tab-stop rows pass unchanged, in each engine.

## Readings

- **Chromium, unmutated, local, after `aube install` and `aube run build`:**
  - core's `useRovingTabindex.browser.test.ts` and `linkable.browser.test.ts`: 191 passed.
  - In material-x, `search-view`, `link-icon-button`, `split-button`, `tests/list` and `tests/button-group`: 23 files, 1,515 passed.
- **Firefox and WebKit.** Unmutated, the four files of the mutation run pass in each engine ([transcript](checks/mutations.txt)). The 6 rows skipped in each are the two material-x files' Chromium-only blocks. CI's `verify` passed the whole suite in each engine.

## Mutations

[Script](probes/mutate.py), [transcript](checks/mutations.txt). Each state runs core's two files and material-x's `search-view` and `link-icon-button` files, in each of the three engines. Core is rebuilt after each edit, for material-x. Each mutation removes or bends a mechanism of `RD-145`. The focused removal is a mechanism that the engines handle differently, because only Chromium fires `focusout` inside `remove()`. So every mutation runs in all three engines. The numbers are the rows that fail, in core and in material-x.

| State | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | 0 / 0 | 0 / 0 | 0 / 0 |
| U1: no undo in `read` | 15 / 9 | 15 / 9 | 15 / 9 |
| U2: the write records at every write, not before the first | 2 / 0 | 2 / 0 | 2 / 0 |
| U3: the undo removes the attribute, whatever the item had | 8 / 0 | 8 / 0 | 8 / 0 |
| L1: a re-enabled anchor gets the host's `tabindex`, as at `42699a18c` | 2 / 3 | 2 / 3 | 2 / 3 |
| L2: a re-enabled anchor gets no `tabindex` | 1 / 0 | 1 / 0 | 1 / 0 |

- **U1 removes property 1's mechanism.**
  - In core, the 12 rows by way, position and own attribute fail, with the 2 focused-removal rows and the row that leaves twice.
  - In the view, the attribute rows of each way fail, with the Tab row of the item that wasn't the tab stop. These are the 15 and 9 rows that the implementer's record lists unrepaired, less the trait's.
- **U2 is caught by the focused-removal rows alone,** in each engine. Their `focus()` makes a second write before the leave. In every other row, the item leaves after one write, so recording before the first write or at every write gives the same value.
- **U3 and L2 survive in material-x and are caught in core,** in each engine. The view's items, and the `link-icon-button` row's anchor, have no `tabindex` of their own, so giving back `null` is the right value there. The core rows with an own `tabindex` read the difference.
- **L1 removes property 2's mechanism.** It fails the two core rows, the `link-icon-button` row and the view's two rows for the re-enabled link item.
- **Read from the implementer's record:** the unrepaired state of both source files in Chromium (17 / 12) isn't repeated. U1 and L1 together cover it, in each engine.

## Scope

- **Covered:**
  - The delta `42699a18c..2d43a59cf` in `packages/core/src` and in the tests.
  - #594 r2's property 1 and its witnesses for `RD-145` properties 1 and 2, and for `RD-113` property 9 and `RD-116` properties 1 and 2.
  - The merge's resolution in the controller and its tests.
  - Five mutations in three engines.
  - `verify` on the head.
- **Not covered:**
  - The size table, which I didn't measure again. The report explains each growth over 1%.
  - The plan's out-of-scope cases: a page's write on an item while it is one, and an item moved between two views in one task.

## Routing

- **The coordinator:** #597 is accepted at `2d43a59cf`. A head that adds only records keeps the acceptance.
