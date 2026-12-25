# The site's heading font: the implementer's report

**Status: complete, on 2026-12-25.** For #1073, [`repo:RD-139`](../decisions/RD-139.md) property 7 and the [plan](site-heading-font-plan.md) with its rulings on the feature proof. The pages were done on 2026-12-24, on `main` at `d44576a9a`. The link preview's picture, the family in FN11 and the correction of FN2's comment were done on 2026-12-25, on `main` at `8bbc48fc7`.

## What was built

- **The recipe** pins each of Roboto Flex's files to weight 680, width 112 and optical size 72. One constant gives both the request and the pin. The recipe's Latin file has the bytes of the plan's probe.
- **The styles:** `--site-display-weight` and `--site-display-tracking` are beside `--site-display-font` in `chrome.styles.css`, and the four places read them. The two trackings of `spec.styles.css` are gone.
- **The link preview's picture** has the weight and the tracking of the pages' headings. It repeats the two values, because it doesn't load the pages' styles. The comments at both places say so. This is [the picture that the build draws](screenshots/link-preview.png).
- **`subset-font`'s types** are a declaration of the part that the recipe uses, in `src/fonts/subset-font.d.ts`. `@types/subset-font` 2.3.0 doesn't have `keepAllGlyphs`.
- **The icon font changed too.** The recipe dropped `feedback`, which no page names since #1054's reading of the roadmap.

## Sizes

| File                          | Before  | After  |
| ----------------------------- | ------- | ------ |
| Latin, which every page loads | 84,764  | 15,776 |
| All six of Roboto Flex        | 262,840 | 44,988 |
| The icon font                 | 12,752  | 12,688 |

A first visit loads 69,052 bytes less. No page has a new script or request.

## Tests

On 2026-12-24, on the merge with `main` at `d44576a9a`:

| Run | Result |
| --- | --- |
| Every row of the site, in Chromium | 893 of 893 |
| `fonts` and `home` in Firefox, before the last edit of FN11 | 158 of 158 |
| `fonts` and `home` in WebKit, before that edit | 154 of 155, with 3 skipped. FN11 failed |
| `fonts` in WebKit, after it | 48 of 48, with 1 skipped |

On 2026-12-25, on the merge with `main` at `8bbc48fc7`:

| Run | Result |
| --- | --- |
| `fonts`, `descriptions` and `home` in Chromium, before a last edit of a comment | 173 of 173 |
| FN11 in Firefox and in WebKit, because the engines write the font's name differently | 8 of 8 in each |

**What failed in WebKit on 2026-12-24 was FN11's own wait.** At 1280px, `/spec/components/navigation-rail/` shows an image of another origin, and the rows never answer such a request. So the page's load event doesn't come, and `waitForFonts` waits for it since #1056. FN11 reads styles only, and now waits for the first drawn frame.

On 2026-12-24, the site's `fmt-check`, `lint` and `typecheck` passed. On 2026-12-25, `fmt`, `lint` and `typecheck` passed for the changed files. The built pages were looked at in Chromium: Home at 360px and 1280px, _Get started_ and Roadmap at 1280px, and a spec page at 360px.

## Witnesses

Each of the plan's faults fails its row ([runs](checks/witnesses.txt)). FN2's and FN7's are of 2026-12-24. FN11's and SD4's ran again on 2026-12-25, on the changed rows. `subset-font` rejects an axis that the file lacks, so the recipe fails there without a check of its own.
