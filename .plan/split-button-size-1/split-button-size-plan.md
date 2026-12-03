# A split button's sizes, chevron and corners — plan

**Planned 2026-12-03 by the architect, on `material-x/split-button-size-1`,** for #471 and #473, requested by the coordinator. Read at `origin/main` `48d1729c0`. #471 was at revision 0 and is amended to revision 1 with this plan ([below](#the-amendments)). #473 is registered at revision 0 and amended to revision 1. No decision states their properties, and this plan mints none. The unit also delivers the rows that #143 (`repo:RF-89`) asks for. The labels `SB-…` are local to this plan. **Ready for the implementer,** after the [order against #469](#baselines) is read. Nothing waits on the owner.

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
- **A pressed part** has the size's `inner-corner.pressed.corner-size`, and its outer corners stay full. That holds for the trailing part while the split button is closed, so a pressed trailing part isn't a pill any more.
- **An open split button's trailing part** stays a pill, its four corners full, hovered, focused or pressed.
- **A disabled split button's parts** keep their resting corners when hovered or focused.

Pressed wins over hovered and focused, and open over all three. The existing `border-radius` transition with the split button's press easing applies to each change.

How the hovered and pressed packages are rendered onto the parts, with a renderer of the split button's or with rules in its sheet, is the implementer's. The connected group's sheet and its public `--md-button-group-inner-corner-size` don't change: set on a split button, it still overrides the resting inner corners, which no row reads.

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
- **SB-T5, #473 properties 1 to 5:** at each size and for each part: at rest, hovered with real pointer input, focused with Tab, pressed with the pointer commands, and with the split button open. Each reads both parts' four radii: the inner corners against the state's token, the outer ones against half the part's measured height, and the other part's against its resting values. The focused rows name `inner-corner.hovered.corner-size` through `resolveMaterialTokens` and cite the page's _States_ figures as the reason that no focused token exists. **Witness:** with SB-D4's declarations removed, every resting, hovered, focused and pressed row fails, and the open rows pass.
- **SB-T6, #473 property 6:** for each part of a disabled split button at the default size, hovered: its radii are the resting ones. **Witness:** with the disabled exclusion removed from the hovered declaration, both rows fail.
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
- SB-T0 to SB-T6, the RTL row's change, and SB-V1 with its baseline, recorded as [above](#baselines);
- a short report in this directory, with the witnesses' readings, the probe rerun on the head, and the sizes.

## Out of scope

- **The connected group's own corners** and its `--md-button-group-inner-corner-size`.
- **A split button's leading part that has only an icon,** which the page draws and no row reads here.
- **Keyboard focus's indicator,** which `button-group-focus.spec.browser.test.ts` covers and SB-D4 doesn't move.
- **The chevron's rotation and its timing,** which don't change.

## The amendments

- **#471, revision 1, by the architect, with this plan.** The trailing part's paddings that r0's property 2 required are Material's tokens, which the page's redline draws only for an open split button. A closed one's chevron is off centre (reading 4). Property 2 now requires the offset while closed and the tokens' paddings while open. The witnesses now take each value from tproc as the `test-visual-contract` skill says, where r0 named `resolveMaterialTokens` for each. _What happens_ gains the offset, and _Evidence_ the probe and this plan.
- **#473, revision 1, by the architect, with this plan.** Property 3's witness sentence was garbled at registration, and is rewritten. _Evidence_ gains this plan.

## Revisions

- **2026-12-03** — written, with #471 and #473 amended to revision 1.