# A filled field without a label has its text in the middle: feature proof

**Files read at `f014de932`,** the head of `material-x/filled-no-label-1` (#1099), in slot p. The base is `8bbc48fc7`. Written by the reviewer on 2026-12-25, on the coordinator's task.

**Contract:** [#1087](https://github.com/ausginer/material-x/issues/1087) r1, with Amendment 1.

**Verdict: accepted.** Both properties hold in Chromium, Firefox and WebKit, and the rows catch each mutation. No committed image shows a filled field without a label. Nothing below holds the unit.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: a wrapper that forwards an empty label slot keeps the text low | A, older than the unit | the architect |
| `reviewer-2`: an outlined field without a label has a gap in its outline | A, older than the unit | the architect |
| `reviewer-3`: a comment that the unit rewrote says `centred` | C, from this unit | the implementer, with the next change here |

## The two properties

I read the boxes of 872 fields in each engine, with the base's style sheet and with the head's: the three elements, filled and outlined, with and without a label, at six sizes and in six states ([readings](checks/readings.txt), section 1).

- **Property 1 holds.** In each of the 218 filled fields without a label, the line, the prefix and the suffix are where the outlined field has them. The field's own size doesn't change.
- **Property 2 holds.** Each of the 218 filled fields with a label has the same boxes as on the base. So does each outlined field.
- **The picture agrees:** [the three elements](checks/fields-chromium.png), filled without a label, outlined without a label, and filled with one. The select's value and arrow are on one line.

## No committed image shows such a field: the claim is right

- **Only four of the visual test files load a text field or a select,** directly or through their fixtures: select, dialog, forced colors and toolbar ([import walk](probes/visual-imports.mjs.txt)). The implementer's note leaves out the toolbar's.
- **The first three give every field a label.** I read each place that creates one.
- **The toolbar's file draws no field.** Its fixtures import the text field for another test file.
- **CI agrees:** the visual rows pass on the head with no image changed. So the pull request needs no `record-baselines` label, and there is no baselines proposal to inspect.

## A label that comes or goes while the page is open

I made 15 kinds of change on each text field and 12 on a select, with a value, empty and focused ([readings](checks/readings.txt), section 2). The line follows the slot each time, in the three engines, and is in its new place before the next frame is painted.

- **Read:** a label added, replaced and removed; the first of two removed; the `slot` attribute set and taken off; a label added or removed while the field is out of the page; and one added and removed at once.
- **No flash at the start.** A field that has a label from the start draws its first frame at 24px to 48px. Only a script that measures it in the same step in which it inserts the field reads 16px to 40px.
- **A label that is hidden or has no text still counts as a label,** so its room stays. The contract speaks of an empty slot, so this isn't a finding.

## Findings

### A forwarded empty label slot keeps the text low: `reviewer-1`, tier A, older than the unit

- **Current behavior.** A page's own element wraps a filled field and forwards its label: `<mx-text-field><slot name="label" slot="label"></slot></mx-text-field>`. When nobody gives the wrapper a label, the value's line runs from 24px to 48px, with an empty room above it, as #1087 describes. It is the same for a select, and after a label is taken away again.
- **Cause.** The package counts the forwarded `<slot>` element itself as content (`has-slotted.ts`), although nothing is in it.
- **Why it is a problem.** Wrapping a field is a usual way to use it, and such a wrapper can't get the repaired place.
- **It isn't only the label.** A forwarded empty `lead` moves the text 12px to the side, and a forwarded empty `support` makes the field 4px higher, filled and outlined.
- **Evidence.** [Readings](checks/readings.txt), section 3, in Chromium; the label's case in the three engines, section 2. The unit changes no script, and the base's line is at 24px to 48px there too.
- **Required property.** For the architect: whether a slot that holds only an empty forwarded slot counts as empty, in every component that asks.

### An outlined field without a label has a gap in its outline: `reviewer-2`, tier A, older than the unit

- **Current behavior.** An outlined text field or select with a value and no label has an 8px gap in the top of its outline, where a label would be. The [picture](checks/fields-chromium.png) shows it in the second row, in Chromium.
- **Cause.** The gap is the label's width and 4px on each side, so without a label the 8px are left.
- **Why it is a problem.** It is the outlined form of the same correct use as in #1087, a label beside the field, and the outline looks broken.
- **Scope.** The unit doesn't touch it: outlined fields have the same boxes as on the base. The picture is Chromium's alone. In Firefox and WebKit I read only that the gap's part of the outline has the same 8px. I found no issue about it.
- **Required property.** The outline of an outlined field whose `label` slot is empty is closed, with and without a value, and when it is focused.

### A rewritten comment says `centred`: `reviewer-3`, tier C

The comment above `--_placement-height` in `field.styles.css` is rewritten in this unit and keeps `centred`. New text is in American English ([rule](../../../.agents/docs/technical-english.md#spell-in-american-english)). It isn't worth a commit of its own.

## The rows

- **The split of #887's row is as Amendment 1 says.** It reads every case that the old row read, and the cases with a label keep their numbers. The rows of #795 and the others of #887 are unchanged.
- **The implementer's count is right:** with the old room put back, 16 rows fail. At 72px, a text field's row and a select's pass before the repair too, because the two places are the same there.

## What ran

- **Mutations repeated in the three engines,** on the two changed test files. Each fails the same rows in each engine ([list](checks/mutations.txt)):

  | Mutation | Failed rows |
  | --- | --- |
  | The room for a label is always there (property 1) | 16 |
  | The room is never there (property 2) | 11 |
  | The room follows the leading icon and not the label | 12 |
  | The prefix and the suffix stay low | 9 |
  | The line is in the middle of a tall multiline field's whole height | 5 |
  | A removed label still counts | 3 |

- **Mutations read from the implementer's record:** none. It names only the run without the repair, which the first line repeats.
- **Chromium, unmutated:** 22 test files that read these elements or their styles, 2080 rows passed and 5 skipped.
- **Firefox and WebKit, unmutated:** read from [`verify`](https://github.com/ausginer/material-x/actions/runs/51798743431), which passed on this head. The affected files pass in both jobs ([lines](checks/ci-and-chromium.txt)). WebKit skips the forced colors file.
- **Lint, format, types and the visual rows:** from the same run.
- **My probes:** the [fields](probes/fields.browser.test.ts.txt) in the three engines, and the [forwarded slots](probes/forwarded.browser.test.ts.txt) in Chromium.
- **Not read:** Safari itself, a phone, and a page prerendered without its scripts.
