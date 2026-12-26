# The search view leaves an input method's ArrowDown alone and fires `close` only for itself (#1096, #1118)

Contracts: #1096, revision 1, and #1118, revision 0, with the decisions read at `4e6cd36db`, which is also the base.

## The repairs

- **ArrowDown (#1096).** The field's `keydown` listener in [`useResultsKeyboard.ts`](../../packages/material-x/src/search/hooks/useResultsKeyboard.ts) also declines a key with `isComposing`. It then moves no focus and doesn't prevent the key.
- **The documented Enter listener (#1096).** The results' snippet in [`search.mdx`](../../packages/material-x/src/search/search.mdx) executes no search for an Enter with `isComposing` or the key code 229, and a comment gives the reason.
- **`close` (#1118).** The listener on the native dialog in [`search-view.ts`](../../packages/material-x/src/search/search-view.ts) fires the view's `close` only when the event's target is that dialog.

`repo:RD-113` property 9 names a key's two conditions, no modifier and a default that isn't prevented, and doesn't name a composition. #1096 adds that condition, and the decision's text isn't changed here.

## Rows and witnesses

The six new rows are in [`search-view.browser.test.ts`](../../packages/material-x/tests/search/search-view.browser.test.ts). The witnesses ran in Chromium, on that file's 74 rows.

| Source | Rows that fail |
| --- | --- |
| As at `4e6cd36db` | 3: the dispatched ArrowDown, the ArrowDown in a composition through CDP, and the `close` that bubbles |
| The view also fires `cancel` when its dialog does | 3: no `cancel` by Escape in each layout, and by the scrim |

The three rows on `cancel` pass on the base, because the view fires no `cancel` there. They keep it so.

Each repair was also undone alone, before the rows on `cancel` were put in their present form: without `isComposing`, the two ArrowDown rows failed, and without the comparison of the target, the `close` row did.

No row reads the snippet. It was run once from `search.mdx` with four forms of Enter, and executed the search only for the one with neither `isComposing` nor the key code 229.

## Size

Bytes of Brotli, by size-limit. Each reading was made at least twice with the same result. No other row of the 58 differs.

| Row                  | Base  | Unit  | Difference |
| -------------------- | ----- | ----- | ---------- |
| `search/search-view` | 5611  | 5627  | +16        |
| `complete`           | 57957 | 58144 | +187       |

The code of `complete` grows by 38 bytes before compression, from 369041 to 369079, and only the statements of the two repairs differ. The rest of its difference is how Brotli compresses the bundle.

## Suites

In Chromium, `tests/search`: 187 behavior rows pass and 3 are skipped by the files' own conditions, and the 157 visual-contract rows pass.

Not run: Firefox and WebKit, which are CI's, and the screenshots. Nothing that is drawn changes. Not read: a real input method, and Safari itself.

## The architect's rulings at the closure, 2026-12-26

On the coordinator's task, at `41c3f0b85`, after the [feature proof](../reviews/search-view-keys-1/feature-proof-claude.md) of `7058128d7`. No test was run for them.

- **#1096 is accepted for closure,** at revision 2. The comment on the issue names the commit.
- **`repo:RD-113` property 9 names the condition on a composition now.** The sentence above that the decision's text isn't changed was true at `7058128d7`.
- **An input method that commits its text on the arrow** changes no property. #1096 said that ArrowDown doesn't end a composition, which isn't known of every method. Revision 2 leaves that reason out, and `RD-113`'s amendment of 2026-12-26 says what the view does with such a method. The code stays.
- **`reviewer-1` is confirmed, and its row is owed before #1118 closes.** #1118 property 1 always covered a closed view, because the view fires `close` _"at no other time"_. Its witness didn't, and that was the contract's gap and not the implementer's. The base fires the false `close` for a closed view too, so half of the fault had no row. A comparison with the dialog's `open` in place of the event's target is a likely rewrite, and it passes every row. Revision 1 of #1118 adds the witness.

**Owed by an implementer, on this branch:** the second witness of #1118 property 1, revision 1, as one row in [`search-view.browser.test.ts`](../../packages/material-x/tests/search/search-view.browser.test.ts), with its two readings in this report. No source changes. A recheck limited to that row follows, and then the acceptance of #1118.

## The row for a closed view, 2026-12-26

The second witness of #1118 property 1, revision 1, is the row _should fire no close of its own, once closed, for a close that bubbles from a slotted element_, in the same file. It opens the view, closes it, waits for the view's own `close`, and then dispatches a `close` that bubbles from a slotted element. No source changed.

The readings are in Chromium, on the file's 75 rows, which all pass with the unit's source.

| Source | The new row | Rows that fail |
| --- | --- | --- |
| As at `4e6cd36db` | Fails: three events, where it expects two | 4: this row and the three in the table above |
| The comparison of the target replaced by _the dialog isn't open_ | Fails: three events, where it expects two | 1: this row alone |
