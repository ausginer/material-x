# Images on the spec pages at Material's size (#1266, #1275, `repo:RD-282`): recheck

**Files were read at:** `534df2fd8` (`repo/spec-image-sizes-1`, slot `i`), PR #1275. **Subject:** the change since `cfb31a731` alone, 9 files, which remediates the [feature proof](feature-proof-claude.md)'s reviewer-1 to reviewer-3.

**Governing records:** the [plan](../../spec-image-sizes-1/spec-image-sizes-plan.md)'s _Rulings on the feature proof_, and [`repo:RD-282`](../../decisions/RD-282.md) as amended on 2026-12-30. The coordinator's task says that the owner accepted on that day that the images which the plan names stay narrower than Material's until #1267, so they aren't a finding here.

**Verdict: accepted.** The three findings are closed. The recheck adds one tier C finding, on the plan's text, which doesn't hold the unit.

## The three findings

- **reviewer-1, closed.** The copy's 15 files of exactly 328, 676 or 1,024px, 14 on _Global writing_ and one on _FAB menu_, are drawn at their own width, as Material draws them at 1920px. No file of the copy is 502px wide. Of the site's built pages, only those two differ between `cfb31a731`'s `markdown.ts` and the head's, and only in those 15 images' `width` and `height`.
- **reviewer-2, closed.** `RD-282` _Why_ and [`copy-widths.txt`](../../spec-image-sizes-1/checks/copy-widths.txt) give the range 1,053 to 1,300px, which is the feature proof's reading.
- **reviewer-3, closed in the code.** The condition is gone, the fixture has an image without a size at a `javascript:` address, and a row finds its alt text with no `<picture>` or `<source>`. With the image's visitor left out, the row fails. The plan's reason is recheck-1.

`RD-282`'s status sentence for the amendment names #1275, in the form that `documentation.md` §6 gives.

## Finding

### The plan gives the visitors' order the wrong way round (recheck-1)

- **Tier:** C. The output is right, and the code's comment is right. The plan alone is wrong.
- **Current text:** _Approach_ says that an image at another address "is already its alt text when the paragraph is read". The ruling on reviewer-3 says that the image's visitor "has already replaced" it, so the case "can't reach" the condition.
- **Why it is a problem:** the opposite happens, as the implementer says. Satteri visits the paragraph first, and the paragraph's visitor still sees the `<img>` and wraps it in a `<picture>` whose `<source>` has the `javascript:` address. The image's visitor runs next, and its replacement of the same node wins, so the `<picture>` goes too. The order of the two visitors in the plugin's array changes neither the calls nor the output. A reader who trusts the plan would think that the paragraph's visitor never handles such an address.
- **The feature proof** says that the image's visitor "already replaces that image", which reads the same way. Its evidence was the built HTML, which doesn't show the order.
- **Evidence:** [`recheck-order.mjs.txt`](probes/recheck-order.mjs.txt) and its output in [`recheck.txt`](checks/recheck.txt).
- **Required property:** the plan's reason matches how the property holds. Removing the condition stands.

## What was read

- **Unmutated, in the three engines, locally:** `spec-rendering`, `spec-page`, `spec-files`, `highlight` and `descriptions`, the changed file and the others that read the spec pages or the fixture copy. Chromium: 188 passed. Firefox and WebKit: 187 passed and 1 skipped in each, on the Chromium run's builds.
- **Mutations repeated in the three engines,** with the rows of SP3 and SP6. Each fails its two rows in each engine: no density 1, as `cfb31a731`'s `markdown.ts`, and the image's visitor left out.
- **Mutation read from the implementer's Chromium record:** density 1 within 4px of a cell. The copy's widths agree with the pages that it names.
- **Every image of the copy on the built pages** in Chromium at 2560px: 2,327 images, none differs from `RD-282`. The 61 images of the two changed pages also at 1440 (ratio 2) and 360px in Chromium, and at 2560, 1440 (ratio 2) and 360px in Firefox and WebKit: none differs, and no page is wider than its window.
- **The two pages by eye,** in Chromium with the images loaded: _Global writing_ at 1920 and 1440px in the light scheme and at 360px in the dark one, and the end of _FAB menu_'s Accessibility tab at 1920px. The images' text is at Material's size, beside Material's own pages at 1920px. Nothing is cut or out of place.
- **`verify`** passes on `534df2fd8`, run [52798568905](https://github.com/ausginer/material-x/actions/runs/52798568905), with Chromium's jobs only.
- **Astro's data store** was removed before the build of each reading. The source was restored after each mutation, and SP3 and SP6 then passed again in the three engines.

## What wasn't read

- The 9 images that stay narrower and the ones that stay wider, against Material. The recheck takes the plan's list.
- The feature proof's other mutations, whose mechanisms this change doesn't touch.
- The other pages' images outside Chromium at 2560px. Their HTML is the same as before the change.
- The site's other row files, which `verify` ran in Chromium.
- **Baselines:** no proposal exists and none is owed, as in the feature proof, so the `baselines` pass wasn't launched.

## Recheck after the merge of `main`

**Files were read at:** `0f936a645`, on 2026-12-30, in slot `e`. **Subject:** the merge of `main` (`0f274efd5`) and the two addresses that the plan's [_Closure_](../../spec-image-sizes-1/spec-image-sizes-plan.md#the-closure-2026-12-30) asks for. The unit was accepted at `782fceaea`.

**Verdict: the acceptance stands, and closing waits for `verify` on this head.** It ran when this was written ([run 52833297430](https://github.com/ausginer/material-x/actions/runs/52833297430)), with Chromium's jobs only. One tier C finding, on the plan's reason, doesn't hold the unit.

- **The commits after `534df2fd8`** change only records, merge `main` without a conflict, and change the two lines. The unit's diff against `main` has the same lines as before the merge, apart from those two.
- **Both lines** open `material-x/spec/${address}/`, as the file's other rows do. No other line of the site's source or tests opens a spec page at its old address. `old-addresses.ts` and `old-sitemap.xml` list the old ones for the redirects.
- **`spec-rendering.node.test.ts`, unmutated:** 25 passed in each of Chromium, Firefox and WebKit. `data-store.json` was deleted before the build, and Firefox and WebKit ran on the Chromium run's builds.

### The two rows also pass with the old addresses (recheck-2)

- **Tier:** C. The change is right, and only the plan's reason says more than happens.
- **Current text:** _Why it matters_ says that both rows "would open a redirect in place of the page that they read".
- **What happens:** the redirect goes on to the new page, and the rows read that page. With the two old addresses put back, the rows of SP6 pass in the three engines, 9 of 9 in each.
- **Why it is a problem:** a reader would take the two rows as a check of their address, and they aren't one. An address that is missed in the same way fails no row here.
- **Required property:** the plan says that the new address spares the rows the redirect, and not that they fail without it.

The output is at the end of [`recheck.txt`](checks/recheck.txt).

**Not run here:** the unit's other mutations, whose mechanisms neither the merge nor the two lines touch, and the site's other files, which `verify` runs in Chromium. No baselines proposal is owed, as before.
