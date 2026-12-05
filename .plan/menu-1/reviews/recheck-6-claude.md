# `mx-menu`, `mx-menu-item` and the select's popup on `mx-menu` — sixth recheck

**Rechecked 2026-12-02 by the reviewer, in slot b, on `material-x/menu-1`,** for #429, requested by the coordinator.

- **Files read at `3830b4ae9`.** The diff read is `6b02bec78..3830b4ae9`: the item's `main.styles.css`, `menu.spec.browser.test.ts`, and the report's section _A one-line item's label on its icons' axis, from #434's baselines_ with its two `checks/item-axis-probe*` files.
- **The head is now `d7532da05`,** which the `baselines` workflow pushed. It records the four visual baselines at `3830b4ae9`, and changes no other file.
- **The subject:** the owner's reading of #434's baselines, that Cut's and Paste's labels sit above their icons' centre. The subject also includes the cause that the implementer found, and the fix.
- **The contract:**
  - #414 r5, property 1, read with #446's finding tool at `f5a134932`, because the branch's tool refuses #414 for the edit of its Amendment 1, the known case that #446 fixes;
  - [`repo:RD-91`](../../decisions/RD-91.md) properties 2, 9, 10 and 13;
  - the [plan](../menu-plan.md)'s item;
  - `md.comp.menus`, read from tproc's store.

## Verdict

**The cause holds, and the fix meets the contract in Chromium, Firefox and WebKit.** A one-line item is `menu-item.height`, 44, and its label, its icons and its trailing text share one axis, the item's centre. A two-line item is unchanged at 52. An `mx-option` with an icon is 44 too.

- **Two new findings, both of tier C,** for the implementer: the select's height row reads no option with icons, and the spec's header doesn't describe the new row.
- **`verify` 46968517765 on `d7532da05` was pending when this record was committed.** `verify` on `3830b4ae9` was cancelled when the baselines commit superseded it.

## The cause

- **The empty supporting-text slot has no box.** Before the fix, an item with no supporting text and no icon or trailing content is 44, with rows `20px 0px`. With an icon or trailing content, it is 46, with rows `20px 10px` ([probe](../checks/recheck-6-probe.txt), _Before_). So the slot isn't what adds the height. The leading and trailing slots span both rows, and the label's row doesn't hold their 20px.
- **The label is a scroll container.** Its `overflow: hidden` makes it one, and a scroll container's minimum contribution to an `auto` row is 0. The implementer's _Clip_ items, read under the old rows, set the label's `overflow: clip`, which isn't a scroll container. They are 44 with rows `20px 0px` in the three engines ([readings](../checks/item-axis-probe.txt)). So the scroll container causes the split.
- **The readings before the fix, in Chromium and Firefox, are identical:**
  - an item with icons, trailing text, or both, is 46, with the label's centre at 18 and the icons' at 23;
  - an `mx-option` with an icon is 46 in the same way.
  - In WebKit the readings are scaled by the same factor, and the ratios are the same.

## The fix, against the contract

| Requirement | Where | Read |
| --- | --- | --- |
| The item's height is `md.comp.menus.menu-item.height`, 44, in the menu (#414 r5 P1, `RD-91` P10) | `grid-template-rows: min-content auto`; `min-block-size: var(--_menu-item-height)` | met: every one-line item is 44, with icons, trailing text, both, or neither |
| The same in the select's menu, by the shared styles (#414 r5 P1, `RD-91` P9) | `option.ts` adopts `menu/styles/item/main.css.ts` | met: an option with icons, with a lead only, plain, or disabled with icons is 44 |
| The spaces fit the height | the store: `top-space` 8, `label-text.line-height` 20, `bottom-space` 8, `supporting-text.line-height` 16, icons 20, `trailing-supporting-text.line-height` 20 | met: 8 + 20 + 8 = 36 ≤ 44, centred; 8 + 20 + 16 + 8 = 52 |
| A two-line item doesn't change | probe, before and after | met: 52, rows `20px 16px`, label at 18, icons at 26, in both |
| The label still ellipsises | the label's column and overflow are unchanged | met: a label longer than the menu gives a one-line item of 44 |
| The select's rows run (`RD-91` P13) | `tests/select` | met: they pass, but see recheck-6-1 |

No token gives an alignment, as the report says. The plan's item puts the label and the supporting text in one column between the two slots, and says nothing of their axis. So the axis follows from the height: the parts are centred in a 44 item.

## Findings

| Id | Tier | Claim | Owner |
| --- | --- | --- | --- |
| recheck-6-1 | C | The select's row _should render each item at its height_ reads only an option with no icons, so no select row reads the height of an option with icons | implementer |
| recheck-6-2 | C | The spec file's header says that each row compares with a token or a stated literal, and the new row _should centre a one-line item's label on its icons' axis_ compares with neither | implementer |

### recheck-6-1 — the select's height row reads no option with icons

- **Current behavior:** `select.spec.browser.test.ts`'s row _should render each item at its height_ reads option 1, Banana, which has no icons. The fixture's option 0, Apple, has both icons. Until `3830b4ae9`, Apple was 46 in the three engines, and the row passed.
- **Evidence:** under the mutation r6-rows-auto, which restores `auto auto`, all 173 rows of `select.spec` pass in Chromium, Firefox and WebKit. Only the menu's 2 new rows fail ([readings](../checks/recheck-6-probe.txt), _Mutation_).
- **Contract:** #414 r5 property 1 requires the select's menu to draw _"the item's height"_ at `menu-item.height`, and its witness is the select's menu spec rows. The menu's rows now catch the shared styles' defect. A rule in the select's own sheet that changes only an option with icons would pass every row.
- **Why C:** the behaviour now meets #414. Only the select's witness is narrower than its title, _"each item"_.
- **Required property:** a select row fails when an option with icons isn't `menu-item.height`.

### recheck-6-2 — the spec header and the axis row

- **Current behavior:** the header of `menu.spec.browser.test.ts` says that _"Each row compares a part of the drawn menu with the token of `md.comp.menus`, or of the colour style's set, that the package selects"_. It names the motion table, `BLOCK_PADDING` and `DIVIDER_SPACE` as the other sources. The new row compares the label's centre with the icons' centres, and reads no value.
- **Why C:** the row is sound, and nothing depends on the header. A reader of the header doesn't learn that one row reads a geometric relation instead of a value.
- **Required property:** the header describes every row of the file.

## The rows and their witness

- **_should render a one-line item with icons at its height_ and _should centre a one-line item's label on its icons' axis_** both fail under r6-rows-auto in Chromium, Firefox and WebKit. They pass unmutated in each engine: 54 of 54 rows of `menu.spec` pass in Firefox and in WebKit. So the exact comparison `[0, 0]` holds in WebKit too, though its readings are scaled.
- **_with no icons_** passes both before and after, as the plain item was 44 already.
- **The implementer's witness** is the same mutation in Chromium: 2 rows fail, with 46 for 44 and centres 5 apart. It agrees with mine.

## Visual

- **`d7532da05`** records `menu-standard` and `menu-vibrant`, and `select-filled-open` and `select-outlined-open`.
- **The menu's standard baseline draws Cut and Paste with each label on its icons' axis.** The visual fixture's Paste has a leading icon and a trailing chevron, so it is one of the items that shrink.
- **The select's two baselines change in the recording, but not by this fix.** They were last recorded at `f93a5641d`, on `main`, and the feature proof and the later rechecks report them failing under `record-baselines`. Their fixture has no icons, and a plain option is 44 before and after the fix in the three engines. So the report's sentence holds: the fix doesn't change them.
- **Whether the recorded images are right** is the owner's reading, and not covered here.

## Evidence

**The probe** is [`checks/recheck-6-probe.browser.test.ts.txt`](../checks/recheck-6-probe.browser.test.ts.txt), run from `tests/menu/` and then removed. Its readings, the mutation and the unmutated runs are in [`checks/recheck-6-probe.txt`](../checks/recheck-6-probe.txt). It reads 11 menu items and 4 options, before and after the fix, one engine at a time with nothing else running.

### Mutations repeated in the three engines

| Id | Mechanism changed | Rows that fail, in Chromium, Firefox and WebKit |
| --- | --- | --- |
| unmutated | none | none: `menu.spec` 54 of 54 in Firefox and WebKit, and `tests/menu` with `tests/select` 432 passed and 1 skipped in Chromium |
| r6-rows-auto | `grid-template-rows: auto auto`, as at `6b02bec78` | _a one-line item with icons at its height_; _a one-line item's label on its icons' axis_. No select row |

It is the mutation that removes the fix's mechanism, and layout is something that engines implement differently, so it ran in each engine. The implementer's record has the same mutation in Chromium alone ([readings](../checks/item-axis-probe.txt), _Witness_), and nothing is read from that record alone.

## Not covered

- **The visual rows,** which are CI's, and the recorded images, which are the owner's.
- **A leading element taller than the icon,** such as a 40px avatar. In a one-line item, its label sits 10 above its centre, with rows `20px 20px`, both before and after the fix, in the three engines. `RD-91` property 2 names a leading icon, which `leading-icon.size` makes 20. So this is outside the contract, and not a finding.
- **#434,** which I didn't touch.

## CI

- **`verify` 46968094691 on `3830b4ae9`** was cancelled when `d7532da05` superseded it. `scope` and `static` had passed.
- **`verify` [46968517765](https://github.com/ausginer/material-x/actions/runs/46968517765) on `d7532da05`** was **pending** when this record was committed. `scope`, `static`, `docs` and `measurements` passed. `chromium`, `firefox` and `webkit` were in progress, and they run the affected files and the visual rows.
- **`baselines` 46968118200** recorded the four shots and removed the label.

Nothing is accepted until `verify` passes on `d7532da05`.

## Next

- **recheck-6-1 and recheck-6-2** go to the implementer.
- **Acceptance** waits on `verify` 46968517765 and on the owner's reading of the recorded baselines.
