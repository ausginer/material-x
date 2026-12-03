# The 48dp press target for material-x's controls — plan

**Planned 2026-12-02 by the architect, on `material-x/touch-target-1`,** for #449, requested by the coordinator. Read at `origin/main` `645d9f52a`, with `#448`'s decision and plan read on `material-x/switch-1` at `b1564f535`. The decision is [`repo:RD-95`](../decisions/RD-95.md), recorded on this branch, with two questions for the owner, which are answered ([ruling](#ruling-of-2026-12-02-on-the-owners-answers)). **It waits on #448:** the implementation starts from `main` after #448's pull request merges (`RD-95` property 7). The labels `PT-…` are local to this plan.

**#455's closure acceptance is recorded here,** at `8e24b6d90`, on the condition that `verify` passes there ([record](#closure-acceptance-of-455-on-2026-12-03)).

**#462's closure acceptance is recorded here,** at `64b19b19d`, where `verify` passed ([record](#closure-acceptance-of-462-on-2026-12-03)).

## The answer in short

- **The switch's design, for every control:** `RD-93` property 8.1's target, a box at least 48dp in each axis around the control's box, centred, with no paint and no layout, sized by one rule of a shared sheet in `src/core/styles/`. A press, a hover and a pointer's pressed state on it are the control's.
- **Which controls** (449-Q1 (a)): each control drawn under 48 in an axis at a size its tokens give. That is the buttons, link buttons, switch buttons, icon buttons and switch icon buttons at `xsmall` and `small`, the split button's parts, the checkbox, the radio, the slider at `xsmall` and `small`, and the switch. Options, menu items and list items sit edge to edge, and get none.
- **What takes the press depends on the control's category** (`repo:RD-81`). It is an empty element inside a native `<button>` or `<a>`, the `<input>` itself in a native control, and an empty element of the shadow tree for the switch's host box. The split button has none of its own: its parts are a button and an icon button.
- **A connected group's members extend along the block axis only,** so that no target takes presses inside a neighbour's box 2dp away. A standard group's gaps already keep them apart.
- **A target past a scroll container's end edge lengthens its scrollable area** by up to 10dp. By 449-Q2 (a), that is accepted, and each component page says so.
- **The order:** after #448 merges, on a branch from `main`, adopting the sheet that #448 adds. It isn't stacked on `material-x/switch-1`.

## Inputs

`RD-13`, `RD-24`, `RD-81`, `RD-86`, `RD-93` (on `material-x/switch-1` at `b1564f535`), `RD-95`; `RF-94` (#148); #448, #449; `switch-plan.md` on `material-x/switch-1` at `b1564f535`; the token store at its release `2026-11-19_06-20-01` ([reading](checks/store-sizes.txt)); Jetpack Compose's Material 3 at androidx `58ecb9740a35` ([reading](checks/compose-target.txt)); at `645d9f52a`: the templates of the buttons, icon buttons, switch buttons, link button, split button, checkbox, radio and slider, `ButtonCore.ts`, `IconButtonCore.ts`, `CheckableCore.ts`, `ripple.ts`, `useClickActivation.ts` in `@ydinjs/core`, and the sheets of the button, checkbox, slider and connected button group.

## Readings

1. **The store gives no general target** ([reading](checks/store-sizes.txt)). One token in the store has `target` in its name, the search bar's avatar's, and no set that material-x draws has one. The sizes under 48 are the `xsmall` and `small` buttons and icon buttons, the checkbox's and the radio's 40 state layer, the `xsmall` and `small` sliders' 44 and the menu item's 44.
2. **Compose's minimum interactive size** ([reading](checks/compose-target.txt)) reserves 48 in its layout around every clickable surface, the buttons and FABs among them, and around its icon buttons, checkbox, radio, slider, switch, interactive list items and split button. The split button's parts get no minimum of their own, and its menu items none.
3. **The spec pages:** the switch's measurements table gives a 48 target, and the owner read the same on the checkbox's (`RD-93`). The other pages weren't read. Their page content, which the site loads as JSON, was refused to this session.
4. **The controls at `645d9f52a`:**
   - **Native containers:** `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` are a `<button class="host">` or `<a class="host">` that is the control's box, with `position: relative` and no clipping. The host is `display: contents`. Their cores are `useButtonCore` and `useIconButtonCore`, and the ripple and its hover layer live in the native element.
   - **Native controls:** `mx-checkbox` and `mx-radio` are a 40 host box with an invisible `<input>` of the state layer's size in it, through `useCheckableCore`. `mx-slider`'s invisible `<input type="range">` covers its track, which is as high as the handle. `useClickActivation` forwards to the input only a click whose target is the host itself, so a click on another shadow element reaches no input.
   - **A composite:** `mx-split-button` is an `mx-connected-button-group` with an `mx-button` and an `mx-icon-button` in it.
   - **The connected group** sets private custom properties on its members through `::slotted(*)` for their corners.
   - **Disabled:** the button's and the checkbox's disabled sheets set `pointer-events: none` on the box, which the target inherits.
5. **#448's target** (SW-D1, SW-D3, SW-T9): a sheet of its own in `src/core/styles/`, with one rule for an element of no paint and no layout, at least 48px in each axis and centred on its host's box, which names no switch. The switch adds an element and adopts the sheet. #448 isn't implemented yet.

## Design

### PT-D1 — The sheet

#448 adds it. This unit gives it one more input: **a group can turn off the inline extension of its members' targets** (`RD-95` property 4). Then the target's inline size is the member's own box. The mechanism is the implementer's, within these properties. The connected group's private custom properties on `::slotted(*)` are a precedent that needs no script. The sheet still names no control, and it states no size other than 48.

The target is **at least the control's box** in each axis (`RD-95` property 2). It is sized from the box the control draws, not from a token, so a public size override keeps it centred and at least 48.

### PT-D2 — Native containers

`button.tpl.html`, `icon-button.tpl.html`, `link-button.tpl.html`, `switch-button.tpl.html` and `switch-icon-button.tpl.html` each get an empty element inside the native `<button>` or `<a>`, with the sheet's rule. The core that builds each, `useButtonCore` or `useIconButtonCore`, adopts the sheet, so each size and variant has it. At `medium` and larger, the rule extends nothing.

- The element is empty and has no role, so it adds no node to the accessibility tree and nothing to the button's name. It has no `part` and no public custom property.
- A press on it is a press on the native element: activation, `:active` and the expressive press, a link's navigation, and the ripple. The ripple starts where the pointer is, outside the box, inside its clipped layer.
- A disabled control takes no press on it, by the inherited `pointer-events: none`. That includes a link button in a disabled group (#404's rows).

### PT-D3 — Native controls

`mx-checkbox`, `mx-radio` and `mx-slider` adopt the sheet, and **the `<input>` takes the target's box**. No element is added (`RD-95` property 3).

- **The checkbox and the radio:** the input is 48 by 48, centred on the 40 host box. The indicator, the icon, the state layer and the focus indicator keep their places, because the input draws nothing.
- **The slider:** the input's block size is at least 48, centred on the track. Its inline size and its thumb's travel don't change, so a press sets the value at its inline position as it does on the track.
- `CheckableCore.ts` is shared by the checkbox and the radio, so both change together. Their rows run unedited (#448's rule on shared modules).

### PT-D4 — The composite and the groups

- **`mx-split-button`** changes nothing of its own: its parts are a button and an icon button (PT-D2), in a connected group.
- **`mx-connected-button-group`** turns off its members' inline extension (PT-D1), so a member's target is its own width and at least 48 high. The split button's parts get the same through its connected group.
- **`mx-button-group`** changes nothing: its members take the whole target, and its between-space keeps every target out of a neighbour's box (`RD-95` property 4).

### PT-D5 — The pages

Each component page with a target says, in a few sentences: the control takes presses in a 48dp target around what it draws, without taking more room in the layout; a control placed nearer than that to another gives up the band between them to the later one; an ancestor that clips its overflow clips the target; and, by 449-Q2's answer, the scroll container's padding (`RD-95` properties 5 and 6). The pages: `button.mdx`, `link-button.mdx`, `icon-button.mdx`, `switch-button.mdx`, `switch-icon-button.mdx`, `split-button.mdx`, `connected-button-group.mdx`, `checkbox.mdx`, `radio.mdx`, `slider.mdx`, and `switch.mdx` for property 6, which #448 doesn't state.

## Stages

One unit, on a branch from `main` after #448 merges, and one pull request:

1. **The probe,** in Chromium, Firefox and WebKit, with real input, on plain elements rather than material-x's:
   - an empty absolutely positioned element inside a 32px-high `<button>` and inside an `<a>`, in a shadow tree, reaching 8px above and below: a press on it activates the button and follows the link;
   - an `<input type="checkbox">` and an `<input type="radio">` 48 square on a 40 host, and an `<input type="range">` 48 high on a 44 track: a press 3px outside the host's box toggles the box or sets the value at that inline position;
   - `:host(:hover)` matches while the pointer is on each target;
   - the button's accessible name and node count with the element and without it, in Chromium's tree;
   - a host flush with a scroll container's block end, with no padding: `scrollHeight` with the target and without it;
   - two 32px buttons 2px apart: a press 1px inside the earlier one's box, where the later one's target reaches.

   The probe is committed under `probes/` with its reading under `checks/`. It decides nothing that `RD-95` hasn't decided (_Stopping boundary_).

2. **The sheet's group input** (PT-D1).
3. **The controls** (PT-D2 to PT-D4), their pages (PT-D5) and their rows.

## Waiting on the owner

Nothing. 449-Q1 and 449-Q2 are answered ([ruling](#ruling-of-2026-12-02-on-the-owners-answers)). The implementation waits on #448's merge alone, which brings the sheet (`RD-95` property 7).

## Stopping boundary

The implementer stops and returns to the architect if:

- **the probe** finds, in an engine, a press on a target that doesn't activate its native element or input, a host that doesn't match `:hover` while its target is hovered, or a target that adds a node or changes a name;
- the probe's scroll or overlap reading differs from `RD-95` property 5 or 6;
- **a visual baseline changes:** the target has no paint, so a changed baseline is a defect, not a re-recording;
- **a row that passes on `main`** fails, other than a row that this plan changes;
- the connected group's inline switch needs a script.

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails.

- **`tests/press-target.browser.test.ts`** (`test-component`), a package row over a table of each element and size of `RD-95` property 1, with its expected box:
  - **PT-T1, the press:** for each, a pointer's press 1px inside the target's edge, past the control's box in each extended axis and on both sides, activates the control once. A button and a switch button fire `click`, a link button's `click` isn't cancelled and follows its `href`, a checkbox and a radio fire `click`, `input` and `change`, and a slider fires `input` and `change` with the value at the press's inline position. A press 1px outside the target activates nothing. **Witness:** without the sheet adopted, the inside rows fail.
  - **PT-T2, the hover:** the pointer 1px inside the target, past the box, draws the hover state layer, and leaving the target removes it. **Witness:** the same.
  - **PT-T3, an axis that isn't extended:** at `medium`, and inline for a labelled `xsmall` button at least 48 wide, a press 1px past the box activates nothing. **Witness:** with the target as the box plus 16 in each axis, this row fails.
  - **PT-T4, disabled:** a disabled control of each category, a button in a disabled group, a link button in a disabled group, and a checkbox in a disabled fieldset take no press and draw no hover on the target. **Witness:** with `pointer-events: auto` on the target, the row fails.
  - **PT-T5, the layout:** each control's box is the same with and without the sheet.
- **`tests/button-group/button-group-target.browser.test.ts`:**
  - **PT-T6, a connected group:** with `xsmall` narrow icon buttons, and in an `xsmall` split button, a press 1px inside each member's box, at both inline edges, activates that member, and a press 7px above a member activates it. **Witness:** without the connected group's inline switch, the icon group's press 1px inside an earlier member's trailing edge activates the later member. The split button's rows can't show it: its parts are 48px or wider at `xsmall`, so neither is extended inline, and its rows witness the block extension and each part's own presses.
  - **PT-T7, a standard group:** with `xsmall` narrow icon buttons, a press 7px past a member's inline edge, in the gap, activates that member. A press 1px inside each member's box activates that member. **Witness:** with the standard group turning off its members' inline extension too, the 7px row fails.
- **`tests/core/press-target.spec.browser.test.ts`** (`test-visual-contract`): for each element and size of the table, the target's box in each axis is the larger of the control's box and 48, centred on the control's box. Each measure is compared in Firefox's 1/60px layout unit, the width and the height within 2 units and each centre within 1 ([ruling](#ruling-of-2026-12-03-on-the-rechecks-recheck-2)). The 48 is a literal with `RD-86` property 2's provenance, its source `RD-95` property 2, which names the spec pages' measurements tables. Within a connected group, the inline size is the member's. With `--md-button-container-height` at 24px on a default-size button, and at 64px on a `large` one, the target stays centred and is 48 and 64 high. The 64px row reads `large` because a button's block size is capped at its size's container height, a defect older than this unit with a finding of its own. **Witness:** with the sheet's 48 at 44, every extended row fails.
- **Unchanged rows:** the accessibility rows (`axe.browser.test.ts`, each element's name rows) and the visual rows pass unedited. The pull request doesn't carry `record-baselines`, because nothing that a row draws changes.
- **Changed rows:** the 24 overflow rows of `tests/slider/slider.browser.test.ts`, whose container gets the target's block extension as its block-end padding ([ruling](#ruling-of-2026-12-03-on-the-sliders-overflow-rows)).

## Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `complete` and for each entry whose core changes, by composition (`CONTRIBUTING.md` §15).

## What the unit delivers

On one pull request, with `Closes #449`:

- the sheet's group input in `src/core/styles/`;
- the templates of PT-D2, the cores' adoption of the sheet, `CheckableCore.ts`, the slider, and the connected group's sheet;
- the pages of PT-D5;
- the rows above, and the probe and its reading;
- `RD-95`'s status sentence, and a report in this directory.

## Out of scope

- **`mx-switch`'s target,** which #448 delivers. This unit adds only the scroll sentence to `switch.mdx` (PT-D5).
- **`RF-94`'s repair,** which moves `mx-checkbox` and `mx-radio` onto the switch's core and their target onto its element (`RD-95` property 3).
- **The target of a control not on `main`,** such as the menu's items, which get none (`RD-95` property 1). A new control's plan applies property 1.
- **`accessibility.md` and `architecture.md`:** a documentation unit after the merge, with its own pull request.

## Questions for the owner

In [`RD-95`](../decisions/RD-95.md#questions):

- [449-Q1: which controls take presses in the 48dp target?](../decisions/RD-95.md#449-q1--which-controls-take-presses-in-the-48dp-target) Answered (a): every control drawn under 48 in an axis, except the items that sit edge to edge.
- [449-Q2: may a target lengthen a scroll container's scrollable area?](../decisions/RD-95.md#449-q2--may-a-target-lengthen-a-scroll-containers-scrollable-area) Answered (a): yes, and each page says so.

## Record entries

- **[`repo:RD-95`](../decisions/RD-95.md)** — the press target of every control. Its number came from `.scripts/next-id.sh` on 2026-12-02.

## Proposed queue items

For the coordinator, after this unit merges, in [`work-queue.md`](../../.agents/docs/work-queue.md)'s form:

1. **A documentation item:** _`accessibility.md` doesn't say that material-x's small controls take presses in a 48dp target around what they draw. When done, it says which controls do and what a page must leave around them. Size: small._ It can go with #448's documentation item.

## Ruling of 2026-12-02 on the owner's answers

**Ruled by the architect** on the owner's answers to `RD-95`'s 449-Q1 and 449-Q2, relayed by the coordinator. `RD-95` records them, and is amended with them.

- **449-Q1 (a):** every control drawn under 48 in an axis at a size its tokens give takes the target, as _The answer in short_ lists them. Options, menu items and list items take none.
- **449-Q2 (a):** a target past a scroll container's end edge lengthens its scrollable area, by up to 8dp in the block axis and 10dp in the inline axis, and each component page with a target says so (PT-D5).
- **Each answer is the recommendation,** so the design, the stages, the stopping boundary and the rows don't change. The implementation waits on #448's merge alone.

## Closure acceptance of #455 on 2026-12-03

**Accepted by the architect at `8e24b6d90`, on the condition that `verify` passes there,** on the coordinator's task. #455 implements #448, the switch whose target this unit extends to the other controls, and this plan depends on its merge. The record is here, and not on `material-x/switch-1`: a commit there would have moved the head and restarted `verify`. The coordinator reads `verify`'s run 47127348680 on that head, and the owner merges only after it passes. Until it passes, nothing here is accepted.

- **What the head adds to the last clean recheck.** Reviewer B's third recheck was clean at `22fa8836b`. After it:
  - `6f7f7a38b` merges #456, the bot's baselines, which adds only the 10 PNGs under `packages/material-x/tests/switch/__screenshots__/`;
  - `8e24b6d90` merges `main` at `5e65f413d`. The branch's diff against `main` after the merge is byte-identical to its diff against the merge base before it, so the merge changes none of the branch's own lines.
- **The baselines.** There are 10, one for each row of `switch.visual.browser.test.ts`: states in each direction, the disabled matrix, hovered, focused and pressed in each selection, and forced colours. I read each one.
  - Forced colours draws `Highlight`, `HighlightText`, `CanvasText` and `GrayText`, as `RD-93` property 12 says. Chromium's emulated `Highlight` and `GrayText` are the navy and dark red that the slider's accepted forced-colours baseline shows.
  - The hovered, focused and pressed selected handle is `primary-container`, as the tokens give it. In the default theme it is close to `primary`, so the handle blends with the track. The owner accepted this, and #458 tracks it as a theme issue, so it isn't a finding of #455.
- **The switch plan's deliverables** (_What the unit delivers_), each present at the head:
  - `src/switch/`: the element, its template, its sheet and tokens, `switch.mdx` and `switch.stories.tsx`;
  - its entries in `files.json`, `package.json`'s `files` and `react.ts`;
  - the stage-1 probe and its reading;
  - the report, `switch-report.md`, with Brotli sizes for `switch/switch` and `complete`;
  - `RD-93`'s status sentences: the decision with its first four amendments, and the fifth and sixth amendments, each **Implemented** by #455.
- **What the acceptance rests on.** The feature proof and its three rechecks under `.plan/reviews/switch-1/`, the last one clean, and this reading of the head. I ran no tests myself. Verifying the engines is `verify`'s job on the head.
- **Owed after merge, as the switch plan proposes:**
  - the documentation item for `architecture.md`, `accessibility.md` and the README, which can go with #417;
  - this unit, which starts from `main` (`RD-95` property 7).

## Ruling of 2026-12-03 on the slider's overflow rows

**Ruled by the architect** on the implementer's stopping-boundary question, relayed by the coordinator. 24 rows of `tests/slider/slider.browser.test.ts` that pass on `main` fail in Chromium with the slider's target: _"layout in ltr/rtl › should have no scrollable overflow at 0/1/99/100"_ and _"› with the indicator shown for … › should stay between the ends without overflow at the fraction 0/1"_. Each puts the default slider, 44 high, flush with the block end of an `overflow: auto` container that has no block-end padding, and finds `scrollHeight` 2px more than `clientHeight`. The 2px is the target's extension past the container's padding edge, which `RD-95` property 6 and 449-Q2 (a) accept. The inline assertion holds.

- **The rows keep their purpose and their equality:** the slider's drawn parts, its handle, track and indicator, add no scrollable overflow.
  - Their container gets a `padding-block-end` equal to the target's block extension. The row reads the extension from the boxes, as half the difference between the input's and the host's block sizes, and doesn't write 2px as a literal.
  - A comment cites `RD-95` property 6. The padding is the remedy that property 6 has each component page give: a scroll container whose end padding is at least the extension doesn't scroll.
  - The change goes in `createContainer` or in each row, as the implementer prefers.
  - The padding covers only the band below the host's box. The slider draws nothing there, because its handle is the host's block size, so no drawn part can hide in it.
  - The inline assertion and its container stay as they are.
- **Not (b), comparing `scrollHeight` with `clientHeight` plus the target's 2px.** It would put the target's geometry into a row about the indicator and the handle. The row would then fail when the target changes for a reason that has nothing to do with them. The target's size and the scroll extension already have their own rows (PT-T5 and the press-target spec rows) and the probe's reading of property 6.
- **No other row changes for this.** A row that passes on `main` and fails for the same cause, a target past a scroll container's end padding edge, is ruled by this one when its purpose is the control's drawn parts. Any other failing row still stops the unit.

## Ruling of 2026-12-03 on the report's two questions

**Ruled by the architect** on the two questions of the [report](touch-target-report.md#for-the-architect) at `8da8a6920`, relayed by the coordinator.

- **The 64px spec row reads a `large` button.** `.host`'s `max-block-size` is the size's container height, so `--md-button-container-height` can't raise a button above it, though the published JSDoc says that it overrides the height. The cap is older than this unit and is a finding of its own. At `large`, 64px is under the cap, so the row still shows that the target follows a box that the property sets. Nothing in `RD-95` changes.
- **PT-T6's group switch is witnessed by the icon group's rows.** The split button's parts are 58.7 and 50px wide at `xsmall`, so neither is extended inline in any group, as `RD-95` property 4 allows. Its rows stay, and witness the block extension and each part's own presses. PT-T6's witness sentence says so.

## Ruling of 2026-12-03 on the recheck's `recheck-2`

**Ruled by the architect** on `recheck-2` of the review of #462 at `55ae8e29c`, relayed by the coordinator. Unmutated in Firefox, 7 rows of `tests/core/press-target.spec.browser.test.ts` fail. They are `mx-button`, `mx-link-button` and `mx-switch-button` at `xsmall` and `small`, and _"with --md-button-container-height at 24px › should stay centred and be the larger of 48px and the box"_. Each reads a text button's target 47.9667 wide against 48, two of Firefox's 1/60px layout units short, and the row allows one.

**The row's tolerance is widened. The target doesn't change, and neither does `RD-95`.** Property 2's _"at least 48dp"_ holds at the engine's layout precision. The sheet computes each of the target's two inset edges from the control's box. The engine stores each edge in its layout unit, so each can be up to one unit from the computed one. So the target's size in an axis can be up to two units from the computed size, and its centre up to one. No 462-Q2.

- **Why not an exact target:**
  - The shortfall is 1/30px, which is less than a device pixel at any device-pixel ratio in use. A press lands on the same rounded geometry that is measured here, so no press that a person makes tells the two apart.
  - Rounding each inset outward, or adding a `min-inline-size` to the target, changes the sheet that every control adopts, for an effect that nothing a user sees or does can show. Every control would ship those bytes for nothing ([`CONTRIBUTING.md`, _Priorities, in order_](../../CONTRIBUTING.md#priorities-in-order), item 2).
  - A `min-inline-size` beside both insets over-constrains the box. The engine then drops the inline-end inset, so the target is no longer centred by construction.
- **The row:**
  - Each measure is compared in Firefox's layout unit, 1/60px, the coarsest of the three engines.
  - The difference between the measured and the expected value is rounded to the nearest whole unit before the comparison, so a value read back with single precision doesn't count as an extra unit. The rounded difference is at most 2 for the width and the height, and at most 1 for each centre.
  - The constant's comment says why, and cites this ruling.
  - The expected box stays the larger of the control's box and 48, centred on it.
- **The witness stands:** with the sheet's 48 at 44, every extended row misses by 4px, 240 units, and fails in each engine. A row that misses by more than the tolerance is a new finding, because the target then misses by more than the engine's rounding of its two edges.
- **No other row changes.** PT-T1 presses 1px inside the target's edge, 60 units, which the rounding doesn't reach.

## Closure acceptance of #462 on 2026-12-03

**Accepted by the architect at `64b19b19d`, where `verify`'s run 47144456739 passed,** on the coordinator's task. #462 implements this plan and `RD-95`, and closes #449. It merged on 2026-12-03 as `3af840896`. The acceptance was given before the merge, on the condition that `verify` passed on that head, and the coordinator read the run. The record was written after the merge: a commit on `material-x/touch-target-1` would have moved the head and restarted `verify`.

- **The head.** After the plan, the branch has #455's acceptance record (`c0ea539aa`), a merge of `main` (`35b667481`), the implementation (`fa46b505d`, `c78ba2bf3`, `f9938ba2c`), `RD-95`'s status (`8da8a6920`), the remediation of review-1 to review-3 (`55ae8e29c`), a merge of `main` at `909ca0384` (`ea8748ff4`), and recheck-1's and recheck-2's remediation (`64b19b19d`). The merge `ea8748ff4` changes none of the branch's own lines: its diff against `909ca0384` is byte-identical to `55ae8e29c`'s against `52dce99d0`.
- **The deliverables** (_What the unit delivers_), each present at the head:
  - the sheet's group input, `--_press-target-min-inline-size`, in `src/core/styles/press-target/`, which names no control and states no size other than 48;
  - the `.press-target` element in the five native containers' templates, with `useButtonCore` adopting the sheet;
  - the `<input>` as the target in `mx-checkbox`, `mx-radio` and `mx-slider`, each adopting the sheet after its own sheets. The slider's input keeps the track's inline size;
  - the connected group turning off its members' inline extension on `::slotted(*)`, with no script;
  - the pages of PT-D5, `switch.mdx`'s scroll sentence included;
  - the rows of _Tests by layer_, the probe and its reading, the witnesses W1 to W9, the report, and `RD-95`'s status sentence, **Implemented** by #462.
- **The rulings are carried out:**
  - the slider's 24 overflow rows pad their container by the extension read from the boxes;
  - PT-T6's witness is the icon group's, and the spec row's 64px case reads `large`;
  - the spec row compares in Firefox's 1/60px unit, the sizes within 2 units and the centres within 1, and W9 fails the 24 extended rows in each engine.
- **No visual baseline changes.** The branch's diff against `main` has no file under `__screenshots__`, and the pull request didn't carry `record-baselines`.
- **What the acceptance rests on:**
  - the feature proof of review-1 to review-3, its rechecks recheck-1 and recheck-2, and the reviewer's last recheck at `64b19b19d`, which had no findings. The coordinator relayed them, and they aren't committed in the record;
  - the reviewer's mutations M1 to M8 at `8da8a6920`, which stand because the source hasn't changed since;
  - this reading of the head. I ran no tests myself. `verify`'s run on the head verified the engines.
- **Not findings:**
  - the report's _Rows_ said that the spec row compares within one layout unit, and it is corrected with this record;
  - the checkbox's and the radio's `position: relative` is commented "For ripple", though it is also the target's containing block.
- **Owed after merge:**
  - the documentation item for `accessibility.md` (_Proposed queue items_);
  - #463, the button's height cap, found while ruling on this unit;
  - the owner's uncommitted edit of `checkbox.mdx` in the main checkout, which overlaps this unit's Accessibility list (the report's _Files that the owner's uncommitted work also changes_).

## Revisions

- **2026-12-02** — written, with `RD-95`.
- **2026-12-02, the ruling on the owner's answers** ([above](#ruling-of-2026-12-02-on-the-owners-answers)), with `RD-95` amended. Until then:
  - the status sentence said _"with two questions for the owner. **It waits on the owner and on #448:** 449-Q1 and 449-Q2 are open, and the implementation starts from `main` after #448's pull request merges (`RD-95` property 7)."_;
  - _The answer in short_ said _"(449-Q1, recommended (a))"_ and _"449-Q2 asks whether that's acceptable, and recommends (a), that it is, with each component page saying so."_;
  - _Waiting on the owner_ said _"**449-Q1 and 449-Q2,** in `RD-95`, each with a recommendation. For an answer other than the recommendation, the architect amends `RD-95` and this plan before implementation."_ and _"**#448's merge,** which brings the sheet (`RD-95` property 7)."_;
  - _Questions for the owner_ said _"Recommended (a)"_ for each.
- **2026-12-03, #455's closure acceptance** ([above](#closure-acceptance-of-455-on-2026-12-03)), recorded here on the coordinator's direction. Nothing else in the plan changed.
- **2026-12-03, the ruling on the slider's overflow rows** ([above](#ruling-of-2026-12-03-on-the-sliders-overflow-rows)). _Tests by layer_ gained _Changed rows_. Until then, the plan listed no row of `main` that it changes.
- **2026-12-03, the ruling on the report's two questions** ([above](#ruling-of-2026-12-03-on-the-reports-two-questions)). PT-T6's witness and the spec row's 64px case changed. Until then, the witness said _"the press 1px inside the earlier member's trailing edge activates the later one"_, for both groups, and the spec row said _"With `--md-button-container-height` at 24px and at 64px"_, at no stated size.
- **2026-12-03, the ruling on `recheck-2`** ([above](#ruling-of-2026-12-03-on-the-rechecks-recheck-2)). The spec row's bullet in _Tests by layer_ gained its tolerance. Until then, it stated none.
- **2026-12-03, #462's closure acceptance** ([above](#closure-acceptance-of-462-on-2026-12-03)), recorded here on the coordinator's direction after the merge. The report's _Rows_ item on the spec row now states the tolerance of the ruling on `recheck-2`. Until then, it said _"within one layout unit (1/60px, Firefox's), because a text button's width is fractional."_ Nothing else in the plan changed.
