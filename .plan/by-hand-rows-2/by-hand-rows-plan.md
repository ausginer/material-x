# Rows that read a value given by hand through `effective` — plan

Written by an architect on 2026-12-01, on the coordinator's task for #395, on `repo/by-hand-rows-2` from `origin/main` at `c2090094c`. It plans the implementation of [`repo:RD-86`](../decisions/RD-86.md) property 5 and mints no decision. It corrects one reading of RD-86 ([below](#the-outlined-buttons-outline-width)), and leaves three questions to the owner ([§Owner decisions](#owner-decisions)). It later rules on #406's feature proof ([§Ruling](#ruling-on-406s-reviewer-1-the-select-menus-sets)) and on the owner's withdrawal of OD-1 ([§OD-1 withdrawn](#od-1-withdrawn-the-select-menus-reads-are-removed)).

## The answer in short

- **One unit, medium:** the 30 reads in eight spec files change to compare with an expectation the package doesn't produce. No production source and no bridge change. `resolveMaterialTokens` as it is on `main` serves every name here, because none is a composite's sub-token. No row's drawn value changes, unless the owner chooses an option below that changes production.
- **18 reads are settled here:** 6 focus-indicator reads, 6 motion values, 3 elevation formulas, the outlined button's outline width, and the two buttons' transparent containers. Two of the focus reads, the list item's handle's width and colour, turn out to draw tokens that the list item's package selects, so they move to that package's `effective` ([reading 4](#readings)).
- **12 reads wait for the owner:** the select's container height and menu measurements, the text field's focus padding, and the checkbox's icon size. Their only sources are M3 spec pages that this environment can't read, or a design file that no record names ([§Owner decisions](#owner-decisions)).
- **The witness is the same as #389's:** each given value, changed in the package to another that draws differently, fails the rows that read it on the drawn value. The probe then reports no value given by hand that a row reads through `effective`.

## Readings

Taken on 2026-12-01 at `origin/main` `c2090094c`.

1. **The 30 reads** are RD-86's [reading](../by-hand-rows-1/checks/by-hand.txt), taken at `b065504db`. Between that commit and this one, none of the eight spec files and none of the packages they read changed, except the list item's main sheet, which lost a drag transition rule that no read concerns. The implementer re-runs the probe before changing a row.
2. **The store** ([`probes/store.ts`](probes/store.ts), [`checks/store.txt`](checks/store.txt), release `2026-11-19_06-20-01`):
   - **`md.comp.button.<size>.outlined.outline.width` exists and isn't deprecated:** 1, 1, 1, 2 and 3 dp from xsmall to xlarge. The deprecated `md.comp.outlined-button.outline.width` names it as its successor.
   - **Neither `md.comp.button.outlined` nor `md.comp.button.text` has a resting `container.color`.** The outlined set has one only when selected, and the text set only when disabled.
   - **`md.comp.checkbox.icon.size` is 18 dp,** and the package draws 24px.
   - **The select's and the filled text field's `container.height` are deprecated** (56 dp). Their message says that a field's height comes from its internal elements and paddings.
   - **The baseline menu's item tokens are deprecated** with _"Please use standalone list component tokens instead."_ The list's `between-space` (12 dp) and `disabled.label-text.opacity` (0.38) equal the select's gap and disabled opacity, and its `leading-space` and `trailing-space` (16 dp) don't equal the select's 12px inline padding. The expressive `md.comp.menus` set has the same 12, 0.38 and 16, and a 44 dp item, where the select's own `menu.list-item.container.height` is 48 dp.
3. **The M3 spec pages can't be read here.** A plain fetch of `m3.material.io/components/{menus,text-fields,buttons,checkbox}/specs` returns only the page's title, because the site renders its content in script. This environment has no browser. No value in this plan is quoted from one of those pages.
4. **The list item's handle doesn't draw the package its rows read.** Its three rows read `focus.default`, the shared focus package of `src/core/styles/focus/tokens.ts`, which no list item adopts. The handle's rule in `src/list/styles/item/main.styles.css` draws:
   - **its `outline-offset`** from `--_handle-focus-indicator-outline-offset`, which the list item's package appends as `md.sys.state.focus-indicator.outer-offset` (`src/list/styles/item/tokens.ts`): a by-name value in RD-85's sense, which RD-85's reading missed because no row read it from the list item's package;
   - **its `outline-width` and `outline-color`** from `--_focus-indicator-thickness` and `--_focus-indicator-color`, which the list item's package selects from `md.comp.list.focus.indicator.{thickness,color}`: `3px` and `md.sys.color.secondary` in its `effective('default')`, read with a scratch script. They aren't given by hand.

   Both packages give the same three values today, so the rows pass. `mx-list-item` and `mx-list-button-item` both render `listItemTokens`.

5. **One read is in an expected-fail row.** The text field's `container.focus.padding.block` feeds the `it.fails` row on the populated label's centre (`repo:RF-97`).

## H-1 — The settled reads

Each row's binding names its expectation in the spec file or its fixtures, as the implementer prefers, and the row keeps its observation and its normalization.

### Names, and the handle's selected tokens

| Spec file under `packages/material-x/tests/` | Read | Expectation |
| --- | --- | --- |
| `slider/slider.spec.browser.test.ts`, `slider.default` `focus` | `focus.indicator.color` | `md.sys.color.secondary`, through `resolveMaterialTokens` |
| ″ | `focus.indicator.thickness` | `md.sys.state.focus-indicator.thickness`, same |
| ″ | `focus.indicator.outline.offset` | `md.sys.state.focus-indicator.outer-offset`, same |
| `list/list-item.spec.browser.test.ts`, handle focus indicator | `outline-offset` | `md.sys.state.focus-indicator.outer-offset`, through `resolveMaterialTokens`: the token the list item's package names for `handle.focus.indicator.outline.offset`, RD-85 property 2 |
| ″ | `outline-width`, `outline-color` | `focus.indicator.thickness` and `focus.indicator.color` of `list-item.default` at `default`, through `resolveTokenContract`: tokens that the package selects, RD-86 property 3 |

- **The handle's rows move to the package that draws them** ([reading 4](#readings)). For the offset that is a by-name read, as RD-85 defines it. For the width and colour it is `effective`, as for any selected token, so those two rows leave the probe's count without comparing with a Material token by name. Each row then fails when its own package's value changes, and not when the shared focus package's does.
- **The names are the ones the packages give today.** No record names other tokens for the slider's or the handle's indicator. `md.comp.list.focus.indicator.outline.offset`, the inner offset, is the list item's own indicator and not the handle's, and `00-index.md` already records it.

### Motion values, from `@ydinjs/tproc/default/motion-effects.js`

The row imports the table, as `tests/list/sortable-list.browser.test.ts` does, and names the entry's key.

| Spec file | Read | Entry |
| --- | --- | --- |
| `list/list-item.spec.browser.test.ts`, `list-item.default` `default` | `press.easing`, `press.duration` | `expressive.fast-spatial`, `expressive.fast-spatial.duration` |
| `slider/slider.spec.browser.test.ts`, `slider.default` `pressed` | `value-indicator.easing`, `value-indicator.duration` | `expressive.fast-effects`, `expressive.fast-effects.duration` |
| `top-app-bar/top-app-bar.spec.browser.test.ts`, `top-app-bar.default` `default` | `scroll.easing`, `scroll.duration` | `expressive.default-effects`, `expressive.default-effects.duration` |

### The elevation layers, as a formula the row states

`core/elevation.spec.browser.test.ts`'s `expectedLayers` stops reading `elevation.{umbra,penumbra,ambient}` and builds each layer itself, at the level `L` and in the shadow colour `C` that it takes today:

> `layer(a, b, p) = 0 calc(L * a px) calc(L * b px) 0 color-mix(in srgb, C calc(min(L, 1) * p%), transparent)`
>
> umbra `layer(0.5, 0.7, 20)`, penumbra `layer(0.75, 0.75, 14)`, ambient `layer(1.5, 2, 12)`

- **It resolves each layer in the probe element as today,** so the browser serializes the row's layer the same way as the drawn one. The level and the colour stay as the row's inputs: their own expectations, by RD-85 and the rows' existing reads.
- **The formula is stated once,** as a named helper with one provenance block: `source`, the package file `src/core/styles/elevation/tokens.ts`, its coefficients from `7aee39fba` (#1, `src2/core/styles/tokens.ts`), and its level-0 clamp and colour fallback from `986ad3719` (#152, `RF-77` and `RF-78`). `reason`: no Material token gives a `box-shadow`'s layers. No record chose the coefficients, so RD-86 names that file and those commits as the source.

### Literals

| Spec file | Read | Expectation |
| --- | --- | --- |
| `button/button.color.spec.browser.test.ts`, `button.color.outlined` `default` | `outline.width` | `md.comp.button.small.outlined.outline.width`, through `resolveMaterialTokens`: the fixture's `mx-button` has no `size`, and small is the default |
| ″ | `container.color` | the literal `transparent` |
| `button/button.color.spec.browser.test.ts`, `button.color.text` `default` | `container.color` | the literal `transparent` |

The two `transparent` literals carry `source`: _"`md.comp.button.outlined` and `md.comp.button.text`, store release `2026-11-19_06-20-01`: neither set gives a resting button a `container.color`"_; `reason`: _"Material gives these buttons no container, which CSS draws as `transparent`"_; `reviewed`: the implementation's date.

#### The outlined button's outline width

RD-86 property 5 says that no store token for these literals' parts is both present and not deprecated. That doesn't hold for the outline width: `md.comp.button.<size>.outlined.outline.width` is current, and the deprecated token names it as its successor ([reading 2](#readings)). RD-86 property 2 then requires the token, so this row compares with it. This branch corrects property 5's sentence in place. The correction changes no property, and the row's drawn value doesn't change.

**Out of this unit:** the button's packages draw a 1px outline at every size, and the store gives 2 dp at large and 3 dp at xlarge. The size packages don't select `outlined.outline.width`. That is a production finding for the coordinator, and no row here observes those sizes.

## Owner decisions

Each of these 12 reads has a candidate source that this environment can't confirm, or none. The architect recommends one option for each, but the choice is the owner's: it picks what the requirement is. RD-86 property 5 names the spec pages and a design file as these rows' sources, so an option that takes another source corrects that sentence in the same unit.

### OD-1 — The select's menu: the menus spec page, or the list's tokens

**Withdrawn by the owner on 2026-12-01.** Its reads are removed from this unit ([below](#od-1-withdrawn-the-select-menus-reads-are-removed)).

**Reads:** `menu.container.padding.block` 8px, `menu.list-item.padding.inline` 12px, `menu.list-item.gap` 12px and `menu.list-item.disabled.opacity` 0.38, for the filled and the outlined select: 8 reads in `select/select.spec.browser.test.ts`. The package cites `https://m3.material.io/components/menus/specs` in `src/select/styles/utils.ts`.

- **(a) The menus spec page, as the package cites it. Recommended.** Each row states its literal with that page as `source`, once someone who can read the page confirms the value and names the section it's under. If the page now shows only the expressive menu, a value that it doesn't show falls to (b) or (c). Why: the select's own current set still gives its menu item 48 dp and label-large text, which are the baseline menu's, so the list's and the expressive menus' metrics describe another item.
- **(b) The list's tokens, as the store's deprecation of the baseline menu's item tokens says:** the gap is `md.comp.list.list-item.between-space` and the disabled opacity is `md.comp.list.list-item.disabled.label-text.opacity`, both unchanged in value. The inline padding is `leading-space` and `trailing-space`, 16 dp, so the drawn padding changes from 12px to 16px in production, and a baseline is recorded. The container's block padding has no list token and stays a literal under (a).
- **(c) A record the owner mints that chooses the four values for material-x's select.** The rows cite it.

### OD-2 — The checkbox's icon size

**Read:** `icon.size` 24px, `checkbox.default` `default`, in `core/elements/CheckableCore.spec.browser.test.ts`. The package's comment says that _"Figma uses 24px for the `check_small` and `check_indeterminate_small` Material Symbols"_, where the store gives 18 dp. It names no file and no node, and no record names one.

- **(a) The owner names the design file and node.** The row cites them. **Recommended,** if that file exists: it's the source that the value was taken from.
- **(b) A record the owner mints that chooses 24px,** with the comment's reason. The row cites it.
- **(c) `md.comp.checkbox.icon.size`, through `resolveMaterialTokens`.** The drawn icon changes from 24px to 18px in production, and a baseline is recorded.

### OD-3 — The field measurements on the text fields' spec page

**Reads:** `container.height` 56px for the filled and the outlined select, in `select/select.spec.browser.test.ts`, and `container.focus.padding.block` 8px for the text field, in `text-field/text-field.spec.browser.test.ts`: 3 reads. The packages cite `https://m3.material.io/components/text-fields/specs`, its measurements section. The select's comment cites the menus page for the same measurements, _"which are the text field's"_.

- **(a) Someone who can read the page confirms each value and its section.** The rows cite the text fields' page. **Recommended.**
- **(b) The height as a formula, as the deprecation message says:** the field's internal line heights and its block paddings. Its paddings are still literals that need (a) or (c), so this adds a formula without removing a citation.
- **(c) A record the owner mints that chooses the values.**

**Whoever confirms a page** gives, for each value, the page URL, the section heading, the value as the page states it, and the date. That date is the row's `reviewed`.

## The unit

**Order.** #397 changes six of these eight spec files. The implementation starts once #397 is on `main`, and merges `origin/main` into this branch first: no rebase. The 18 settled reads don't wait for the owner. The 12 others are written once the owner has decided OD-1 to OD-3, on this branch, and the pull request opens with all 30.

**Files:** the eight spec files and their fixtures. No production source, story, page or record changes, other than this plan's `checks/` and RD-86's status sentence, unless the owner chooses an option above that changes production. Such an option adds its source change and its `record-baselines` run to this unit.

**Proofs before the pull request opens,** in Chromium, saved under `.plan/by-hand-rows-2/checks/`:

1. **The spec project passes:** `aube exec just test-spec`.
2. **No by-hand read remains:** `.plan/by-name-rows-1/probes/reads.sh <out>`, then `node .plan/by-hand-rows-1/probes/by-hand.ts <out>/reads.jsonl`, reports no read. With #397 merged, RD-85's 28 reads no longer reach `resolveTokenContract`, so the count is 0.
3. **Each given value is witnessed.** Change the value in the production package, in the working tree, run the spec file, then revert. The rows that read it fail on the drawn value, and none by a throw. Save each change's diff and the failing rows' names. One change to a template covers its instances: the select's two variants, and the focus package's copy in the slider.
   - **The slider's names:** in `src/core/styles/focus/tokens.ts`, `md.sys.color.secondary` → `md.sys.color.tertiary`, `focus-indicator.thickness` → `focus-indicator.outer-offset`, and `focus-indicator.outer-offset` → `focus-indicator.inner-offset`. Each fails the slider's row for that part. The handle's rows still pass: they no longer read that package.
   - **The handle's offset:** in `src/list/styles/item/tokens.ts`, `handle.focus.indicator.outline.offset` → `md.sys.state.focus-indicator.inner-offset`. The handle's offset rows fail.
   - **The handle's width and colour** read selected tokens, which RD-86 property 3 leaves on `effective`, so a change of the package's value changes the expectation too. Their witness is that they observe the drawn value: in the handle's rule in `main.styles.css`, `--_focus-indicator-thickness` → `1px` and `--_focus-indicator-color` → `red` each fail the matching rows.
   - **Motion:** the list item's `expressive.fast-spatial` → `expressive.default-spatial`, the slider's `expressive.fast-effects` → `expressive.default-effects`, and the top app bar's `expressive.default-effects` → `expressive.fast-effects`, each with its duration key.
   - **Elevation:** one coefficient of each layer: the umbra's offset 0.5 → 0.6, the penumbra's blur 0.75 → 0.9, and the ambient's colour 12 → 16. Each fails the elevation rows that draw that layer.
   - **Literals:** the outline width 1px → 2px; each `transparent` → another colour; and, once the owner has decided, each of the 12 others → another value of its type.
   - **The text field's `it.fails` row** already fails, so a mutation doesn't change its result. Turn it into `it` in the working tree, record its assertion's expected and actual values before and after the mutation, and revert. The witness is that the drawn value moves and the expected value doesn't.

**RD-86's status sentence** gets _"Property 5 is **implemented** by #N"_ in a commit after the pull request opens, as `documentation.md` §6 says.

**The pull request** says `Closes #395`.

## Ruling on #406's `reviewer-1`: the select menu's sets

**Ruled 2026-12-01 by the architect,** on the [feature proof](reviews/feature-proof-claude.md#reviewer-1--the-select-menus-gap-and-disabled-opacity-apply-rd-86-property-2-to-the-mdcompmenus-family-differently)'s `reviewer-1`, relayed by the coordinator, read at `29084e064`. **The gap row is right, and the disabled-opacity row changes to a literal.** No drawn value changes. **Superseded** in its outcome by the [withdrawal of OD-1](#od-1-withdrawn-the-select-menus-reads-are-removed), which removes these rows.

**`md.comp.menus` isn't the set of the select's menu,** and neither is `md.comp.menus.standard`. The store says so in the sets' own descriptions ([`probes/menu-sets.ts`](probes/menu-sets.ts), [`checks/menu-sets.txt`](checks/menu-sets.txt), release `2026-11-19_06-20-01`):

- `md.comp.menu`, _"Menu (baseline)"_: _"Tokens for baseline GM3 menus. For expressive menus, use `md.comp.menus` instead."_
- `md.comp.menus`, _"Menus - Common"_: _"Common tokens for expressive menus. For baseline menus, use "Menu (baseline)" tokens `md.comp.menu`."_
- `md.comp.menus.standard`: _"Color tokens for the standard expressive menu."_

The select draws the baseline menu, as OD-1 found and the owner's source confirms: its rows cite the page's "Menu (baseline)" redline and "Baseline menu padding and size measurements" table. The requirement's sets for it are the select's own `md.comp.{filled,outlined}-select` (`menu.*`) and the baseline `md.comp.menu`. The expressive sets describe another menu: their item is 44 dp with 16 dp inline spaces, where the select's own set gives a 48 dp item. Where an expressive token's value equals the baseline's, as `between-space` and the disabled opacity do, the equality is a coincidence that a later release can break, and not a statement of this menu's requirement.

**What the requirement's sets give for the four menu reads:**

| Read | `md.comp.{filled,outlined}-select` | `md.comp.menu` | Row |
| --- | --- | --- | --- |
| `menu.container.padding.block` 8 | none | none | literal, the page (unchanged) |
| `menu.list-item.padding.inline` 12 | none | none | literal, the page (unchanged) |
| `menu.list-item.gap` 12 | none | none | literal, the page (unchanged) |
| `menu.list-item.disabled.opacity` 0.38 | none | `list-item.disabled.label-text.opacity`, 0.38, **deprecated** | literal, the baseline set's token |

So RD-86 property 2 gives a literal for each of the four. The gap's `reason` holds. The opacity row's token reading doesn't: the coordinator's direction took `md.comp.menus.standard` for the baseline menu's set, and `ef7a35855` carried that reading into RD-86 property 5.

**The opacity literal's source is the baseline set's token, cited, not read.** `md.comp.menu.list-item.disabled.label-text.opacity` is Material's own statement of the baseline menu's value, at a pinned release, as the buttons' `transparent` literals cite their sets. Its deprecation redirects to the list's tokens, which OD-1 already set aside: the owner chose the menus page over them. It needs no owner reading, because the store is in the repository.

**The implementer changes, in #406:**

- **The opacity row** (`select.spec.browser.test.ts`) compares with a literal `0.38` that the row states, with `source`: `md.comp.menu.list-item.disabled.label-text.opacity`, set "Menu (baseline)", store release `2026-11-19_06-20-01`; `reviewed`: the change's date; `reason`: that token is deprecated, the select's own sets give no disabled opacity for the menu's item, and `md.comp.menus.standard` is the expressive menu's set. It no longer calls `resolveMaterialTokens`.
- **The measurements' `reason`** says which sets were consulted: neither the select's sets nor the baseline menu's give them, and `md.comp.menus` is the expressive menus' set.
- **`createSpecialMenuTokens`'s comment** (`src/select/styles/utils.ts`) names no `md.comp.menus` token. It says that the opacity is the baseline menu's, which `md.comp.menu.list-item.disabled.label-text.opacity` gave before its deprecation, and that no current token of the select's or the baseline menu's sets gives the three measurements.
- **The report's OD-1 bullet and the comment bullet** say the same, and the report records this ruling.
- **Witness,** in Chromium: the select spec file passes unmutated, and the opacity mutation (`0.38` → `0.5`) fails the two opacity rows on the drawn value, as before. The size reading stays byte-identical. CI's `verify` covers the other engines.

**RD-86 property 5** is corrected on this branch, in the same commit as this ruling.

## OD-1 withdrawn: the select menu's reads are removed

**Ruled 2026-12-01 by the architect,** on the owner's ruling relayed by the coordinator, read at `41290c78f`. **The owner withdrew OD-1's confirmation.** The 8, 12 and 12 came from the baseline menu's redline and table, and material-x implements Material 3 Expressive. OD-3 stands. This supersedes the [ruling above](#ruling-on-406s-reviewer-1-the-select-menus-sets) in what it concluded: the requirement of the select's menu is the expressive menu, and the ruling's reading of the store still holds, since it described the menu that the select draws today.

**The four reads have no requirement that today's drawn values meet.** The expressive menu gives the item's inline space as 16 and draws the container, the item and the icons differently ([#414](https://github.com/ausginer/material-x/issues/414)). Which expressive token, if any, gives the container's block padding is #414's to decide. So:

- **Not a literal cited to the baseline menu.** Its source is the requirement's own, by RD-86 property 2, and the owner has withdrawn the baseline menu as the requirement. A row citing it would assert a requirement that no record holds.
- **Not the expressive tokens now.** Two of the four rows would fail on today's drawn values, and the block padding's token isn't chosen. #414 changes the package and these rows together.
- **Not the package's values.** RD-86 property 2 rejects the package as a literal's source.

**So #406 removes the four reads** (8 rows, for the two variants), and #414's rows replace them. #406 still meets RD-86 property 5 for the other 22 reads, and property 5 now says so. The menu's other rows read tokens that the package selects, through `effective`, as RD-86 property 3 says, and stay until #414 changes the selection.

**The implementer changes, in #406:**

- **`select.spec.browser.test.ts`:** remove the rows _"should pad the menu in its block axis"_, _"should pad each item in its inline axis"_, _"should separate an item's parts by its gap"_ and _"should draw a disabled item's label at its opacity"_, with `MENU_PADDING_BLOCK`, `MENU_ITEM_PADDING_INLINE`, `MENU_ITEM_GAP`, `MENU_ITEM_DISABLED_OPACITY` and their provenance blocks, and any helper or import left unused. One comment where they were says that the menu's block padding, the item's inline padding, the gap and a disabled item's opacity have no row until the menu draws the expressive menu (#414).
- **`createSpecialMenuTokens`'s comment** (`src/select/styles/utils.ts`) cites no source as the requirement of these four values. It says that they are the baseline menu's, which the select's menu draws until it draws the expressive menu (#414). No value changes.
- **The report:** OD-1's bullet says that the owner withdrew its confirmation on 2026-12-01, and that its 8 reads are removed for #414. The counts become 22 reads changed and 8 removed. The witness table and `checks/witness.txt` keep the select menu's four mutations only as a record of what they showed before the removal, or drop them, and say which.
- **Witness,** in Chromium: the select spec file passes. No row's expectation changes, and no read is added, so the probe isn't run again. The size reading stays byte-identical. CI's `verify` covers the other engines.

**RD-86 property 5** is corrected on this branch, in the same commit as this ruling.

## Risks

- **A value confirmed on a page that later changes:** the `reviewed` date records when the page said it. No instrument watches the page.
- **A motion entry with a twin:** `expressive.fast-effects` and `standard.fast-effects` have the same curve and duration, so a mutation to the twin proves nothing. Each mutation above draws a different curve and duration.
