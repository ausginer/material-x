# An outlined field without a label has a closed outline: feature proof

**Files read at `0a4e16704`,** the head of `material-x/outline-notch-1` (#1117), in slot p. The base is `a0ddea9b5`. Written by the reviewer on 2026-12-25, on the coordinator's task.

**Contract:** [#1109](https://github.com/ausginer/material-x/issues/1109) r1, with Amendment 1, which changes no property.

**Verdict: accepted, with CI's Firefox job still to read.** Both properties hold in Chromium, Firefox and WebKit, and the rows catch each mutation in all three. The review has no findings. `verify` ([run](https://github.com/ausginer/material-x/actions/runs/51822070708)) was still running when this was written: its other jobs had passed, and its Firefox job hadn't ended.

## The two properties

I read the gap and the boxes of 672 outlined fields in each engine, with the base's style sheet and with the head's: the three elements, with and without a label and a leading icon, in both directions of text, with four settings of the container, in seven states ([readings](checks/readings.txt), section 1).

- **Property 1 holds.** Each of the 336 fields without a label has a gap of 0px. On the base, each one with a value or the focus has 8px.
- **The painted edge is whole too.** In 90 pictures in each engine, the top edge has no blank column and no column that is lighter or darker than the rest. That includes a disabled field's translucent outline and a field that starts between two pixels ([readings](checks/readings.txt), section 2).
- **Property 2 holds.** Each of the 336 fields with a label has the same gap and the same boxes as on the base.
- **The pictures agree:** the [base](checks/fields-base-chromium.png) and the head in [Chromium](checks/fields-chromium.png), [Firefox](checks/fields-firefox.png) and [WebKit](checks/fields-webkit.png). The first four rows have no label.

## A label that comes or goes

I made up to 22 changes on a field with a value, focused and at rest, and on a select with its menu open, in both directions of text ([readings](checks/readings.txt), section 3).

- **The gap follows the slot each time,** in the three engines, and is right before the next frame is painted. Read: a label added, replaced and removed; the first of two removed; the `slot` attribute set and taken off; a label added or removed while the field is out of the page; and one added and removed at once.
- **`outlined` switched off and on** ends with the right gap too. With a label, the gap then opens with its own transition, as on the base.
- **While the gap is still opening,** a removed label closes it at once, and an added one joins the running transition.
- **No gap flashes at the start.** A field with a label and a value has its full gap from the first frame.
- **A label that is hidden or has no text still counts as a label,** so 8px stay, as on the base. The contract speaks of an empty slot, so this isn't a finding.

## An engine without `:has-slotted`

**The repair doesn't depend on it.** The build rewrites `:has-slotted` to a class that the package's script sets, and writes a second selector on the host's state `has-label` beside the `:host:has()` one, for an engine that doesn't match the first. I read both selectors for the new rule in the built package, and no native `:has-slotted` in any built style sheet.

**The anchor's name doesn't leak.** An unlabelled field no longer names an anchor `--label`, so I gave the field's supporting text that name from the page. The gap stays 0px in the three engines.

## Beside the unit

- **A wrapper that forwards an empty `label` slot still has the gap of 8px,** as on the base. That is #1108.
- **In WebKit, the gap opens and closes at once, with no transition,** with a label too and on the base too. That is #823.

## The implementer's report

Its claims hold. I repeated its four witnesses, and the counts for the new file are the same: 81, 81, 3 and 6 rows. No visual row draws an outlined field without a label: the rows for the select, the dialog and forced colors give every field one. So the pull request needs no `record-baselines` label, and there is no baselines proposal to inspect.

## What ran

- **Mutations repeated in the three engines,** on the new test file and the text field's and select's behavior files. Each fails the same rows in each engine ([list](checks/mutations.txt)):

  | Mutation                                            | Failed rows |
  | --------------------------------------------------- | ----------- |
  | The base's style sheet (property 1)                 | 81          |
  | The new rule never matches (property 2)             | 14          |
  | The padding is always there                         | 81          |
  | The label's box always counts                       | 3           |
  | The rule follows the leading icon and not the label | 50          |
  | The rule gives the padding and not the label's box  | 14          |
  | A removed label still counts                        | 9           |

- **Mutations read from the implementer's record alone:** none.
- **Chromium, unmutated:** 16 test files that read these elements or their styles, 1797 rows passed and 5 skipped.
- **WebKit, unmutated:** read from `verify`'s job on this head. The affected files pass, the 93 new rows among them ([lines](checks/ci-and-chromium.txt)). WebKit skips the forced colors file and `closing-place`.
- **Firefox, unmutated: pending.**
- **Read from the same run:** the visual rows pass in Chromium with no image changed, and lint, format and types pass.
- **My probe:** [the fields](probes/fields.browser.test.ts.txt), in the three engines, one at a time. Other sessions' browsers ran on the machine at the same time.
- **Not read:** Safari itself, a phone, and a page prerendered without its scripts.
