# Roving focus undoes its own `tabindex`: the report

**By the implementer, 2026-12-07, on `core/roving-undo-1`.** It implements the [plan](roving-undo-plan.md) for #594 r2 and [`repo:RD-145`](../decisions/RD-145.md), read at `171282971`. The branch merged `origin/material-x/roving-tabstop-1` at `aaeffc8f1` first, at `5f6d307f1`.

## What changed

- **`useRovingTabindex`** (`packages/core/src/controllers/useRovingTabindex.ts`). Without `applyTabStop`, the default write records an item's `tabindex` attribute, or its absence, in a map before its first write, when the map doesn't hold the item. Each read of the items, before it assigns them, gives each element of the map that isn't among them its attribute back, or removes it, and deletes the element from the map. With `applyTabStop`, the map stays empty and nothing is given back. The JSDoc of the controller and of `applyTabStop` says so. `RD-145` property 1.
- **`useDisableableLinkable`** (`packages/core/src/traits/linkable.ts`). A disable keeps the anchor's own `tabindex` attribute before it removes it, and a re-enable gives that value back, or none, in place of the host's. Its remark says so. `RD-145` property 2.
- **material-x:** no source changed, as the plan says.

## Departures from the plan's design

- **The map and the undo are in `useRovingTabindex`'s closure, not in `RovingItems`.** The map belongs to the default write alone, which the controller creates when no `applyTabStop` is given, so the write and the map are one closure. The undo runs in `read`, just before `items.value = value`, which is the only place that assigns the items, so it is the setter's moment.
- **The undo walks the map, not the previous items.** The map holds only elements that were items at their write and haven't left since, so its elements are a subset of the previous read. A read with an empty map does no work and allocates nothing. Otherwise it builds one `Set` of the new items, so the walk is linear in the items.

## Rows

The rows are #594's witnesses. The [witness record](checks/implementation-witnesses.txt) lists the rows that fail with core's two source files as at `5f6d307f1`.

- **`RD-145` property 1,** core, `useRovingTabindex.browser.test.ts`, _an element that stops being an item_: a removal, a move and a change of the `slot` attribute, for the tab stop and another item, each with a `tabindex` of its own and without one (12 rows); a removal while focus is in the item, with and without (2 rows); an element that leaves, has its attribute changed, becomes an item again and leaves again, and finds the second value (1 row); and, with `applyTabStop`, an element that leaves by each way gets no attribute written other than its `slot` (3 rows, which pass unrepaired as well).
- **`RD-145` property 2,** core, `linkable.browser.test.ts`: the row that read the host's `tabindex` on the re-enabled anchor is replaced by two rows, an anchor with its own `tabindex` and one without, each with a host `tabindex`. material-x's `link-icon-button.browser.test.ts` row reads the host's `href` and no `tabindex`.
- **#594 property 1,** material-x, `search-view.browser.test.ts`, _result items that leave the results_: for each of the three ways, the tab stop and another item, the attribute row and the Tab row with the view closed (12 rows). In the slot way, a list whose slot the view doesn't have isn't rendered, so the Tab row then moves the list after the view, where Tab can reach it; the attribute is read before that move.
- **The re-enabled link item** (`RD-145` property 2's view row): a result `mx-list-link-item`, not the tab stop, is disabled and enabled again, and two `ArrowDown` from the field make it the tab stop. Tab from the field reaches it, and after the view closes and the item moves out, Tab from the opener reaches it.
- **`RD-113` property 9 and `RD-116` properties 1 and 2:** the view's existing arrow-key and tab-stop rows pass unchanged. The repair still writes `tabindex` on the items while they are items, so the row that reads `tabIndex` stays.

## Size

Brotli, in bytes, before at `5f6d307f1` and after. material-x's entries are from its size bench (`just size`). Core's bench has no row for these modules, so its figures are the published file and, for the code alone, `esbuild --minify` of the source.

| Entry | Before | After | Change |
| --- | --- | --- | --- |
| `@ydinjs/core/controllers/useRovingTabindex.js`, published file | 2810 | 2964 | +154 |
| the same, minified | 1325 | 1401 | +76 (5.7%) |
| `@ydinjs/core/traits/linkable.js`, published file | 1161 | 1203 | +42 |
| the same, minified | 390 | 403 | +13 (3.3%) |
| `search/search-view` | 3991 | 4043 | +52 (1.3%) |
| `list/list-link-item` | 5630 | 5627 | −3 |
| `button/link-button` | 5485 | 5491 | +6 |
| `button/link-icon-button` | 5895 | 5894 | −1 |
| `button/split-button` | 8978 | 9022 | +44 (0.5%) |
| `button-group/connected-button-group` | 5195 | 5235 | +40 (0.8%) |
| `complete` | 44390 | 44359 | −31 |

No other row moved. The controller grows by the map, the recording in the default write, the walk and the `setAttribute` import; the published file grows more because it keeps the JSDoc. `search/search-view` grows over 1% by the same code, the controller being a large part of that small entry. The split button and the connected button group give `applyTabStop`, and still carry the default write and the walk, because the controller builds them in its body and a bundler can't drop them. The trait's change replaces one read of the host with a kept value. `complete` shrinks, which the per-entry rows don't explain; compression deltas don't decompose, and it is booked as read.

## Verification

In Chromium: core's whole suite (574 rows) and material-x's whole browser project (3207 rows, 12 skipped), on the repair. `fmt`, `lint-fix`, `fmt` and `lint` pass on every changed TypeScript file, and `just typecheck` passes in core and, with core rebuilt, in material-x. Firefox and WebKit are CI's `verify`'s, on the pull request. The removal of a focused item fires `focusout` inside the removal only in Chromium (plan, reading 4), so the focused-removal rows show that write locally; in Firefox and WebKit they read a plain removal.

## Open

Nothing departs from #594's properties or `RD-145`. The plan's out-of-scope cases stand: a page's `tabindex` written on an item while it is one is overwritten, and an item moved between two views in one task.
