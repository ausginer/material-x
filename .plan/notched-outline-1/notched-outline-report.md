# The outlined field's notch without a script: the report

**Implemented 2026-12-15 by the implementer, on `material-x/notched-outline-1`,** on the coordinator's task for #748 r3, decisions at `cbb7c627d`, from `origin/main` at `d6ff2dd99`. The rows that r4 adds followed on the same day, and then r5's property, its rows and the merge of `origin/main` at `325b52aae`. The design starts from the [ruling](https://github.com/ausginer/material-x/blob/53e452d95/.plan/site-components-1/notched-outline-ruling.md) at `53e452d95`. The readings are in [`witnesses-2026-12-15.txt`](checks/witnesses-2026-12-15.txt) and [`notch-compare-2026-12-15.txt`](checks/notch-compare-2026-12-15.txt).

## A field narrower than its notch: the architect's ruling

**The drawing at `e71dad413` stands,** and so does the `0%` column. The architect's [ruling](narrow-field-ruling.md) settles the case that this section returned, and #748 r4 has it: an outlined element whose notch ends past its edge has the columns of the filled element with the same content (property 3), and property 4 names what moves by it. The production code doesn't change.

The notch is wider than such a field, because the label at its populated scale is. On main, the notch widened the input's columns past the field's edge. Now they end at the field's padding, as the filled field's do. The differences that were read, in the three engines:

- In a populated field 60px wide, the value is cut at the padding. The multiline field's value wraps more, and the field is 104px high in place of 80px.
- In a field 200px wide with a label of about 330px and a supporting text, the text wraps inside the field in place of running past its edge. The field is then one line higher in most of these cases.

**The rows that property 3 gained at r4** are in `text-field.browser.test.ts`, for both text fields, and in `select.browser.test.ts`. Each reads a populated outlined element 200px wide, whose notch ends past its edge, and the filled one with the same content: the value's cell starts and ends at the same places. They pass in Chromium, Firefox and WebKit. With main's source, each fails in the three engines by the cell's end, which is 63px past the filled select's and 139px past the filled field's.

## What changed

- **`notched-outline.ctr.css`.** The notch's inline size is `anchor-size()` of the label's box, `--label`. The notch and the last section are placed against the outline's box, `--field`. The first section stays in flow, so the outline's baseline doesn't move. `--field` was the select's, for its menu, and the select's rule is removed.
- **`useNotchedOutline` is deleted,** with its observer. The two components pass the outline's sheet to `useCore`.
- **`field.styles.css`.** The input has one more column, before its two. It is 0 in a filled field.
- **`outlined.styles.css`.** The label is in the grid, over the prefix's column and that one, which is `0%`.

## Where it differs from the prototype

The prototype's label spans the prefix's column and the first `auto` column of the input. There it took room from a long counter, in a field with a width of its own: beside a label of 69px, the counter's column went from 240px to 199px, and its text wrapped elsewhere. The ruling's cases have no counter that wraps.

A percentage column is `auto` while the grid takes its width from its content, and resolves once the grid is laid out. So `0%` gives the label its room in a field that is sized by its content, and none in a laid-out one. A laid-out outlined field has the filled field's columns, whatever its label. The three engines agree.

The label's block size is 0. Otherwise a label's line that is taller than the input's, as `--md-text-field-input-line-height` allows, makes the field higher.

## A field sized by its content, and its supporting text

The architect's [ruling](content-width-ruling.md) on the feature proof's proof-1 makes property 6 of #748 r5. **An outlined element's input leaves the `0%` column while the element has a supporting text.** The column is zero in a laid-out field, so the input's cell stays where it was. A field that is sized by its content has room for its label and its value side by side, and its supporting text keeps its line.

**This differs from the design that the ruling's probe read,** which does the same beside a counter alone. Property 6 doesn't need that. The ruling's columns probe, split by the texts, reads the same in Chromium, Firefox and WebKit:

- **With a counter and no supporting text,** 384 cases: no outlined element is higher, lower or narrower than the filled one without a rule. The rule would only widen it, by 48px on average.
- **In all 3648 cases,** the rule for the supporting text alone leaves no element higher, lower or narrower than the filled one, and none wider by more than its label.
- **With a width of its own,** 10,944 cases, as many boxes differ from the filled element's as with the ruling's design.

So an outlined field with a counter alone keeps its width of `497901ff6`: it has room for the label and the counter, and the value shares the label's room. The ruling's table, which has a supporting text, holds as it is. The readings and the mutations are in [`content-width-rows-2026-12-15.txt`](checks/content-width-rows-2026-12-15.txt), and the [split](probes/content-columns-texts.node.ts.txt) is beside the ruling's probe.

**The rows, in both files:** the element's height and width against the filled one's, with a supporting text, without a value and with two; and its width without the texts, the same without a value and with a short one. The text fields have the first row with a counter too. `mx-select` has no counter slot, so it has no such row. Without the rule, the first rows fail, and without the rule's condition the last ones do.

**proof-2's rows,** for both text fields: the value starts at its prefix's gap after the prefix or later, and the label at rest starts where it starts without a prefix. Each fails with its mutation of the review, G and K.

## The merge of `main`

One conflict, in `select.browser.test.ts`: this unit and #755 each add a block at the file's end, and both stay. `select.ts` and `TextFieldCore.ts` merge without one. #755 replaced `useSlot` and `useEvents` there, and this unit's removal of `useNotchedOutline` is beside it.

## Verification

- **The comparison,** 288 fields in each engine: every filled field is the same, pixel for pixel. The outlined ones that differ are property 3's, the fields sized by their content and the case above.
- **Witnesses, in Chromium.** The rows of properties 1 to 5 and of `RD-143` properties 2 to 4 pass. With main's source, the rows that #748 says fail do fail: the same bytes, the layout at the upgrade, the icon, the arrow and the room for the label.
- **Rows that #748 doesn't ask for:** the suffix and the trailing icon, the second row's share, and the field's height with a taller label line. The last two pass with main's source too, because they read what property 4 keeps, and each fails with its mutation.
- **Other rows, in Chromium:** the text fields, the select, forced colors, the private properties, `tests/core` and the dialog, and the site's snapshot files. They ran again after the merge and r5's change, of the site's files `snapshot.node.test.ts` and `snapshot-fixture.node.test.ts`.

## Limits

- **Firefox and WebKit ran the comparison, the columns probe and r4's three rows only.** The comparison ran there because the ruling of `53e452d95` hadn't read a `0%` column in them. The other rows there are `verify`'s.
- **No visual row ran.** They run on GitHub's runner. The images of an outlined select without a value are expected to change, those of the select and of forced colors.
- **A font that arrives** wasn't read. The notch follows the label's layout, which the text's change reads.
- `useResizeObserver` of `@ydinjs/core` has no user in the workspace now. It is public, and this unit leaves it.
