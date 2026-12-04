# A split button's sizes, chevron and corners — implementation report

**Implemented 2026-12-03 by the implementer, on `material-x/split-button-size-1`,** against [the plan](split-button-size-plan.md) at `540dd608a`, for #471 r1, #473 r1 and #143. Chromium only. CI runs the three engines.

## What changed

- **SB-D1:** `split-button.ts` mirrors `size` onto the host as a custom state, as `ButtonGroupCore` does.
- **SB-D2:** the split button's sheet gives `mx-icon-button` the size's `--_trailing-button-icon-size` as its `--_icon-size`. The `--md-icon-size` line and its TODO are gone.
- **SB-D3:** the offsets are literals in `split/main.styles.css`, `--_menu-icon-offset`, 0 while `open`. A closed trailing part's start padding is `trailing-button.leading-space` less the offset, and its end padding `trailing-button.trailing-space` plus it. The padding transition centres the chevron as the split button opens.
- **SB-D4:** `split/tokens.ts` renders each size package onto the two parts, `:host(:state(<size>)) :is(mx-button, mx-icon-button)`, with its own renderer. A declaration from the split button's tree beats the connected group's `::slotted` declarations and inherited values. The hovered package also renders for a part with the keyboard's focus, `:where(mx-connected-button-group:state(focus-visible)) > …:focus`. The hovered selector excludes a part in the `disabled` state. Each state's selector is one pseudo-class more specific than its size's resting one, and pressed comes last, so it wins. The sheet gives a pressed part a full `--_container-shape`, and an open trailing part a full `--_container-shape` and `--_inner-corner`. The old rule that made a pressed trailing part a pill is gone.

## Rows

- **SB-T0:** `visual-contracts.node.ts` registers `split-button.<size>` from `split/tokens.ts`'s `sizeTokens`. `visual-contracts.node.test.ts` resolves each size's hovered inner corner, which fails if an ID names the wrong size.
- **SB-T1 to SB-T6:** `tests/button/split-button.spec.browser.test.ts`, 92 rows.
- **Changed:** in `button-group-rtl.spec.browser.test.ts`, the split row _"should have its outer corners at the outer side while pressed"_ reads `split-button.small`'s pressed inner corner and full outer corners for both parts, in the four directions.
- **SB-V1:** `tests/button/split-button.visual.browser.test.ts`, one capture `split-button-sizes.png`: a filled split button with an icon and a label at each size, closed and open, with the chevron's glyph from `keyboard-arrow-down.ttf`. The baseline isn't recorded: it waits for #469, as the plan's [order](split-button-size-plan.md#baselines) says.

`tests/button` and `tests/button-group` in the `browser` and `spec` projects, and `tests/axe.browser.test.ts`: 781 rows pass in Chromium. Reading 8's rows pass unchanged.

## Witnesses

Each mutation was applied to the implementation, the spec file and the RTL file were run in Chromium, and the source was restored.

| Mutation | Rows that fail | The plan's expectation |
| --- | --- | --- |
| SB-D1 removed | 50: SB-T1 at xsmall, medium, large and xlarge, and small passes; SB-T2's open rows at medium, large and xlarge; every SB-T2 closed row, SB-T3 and SB-T4 row at medium, large and xlarge; SB-T5 at xsmall, large and xlarge | met |
| SB-D3 removed, the tokens' paddings | 10: every closed SB-T2 row | met |
| SB-D2 reverted to `--md-icon-size` | 15: every SB-T3 row, and every SB-T4 row | met |
| SB-D1 and SB-D2 removed | 56: every SB-T4 row | met |
| SB-D4 removed: the packages render on the host, as at `540dd608a`, with the old pressed and open rules | 55: every SB-T5 resting, hovered, focused and pressed row; the open rows; both SB-T6 rows; the changed RTL row in the four directions | **not met for the open rows** ([below](#deviations)) |
| The disabled exclusion removed from the hovered selector | none | **not met** ([below](#deviations)) |

## Deviations

- **SB-T6's witness can't fail.** A disabled part's `.host` has `pointer-events: none` (`button/styles/default/disabled.styles.css`), and the property inherits to its slotted content. So a pointer over a disabled part hits the connected group, the part never matches `:hover`, and the exclusion changes nothing in Chromium. The rows pass with or without it. The exclusion stays, as SB-D4 says. It decides only when a page gives the part's `.host` pointer events back through `::part(leading-impl)` or `::part(trailing-impl)`. #473 property 6's witness sentence, _the row fails when the hover rule doesn't exclude a disabled split button_, is false at this head. The rows move the pointer with `commands.pointerMove`, because Playwright's `hover` waits for a target that takes pointer events and times out.
- **SB-T5's open rows fail without SB-D4.** The plan expected them to pass. Each open row also reads the leading part's resting corners, as #473 property 5 requires, and without SB-D4 those are the connected group's. The open trailing part is a pill with and without SB-D4.
- **`--md-button-group-inner-corner-size`** set on a split button now also overrides a hovered or focused part's inner corners, and not only the resting ones. The connected group's `::slotted(*)` rule reads it before `--_inner-corner-corner-size`, and the split button's hovered size is a value of that property. A pressed part keeps its own corners. No row reads it.
- **A pressed part of a `shape="square"` split button** has full outer corners, as SB-D4 states for every pressed part. No row reads it.

## The probe on the head

[`checks/split-probe-head.txt`](checks/split-probe-head.txt): Chromium, with the implementation over `540dd608a`. At each size the paddings, the chevron's size and offset, the trailing part's width and the corners at rest, hovered, pressed and open are Material's values in #471 and #473.

## Size

Brotli in bytes, `aube exec just size-reading` at `540dd608a` and with the change:

| Row                   | Base  | Head  | Change |
| --------------------- | ----- | ----- | ------ |
| `button/split-button` | 7849  | 8001  | +152   |
| `complete`            | 39210 | 39235 | +25    |

The split button's sheet grows with the per-size offsets, the focused selectors and the descendant selectors of every size block. Between the same two readings, rows that don't import the split button moved too: `text-field/text-field` by +54, and five button rows by −6 to +11. Those moves can't be attributed to this change, so `complete`'s figure carries that much noise.

## Review-1: the chevron's offset in Firefox

Reviewer B's feature proof at `feb8e4540` found three offset rows failing in Firefox (CI run 47176815305): large closed RTL read 2.99994 for 3, xlarge closed LTR 5.99998 for 6, and xlarge open −0.00002 for 0. The offset rows now compare within one layout unit, 1/60px, Firefox's and the coarsest of the three engines, as `press-target.spec.browser.test.ts` does for `repo:RD-95`. The offset is the difference of two boxes' centres. Each of Firefox's readings is far inside one unit, and SB-D3's mutation moves the chevron by 1px or more. The spec file passes in Chromium, Firefox and WebKit (276 rows). With SB-D3's mutation, every closed offset row fails in each engine (30 rows).

## Remediation of review-2 to review-5

Against the plan's [rulings](split-button-size-plan.md#rulings-on-the-feature-proof) and [the remediation](split-button-size-plan.md#the-remediation) at `a1b6c0e55`, for #473 r2. Chromium for the witnesses.

- **Source:** `split/main.styles.css` gives a pressed part with `:state(square)` its own `--_container-shape-square`, the value its size sheet gives it at rest, and every other pressed part a full `--_container-shape` as before. The parts take `:state(square)` from the connected group's context, so the rule needs no change to `mx-button`, `mx-icon-button` or the group. The icon button's per-size square shape equals the button's, 12, 12, 16, 28 and 28px. The open rule doesn't change. It has the pressed square rule's specificity and comes after it, so an open trailing part stays a pill.
- **SB-T5's pressed rows:** after the first reading, each row keeps the press, moves the pointer 16px below the split button, confirms that the part matches `:active`, and reads again. The comment on `expectHeldPress` gives review-4's reason.
- **SB-T6:** the row's page sheet gives `mx-split-button::part(leading-impl)` and `::part(trailing-impl)` `pointer-events: auto`. The row confirms that the part matches `:hover` before it reads.
- **SB-T7:** `mx-split-button square corners`, 25 rows. At each size, each part at rest, each part pressed with both readings, and the split button open. The outer corners are compared with `container.shape.square` from `button.size.<size>`, the package `mx-button` selects that token in.

The spec file has 117 rows. They pass in Chromium, and in Firefox and WebKit (234 rows). `tests/button` and `tests/button-group` in the `browser` and `spec` projects pass in Chromium (725 rows). SB-V1 draws no pressed or square part, so its baseline doesn't change.

### Witnesses

Each mutation was applied, the spec file run in Chromium, and the source restored.

| Mutation | Rows that fail | The plan's expectation |
| --- | --- | --- |
| A pressed part's outer corners full, as at `feb8e4540`: the square pressed rule removed | 10: every SB-T7 pressed row, on its first reading | met |
| The split button's pressed outer-corner declarations removed | 20: every SB-T5 and SB-T7 pressed row, on its first reading | met |
| The pressed selector removed from `createPartRenderer` | 20: every SB-T5 and SB-T7 pressed row, each on its second reading | met |
| The disabled exclusion removed from the hovered selector | 2: both SB-T6 rows, on the corners, after the `:hover` check passes | met |

The third mutation wasn't run in Firefox or WebKit here. The recheck runs it in the three engines, as the plan says.

### Size

Brotli in bytes, `aube exec just size-reading`, at `a1b6c0e55` and with the change:

| Row                   | Base  | Head  | Change |
| --------------------- | ----- | ----- | ------ |
| `button/split-button` | 8001  | 8022  | +21    |
| `complete`            | 39284 | 39343 | +59    |

The split button's sheet gains the square pressed rule. Between the same two readings, rows that don't import the split button moved too: `button/button` by +12, `text-field/text-field` by +6, and four other button rows by −1 to −16. Those moves can't be attributed to this change, so both figures carry that much noise.

## Recheck-1: an open trailing part pressed

Against the plan's [ruling on the recheck](split-button-size-plan.md#ruling-on-the-recheck), for #473 r3 property 5. No source change.

- **Rows:** _"should keep an open trailing part a pill while it is pressed"_, one per size in _mx-split-button corners_ and in _mx-split-button square corners_, 10 rows. Each opens the split button, presses the trailing part, confirms that it matches `:active` and that the split button is still `open`, and compares both parts' radii: the trailing part's four with half its height, the leading part's with its resting corners in its shape.
- **Results:** the spec file's 127 rows pass in Chromium, and 254 pass in Firefox and WebKit.
- **Witness, in Chromium:** with `:host(:state(open)) mx-icon-button` moved before the `:state(square):active` rule, the 5 square rows fail on the trailing part's outer corners, which read the square shape (12, 12, 16, 28 and 28px) where a pill is expected. The round rows pass, because both rules give a round part full outer corners.

## State

SB-V1's baseline was recorded on GitHub's runner by #479, merged into the branch at `8776b8e66`. The remediation doesn't change what SB-V1 draws, so the branch isn't labelled `record-baselines` again. The recheck that the plan names follows.
