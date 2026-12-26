# `mx-fab-menu` — implementation report

By the implementer, on the coordinator's task for #883, by the [plan](fab-menu-plan.md#the-third-step)'s third step. Steps 1 and 2 are at `74f0d9452`, and their commits say what they did.

## Step 3

**Status: implemented.** `main` is merged twice, without a conflict: at `cbde261ce`, with #1097, and at the end, with #1126 and #1128.

**The owner's three changes** are in `99cbbc533`, as `repo:RD-196` properties 5, 6, 11.2 and 11.4 have them. `useRevealedFocus` reveals an item at its layout place, and not where its motion draws it. The scroll to the item goes through `revealBox` in `core/utils/revealItem.ts`, which `revealItem` calls too.

**A defect that the spec file found,** repaired in `0f5b75551`. In Chromium, the close button drew no hover state layer. The package's ripple draws the layer while the host is hovered, and in Chromium a pointer over the open part, which is in the top layer, doesn't hover the host. The FAB menu's stylesheet now draws the layer from the close button's own hover. An item is a host of its own and wasn't affected.

**The rows** are the accessibility, spec and visual files and the entries in the package's sweeps. [`step-3-witnesses.txt`](checks/step-3-witnesses.txt) has each witness.

- **The spec file compares two kinds of value with the sets' own tokens:** the hovered and the pressed state layers, which the package names by hand. The rest goes through `effective`.
- **`first-paint`:** `anchor()` on the closed popover doesn't fail the row in WebKit, because the closed layer around the popover isn't displayed. `anchor()` on the layer fails it. So the rule that keeps the insets to the open popover isn't what the row holds today. It stays, as the plan's FM-D3 asks for it.
- **The closed visual frames** align the FABs at their start. In a flex row that stretches its items, the FAB menu's FAB is stretched, and so is an `mx-fab`.

**The documentation:** `fab-menu.mdx`, and the story _FAB with a Menu_. I opened the story in Chromium, Firefox and WebKit. In each, the menu is below the FAB, 4px from it, with its leading edge on the FAB's. A second press and `Escape` close it, and `aria-expanded` on the FAB's native button follows. It passes `aria-expanded` as a string, because React writes `true` on a custom element as an empty string.

**The site:** the page, its content entry and the tile. The tiles' rows read the first `.glyph` in a tile as its status glyph, and the FAB menu's prerendered close icon has that class and comes first. The reader now looks in the tile's name.

## Size

Brotli bytes, before the second merge of `main`:

| Row                                |  Size |
| ---------------------------------- | ----: |
| `fab-menu/fab-menu`                |  7679 |
| `fab-menu/fab-menu-item`           |  3927 |
| `complete`                         | 61351 |
| `complete` without the two entries | 59592 |

The two add 1759 to `complete`.

## Checks

In Chromium, unless a line says otherwise:

- after the second merge: `tests/fab-menu`, the tooltip's and the menu's files, and the sweeps `axe`, `reduced-motion`, `traits-baseline`, `package-entries`, `preflight-restore`, `hidden`, `private-properties` and `first-paint`, 1553 pass and 4 are skipped;
- before it: `default-keywords`, `forced-colors`, `useFocusVisible`, `ripple-wiring`, `focus-forwarding` and `useARIAReferences`, all pass;
- the scrolling rows pass in Firefox and in WebKit, and the FAB menu's `first-paint` rows in WebKit;
- the site's `components` rows: 223 of 224 pass, and the failing one, on the tiles, passes with its reader repaired;
- format, lint and typecheck pass on the changed files, in material-x and the site.

**The scan of `repo:RD-247`** has one finding: the listener that closes the FAB menu from its close button could be a `command` in the markup. It isn't a defect, and it stays.

**Not run:** the whole suites, the rows on the close icon in Firefox and WebKit, the site's other rows, `docs-build`, `docs-smoke` and a screen reader. The visual rows have no baselines yet. I looked at their frames in Chromium and deleted them.
