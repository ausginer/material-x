# Why Home's rows of SR2 and PL-3 fail under load in Chromium

**Read 2026-12-19 by the architect, in slot l, on `repo/home-upgrade-rows-1` from `origin/main` at `7b788707483d2fb81fd03d643b34eac5ab1a9dba`,** on the coordinator's task for #863 r3. The finding names [`repo:RD-139`](../decisions/RD-139.md) property 4, read at that commit. This reading answers the finding's _Not read_ on the cause and records what follows. It changes no source and no row.

## What was run

- **The build.** One run of the rows project in Chromium, filtered to the rows of PL-3 and SR2 of `/`, built `packages/site/dist` from that commit, and its 10 rows passed. Every probe read that build.
- **[`upgrade-diff.ts.txt`](probes/upgrade-diff.ts.txt)** opens the two pages of a pair as `compareWithUpgraded` does, reads their animations, boxes and images as it does, and keeps each pair whose images differ, with the pixels that differ, the computed styles of the hosts and their roots, and a second image of each page 1.5 s later. With `tall`, each page is in a window as high as the upgraded page at its width, and the image is of the window.
- **[`settle-sequence.ts.txt`](probes/settle-sequence.ts.txt)** opens one page in one state and takes it six times without a pause, then once after 2 s: a full-page image, an image of the window, and the boxes. Each early take is compared with the last.
- **The load.** Other slots ran their suites on the machine throughout. From 15:41 to 16:20, [`load.sh.txt`](probes/load.sh.txt) also ran the site's whole rows project in Chromium 7 times in a row, without its build ([`nobuild.config.ts.txt`](probes/nobuild.config.ts.txt)). Each line of the readings has the 1-, 5- and 15-minute load averages, from 10 to 45 on 12 cores.
- **The readings:** [`checks/upgrade-pairs.txt`](checks/upgrade-pairs.txt) (A to E, 324 pairs), [`checks/one-page-sequences.txt`](checks/one-page-sequences.txt) (F to Q, 220 pages) and [`checks/switch-parts.txt`](checks/switch-parts.txt). Sections E, M and N ran a scratch copy of a probe whose browser was launched with `--disable-gpu-rasterization` or `--disable-gpu`.

## The cause

**The rows fail because Chromium draws two parts of Home in two ways at different moments, on one page whose boxes, styles and animations don't change.** It does so in each state, the upgraded page included. The rows take the two pages of a pair at different moments, so a pair can catch the two drawings. Neither drawing is a difference between Home before its upgrade and Home after it, and both need a page that is higher than its window.

1. **The outline of the top app bar's GitHub button,** `mx-top-app-bar #0` and `mx-link-button #2 a #0`, which a window from 840px wide displays. Chromium draws the button's rounded outline in two ways: 72 pixels at its corners differ by 1 or 2 levels a channel. In a window 900px high, the drawing changed between the takes of every one of 160 pages, off, held and on (F to N). On 107 of them, only the takes of the first 2 s differ from the last, and on some it changes back later (F page 10, H page 4). In a window that holds the page, it didn't change on any of 45 pages (O to Q) and differed in no pair (B, D, E).
2. **Home's recolour bar,** `mx-connected-button-group #0` and `mx-switch #0`. In some full-page images, Chromium draws each label of the group about 1px wider, so the segments, the switch and its label _Dark_ stand 1 to 3px to the right of where the page lays them out, and up to 1,878 pixels differ by up to 170 levels. A later full-page image of the same page draws them in place. Boxes read at the same moment are those of the upgraded page. Of 160 pages in a window 900px high, 22 had such a full-page image and none had such an image of the window (F to N). The latest came 7.4 s after the moment that a row would take the page (L page 6).

**Why only under load.** Each pair opens the page in its state, which waits for its fonts, and the upgraded page, which waits for its elements, its fonts, the end of its animations and two frames. Under load, Chromium changes its drawing later and at less predictable moments, so the two pages of a pair are taken in different drawings more often. In C, the rows' own geometry, no pair of the first 30 differed at a 1-minute load of 22 to 24, and 12 of the next 50 differed at 27 to 45. #864's feature proof saw no failure alone at 2 to 13. Every difference in A, B and C was of one of the two kinds above. The rows' second pair is two new pages, taken in the same way, so it can catch the two drawings again. In each of the 19 pairs that differed in A to C, one of the two pages had changed its drawing 1.5 s later.

**The failure at 412px on `174ec594e`.** Its output wasn't kept. In C, PL-3 of `/` at 412px, off, differed twice, on `mx-connected-button-group #0`, so that width has the second kind.

## What a window that holds the page shows instead

In D, each page is in a window as high as the upgraded page: 9148px at 412px, 7246px at 599px, 7005px at 800px and 4899px at 1280px. Neither kind above differs in any of 80 pairs. Two other differences show, which the full-page image doesn't show at those widths, and which don't change during a page's life:

- **`mx-switch #0` at 412px and 599px,** off and held, in each of the 32 pairs: 35 pixels on the lower curves of the track's outline, by up to 16 levels. The switch's parts have the same boxes and the same computed styles before and after the upgrade ([`checks/switch-parts.txt`](checks/switch-parts.txt)), at a fractional offset (y 1246.156). Chromium antialiases one outline in two ways in the two documents.
- **`mx-link-card #5` at 800px,** held, in 2 of 16 pairs: 42 pixels at its corners, by up to 4 levels.

Launching Chromium with `--disable-gpu-rasterization` or with `--disable-gpu` changes none of these readings (E, M and N).

## What follows

**The fault is in the rows' image reading, and not in Home.** For the elements that failed, `repo:RD-139` property 4 holds: their boxes, styles and animations are the upgraded page's, and their drawing changes on one page by itself. The repair is to `compareWithUpgraded` in `packages/site/tests/support/snapshot.ts`, which every row of that kind shares: Get started's SR2, the roadmap's RM10 and `/components/`'s PL-3 too.

**No decision is needed.** #863's properties bound the repair, and choosing how the instrument takes and compares its images is the implementer's work within them. One witness is added to the finding's property 3: the colour of an outline that changes only before the elements are defined fails the same rows. A repair that passes the switch's outline at 412px and 599px must tell an antialiased edge from a changed outline. [`repo:RD-89`](../decisions/RD-89.md) records that a comparison that leaves out antialiased pixels passes a changed colour of a line one pixel wide.

**The architect recommends this repair:**

1. **Take each image of a pair in a window that holds the page at the row's width,** and take the window, so that the page doesn't scroll and nothing is drawn beyond the window. That removes both kinds of failure: none in 80 pairs of D and 36 of B, and none in 45 pages of O to Q.
2. **Compare the images so that an unchanged edge that the engine antialiases otherwise passes, and a changed colour fails,** whether of an area or of an outline. An example is to leave out a pixel that a test such as pixelmatch's finds antialiased in either image only when it differs by no more than a ceiling above the 16 levels of the switch's outline. A pixel that isn't on such an edge counts at any difference.

**Rejected:**

- **Waiting until consecutive images agree:** in J and K, up to five takes over 2 s agreed before the top app bar's drawing changed, and in F and H it changed back after it had changed.
- **A tolerance for every pixel:** the levels that it would have to pass are more than many changes of tone, such as that between the page's background and the recolour bar's surface, about 14 levels a channel in A's samples.
- **Leaving out every antialiased pixel:** `repo:RD-89`'s reason, above.
- **Chromium's raster switches:** they change no reading (E, M and N).
- **Hiding the top app bar in PL-3, as SR2 does:** PL-3 is the witness of the chrome under `repo:RD-139` property 4, and the recolour bar's drawing would still fail.

**Not ruled.** Whether the rows keep their second pair, which these drawings didn't filter, is the repair's, as long as #863's properties hold. Firefox and WebKit weren't read.

## Next

An implementer repairs `compareWithUpgraded` against #863's revision after this reading's amendment, and the record of the repair cites this reading for property 2. The evidence merges with the repair if the repair takes this branch, and by a pull request of its own otherwise.
