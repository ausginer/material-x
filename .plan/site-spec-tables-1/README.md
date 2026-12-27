# The site's tables, alt text and color samples

The repair of #1079 r1, on `repo/site-spec-tables-1`, from the [plan](site-spec-tables-plan.md). There is no deviation from the plan.

## What changed

- **Tables of a spec page:** only a cell that holds a token's copy button keeps its text on one line (`packages/site/src/styles/spec.styles.css`). Every other cell wraps.
- **Alt text:** an image of a spec page has the fixed text color `#1f1f1f` beside its fixed white surface, in the same file.
- **Color samples:** the sample of a token table has its own class, `color-sample`, and doesn't shrink (`components.styles.css` and `components/[name].astro`). Its cell and its custom property are named after it. The picker keeps `swatch`.

The rows needed two functions that other rows had, so `openPicker` is now in `tests/support/site.ts`, and `contrast` in `tests/support/contrast.ts`.

## Readings

[`checks/built.txt`](checks/built.txt) has the build before and after the repair in Chromium, Firefox and WebKit, by [`probes/built.ts`](probes/built.ts.txt).

| Reading | Before | After |
| --- | --- | --- |
| Tables without tokens wider than their area at 1280px, of 152 | 2 | 0 |
| The same at 840px | 18 | 4 in Chromium and WebKit, 3 in Firefox |
| First column of _All buttons_ at 1280px | 632px | 226px, and 208px in WebKit |
| Color samples of 20px by 20px with corners of 6px, of 603, at 360px, 600px, 840px, 1280px and 1920px, with the popup closed and open | all at 1920px with the popup closed, and at 1280px only some (153 in WebKit, 256 in the others). None in the other cases | 603 in every case |
| Alt text on its surface in the dark scheme | `rgb(226, 227, 216)` on white | `rgb(31, 31, 31)` on white |

The tables that are still wider at 840px scroll in their own area, as `repo:RD-162` property 3 says.

## Rows and mutations

[`checks/rows-and-mutations.txt`](checks/rows-and-mutations.txt) has the output. Without the repair, 13 rows fail. Each part of the repair taken out fails its own rows: 2 for the tables, 1 for the alt text, 4 for the shrinking and 11 for the shared class name. A build with no no-wrap rule at all fails the 2 rows of the tokens' names. With the repair, the rows pass in the three engines.

## Screenshots

In `screenshots/`, `before-` and `after-` pairs from Chromium: the first table of _All buttons_ at 1280px, an alt text in the dark scheme, and the samples of Loading indicator and Progress indicator at 840px, before the popup opens and after it closes.

## Not read

- The samples and the alt text in forced colors.
- Real Safari.
