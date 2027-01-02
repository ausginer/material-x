# An icon button in a field stands where an icon stands (#1400)

One architect session does this unit whole. The contract is [#1400](https://github.com/ausginer/material-x/issues/1400) at revision 2. This plan has the approach, the readings and the work. [After the feature proof](#after-the-feature-proof) has the rulings on its findings and the work that is left.

## The cause

The placement of the two slots is computed for content that is one icon high. A text field gives the slot margins with `1em` in them, from the line where the icon's middle is. A select centers the slot in the value's row, with margins for `1em` too. Each box that isn't `1em` high stands elsewhere, and the margins still add the room around an icon to the field's height.

## The approach

**The slot is as high as the field's first line with its paddings, and centers its content.** A hidden line in the slot, with the paddings as its margins, gives that height. Content that is no higher has its middle there and adds no height. Higher content starts at the container's top edge and makes the slot, and with it the container, higher.

**The solution is in the project already,** in `core/styles/field/field.styles.css`:

- `.label::before` is a hidden line in the label's own box, with the paddings of the placement height as its margin. It places the label at rest, and follows an enlarged text.
- `.prefix` and `.suffix` span the flexible row `r`, so a higher one moves no other part. This is enough only while the field takes its height from its content ([button-1](#button-1-is-repaired)).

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

## After the feature proof

The [feature proof](../reviews/field-icon-button-1/feature-proof-claude.md) at `ae0695ecf` has three findings. The coordinator asked for the rulings on 2027-01-02. They are in revision 2 of #1400.

### button-1 is repaired

**The finding is right, and its tier stays.** Property 2 holds when the page fixes the field's height too.

- **The field already refuses to be lower than its parts.** With `block-size: 40px` its container is 56px high, and reaches past the element's foot with the supporting text. The value's line has a smallest height for this. Before this unit, the container held higher content in the same way.
- **The page didn't ask for the overlap.** A row that stretches its items gives a field a fixed height too. The result now is a button over the supporting text, which is worse than on `main`.
- **The cost is small.** In a trial, a few lines of the grid and one of the slots were enough.

**The cause is the plan's:** a grid gives an item that spans a flexible row no room from it when the height is fixed. So the slots can't get their room from `r` alone.

**The approach that held: a part of `r` that isn't flexible.** `r` is two rows, the first as high as its content needs and the second flexible. The slots end at the first, and every other part spans both. The row `a` keeps its line's height, as `b` does, so the select's arrow stays. The [readings](checks/fixed-height.txt), by their [probe](probes/fixed-height.browser.test.ts.txt), have 384 cases in each of the three engines:

- no content is outside its container;
- only fields with content higher than the container change, read in Chromium against the built ones;
- a multiline field with 12 lines scrolls as before;
- the rows of the text fields and the select pass.

**Two other ways failed,** in Chromium:

- **A smallest height of `min-content` on the slot** changes nothing.
- **The flexible row with a smallest height of its content** holds the box, but a multiline field is then as high as all its lines, and no longer scrolls.

The implementer designs the code, and may choose another way that has the properties.

### button-2 is accepted, and the contract says it

**Several elements in one slot stand side by side.** It is property 4 of #1400 now, with a row. The field then keeps its height, which is what this unit is for, and a stack of two would make it 80px high again. Property 3 is about one icon.

- **Material's page** names one leading and one trailing icon, and says nothing of several in one place.
- **The package's pages and JSDoc** owe no text. They say nothing of how a slot places its content, and nothing in them becomes false.
- **The pull request's description** names the change.

### button-3 is accepted

Both sentences are wrong, and the repair of button-1 changes what they describe. The comment has to be true for the three elements, at a fixed height and in a multiline field higher than 56px. The supporting text and the counter do move.

### None of it waits for #1300

#1300 changes the same sheet after this unit, and its [plan](https://github.com/ausginer/material-x/blob/material-x/fields-expressive-1/.plan/fields-expressive-1/fields-expressive-plan.md) keeps the grid of the filled field for both styles.

- **button-1** is this unit's own regression, so it can't reach `main` first.
- **The rules and the rows carry over.** They follow from the container height, which #1300 keeps at 56px, and the rows compare a field with itself or with its box. #1300's 16px beside an icon changes only the place in the direction of the text, which #1400 doesn't name.

### The work that is left

1. **The repair of button-1,** and the comments of the grid and of the slots with it, as button-3 asks.
2. **The rows,** for each element, slot and style of the file `field-icon-button.browser.test.ts`:

   | Row | Property of #1400 | At `ae0695ecf` |
   | --- | --- | --- |
   | A box of 72px at `block-size: 56px`, with a supporting text: the box is inside the container, and the supporting text is below it | 2 | Fails |
   | Two icon buttons in one slot: both middles and the field's height are an icon's, and the second starts where the first ends | 4 | Passes, and fails at `cbfb0121e` |
   | A multiline field at a fixed height, with more lines than fit: the container has the height that the page leaves it, and the lines scroll | 3 | Passes |

   The third is owed only if no row fails with its mutation below.

3. **The mutations for the report:** the slots in the flexible row, as at `ae0695ecf`; the slots as a block and not in a row; and the flexible row with a smallest height of its content, which has to fail a row on scrolling.
4. **The report and the pull request's description:** the fixed height, and several elements in one slot.

This doesn't wait for the repair of #1381. Its merge comes after, and the recheck reads both.

### Not read after the feature proof

- The visual rows with the trial, which run in CI.
- A prefix or a suffix higher than the container in a field of a fixed height. It spans the flexible row too, before this unit as well, so it may be outside the container. #1400 doesn't name it.
