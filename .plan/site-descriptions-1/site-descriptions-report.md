# Descriptions and link previews: the implementer's report

**Status: complete, on 2026-12-24.** For #1036, [`repo:RD-240`](../decisions/RD-240.md) and the [plan](site-descriptions-plan.md), merged with `main` at `d44576a9a`. The recheck of the feature proof's repairs is next. Step 5 of the plan, the live links, waits for the deploy.

## For the owner

- **The picture:** [`preview-built.png`](preview-built.png), the same bytes as the last build's.
- **The texts:** [`page-texts.md`](page-texts.md), each page's title and description.

## What was built

All seven properties. The layout writes the data, `src/preview/integration.ts` draws `link-preview.png`, and `src/spec/sentence.ts` reads the copy's sentences. The rows SD1 to SD4 are in `packages/site/tests/rows/descriptions.node.test.ts`. `listPages` is in `tests/support/site.ts`, with the same text as in #1054, which was open at the end of this work.

**One addition to the plan's rows.** No page of the copy opens with a sentence that has Markdown: each of the 78 sentences is in its source as it is. So the plan's witness _a lead's Markdown kept_ failed no row. The fixture copy's page now opens with a sentence that has marks, and a case of SD3 reads its description.

## Tests, in Chromium only

| Run | Result |
| --- | --- |
| The suite, before the added case | 816 of 820. Two rows of FN3, one of G10 and one of SP13 ran out of time in a poll, with a load average up to about 30 |
| Those three files and SD1 to SD4 | 140 of 140 |
| The suite on the merge with `main`, with the added case | 836 of 837. SP3 counts the line breaks of the fixture's page, and the added sentence had one |
| After that line break was taken out: the six files that read the fixtures' builds, SD1 to SD4 included | 345 of 345 |

The suite wasn't run whole again after the last edit, which changes the fixture's sentence and its expected text only. The failures that the report of the stopped session listed, in `fonts`, `home` and `snapshot`, didn't come back in the last whole run.

The site's `fmt-check`, `lint` and `typecheck` pass. No lint or typecheck applies to the Markdown files. The links of the changed records were checked by hand.

## Witnesses

Each is a mutation of the source, a build and a run of the four rows. Without a mutation, all pass. For SD1 to SD3, the build had `MX_SNAPSHOT=off` and the built picture was put in place. For SD4, the build drew the picture and left out the snapshot.

| Mutation                                      | Fails                      |
| --------------------------------------------- | -------------------------- |
| `/roadmap/` without its description           | SD1, SD3                   |
| The address without its base                  | SD1                        |
| The picture's address relative                | SD1                        |
| The data on `404.html`                        | SD1                        |
| _Spec_ not in the titles                      | SD2                        |
| The notice alone as each `/spec/` description | SD2, SD3                   |
| The _Components_ page's sentences not read    | SD3                        |
| A lead's link kept as Markdown                | SD3, the added case only   |
| A lead's emphasis kept as Markdown            | SD3, the added case only   |
| A height of 600px                             | SD1, SD4                   |
| The dark scheme's colours                     | SD4                        |
| The picture without its name                  | SD4, on the name           |
| The picture without its heading               | SD4, on the heading        |
| The picture without its mark                  | SD4, on the mark's squares |
| The mark without its squares                  | SD4, on the mark's squares |
| The mark without its dot                      | SD4, on the mark's dot     |
| The plate without its colour                  | SD4, on the plate          |
| All of the picture's content hidden           | SD4, on the plate          |

The two of a lead's Markdown ran before the line break was taken out of the fixture's sentence, which kept its link and its emphasis.

**The font,** by hand: a build without `roboto-flex-latin.woff2` exits with 1, on `ENOENT` in `site-link-preview`. A build whose file isn't a font exits with 1, on the error of `document.fonts.load`.

## Answers to the feature proof

On the [feature proof](../reviews/site-descriptions-1/feature-proof-claude.md) of `71c53a2c7`. All four are accepted and repaired. The runs above were from `packages/site` only, which is why they missed the first.

- **reviewer-1:** the row gives `readContentEntries` the path of the entries, from the test file's own directory. In Chromium, `descriptions.node.test.ts` passes 13 of 13 from the repository's root (`--project rows/site`) and 13 of 13 from `packages/site`.
- **reviewer-2:** Home imports the layout first, and a comment there says why. The build then has `main`'s order: the inline style with `chrome.styles.css`, then the file of `home.styles.css`. No row holds this order. With the repair, `descriptions`, `home`, `chrome` and `output` pass from `packages/site`, 155 of 155.
- **reviewer-3:** the text says _on a rounded plate_, and names no colour. The picture's bytes are the same.
- **reviewer-4:** SD4 has a second case, as the architect ruled. It finds the plate by its own pixels, then the name and the heading left of it, and the mark inside it, each by its colour. All of the SD4 mutations ran against it. With it, `descriptions.node.test.ts` passes 14 of 14 in Chromium, from the repository's root and from `packages/site`.

## The merge with `main` at `d44576a9a`

It has #1054 and #1056. The one conflict was in `packages/site/astro.config.ts`, and both sides are kept. The owner accepted the texts and the picture on 2026-12-24.

In Chromium, on the merge:

| Run | Result |
| --- | --- |
| `descriptions`, `publish`, `output` and `home`, from the repository's root | 141 of 141 |
| The same files, from `packages/site` | 141 of 141 |
| `just docs-build` | passes, and `.docs` holds the picture |
| `just docs-smoke` | 410 of 410 pages |

The site's `fmt-check`, `lint` and `typecheck` pass. The picture's bytes and the 113 rows of the table of texts are still those of the build, and Home's styles still follow the layout's.

## Sizes

- **The picture:** 64,873 bytes. It took 382 and 453 ms in two builds, with the browser's start.
- **A page's HTML:** the data adds 854 to 1,342 bytes, with a median of 1,069. The median is 344 bytes with gzip and 196 with Brotli.
- **Scripts, styles and requests:** none added.
- **A description:** 50 to 289 characters, on 112 pages.
