# The repair of Home's rows of SR2 and PL-3

**Written 2026-12-19 by the implementer, in slot l, on `repo/home-upgrade-rows-1` from `cce2f3982`,** on the coordinator's task for #863 r4. `repo:RD-139` is read at `7b788707483d2fb81fd03d643b34eac5ab1a9dba`. The cause is the [reading](home-upgrade-rows-reading.md)'s, and this repair follows its recommendation.

## What changed

- **`compareWithUpgraded`** in `packages/site/tests/support/snapshot.ts` opens the upgraded page once in the row's window, reads the page's height (`scrollHeight`) and closes it. Each pair then opens both pages in a window of the row's width and that height, and takes an image of the window instead of a full-page image. Neither page is higher than its window, so the reading's two drawings don't arise. Each row still reads the animations, the boxes and the images, and an image difference still counts only when a second pair repeats it.
- **`compareImages`** counts each pixel that differs, except a pixel that `antialiased` from `@blazediff/core` finds on an edge in either image and that differs by at most `ANTIALIASED_CEILING`, 32 levels of a channel. That passes the switch's outline at 412px and 599px. A changed colour of an area, or of a line two pixels wide, such as the switch's track outline, changes pixels that aren't on such an edge, and those count at any difference (`repo:RD-89`'s reason). `compareImages` now takes two images of one size, which window images are.
- **SR2's comment** in `packages/site/tests/rows/home.node.test.ts` no longer says that the top app bar's button is drawn in two ways over a page that scrolls. SR2 still hides the chrome, because the chrome is G5's and PL-3's.
- **`@blazediff/core` 2.0.3** is a devDependency of `@ydinjs/site`. `@vitest/browser` keeps its own 1.10.0.

**Why 32.** In 50 pairs under load in a window that holds the page ([`checks/aa-margin.txt`](checks/aa-margin.txt), made by [`probes/aa-margin.ts.txt`](probes/aa-margin.ts.txt)), the only pixels that differ are the switch's 35, each on an edge, by up to 16 levels. No other pixel differs. 32 is twice that. A larger ceiling passes more of a recoloured edge, such as one between an area and the background, about 14 levels apart in the reading's samples.

**The cost.** Each comparison opens one more page than before. Alone, each of Home's 10 rows took 1.5 to 2.1 s.

## Property 1

[`checks/upgrade-repeats.txt`](checks/upgrade-repeats.txt) has each run, its load averages and each failure, made by [`probes/repeat.sh.txt`](probes/repeat.sh.txt) under the reading's [`probes/load.sh.txt`](probes/load.sh.txt), with [`probes/nobuild.config.ts.txt`](probes/nobuild.config.ts.txt). The runs read one build of the repaired head. Before the repair, `cce2f3982`'s `snapshot.ts` and `home.node.test.ts` replaced the repaired files in the working tree. The site's sources are the same in both.

- **With one loop of the load,** as the property names it: before the repair, 2 of 20 runs failed, at a 1-minute load of 29 to 38, each on an image of `mx-connected-button-group #0`, in some with `mx-switch #0`. After it, 20 of 20 runs passed, at 18 to 39.
- **With two loops at once,** which ran first: before the repair, 5 of 20 runs failed. Four were image differences of the same elements, and one had two rows time out at 30 s at a load of 61 to 91. After it, 19 of 20 runs passed, and no row read a difference. Run 2 had two rows time out at 30 s, at a load of 73.

The timeouts come from the load and not from the images. The repair adds one page to each comparison, so a row needs more time than before under the same load. Both instruments timed out once the load was over 60 on 12 cores.

## Property 2

The record of the cause is the reading: the images differ, on `mx-top-app-bar #0` with `mx-link-button #2 a #0`, and on `mx-connected-button-group #0` with `mx-switch #0`, because Chromium draws those parts in two ways at different moments on a page that is higher than its window. The window that holds the page removes both. Every image failure of the runs above is of the second kind.

## Property 3

[`checks/mutations.txt`](checks/mutations.txt): with each style below, on the repaired head, each of the 10 rows of SR2 of `/` and PL-3 of `/` fails, at each of its widths, off and held, without load. The style is added to each page as a row's own style is, by a scratch line in `openState` that was removed after the runs. `label.dark > mx-switch` is Home's recolour bar's switch.

1. **A move once the elements are defined:** `label.dark > mx-switch:defined { translate: 1px 0; }`. Each row reads `mx-switch #0` in its boxes and its images.
2. **A colour only before the elements are defined:** `label.dark > mx-switch:not(:defined) { background-color: var(--md-sys-color-surface-container-high); }`, a track one tone away from its own `surface-container-highest`. Each row reads `mx-switch #0` in its images.
3. **An outline's colour only before the elements are defined:** `label.dark > mx-switch:not(:defined) { box-shadow: inset 0 0 0 2px var(--md-sys-color-outline-variant); }`, the track's outline in `outline-variant` in place of `outline`. Each row reads `mx-switch #0` in its images.

## Other rows

The site's whole rows project, 628 rows in Chromium, passed once on the repaired head at a load of 8 to 20: the other rows of this kind, Get started's SR2, `/components/`'s PL-3, the roadmap's RM10, the spec page's and the fixture's, included. Firefox and WebKit weren't run here. CI runs them.

## For the architect

- **The second pair stays.** The reading leaves it to the repair. It costs a pair only when an image differs.
- **Timeouts under a load over 60.** Not a case #863 names. Both instruments timed out there, and the repaired one takes one page more per comparison. The 30 s timeout is the rows project's default, and this repair doesn't change it.
