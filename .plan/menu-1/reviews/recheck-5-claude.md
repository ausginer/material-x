# `mx-menu`, `mx-menu-item` and the select's popup on `mx-menu` — fifth recheck

**Rechecked 2026-12-02 by the reviewer, in slot e, on `material-x/menu-1`,** for #429, requested by the coordinator.

- **Files read at `a30a7f8b2`,** detached. Since the [fourth recheck](recheck-4-claude.md) at `eed3edbc4`, the source changes are `menu.mdx` and the menu's `tokens.ts` and `main.styles.css`. The test changes are `menu.spec.browser.test.ts` and `select.spec.browser.test.ts`.
- **The subject:** the container's block padding (`673d69616`, merged as `1c2ac789b`) and a divider's space (`ee5c95d8d`, `a30a7f8b2`).
- **The contract:**
  - #414 r4 Q3 (a), read with #446's finding tool at `14d39463f`, because the tool at `main` refuses #414;
  - [`repo:RD-91`](../../decisions/RD-91.md)'s second and third amendments to property 10, and its Q2 (b);
  - the [plan](../menu-plan.md)'s two rulings of 2026-12-02 (`f4c4d7b75`, `dd9f5cd13`, `6f6f7fdd1`).

## Verdict

**Both changes meet their contract in Chromium, Firefox and WebKit. There is no new finding.**

- **The block padding:** the container is padded 2px at each block edge. Six rows read it: the menu's in each colour style, and the select's in each variant and colour style. Each states `repo:RD-86` property 2's provenance.
- **A divider's space:** the line is 2px from the item above and from the item below, and 12px from each inline edge of the container. Four rows read the boxes that the browser lays out.
- **Each mutation fails its rows in each engine,** and the block-side and inline-side mutations each fail only their own rows.
- **The divider's thickness and colour don't change.** In each engine the divider in a menu has the same 1px block size, background colour, clip and padding as one outside a menu. Only its margin differs.

**One WebKit failure that I couldn't reproduce, and not a finding.** In WebKit, the first run of m5-block-end also failed the divider row _should space the line from the item above_. That mutation removes only the container's bottom padding. The failure didn't come back in 10 more runs of that mutation or in 4 unmutated runs, and its assertion text wasn't kept. CI's `webkit` job passed the row at `a30a7f8b2`. If a later run fails that row, it is a finding.

**`verify` 46940381039 at `a30a7f8b2`:**

- **`webkit`:** passes. The affected files pass: `menu.spec` 52, `select.spec` 173, `divider.spec` 58, `menu.browser` 44, `menu-a11y` 8 (4 skipped), `select.browser` 111 (3 skipped) and `divider.browser` 22 (8 skipped).
- **`chromium`:** fails on the four visual rows only. Those are `menu.visual`'s standard and vibrant rows and `select.visual`'s two open-menu rows. They are expected under `record-baselines`: the menu is 12px shorter, and #434's baselines are stale, as the coordinator says. Every other row passes, the affected files included (6665 passed, 2 expected fail, 14 skipped).
- **`firefox`:** in progress when this was written, so its result is pending.

## Contract

| Requirement | Where | Read |
| --- | --- | --- |
| Block padding 2 at each block edge, a literal (#414 r4 Q3 (a), `RD-91` P10) | `tokens.ts` `menu.container.padding.block: '2px'`; `:host { padding: var(--_menu-container-padding-block) 0 }` | met |
| Its row states RD-86 P2 provenance, source the record that chose it | `BLOCK_PADDING` in both spec files: source `RD-91` P10 and the plan's ruling on the redline, reviewed 2026-12-02, reason no `md.comp.menus` token | met |
| A divider: 2 above and below, 12 from each inline edge (`RD-91` P10, Q2 (b)) | `::slotted(mx-divider) { margin: var(--_menu-divider-space-block) var(--_menu-divider-space-inline) }`, tokens `2px`, `12px` | met |
| Its rows state the provenance, naming `MenuDefaults.HorizontalDividerPadding` at androidx `f0a98e9b06ae` | `DIVIDER_SPACE` in `menu.spec` | met |
| The divider's own tokens, thickness and colour, don't change (plan, Q2 ruling 1) | probe, three engines | met |
| One colour style for the divider's rows (plan, Q2 ruling 2) | `mx-menu divider contract`, standard | met |
| `menu.mdx` states 2px (plan, redline ruling 2) | Deltas | met |
| `RD-91`'s amendments name #429 | status paragraphs | met |

**The sources, read again:**

- **androidx `MenuDefaults.kt` at `f0a98e9b06ae6b026f88d7a2aa377f6935c6873d`,** read with `gh api`, declares `HorizontalDividerPadding: PaddingValues = PaddingValues(horizontal = 12.dp, vertical = 2.dp)`. Its documentation says it is the padding for a `HorizontalDivider` in a menu group.
- **The same file supports `RD-91`'s note** that the expressive group adds no inline padding: `DropdownMenuGroupContentPadding` is `PaddingValues(horizontal = 0.dp, vertical = …)`.
- **The store** (`packages/tproc/tokens/sets/md.comp.menus*.json`) has no menus token for a divider. It has no block padding for the vertical menu's container either; `group.padding` is the group's, as #414's evidence says. So the rows' `reason` holds.

## Evidence

**The script** is [`checks/recheck-5-mutations.py`](../checks/recheck-5-mutations.py). It runs `menu.spec` and `select.spec`, one engine at a time with nothing else running. The results are in [`checks/recheck-5-mutations.txt`](../checks/recheck-5-mutations.txt).

### Mutations repeated in the three engines

All of them. Layout rounding is a mechanism that engines implement differently, so each mutation ran in each engine. They include the implementers' two witnesses (m5-block-8 and m5-divider-none), so none is read only from the implementers' records.

| Id | Mechanism changed | Rows that fail, in Chromium, Firefox and WebKit |
| --- | --- | --- |
| unmutated | none | none: 225 of 225 pass |
| m5-block-8 | `menu.container.padding.block` `8px` | the 6 block padding rows |
| m5-block-end | the container's `padding-block-end` 0 | the 6 block padding rows, and once in WebKit _the line from the item above_ (see the verdict) |
| m5-divider-none | both divider tokens removed | the 4 divider rows |
| m5-divider-block | `menu.divider.space.block` `0px` | _from the item above_, _from the item below_ |
| m5-divider-inline | `menu.divider.space.inline` `0px` | _from the container's start_, _from the container's end_ |
| m5-divider-below | the divider's bottom margin 0 | _from the item below_ |
| m5-divider-end | the divider's right margin 0 | _from the container's end_ |

**The probe** is [`checks/recheck-5-probe.browser.test.ts.txt`](../checks/recheck-5-probe.browser.test.ts.txt), run from `tests/menu/` and then removed. Its output is in [`checks/recheck-5-probe.txt`](../checks/recheck-5-probe.txt).

- **In each engine, the divider in a menu and the one outside it agree:** height 1, `block-size` `1px`, background `rgb(194, 202, 178)`, `background-clip: content-box`, and inline padding 0. The menu's divider has margins of `2px 12px 2px 12px`.
- **The line is 24px shorter than the menu:** 40.14 against 64.14 in Chromium and WebKit, and 40.13 against 64.13 in Firefox.

**Unmutated in Chromium:** `tests/menu`, `tests/select` and `tests/divider` give 10 files, with 510 passed and 1 skipped.

## Not covered

- **Visual rows,** which are CI's, and the new baselines, which the owner records.
- **A divider with its own inset (`start` or `middle`) in a menu.** It takes the menu's 12px margin and its own 16px padding together. The contract doesn't speak to the inset, and no row draws one.
- **A divider among a select's options.** `::slotted` matches through the select's composing slot, by `RD-91` property 7.5, so the divider would take the same space. The select documents no divider.
- **The redline's 4px between the container's inline edges and the items, and its 2px between items.** The plan leaves them unruled, as a possible finding of their own if the owner wants them.

## Next

- **Acceptance** waits on `verify` 46940381039's `firefox` job, and on the owner's recording of the visual baselines.
