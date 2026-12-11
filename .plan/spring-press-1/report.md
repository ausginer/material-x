# Spring press — implementation report

**#522, `repo:RD-156`, pull request #698,** on `material-x/spring-press-1`. The implementation is 3e7e8833b. The base for the readings is 1b72af5a6: the plan's commit 7830f18fb with `origin/main` merged. Every reading here is from Chromium.

## What was built

- **`src/button/press.ts`** tracks the press of property 3 and moves the host's `--_press` with `Spring`, from the press tokens' `--_press-stiffness` and `--_press-damping`.
  - It shares the ripple's `TOUCH_DELAY_MS`, which `ripple.ts` now exports; the ripple's state machine is unchanged.
  - A disconnection forgets the press's sources, and `set(0)` brings the value to rest. `to(0)` can't: it reads its parameters from the computed style, which a disconnected host doesn't have.
  - `useButtonBehavior` attaches the press, ends it whenever the button becomes disabled, and passes its starts and ends to the group through the member's receiver, as `GroupMember.press`.
- **`src/button/press.runtime.ts`** registers `--_press` and `--_squeeze-before` and `--_squeeze-after` as `<number>`, and the six resting and pressed lengths that `.host` mixes. Each name is a whole string literal.
- **The tokens.**
  - Each package keeps its `pressed` state, which the spec contracts read; S2-1's existing rows pass unchanged. `pressAtRest` (`button/styles/utils.ts`) appends that state's shape and spring to the resting state as `container.shape.pressed`, `press.stiffness` and `press.damping`. `isPressedGeometry` keeps the scoped renderer from writing a pressed block that holds only geometry.
  - The split button appends `inner-corner.corner-size.pressed`, and its renderer has no pressed case.
  - The groups render their pressed paths nowhere. A member path, `::slotted(*)`, takes the connected group's pressed inner corner and the standard group's width spring.
  - The standard group's `interaction.easing` and `interaction.duration` go: nothing reads them now.
  - No compiled button or group sheet has an `:active` rule that sets a corner, a space or a padding.
- **`.host`** (`button/styles/default/main.styles.css`) declares the resting and pressed outer and inner corners and the resting spaces as typed values, and mixes them by `--_press`.
  - Each physical corner is the outer corner, or the inner one where `--_inner-<corner>` is 1. The connected group and the split button set those flags in place of their `--_border-radius` lists, with the RTL swap kept.
  - The inline padding is `space × (1 + multiplier × (press × hasNeighbour − squeeze))`. Outside a standard group, the multiplier is 0.
  - The transition list has the colours on the fast effects row and the six lengths on the fast spatial row. The build multiplies both by `--_motion`.
- **The split button.** Its parts' pressed outer corner is declared at rest. The open trailing part's corners are full both at rest and pressed. The `.tail` transition of `border-radius` went: the part's host is `display: contents`, so it animated nothing. The chevron's transition stays.
- **The standard group.** `button-group.ts` keeps a pair of springs per member, and on each press start or end, and each change of the members, moves each member's squeezes to its neighbours' presses. A member that leaves comes to rest at once. The group's sheet gives each member the multiplier and its `--_has-before` and `--_has-after`, from `:first-child` and `:last-child`.
- **The public surface.** `--md-button-press-duration` and `--md-button-press-easing` are gone from `ButtonSharedCSSProperties`, from each `@cssprop` and from the sheet's comment. `button/spec-consistency.md` and `button-group/spec-consistency.md` describe the press.

## Rows

| # | Where | Rows |
| --- | --- | --- |
| S2-1 | `press.spec` | Each element of property 1 at each size: 40 rows, at press values 0 and 1, against the Material tokens. The existing pressed rows of `button-group.spec`, `button-group-rtl.spec` and `split-button.spec` pass unchanged, because `settleAnimations` finishes the press. |
| S2-2 | `press.spec` | `mx-button` and `mx-icon-button` at 50, 139 and 250 ms, and the peak of 1.0948 at 139 ms, within S1's bound of 0.001. Each corner is the mix within 0.5px. |
| S2-3 | `press.spec` | A release at 100 ms starts at 1.0111, follows the closed form from +4.988 per second at 5, 20 and 60 ms, and keeps the corner continuous. |
| S2-4 to S2-7 | `press.browser` | A pointer held off the button; `Space` and a loss of focus on four elements; no press on `mx-link-button` and none by `Enter`; a touch, with the delay's timer faked; disabled by the button's own attribute, its group's and a fieldset's; reconnected at rest. |
| S2-8 | `press.browser` | Forced colours, under #656's condition. |
| S2-9 | `press.spec` | A switch button's selection, a connected member's selection, and the split button's opening, each while the press is seeked. |
| S2-10 | `press.spec` | Settled paddings for a press on each of the three members and for `Space`, with the multiplier override. The group's width at 50, 139 and 250 ms of a press, and at 0, 50 and 139 ms after a release at 100 ms. |
| S2-11 | `press.spec` | A standard group's stiffness, and a connected member's own, against a lone button's duration for the same stiffness. |
| S2-12 | `press.browser` and `reduced-motion.browser` | A stubbed preference sets the press at once. The existing rows read the resting values' transitions at `0s`. |
| S2-13 | `press.spec` | The colour transitions of `.host` and the slotted icon, against the table. |
| S2-14 and S2-15 | `press.node` | The registered names, against the build's renaming map and the built sheet; no press timing in `custom-elements.json` or in any published `.d.ts`. |

**Touch.** The `touch` browser command runs in Chromium only, and a row may take no engine condition but #656's. So S2-6 dispatches touch `PointerEvent`s on the native button. The press itself is what those rows test.

**Existing rows whose expectations changed:**

- `reduced-motion.browser.test.ts`:
  - The button and closed split button cases expect `--_rest-outer-corner`, the resting corner's transition, in place of `border-radius`.
  - The `RD-149` multiplier row reads the same transition.
  - The `--md-button-press-duration` row goes with the property.
- `button-group.browser.test.ts`:
  - The rows on `group-before-pressed` and `group-after-pressed` go; S2-10 replaces them.
  - The whitespace row now reads the neighbours' settled `--_squeeze-*` and the member's `--_press` under a real press.
  - Its error row presses with a real pointer, because a dispatched `pointerdown` on the host never reaches the native button.
- `private-properties.browser.test.ts` passes with no new exception. The default sheet's reset layer unsets the eight values that `.host` declares and mixes. The connected group's layer unsets `--_container-shape-pressed`, which its `::slotted` rule reads.

All three projects pass on 3e7e8833b in Chromium: behaviour 3572 rows (13 skipped), spec 3327 (1 skipped), node 575. No visual row is expected to change, because the rows capture settled states. CI's visual job is the check.

## Witnesses

[`checks/witnesses.txt`](checks/witnesses.txt) has each mutation's diff size and its failing rows. Each mutation fails the rows the plan names:

- **S2-1.** The size packages' pressed value left out fails the medium, large and xlarge rows of `mx-button`, `mx-link-button` and `mx-switch-button`: 9 rows.
- **S2-2.** A `border-radius` transition kept beside the press fails the 6 course rows. A linear press value fails them and both peak rows.
- **S2-3.** A release by `set(0)` fails the release row.
- **S2-4.** A press that ends at `pointerleave` fails the held-off row.
- **S2-5.** No keyboard source fails the 8 `Space` rows. An `Enter` source fails the two `Enter` rows.
- **S2-6.** A touch press that starts at `pointerdown` fails the delay row and the cancel-during-the-delay row.
- **S2-7.** A press that ignores `disabled` fails the 4 disabled rows. The reconnection row passes, as it should: the mutation doesn't touch it.
- **S2-8.** A source that returns under forced colours fails the forced row.
- **S2-9.** The kept `border-radius` transition fails the split button's opening row only.
  - For the switch button and the connected member, the engine starts no `border-radius` transition when the corner changes: the change comes from the resting value's running transition.
  - Those two rows show the mix and the resting value's transition. The witness doesn't show that they would catch a `border-radius` transition.
- **S2-10.** The multiplier kept off `.host` fails the 5 settled rows. Neighbours set without a spring fail the 6 width rows.
- **S2-11.** The button's stiffness forced over the group's fails the standard group's row.
- **S2-12.** `Spring` ignoring the preference, in a rebuilt core, fails the reduced-motion row. No witness was run for a resting transition that the build doesn't multiply: the `#183` rows of `reduced-motion.browser` read those durations.
- **S2-13.** The colours on the spatial row fail the colours row.
- **S2-14.** A name built by concatenation fails the node row.

## The feature proof's remedy, 2026-12-11

On the [feature proof](../reviews/spring-press-1/feature-proof-claude.md), not accepted at `43614f76a`. Mutations: the review's [`run.sh`](../reviews/spring-press-1/probes/run.sh) in Chromium, Firefox and WebKit, [`checks/remedy-mutations.txt`](checks/remedy-mutations.txt).

- **The merge with `main`.** #692 replaced `RD-149`'s ancestor row with `RD-153` property 1's row for nested shadow trees, which read the inner `mx-button`'s `border-radius` transition. That transition is gone here, so the row reads `--_rest-outer-corner`, the resting corner's transition, as the button's other reduced-motion cases do. `RD-153` property 1 states that the multiplier reaches every host of nested shadow trees, and names no property of the button: the row still reads `--_motion` on the three hosts and the inner button's corner taking no time.
- **`reviewer-1`, S2-10.** The six rows read the members' extent, from the first member's box to the last's, where they read the group's own box, which is a block-level flex container and as wide as its containing block. The count of springs stays. `squeeze-half` fails 5 of the 6 in each engine, with the extent 1.2px to 2.6px off its rest. The sixth, 139 ms after a release at 100 ms, passes: the extent is then within 0.5px of its rest. `squeeze-set` fails the 6.
- **`reviewer-2`, S2-11.** The row gives the member's own shadow root `--_press-stiffness: 200` and `--_press-damping: 0.9`, and expects the member to read the standard group's `pressed.item.width.motion.spring` tokens and to press as a member without the sheet. A rule of the group's tree for its slotted members wins over the member's `:host`, so only the group's declaration can give the tokens. `button-spring-in-group` fails it in each engine: `[200, 0.9, 411]` where `[800, 0.6, 348]` is expected.
- **`reviewer-3`.** `spec-consistency.md`'s XS and S rows name the default sheet's `:host`, which declares the pressed corner that both sizes take.
- **`reviewer-4`.** The JSDoc of `createScopedDeclarationRenderer` is back on it.

## Size

Brotli, from `just size-reading` on the head and on the base, on the same machine. The JSON readings are [`checks/size-head.json`](checks/size-head.json) and [`checks/size-base.json`](checks/size-base.json).

| Row                                   | Base  | Head  | Change |
| ------------------------------------- | ----- | ----- | ------ |
| `button/button`                       | 5909  | 7319  | +1410  |
| `button/icon-button`                  | 6185  | 7592  | +1407  |
| `button/link-button`                  | 5928  | 7361  | +1433  |
| `button/link-icon-button`             | 6337  | 7719  | +1382  |
| `button/switch-button`                | 6463  | 7901  | +1438  |
| `button/switch-icon-button`           | 6890  | 8289  | +1399  |
| `button/split-button`                 | 9601  | 11003 | +1402  |
| `button-group/button-group`           | 4284  | 5365  | +1081  |
| `button-group/connected-button-group` | 5673  | 5930  | +257   |
| `complete`                            | 46890 | 48246 | +1356  |
| `badge/badge` (control)               | 1611  | 1617  | +6     |
| `card/card` (control)                 | 1641  | 1641  | 0      |
| `list/list` (control)                 | 889   | 889   | 0      |

No row grows by more than the plan's 3000 B bound.

- **The button rows** gain `Spring` and its solver, which no material-x entry imported before, the press module, the registrations and the mixes.
- **`complete`** gains less than a button row: it already carried more of the shared code.
- **The standard group** gains the springs of its neighbours.
- **`badge/badge`** grows by 6 B, and this unit doesn't touch the badge. The readings here can't say what causes it.

## Open

- `verify` on #698's head: CI reports it. These readings are Chromium only.
- The visual rows: the coordinator runs `record-baselines` if a visual row changes.
