# Images on the spec pages at Material's size (#1266, #1275, `repo:RD-282`): feature proof

**Files were read at:** `80dbe9fa4` (`repo/spec-image-sizes-1`, slot `i`), PR #1275. **Diff reviewed:** `413bec902...80dbe9fa4`, 20 files.

**Governing records:** [`repo:RD-282`](../../decisions/RD-282.md), the [plan](../../spec-image-sizes-1/spec-image-sizes-plan.md) with its [`checks/`](../../spec-image-sizes-1/checks/), and [`repo:RD-162`](../../decisions/RD-162.md) properties 3 and 6.

**Verdict: not accepted, on one finding against the decision.** The code does what `RD-282` says: in Chromium, Firefox and WebKit, each of the copy's 2,327 images has the size that properties 1 to 3 give it. But property 1 draws at least 16 images at half to three quarters of Material's width, 15 of them at half, and before this unit they weren't narrower than Material's ([reviewer-1](#property-1-halves-files-that-are-already-at-materials-size-reviewer-1)). Neither the plan nor the decision names them. The other two findings are tier C and don't hold the unit.

## Findings

### Property 1 halves files that are already at Material's size (reviewer-1)

- **Tier:** A. A reader of the published page sees it. It is a finding on `RD-282` property 1, which the code follows, so it goes to the architect.
- **Current behavior:** the smallest density that property 1 allows is 2. Some of the copy's files are at density 1, and the site draws them at half of Material's width.

  | Page | Files | Material, 1920px window | This unit |
  | --- | --- | --- | --- |
  | `foundations/content-design/global-writing` | 10 of 328px | 328 | 164 |
  | the same | 3 of 676px | 676 | 338 |
  | the same | 1 of 1,024px | 1,024 | 512 |
  | `components/fab-menu` | 1 of 676px | 676 | 338 |
  | `foundations/customization` | 1 of 1,026px | 676 | 513 |

- **Why it is a problem:** the images are narrower than Material draws them at 1440px too, where a 328px file is 301px wide on Material and 164px here. The ten 328px files are screens whose text is the point of the _Do_ and _Don't_ examples, and that text is now half its size. At the base, `width` was the file's own, so the first 15 matched Material's widest size and the last was wider than it. The decision's title and #1266 ask for Material's size.
- **The record doesn't say so:** `RD-282` R4 and _Not decided_, and the plan's _What a reader sees_, name only images that stay wider. The author's own [sample](../../spec-image-sizes-1/checks/material-sample.txt) counts `"narrow": 9` under property 1 and gives no list of them. The comment on `DENSITY_LIMIT` in `markdown.ts` also says that Material's files are twice, four or eight times its cells.
- **Evidence:** [`narrow.txt`](checks/narrow.txt). It also lists files of nearly the same widths (664, 670, 672 and 1,023px) that Material does draw at about half, so property 1 is right for those. The 16 are a lower bound: the reading covers files whose size under the rule isn't one of Material's cells.
- **Required property:** an image isn't drawn narrower than Material draws it because its file is at density 1, or the decision names these images as an accepted limit.

### The range of limits in RD-282 is too wide (reviewer-2)

- **Tier:** C. The chosen limit, 1,280px, is inside the true range, so no size changes.
- **Current behavior:** `RD-282` _Why_ and [`copy-widths.txt`](../../spec-image-sizes-1/checks/copy-widths.txt) say that any limit from 1,053 to 1,311px gives today's copy the same densities.
- **Why it is a problem:** from 1,301px, the 5,204px file of `foundations/desktop` goes from density 8 to 4 and from 651 to 1,024px wide. Material draws it at two thirds (`material-sample.txt`). The range is 1,053 to 1,300px, so the margin above 1,280 is 20px and not 31px.
- **Evidence:** [`count.mjs.txt`](probes/count.mjs.txt), with its result at the end of [`narrow.txt`](checks/narrow.txt).
- **Required property:** the record states the range that the copy gives.

### The scheme condition on the `<picture>` changes no output (reviewer-3)

- **Tier:** C.
- **Current behavior:** the `p` visitor in `markdown.ts` makes a `<picture>` only when `isWebAddress(image.properties.src, page)`. With that condition removed, all 24 rows of the file pass, and a fixture with a `javascript:` image without a size builds to the same HTML: its alt text and no `<picture>`. The `img` visitor already replaces that image.
- **Why it is a problem:** the condition reads as the protection, and it isn't. The plan says that `RD-162` property 3's rows cover this case, but the fixture's images with such an address have no note after them, so no row reaches it.
- **Evidence:** M6 in [`mutations.txt`](checks/mutations.txt).
- **Required property:** the property itself holds. What the code and the plan say about how it holds matches what does.

## What was read

- **Unmutated, in the three engines:** `spec-rendering`, `spec-page` and `spec-files`, the changed file and the two others that read the spec pages' rendering and files. Chromium: 110 passed. Firefox and WebKit: 109 passed and 1 skipped in each, in a file that the unit doesn't change ([`engines.txt`](checks/engines.txt)). Firefox and WebKit ran on the Chromium run's fresh builds.
- **Every image of the copy on the built pages,** at 2560, 1440 (ratio 2) and 360px in Chromium and Firefox, and at 2560 and 360px in WebKit: none differs from `RD-282`, no page is wider than its window, and none of the 247 requests for an image without a size has a `Referer` ([`all-images.txt`](checks/all-images.txt)).
- **Mutations repeated in the three engines,** each failing its rows in each engine: no division by the density; no `<picture>`; no maximum in the CSS; no maximum in `drawnSize`; `srcset` on the `<img>`, which the author's record names as not run.
- **Mutation in Chromium only:** the scheme condition removed, which survives as equivalent (reviewer-3).
- **Mutation read from the implementer's Chromium record:** the density always 2.
- **The JSDoc** of `markdown.ts` is internal, in a private package. Its rewritten item keeps each condition of the base's text, and its one wrong statement is in reviewer-1.
- **`verify`** passed on `80dbe9fa4`, with Chromium's jobs only.
- **Astro's data store** (#1276) was removed before each build, so no reading here comes from an earlier build's plugin.

## What wasn't read

- WebKit at 1440px and ratio 2, with the corrected probe.
- The plan's mutation of the `<source>`'s density: no record has a run of it. The row compares the whole `srcset`.
- Material's index pages, and the images that the plan leaves wider until #1267.
- The site's other row files that open a spec page. `verify` ran them in Chromium.
- The merges with `repo/spec-rows-1` and #1270, as the task says.
- **Baselines:** no proposal exists and none is owed. The pull request has no `record-baselines` label and changes nothing that a visual row draws, so the `baselines` pass wasn't launched.
