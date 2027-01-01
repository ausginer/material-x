# One swatch is an Astro component: what was built and read

The implementation of the [plan of the swatch](swatch-plan.md) and [`repo:RD-285`](../decisions/RD-285.md) properties 1 to 3 and 7, for #1265 and #1279, on `repo/site-own-elements-1` with `main` at `123f97c75`.

## What was built

- **`Swatch.astro`,** in `packages/site/src/picker/`, with `swatch.styles.css` beside it. `ThemeControls.astro` writes each swatch through it, in the popover and in Home's bar.
- **No trace of `site-seeds`.** The sources, the rows' selectors, `tests/support/snapshot.ts`, `package.json` and the lockfile went back to `main`'s form first. No script changed after that, except that `picker.ts` takes the new sheet.
- **Three rows:** #1279's, SW-2 beside PK2 and SW-3 beside PK12's early press. SW-2 and SW-3 passed on `main`'s form before `Swatch.astro` was written.

## What the plan left open

- **The swatch gets `color`, and every other attribute goes to the radio.** So the list writes the radio's name, its value, its `aria-label`, whether it is chosen and the `data-` attributes that `controls.ts` reads, and the swatch names none of the last.
- **`autocomplete="off"` stays in the list,** with its comment. Its reason is the page's theme, which the swatch doesn't know.
- **The swatch's sheet comes before the controls' sheet,** on Home and in the picker's module. No element has rules of both, so the order changes nothing today.
- **The custom property of the color is `--swatch-color`.** It was `--seed`, and the swatch knows no seed. Three comments of the sheet spoke of the seeds and now state what the swatch needs: a color with at least 3:1 to the white check.

## The two readings

- **The HTML** ([output](checks/swatch-html.txt)): beside the hashes of file names, only the name of that custom property differs, in each swatch.
- **The look** ([output](checks/swatch-look.txt)): the 28 pictures are equal, byte for byte, in Chromium.

## The rows

- **The site's whole suite in Chromium:** 1361 pass and 1 fails. That is FN3's limit of 1 s for Home's first text with scripts off, under a load average of 25 to 36. FN3 then ran three times on this build and three times on the build before the unit. In each of the two, one run failed, on another page, and two passed.
- **WebKit:** PK10, SW-2 and SW-3 pass. PK10 has the focus ring after an arrow key, which only WebKit draws by the list's note.
- **The mutations** ([output](checks/swatch-mutations.txt)): each fails its own row. SW-3's mutation fails that row alone.

**SW-3 needs the snapshot.** On a build without it, the row fails on the code as it is. The suite's build and the deployed one have the snapshot.

## The answer to the feature proof

**swatch-1 is accepted and repaired, in comments alone.** The condition on `color` in `Swatch.astro` now also asks that the line, which the sheet mixes from the color, has at least 3:1 with `surface-container-high` in both schemes. The comment on the line in `swatch.styles.css` points to that condition. The seeds of each project meet it, by the row that reads their lines. No check at run time was added: the colors are written in the source, and that row reads them.

## Not checked

- Firefox, and the look in WebKit, which the feature proof reads.
- A screen reader, and Safari itself.
