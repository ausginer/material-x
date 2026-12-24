# The site's heading font: the implementer's report

**Status: complete, on 2026-12-24.** For #1073, [`repo:RD-139`](../decisions/RD-139.md) property 7 and the [plan](site-heading-font-plan.md), on `main` at `d44576a9a`. All of the plan's work is done but the link preview's picture, which #1066 has to change, because it wasn't on `main`.

## What was built

- **The recipe** pins each of Roboto Flex's files to weight 680, width 112 and optical size 72. One constant gives both the request and the pin. The recipe's Latin file has the bytes of the plan's probe.
- **The styles:** `--site-display-weight` and `--site-display-tracking` are beside `--site-display-font` in `chrome.styles.css`, and the four places read them. The two trackings of `spec.styles.css` are gone.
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

| Run, on the merge with `main` | Result |
| --- | --- |
| Every row of the site, in Chromium | 893 of 893 |
| `fonts` and `home` in Firefox, before the last edit of FN11 | 158 of 158 |
| `fonts` and `home` in WebKit, before that edit | 154 of 155, with 3 skipped. FN11 failed |
| `fonts` in WebKit, after it | 48 of 48, with 1 skipped |

**What failed in WebKit was FN11's own wait.** At 1280px, `/spec/components/navigation-rail/` shows an image of another origin, and the rows never answer such a request. So the page's load event doesn't come, and `waitForFonts` waits for it since #1056. FN11 reads styles only, and now waits for the first drawn frame.

The site's `fmt-check`, `lint` and `typecheck` pass. The built pages were looked at in Chromium: Home at 360px and 1280px, _Get started_ and Roadmap at 1280px, and a spec page at 360px.

## Witnesses

Each of the plan's faults fails its row ([runs](checks/witnesses.txt)). `subset-font` rejects an axis that the file lacks, so the recipe fails there without a check of its own.

## For #1066

`FONT` in `src/preview/integration.ts` becomes `680 84px "Roboto Flex"`, and the picture's `h1` gets `letter-spacing: -0.02em`. No row fails when this is forgotten.
