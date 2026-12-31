# The examples, the links and one control of the site's component pages: report

**Written 2026-12-24 by the implementer, on `repo/site-component-examples-1`,** for [#1086](https://github.com/ausginer/material-x/issues/1086) revision 1, by the [plan](site-component-examples-plan.md), and for [#1088](https://github.com/ausginer/material-x/issues/1088) revision 0. The issues have the properties. Q1 of #1086 is implemented as the plan's choice (a).

## What changed

- **#1088:** the element that sets an instance's direction or writing mode has a smallest block size of 56px, the closed FAB's.
- **Menus:** the select in the tile has _Fruit_ in its `label` slot.
- **Snackbar:** the tile draws a closed `mx-snackbar`, which the site's CSS puts in the tile's flow and shows through the `impl` part.
- **Cards and Dialogs:** the preview resets the tile's three `--md-card-*` values. The dialog's text is _It will be deleted._, which is one line in the narrowest column.
- **Previous and next:** two equal columns at every width, with the title at Material's title medium size under 600px.
- **Switch, Radio button and Sliders:** no control for `error`, and a note named _Invalid_. Its icon is `flag`, because the site's icon font has no `error`.

## Rows

All in `packages/site/tests/rows/components.node.test.ts`. Their names have the issue's number, or stand under _"#1086: the examples in the tiles"_.

| State of the source | Result in Chromium |
| --- | --- |
| Before the repairs | The rows of the label, the snackbar at 360px and 1280px, the cards, the links at 360px, the controls and #1088 fail. The row of the links at 599px passes, because two columns of 200px fit there |
| Without the rule that shows the closed snackbar | The snackbar's rows fail: it isn't visible |
| Without the reset of the tile's card values | The cards' row fails |
| Two columns without the smaller title | The links' row fails at 360px, on the page whose previous link is _All components_ |
| As committed | The whole file and `home.node.test.ts` pass, 317 rows |

The rows of #1086 and #1088, CP6's and the existing rows of #853 also pass in Firefox and in WebKit.

In the third mutation, the row fails on the equal widths and not on the title's place: the drawn card grows past its column to hold the word.

## Readings

[The readings](checks/implemented.txt) ([probe](probes/implemented.ts.txt)) are of the built site in Chromium, Firefox and WebKit, one at a time.

- **The four tiles** are whole at ten widths from 320px to 1600px, and at 360px and 1280px also in the light scheme, with scripts disabled and with forced colors ([pictures](pictures/implemented-tiles.png)). WebKit's readings with forced colors have the usual colors, so they say nothing about forced colors there.
- **Previous and next** are in one row on the 28 pages at each of seven widths, 80px to 104px high at 360px ([pictures](pictures/implemented-links-360.png)). At 320px, three pages scroll sideways in Chromium and Firefox, as they did before (the plan's [reading](checks/neighbours.txt)), and two in WebKit.

## Not read

- A phone, and Safari itself.
- A screen reader.
- The dialog's earlier, longer text with the repaired padding: the plan's [reading](checks/tiles.txt) has it, cut from 600px.
