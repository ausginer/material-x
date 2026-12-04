# A split button's sizes, chevron and corners — plan

**Planned 2026-12-03 by the architect, on `material-x/split-button-size-1`,** for #471 and #473, requested by the coordinator. Read at `origin/main` `48d1729c0`. #471 was at revision 0 and is amended to revision 1 with this plan ([below](#the-amendments)). #473 is registered at revision 0 and amended to revision 1. No decision states their properties, and this plan mints none. The unit also delivers the rows that #143 (`repo:RF-89`) asks for. The labels `SB-…` are local to this plan. **Ready for the implementer,** after the [order against #469](#baselines) is read. Nothing waits on the owner.

**Amended the same day after the feature proof of #477 at `feb8e4540`:** the [rulings](#rulings-on-the-feature-proof) on review-2 to review-5 change SB-D4 for a square split button, add SB-T7, change SB-T5's pressed rows and SB-T6, and amend #473 to revision 2. **The remediation is ready for the implementer** ([below](#the-remediation)). Nothing waits on the owner.

**#477's closure acceptance is recorded here,** at `6b4d08b0c`, where `verify` passed ([record](#closure-acceptance-of-477-on-2026-12-03)).

## The answer in short

- **The split button's host takes its size as a custom state,** as the connected group's host already does. Then its per-size sheet applies, and both parts get the split button's paddings at every size.
- **The chevron is sized through the trailing part's own icon size,** in place of `--md-icon-size`, which nothing reads.
- **While the split button is closed, the chevron sits off centre toward the leading part,** by Material's per-size offset. While it is open, it is centred.
- **The split button declares its corners on its parts,** where they beat the connected group's: its resting inner corners, its hovered, focused and pressed sizes on the part in that state, and full outer corners on a pressed part. A pressed trailing part is no longer a pill. An open one still is.
- **One new visual row** draws the five sizes. No existing baseline changes. Its baseline is recorded after #469 merges.

## Inputs

#471 r0, #473 r0, #143 (`repo:RF-89`, open) and the [coverage map](../visual-contract-coverage-1/coverage-map.md#mx-split-button)'s entry for the split button. At `48d1729c0`: `button/split-button.ts`, `split-button.tpl.html`, `button/styles/split/main.styles.css` and `tokens.ts`, `button/styles/utils.ts`, `button/styles/default/main.styles.css`, `ButtonCore.ts`, `button-group/ButtonGroupCore.ts`, `button-group/styles/connected/main.styles.css` and `tokens.ts`, `icon/styles/icon.ctr.css`, and the rows in `tests/button/split-button.browser.test.ts`, `tests/button-group/button-group-rtl.spec.browser.test.ts`, `button-group-focus.spec.browser.test.ts`, `button-group-target.browser.test.ts`, `tests/button/outline-width.spec.browser.test.ts` and `tests/support/visual-contracts.node.ts`. The store's `md.comp.split-button.<size>` sets. [`components/split-button/specs`](https://m3.material.io/components/split-button/specs), read in the spec copy at release `2026-11-19_06-20-01`: _Tokens & specs_, _States_ and _Measurements_, with its figures `specs-6` to `specs-9`. #469, the default theme's pull request, open.

## Readings

1. **The split button's host has no size state.** `split-button.ts` sets up its shadow root with `useCore` and transfers `color`, `size`, `shape` and `disabled` to the connected group in it. The group mirrors `size` into its own custom state (`ButtonGroupCore.ts`) and passes it to the parts by context. Nothing mirrors it on the split button's host, so `split/tokens.ts`'s `:host(:state(<size>))` blocks never apply. The probe found no size state on the host at any size, and the parts' paddings at the small size's values at every size.
2. **The paddings reach the parts once the variables are right.** `split/main.styles.css` maps `--_leading-button-*` and `--_trailing-button-*` onto the parts' `--_leading-space` and `--_trailing-space`. Those are declarations from the split button's tree, which beat each part's own `:host` rules, and the probe read the variables on each part's `.host`.
3. **`--md-icon-size` has no reader.** No sheet under `packages/material-x/src` reads it. `mx-icon` takes its size from its font size, which the icon button gives a slotted icon from `--md-button-icon-size` or `--_icon-size`. So the chevron is the icon button's size for the size: 24, 24, 24, 32 and 40px, where Material gives 22, 22, 26, 38 and 50.
4. **Material offsets a closed split button's chevron.** The _Measurements_ section states the chevron's offset from the centre while it is unselected: 1, 1, 2, 3 and 6dp at xsmall, small, medium, large and xlarge. Its redline (`specs-8`) draws a closed trailing part's paddings as 12/14, 12/14, 13/17, 26/32 and 37/49, and an open one's as the tokens' 13/13, 13/13, 15/15, 29/29 and 43/43. Each pair sums to the same width with the chevron, so the offset moves the chevron toward the leading part and leaves the part's width alone. No token gives the offset. The probe read the chevron at the centre in both states.
5. **The connected group's corners win over the split button's.** The group sets `--_inner-corner-corner-size` on its own host, and its pressed size on `::slotted(:active)`. The split button sets it on its own host, which only reaches a part by inheritance, so the group's value is the one a part reads. The group has no hovered size. A pressed member's outer corners are its own `--_container-shape`, which the button's pressed state changes. The split button's sheet gives a pressed or open trailing part a full `--_container-shape` and inner corner, from the split button's tree.
6. **Material's figures:** a part's inner corners change when it is hovered, focused or pressed, and the other part's don't (`specs-6`, `specs-7`). A pressed part keeps full outer corners. A pressed trailing part has rounded inner corners, and only a selected one is a circle. A focused part's inner corners are drawn as a hovered one's. The store gives no focused token, and its hovered and pressed sizes are equal at every size.
7. **Rows that pin today's corners:** in `button-group-rtl.spec.browser.test.ts`, _"should have its outer corners at the outer side while pressed"_ compares a pressed leading part with `button-group.connected.small`'s pressed inner corner and `button.size.small`'s pressed shape, and a pressed trailing part with a pill. Its other split rows compare a part with itself in the other direction, or an open trailing part with a pill, and hold.
8. **Rows that read the split button and hold:** `split-button.browser.test.ts`'s _"group's attributes"_ rows compare the leading part's background, start-start corner and height with an `mx-button`'s, which don't change. `button-group-focus.spec.browser.test.ts`'s split rows read the focus indicator's edge. `button-group-target.browser.test.ts` reads an xsmall split button's press targets, whose height doesn't change. `outline-width.spec.browser.test.ts` reads the parts' border width.
9. **No visual row draws a split button,** and no baseline has one. No package of the split button is registered in the bridge (`tests/support/visual-contracts.node.ts`).

The probe and its readings: [`checks/split-probe.browser.test.ts.txt`](checks/split-probe.browser.test.ts.txt), [`checks/split-probe-main.txt`](checks/split-probe-main.txt), Chromium, at `48d1729c0`.

## Design

### SB-D1 — The host's size state

`mx-split-button`'s host carries the custom state that its `size` names, and no other size state, as `ButtonGroupCore` does for a group: `size="large"` gives `:state(large)`, and no attribute or `small` gives none. The split button's `size` comes only from its own attribute, because no context gives it one. Then the existing `:host(:state(<size>))` blocks give each size's paddings and chevron size, and the inner `mx-button` and `mx-icon-button` read them as reading 2 says.

**Not chosen:** scoping the split button's blocks to the connected group's element, which has the state already. It would put the split button's sizes under another element's state, unlike every other per-size sheet in the package, for no saving.

### SB-D2 — The chevron's size

The split button's sheet gives the trailing part the size's `--_trailing-button-icon-size` as the value that its sheet sizes a slotted icon with. The line that sets `--md-icon-size` and its TODO go. A page's `--md-button-icon-size`, which the split button's JSDoc lists, still overrides it, because the icon button's sheet reads that property first. The icon button's block padding computes from the same value, so the part's height doesn't change.

### SB-D3 — The chevron's position

While the split button isn't `open`, the chevron's centre is the size's offset toward the leading part from the trailing part's centre, and the part's width is still the sum of the size's trailing spaces and icon size. While it is `open`, the trailing part's paddings are the size's `trailing-button.leading-space` and `trailing-button.trailing-space`, and the chevron is at the centre. The offsets are literals in the split button's tokens or sheet, with the page as their provenance in a comment: 1, 1, 2, 3 and 6px.

The recommended means is the padding: the closed part's inline-start padding is `trailing-button.leading-space` less the offset and its inline-end padding `trailing-button.trailing-space` plus it. That keeps the chevron in flow, mirrors in RTL with the logical paddings, and the button's padding transition moves the chevron to the centre as the split button opens. A transform on the chevron is the implementer's alternative, if the padding transition doesn't fit the open state's timing. The rows read the position, not the means.

### SB-D4 — The corners

The split button declares its corners on its two parts from its own tree, where they beat the connected group's `::slotted` declarations and inherited values:

- **At rest,** each part's inner corner size is the size's `inner-corner.corner-size`.
- **A hovered part** of an enabled split button has the size's `inner-corner.hovered.corner-size`. The other part keeps its resting size. The split button's tokens render the hovered size onto the hovered part, not onto `:host(:hover)`, which takes both parts.
- **A part with keyboard focus** has the hovered size: no token gives a focused size, and the page's figures draw it as the hovered one (reading 6). The parts' hosts match `:focus` and never `:focus-visible`, so the split button reads the keyboard's focus from the connected group's `focus-visible` state together with the part's `:focus`, or by another means that tells it from a pointer's focus.
- **A pressed part** has the size's `inner-corner.pressed.corner-size`, and its outer corners stay what they are at rest: full for the round shape, and the button's `container.shape.square` for the size when `shape="square"` ([ruling on review-2](#review-2--a-pressed-square-split-button)). That holds for the trailing part while the split button is closed, so a pressed trailing part isn't a pill any more.
- **An open split button's trailing part** stays a pill, its four corners full, hovered, focused or pressed, in either shape.
- **A disabled split button's parts** keep their resting corners when hovered or focused.

Pressed wins over hovered and focused, and open over all three. The existing `border-radius` transition with the split button's press easing applies to each change.

How the hovered and pressed packages are rendered onto the parts, with a renderer of the split button's or with rules in its sheet, is the implementer's. The connected group's sheet and its public `--md-button-group-inner-corner-size` don't change: set on a split button, it overrides the resting inner corners and, as the implementer found, the hovered and focused ones, and a pressed part keeps its own ([ruling on deviation 3](#deviation-3--the-groups-inner-corner-override)). No row reads it.

### SB-D5 — Nothing else changes

- `split-button.tpl.html` keeps its elements. A class or attribute that SB-D4's selectors need is the implementer's.
- The split button's JSDoc doesn't change: it lists no corner property, and its `--md-button-*` properties keep their meaning.
- The connected group, `mx-button` and `mx-icon-button` don't change.

## Rows

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. Each row's expectation comes as the `test-visual-contract` skill says: a token that the split button's package selects through the registered package's effective state, a token that it names by hand through `resolveMaterialTokens`, and a literal with its `source`, `reviewed` and `reason`.

- **SB-T0, the bridge:** `visual-contracts.node.ts` registers the split button's five size packages, `split-button.<size>`, from the signals that `split/tokens.ts` exports for its CSS. The node test of the registry covers them as it covers the others.
- **SB-T1, #471 property 1** (`tests/button/split-button.spec.browser.test.ts`, new): at each size, with and without an icon in the `icon` slot, the leading part's rendered inline-start and inline-end paddings are `leading-button.leading-space` and `leading-button.trailing-space`. **Witness:** without SB-D1, the xsmall, medium, large and xlarge rows fail.
- **SB-T2, #471 property 2:** at each size, closed: the chevron's centre is the offset literal toward the leading part from the part's centre, in LTR and with `dir="rtl"`. Open: the part's paddings are `trailing-button.leading-space` and `trailing-button.trailing-space`, and the chevron is at the centre. The literal cites the page's _Measurements_ section, `Menu icon offset when unselected`. **Witness:** without SB-D3, every closed row fails. Without SB-D1, the open rows fail at medium, large and xlarge.
- **SB-T3, #471 property 3:** at each size, the chevron's rendered box is `trailing-button.icon.size` square. **Witness:** with SB-D2 reverted to `--md-icon-size`, every row fails.
- **SB-T4, #471 property 4:** at each size, closed and open, the trailing part's border-box inline size is `trailing-button.leading-space` plus `trailing-button.icon.size` plus `trailing-button.trailing-space`, a named formula over the three tokens. **Witness:** without SB-D1 and SB-D2, every row fails.
- **SB-T5, #473 properties 1 to 5:** at each size and for each part: at rest, hovered with real pointer input, focused with Tab, pressed with the pointer commands, and with the split button open. Each reads both parts' four radii: the inner corners against the state's token, the outer ones against half the part's measured height, and the other part's against its resting values. The focused rows name `inner-corner.hovered.corner-size` through `resolveMaterialTokens` and cite the page's _States_ figures as the reason that no focused token exists. Each pressed row, after its first reading, keeps the press, moves the pointer to a point outside the split button and over neither part, and reads again with the same expectations ([ruling on review-4](#review-4--the-pressed-declaration-has-no-witness)). **Witness:** with SB-D4's declarations removed, every row fails, the open rows on the leading part's resting corners ([ruling on review-5](#review-5--property-5s-before-state)). With only the pressed selector removed, the pressed rows' second readings fail where the pointer's leaving ends the part's `:hover`.
- **SB-T6, #473 property 6:** for each part of a disabled split button at the default size, on a page that gives both parts pointer events back through `::part(leading-impl)` and `::part(trailing-impl)`, hovered: the part matches `:hover`, and its radii are the resting ones ([ruling on review-3](#review-3--sb-t6-cant-fail)). **Witness:** with the disabled exclusion removed from the hovered declaration, both rows fail.
- **SB-T7, #473 properties 1, 4 and 5 for `shape="square"`:** at each size, each part at rest, each part pressed with the same two readings as SB-T5's pressed rows, and the split button open. The outer corners are compared with `md.comp.button.<size>.container.shape.square` from tproc, as the `test-visual-contract` skill says, the inner ones as in SB-T5, and an open trailing part's four corners with half its height ([ruling on review-2](#review-2--a-pressed-square-split-button)). **Witness:** with a pressed part's outer corners full, as at `feb8e4540`, every pressed row fails. With the split button's pressed outer-corner declaration removed, every pressed row of SB-T5 and SB-T7 fails.
- **Changed:** `button-group-rtl.spec.browser.test.ts`'s split row _"should have its outer corners at the outer side while pressed"_ reads the split button's own pressed inner corner, `split-button.small`'s, and full outer corners, for both parts. Its comment that the trailing part is a pill while pressed goes. The row keeps both directions.
- **Unchanged:** the rows of reading 8, and the RTL file's other split rows. If one of them fails, the implementer stops ([below](#stopping-boundary)).

SB-T5's rows are the per-size reading of the corners that #143 asks for, and SB-T1 to SB-T4 its spaces and icon size. With SB-T0, they close #143.

## Baselines

**SB-V1, a new visual row** (`tests/button/split-button.visual.browser.test.ts`): one capture of a filled split button with an icon and a label at each of the five sizes, closed, and beside each one the same size open. It is the reviewed rendering that the owner compares with Material's figure, and the component's definition of done owes a curated visual row, which the split button has none of. It adds one baseline. No existing visual row draws a split button (reading 9), so no other baseline changes.

**The order against #469:** #469 re-records every baseline in the new default theme. SB-V1's baseline is recorded once, in that theme:

1. The implementation and its review go ahead while #469 is open. Behaviour and spec rows don't depend on the theme.
2. Once #469 has merged into `main`, the branch merges `origin/main`, and the role that opens or updates the pull request adds `record-baselines`, as `test-architecture.md` says.
3. If this unit is ready before #469 merges, its pull request waits for that merge, open and without the label. Recording SB-V1 in the old theme would put it among #469's re-recorded images for the owner a second time.

The branch doesn't change `.github/`, so the label needs no owner check.

## Engines

The mechanisms are custom states, cascaded custom properties across shadow trees, `:hover`, `:active` and keyboard focus, which engines implement alike for these selectors. The implementer runs Chromium, witnesses included, and CI runs the rows in the three engines. The unit changes source with pointer and focus states, so it asks for a feature proof, which the coordinator routes, and which follows the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) as written.

## Stopping boundary

The implementer stops and returns to the architect if:

- a row of reading 8, or a row that passes on `main` other than the changed RTL row, fails;
- a row needs an engine condition, or reads a different value in one engine;
- the focused state can't be told from a pointer's focus without changing the connected group or the parts;
- SB-D3's padding means and the open transition give a chevron that moves twice, and the transform doesn't fix it.

## Size

No limit applies before the first release (`repo:RD-24`). The implementer reports Brotli for `button/split-button` and `complete`, by composition (`CONTRIBUTING.md` §15).

## What the unit delivers

On one pull request, with `Closes #471`, `Closes #473` and `Closes #143`:

- SB-D1 to SB-D4;
- SB-T0 to SB-T7, the RTL row's change, and SB-V1 with its baseline, recorded as [above](#baselines);
- a short report in this directory, with the witnesses' readings, the probe rerun on the head, and the sizes.

## Out of scope

- **The connected group's own corners** and its `--md-button-group-inner-corner-size`.
- **A split button's leading part that has only an icon,** which the page draws and no row reads here.
- **Keyboard focus's indicator,** which `button-group-focus.spec.browser.test.ts` covers and SB-D4 doesn't move.
- **The chevron's rotation and its timing,** which don't change.

## Rulings on the feature proof

**Ruled 2026-12-03 by the architect,** on the coordinator's task, on the findings that Reviewer B's feature proof of #477 at `feb8e4540` routed to the architect. The review isn't committed in this record: the coordinator relayed it. Read with it: #471 r1, #473 r1, the [implementation report](split-button-size-report.md), and `split/main.styles.css` and `split/tokens.ts` at `8ff6b8123`, the store's `md.comp.button.<size>` and `md.comp.split-button.<size>` shape and corner tokens, and `test-architecture.md`'s _Engines in development and in review_. Review-1 went to the implementer and is fixed at `8ff6b8123`. Its tolerance of one layout unit meets #471 r1 property 2, which compares the chevron's position with the offset and doesn't ask for exact equality, so #471 isn't amended.

### Review-2 — a pressed square split button

**Ruling: a pressed part keeps the outer corners it has at rest, in either shape.** For `shape="square"`, that is the button's `md.comp.button.<size>.container.shape.square`, 12, 12, 16, 28 and 28px, and not the full corners that SB-D4 gave every pressed part. An open trailing part stays a pill in either shape. #473 is amended to revision 2 ([below](#the-amendments)), and SB-T7 adds the rows.

- **Why:** Material's figures keep a pressed part's outer corners unchanged from rest (reading 6), and Material gives the split button no square shape. The only intent its guidance shows for a split button's outer corners is that a press doesn't change them, and a square part that becomes a pill on press goes against it. SB-D4's _full outer corners_ said the same thing for the only shape that Material draws, and was written for it.
- **The open trailing part** is the split button's selected state: Material's `trailing-button.inner-corner.selected.corner-size` is 50%, and its own square buttons are round when selected (`md.comp.button.<size>.selected.container.shape.square` is circular). So a pill fits Material's square shape too.
- **Not chosen:**
  - The button's pressed morph, `md.comp.button.<size>.pressed.container.shape`, which Material gives standalone buttons in both shapes and which the split button's figures don't draw.
  - Removing `shape` from `mx-split-button`. Material has no square split button, but the attribute is documented public surface, and removing it is outside #471 and #473. That would be the owner's call in a unit of its own, and nothing here needs it.

### Review-3 — SB-T6 can't fail

**Ruling: the property holds, and its witness changes.** A disabled part's `.host` takes no pointer events, so in the default page it's never hovered, and the rows pass with or without the exclusion. A page can give the parts pointer events back through the documented `::part(leading-impl)` and `::part(trailing-impl)`, and then a disabled part without the exclusion takes the hovered corners, in the three engines. SB-T6's page does that, and each row confirms that the part matches `:hover` before it reads, so a pass can't come from a part that isn't hovered. #473 property 6's witness says so. The exclusion stays.

### Review-4 — the pressed declaration has no witness

**Ruling: the pressed rows read a press held while the pointer leaves the split button.** The store's hovered and pressed sizes are equal at every size, and a pointer press hovers the part, so a press in place can't tell the pressed declaration from the hovered one. A press held off the part is still a pressed part, which #473 property 4 covers. The pointer goes to a point over neither part, so that the other part's rows don't read a hover.

- In Chromium and Firefox the part then matches `:active` and not `:hover`, and the reading fails without the pressed declaration. WebKit keeps the part hovered, so there it reads the hovered size, which is the pressed size, and the reading passes either way.
- The row names no engine. Its comment says that an engine that keeps a pressed element hovered after the pointer leaves it doesn't tell the two declarations apart, because the store's sizes are equal. That is the reason that `test-architecture.md` asks a row to give when a mutation is caught in some engines and not in others. #473 property 4's witness says the same.
- **Not chosen:** a row in which the hovered and pressed sizes differ. No public property sets either size on a split button, and `--md-button-group-inner-corner-size`, which reaches the hovered size, isn't the split button's surface (deviation 3).

### Review-5 — property 5's before-state

**Ruling: wording only.** Without SB-D4, an open split button's leading part has the connected group's resting inner corners, so every open row fails, on that part. The trailing part's pill reads the same before and after. #473 property 5 now says so, and so does SB-T5's witness. The rows don't change.

### Deviation 3 — the group's inner-corner override

**Ruling: acceptable, with no row, as the reviewer found.** `--md-button-group-inner-corner-size` is the connected group's. `mx-split-button` doesn't document it, and it isn't part of the split button's surface: it reaches the parts only because the group is in the split button's shadow root. A hovered or focused part under it reads what it read at `48d1729c0`, where the split button had no hovered or focused size, so nothing regresses. SB-D4's paragraph on it is corrected. Whether a split button should take that property is a question for a unit that gives the split button a corner property, if one is ever asked for.

## The remediation

For the implementer, on `material-x/split-button-size-1` at `8ff6b8123` or later:

1. **Source:** a pressed part of a square split button keeps its resting outer corners. Today `split/main.styles.css` gives `mx-button:active` and `mx-icon-button:active` a full `--_container-shape`. A pressed part's `--_container-shape` becomes the one its shape gives it at rest: full for the round shape, the size's `container.shape.square` for the square one. The means is the implementer's, from the split button's tree, as SB-D4's other declarations are. If it can't be done without changing `mx-button`, `mx-icon-button` or the connected group, the implementer stops and returns here. The open rule doesn't change.
2. **SB-T5's pressed rows:** the second reading, a press held with the pointer outside the split button, as SB-T5 says. Before it reads, the row confirms that the part still matches `:active`. The comment gives the reason of review-4's ruling.
3. **SB-T6:** the page's sheet gives `mx-split-button::part(leading-impl)` and `mx-split-button::part(trailing-impl)` `pointer-events: auto`. The row confirms that the part matches `:hover` before it reads.
4. **SB-T7, new:** in `tests/button/split-button.spec.browser.test.ts`, as SB-T7 says: at each size, for `shape="square"`, each part at rest, each part pressed with both readings, and open. 25 rows.
5. **Witnesses, in Chromium,** in the report with their failing rows:
   - a pressed part's outer corners full, as at `feb8e4540`: every SB-T7 pressed row fails;
   - the split button's pressed outer-corner declaration removed: every pressed row of SB-T5 and SB-T7 fails;
   - the pressed selector removed from `createPartRenderer`: every SB-T5 and SB-T7 pressed row fails on its second reading;
   - the disabled exclusion removed: both SB-T6 rows fail.
6. **The report** gains a section for this remediation, with the size reading if the source change moves it.

The recheck repeats the third mutation in the three engines, and reads its WebKit result against the rows' comment.

## Ruling on the recheck

**Ruled 2026-12-03 by the architect,** on the coordinator's task, on recheck-1 of Reviewer B's recheck of #477 at `54bd02f07`, which the coordinator relayed. The recheck found review-1 to review-5 resolved in the three engines.

**Recheck-1, tier C: a row is owed.**

- **The mutation survived.** Moving `:host(:state(open)) mx-icon-button` before the `:state(square):active` rule fails no row in any engine.
- **Why the order matters.** The two rules have equal specificity, so their order decides that an open, pressed, square trailing part is a pill.
- **The state is a common one.** It is visible whenever a press closes an open split button, which is the usual way to close it.
- **SB-D4 already requires it:** open wins over pressed, in either shape. #473 r2 property 5 said only _hovered or not_.
- **Before the remediation,** both rules gave full corners, so their order changed nothing and no row was needed.
- **#473 is amended to revision 3:** property 5 now covers a pressed open trailing part, with a held-press row per size and shape.

**The row, for the implementer.** In `tests/button/split-button.spec.browser.test.ts`, one row per size in each corners `describe`:

- in _mx-split-button corners_ (SB-T5), _"should keep an open trailing part a pill while it is pressed"_;
- in _mx-split-button square corners_ (SB-T7), the same, with `{ shape: 'square' }` and the open row's outer function: full for the trailing part, `squareOuter()`'s value for the leading part.

Each row:

1. creates the fixture and sets `open`;
2. calls `press(fixture.parts.trailing)`;
3. in a `try`:
   - expects `fixture.parts.trailing.matches(':active')` (_"pressed"_) and `fixture.split.hasAttribute('open')` (_"open"_) to be `true`;
   - calls `expectCorners(size, fixture, 'trailing', fullOf(fixture.parts.trailing), outer)`, with the open row's outer function;
4. in a `finally`, calls `commands.pointerRelease()`.

It adds 10 rows.

**The witness.** With the open rule moved before the square pressed rule, the five square rows fail, on the trailing part's outer corners, in each engine. The round rows have no rule order to catch, and read the round half of the property.

**After the rows,** the pull request needs `verify` again on its new head, and the recheck reads the witness in the three engines. This ruling's commit wasn't pushed alone, so that `verify`'s run on `54bd02f07` wasn't cancelled. It goes with the implementer's rows.

## Closure acceptance of #477 on 2026-12-03

**Accepted by the architect at `6b4d08b0c`, where `verify`'s run 47194172561 passed,** on the coordinator's task. The run's first attempt failed one WebKit row in `tests/menu/menu.browser.test.ts`, outside the unit, and its second attempt passed. #477 merged through the merge queue as `8b9a926c9`, whose run 47320942899 passed. #477 implements this plan, and closes #471 at revision 1, #473 at revision 3 and #143 (`repo:RF-89`) at revision 0. The acceptance was given before the merge, while the run was in progress, on the condition that it passed, and the coordinator read the run. The record was written after the merge, because a commit on `material-x/split-button-size-1` would have moved the head and restarted `verify`. For the same reason, the acceptance comments were posted after the merge, which had closed the three issues: [#143](https://github.com/ausginer/material-x/issues/143#issuecomment-7409986367), [#471](https://github.com/ausginer/material-x/issues/471#issuecomment-7409986986) and [#473](https://github.com/ausginer/material-x/issues/473#issuecomment-7409987517).

- **The head.** After the plan (`540dd608a`), the branch has:
  - the unit, `feb8e4540`;
  - a merge of `main`, `e10efafbf`, which brought #469's theme and #467's height rule and changed none of the unit's mechanisms;
  - review-1's fix, `8ff6b8123`: the offset rows compare within one layout unit, 1/60px;
  - SB-V1's baseline, `8776b8e66`, recorded on GitHub's runner by #479, which the owner merged into the branch;
  - the [rulings on the feature proof](#rulings-on-the-feature-proof), `a1b6c0e55`, and their remediation, `54bd02f07`;
  - the [ruling on the recheck](#ruling-on-the-recheck), `b62033a32`, and its rows, `6b4d08b0c`.
- **The deliverables,** each present at the head:
  - **SB-D1 to SB-D4:** the host's size state, the chevron's size through the icon button's own icon size, the chevron's offset while closed, and the corners declared on the parts. A pressed part keeps its resting outer corners in either shape, and an open trailing part is a pill in either shape, pressed or not;
  - **the rows:**
    - SB-T0 in the bridge;
    - SB-T1 to SB-T7 in `tests/button/split-button.spec.browser.test.ts`, 127 rows, with the held-press readings, SB-T6's restored pointer events and SB-T7's square rows;
    - the RTL file's split row _"while pressed"_;
    - SB-V1;
  - **the report,** with the witnesses, deviations and sizes, for the unit and each remediation.
- **The rulings are carried out:** review-1, review-2 to review-5, deviation 3, and recheck-1. #471 needed no amendment. #473 was amended to revision 2 for review-2 to review-5, and to revision 3 for recheck-1.
- **One visual baseline is added, and none changes:** `split-button-sizes-chromium-linux.png`, SB-V1's, from #479. The branch's diff against `main` has no other file under `__screenshots__`. The remediations draw no pressed or square part in SB-V1, so its baseline stands, and CI's `chromium` job passes it.
- **What the acceptance rests on:**
  - **Reviewer B's feature proof at `feb8e4540`, in Chromium, Firefox and WebKit.** Material's paddings, chevron size and offset, trailing width and corners were rendered at every size, at rest, hovered, keyboard-focused, pressed and open. Each mechanism's mutation failed the same rows in the three engines. It routed review-1 to the implementer and review-2 to review-5 to the architect.
  - **The recheck at `54bd02f07`, in the three engines:**
    - review-1 to review-5 are resolved;
    - each remediation's mutation fails the same rows in each engine, apart from the pressed selector's in WebKit, which the rows' comment and #473 property 4 explain;
    - the probe's 300 readings per engine, of both shapes at every size, match #473 r2;
    - it routed recheck-1.
  - **Recheck-2 at `6b4d08b0c`:**
    - the ten rows follow #473 r3 property 5 and the ruling;
    - moving the open rule before the square pressed rule fails the same five square rows in each engine;
    - nothing under `packages/material-x/src`, `packages/tproc` or `packages/core` changed after `54bd02f07`;
    - the spec and RTL files pass, 195 of 195, in Chromium.
  - **The reviews** are committed with this record: the [feature proof](../reviews/split-button-size-1/feature-proof-claude.md) and the [recheck](../reviews/split-button-size-1/recheck-claude.md). The coordinator relayed recheck-2, and it isn't committed.
  - **Engines.** `verify`'s run on the head gives the three engines and the static checks. I ran no tests myself.
- **Size,** from the report: `button/split-button` 7849 → 8022 B Brotli, +173, and `complete` +25 then +59 at the two readings. Both carry noise from rows that don't import the split button. No limit applies before the first release (`repo:RD-24`).
- **`main` moved after the branch's last merge,** by #476, #482, #484 and #485.
  - #476 adds `md.comp.chips` and changes no existing token's selection or CSS value (its feature proof).
  - The others change records, documentation and the merge queue.
  - None changes what the rows read. A merge of `main` without a conflict keeps this acceptance (`repo:RD-96` property 2.2).
- **Before the merge, the pull request's description was brought up to date,** as asked here. It isn't a commit, so `verify` didn't restart. It said:
  - _"full outer corners while pressed"_, where a square part keeps its square corners;
  - _"SB-T1 to SB-T6"_, where SB-T7 was added;
  - that SB-V1's baseline isn't recorded yet, where #479 recorded it.

  `Closes #471`, `Closes #473` and `Closes #143` stayed, and the merge closed the three issues.

- **Not findings of this unit:**
  - WebKit keeps `:hover` on a part after a press released off it while the pointer moves away. That is the engine's hover tracking under Playwright. Each row builds a fresh fixture, so no row reads it.
  - The cancelled `webkit` jobs on earlier heads are #480's timeout, which #483 fixes.

## The amendments

- **#471, revision 1, by the architect, with this plan.** The trailing part's paddings that r0's property 2 required are Material's tokens, which the page's redline draws only for an open split button. A closed one's chevron is off centre (reading 4). Property 2 now requires the offset while closed and the tokens' paddings while open. The witnesses now take each value from tproc as the `test-visual-contract` skill says, where r0 named `resolveMaterialTokens` for each. _What happens_ gains the offset, and _Evidence_ the probe and this plan.
- **#473, revision 1, by the architect, with this plan.** Property 3's witness sentence was garbled at registration, and is rewritten. _Evidence_ gains this plan.
- **#473, revision 2, by the architect, with the [rulings](#rulings-on-the-feature-proof) on the feature proof.**
  - Properties 1 to 5 state a part's outer corners for either shape: half its height for the round shape, the button's square shape for the square one. A hovered, focused or pressed part keeps its resting outer corners, and an open trailing part is a pill in either shape (review-2).
  - Property 4's witness reads a press held with the pointer outside the split button, and says why an engine that keeps the part hovered doesn't tell the two declarations apart (review-4).
  - Property 5's before-state says that every row fails on the leading part (review-5).
  - Property 6 and its witness give the parts pointer events back through the documented parts (review-3).
  - _Evidence_ gains the feature proof, and _Not read_ drops the engines and keyboard focus, which the proof read.
- **#473, revision 3, by the architect, with the [ruling on the recheck](#ruling-on-the-recheck).** Property 5 covers a pressed open trailing part in either shape, and its witness adds a held-press row per size and shape (recheck-1).

## Revisions

- **2026-12-03** — written, with #471 and #473 amended to revision 1.
- **2026-12-03** — the [rulings](#rulings-on-the-feature-proof) on review-2 to review-5 and deviation 3, and [the remediation](#the-remediation). SB-D4 gives a pressed part its resting outer corners in either shape, where it said full. SB-T5's witness and its pressed rows, and SB-T6, change, and SB-T7 is new. The paragraph on the group's override now says that it reaches hovered and focused corners. #473 is amended to revision 2.
- **2026-12-03** — the [ruling on the recheck](#ruling-on-the-recheck): an open trailing part that is pressed stays a pill, with a held-press row per size in SB-T5 and SB-T7. #473 is amended to revision 3.
- **2026-12-04, #477's closure acceptance of 2026-12-03** ([above](#closure-acceptance-of-477-on-2026-12-03)), recorded here on the coordinator's direction after the merge, with the merge, the run's two attempts, the comments and the committed reviews. Nothing else in the plan changed.
