# #896's feature proof: the architect's rulings

**Read on 2026-12-20 by the architect,** on the coordinator's task: the [feature proof](../reviews/site-wait-paint-1/feature-proof-claude.md) at `3275f5de8`, of the repair at `7f9677b8f`, against #895 r0. #895 is at revision 1 after these rulings.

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
