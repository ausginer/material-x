# A filled field without a label has its text in the middle (#1087)

Contract: #1087, revision 0. Base: `8bbc48fc7`.

## The repair

[`field.styles.css`](../../packages/material-x/src/core/styles/field/field.styles.css), which `mx-text-field`, `mx-multiline-text-field` and `mx-select` share, gives the input's line, the prefix and the suffix of a filled field the outlined field's block margins. A rule for a field whose `label` slot has content gives them the room below the populated label's band, as before. The rule selects as the sheet's other slot rules do, so no script changes.

## A row of #887 that changes

Property 2's witness says that the rows of #887 pass unchanged. One of them can't: the row for the value's line of a filled multiline field 120px high read 24px to 48px in each state, and one of its states is a value without a label. Property 1 requires 16px to 40px there. The row now reads the fields with a label and those without one apart: a filled field with a label keeps 24px to 48px. The rows of #795 and the other rows of #887 are unchanged.

## Images

No visual row draws a filled field without a label: the fixtures of the select, dialog and forced colors rows give every field one. So no committed image is expected to change, and the pull request has no `record-baselines` label.

## Readings

In Chromium. Before the repair, 16 rows failed, and at 56px the value's line of the filled field started at 24px where the outlined one's starts at 16px. The row of a single-line field and that of a select at 72px pass before the repair too, because the two places coincide at that height.
