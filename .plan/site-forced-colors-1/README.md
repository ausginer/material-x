# The site in forced colours

The evidence for #1042, read 2026-12-23 at `ed738f7f7`, on a fresh build of the site, with each engine's emulation of forced colours. It repairs nothing.

[`forced-colors.ts`](probes/forced-colors.ts.txt) reads what the seed swatches and the status glyphs are drawn with, with forced colours on and off, in the light and in the dark scheme. It says how to run it.

| Reading | Build | Engine |
| --- | --- | --- |
| [`main-chromium.txt`](checks/main-chromium.txt) | `main`'s, where nothing is in progress | Chromium 158 |
| [`main-firefox.txt`](checks/main-firefox.txt) | The same | Firefox 159 |
| [`five-in-progress-chromium.txt`](checks/five-in-progress-chromium.txt) | The same source, with the roadmap below | Chromium 158 |

**The roadmap of the third reading** is `roadmap.json` and `roadmap-reading.json` as they were in the working tree of `repo/site-publish-1`, not yet committed there, given to the build through `SITE_ROADMAP`. Date pickers, time pickers, bottom sheets, side sheets and the carousel are in progress in it, and the FAB menu isn't started.

**What they say, with forced colours on:**

- each of the four swatches has the page's background, in Home's bar and in the popover, and only the chosen seed's tick is drawn;
- a glyph drawn as _available_ and then as _in progress_ differs in 0 of its 400 pixels. Each other pair of statuses differs in at least 64;
- with five components in progress, 35 of the map's 36 glyphs are the same ring.

With forced colours off, each swatch has its seed's colour, and _available_ and _in progress_ differ in at least 104 pixels.

**A trap for a test.** The legend's glyphs are at fractions of a pixel, so in a first form of the probe, which compared two glyphs of the legend, equal rings differed in about 200 pixels of 400. The probe compares one glyph, in one place, in each status.
