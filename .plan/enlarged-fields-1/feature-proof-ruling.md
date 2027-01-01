# Ruling on the feature proof of #1355

By the architect, on the coordinator's task, 2026-12-31, on `proof-2`, `proof-3` and the proposal of the [feature proof](../reviews/enlarged-fields-1/feature-proof-claude.md), at `8920584b1`. The contract is [#1347](https://github.com/ausginer/material-x/issues/1347), which this ruling amends to revision 3. This file restates none of its properties. #1344 doesn't change.

I read the reviewer's probes and output, and ran the cases again with a [probe](probes/feature-proof-ruling.mts.txt) of my own in the three engines ([readings](checks/feature-proof-ruling.txt)). The numbers below are Chromium's, and the other two differ by less than 1px.

## The rulings

### proof-2: the new place stands, and property 4 excepts it

**The finding is right about the contract, and the code doesn't change for it.** A raised label with a `<sup>` is at a better place now:

| The text of the raised label, below that of a plain one | `1d0c92426` | `8920584b1` |
| --- | --: | --: |
| With a `<sup>` | 5.3px | 2.0px |
| How far the label's box runs over the value, filled | 6.3px | 3.0px |
| The label's middle, below the outline | 3.3px | 0px |

- **The old place contradicts property 2,** which wants the middle of the label on the outline.
- **It was no choice.** It follows from a label that was placed by its bottom edge. To keep it, the sheet would have to tell a higher content from an enlarged text, and a percentage of the label's height has both.
- **A label of two lines** is badly placed in both builds. In a filled field it ran 25px over the value. It now runs 10px over it, and 2px past the container's top edge. The label's text doesn't wrap, and only a `<br>` makes a second line.

### proof-3: the page's `align-content` is given up, and property 4 excepts it

**What the page loses is small.** The field is drawn whole and fills the height that the page gave it, as every field does without the style. A page that wants the field in the middle of a higher place aligns the field there and sets no height on it. I know no page that uses the style on a field.

**What it would cost was tried twice:**

| Trial | `center` and `end` | What breaks |
| --- | --- | --- |
| The rest's row without its flexible size | as at `1d0c92426` | A multiline field of 60px with three lines has a container of 104px, where its text scrolled in 56px |
| The same, with rows that take less of a textarea | as at `1d0c92426` | The icons of every field are 4px too high when filled, and 12px when outlined |

A third form may exist. The case doesn't justify the search, or the risk for each field that a page doesn't style. The reason is that of `row-gap` in revision 2: the rows are the component's own.

### The proposal: accepted, tier A, and not in this unit

**It is [#1357](https://github.com/ausginer/material-x/issues/1357).** It is more common than the proposal says. No height of the page's own is needed: a field that its flex row stretches, beside a field with a longer supporting text, draws its value 24px lower than its prefix.

It stays out of #1355, because `main` draws it so too, and property 4 of #1347 keeps what `main` draws. Its repair is in the same sheets, so it starts after #1355 has merged.

## What it means for proof-1 and proof-4

**Neither ruling changes what the repair of `proof-1` must do.** The rows may stay as they are, the flexible one included. Property 4 now names the baseline, and a row is owed for it.

**What that repair can use:** the baseline is the container's when the container is the first item of the field's first row, before the band's hidden line. This matters also when the hidden lines are elements of the shadow tree. In a trial with the band's line after the container, both selects stand where they stood at `1d0c92426`, in the three engines. How the code gets that order is the implementer's.

`proof-4` stands as the review says.

## The implementer's work

1. **#1347 r3:** property 5 and the input line heights of the page's own, as in revision 2, and the baseline of property 4 for `proof-1`.
2. **Their rows.** Revision 3 adds two: the baseline, and a raised label with a `<sup>`.
3. **The comments of `proof-4`,** where the repair leaves them.

Then a recheck reads the head.

## Not read

- A real phone, and enlarged text in Firefox and WebKit.
- The three rare cases that property 4 now names. The reviewer read them, and I accept them from that record.
- A baseline with the hidden lines as elements. The trial changes the order of the line that `8920584b1` has.

## The recheck's findings

By the architect, on the coordinator's task, 2027-01-01, on `proof-5` and `proof-6` of the [recheck](../reviews/enlarged-fields-1/feature-proof-claude.md#recheck-of-the-repair), at `2c309d16f`. It amends #1347 to revision 4.

### proof-6: both cases are excepted, and the code stays

- **A page's `::before` or `::after` that stays in the flow.** Its row is below the supporting text, and the 4px above it came from the `row-gap` that the rows no longer have. No part of the field moves, and nothing is cut. To keep the 4px, the sheet would need the `row-gap` back, which separates the band and the value's line too. A page that wants the distance sets a margin on its own box.
- **An input line height of 16px in `mx-text-field`.** An `<input>` draws that line 19px high in the three engines, and a `<textarea>` and a `<div>` draw it 16px high ([readings](checks/input-line.txt), [probe](probes/input-line.mts.txt)). So the container grows by 3px below the middle that the sheet computes. `main` draws the same at 100%, and the 3px at 200% are the same error, enlarged. The value is whole. Material's line is 24px, and I know no page that sets one lower than its font's own.

I read the recheck's boxes for both cases and didn't run them again.

### proof-5: what the comment has to say

The comment on the hidden lines in `field.styles.css` gives the reason why they aren't on the host's own pseudo-elements. It has to be true of the three elements that use the sheet: the host's `::before` and `::after` are the page's, except the `::after` of the select, which is its arrow. Only the comment changes.
