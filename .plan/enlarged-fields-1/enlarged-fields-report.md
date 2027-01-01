# Icons and fields with every text enlarged: the implementation

Findings #1344 r0 and #1347 r3. The base is `main` at `1d0c92426`. The first implementation is `8920584b1`, and the repair after the [feature proof](../reviews/enlarged-fields-1/feature-proof-claude.md) follows the [ruling](feature-proof-ruling.md) on it. This report describes the code with the repair.

## What changed

- **`mx-icon`** has `text-size-adjust: none`, with the `-webkit-` form.
- **The fields** take the enlarged heights from lines of text, because the browser enlarges a line after the styles are computed. The sheets are in `packages/material-x/src/core/styles/field/`, `text-field/styles/default/` and `select/styles/default/`.
  - The band of a filled field's raised label is a row of its own, and a hidden line gives the row its height.
  - The label scales around its middle, and its translation has a percentage of its own height.
  - A text field's icons start from the middle of the band and the first line, which a second hidden line marks. So they stay beside the first line of a multiline field. A select has one line, and its icon and arrow are centered in the band and that line.
- **The hidden lines** are the `::before` and the `::after` of `.lines`, a new element of the three shadow trees with `display: contents`. So the host's own `::before` and `::after` are the page's. The element comes after the container, which then gives the field its baseline.
- **The label has the input's line height,** so the percentage in its translation grows as the input's line does, at each input line height.
- The tokens `outline.width.max` and `label-text.line-height` of the fields' packages had no reader left, and are removed. Material's line height for the label equals the one for the input. A row in `text-field.spec.browser.test.ts` reads the label's against Material's token.

The trial's sheet centers an icon in the whole container, which moves the icons of a multiline field with two lines at 100%. So the code doesn't follow it there.

## The findings of the feature proof

- **`proof-1`:** repaired by the order of the hidden lines. A filled select stands where a filled text field does, and an outlined one 1px higher, as at `1d0c92426`, in the three engines.
- **`proof-2` and `proof-3`:** the code stays, as the ruling says. A raised label with a `<sup>` has its row.
- **`proof-4`:** the four comments, and the one in `field-enlarged.browser.test.ts`, say what the code does.

## At the text's own size

`probes/compare.mts.txt` drew 584 cases with a build of `1d0c92426` and with one of the repair ([differences](checks/compare.txt)). They are the three elements, filled and outlined, with 11 heights, line heights and icon sizes, with and without a label, a value, icons and affixes, in right-to-left text, with a page's own `::before` or `::after`, and in a row or a line of text aligned to the baseline.

- **Images:** none differs in Firefox and WebKit. In Chromium 6 differ, by 4 to 36 pixels, and each has an icon button. This is the drawing's own variation: two drawings of the old build differ in such a case too. Five further comparisons of the two builds on these cases gave from none to three of them, by at most 11 pixels.
- **Boxes:** none that is drawn differs, and none at all with a page's `::before` or `::after` or beside a baseline.
  - With an input line height that the page sets, the label's undrawn box is as high as that line, around the same middle.
  - In a select whose height the page sets, the undrawn boxes of the value and of the leading slot end at their content and not at the container's bottom.

The visual rows run in CI alone.

## Cases that #1347 names

- **An input line height of 30px:** at 200%, the middles of properties 2 and 3 hold in the three elements, filled and outlined, with a value and without one.
- **A low outlined field:** at 40px and 200%, the container is 64px high, the value's line is from 8 to 56px, and the label's middle is on the top edge.
- **Right-to-left text:** as left-to-right text, and a row reads it.
- **A height that the page sets,** by the custom property or on the element: properties 1 to 3 hold. A multiline field above 56px keeps its label and its icons at the top, as it does at 100%.
- **The architect's readings** of low outlined fields, input line heights and a page's own styles are [`checks/limits.txt`](checks/limits.txt), and those of the select's open menu [`checks/menu.txt`](checks/menu.txt), both at `8920584b1`. Their probes are [`probes/limits.mts.txt`](probes/limits.mts.txt) and [`probes/menu.mts.txt`](probes/menu.mts.txt).

## Rows and mutations

- `tests/text-field/field-enlarged.browser.test.ts` and three rows in `tests/icon/icon.browser.test.ts`. The rows of enlarged text run in Chromium alone. The rows at the text's own size run in the three engines: content that is no icon, a page's own pseudo-elements, the baseline and a higher label.
- **On the sheets and templates of `1d0c92426`,** 66 of these two files' rows fail in Chromium, and 90 pass. The ones that pass include the older rows of the icon's file, the rows at 100% and rows at the text's own size. The six of a higher label fail in each engine, and the two of the baseline pass.
- **On those of `8920584b1`,** 14 rows of the fields' file fail: the six of an input line height of 30px, seven of a page's pseudo-elements, and the filled select in a row aligned to the baseline.

With the repair:

| Files | Engine | Passed | Skipped | Failed |
| --- | --- | --: | --: | --: |
| The fields, the select, the icon, and four files of the rules that every component follows | Chromium | 1857 | 7 | 0 |
| `field-enlarged.browser.test.ts` | the three, together | 194 | 190 | 0 |

The other files at the root of `tests/`, `forced-colors/` and `support/` passed in Chromium too, where `package-entries.node.test.ts` first ran into its time limit on a loaded machine and then passed. The review runs the other engines on the rest.

Each mutation, in Chromium, failed at least one row of the two files:

| Mutation                                              | Rows that failed |
| ----------------------------------------------------- | ---------------: |
| The icon without `text-size-adjust`                   |                3 |
| No hidden line for the band                           |               36 |
| No hidden line for the text field's icons             |               16 |
| The hidden lines on the host's own pseudo-elements    |               12 |
| The select's hidden line before its container         |                2 |
| A line height of its own, 24px, for the label         |                6 |
| A fixed length above the label at rest                |               21 |
| The filled label raised by a length                   |               27 |
| The outlined label raised by a length                 |               18 |
| The select's icon at the start of its rows            |                6 |
| The select's arrow at the start of its rows           |                6 |
| The band's row grows for a higher icon                |                2 |
| The first line's row is `auto`                        |                2 |
| The label scales from its bottom edge                 |               54 |
| The select's leading slot without its smallest height |                2 |
| The rest's row is `auto`                              |               18 |

## Limits

- No real phone was read, and no enlarged text in Firefox and WebKit, whose desktop builds don't do it.
- A single-line field that is higher than its container height draws its value lower than its prefix, as at `1d0c92426`. It is #1357, and this unit leaves it.
- In `mx-text-field`, the browser draws an input line of 16px 19px high. So the icons and the label at rest are 1.5px above the middle at 100%, as at `1d0c92426`, and 3px at 200%. Property 3 of #1347 excepts it.
- A page's `::before` or `::after` that stays in the flow, in a field with a supporting text, makes the field 4px less high than at `1d0c92426`. Property 4 excepts it.
- In an outlined field lower than 44px with an input line height lower than 24px, the letters of the raised label and of the value share up to 2 rows of pixels at 200%. Property 1 excepts it. With a `<sup>` in the label, they share up to 4 rows in a field of 40px, and up to 6 with such a line height too. Property 1 is for a plain label.
