# The outlined field's notch at the upgrade: the ruling on PL-4, and the readings behind #748's repair

Written 2026-12-15 by the architect, on `repo/site-components-1` at `97018f327`, on S3's stop in [the report](site-components-report.md), _PL-4 fails through the outlined preview's notch at the upgrade_. #748 holds the finding's contract: its required properties and its witnesses. This file holds the ruling for S3, the readings, the design that they support and the options that they reject. The hook, the field's styles and the two components are the same at `97018f327` and on `main` at `cbb7c627d`.

## The ruling

1. **PL-4's four rows on `/components/` belong to #748.** The write that PL-7 fails through is the write whose absence narrows the field at the upgrade, and one repair ends both. #748 now requires the upgrade's reads too.
2. **#748 needs no further decision.** Its cause is read, and a prototype reached its properties in the three engines. Its size is _medium_: a branch and a pull request of its own.
3. **S3 works around nothing.** Its preview stays outlined, and PL-4, PL-7 and CR3 stay as they are.
4. **PL-4's rows wait for #741 as well.** They also read the animations that run before the definitions load, and the Checkbox tile's reveal runs then. With the prototype's notch, they fail through that reveal alone: in Firefox in all four rows in each run, and in Chromium in one row of one run. They passed in WebKit.

## The cause

**The two builds measure the label in different fonts.** The probe opened the built pages in Chromium and read the font that draws the label:

| Page | Without the network | With it |
| --- | --- | --- |
| `/components/`, _Name_ | Liberation Sans, 44.6875px | Roboto, 44px |
| `/components/text-fields/`, _Email_ | Liberation Sans, 42.515625px | Roboto, 42.5px |

The measurement is the same in both. So the serialized width is the label's width in a font that a visitor with the network never sees, and any width that a script measures in the build has this fault. On `/components/` with the network, the notch is 41.515625px wide before the upgrade and 41px after it in Chromium, and the field 58.515625px and then 58px. In Firefox the label is 44.633px wide in Roboto.

## The upgrade

With the definitions held back, the outlined field on `/components/` reads, as the host's width and the notch's:

| Read                           | Chromium and WebKit | Firefox        |
| ------------------------------ | ------------------- | -------------- |
| Before the definitions         | 58.516, 41.516      | 58.517, 41.517 |
| After their microtasks         | 33, 0               | 32, 0          |
| In the first frame's callbacks | 33, 0               | 32, 0          |
| After the first frame          | 58.516, 41.516      | 58.517, 41.517 |

**No frame was drawn with the narrow field in this reading.** The observer runs after the first frame's callbacks and before its paint. What sees the narrow field is a script that reads the layout in between, such as another element's hook, and PL-4 reads there by design. The rows are right to fail: they compare layouts, as the [prerender plan](../prerender-links-1/prerender-links-plan.md) says, and aren't relaxed.

## The design

**The notch takes its size from the label's layout, and no script measures it.** The label of an outlined field is an item of the host's grid, in flow, and it is a CSS anchor. The outline's sections are placed against the outline's box and sized with `anchor-size()` from the label. Anchor positioning is in the floor (`repo:RD-20`), and material-x uses it already in `mx-select`, the tooltip and search.

A root then holds nothing that a build measured, so its bytes don't depend on a font. Each engine sizes the notch from its own label in the visitor's font, before the upgrade, with scripts off and after a font arrives. The upgrade leaves nothing to write.

The [prototype](checks/notch-prototype.patch.txt) is a probe, not production code. The implementer may reach #748's properties another way. Its points that cost a wrong first version:

- **The label must not widen the other columns.** As an item that spans the prefix's column, it widened that column to the label's width. All of material-x's text field, select and forced colors rows passed with that defect, so #748 owes a row for it.
- **The label spans the prefix's column and the first of the input's two,** so that an outlined select's supporting text keeps its room.
- **The input's columns keep their `auto` minimum.** With a minimum of 0, the supporting text widened the leading icon's column.

### What changes in the drawing

The [comparison](checks/notch-compare-2026-12-15.txt) draws 96 fields at today's source and with the prototype, in each engine: both text fields and the select, filled and outlined, at rest and with a value, with an icon, a prefix and a suffix, supporting text and a counter, without a label, with a long label, right to left, and at given and content widths. A [second reading](checks/notch-follow-2026-12-15.txt) changes the label of a populated field and then focuses it: the notch follows the label as today, and the focused text fields draw as today, but for one pixel of a corner in Chromium.

- **Filled fields don't change,** in any case, in any engine.
- **An outlined text field with a given width doesn't change,** pixel for pixel, but for one case. A label long enough to fill the field, beside an icon, widens the icon's column today from 40px to 49px, because the outline that holds the notch spans every column. The label then stands about 9px from its place. The repair puts it back.
- **An outlined select without a value moves its arrow by 3px to 4px,** to where the filled select draws it and where it stands once a value is chosen. Today's notch widens the arrow's column from 40px to 43px or 44px. Beside supporting text, its leading icon's column and its label also lose 2px to 4px that the supporting text adds today. With a value, the select draws as today, but for the long label's case above.
- **An outlined field that takes its width from its content gets wider,** because its label at rest now takes room: the field at rest goes from 77px to 102px for a label of 69px. Today the label at rest runs past the field's edge. In a layout with less room than that, Chromium and WebKit let the field shrink, and Firefox keeps the label's width.

The last point is a choice. The other choice, a label that asks for no room, would make the Text fields tile's preview 33px wide.

### Rejected

- **(a) Carry the old root's width across the upgrade,** as #744's repair carries the animations' times. PL-4 would pass. PL-7 would still fail, because the serialized width is still the build's font's.
- **(b) Measure at the connection, in the script's own task.** PL-4 would pass, at the cost of a forced layout for each field. PL-7 would still fail for the same reason.
- **(c) Leave the width out of the snapshot,** by stripping or rounding it. The notch then has no width before the upgrade, against `RD-143` property 3, and property 5 keeps the snapshot free of material-x's names.
- **(d) Serve the fonts with the site,** so that both builds measure in Roboto. The two builds would agree, but Firefox would still draw Chromium's width before the upgrade, and the upgrade would still narrow the field.
- **(e) Relax PL-4 or PL-7.** Each reads what its property says.

## The runs

With the prototype applied to `97018f327`, in Chromium, Firefox and WebKit. The [transcript](checks/notch-runs-2026-12-15.txt) holds each run's result.

- **PL-7's rows pass,** the second build's and the one with the network available, so CR3 can pass.
- **PL-4's rows on `/components/` read the same boxes** before the definitions, after their microtasks and in the first frame, in each engine. Firefox's four rows still fail, through the Checkbox tile's reveal (#741).
- **The fixture's rows pass,** and so do material-x's rows of the text fields, the select and forced colors: 2850 passed, with 3 expected failures.

## The probes

- [`notch-fonts.node.ts.txt`](probes/notch-fonts.node.ts.txt): the label's font and width in each build. Its [readings](checks/notch-fonts-2026-12-15.txt) stop in WebKit with scripts on, where the run was ended, so WebKit's width after the upgrade with the network isn't read.
- [`notch-frames.node.ts.txt`](probes/notch-frames.node.ts.txt): the reads at the upgrade.
- [`notch-compare.node.ts.txt`](probes/notch-compare.node.ts.txt) and [`notch-follow.node.ts.txt`](probes/notch-follow.node.ts.txt): the drawings against today's. Both read two bundles of the built modules, `base.js` and `proto.js`, that esbuild wrote.

## Seen on the way, and not #748's

**An outlined field in right-to-left text draws its label outside its notch,** and the outline's corners on the wrong sides, at `97018f327` in the three engines. With a width of 300px, the notch is at 224px to 284px and the label at 219px to 271px in Chromium. The label scales from its left edge, and the sections round physical corners. #748's repair neither causes it nor repairs it. It is reported to the coordinator as an observation of its own.
