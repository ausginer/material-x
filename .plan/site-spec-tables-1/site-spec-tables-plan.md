# The site's tables, colour samples and alt text: plan

**Written 2026-12-24 by the architect, on `repo/site-spec-tables-1`,** from `main` at `d1589f5ee`, for [#1079](https://github.com/ausginer/material-x/issues/1079), from the owner's review of the published site. The issue has the properties and their witnesses. This plan has the readings, the approach and the order with the other units. No decision changes: `repo:RD-162` properties 3 and 6 and `repo:RD-172` property 10 hold as they are.

## The four notes have four causes

| The owner's note | The cause | The source at `d1589f5ee` |
| --- | --- | --- |
| 1. The first column of a table takes over half of the width ([screenshot](screenshots/owner-all-buttons-table.png)) | `td:first-child` has `white-space: nowrap` in every table of a spec page. The rule is for token names, and it also keeps a sentence on one line | `packages/site/src/styles/spec.styles.css` |
| 2. Pale alt text on white in the dark scheme ([screenshot](screenshots/owner-alt-text.png)) | An image has a fixed white surface, and its alt text has the page's text colour, which is light in the dark scheme | `packages/site/src/styles/spec.styles.css` |
| 3. Squeezed colour samples ([screenshot](screenshots/owner-samples-loading-indicator.png)) | The sample is a flex item beside the role's name, and it may shrink | `packages/site/src/styles/components.styles.css` |
| 4. Large circles in one table, small squares in another ([screenshot](screenshots/owner-samples-progress-indicator.png)) | The tables' samples and the picker's seeds have one class name, `swatch`. The first press of the palette icon adds the picker's rules to the page, and they turn each sample into a 48px circle. So the table differs by what the visitor pressed, not by the component | `components.styles.css`, and `packages/site/src/picker/controls.styles.css`, which `picker.ts` adds |

The clash of note 4 works in the other direction too: on a component page, the tables' rule draws a 1px border on each seed of the popup.

## Readings

In Chromium, on the published site, on 2026-12-24.

- **[Tables](checks/tables.txt)** ([probe](probes/tables.ts.txt)), on the 79 spec pages at six widths from 360px to 1920px. Of the 152 tables without tokens, 18 are wider than their area at 840px and 2 at 1280px, _All buttons_ and the content design _Style guide_. With the no-wrap rule kept to token names, 4 are at 840px and none at 1280px. The first column of _All buttons_ at 1280px goes from 632px to 226px, and the table's height from 2707px to 1087px. None of the 139 token tables changes. Tables that still don't fit in a narrow window scroll in their own area, as `RD-162` says.
- **[Images and samples](checks/images-and-samples.txt)** ([probe](probes/images-and-samples.ts.txt)). 2,262 of the 2,327 images have an alt text. In the dark scheme it has 1.30:1 with its white surface, and 1.70:1 in two of them. In the light scheme it has 9.37:1 or more. The component pages have 603 samples. Before the popup opens, all of them are squeezed at 840px and under, to as little as 7px by 20px, and 347 are at 1280px. After it opens, they are circles, up to 48px wide and squeezed too.
- **[Samples, repaired](checks/samples-repaired.txt)** ([probe](probes/samples-repaired.ts.txt)). With a class of their own and no shrinking, the samples are 20px by 20px at 360px, 600px, 840px, 1280px and 1920px, with the popup's rules on the page. No table's overflow changes, so #851's rows hold. `swatch` is the only class that the picker's rules share with an element outside the popup on a component page.

## Approach

- **The no-wrap rule keeps to the cells that hold a token's name.** The row's copy button marks them already. A smaller width for the first column was rejected, because it would fix the share of a column whose text differs from table to table. The browser's own table layout gives good shares once the text wraps.
- **The alt text gets a fixed dark colour,** beside the fixed white surface, so it holds in both schemes and with every seed. A dark surface until the image loads was rejected: CSS can't tell that an image has loaded, so the page would need a script to bring back the white surface that the diagrams need.
- **The sample stays the small rounded square of 20px,** and doesn't shrink. It is what the component pages were designed with, it fits a line of text, and it doesn't look like the seeds, which are controls that a visitor presses. The circle was never chosen: it is the picker's rule on the wrong element, and it makes the rows higher when the popup opens.
- **The tables' class gets its own name,** and the picker keeps `swatch`. The change then leaves `controls.styles.css` alone, which #1067 changes and #1071 will. Raising the specificity of the tables' rule was rejected, because the picker would still get the border.

The name of the class and the form of each rule are the implementer's.

## Order with the other units

- **#1071 (the line around the seeds): this unit first.** Until then the popup on a component page has the tables' border around each seed, and #1071's line would be judged beside it. Neither unit changes the other's file.
- **#1067 (the tick on the chosen seed):** any order, with no shared source file.
- **#1066 (descriptions):** any order. It changes one other line of `components/[name].astro`.
- **#1078 (the popup's animation):** any order. Its new rules reach every page once the popup opens, so property 4 of #1079 guards them too.
- **#1081 (highlighting) and #1082 (spelling):** after this unit when both are ready, because #1082 rewrites texts and comments in the same files. The conflicts are small in either order.
- **#1061, #1073 and #1080:** they don't meet this unit.

## Work list

1. The four repairs in `spec.styles.css`, `components.styles.css` and `components/[name].astro`.
2. The rows of #1079's witnesses, in `spec-rendering.node.test.ts` and `components.node.test.ts`. Two readings of the second file find the samples by `.swatch` and follow the new name.
3. The mutations: each repair taken out fails its own row.
