# An icon button in a field stands where an icon stands (#1400)

One architect session does this unit whole. The contract is [#1400](https://github.com/ausginer/material-x/issues/1400) at revision 1. This plan has the approach, the readings and the work.

## The cause

The placement of the two slots is computed for content that is one icon high. A text field gives the slot margins with `1em` in them, from the line where the icon's middle is. A select centers the slot in the value's row, with margins for `1em` too. Each box that isn't `1em` high stands elsewhere, and the margins still add the room around an icon to the field's height.

## The approach

**The slot is as high as the field's first line with its paddings, and centers its content.** A hidden line in the slot, with the paddings as its margins, gives that height. Content that is no higher has its middle there and adds no height. Higher content starts at the container's top edge and makes the slot, and with it the container, higher.

**The solution is in the project already,** in `core/styles/field/field.styles.css`:

- `.label::before` is a hidden line in the label's own box, with the paddings of the placement height as its margin. It places the label at rest, and follows an enlarged text.
- `.prefix` and `.suffix` span the flexible row `r`, so a higher one moves no other part.

The slots take both. Every length follows from `--_placement-height`, `--_band-line-height` and `--_field-line-height`, and none is an icon's or 56px. So #1300 can change the height and the band, and the rule holds.

**One rule serves the three elements.** It is in the shared sheet, and replaces the rule of the text fields with its hidden line `.lines::after`, and the rule of the select.

**Other ways, and why not:**

- **Margins for a box of 40px,** the trial of #1400: right for one size of content, and wrong for an icon.
- **Centering in a shared row of the grid,** as the select does: content higher than the container moves the icon in the other slot, which #1357 keeps in place.
- **A `translate` by half of the content's own height:** the layout keeps the box where it isn't drawn.

## The press beside the text

**The slot's box is now higher than its content,** so a press above or below an icon, in its column, is a press on the slot. `usePressBesideText` takes each press on a slot as one beside the line. A press above a trailing icon would then put the caret at the end, where #1370 asks for the start.

So a press is beside the line only when it is on the slot's content, and not on the slot's own empty room. The hook can tell the two apart by the innermost target. Implementer C changes the same module for #1381 now, in another part of it.

A press on the empty room opens a select as before, because its innermost target is in the shadow tree.

## Readings

[`checks/places.txt`](checks/places.txt), by [`probes/places.browser.test.ts.txt`](probes/places.browser.test.ts.txt), at `cbfb0121e`, in the three engines: 400 cases at the text's own size, and 200 more at 200% in Chromium.

- **An icon stands where it stood, and its field is as high as it was,** in each of the 120 cases.
- **An icon button's middle is an icon's in each case, and the field's height is an icon's.** The cases have container heights of 40px, 72px and 120px, a height of 100px, an icon size of 40px, and every text enlarged to 200%.
- **A box of 72px in a field of 56px** makes the container 72px high and fills it. The value and the icon in the other slot stay. Before, the container was 104px high.
- **In a multiline field higher than 56px, a box higher than 56px starts at the top edge.** Such a field keeps its icons beside its first line, 28px below the top, and there isn't room for half of the box above that. So property 1 of #1400 has this limit from revision 1 on.

## Witnesses

Those of #1400, and these:

| Row | What it keeps | Before the repair |
| --- | --- | --- |
| An icon button at 200%, in Chromium alone | Property 1 with enlarged text | Fails |
| An icon button at a container height of 40px and of 72px | Property 1 at a height that the page sets | Fails |
| A press above an icon in `trail`, and below one in `lead`, close to the container's edge | Property 1 of #1370 | Passes, and fails with the new sheet and the old hook |

**The row of `field-enlarged.browser.test.ts` that starts a box of 20px where an icon starts changes:** the box has its middle where the icon has it. #1347 doesn't ask for the old place.

**Mutations for the report:** the slot without its hidden line, the slot in the select's old row, and the hook without its condition.

## Images

No image changes, because no visual row has a button or a box in these slots. The pull request still opens without `record-baselines`, and the visual rows are the witness of property 3.

## Work

1. The shared rule, and the two old ones out. The comments of the grid in `field.styles.css` follow.
2. The hook's condition.
3. The rows.
4. The affected files in the three engines, and a report in this directory.

## Not read

- Where a button stands in the direction of the text. Its box is as far from the field's edge as an icon's, so its own icon is 8px further in.
- A real phone.
