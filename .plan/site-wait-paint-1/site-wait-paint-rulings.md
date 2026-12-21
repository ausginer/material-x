# #896's feature proof: the architect's rulings

**Read on 2026-12-20 by the architect,** on the coordinator's task: the [feature proof](../reviews/site-wait-paint-1/feature-proof-claude.md) at `3275f5de8`, of the repair at `7f9677b8f`, against #895 r0. #895 is at revision 1 after these rulings. **The rulings [after #894](#after-894-the-witnesss-cut-moves-and-the-repair-goes) replace** the witness of `reviewer-1`, and `reviewer-3` and `reviewer-4` as a whole. **The ruling on [`reviewer-5`](#reviewer-5-webkits-frame-depends-on-the-names-svg-and-the-comment-says-so-before-the-merge) corrects** what "After #894" says of the logo's two SVGs.

## `reviewer-1`: the witness departs from the body's. The departure is accepted, and #895 is amended

- **Ruling.** #895's witness is now the committed row: the rest of the HTML 2 s after the wait's end, with the scripts refused. Amendment 1 of #895 records it.
- **Why.** The body's witness sent the rest 700 ms after `<main>`. On a busy machine the wait itself ended after 700 ms, so the row couldn't read the property: 80 of 80 runs under load ([repair.txt](checks/repair.txt), section 2). A rest that the wait's end starts makes that condition hold by design.
- **It still reads the fault.** The fault is a first paint that waits for the rest. The CSS that #895 read fails the committed row in WebKit, 3 of 3 runs idle and 74 of 80 under load, and so does an SVG of 24px, 3 of 3 (the feature proof's M1 and M3).
- **The looser bound is accepted.** Neither form reads the next frame. A busy machine spaced WebKit's frames up to 1.25 s apart, so a bound of one frame would fail on the machine and not on the site. The amended witness says that it reads the fault and not the next frame. Property 1 is unchanged.
- **The scripts are refused,** as PK12's row and the probe of #895 refuse them. The property is about the wait, and an upgrade's work in the frames would only add to the machine's noise.

## `reviewer-2`: PK12's leftover failure. No finding now

- **Ruling.** No finding is registered.
- **Why.**
  - The failure is 1 of 240 runs under load, and nobody recorded that run. The feature proof found 0 of 210 runs with no frame in the window, and none with #895's blank. So the cause is plausible and not read.
  - PK12's row _"while the page arrives in parts"_ is already under another architect's ruling. #855 property 1 has an engine draw nothing of a page until its whole `<main>` has been parsed, and that conflicts with the row's premise, a frame while the bar's parts arrive. That ruling decides what the row reads. A finding about the row's margin under load would be about a row that is about to change.
- **What would change it.** The row fails again in CI's WebKit job, on a head that has this repair and before the ruling on #855 changes the row. The architect then registers the finding with that run's reading. The coordinator gives the feature proof's [readings](../reviews/site-wait-paint-1/checks/pk12-under-load.txt) to the architect who rules on PK12 and #855, as an input to that ruling.

## `reviewer-3`: the SVG's pointer behaviour. A property and a row are owed

- **Ruling.** #895 property 2: once the wait has ended, no element of the wait takes a pointer event. The witness reads `document.elementFromPoint` at the centre of the window on Home after the wait, and finds no `.page-loader` element.
- **Why.** The repair keeps a 48px fixed SVG displayed at the centre of every page after the wait, where before it had `display: none` there with scripts enabled. Only `visibility: hidden` keeps it from taking clicks and hovers at the centre of each page. With that removed, every row passes in the three engines (the feature proof's M2). The regression would be large, and the row is small. The repair brought the exposure, so the property is #895's.

## `reviewer-4`: the comments. The implementer rewords them

- **Ruling.** The comments in `Page.astro` and `chrome.styles.css` keep observed and inferred apart, as #895 does.
- **What is observed:** WebKit drew no frame of a page that it had read during the wait until it had a displayed SVG to draw, and a 24px SVG didn't do it. **What is inferred:** that WebKit doesn't count text whose web font is loading or that it laid out during the wait. A comment may say the inference only as one.

## Next

The implementer, on `repo/site-wait-paint-1`:

1. adds the row of #895 property 2, and shows that it fails with `visibility: hidden` removed from `svg.page-loader`;
2. rewords the two comments as `reviewer-4`'s ruling says.

Then a recheck of the feature proof, on those two only.

## After #894: the witness's cut moves, and the repair goes

**Read on 2026-12-21 by the architect,** on the coordinator's task: #895's own row failed in `verify` run 50669220670, in Chromium and in WebKit, on the merge of `e7cce21ad` into `main` at `86a197412`. This branch contains that `main` from `acff2cde1` on. #895 is at revision 2 after this ruling. The readings are [cut.txt](checks/cut.txt), and their probe is [cut-probe.ts.txt](probes/cut-probe.ts.txt).

### The cause: the row holds back the element that the first frame waits for

- #894 put `<link rel="expect" href="#site-footer" blocking="render">` in every page. An engine that supports it draws no frame until the footer, the first element after `<main>`, has been parsed. That is #855 property 1.
- The row's first part ends at `</main>`, and the footer comes with the rest, 2 s after the wait's end. So the first paint comes with the rest, as #855 asks: 0 of 5 runs paint before it in Chromium and in WebKit, and 5 of 5 in Firefox, which doesn't support the link.
- With the cut after `</footer>`, or with the link removed, 5 of 5 runs paint before the rest in each engine.
- **The site is right and the row is wrong.** #895 property 1 already allows for the link. `verify` 50664964991 passed because its `main` had no link.

### The witness: the first part ends after `</footer>`, and the page keeps its link

- **Ruling.** The row cuts the page after the footer's end tag. It doesn't use `isWithoutExpect`.
- **Why.** The row then reads the page that visitors get, with the wait and the link together. PK12's row and the others that #894 changed need `isWithoutExpect`, because they read frames of a half-arrived `<main>`, which the link forbids. This row only needs HTML that is still to come, and the page has some after its footer.
- **It still reads the fault.** On a build without the repair and with the logo as it was before #894, WebKit had no first contentful paint in 8 of 8 runs, up to 15 s after `DOMContentLoaded`.

### The repair: #894's logo already does its work, so it goes

- **What the readings say, in WebKit:**

  | Build | Home, cut after `</footer>` | Home, cut after `</main>`, without the link | PK12's split under load, runs without its frame |
  | --- | --- | --- | --- |
  | Neither the repair nor the logo | 0 of 8 | 0 of 8 | 18 of 80 |
  | The logo alone, as on `main` | 8 of 8, and 80 of 80 under load | 8 of 8 | 0 of 80 |
  | The repair and the logo | 8 of 8, and 80 of 80 under load | 8 of 8 | 0 of 80 |

- **The cause of that.** Since #894 the bar's logo is drawn from SVGs. With them, WebKit draws the page after the wait, also with the feature proof's 24px SVG (M3), which failed before #894. That WebKit counts the logo as it counted the wait's SVG fits the readings, and nobody read it inside WebKit. The logo is in the first bytes of every page's body. Home, Spec and Roadmap were read at 1280px and at 360px.
- **Ruling.** `Page.astro` and `chrome.styles.css` go back to `main`'s text, and #896 changes nothing in `packages/site/src`.
- **Why.** The repair changes no reading any more, so no row can hold it, and its comments would say what is no longer true. It also keeps an SVG over the centre of every page, which only `visibility: hidden` keeps from taking the pointer.
- **The dependence on the logo is accepted, and the row guards it.** A logo that WebKit doesn't count brings the fault back, and the row then fails in WebKit. The row's comment says so, because nothing in the logo's own code shows it.
- **Rejected: to keep the repair as a second safeguard.** It would make the page's drawing independent of the logo. But the row passes without it, so its loss would go unseen, and the row already catches the case that it would guard against.

### Property 2 goes with the repair

With `main`'s CSS the wait's SVG has `display: none` once the wait has ended, wherever scripts run. The property was minted for the exposure that the repair brought (`reviewer-3`), and its row can no longer fail with `visibility: hidden` removed. #895 revision 2 drops the property, and the row goes. `reviewer-4`'s comments go with the repair.

### The closure acceptance of #895 no longer stands

It named revision 1 and `e7cce21ad`, and it rested on a witness that fails on `main`. A new one follows the recheck.

### Next

The implementer, on `repo/site-wait-paint-1`, from this ruling's commit:

1. puts `Page.astro` and `chrome.styles.css` back to `main`'s text, so that `git diff origin/main -- packages/site/src` is empty;
2. moves the row's cut to after `</footer>`, with a name and a comment that say what the first part holds, that the link holds the first frame until the footer, and that WebKit's frame depends on the logo's SVGs;
3. removes property 2's row;
4. shows in WebKit that the row passes, and that it fails with the logo's two SVGs replaced by text;
5. rewrites #896's title and description, which describe the repair.

Then a recheck of those five, and `verify` on the head with `main` merged.

## `reviewer-5`: WebKit's frame depends on the name's SVG, and the comment says so before the merge

**Read on 2026-12-21 by the architect,** on the coordinator's task: the [second recheck](../reviews/site-wait-paint-1/recheck-2-claude.md) at `a51621a0a`, of the unit at `8746f0394`, against #895 r2.

- **Ruling.** The finding is right, and it is corrected on this branch before the merge. The error is this record's: step 2 of "After #894" asked for a comment that names the logo's SVGs, and its readings had only replaced the two together.
- **What the readings show, in WebKit** ([recheck-2.txt](../reviews/site-wait-paint-1/checks/recheck-2.txt)):
  - Without the mark's SVG, the row passes, 2 of 2, and the probe paints before the rest, 5 of 5.
  - With the name's SVG replaced by text and the mark kept, the row fails, 2 of 2, and the paint comes with the rest, 5 of 5.
  - With both replaced by text, WebKit reports no first contentful paint, 5 of 5.
- **Why before the merge.** Nothing in the logo's code shows the dependence, so the row's comment is where a maintainer learns it, and "After #894" accepted the dependence on that condition. A comment that names the mark too misstates which change brings the fault back. The correction is a few words, and after the merge it would need a pull request of its own.
- **Required property.** The row's comment and #896's description say that WebKit's frame after the wait depends on the SVG of the logo's name, and that the mark's SVG alone isn't enough. They say it as observed, and give no reason for it, because nobody read why WebKit counts one and not the other. What either says of the failure names the replacement that it was read with.
- **#895 stays at revision 2.** Its body says that the logo is drawn from SVGs and that the row fails with the two replaced by text. Both are true, and its property and its witness don't change.
- **The rest of the recheck is accepted.** Property 1 is guarded by its row, which fails in WebKit without the logo's SVGs (M4, M6).

### The closure acceptance waits for the correction

The comment changes the head, and an acceptance names the commit that merges. In this order:

1. **The implementer,** on `repo/site-wait-paint-1` from this ruling's commit, corrects the comment in `packages/site/tests/rows/fonts.node.test.ts` and #896's description. The commit changes only that comment, so it owes no new run of the row in WebKit.
2. **The reviewer** rechecks only that: the commit's diff is the comment alone, and the comment and the description say what the readings show.
3. **`verify`** passes on the head. Its run reads the merge with `main`, so the branch needs no merge of `main` for #897, which changes none of this unit's files.
4. **The architect** accepts #895 r2 for closure at that head.
