# An outlined field narrower than its notch: the ruling

Written 2026-12-15 by the architect, on `material-x/notched-outline-1` at `e71dad413`, on the case that [the report](notched-outline-report.md) returns in _For the architect_. #748 holds the contract. This file holds the ruling, its reason and the readings.

**Its first point has one exception since,** an outlined field with a prefix and a supporting text, and its readings had no such field. The [ruling on proof-1](content-width-ruling.md) has both, and what the `0%` column needs in a field that takes its width from its content.

## The ruling

1. **The drawing at `e71dad413` stands.** An outlined element whose notch ends past its edge has the columns of the filled element with the same content. #748's property 3 now says so and names the value's column, and its property 4 names what moves by it.
2. **The `0%` column stands,** in place of the prototype's label over the first of the input's two columns. #748 prescribes no design, so this changes nothing in its contract.
3. **The implementer owes the rows of property 3's new part.** The production code doesn't change.

## Why

**Properties 3 and 4 disagreed about this case, and property 3 is the one to keep.** On `main`, the outline spans all the columns and its three sections are in flow, so a notch that doesn't fit widens the columns past the field's edge. The trailing icon, the suffix and the arrow stand in those columns. Keeping the value's column as on `main` would push them out again.

**What `main` draws there is the defect of property 3, not a drawing to keep.** In a populated field 200px wide whose notch needs 255px in Chromium, `main` draws the trailing icon, the suffix and the arrow past the field's edge, whole or in part, the supporting text runs past it too, and the select's menu is wider than the select. The filled field has none of this. The earlier [ruling](https://github.com/ausginer/material-x/blob/53e452d95/.plan/site-components-1/notched-outline-ruling.md) asked for `main`'s drawing with less room than the label needs without a reading of a notch that doesn't fit: its narrowest field with a width of its own is 80px wide, and its notch fits.

**The label and the outline still run past the edge,** as on `main`. The outline's sections have the same inline places in each case that was read. Whether a label should be cut to its field is another question, and #748 doesn't ask it.

## Why the `0%` column stands

- **It is what the platform specifies, not an engine's tolerance.** CSS Grid treats a percentage track as `auto` while the container's size depends on its tracks, and then resolves it against the size that the container got. So the label sizes a field that takes its width from its content, as property 5 asks, and has no part in the columns of a laid-out field, as property 3 asks.
- **The prototype's span broke property 4 in a case that the earlier ruling didn't read:** a long counter lost room to the label, as the report says.
- **The three engines agree,** as the readings below show.

## What a user of the package sees change

Only in an outlined field with a width of its own that is narrower than its notch, which is the label at its populated scale, the padding on both sides of it and the field's inline padding before it:

- The value ends at the field's inline padding and not past the field's edge. Less of it is seen. In a select 60px wide, none of it is, as in the filled one.
- The suffix, the trailing icon and the arrow stand where the filled field has them.
- A multiline value and a supporting text wrap inside the field, so the field can be higher: 104px for 80px in a multiline field 60px wide, and 92px for 76px in a field 200px wide with a supporting text that then takes two lines.
- The select's menu is as wide as the select, and not as its notch.

## The readings

With `main`'s material-x at `9983bb839`, whose fields are those of `cbb7c627d`, and the branch's at `e71dad413`, in Chromium, Firefox and WebKit. The [transcript](checks/narrow-field-2026-12-15.txt) has them.

- **The columns.** Of the report's 288 cases, 126 are outlined with a width of their own. On the branch, all 126 have the filled field's columns, within 0.1px, in each engine. On `main`, 82 do. The notch ends past the edge in 18 of them, and none of those 18 has the filled field's columns on `main`.
- **The narrow fields.** 34 outlined fields, from 60px to 200px wide, have the filled field's columns and size on the branch, and their outline's sections have the inline places that they have on `main`.
- **The select's menu.** For a select 200px wide with the long label, the menu is 200px wide on the branch, and 274px in Chromium and 299px in Firefox and WebKit on `main`. The filled select's is 200px wide on both.

The probes are [`narrow-field.node.ts.txt`](probes/narrow-field.node.ts.txt), [`narrow-columns.node.ts.txt`](probes/narrow-columns.node.ts.txt) and [`narrow-menu.node.ts.txt`](probes/narrow-menu.node.ts.txt). Each reads two bundles of the built modules, as the report's probe does.
