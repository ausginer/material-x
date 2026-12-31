# Icons and fields with every text enlarged: the implementation

Findings #1344 r0 and #1347 r1. Read on 2026-12-31 on `main` at `1d0c92426` merged into this branch.

## What changed

- **`mx-icon`** has `text-size-adjust: none`, with the `-webkit-` form.
- **The fields** take the enlarged heights from lines of text, because the browser enlarges a line after the styles are computed. The sheets are in `packages/material-x/src/core/styles/field/`, `text-field/styles/default/` and `select/styles/default/`.
  - The band of a filled field's raised label is a row of its own, and a hidden line in the host's `::before` gives the row its height.
  - The label scales around its middle, and its translation has a percentage of its own height.
  - A text field's icons start from the middle of the band and the first line, which a hidden line in the host's `::after` marks. So they stay beside the first line of a multiline field. A select has one line, and its icon and arrow are centered in the band and that line.
- The token `outline.width.max` of the two outlined packages had no reader left, and is removed.

The trial's sheet centers an icon in the whole container, which moves the icons of a multiline field with two lines at 100%. So the code doesn't follow it there.

## At the text's own size

`probes/compare.mts.txt` drew 528 cases with the build before the repair and with the one after it: the three elements, filled and outlined, with 11 heights, line heights and icon sizes, with and without a label, a value, icons and affixes, and in right-to-left text.

- **Images:** none differs in Firefox and WebKit. In Chromium one differed in one run and three in the next, by 6 to 21 faint pixels, and all three have an icon button. This is the drawing's own variation: the old build draws two of the three in both ways, and the new build drew the third as the old one does in the first run.
- **Boxes:** none that is drawn differs. In a select whose height the page sets, the undrawn boxes of the value and of the leading slot end at their content and not at the container's bottom.

The visual rows run in CI alone.

## What #1347 lists as not read

- **Right-to-left text:** as left-to-right text, and a row reads it.
- **A height that the page sets,** by the custom property or on the element: properties 1 to 3 hold. A multiline field above 56px keeps its label and its icons at the top, as it does at 100%.
- **A dense field:** a filled one holds the properties. An outlined one at 40px doesn't hold property 1 by the lines: at 200% they overlap by 10px, and by 3.7px at 130%. These are the label's scaled boxes, 18px high at 100%, where the overlap is 1px already. No letters touch in the one image that I looked at. See the question.
- **The select's open menu** wasn't read.

## Limits

- **An input line height that isn't the label's.** With `--md-text-field-input-line-height: 30px`, the raised label stands 3px too low at 200% and 0.9px at 130%, filled and outlined. A filled one's lines then overlap by 5px. No length or percentage in the sheet has the growth of the input's line. With a height of 48px and a line of 20px, properties 2 and 3 hold at 200%, and the label at rest of an outlined field is 0.6px off the middle at 130%.
- **A page's own `::before` on a labeled filled field, or `::after` on a text field,** now replaces a hidden line. A page's `row-gap` on a field also separates the new rows. The gap's custom property works as before.

## Question for the architect

Does an outlined field lower than 56px grow further, so that its lines overlap by no more than 2px at 200%? Its container then grows by more than the value's line, which no property states. At 40px it would be 72px high at 200% and not 64px.

## Rows and mutations

- `tests/text-field/field-enlarged.browser.test.ts` and three rows in `tests/icon/icon.browser.test.ts`. The rows of enlarged text run in Chromium alone. The rows with content that is no icon are at the text's own size and run in the three engines.
- **Without the repair,** 51 of these two files' rows fail, and 78 pass. The 78 include the older rows of the icon's file, the rows at 100% and the rows at the text's own size.

The 24 test files of the fields, the select, the icon and the rules that every component follows pass in each engine:

| Engine   | Passed | Skipped |
| -------- | -----: | ------: |
| Chromium |   2464 |       7 |
| Firefox  |   2136 |     335 |
| WebKit   |   1899 |     572 |

Each mutation, in Chromium, failed at least one row:

| Mutation                                              | Rows that failed |
| ----------------------------------------------------- | ---------------: |
| The icon without `text-size-adjust`                   |                3 |
| The same, with a box that grows with the glyph        |                3 |
| No hidden line for the band                           |               33 |
| No hidden line for the text field's icons             |               12 |
| A fixed length above the label at rest                |               18 |
| The filled label raised by a length                   |               21 |
| The outlined label raised by a length                 |                9 |
| The select's icon at the start of its rows            |                4 |
| The select's arrow at the start of its rows           |                4 |
| The band's row grows for a higher icon                |                2 |
| The first line's row is `auto`                        |                2 |
| The label scales from its bottom edge                 |               45 |
| The select's leading slot without its smallest height |                2 |
| The rest's row is `auto`                              |               14 |
