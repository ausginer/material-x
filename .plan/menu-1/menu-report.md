# `mx-menu` and the select's menu on it — report

**Implemented 2026-12-02 by the implementer, in slot b, on `material-x/menu-1`,** from the [plan](menu-plan.md) at `432fd08c2`, for #419 and #414 r2. The decisions are [`repo:RD-90`](../decisions/RD-90.md) and [`repo:RD-91`](../decisions/RD-91.md), and [`repo:RD-72`](../decisions/RD-72.md)'s dated note. The owner answered `RD-91`'s Q1 and #414's Q3 with (a) on 2026-12-02. The pull request is #429.

## Commits

- **Stage 1,** `7dfde589a`: `mx-menu` and `mx-menu-item`, the item's shared label core and styles, the `MenuLike` trait, the tokens, the documentation and the rows.
- **Stage 2,** `5fe491851`: the select's popup is an `mx-menu` with `role="listbox"`, `mx-option` draws with the item's styles, and the select takes `color`. The select's `menu.*` package is gone.
- **Merge of `main`,** `d7f491fe4`: `files.json`, `package.json`, `react.ts` and the contract registry each list both `mx-linear-progress-indicator` and the menu. The traits snapshot was regenerated, and against `main` it only adds entries.

## What the code does

- **The menu's tokens** are three packages in `src/menu/styles/default/tokens.ts`: `md.comp.menus` on `:host`, the standard set on `:host`, and the vibrant set on `:host(:state(vibrant))`, which extends the standard one. Each token is named `--_menu-*` or `--_menu-item-*`, so the content that inherits them can't confuse them with its own.
- **The vibrant set gives no state colour for a selected item's icons.** A standard token that the vibrant set lacks would keep its standard value under vibrant, so a selected option's icons keep their selected colour in every state. In the standard set the state colours equal the selected one.
- **A press activates through the window's `click` listener.** The menu closes once the `click` has reached every listener, and a cancelled `click` keeps it open. A disabled item's capturing listener stops its `click` at the item.
- **The host has no `host-box` elevation sheet,** because that sheet's `position: relative` would replace the popover's `position: fixed`. The menu draws the three layers itself, as the select's menu did.

## Verification

All in Chromium, at `d7f491fe4`. CI runs Firefox and WebKit.

- **Behavior,** `tests/menu/menu.browser.test.ts`: 36 rows, MN-T1 to MN-T5, with the composition rows on a composing element in the test file.
- **Accessibility,** `tests/menu/menu-a11y.browser.test.ts`: 8 rows.
- **Spec,** `tests/menu/menu.spec.browser.test.ts`: 46 rows, in both colour styles. The select's menu spec rows are #414's, in both variants and both colour styles.
- **Visual,** `tests/menu/menu.visual.browser.test.ts`: two rows, which CI records. The select's open-menu baselines change.
- **Shared rows:** axe has rows for the two elements. The select's open-state target changes from `mx-select > .menu` to `mx-select > mx-menu`, with the same two violations. `traits-baseline` gains the two elements and the select's `color`, and `preflight-restore.css` lists both tags.
- **The select's rows** pass unedited, except the menu spec rows that #414 replaces: 573 rows over the menu, the select, the progress indicator and the shared files pass, and one is skipped (the select's existing WebKit skip). The node project passes 80 of 80. Typecheck, format and lint pass.
- **Witnesses,** each a mutation of `src/menu/menu.ts`, reverted afterwards:
  - without `popover`, the opening rows fail;
  - without the wrap, the `ArrowDown` wrap row fails;
  - without the close after `click`, the press row and the `Enter` and `Space` close rows fail;
  - with a menu that focuses its first focusable slotted element, the 7.2 row fails;
  - with the vibrant set's rule renamed, 15 spec rows fail.
- **`verify`** run 46889189214 on `d7f491fe4`: pending when this report was written.

## Remediation of the feature proof

On the [feature proof](reviews/feature-proof-claude.md) at `d926b5634`, and the architect's [ruling](menu-plan.md#ruling-of-2026-12-02-on-the-feature-proof) at `bb8e59b02`.

- **feature-proof-1:** a selected disabled option draws each part in the colour style's selected colour, at the set's `menu-item.selected.disabled.*` opacity, or at `menu-item.disabled.*` where the set gives no selected one (MN-D2). Its rule is the last of the option's sheet. The menu draws the selected disabled opacities and none of the selected disabled colours. The select's spec has 16 new rows: label, leading icon, trailing icon and container, in both variants and both colour styles. The vibrant container's row compares with `md.comp.menus.standard.menu-item.selected.disabled.container.opacity` by name.
- **feature-proof-2:** a capturing listener on `window` sees an item's `click` before the page's listeners. The menu registers it on `beforetoggle` to open and removes it on close and on disconnect. The menu decides a task after the `click`, once the dispatch has ended, and closes unless the `click` was cancelled. MN-T3 has two new rows: a listener on the item that stops the `click`, and a capturing listener on the document that stops it. The rows that read the close wait a task.
- **feature-proof-3:** the close on `focusout` follows the flat tree from the element that takes focus. Focus that moves to content slotted through a composing element's slot keeps the menu open. MN-T4 has the row.
- **feature-proof-4:** the menu's own scroll row scrolls the slot by 100px and reads `scrollTop` and the first item's position.
- **feature-proof-5:** a new row reads a divider's thickness in a menu bounded at 100px.
- **feature-proof-6:** the select's `.menu slot` has `display: block` and no `flex`, and neither has the test's composing slot. The comment above the menu's slot says that its rule for slotted children doesn't reach a composing slot.
- **feature-proof-7:** the comment above the menu's `transition: none` names Chromium as the engine where the exit keeps a hidden menu drawn.

**Mutations,** by [`remediation-mutations.py`](checks/remediation-mutations.py), each run in Chromium, Firefox and WebKit, with the readings in [`remediation-mutations.txt`](checks/remediation-mutations.txt):

| Mutation | Rows that fail, in each engine |
| --- | --- |
| The option's selected disabled rule removed | the 16 selected disabled rows |
| The selected disabled tokens left undrawn | the 16 selected disabled rows |
| `focusout` counting the light children and `#items` only, as at `f8a96a9fd` | the foreign-content focus row |
| The window's listener not capturing | both stopped-`click` rows |
| The decision in a microtask | the cancelled-`click` row and the pressed disabled item row |
| m-7.5-overflow, the menu's slot without `overflow-y: auto` | the menu's own scroll row |
| m-7.5-shrink, `::slotted(*) { flex-shrink: 1 }` | the divider row |

No visual fixture has a selected disabled option. The select's slot already had `display: block` from the field's `slot:has-slotted`, and the `flex` that it loses had no effect, so the remediation doesn't change what a visual row draws.

## Fixes of the recheck

On the [recheck](reviews/recheck-claude.md) at `c30788058`.

- **recheck-1:** the selected disabled option's rule also sets the `::before` state layer's opacity to 0. That rule is last in the option's sheet, and of equal specificity, so it stands over the selected option's hover and press rules. The select's spec has 8 new rows: hover and press, in both variants and both colour styles.
- **recheck-3:** a task after `beforetoggle` to open, the menu ends its listener if it isn't open. A microtask doesn't do: when a press opens the menu, the user agent dispatches `beforetoggle` and runs microtasks after the menu's listener, before the popover shows. A press that comes before that task finds the listener still registered, and the listener ends only if the menu didn't open.
- **recheck-2:** four rows in `menu.browser.test.ts` record the `click` listeners that are added to `window`, through a spy, and read whether each one's signal has aborted: one listener while the menu is open, and none once the menu closes, once it is removed while open, and once a listener cancels its opening.

**Mutations,** by [`recheck-mutations-implementer.py`](checks/recheck-mutations-implementer.py), each run in Chromium, Firefox and WebKit, with the readings in [`recheck-mutations-implementer.txt`](checks/recheck-mutations-implementer.txt):

| Mutation | Rows that fail, in each engine |
| --- | --- |
| The selected disabled rule without `::before { opacity: 0 }` | the 8 hover and press rows |
| r-abort-toggle, `beforetoggle` ending no listener | the close row |
| r-abort-disconnect, disconnecting ending no listener | the removal row |
| A cancelled opening keeping its listener | the cancelled-opening row |

No visual row draws a selected disabled option or reads the listener, so these fixes don't change what a visual row draws.

## #435, the select's press row in WebKit

On #435 r0, tier B, which the architect registered from `verify` 46910353110's WebKit job at `b8ec507be`. Attempt 2 of that job passed.

- **The fix:** `press` in `select.browser.test.ts` settles the select's shadow-tree animations, the menu's entry included, before it reads the point of an element in the select's light tree, such as an option. A press on the field's own parts reads no animation. That covers _should fire them at the option chosen by a press_, _should keep focus on the host when an option is pressed_ and _should keep the menu open on a press on a disabled option_. The select's spec rows that press inside the menu already open it with `settleAnimations`.
- **Witness,** by [`witness-435.py`](checks/witness-435.py), with the readings in [`witness-435.txt`](checks/witness-435.txt). In both variants `press` holds the entry animations at their first keyframe. Without the wait, the point is read at the first keyframe and the animations finish before the press: the row fires at Banana in Chromium, Firefox and WebKit. With the wait, it fires at Cherry in each.
- **The select's behaviour file** passes in the three engines: 110 of 111 in Chromium and Firefox, with 1 skipped, and in WebKit 105, with 3 expected fails and 3 skipped.

## Fixes of the second recheck

On the [second recheck](reviews/recheck-2-claude.md) at `d2e793bf2`.

- **recheck2-1:** the option's active rule leaves out a disabled option, as `:host(:state(active):where(:not([disabled])))`. A page that disables the active option while the menu is open then gets the item's disabled drawing, with no state layer, whether or not the option is selected, as on `main`. `:where` keeps the rule at the specificity of the selected rules, which come after it. With `:not([disabled])` alone, the rule would stand over `:host(:state(selected))`, and a selected active option would draw its icons in the focused colours. A new row in the select's spec reads, in both variants and both colour styles, that the option is still `:state(active)` and that its `::before` opacity is 0.
- **recheck2-2:** two new rows in the select's spec compare a disabled option's leading and trailing icons with `menu-item.disabled.{leading,trailing}-icon.{color,opacity}`, in both variants and both colour styles. The disabled option is the first one, which has both icons. Banana is selected, so the disabled option isn't the active one.

**Mutations,** run once each in Chromium, with the readings in [`recheck-2-mutations-implementer.txt`](checks/recheck-2-mutations-implementer.txt). The select's spec passes unmutated, 161 rows, and `tests/select` passes in Chromium, 314 passed and 1 skipped. Actions was down, so on the coordinator's request the select's spec and the option's behaviour file also ran at `4c85426a0` in Firefox and in WebKit, one engine at a time: 172 of 172 pass in each, and the recheck2-1 mutation fails the same 4 rows in each. The icon mutation ran in Chromium only.

| Mutation | Rows that fail |
| --- | --- |
| The option's active rule as `:host(:state(active))` | the 4 active disabled rows |
| The item's disabled rule without its two icon colours | the 8 disabled icon rows |

The select's visual fixture has a disabled option with no icons that is never the active one, so these fixes don't change what a visual row draws.

## Fix of the third recheck

On the [third recheck](reviews/recheck-3-claude.md) at `030d9d1ff`.

- **recheck3-1:** a new row in the select's spec reads, for each of a selected active option's leading and trailing icons, that the option is `:state(selected)` and `:state(active)` and that the icon draws `menu-item.selected.{leading,trailing}-icon.color`. It runs in both variants and both colour styles. It is the witness for the active rule's `:where`, which keeps that rule under `:host(:state(selected))`.

**Mutation,** run once in each of Chromium, Firefox and WebKit, one engine at a time, with the readings in [`recheck-3-mutations-implementer.txt`](checks/recheck-3-mutations-implementer.txt). Unmutated, the select's spec passes 169 of 169 in each engine. r3-specificity, the active rule as `:host(:state(active):not([disabled]))` without `:where`, fails the 8 new rows in each engine and no other row.

The select's visual fixture has no icons, so the row doesn't change what a visual row draws.

## The container's block padding, on the ruling of 2026-12-02

On the plan's [ruling on the expressive redline](menu-plan.md#ruling-of-2026-12-02-on-the-expressive-redline) and `RD-91` property 10, at `f4c4d7b75`.

- **The value:** `menu.container.padding.block` is `2px` in `src/menu/styles/default/tokens.ts`, and its comment names `RD-91` property 10. `menu.mdx` says that the block padding is 2px at each block edge, from the expressive menus spec page.
- **The rows:** the menu's spec, in each colour style, and the select's spec, in each variant and colour style, compare the container's start and end block padding with `BLOCK_PADDING`, a literal of `2px`. Its provenance is `repo:RD-86` property 2's: the source is `RD-91` property 10 and the ruling, reviewed 2026-12-02, and the reason is that no token of `md.comp.menus` gives the vertical menu's container block padding. The two files' sentences saying that the padding has no row are replaced.
- **Witness,** in Chromium, with the readings in [`block-padding-implementer.txt`](checks/block-padding-implementer.txt): at `8px` the 6 new rows fail, 2 in the menu's spec and 4 in the select's, and no other row does. At `2px` the two specs pass 221 of 221, and `tests/menu` and `tests/select` pass 426 with 1 skipped.
- **The visual rows change:** the menu's and the select's open-menu baselines draw a container 12px shorter, 6px at each block edge. They're recorded in CI with `record-baselines`.
- The space around a divider is unchanged, because `RD-91`'s Q2 is with the owner.

## A divider's space, on the ruling of 2026-12-02 on `RD-91`'s Q2

On the plan's [ruling on `RD-91`'s Q2](menu-plan.md#ruling-of-2026-12-02-on-rd-91s-q2) and `RD-91` property 10, at `6f6f7fdd1`.

- **The values:** `menu.divider.space.block` is `2px` and `menu.divider.space.inline` is `12px`, beside the block padding in `src/menu/styles/default/tokens.ts`, and the comment names `RD-91` property 10. The menu's `::slotted(mx-divider)` takes them as its margin. The divider's thickness and colour don't change.
- **The rows:** `mx-menu divider contract` in the menu's spec reads a divider between the second and third items of the standard menu: the item above to the line, the line to the item below, and the line's start and end from the container's inline edges. They compare with `DIVIDER_SPACE`, literals of 2 and 12, whose `repo:RD-86` property 2 provenance names `RD-91` property 10 and Q2's answer, `MenuDefaults.HorizontalDividerPadding` at androidx `f0a98e9b06ae`, reviewed 2026-12-02. The reason is that no token of `md.comp.menus` gives a divider's space.
- **Witness,** in Chromium, with the readings in [`divider-space-implementer.txt`](checks/divider-space-implementer.txt): with the two values removed, the 4 rows fail and no other row does. With them, the menu's spec passes 52 of 52, and `tests/menu`, `tests/select` and `tests/divider` pass 227 with 1 skipped in the `browser` project and 283 in `spec`.
- **The visual rows change:** the menu's open-menu baseline with a divider draws its line 24px shorter and the menu 4px taller. They're recorded in CI with `record-baselines`.
- **Size,** Brotli, [`size-divider.json`](checks/size-divider.json) against [`size-divider-base.json`](checks/size-divider-base.json) at `6f6f7fdd1`: `menu/menu` 4159 → 4180 (+21), `select/select` 8503 → 8516 (+13), `complete` 36300 → 36296 (−4). Other rows move by a few bytes, as the build's list of private CSS property names changes.

## The visual row's icons and focus, from #434's baselines

On the review [`baselines-434-claude.md`](reviews/baselines-434-claude.md), at `6d8a0668d`.

- **baselines-1:** a vendored font, `tests/support/fonts/menu-icons.ttf`, holds the five glyphs that the menu's visual fixture names: `chevron_right`, `content_copy`, `content_cut`, `content_paste` and `delete`. It is retrieved from Google Fonts as the fonts' [README](../../packages/material-x/tests/support/fonts/README.md) says, and the README lists it. Only `menu.visual.browser.test.ts` loads it, as `Menu Icons`, through the menu's `--md-icon-font`, following `keyboard-arrow-down.ttf`. The shared subset doesn't change, so no other row's baseline changes.
- **baselines-2:** the fixture awaits `toggle` before it blurs, as the spec's `createMenu` does.
- **Witness,** in Chromium: the visual row, run with no baseline, draws each of the five glyphs and no focus ring, in both colour styles. `tests/menu` and `tests/axe.browser.test.ts` pass 196 of 196.
- **The visual rows change:** both of the menu's baselines draw icons in place of letters, and Cut with no focus ring. They're recorded in CI with `record-baselines`.

## A one-line item's label on its icons' axis, from #434's baselines

On the owner's reading of #434's baselines at `6b02bec78`, relayed by the coordinator: in `menu-standard-chromium-linux.png`, Cut's and Paste's labels sit above their icons' centre.

- **The cause,** by [`item-axis-probe.browser.test.ts.txt`](checks/item-axis-probe.browser.test.ts.txt), with the readings in [`item-axis-probe.txt`](checks/item-axis-probe.txt), in Chromium, Firefox and WebKit. The owner's hypothesis, that the empty supporting-text slot keeps a box, doesn't hold: the slot is `display: none` and has no box. The item's rows were `auto auto`, and the label clips its overflow for its ellipsis, so it is a scroll container, whose minimum contribution to an `auto` row is 0. The leading and trailing slots span both rows, so their 20px is split between the two, and the second row is 10px with no supporting text. A one-line item with an icon or trailing content was 46px tall, and its label's centre was 5px above theirs. An item with neither was 44px. The three engines agree.
- **The fix:** the label's row is `min-content`, so it is the label's 20px before the spanning slots are placed, and the second row is 0 with no supporting text. A one-line item is `menu-item.height`, 44, which `menu-item.top-space` 8, `label-text.line-height` 20 and `bottom-space` 8 fit, and every part's centre is the item's. A two-line item is unchanged: 52, which is 8 + 20 + `supporting-text.line-height` 16 + 8, with its icons on the item's centre, below the label's. No token gives an alignment. The other repair, the label's `overflow: clip`, gives the same readings, but it would change what carries the ellipsis.
- **The rows:** in `mx-menu item contract`, the one-line height row now reads an item with icons as well as a plain one, and a new row reads that a one-line item's leading and trailing icons have the label's centre.
- **Witness,** in Chromium, at `6b02bec78`'s item styles: the 2 new rows fail, with 46 for 44 and centres 5px apart, and the spec's 52 other rows pass. With the fix, `tests/menu` and `tests/select` pass 432 with 1 skipped. By `RD-91` property 9, `mx-option` draws through the same styles, so a select's option with an icon was 46px too and is now 44.
- **The visual rows change:** both of the menu's baselines draw Cut and Paste 2px shorter, each with its label on its icon's axis. The select's visual fixture has no icons, so its baselines don't change. They're recorded in CI with `record-baselines`.

## Fixes of the sixth recheck

On the [sixth recheck](reviews/recheck-6-claude.md) at `8bc87f418`.

- **recheck-6-1:** the select's height row reads Banana, with no icons, and Apple, with both icons, as _should render an item with no icons at its height_ and _with icons_, in both variants and both colour styles.
- **recheck-6-2:** the header of `menu.spec.browser.test.ts` names the axis row as the one row that reads no value: no token gives the axis, so it compares the icons' centres with the label's.

**Witness,** in Chromium, with the readings in [`recheck-6-fix-witness.txt`](checks/recheck-6-fix-witness.txt). Under r6-rows-auto, the item's rows as `auto auto`, 6 rows fail: the menu's two rows, and the select's _with icons_ row in each of its 4 describes, with 46 for 44. No other row fails. Unmutated, `menu.spec` and `select.spec` pass 231 of 231. The rows draw nothing, so no visual row changes.

## The merge of `main` and #438

**Written by the implementer on 2026-12-02,** on the coordinator's task and the architect's [acceptance](menu-plan.md#acceptance-of-429-2026-12-02) at `74cac1259`. [Readings](checks/merge-main-438.txt).

- **The merge** of `origin/main` at `e77c28684`, which brings #432 and #423, is `c52e8cc8a`. `select.spec.browser.test.ts` is this branch's file with #432's 118 lines, verbatim, above the menu contract. The conflicting `select-filled-open-chromium-linux.png` is `main`'s, and CI re-records it.
- **#438 r0:** the select's `input-text.placeholder.color` entry and its comment are gone, and nothing under `src/` names the property. The row _select empty label contract_ compares an empty select's resting label, filled and outlined, with its set's `text-field.label-text.color`, resolved by name. It passes with the entry restored, and fails with the entry removed while the field's `.label` reads `--_input-text-placeholder-color`.
- **The acceptance's conditions:** after `3c082209c`, the spec file gains 139 lines and loses none, #432's 118 and #438's row. Under `packages/material-x/`, the other files that differ from `3c082209c` are `main`'s alone, except `tokens.ts`'s 3 lines and the image. The owner reads the re-recorded baselines, and `verify` runs on the final head.
- **Rows:** the select spec in the three engines, and the select's and the menu's behaviour rows in Chromium, pass.

## Size

Brotli, from `aube exec just size`. Base `432fd08c2` is [`size-base.json`](checks/size-base.json), and stage 2, `5fe491851`, is [`size-stage2.json`](checks/size-stage2.json). No limit applies before the first release (`RD-24`).

| Row              |  Base | Stage 1 | Stage 2 |
| ---------------- | ----: | ------: | ------: |
| `menu/menu`      |     — |    3866 |    4020 |
| `menu/menu-item` |     — |    2072 |    2082 |
| `select/option`  |  1548 |    1548 |    2129 |
| `select/select`  |  6888 |    6879 |    8306 |
| `complete`       | 33176 |   34481 |   34441 |

- **`select/select` grows by 1418** because it now includes `mx-menu` and `mx-menu-item`. **`select/option` grows by 581** because it now includes the item's shared styles and the `:has-slotted` polyfill.
- **`complete` grows by 1265.** The menu's own elements are new. Stage 2 takes back 40, because the select's menu package is gone.
- **`select/select` falls by 9 in stage 1,** where its source doesn't change. The likely cause is the build's list of private CSS property names, which gains the menu's names. This isn't confirmed.

## Waiting on the owner

- Nothing. #414's Q3 and `RD-91`'s Q1 and Q2 are answered, and their values and rows are on this branch.

## Proposed findings

- **`mx-button` and `mx-icon-button` don't forward `popovertarget` or `commandfor`** to their inner `<button>`. So a three-dot `mx-icon-button` can't open an `mx-menu` declaratively, which is #419's own example. The documentation uses a native `<button>`.

## Next

The visual baselines of the block padding and of a divider's space, recorded in CI with `record-baselines`, which the owner reviews.
