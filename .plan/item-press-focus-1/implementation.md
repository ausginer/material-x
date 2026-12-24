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

## The repair after the feature proof

**By the implementer, 2026-12-23,** for #989 r5, from _The work after the feature proof_ in the [plan](item-press-focus-plan.md) at `c84f51b38` and RD-234 as amended. It answers `feature-1` and `feature-2` of the [feature proof](../reviews/item-press-focus-1/feature-proof-claude.md). `feature-3` is a cost that the decision names. The readings are at the end of [checks/implementation.txt](checks/implementation.txt).

### What changed

- **The `pointerdown` listener,** in the same function. For a press on something disabled, it looks between the target and the `actions` slot for an element of property 2's list that isn't disabled. With one, the native element is `inert` until the next task, and the browser gives the focus. Without one, the `pointerdown` is cancelled as before. The behavior is that of the form at the end of the architect's [readings](checks/ruling.txt).
- **The JSDoc of the function** says properties 2 and 3 as amended, names the three cases of property 6, and says when `focus()` on the item does nothing during a press.
- **The rows,** 16 new ones in the same file: seven for a control inside something disabled, three for an element around it, one each for the empty `tabindex`, the disabled `mx-input-chip`, the text in a disabled `<fieldset>` and the label of a disabled item, and one for each item's label. No present row's text changed.

### What was run

In Chromium.

- **The rows:** the 108 rows of the file pass. With the source of `83cd254fd`, ten of the new ones fail, which are the controls and elements of `feature-1`. With that of `46a493889`, the empty `tabindex`, the chip and the text in the `<fieldset>` fail, beside the eight of the first repair. Both are what #989 says.
- **Mutations:** each of the plan's, of both sections, fails a row that names its property. So do the three of `feature-2`.
- **The neighbours:** the behavior and spec rows of `tests/list`, `tests/chip`, `tests/button`, `tests/tooltip` and `tests/text-field`, 4096 passed and 4 skipped.
- **Format, lint and typecheck** pass on the changed files.
- **Size,** against `83cd254fd`: 71 bytes more in `mx-list-button-item`, 99 in `mx-list-link-item` and 49 in the whole, as RD-234's costs say. No other row changes.
- **Baselines:** none is expected to change, because nothing here draws. The visual rows weren't run.

### Not read

Firefox and WebKit with the committed code: CI runs the rows there. A touch with the committed code: the architect's readings have it in Chromium with the form. A pen, a screen reader and Safari itself.

## The repair after the recheck

**By the implementer, 2026-12-24,** for #989 r6, from _The work after the recheck_ in the [plan](item-press-focus-plan.md) at `92c68a249` and the second amendment of RD-234. It answers `recheck-1`, `recheck-2` and `recheck-3` of the [recheck](../reviews/item-press-focus-1/feature-proof-recheck-claude.md) with a repair. The readings are at the end of [checks/implementation.txt](checks/implementation.txt).

### What changed

- **What takes focus** is a function of the module, `takesFocus`. It reads no `disabled` attribute. For an element whose open root delegates focus, it asks the same of the elements in that root. So an `mx-icon-button` that its group disables takes none, and neither does a disabled `mx-input-chip`, which needs no case of its own any more.
- **What is disabled** also has an `<a>` with `aria-disabled="true"`.
- **The JSDoc of the behavior** says properties 2 and 3 as amended, with a button that its group disables and a disabled link, and has the wider second case of property 6.
- **The rows,** six new ones in the same file: a link with a `disabled` attribute, a disabled `<fieldset>` with a `tabindex` and a root that delegates through another root, each around a disabled button; and a button in a disabled `mx-button-group`, the first button of a disabled `mx-split-button` and a disabled `mx-link-button`. No present row's text changed.

### What was run

In Chromium.

- **The rows:** the 114 rows of the file pass. With the source of `16dd2e6f8`, five of the new ones fail, and the root that delegates through another root holds, as #989 says.
- **Mutations:** the plan's five new ones and the earlier ones of both sections, each alone. Each fails a row that names its property.
- **The architect's probe** with the committed code: every line is as with the approach, with a mouse and with a tap.
- **The neighbours:** the behavior and spec rows of `tests/list`, `tests/chip`, `tests/button`, which has the split button's, `tests/tooltip` and `tests/text-field`, 4111 passed and 4 skipped.
- **Format, lint and typecheck** pass on the changed files.
- **Size,** against `92c68a249`: 31 bytes more in `mx-list-button-item`, 75 in `mx-list-link-item` and 45 in the whole. The whole grows by more than the 10 of RD-234's costs, which came from figures that `just size` had rounded. No other row changes.
- **Baselines:** none is expected to change, because nothing here draws. The visual rows weren't run.

### Not read

Firefox and WebKit with the committed code: CI runs the rows there. A pen, a screen reader and Safari itself.
