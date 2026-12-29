# Images on the spec pages at Material's size: plan

**Written 2026-12-29 by the architect, on `repo/spec-image-sizes-1`,** from `main` at `413bec902`, for [#1266](https://github.com/ausginer/material-x/issues/1266). The input is Mx Architect Explainer's note of that day on the spec pages, with its mock-ups and readings. The owner chose its variant 2 in two units, and this is the first: the images' sizes, on the site alone. The decision is [`repo:RD-282`](../decisions/RD-282.md), which supersedes two sentences of [`repo:RD-162`](../decisions/RD-162.md) property 6. This plan has the witnesses, the approach and the order with the other units.

**One architect session does the whole unit** ([agent-workflow.md](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit)): the coordinator's prompt gives it the whole unit, and the plan applies a solution that the site already has, in `packages/site` alone. The site's hast plugin already gives each image its `width` and `height` from the copy's note after it (`RD-162` property 6, `src/spec/markdown.ts`), and `spec.styles.css` already keeps an image within the article. This unit changes the values that the plugin writes, adds a `<picture>` around an image whose size the copy doesn't give, and adds a maximum width to the rule.

## What a reader sees

An image is drawn at the size that Material's own page gives it in a wide window, and not at its file's size. On the explainer's readings at 1440px, the article of _Cards_ goes from 50,465px to about 39,800px and that of _Buttons_ from 70,009px to about 58,500px. Images still stand one under another: the rows are the second unit's.

Where an image's file doesn't tell its cell, it stays wider than Material draws it, never wider than 1,024px, until the second unit (`RD-282` _Not decided_). In the [sample](checks/material-sample.txt) chosen for odd widths, that is 44 of 374 images. Add the 46 tiles of the three index pages, which Material draws at 395px and the site at 560 and 480px ([index-tiles](checks/index-tiles.txt)).

## Witnesses

Rows in `packages/site/tests/rows/spec-rendering.node.test.ts`, under _SP6: images_. The node rows read every built page of the copy, and the browser rows run in Chromium, Firefox and WebKit.

| # | Property | Witness | Mutation that fails it |
| --- | --- | --- | --- |
| 1 | `RD-282` property 1 | For each image with a size in the copy, on every page: `width` and `height` are the copy's size divided by the density, in whole pixels, and at most 1,024 wide with the ratio kept. Today's row compares them with the copy's size, and changes | The density always 2: the 105 files at four times fail. No maximum: the files of 2,049, 2,050 and 2,106px fail |
| 2 | `RD-282` property 2 | For each image without a size: it is in a `<picture>` whose one `<source>` has `srcset` of the image's address and `2x`, and it has no `width` or `height`. No image with a size has a `<picture>` | The `<source>` left out, or its density changed |
| 3 | `RD-282` properties 1 to 3 in the browser | A window of 2,560px, where the article is 1,792px. Images with a size, unloaded: one of each width 656, 1,004, 1,352, 2,048, 2,704, 4,096 and 5,408 is drawn at 328, 502, 676, 1,024, 676, 1,024 and 676px wide. Images without a size, each served a PNG that the row writes: one of 1,352 by 600 is drawn at 676 by 300, one of 4,096 by 2,400 at 1,024 by 600. Each request for an image's address has no `Referer` | No maximum in the CSS: the 4,096px file without a size is drawn at 1,792px. The `<source>`'s density on the `<img>` as `srcset` instead: on a screen of ratio 1, the 1,352px file is drawn at 1,352px ([density](checks/density.txt)) |
| 4 | `RD-162` property 6, which stands | The rows at 599px: no image wider than the article, each with its ratio, on a light surface in the dark theme, and its alt text at 4.5:1. They stand as they are | — |

The rows of `RD-162` property 3 stand too: an image at an address other than `http:` or `https:` is its alt text, so it gets no `<picture>`.

## Approach

- **The density from the file's width,** as `RD-282` property 1 states it. It needs nothing but the copy's note, which the plugin already reads. The alternatives and why each lost are under the decision's _Rejected_.
- **A `<picture>` only around an image without a size.** An image with a size has its box from `width` and `height`, and a density adds nothing to it. The `<source>` names the address that the `<img>` has, after the plugin has checked its scheme.
- **The maximum of 1,024px in the CSS rule of `.spec-image img`,** beside `max-inline-size: 100%`. It is what holds an image without a size, whose `width` the build doesn't know. The class `spec-image` stays on the paragraph, so the rule finds the image inside the `<picture>` as well.

The form of the code is the implementer's.

## Order with the other units

- **A2 of #1212 (slot e, `repo/ydinjs-move-2`)** moves the pages under `material-x/`. It changes the import and a comment in `src/spec/markdown.ts`, a comment in `spec.styles.css`, and the paths in `spec-rendering.node.test.ts` and `tests/support/spec.ts`. This unit changes the image's visitor in the first, the image's rule in the second and the rows of _SP6_ in the third, so the conflicts are a few lines in either order. The unit that merges second takes `main` and gives its new rows the other's paths.
- **#1267, the rows,** comes after. It pulls the copy again with each row's cells and their shares, and an image in a row then takes its cell's width. Property 1 of `RD-282` stays the size of an image that no share bounds, until #1267's decision says otherwise. The video player and the labels of _Do_, _Don't_ and _Caution_ are #1267's (`RD-282` _Rejected_).

## Work list

1. The values of `width` and `height`, and the `<picture>`, in the image's visitor of `src/spec/markdown.ts`, with its comment.
2. The maximum width in `spec.styles.css`.
3. Rows 1 to 3, and the mutations of the table, each of which fails its row.
4. The three engines, one at a time, for the rows of _SP6_.
5. `RD-282`'s status sentence, once the pull request has its number.

The runs, the mutations and the heights of the built pages are in [`checks/rows.txt`](checks/rows.txt).
