# A list item's texts while every text is enlarged — implementation report

The repair of #1422 r0, decisions at `981d45702`, on the branch `material-x/list-item-text-1`.

## What changed

In `packages/material-x/src/list/styles/item/main.styles.css`:

- **The limits are `1lh` for the overline and `2lh` for the supporting text.** They were lengths of the supporting text's line height token, `20px` and `40px`. An `lh` follows the line height that the browser draws, so the limit grows with the enlarged text.
- **The three texts have no `align-content: center`.** Their boxes are as high as their lines, so it moved a text only when the limit hid some of its lines. WebKit then centered all the lines in the box and cut the first and the last shown one.

The compiled sheet of the item is 95 bytes smaller minified (10,460 to 10,365) and 3 bytes larger with Brotli (1,927 to 1,930).

## The rows

`packages/material-x/tests/list/list-item-lines.browser.test.ts`, for `mx-list-item`, `mx-list-button-item` and `mx-list-link-item`:

- At 100%, 130% and 200%, each line that the item shows of the three texts is whole, with a supporting text of one line and with one over two lines, and the supporting text over two lines shows two. The item holds its texts in order. Chromium alone, because only its emulation of a phone enlarges the text.
- At the text's own size, an item with a longer overline and a longer supporting text shows one and two whole lines. In every engine.

They pass in Chromium (30), and the row at the own size passes in WebKit (3). Before the repair, 12 of 30 fail in Chromium and 3 of 3 in WebKit. Each mutation that changes what a row reads fails one: [mutations](checks/mutations.txt), by [the script](probes/mutations.mjs). `align-content: center` fails in WebKit alone.

The suites of the list, the search, the divider, the slots, the private properties, the zoom, axe and the forced colors pass in Chromium: 2,641 rows passed and 3 skipped. `lint`, `typecheck` and the scan for legacy patterns are clean.

## Departures from the contract, for the architect's ruling

Property 3 says that with the text at its own size a list item is drawn as before. A model of the item is drawn the same, by pixel, for every text within its limit in the three engines ([readings](checks/own-size.txt), [probe](probes/own-size.mjs)). Two cases of a text over its limit differ:

1. **An overline over one line, in every engine.** Its box is 16px high and was 20px, so the item can be 4px lower. The 4px were the top of a second line, which property 1 doesn't allow.
2. **Any text over its limit, in WebKit.** It shows whole lines from the first one. It was cut at its top and its foot, which Chromium and Firefox don't do. The finding didn't read this defect, which is there at the text's own size.

No visual row draws a text over its limit, so no image is expected to change. The visual rows run in CI alone.

## Why `lh` and not a line clamp

`-webkit-line-clamp` counts lines too, and the architect's trial of it didn't act because its selector had `:has-slotted`, which the build rewrites to a class. It always ends a cut text with an ellipsis, so a supporting text over two lines would be drawn in another way at its own size in every engine. It also needs two declarations more.

The `lh` limits hold from 100% to 200%, when the size is set before the items are added and after it ([readings](checks/enlarged.txt), [probe](probes/enlarged.mjs)).

## What the finding didn't read

- **`mx-list-button-item` and `mx-list-link-item`** had the defect and are repaired. The rows cover them.
- **`mx-sortable-list`** takes the same items, and its own sheet limits no text. An item in it shows whole lines at 130% and 200%.
- **`mx-menu`** doesn't use this sheet, and the change doesn't reach it. Its item limits no height, and its texts are whole at 130% and 200%.
- **The text in `trail`** is whole: its slot limits and clips nothing.
- **An avatar's letter** is whole. At 200% the avatar is 40px wide and 48px high, so it isn't round. This unit doesn't change it. Proposed as a finding.
- **Firefox** enlarges the text on the desktop too, with the system's text scale as a zoom of the text. The model of the item cuts its overline there before the repair and shows whole lines after it.

The first five are in [the readings](checks/neighbors.txt), by [their probe](probes/neighbors.browser.test.ts.txt).

## #64

Not taken in. The form fits another number of lines: the limit is one number, such as `3lh`, and a custom property can hold it where it depends on the item's other texts. `--_support-row-size`, which no rule reads, is still in the sheet.

## Limits

- Not read: a real phone, and Safari on a phone.
- The readings in WebKit are at the text's own size, because its desktop build doesn't enlarge the text.
- An overline that wraps only once it is enlarged shows its first line alone, as the contract allows. Property 2 names the supporting text only.
