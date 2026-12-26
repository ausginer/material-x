# An outlined field without a label has a closed outline (#1109)

Contract: #1109, revision 1. Base: `a0ddea9b5`.

## The repair

The gap in the outline is as wide as the label's box and a padding on each side of it. [`outlined.styles.css`](../../packages/material-x/src/core/styles/field/outlined.styles.css), which `mx-text-field`, `mx-multiline-text-field` and `mx-select` share, now gives the outline the label's box and the padding only while the `label` slot has content. Without a label the gap is 0px wide, so the outline is closed whether or not its state opens the gap. No script changes, and the declarations of a field with a label are the same as before.

The label's box is under the condition too, because `label` is a CSS part: a padding that a page gives the part makes the box of an empty label wider than 0px.

A populated or focused field that gets a label opens its gap at once, and one that loses it closes the gap at once. The gap's transition runs only when the field's state changes, as before.

## Rows

[`field-outline.browser.test.ts`](../../packages/material-x/tests/text-field/field-outline.browser.test.ts) reads, for each of the three elements, the part of the top edge that no section of the outline draws. It has 93 rows:

- The gap is 0px in seven states, with and without a leading icon, in both directions of text.
- The gap is 0px when a page gives the `label` part a padding.
- With a value, and focused, the gap is 0px, then the label's width and its two paddings once a label is added, then 0px once it is removed.

## Witnesses

In Chromium, each a change of `outlined.styles.css`:

| Change | Rows that fail |
| --- | --- |
| The sheet of `a0ddea9b5` | 81 of 93. The gap is 8px. The 12 rows that pass are the fields at rest |
| The padding without the condition | 81, the same |
| The label's box without the condition | 3, the rows of the part's padding. The gap is 12px |
| The new rule deleted | 6, the rows that add a label |

## Images

No visual row draws an outlined field without a label: the fixtures of the select, dialog and forced colors rows give every field one. So no committed image is expected to change, and the pull request has no `record-baselines` label.

## Suites

Every row of `tests/text-field`, `tests/select`, `tests/closing-place` and `tests/forced-colors/forced-colors.spec` that runs in the engine passes, locally, one engine at a time. The rows of #748 and #766 are among them, unchanged. The 93 new rows run in all three.

| Engine   | Passed | Skipped by the files' own engine conditions |
| -------- | ------ | ------------------------------------------- |
| Chromium | 1652   | 5                                           |
| Firefox  | 1620   | 37                                          |
| WebKit   | 1405   | 252                                         |
