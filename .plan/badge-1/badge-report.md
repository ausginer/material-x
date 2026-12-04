# `mx-badge` — implementation report

**The implementer's report on [`repo:RD-98`](../decisions/RD-98.md) and its [plan](badge-plan.md),** on `material-x/badge-1`. The plan was read at `695aca64a`, and the branch merged `origin/main` at `60ced159e` before the work. The pull request and `verify`'s state on its head are in the closing message to the coordinator, and RD-98's status sentence names the pull request.

## What landed

| Path | What |
| --- | --- |
| `packages/material-x/src/badge/badge.ts`, `badge-like.ts`, `badge.tpl.html` | The element, its `label` attribute as a reflected property, the `large` state |
| `packages/material-x/src/badge/styles/tokens.ts`, `main.css.ts`, `main.styles.css` | `md.comp.badge`, without the duplicate composite `large.label-text.type`, and the styles |
| `packages/material-x/src/badge/badge.mdx`, `badge.stories.tsx` | The documentation page and its stories |
| `files.json`, `package.json`, `src/react.ts`, `preflight-restore.css` | The entry, its export (added in the review remediation), its JSX and CSS-property types, and the restore file's lists |
| `tests/badge/*.browser.test.ts`, `*.spec.browser.test.ts`, `*.visual.browser.test.ts` | B1 to B7, V1 and V2 |
| `tests/support/visual-contracts.node.ts` and its test, `tests/axe.browser.test.ts`, `tests/traits-baseline.browser.test.ts` and its snapshot | The `badge` contract, four axe rows, and `BadgeLike` |

**How the variant follows the text.** A `MutationObserver` on the host watches its child list and character data in its subtree, and sets `large` while the host's `textContent` holds more than white space. The constructor reads it once too, for an element that upgrades after its markup. `slotchange` alone isn't enough: a framework such as React changes a text node's data in place, which dispatches no `slotchange`, so `3` becoming `` would keep the large badge. Two B1 rows change a text node's data.

**How `label` replaces the text.** The shadow tree is the default slot and a `span.label`, which holds the label's text and is clipped to nothing, so that it is read and not painted. While `label` is set, the slot is `aria-hidden`. The slot has `display: inline`, because WebKit ignores `aria-hidden` on an element without a box, as `mx-icon`'s slot does.

**`corner.full`** is half of the variant's height: `--_shape-full` is `calc(var(--_size) / 2)`, or `large.size`'s half on the large badge, through the package's `createFullShapeFix`.

**Forced colors** draw a 1px `CanvasText` outline inset by its width, so the badge's size doesn't change.

## Witnesses

Each mutation was applied to the source, the badge's browser and spec rows ran in Chromium, and the source was restored. [Transcript](checks/witnesses.txt).

| Mutation | Rows that fail |
| --- | --- |
| The variant read once in the constructor: the observer removed | B1's six rows that need the large badge, and thirteen large-badge rows of B3 and B7 |
| The slot not hidden while `label` is set | B5, _should read its label in place of its text_ |
| The forced-colors outline removed | B6, both rows |
| `white-space: nowrap` removed from the large badge | B3, _should keep 999+ on one line in a narrow container that breaks words anywhere_ |

**The last witness needed a stronger row.** `999+` has no break opportunity, so without `nowrap` it stays on one line in any container, and the plan's row passed. The row's container now sets `overflow-wrap: anywhere`, an inherited property a page can set, and the mutation fails it.

**B5 in Chromium's own tree.** `toHaveAccessibleName` computes the name in page script. A [probe](probes/cdp-name.browser.test.ts) read the same four links from Chromium's accessibility tree through CDP, and the names agree: `Inbox 3`, `Inbox 3 unread`, `Inbox New notification`, and `Inbox` ([reading](checks/cdp-name.txt)). CDP keeps the space before an empty badge, which the probe trims.

**The limit of B5's rows.** The gate's name rows compute in page script in every engine, so no row reads an engine's own tree. The feature proof's [probe](../reviews/badge-1/b5-engine-names.ts) read Firefox's and WebKit's trees ([reading](../reviews/badge-1/checks/b5-engines.txt)). WebKit reads the hidden text beside the label when the slot has no box, so the slot's box is the mechanism that the gate holds for WebKit, in the row _should give its slot a box_.

## Review remediation

The [feature proof](../reviews/badge-1/feature-proof-claude.md) of `b967d8bcf` and the owner's reading of the proposed baselines. The branch merged `origin/main` at `0cb993339` first. Witnesses ran in Chromium on the final tree ([transcript](checks/review-witnesses.txt)).

| Finding | Fix | Witness |
| --- | --- | --- |
| reviewer-1: B3's width row fails in WebKit, `34.875` against `34.86279296875` | The row allows one layout unit, Firefox's 1/60px, the coarsest of the three engines, as `split-button.spec.browser.test.ts` does. An engine rounds the badge's width to its unit and gives the text range's width unrounded | The padding removed (M10) fails the row in Chromium and in WebKit. Unmutated, the spec file passes in WebKit |
| reviewer-2: B5's rows can't see WebKit's tree | The row _should give its slot a box_. The slot is a flex item of the host, so its `display: inline` computes to `block`, and the row expects any value but `contents`, not `inline` as `mx-icon`'s row does | The slot's `display` removed (M5) fails the row |
| reviewer-3: B3's `fontFamily` row passes without the badge's `font-family` | The five label-text rows render the badge in a container of `400 20px / 30px serif` with `letter-spacing: 2px`, which differ from each token | The large badge's `font-family` removed (M13) fails the `fontFamily` row. The observer removed (M1) now fails all five rows |
| reviewer-4: `package.json` has no `./badge/badge.js` export | The entry, where `build-lib` writes it, before `./button/button.js` | `build-prepare build-lib` leaves `package.json` unchanged |
| owner-1: the large badge's text sits high in V1 and V2 | The slot's line is trimmed with `text-box: trim-both cap alphabetic`, so the host centres the digits' cap height | Below |

**owner-1's cause.** The label's 16px line box centres Roboto's ascent and descent, not its digits. Each engine rounds them: Chromium gives an ascent of 10px and a descent of 3px and places the 13px content area 1px from the top, so the baseline is at 11px and the 8px digits have 3px above and 5px below. Firefox places them 4px and 4px, and WebKit 3.5px and 4.5px. The proposed Chromium baseline shows the 3 and 5 rows ([reading](checks/text-centre.txt), [probe](probes/ink-rows.py)).

**owner-1's fix.** Trimmed to the cap height and the alphabetic baseline, the slot's box is 4.08px to 4.10px from the top and from the bottom in the three engines, and a local Chromium render of V1 puts the digits' ink 4 rows from each edge. The badge's height, padding, line height and width are unchanged, and RD-98's and Material's measurements hold. `text-box` is in each engine of Baseline's core set: Chrome 133, Safari 18.2 and Firefox 154. The test engines' `CSS.supports` reports it in Firefox 159 and WebKit. A browser row holds the trim in every engine, as the plan's ruling on owner-1 gives it, and V1 and V2 hold the rendering.

**The trim's row.** _should trim its text's line to the cap height and centre it_, in `badge.browser.test.ts`, on a large badge with `3` and one with `999+`. The slot's height is less than its computed `font-size`, and the gaps from the badge's border box to the slot's box, above and below, differ by at most 1px. Each witness fails its own assertion for both badges ([transcript](checks/trim-witnesses.txt)):

| Mutation | Engine | Assertion that fails |
| --- | --- | --- |
| M14, the slot's `text-box` removed | Chromium, Firefox, WebKit | the slot shorter than its font size |
| `align-items: flex-start` on the host | Chromium | the gaps within 1px |

**Corrected 2026-12-04,** on recheck-1 of #492's recheck at `b6602c134` ([recheck](../reviews/badge-1/recheck-claude.md)). The fix's paragraph said _"No layout row can hold the centring, because the untrimmed slot fills the line box and is centred too."_ That reason describes only the untrimmed slot. Trimmed, the slot is shorter than its line and centred in the badge. Untrimmed, it is as tall as the badge, with no gap. So the slot's box tells the two apart.

## Deviations from the plan

- **`label` is also a property,** reflected through a `BadgeLike` trait, as every other attribute of the package is. The plan's table names the attribute and no property. The traits baseline has the new row.
- **B3's one-line row** sets `overflow-wrap: anywhere` on its container, as above.
- **Rows the plan doesn't list:** B1 rows for a text node's data changed in place and for text in a slotted element, and B5 rows for removing `label` and for the property.

## Size

Brotli bytes from `just size-reading`, on this branch with the badge's entry in `files.json`, and with only that line removed. No limit applies before the first release (`repo:RD-24`). Readings: [with](checks/size-with-badge.json), [without](checks/size-without-badge.json).

| Row                            | Without the badge | With it | Delta |
| ------------------------------ | ----------------- | ------- | ----- |
| `badge/badge`                  | —                 | 1258    | —     |
| `complete`                     | 39230             | 39515   | +285  |
| `divider/divider`, the control | 963               | 963     | 0     |

The control row was expected not to move, because nothing in the divider's graph changed, and it didn't. `complete` grows by less than the badge's own row, because the shared `@ydinjs/core` modules and the host styles are already in it.

## Verification

All in Chromium, on the worktree's state before the commit:

- the badge's browser and spec rows: 43 passed, and each witness fails its rows ([transcript](checks/witnesses.txt));
- the whole of material-x's `vitest run` (node, browser and spec projects): 88 files, 4760 passed and 4 skipped;
- the traits baseline was rewritten with `-u` for `mx-badge` and the new `BadgeLike` column, additions only;
- `just fmt`, `lint-fix`, `fmt` and `lint` on every changed `.ts` and `.tsx` file: clean. `oxlint` and ESLint have no configuration for the `.css` and `.html` files, which `fmt` formats;
- `just typecheck` in material-x: clean.

The visual rows ran nowhere locally: they run in CI's `chromium` job, and their baselines are recorded by the `record-baselines` workflow. Firefox and WebKit are CI's.

## Next

The pull request opens with `record-baselines` for V1 and V2. The feature proof reads B5 in Firefox and WebKit from CI. N2, the navigation bar (`repo:RD-99`), places the badge after this unit merges.
