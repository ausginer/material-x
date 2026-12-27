# The still row of shapes on the site's Home

**Written 2026-12-23 by the architect,** for #1040, on `repo/site-shape-row-1`, from `origin/main` at `a387d1071`. The decision is [`repo:RD-237`](../decisions/RD-237.md).

## What a visitor sees

Six large coloured shapes between the recolour bar and _Why Material X._ on a desktop, and three under the heading on a phone. They take the page's colours, so a press on a seed, a variant or _Dark_ recolours them with the rest. They don't move and can't be pressed. Nothing else on the page changes its place.

## Readings

In Chromium only, with the row put into Home's empty room by a script. The build was the one of 2026-12-19 that the worktree held. It is older than the branch's base and drew fallback fonts, so its pictures aren't in the record. The room's size and place are the same in `main`'s styles. [Output](checks/readings.txt); probes: [`row.ts`](probes/row.ts.txt), [`weigh.ts`](probes/weigh.ts.txt).

- **The fit.** At 25 widths from 320px to 1920px, the row shows three to six whole shapes and cuts none, the page has no sideways scroll, and every section of Home has the place and height that it has with the empty room.
- **The least width matters.** With a least width of 88px under 600px, the row had four shapes of 89px at 412px, and three of 112px at 400px. With 100px, or a third of the room where that is less, it has three up to 455px.
- **The schemes.** In the 24 schemes, the six roles are six different colours in 23 and five in one, Coral's light _Tonal spot_. The contrast with the page is about 6:1 for the strong roles and 1.2:1 for the containers in light, and 11:1 and 2:1 in dark.
- **Recolouring.** A pick of Blue, and then of _Vibrant_, changed the shapes with the page.
- **Forced colours.** Without a rule for them, each shape got the page's background and the row was invisible. With `forced-color-adjust: none` it is drawn, on a light and on a dark page.
- **The cost.** Four shape files that Home doesn't load yet, the row's rules and its markup: about 6.7 KB, or 1.6 KB in Brotli, in files that Home already loads. No request, no script and no material-x change.

## The work

1. Home's page and styles get the row that `RD-237` describes. The six shapes and their roles are listed in one place. The comments that call the room empty or out of v1 say what is there now.
2. HM1's row for the empty room becomes the amended clause below, and HM12 and HM13 are new, in `home.node.test.ts`.
3. The pictures and a short report go into this directory.

**One form that meets the properties** is the probe's: a grid whose columns are filled automatically with a least width, one visible row, and the rest clipped. The implementer may choose another.

**Outside the unit:** motion, components on the shapes, any other section of Home, and any change to material-x.

## Rows

They run against the built site, as Home's other rows do.

| Row | Property |
| --- | --- |
| HM1, amended | In place of _"with the shape row's room empty and outside the accessibility tree"_: the shape row's room is outside the accessibility tree, and holds no text and nothing that takes focus. The rest of HM1 stays, its reading of the page that arrives in parts included |
| HM12 | **The row fits.** At 320px, 412px, 599px, 600px, 840px, 1280px and 1920px: the shapes that are drawn are whole, on one line, square and of one size, with `RD-237` property 2's gaps. They are three at 320px and 412px, six at 1280px and 1920px, and at least three at the others. No other shape is partly visible. The room is 112px high under 600px and 200px from there. With scripts disabled, the row at 1280px is the same |
| HM13 | **The row's colours.** In the light and the dark scheme, each shape has the value of its role in `RD-237` property 1, and its outline is its shape's. After a pick of another seed in the bar, each shape has the new scheme's value. In forced colours, in an engine that has them, no shape has the page's background |

**Witnesses,** each a mutation that fails its row:

- the least width of a shape removed, so that all six are on a phone's line (HM12);
- the clipping of the shapes that don't fit removed (HM12);
- one shape's role replaced by the default theme's value of it (HM13);
- the forced-colours rule removed (HM13);
- a word of text in the room (HM1).

HM10 covers sideways scroll and needs no change.

## The pictures for the owner

From a fresh build of the branch, with the site's own fonts, saved in `screenshots/`:

- Home's first screen at 1440x1000, in light and in dark. At a height of 900px the window's edge cuts the row;
- Home's first screen at 412x915, in light and in dark;
- at 1440x1000 in light after a pick of Blue and _Vibrant_, which shows what the bar does to the row.

The closing message names them, so that the coordinator can show them to the owner before the pull request merges.

## Order

The unit doesn't wait for S7 (`repo/site-publish-1`), and S7 doesn't wait for it. S7's P7 changes Home's size chart, so both can change `home.styles.css` and `home.node.test.ts`, in different places. Whichever merges second merges `main` into its branch first.

A feature proof accepts the unit. The implementer runs the rows in Chromium, one engine at a time, and CI runs the others.
