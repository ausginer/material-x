# The component tiles' boxes and the playground's text field — implementation notes

**Written 2026-12-19 by the implementer, on `repo/site-tile-height-1`,** for #816 r1 and #824 r2, after merging `main` at `10b79f598` into the branch's records at `e0dac6ace`.

## What changed

- **#816:** `.tile` in `packages/site/src/styles/tile.styles.css` loses `display: grid`, `grid-template-rows`, `align-content` and `gap`. The host keeps `mx-link-card`'s own `display: flow-root`, and the native link fills it in both axes, so the card has its list item's box.
- **#824:** `.playground-instance > mx-text-field` joins the rule of the slider and the linear progress indicator in `packages/site/src/styles/components.styles.css`: `inline-size: 240px` and `max-inline-size: 100%`. The entry's markup and the page's code don't change.

## Rows

- `readTileLayout` in `packages/site/tests/support/tiles.ts` reads each list's cards (the native links) against their list items, the distances between adjacent columns and adjacent rows, and the names on more than one line.
- #816, in `CP6` of `tests/rows/components.node.test.ts` at 360px, 599px, 840px and 1280px, and in `HM8` of `tests/rows/home.node.test.ts` at 320px, 599px, 840px and 1280px: each card has its cell's box, and every distance is 12px. At 1280px on `/components/` the row also requires a name on two lines and a row of several columns.
- #824, beside `CC16`: at 360px and 1280px, the field's width, its area's content width and its label's place, filled and empty, typed _a_, typed _ann@example.com_, outlined and typed, outlined and empty, and filled and empty again. Each reading waits for the label's transitions. Another row reads that the field has no `style` in the built HTML and that the shown code has no `style` or `width`.

## Witnesses, Chromium

With both styles as they are on `main` at `10b79f598` and the rows in place, the eight #816 rows and the two #824 width rows fail, and the markup row passes. With this unit's styles, they and the rest of `CP6`, `HM8` and `CC16` pass.

#816 property 3: [`checks/card-contents.txt`](checks/card-contents.txt), by [its probe](probes/card-contents.ts.txt), reads the place and size of each tile's preview, name and status against its card on both builds, and they are identical.

## A case that the contract doesn't name

#824 property 1 says that the whole label is inside the field in each state. An outlined field's floating label, with typed text or focus, sits on the top of the outline, by Material 3's design, so its top is about 7px above the host's box. The row reads the label inside the field from side to side, which is the defect of the finding's _What happens_ and the reading of its evidence. No site style can put that label inside the box from top to bottom. The architect rules whether the property means the inline axis.
