# A press on an element in a list item's actions, and the focus: the implementation

**By the implementer, 2026-12-23, on `material-x/item-press-focus-1`,** for #989 r3 and #1004 r0, from the [plan](item-press-focus-plan.md) at `f434492c4`. The decision is [`repo:RD-234`](../decisions/RD-234.md). The readings are in [checks/implementation.txt](checks/implementation.txt).

## What changed

- **The focus,** in `useInteractiveListItemBehavior` in `src/list/ListInteractiveItemCore.ts`. The code is the form at the end of the architect's [readings](checks/form.txt), and no behavior differs from it.
- **The JSDoc of that function** says what properties 1 to 4 say, and names the case of property 6: a disabled control inside a closed shadow root of a page's own element.
- **The rows,** 17 new ones in `tests/list/list-item-actions.browser.test.ts`: 15 for #989 and two for #1004. No present row's text changed. Three helpers that both the present and the new rows use moved to the level of the module.

## What was run

In Chromium.

- **The rows:** the 92 rows of the file pass. With the source before the repair, eight of the new ones fail, which are those that #989 says fail. The other nine hold there, as #989 and #1004 say.
- **Mutations:** each of the plan's eight fails a row that names its property.
- **The neighbours:** the behavior and spec rows of `tests/list`, `tests/chip`, `tests/button` and `tests/tooltip`, 3304 passed and 2 skipped.
- **Format, lint and typecheck** pass on the changed files.
- **Size:** 62 bytes more in each of the two items and 95 in the whole, as RD-234's costs say. No other row changes.
- **Baselines:** none is expected to change, because nothing here draws. The visual rows weren't run.

## Not read

Firefox and WebKit with the committed code and its rows: CI runs the rows there, and the architect's readings have the same form in the three engines. A pen, a touch, a screen reader and Safari itself weren't read here either.
