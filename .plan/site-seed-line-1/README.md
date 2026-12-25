# A thin line around each seed swatch

The repair of #1071 r2, on `repo/site-seed-line-1`.

**What changed:** each seed swatch has a line in the scheme's `outline` color around its shape (`packages/site/src/picker/controls.styles.css`), in Home's bar and in the popover. The seed, the state layer, the tick and the focus ring are as they were.

|  | Light scheme | Dark scheme |
| --- | --- | --- |
| Home's bar | ![The four swatches in Home's bar in the light scheme](checks/swatches-bar-light.png) | ![The four swatches in Home's bar in the dark scheme](checks/swatches-bar-dark.png) |
| The popover | ![The four swatches in the popover in the light scheme](checks/swatches-popover-light.png) | ![The four swatches in the popover in the dark scheme](checks/swatches-popover-dark.png) |

The pictures are Chromium's, at four image pixels to a CSS pixel. The [probe](probes/pictures.ts.txt) writes them.

## How the line is drawn

The label's `::before` is a copy of the shape, behind it, in `outline`. It isn't in the shape, because the shape's clip would cut it off, and the state layer would darken it.

- **The copy has the shape's 44px box and is scaled to 47px.** With a box of 47px, which is half a pixel off, Chromium and Firefox drew the line of a turned swatch at 0.5 to 2.4px, and WebKit drew it evenly ([the review's readings](../reviews/site-seed-line-1/checks/readings.txt)). With a box of 48px and a clip inset by half a pixel, Firefox drew it off the center too.
- **A swatch that isn't chosen has a turn of 40deg, and the chosen one 80deg.** They had none and 40deg. The shape has nine equal lobes, so both turns keep the form of its outline, and a chosen swatch still turns by one lobe. The shape's center is 0.46px lower than its box's, so each turn by a lobe moves the outline by up to 0.35px ([the review](../reviews/site-seed-line-1/feature-proof-claude.md#the-new-turn-at-rest)). With no turn at rest, Chromium drew the seed and its line around different centers in Home's bar, which isn't at a whole pixel, and the line was 0.9 to 1.9px wide.

## Readings

The rows read the line at each degree around the shape, in the finding's states. All 336 readings are in [`readings.txt`](checks/readings.txt).

| Engine | Width | Contrast in the light scheme | Contrast in the dark scheme |
| --- | --- | --- | --- |
| Chromium 158 | 1.10 to 1.75px | 3.64 to 3.67:1 | 4.50 to 4.55:1 |
| Firefox 159 | 1.02 to 1.75px | 3.64 to 3.67:1 | 4.50 to 4.55:1 |
| WebKit 27.2 | 1.10 to 1.75px | 3.64 to 3.67:1 | 4.50 to 4.55:1 |

The widths are measured between whole image pixels, so each can be about a quarter of a CSS pixel off.

## Rows and mutations

The rows named _#1071_ in `packages/site/tests/rows/picker.node.test.ts`:

- four, one for each place and scheme, read the drawn pixels of the line and beside it (properties 1 and 2). Each chooses the four seeds in turn, so it also reads the line after the theme changes (property 3);
- two compute the contrast for the twelve themes, one for each scheme (property 2);
- two find the box at 48px, the fill at 44px and the swatches 56px apart, one for each place (property 4).

The output is in [`mutations.txt`](checks/mutations.txt).

| Mutation | Rows that fail in Chromium |
| --- | --- |
| no line, as before the repair | the four that read the line, in Firefox and in WebKit too |
| the state layer over the line | the four |
| the light default theme's `outline` in every theme | the four |
| a line of 49px, and one of 46px | the four |
| a box of 47px in place of the scale | the four |
| the line without the shape's turn | the four |
| the line cut off by the shape | the four |
| no turn at rest | the two of Home's bar |
| a seed of 41px | the four, and the two on the sizes |
| a swatch of 50px | the two on the sizes |

## Not read

- The line at one image pixel to a CSS pixel, where its edge is mixed with the colors beside it. The rows read it at four.
- Forced colors, where the line takes the page's background and isn't seen. No property asks for it there.
- Real Safari.
