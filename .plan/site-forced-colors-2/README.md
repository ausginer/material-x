# The repair of the site in forced colours

The repair of #1042 r1, on `repo/site-forced-colors-2`, from the evidence in [`site-forced-colors-1`](../site-forced-colors-1/README.md) at `9a725664e`.

**What changed:**

- **The seed swatches** (`packages/site/src/picker/controls.styles.css`): the shape and the check have `forced-color-adjust: none`, so they keep the seed's colour and white. White is 3.2:1 to 4.6:1 with the seeds, whatever the visitor's background is.
- **The status glyphs** (`packages/site/src/styles/glyph.styles.css`): with forced colours on, a glyph keeps its drawing, in `CanvasText`. The four statuses are drawn as they are without forced colours: filled, half filled, dashed with a dot, and dotted. On a tile, whose text has the link's colour, the glyph has the page's text colour.

Without forced colours, neither rule changes a value.

## Rows and mutations

The rows are named _#1042_ in `packages/site/tests/rows/picker.node.test.ts` and `roadmap.node.test.ts`, each in the light and in the dark scheme, 16 in all. They are skipped in WebKit, where Playwright doesn't emulate forced colours. Each mutation was run in Chromium 158, against a build of the site with the mutated source. A scratch configuration left out the builds of the fixtures, which these rows don't read.

| Row | Property of #1042 |
| --- | --- |
| A. each swatch has its seed's colour, in Home's bar and in the popover | 1 |
| B. each seed's colour is drawn around its check, in Home's bar | 1 |
| C. the check is on the chosen swatch alone, at 3:1 or more with each seed, in both places | 2 |
| D. one glyph, in one place, is drawn differently in each status | `repo:RD-169` property 6 |
| E. _in progress_ keeps its half fill, and _planned_ its dot | the drawing that the repair keeps |
| F. each glyph has the page's text colour | the visitor's colours |

| Mutation | Rows that fail |
| --- | --- |
| no `forced-color-adjust` on the swatch, as before the repair | A, B |
| `forced-color-adjust` on the shape alone | B |
| the check shown on every swatch | C |
| the check in its seed's colour | C |
| no rule for the glyph, as before the repair | D (_available_ as _in progress_), E |
| no `forced-color-adjust` on the glyph | E |
| no `CanvasText` in place of the primary colour | F |
| no `CanvasText` in place of the outline colour | F |

**Why row B reads pixels.** In forced colours an engine paints the page's background behind text, and the check is text. With the shape alone exempt, the chosen swatch had a square of the page's background in its middle, and no computed value showed it: rows A and C passed.

**Why row E is needed.** With `CanvasText` alone, Chromium keeps the fill of _available_ and removes the two gradients. The four statuses still differ, so row D passes, but the map no longer has the drawing that it has without forced colours.

## Not read

- Windows' own contrast themes, as in the finding.
- Firefox and WebKit, which CI runs.
