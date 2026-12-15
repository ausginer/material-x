# The outlined field's notch without a script: the report

**Implemented 2026-12-15 by the implementer, on `material-x/notched-outline-1`,** on the coordinator's task for #748 r3, decisions at `cbb7c627d`, from `origin/main` at `d6ff2dd99`. The design starts from the [ruling](https://github.com/ausginer/material-x/blob/53e452d95/.plan/site-components-1/notched-outline-ruling.md) at `53e452d95`. The readings are in [`witnesses-2026-12-15.txt`](checks/witnesses-2026-12-15.txt) and [`notch-compare-2026-12-15.txt`](checks/notch-compare-2026-12-15.txt).

## For the architect: a case of property 4

**A field narrower than its own notch doesn't draw as at `cbb7c627d`.** The notch is then wider than the field, because the label at its populated scale is. On main, the notch widened the input's columns past the field's edge. Now they end at the field's padding, as the filled field's do. Property 4 says that an element with less room than its label needs draws as before, and property 3 lists the columns that the label and the notch don't widen, without the input's. Keeping main's drawing would move the suffix, the trailing icon and the arrow, which property 3 forbids. The differences that were read, in the three engines:

- In a populated field 60px wide, the value is cut at the padding. The multiline field's value wraps more, and the field is 104px high in place of 80px.
- In a field 200px wide with a label of about 330px and a supporting text, the text wraps inside the field in place of running past its edge. The field is then one line higher in most of these cases.

The ruling's 96 cases have no such field: its narrowest is 80px wide, with a notch that fits.

## What changed

- **`notched-outline.ctr.css`.** The notch's inline size is `anchor-size()` of the label's box, `--label`. The notch and the last section are placed against the outline's box, `--field`. The first section stays in flow, so the outline's baseline doesn't move. `--field` was the select's, for its menu, and the select's rule is removed.
- **`useNotchedOutline` is deleted,** with its observer. The two components pass the outline's sheet to `useCore`.
- **`field.styles.css`.** The input has one more column, before its two. It is 0 in a filled field.
- **`outlined.styles.css`.** The label is in the grid, over the prefix's column and that one, which is `0%`.

## Where it differs from the prototype

The prototype's label spans the prefix's column and the first `auto` column of the input. There it took room from a long counter, in a field with a width of its own: beside a label of 69px, the counter's column went from 240px to 199px, and its text wrapped elsewhere. The ruling's cases have no counter that wraps.

A percentage column is `auto` while the grid takes its width from its content, and resolves once the grid is laid out. So `0%` gives the label its room in a field that is sized by its content, and none in a laid-out one. A laid-out outlined field has the filled field's columns, whatever its label. The three engines agree.

The label's block size is 0. Otherwise a label's line that is taller than the input's, as `--md-text-field-input-line-height` allows, makes the field higher.

## Verification

- **The comparison,** 288 fields in each engine: every filled field is the same, pixel for pixel. The outlined ones that differ are property 3's, the fields sized by their content and the case above.
- **Witnesses, in Chromium.** The rows of properties 1 to 5 and of `RD-143` properties 2 to 4 pass. With main's source, the rows that #748 says fail do fail: the same bytes, the layout at the upgrade, the icon, the arrow and the room for the label.
- **Rows that #748 doesn't ask for:** the suffix and the trailing icon, the second row's share, and the field's height with a taller label line. The last two pass with main's source too, because they read what property 4 keeps, and each fails with its mutation.
- **Other rows, in Chromium:** the text fields, the select, forced colors, the private properties, `tests/core` and the dialog, and the site's three snapshot files.

## Limits

- **Firefox and WebKit ran the comparison only,** because the ruling hadn't read a `0%` column in them. The rows there are `verify`'s.
- **No visual row ran.** They run on GitHub's runner. The images of an outlined select without a value are expected to change, those of the select and of forced colors.
- **A font that arrives** wasn't read. The notch follows the label's layout, which the text's change reads.
- `useResizeObserver` of `@ydinjs/core` has no user in the workspace now. It is public, and this unit leaves it.
