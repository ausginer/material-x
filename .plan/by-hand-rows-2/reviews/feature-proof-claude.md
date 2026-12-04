# PR #406, by-hand spec rows compare with an expectation the package doesn't produce (`repo:RD-86` property 5): feature proof

**Files were read at:** `21db44bde`, the head of `repo/by-hand-rows-2` and of PR #406 when the coordinator asked for this review, detached in slot d. `8154357e9` is the last commit that changes more than records. `21db44bde` changes only `RD-86`'s status sentence. **Diff reviewed:** `5b151e932..21db44bde`, all of it. The merge base with `origin/main` is `5b151e932`. While this review ran, the architect pushed `ef7a35855`, which changes only `RD-86` property 5's literal-rows bullet. I read that commit too, and this record is committed on top of it.

**Governing records:**

- #395 (no tier) and [`repo:RD-86`](../../decisions/RD-86.md) property 5.
- The architect's [plan](../by-hand-rows-plan.md), with [`probes/store.ts`](../probes/store.ts) and [`checks/store.txt`](../checks/store.txt).
- The owner's source answers, as the coordinator relayed them. OD-1 and OD-3 come from the m3.material.io menus and text-fields spec pages, read on 2026-12-01. OD-2 comes from the owner's copy of "Material 3 Design Kit (Community)", component `check`. This review doesn't reopen the sources.
- The implementer's [report](../by-hand-rows-report.md), [`checks/witness.txt`](../checks/witness.txt) and [`probes/witness.ts`](../probes/witness.ts).

**Lens:** feature proof. Every claim below comes from my own reading or from a run I made, unless it says it is read from CI or from the implementer's record.

- **Runs:** in [`checks/`](checks/).
- **Scripts:** in [`probes/`](probes/).
  - `witness-engine.ts` is the implementer's `witness.ts`, with two changes. It takes the engine from `MX_TEST_ENGINES`. It runs `just test <file>`, because `just test-spec` filters on the project `spec`, which exists only in Chromium: with `MX_TEST_ENGINES=firefox`, it stops at startup with _"The filter matched no projects: spec"_.
  - `menus-store.ts` reads the `md.comp.menus` item tokens from tproc's store.
- **Builds:** `@ydinjs/box-quad`, `core`, `drag` and `tproc` were rebuilt in slot d at `21db44bde` before any run.
- **Restoring:** each mutation is restored by the probe, and `reads.sh` reverts its patch. `git status` was clean after the runs and before this record.

**Verdict: the implementation meets the plan and `RD-86` property 5, and every witness reproduces in the three engines. As far as this lens goes, the PR is ready to merge.** CI's `verify` passed on `8154357e9`, and every later commit changes only `.plan/`. One finding is routed to the architect. It is Tier C and doesn't block the merge.

- **`reviewer-1`, Tier C, routed to the architect.** The select menu's gap row applies `RD-86` property 2 differently from the disabled-opacity row of the same menu.
  - The opacity row compares with `md.comp.menus.standard.menu-item.disabled.label-text.opacity`, because the store has that token current.
  - The gap row states a literal 12. Its `reason` says that no current token gives the baseline menu's measurements, and the source comment that this PR rewrites says that no token gives the gap.
  - The store's `md.comp.menus.menu-item.between-space` is current, at 12.
  - `ef7a35855`'s corrected bullet makes the same claim for every literal other than the opacity, and cites a reading that lists that token as current.
- **What holds:**
  - **H-1 and the owner's decisions:** each of the 30 reads compares with the plan's expectation, or with the owner's source. The exceptions are the opacity, which follows the coordinator's direction, and the outline width, which #402 removed.
  - **Probes:** `reads.sh` then `by-hand.ts` reports `by hand: 0`, and `by-name.ts` reports `by-name: 0`.
  - **Witnesses:** each of the 22 mutations fails the same rows in Chromium, Firefox and WebKit, on the drawn value, with no bridge throw. Chromium matches the implementer's record line for line.
  - **Scope:** the only source change is a doc comment, and no drawn value changes.

## Scope

- **Read:**
  - Every changed hunk of the eight spec files.
  - The source comment in `packages/material-x/src/select/styles/utils.ts`, and the menu package around it.
  - The handle's rule in `src/list/styles/item/main.styles.css`, and `src/list/styles/item/tokens.ts`.
  - The elevation package `src/core/styles/elevation/tokens.ts`, and the two commits that its row's provenance names.
  - `button/outline-width.spec.browser.test.ts`, which #402 added, for the dropped outline width.
  - `RD-86`, at `21db44bde` and at `ef7a35855`.
  - The plan, the report, the implementer's readings and probes.
  - The `test-visual-contract` skill's §Where a row's expectation comes from and §Non-token literals need provenance.
- **Ran, one engine at a time, with nothing else running:**
  - **Unmutated, Chromium:** the eight affected spec files, 573 passed and 2 expected fail ([`checks/unmutated-chromium.txt`](checks/unmutated-chromium.txt)).
  - **The 22 mutations** of the implementer's probe in Chromium, Firefox and WebKit ([`checks/witness-chromium.txt`](checks/witness-chromium.txt), [`checks/witness-firefox.txt`](checks/witness-firefox.txt), [`checks/witness-webkit.txt`](checks/witness-webkit.txt)).
  - **`reads.sh`,** with the whole spec project in Chromium: 1636 passed, 2 expected fail, 1 skipped. Then `by-hand.ts` and `by-name.ts` over its log ([`checks/reads-after.txt`](checks/reads-after.txt)).
  - **The store probe** in node ([`checks/menus-store.txt`](checks/menus-store.txt)).
- **From CI:** `verify` run [46678881783](https://github.com/ausginer/material-x/actions/runs/46678881783), on `8154357e9`, passed. Its `firefox` job (142754807278) and its `webkit` job (142754807337) each passed 156 files and skipped 1. Each of the eight affected spec files is marked `✓` in both jobs, with the same test counts as my Chromium run: 21, 6, 26, 134, 97, 85, 158 and 48. The source comment's file is tested by the select's files, and both jobs ran the whole suite.
- **Not covered:**
  - The visual project, which is CI's. No drawn value changes, so no baseline moves.
  - The owner's sources, by the task's terms.

## The 30 reads against the plan

| Plan item | Rows at the head | Matches |
| --- | --- | --- |
| Slider focus ×3 | `FOCUS_INDICATOR` names `md.sys.state.focus-indicator.{thickness,outer-offset}` and `md.sys.color.secondary`, through `resolveMaterialTokens` | yes |
| Handle offset | `HANDLE_OUTLINE_OFFSET`, `md.sys.state.focus-indicator.outer-offset`, through `resolveMaterialTokens` | yes |
| Handle width and colour | `focus.indicator.{thickness,color}` of `list-item.default` at `default`, through the file's `resolveTokens`, which calls `resolveTokenContract` with that contract. The rule draws `--_focus-indicator-thickness` and `--_focus-indicator-color` (`main.styles.css:84`) | yes. No row reads `focus.default` any more |
| Motion ×6 | `PRESS_MOTION` `expressive.fast-spatial`, `VALUE_INDICATOR_MOTION` `expressive.fast-effects`, `SCROLL_MOTION` `expressive.default-effects`, each with its `.duration`, from `@ydinjs/tproc/default/motion-effects.js` | yes |
| Elevation ×3 | `ELEVATION_LAYERS` states the coefficients `[0.5, 0.7, 20]`, `[0.75, 0.75, 14]`, `[1.5, 2, 12]` once, and `expectedLayers` builds the plan's formula in a probe | yes. `7aee39fba` has the three coefficient triples in `src2/core/styles/tokens.ts`, and `986ad3719` is #152 (`RF-77`, `RF-78`), as the provenance says |
| Button `transparent` ×2 | `NO_CONTAINER_COLOR`, with the plan's `source`, `reason` and `reviewed` | yes |
| Button outline width | dropped in the merge `490b39730`. `button.color.spec` reads only `outline.color`, and its comment points to `outline-width.spec`, which compares each size with `md.comp.button.<size>.outlined.outline.width` | yes, as the report explains |
| OD-1 ×8 | three literals cited to the menus page, and the opacity through `resolveMaterialTokens` | yes, with the opacity as the coordinator directed (`reviewer-1`) |
| OD-3 ×3 | `CONTAINER_HEIGHT` 56 and `FOCUS_PADDING_BLOCK` 8, cited to the text fields page. The text field's row stays `it.fails` | yes |
| OD-2 | `CHECKBOX_ICON_SIZE` `24px`, cited to the owner's Figma kit. The radio's row still reads its selected `icon.size` | yes |

**Each literal has a `source`, a `reviewed` date and a `reason`,** as the skill's §Non-token literals need provenance says. The store has no current text-field or select `*-space` or `*padding*` token, so OD-3's `reason`s hold.

## Witnesses in the three engines

All 22 mutations are owed in the three engines. Each acts through a mechanism that engines implement differently:

- focus and the focus indicator: the slider's and the handle's 6;
- transitions: the 3 motion ones;
- `color-mix` and `box-shadow` serialization: the 3 elevation ones;
- painted colour and opacity: the 2 buttons' and the menu's opacity;
- layout rounding: the select's 4 measurements, the text field's 2, and the checkbox's font size.

So none is read only from the implementer's record. The implementer's Chromium record is the comparison.

| Group | Chromium | Firefox | WebKit | Implementer's Chromium |
| --- | --- | --- | --- | --- |
| Slider focus: colour, thickness / offset | 1, 1 / 10 failed of 219 | same | same | same |
| Handle: offset, width, colour | 12 each, of 134 | same | same | same |
| Motion: list item, slider, top app bar | 2, 1, 1 | same | same | same |
| Elevation: umbra, penumbra, ambient | 10 each, of 26 | same | same | same |
| Buttons' containers | 1 each, of 21 | same | same | same |
| Select: block padding, inline padding, gap, opacity, height | 2 each, of 97 | same | same | same |
| Checkbox icon size | 1 of 6 | same | same | same |
| Text field: row as `it` unmutated / mutated | 2 / 4, of 158 | same | same | same |

- **The failing rows are the same rows, not just the same counts.** With the project label and the durations removed, the 123 lines of each engine's mutation headers and `FAIL` lines are identical across the three engines and to the implementer's record.
- **No output names a bridge throw.**
- **The text field's expected-fail row,** run as `it`:
  - unmutated, it fails with _"expected 15 to be 16"_ in each engine;
  - with the block padding at 12px, it fails with _"expected 19 to be 16"_.

  The drawn centre moves and the expectation doesn't, in all three.

- **Drawn against expected,** in WebKit, for example:
  - the opacity: `[25, 29, 19, 0.5]` against `0.38`;
  - the select's height: `52` for the filled field and `48` for the outlined one, against `56`;
  - the checkbox: `'18px'` against `'24px'`.

**A mutation that one engine catches and another doesn't:** none.

## Findings

### `reviewer-1` — The select menu's gap and disabled opacity apply `RD-86` property 2 to the `md.comp.menus` family differently

**Tier C, routed to the architect.** Which set is the requirement's for the select's baseline menu is a contract call. It isn't a defect in the implementation.

**Current behaviour:**

- **The opacity row** (`select.spec.browser.test.ts`, _"should draw a disabled item's label at its opacity"_) compares with `md.comp.menus.standard.menu-item.disabled.label-text.opacity`. The report gives the reason: _"because the store has that token, current and at 0.38, as RD-86 property 2 requires"_.
- **The gap row** (_"should separate an item's parts by its gap"_) compares with `MENU_ITEM_GAP = 12`. That literal's `reason` is _"no current token gives the baseline menu's measurements"_.
- **The source comment rewritten by this PR** on `createSpecialMenuTokens` (`src/select/styles/utils.ts`) says that the block padding, the inline padding and the gap come from the menus spec page, _"and no token gives them"_.
- **`RD-86` property 5, as `ef7a35855` corrects it,** names the opacity as the one current token, and then says: _"No store token for the other states and parts is both present and not deprecated."_

**Evidence:**

- **The store** ([`checks/menus-store.txt`](checks/menus-store.txt), release `2026-11-19_06-20-01`): `md.comp.menus.menu-item.between-space` is current, at 12 dp.
- **The plan's own reading** [`checks/store.txt`](../checks/store.txt), which the corrected bullet cites, lists the same token as current.
- **Other parts of the same family differ from what the select draws:**
  - `md.comp.menus.menu-item.leading-space` and `trailing-space` are 16 dp, where the select draws 12px.
  - `md.comp.menus.menu-item.height` is 44 dp, where the select's own `menu.list-item.container.height` is 48 dp.
  - The plan's OD-1 drew from these differences that the expressive menus' metrics _"describe another item"_.

**Why it matters:**

- **The two rows can't both follow from one reading of property 2.** Read one way, `md.comp.menus` is the requirement's set for this menu. Then the store has a current token for the gap, and the gap row and the corrected bullet don't follow property 2.
- Read the other way, the set describes another menu. Then the opacity row's stated reason doesn't hold, and its token is a choice that no record makes.
- **No drawn value or result changes today.** Both values are equal, and each row fails on its own mutation in the three engines. The record and the rows' provenance contradict the store they cite.

**Required property:** for the select's baseline menu, the record states which token set, if any, is the requirement's. Each of the menu's literal rows then applies property 2 the same way: it compares with that set's current token for its part where there is one, and its `reason` and the source comment agree with the store.

## Known and already routed

`RD-86` property 5's exception sentence was stale at `21db44bde`:

- it named the outline width as the only token exception, which #402 had made a selected token;
- it missed the menu's opacity.

The report raised it for the architect, and `ef7a35855` corrects both. This review raises no separate finding for it. `reviewer-1` concerns the sentence that the correction keeps for the other literals.

## Next

- **The architect:** `reviewer-1`.
- **The merge:** nothing in this lens blocks it. `verify` passed on `8154357e9`, and the later commits change only `.plan/`.
