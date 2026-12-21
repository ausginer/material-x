# The comment and the witness of the site's choice-label rule

The implementer's report for #859 r0, with decisions at `fcb150092`, on `repo/choice-labels-row-1`. Governing record: [`repo:RD-172`](../decisions/RD-172.md) property 14, its sentence that each choice's label, its count included, is whole on one line.

## Outcome

- **CC12's row on labels needed no change.** It fails when the choices' labels may break, so the unit adds its witness and not a new row.
- **The comment over the group's `inline-size: max-content`** in `packages/site/src/styles/components.styles.css` now says what the rule does today: the row's padding follows the last choice, and the row, scrolled to its end, shows that choice's focus indicator whole. It says that each choice keeps its own label on one line, and it no longer gives _so that no label breaks_ as a reason.

## Witnesses

In Chromium. The runs are in [checks/witnesses.txt](checks/witnesses.txt) and the faults in [probes/faults.txt](probes/faults.txt). Each run built the site with its fault.

- **A choice's label that may break:** `white-space: normal` on `.choices mx-switch-button::part(impl)`, and the group at `max-inline-size: 100%` in place of `inline-size: max-content`, so the group is no wider than its row. The row _"should keep each choice's label, its count included, on one line"_ fails at 360px and at 412px, with `In progress 0` and `Not started 6` on `/components/` and `Extra small` on `/components/sliders/`. It passes at 599px, where every label has room.
- **The images of that build at 360px** show a label on two lines: _In progress_ in the [filter's row](checks/fault-components-360.png), and _Extra small_ in the [sliders' row](checks/fault-sliders-360.png). The [probe](probes/choice-images.ts.txt) took them. _Not started_ is outside the row's visible part, so its image doesn't show it.
- **Without the rule,** with the group's declaration removed, the rows of CC12 that fail are the two that show the last choice's focus indicator whole at 360px, on `/components/` and `/components/buttons/`. The label rows and the other 16 rows pass. The comment states the first effect, and states that the labels don't depend on the rule.
- **Unmutated,** the CC12 rows pass in Chromium at the head.

## Limits

- Firefox and WebKit weren't run. CI runs them.
- The label row's 599px case doesn't fail with this fault. At that width, the row has room for every label.
