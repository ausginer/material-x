# Images on the spec pages at Material's size: plan

**Written 2026-12-29 by the architect, on `repo/spec-image-sizes-1`,** from `main` at `413bec902`, for [#1266](https://github.com/ausginer/material-x/issues/1266). The input is Mx Architect Explainer's note of that day on the spec pages, with its mock-ups and readings. The owner chose its variant 2 in two units, and this is the first: the images' sizes, on the site alone. The decision is [`repo:RD-282`](../decisions/RD-282.md), which supersedes two sentences of [`repo:RD-162`](../decisions/RD-162.md) property 6. This plan has the witnesses, the approach and the order with the other units.

**One architect session does the whole unit** ([agent-workflow.md](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit)): the coordinator's prompt gives it the whole unit, and the plan applies a solution that the site already has, in `packages/site` alone. The site's hast plugin already gives each image its `width` and `height` from the copy's note after it (`RD-162` property 6, `src/spec/markdown.ts`), and `spec.styles.css` already keeps an image within the article. This unit changes the values that the plugin writes, adds a `<picture>` around an image whose size the copy doesn't give, and adds a maximum width to the rule.

**Amended 2026-12-30 by the architect, before merge,** on reviewer-1 to reviewer-3 of the [feature proof](../reviews/spec-image-sizes-1/feature-proof-claude.md), with `RD-282`'s amendment of that day. The [rulings](#rulings-on-the-feature-proof) give the reasons and the work that is left.

## What a reader sees

An image is drawn at the size that Material's own page gives it in a wide window, and not at its file's size. On the explainer's readings at 1440px, the article of _Cards_ goes from 50,465px to about 39,800px and that of _Buttons_ from 70,009px to about 58,500px. Images still stand one under another: the rows are the second unit's.

A file exactly as wide as one of Material's cells is drawn at its own width, as Material and `main` draw it: the 15 such files are the screens of _Global writing_'s _Do_ and _Don't_ examples, and one of _FAB menu_ (`RD-282` R6).

Where an image's file doesn't tell its cell, it stays wider or narrower than Material draws it, never wider than 1,024px, until the second unit (`RD-282` _Not decided_). In the [sample](checks/material-sample.txt) chosen for odd widths, 44 of 374 images are wider. Add the 46 tiles of the three index pages, which Material draws at 395px and the site at 560 and 480px ([index-tiles](checks/index-tiles.txt)). 9 images on 6 pages are known to be narrower, from 65 to 99% of Material's width, and the pages not read may hold a few more ([narrower](checks/narrower.txt)).

## Witnesses

Rows in `packages/site/tests/rows/spec-rendering.node.test.ts`, under _SP6: images_. The node rows read every built page of the copy, and the browser rows run in Chromium, Firefox and WebKit.

| # | Property | Witness | Mutation that fails it |
| --- | --- | --- | --- |
| 1 | `RD-282` property 1 | For each image with a size in the copy, on every page: `width` and `height` are the copy's size divided by the density, in whole pixels, and at most 1,024 wide with the ratio kept. Today's row compares them with the copy's size, and changes | The density always 2: the 105 files at four times fail. No maximum: the files of 2,049, 2,050 and 2,106px fail. No density 1: the 15 files at a cell's width fail. Density 1 within a few pixels of a cell: the files of 672 and 1,026px fail |
| 2 | `RD-282` property 2 | For each image without a size: it is in a `<picture>` whose one `<source>` has `srcset` of the image's address and `2x`, and it has no `width` or `height`. No image with a size has a `<picture>` | The `<source>` left out, or its density changed |
| 3 | `RD-282` properties 1 to 3 in the browser | A window of 2,560px, where the article is 1,792px. Images with a size, unloaded: one of each width 328, 656, 1,004, 1,352, 2,048, 2,704, 4,096 and 5,408 is drawn at 328, 328, 502, 676, 1,024, 676, 1,024 and 676px wide. Images without a size, each served a PNG that the row writes: one of 1,352 by 600 is drawn at 676 by 300, one of 4,096 by 2,400 at 1,024 by 600. Each request for an image's address has no `Referer` | No maximum in the CSS: the 4,096px file without a size is drawn at 1,792px. The `<source>`'s density on the `<img>` as `srcset` instead: on a screen of ratio 1, the 1,352px file is drawn at 1,352px ([density](checks/density.txt)) |
| 4 | `RD-162` property 6, which stands | The rows at 599px: no image wider than the article, each with its ratio, on a light surface in the dark theme, and its alt text at 4.5:1. They stand as they are | — |

The rows of `RD-162` property 3 stand too: an image at an address other than `http:` or `https:` is its alt text, so it gets no `<picture>`. The fixture holds such an image without a size, so that a row reaches the case in which a `<picture>` would otherwise wrap it.

## Approach

- **The density from the file's width,** as `RD-282` property 1 states it, with density 1 for a file exactly as wide as a cell. It needs nothing but the copy's note, which the plugin already reads. The alternatives and why each lost are under the decision's _Rejected_.
- **A `<picture>` only around an image without a size.** An image with a size has its box from `width` and `height`, and a density adds nothing to it. The `<source>` names the address that the `<img>` has. An image at another address gets none in the output, and the paragraph's visitor needs no check of its own for that. Satteri runs that visitor first, and it wraps such an image too. The image's visitor runs next, and the alt text that it puts in the image's place replaces the `<picture>` as well ([recheck](../reviews/spec-image-sizes-1/checks/recheck.txt)).
- **The maximum of 1,024px in the CSS rule of `.spec-image img`,** beside `max-inline-size: 100%`. It is what holds an image without a size, whose `width` the build doesn't know. The class `spec-image` stays on the paragraph, so the rule finds the image inside the `<picture>` as well.

The form of the code is the implementer's.

## Order with the other units

- **A2 of #1212 (slot e, `repo/ydinjs-move-2`)** moves the pages under `material-x/`. It changes the import and a comment in `src/spec/markdown.ts`, a comment in `spec.styles.css`, and the paths in `spec-rendering.node.test.ts` and `tests/support/spec.ts`. This unit changes the image's visitor in the first, the image's rule in the second and the rows of _SP6_ in the third, so the conflicts are a few lines in either order. The unit that merges second takes `main` and gives its new rows the other's paths. The [closure](#the-closure-2026-12-30) names the two lines of this unit that need it.
- **#1267, the rows,** comes after. It pulls the copy again with each row's cells and their shares, and an image in a row then takes its cell's width. Property 1 of `RD-282` stays the size of an image that no share bounds, until #1267's decision says otherwise. The video player and the labels of _Do_, _Don't_ and _Caution_ are #1267's (`RD-282` _Rejected_).

## Work list

1. The values of `width` and `height`, and the `<picture>`, in the image's visitor of `src/spec/markdown.ts`, with its comment.
2. The maximum width in `spec.styles.css`.
3. Rows 1 to 3, and the mutations of the table, each of which fails its row.
4. The three engines, one at a time, for the rows of _SP6_.
5. `RD-282`'s status sentence, once the pull request has its number.

The runs, the mutations and the heights of the built pages are in [`checks/rows.txt`](checks/rows.txt).

## Rulings on the feature proof

The [feature proof](../reviews/spec-image-sizes-1/feature-proof-claude.md) read `80dbe9fa4`. These rulings are the plan's architect's answers, at `cfb31a731`. The production code hasn't changed since `80dbe9fa4`.

### reviewer-1: property 1 halves files that are already at Material's size

**Accepted, tier A, and `RD-282` property 1 amended.** The finding is true: the copy's 15 files of exactly 328, 676 and 1,024px are at density 1, and the rule drew each at half, where `main` and Material draw it at its own width ([narrower](checks/narrower.txt)). It is a defect that the unit adds, on text that is the point of _Global writing_'s examples, and the record didn't name it.

- **Density 1 for a file exactly as wide as a cell,** 328, 502, 676 or 1,024px. It needs nothing but the copy's note. A width can't be both a cell's own and a cell's times 2, 4 or 8, and the review's own reading shows why there is no tolerance: Material draws the 1,023px file at half and the 672px files at half.
- **The review's lower bound** is closed for files at a cell's own width: no other file of the copy is at one. What is left is the class that `RD-282` R4 already has, in the other direction: an image in a wider cell than its file says. 9 are known, on 6 pages, and 3 of them are at two thirds to three quarters of Material's width: the 1,026px file of _Customization_, a 1,004px file of _Layout overview_ and the 2,672px file of _Scaffold_. No rule on the file's width alone can find them. `RD-282` _Not decided_ names them, with the images that stay wider, until #1267 gives each image its cell's share.

### reviewer-2: the range of limits is too wide

**Accepted, tier C.** The range is 1,053 to 1,300px: at 1,301, the 5,204px file of _Desktop_ goes from density 8 to 4. `RD-282` _Why_ says so, and [copy-widths](checks/copy-widths.txt) has the correction. No size changes.

### reviewer-3: the scheme condition on the `<picture>` changes no output

**Accepted, tier C.** The image's visitor replaces an image at another address with its alt text, and the `<picture>` around it goes too, so the condition changes no output, and it reads as the protection. The plan said that `RD-162` property 3's rows cover the case, and none reached it. The plan now says how the property holds, and a fixture line lets a row reach it.

**Corrected 2026-12-30,** on recheck-1 of the [recheck](../reviews/spec-image-sizes-1/recheck-claude.md). This ruling said that the image's visitor _"has already replaced an image at another address with its alt text, so the condition guards a case that can't reach it"_. _Approach_ said that such an image _"is already its alt text when the paragraph is read, so no `<picture>` wraps it"_. Both had the order of the two visitors the wrong way round. The paragraph's visitor runs first, whatever their order in the plugin's list. The ruling stands, and the code and its comment were right.

### The work that is left

For the implementer, on this branch:

1. **Density 1** in `drawnSize` of `src/spec/markdown.ts`, for a file exactly as wide as one of the four cells, and the comment on `DENSITY_LIMIT`, which says that Material's files are all at two, four or eight times.
2. **Rows 1 and 3** as the table above has them, each with its mutations: no density 1, and density 1 within a few pixels of a cell.
3. **The scheme condition** of the `<picture>`: removed, because it is what the review found it to be. An argument for keeping it goes to the plan's architect.
4. **A fixture image without a size at a `javascript:` or `data:` address,** in `tests/fixture/spec-copy`, and a row of `RD-162` property 3 that finds it as its alt text, with no `<picture>` or `<source>`. With the image's visitor left out, the row fails.
5. `RD-282`'s status sentence for the amendment.

**What the owner accepted at `80dbe9fa4` changes on two pages:** _Global writing_, where ten images go from 164 to 328px, three from 338 to 676px and one from 512 to 1,024px, and the _Accessibility_ tab of _FAB menu_, where one image goes from 338 to 676px. Each is then at its size on `main` and on Material at 1920px. No other image changes.

## The closure, 2026-12-30

**Accepted by an architect who wrote neither the plan nor `RD-282`, at `534df2fd8`,** the last commit that changes more than records, on the coordinator's task. The contract is `RD-282` as amended on 2026-12-30, and this plan. #1266 has no `tier:` label, so no _Accepted for closure_ comment is due on it ([findings.md](../../.agents/docs/findings.md#closing)), and #1275's `Closes #1266` closes it.

| Finding | Tier | How it is closed |
| --- | --- | --- |
| `reviewer-1` | A | Property 1 amended and the code repaired, by the [recheck](../reviews/spec-image-sizes-1/recheck-claude.md) |
| `reviewer-2` | C | The range corrected in the record, by the recheck |
| `reviewer-3` | C | The condition removed and a row added, by the recheck |
| `recheck-1` | C | This plan's text corrected, in the commit that adds this section |

**What it rests on:**

- **The recheck,** which accepts `534df2fd8`, with the affected files in the three engines.
- **`verify`,** which passed on `534df2fd8` ([run 52798568905](https://github.com/ausginer/material-x/actions/runs/52798568905)), with Chromium's jobs only. The commits after it change only records.
- **The owner's answers,** as the coordinator gives them. On 2026-12-29 he accepted the look of the built pages. On 2026-12-30 he accepted that the images which are narrower than Material's stay so until #1267 (`RD-282` _Not decided_).
- **The architect's own reading** of the diff and of the recheck's probe and its output, with no test run.

**After the owner looked, 15 images on two pages changed,** as the [rulings](#the-work-that-is-left) say. They went back to the size that they have on `main` and on Material, and the recheck looked at both pages. This doesn't hold the unit.

**Two lines need #1270's addresses before this unit merges after it.** They are the two `page.goto` calls with `${server.url}spec/${address}/` in this unit's two browser rows of _SP6_, in `spec-rendering.node.test.ts`. Each becomes `${server.url}material-x/spec/${address}/`.

- **Git doesn't show it.** This branch at `08978d7ef` and #1270 at `ef6474eab` merge without a conflict. In the merged tree, these are the only two lines of the site's source and tests that still open a spec page at its old address.
- **Why it matters:** #1270 puts a redirect page at each old address, so both rows would reach the page that they read through a redirect. The new address spares them the redirect. They pass with the old address too, so they don't check it.
- **What it needs:** once #1270 is on `main`, the implementer merges `main` into this branch and changes the two lines. Then a recheck reads these two lines and their rows, and `verify` passes on the new head. The acceptance stands when the commits after `534df2fd8` change only these lines and records, or merge `main` without a conflict.
- **No other file needs it.** The addresses in `markdown.ts`, `spec.styles.css` and the other rows come right with the merge. The probes and readings in the records stay as they were run.

**Corrected 2026-12-30,** on recheck-2 of the [recheck](../reviews/spec-image-sizes-1/recheck-claude.md#the-two-rows-also-pass-with-the-old-addresses-recheck-2), tier C, by an architect on `repo/spec-rows-1`, because #1275 was in the merge queue. _Why it matters_ said that _"both rows would open a redirect in place of the page that they read"_. The redirect goes on to the new page, and with the two old addresses the rows of _SP6_ pass in the three engines. The change of the two lines stands, and so does the acceptance.
