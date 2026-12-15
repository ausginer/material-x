# An outlined field sized by its content, and its supporting text: the ruling on proof-1

Written 2026-12-15 by the architect, on `material-x/notched-outline-1` at `ae6a708c2`, on proof-1 of [#777's feature proof](../reviews/notched-outline-1/feature-proof-claude.md). #748 holds the contract, which this ruling took to revision 5. This file holds the ruling, its reasons and the readings. It was corrected at the closure, as [the last section](#corrected-at-the-closure) says.

## The ruling

1. **proof-1 is a defect of the unit, and #748 takes its property,** as property 6. A field that has the room doesn't wrap its supporting text, and its height doesn't change while the user types.
2. **The `0%` column stands.** The width was wrong because the input's cell spans that column too. So the two needs were counted as one: the label's room paid for the value's, and the laid-out field then had too little for the supporting text.
3. **The column of an outlined field's prefix stands as the branch draws it.** Beside a supporting text, the value starts at its prefix's gap, where the filled field starts it up to 75px later, and `main`'s outlined one at least as late as the filled one. #748's properties 3 and 4 said otherwise, and no reading had combined the two. They now name this case.
4. **`main` has a defect of the same kind in a field with a width of its own,** filled and outlined alike, and it is #784's. This unit doesn't repair it.

## What the implementer does

- **Property 6,** with its rows. One way that reaches it: while an outlined element has a supporting text or a counter, its input's cell doesn't span the `0%` column. That column is zero once the field is laid out, so the cell stays where it is. With neither text the cell spans the column as today, because the field would otherwise be as wide as its label and its value together for no reason. The readings below are of this design, as a probe. It is five lines in `outlined.styles.css`, and another design that has the property is as good. The branch does it beside a supporting text only.
- **proof-2's rows,** which property 3's witness now names.
- **The merge of `main`,** with its own `verify`.
- **The pull request's description:** how wide a field that takes its width from its content gets, as below.

A recheck then reads these changes against #748 r5.

## What a user of the fields sees change

Against `main`, in an outlined field or select that takes its width from its content. Filled ones don't change.

- **The supporting text and the counter stay on one line** where the container has the room, as on `main`.
- **With a supporting text, the field has room for its label and its value side by side.** It is wider than the filled one by at most its label's width. The widths in Chromium, with the label _Email address_ and the text _Supporting text_:

  | Value           | `main` and filled | `497901ff6` | As ruled |
  | --------------- | ----------------- | ----------- | -------- |
  | none            | 120               | 139         | 140      |
  | Ann             | 135               | 139         | 169      |
  | Ann Smith-Jones | 184               | 161         | 268      |

- **With a counter alone, the field has room for its label and its counter side by side,** as at `497901ff6`, and the value shares the label's room. It too is wider than the filled one by at most its label's width.
- **With neither, the field is as wide as the wider of two,** as at `497901ff6`: the filled one, and its own paddings, icons, suffix and label at rest together. That is 139px without a value and with _Ann_, and 161px with _Ann Smith-Jones_.

In an outlined field with a prefix and a supporting text, of any width, the value stands next to its prefix. On `main`, 7px more are between them with _Supporting text_, and 68px with one word of 28 letters.

## Why this design

- **It is never too narrow.** Beside a supporting text, the field's intrinsic width is now the filled field's with the label's room added, so the laid-out columns, which are the filled field's, have at least the width that the filled field gives them.
- **The prototype's columns are narrower and break property 4.** They let the label count in the columns of a laid-out field. In Chromium, 204 of 3040 outlined fields 300px wide are then higher than the filled ones, for example where a counter loses its room to the label. The ruling on a [field narrower than its notch](narrow-field-ruling.md) refused them for that reason, and it still applies.
- **A flexible column for the label alone doesn't work.** With `minmax(0%, 0.00001fr)` as the last column, Chromium gives the label no room in a field sized by its content.
- **The extra width is the cost.** The two texts share the first row's columns, and no grid that was read is as narrow as the content allows and keeps the filled field's columns too. #784 separates the two rows. Whether the field can then be narrower is in its _Not read_.

## The readings

The [transcript](checks/content-width-ruling-2026-12-15.txt) has them, in Chromium, Firefox and WebKit, with both text fields and the select, against the filled element with the same content. The [columns probe](probes/content-columns.browser.test.ts.txt) draws them and the [reader](probes/content-columns-read.node.ts.txt) counts them.

- **Sized by the content, with room,** 3648 cases. At `ae6a708c2`, 480 are higher than the filled element in Chromium and WebKit and 402 in Firefox, and 627 are narrower. As ruled, none is higher, lower or narrower, and none is wider by more than its label, in any engine.
- **With a width of its own,** 10,944 cases. As ruled, as many boxes of each part differ from the filled element's as at `ae6a708c2`. The first row differs from the filled element's only where a prefix and a supporting text meet, in 936 cases, and 24 of those have another height.
- **In a container 100px wide,** the ruled design makes no element higher than the filled one.
- **Typed,** with the review's probe: each outlined field stays 76px high, in the three engines.
- **The rows,** in Chromium, with the design in the source: those of the text fields, the select, forced colors and the private properties pass, 1128 of them, and the 45 of the site's snapshot fixture. The visual rows didn't run.

## Left to #784

**The label at rest can still end inside the field's end padding or its arrow's gap,** beside a leading icon and a supporting text, because the text widens the icon's column once the field is laid out. It is 13px in a select with _Email address_ and _Supporting text_, and 74px with one long word and a long label. It was so on `main` too, and worse. Property 5 now leaves this case to #784, whose property 3 has it.

**A supporting text also wraps while the user types in a field with a width of its own,** on `main` as here: 200px wide with _At least 8 characters_, from the 13th character. That is proof-1's symptom with another cause, and it is in filled fields too. The [typing probe](probes/typed-support.browser.test.ts.txt) has it.

## Corrected at the closure

Decided 2026-12-15 by the architect, on the [recheck](../reviews/notched-outline-1/feature-proof-recheck-claude.md) at `b4ac1d715`.

**The branch's narrower condition stands.** The probe took the input's cell out of the `0%` column beside a supporting text or a counter. The branch does it beside a supporting text only. Property 6 holds beside a counter alone without it, in 384 cases of the [implementer's](checks/content-width-rows-2026-12-15.txt) and 12,800 of the recheck's, in each of the three engines. A counter doesn't span the `0%` column, so it never counts on the label's room. The wider condition would only add width, 48px on average. This file said _"With a supporting text or a counter, the field has room for its label and its value side by side"_, and now says what the branch draws. The table has a supporting text and stays.

**Two sentences of property 6 said more than the ruling meant,** and #748 r6 corrects them. The drawing stands in both cases, and `main` has the same one in the cases that the recheck read there. The [readings](checks/closure-2026-12-15.txt) are of the three engines, with their [probe](probes/closure.browser.test.ts.txt).

- **The width with neither text.** The label at rest spans the prefix's column too. So a value adds width once the value and its prefix together need more than the label, also when the prefix is shorter than the label: with _Email address_ and the prefix _USD_, _Ann_ adds nothing and _Ann Smith_ adds 5px. In 360 cases in each engine, the element is as wide as the wider of the filled one and its label's room.
- **The height.** The filled element places its line below its populated label, and the outlined one centers it. The two are 56px high with the default container height and input line height, and differ at others: 59px and 56px with a line of 30px, 48px and 40px with a container height of 40px. The property is about the lines of the two texts, which are as many in each case.
