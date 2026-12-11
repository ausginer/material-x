# #698's feature proof: the button family's press on the runtime spring

The reviewer's feature proof of pull request #698, for #522, against [`repo:RD-156`](../../decisions/RD-156.md) and the [spring-press plan](../../spring-press-1/spring-press-plan.md). It reads branch `material-x/spring-press-1` at **`43614f76a`**, with the implementer's [report](../../spring-press-1/report.md). The implementation is `3e7e8833b`, `785aa00e4` adds the report, and `43614f76a` fixes two lint errors. The base is `1b72af5a6`.

**Verdict: not accepted at `43614f76a`.** The behaviour meets `RD-156`, but the unit is blocked and has two tier B findings.

- **The behaviour meets `RD-156` in the three engines.** Each required property holds, and some row catches the mutation that removes each property's mechanism, in each engine. On the clock, with no seeking, a standard group's members keep their extent within 0.031px during a press and its release, in each engine.
- **Blocked: `verify` has no run on `43614f76a`, and it can't have one.** The pull request conflicts with `main` in `tests/reduced-motion.browser.test.ts`, so GitHub starts no `pull_request` run. The merge also has to change a row of `main`'s: see [Blocker](#blocker-the-merge-with-main).
- **`reviewer-1`, tier B:** S2-10's six width rows read the group's own box, which doesn't change. They fail only when a spring is missing.
- **`reviewer-2`, tier B:** S2-11's row doesn't catch the plan's witness, a standard group's member that reads the button's spring tokens.
- **`reviewer-3` and `reviewer-4`, tier C:** a wrong row in `button/spec-consistency.md`, and a JSDoc block that has moved off its function.
- **Size:** each row grows by at most 1438 B Brotli, which is within the plan's bound of 3000 B. See [Size](#size).
- **Baselines:** the pull request has no proposal and no `record-baselines` label. The visual rows passed on `785aa00e4`, and the head must pass them again.

## Scope

- **Read:**
  - the diff from `origin/main` to `43614f76a`: `press.ts`, `press.runtime.ts`, `ButtonCore.ts`, `ButtonGroupCore.ts`, `button-group.ts` and `ripple.ts`;
  - the button and group sheets and token modules, and the compiled sheets of every `button/styles/*` and `button-group/styles/*` module, through `just debug`;
  - the two `spec-consistency.md` files and the elements' `@cssprop`s;
  - the four new or changed test files and `reduced-motion.browser.test.ts`;
  - `RD-156`, the plan, the report and its `checks/`.
- **Runs, in slot e at `43614f76a`, after `aube install` and core's `just build`, one engine at a time:**
  - **The affected files, unmutated, in Chromium:** `tests/button`, `tests/button-group`, `reduced-motion`, `private-properties`, `core/animations` and `core/press-target`. 34 files and 1398 rows passed, and the 6 node rows passed ([`checks/unmutated.txt`](checks/unmutated.txt)).
  - **Unmutated controls in Firefox and WebKit:** `press.spec`, `press.browser`, `button-group.browser`, `button-disabled-press` and `reduced-motion.browser` passed 404 rows in each engine. They are controls for the mutations and don't replace CI's reading.
  - **Mutations:** 20, applied by [`probes/mutate.sh`](probes/mutate.sh) and run by [`probes/run.sh`](probes/run.sh) and [`probes/all.sh`](probes/all.sh), each in Chromium, Firefox and WebKit ([`checks/mutations.txt`](checks/mutations.txt)).
  - **A probe on the clock:** [`probes/group-live.browser.test.ts`](probes/group-live.browser.test.ts) ([`checks/group-live.txt`](checks/group-live.txt)) samples a standard group's extent each frame. It ran unmutated and under three mutations, in the three engines.
  - **The merge with `main` at `1e2b8aba5`,** made in slot e without a commit and then aborted ([`checks/merge-main.txt`](checks/merge-main.txt)).
- **CI:** `verify` 48585604612 on `785aa00e4` failed only in `static`, which reported the two lint errors that `43614f76a` fixes. In that run, `chromium` passed 339 files, the button and group visual rows included, `firefox` passed 237 and `webkit` 236. Each job passed every affected file it runs. `43614f76a` reorders one import and destructures one assignment. It changes more than records, so that run is not the run that the [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) asks for. The Firefox and WebKit verdict waits for a run on the head after the merge.
- **Not covered:**
  - a real touch screen, and Safari, as the plan says;
  - the node rows' mutations: the implementer's record has S2-14's, and S2-15 has no witness;
  - my own size reading: I read the report's, see [Size](#size);
  - the 6 B growth of the `badge/badge` control row. The report leaves it unattributed, and I didn't attribute it either.

## The required properties

| Property | Mutation | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- | --- |
| 4, the end values | `pressed-left-out` | 9 | 9 | 9 | S2-1 at medium, large and xlarge |
| 2, the course | `linear` | 10 | 10 | 10 | S2-2 and the peak rows |
| 2, a release mid-flight | `release-set` | 4 | 4 | 4 | S2-3, and S2-10's release rows, by their count of springs |
| 2 and 6, no `border-radius` transition | `radius-transition` | 37 | 1 | 36 | Chromium and WebKit: S2-1 and S2-2. Firefox and Chromium: S2-9's split row |
| 6, typed resting values | `untyped-lengths` | 3 | 3 | 3 | The three S2-9 rows |
| 3, a pointer off the button | `pointerleave` | 1 | 1 | 1 | S2-4 |
| 3, `Space` | `no-key` | 8 | 8 | 8 | S2-5's `Space` rows |
| 3, no `Enter`, no key on a link | `enter` | 3 | 3 | 3 | S2-5's link and `Enter` rows |
| 3, a touch | `touch-at-down` | 2 | 2 | 2 | S2-6's delay and cancel rows |
| 3, disabled | `ignore-disabled` | 28 | 28 | 28 | S2-7's 4 rows, and 24 of #167's in `button-disabled-press` |
| 3, disconnected | `disconnect-kept` | 1 | 1 | 1 | S2-7's reconnection row |
| 3, forced colours | `forced-return` | 1 | 1 | 1 | S2-8 |
| 5, the multiplier on `.host` | `multiplier-off` | 5 | 5 | 5 | S2-10's settled rows |
| 5, neighbours on springs | `squeeze-set` | 6 | 6 | 6 | S2-10's width rows, by their count of springs (`reviewer-1`) |
| 5, neighbours' amount | `squeeze-half` | 5 | 5 | 5 | S2-10's settled rows. The 6 width rows pass (`reviewer-1`) |
| 5, neighbours 50 ms late | `squeeze-late` | 11 | 11 | 11 | S2-10, by the count of springs and the settled paddings |
| 5, neighbours a frame late | `squeeze-next-frame` | 0 | 11 | 11 | Firefox and WebKit: S2-10, by the count. `button-group.browser`: 0, 1, 1 |
| 2, the group's spring | `button-spring-in-group` | 0 | 0 | 0 | None (`reviewer-2`) |
| 7, colours on effects | `colours-spatial` | 1 | 1 | 1 | S2-13 |
| 8, reduced motion | `reduce-ignored` | 1 | 1 | 1 | S2-12, in a rebuilt core |

- **The differences between engines for `radius-transition` are what the plan's P1 reading predicts.** Firefox starts no transition of a property from a change that a Web Animation makes, so the course rows have nothing to catch there. The split button's opening row catches the mutation in Firefox and Chromium. In WebKit, S2-1 and S2-2 catch it. As the report says, S2-9's switch and connected rows catch it in no engine.
- **The differences for `squeeze-next-frame` come from timing.** Firefox and WebKit run the next frame later than the browser command returns, so the rows find one spring where they expect three. Chromium has run it by then, and the rows seek the three springs to one time, which hides the frame between their starts. On the clock, the mutation moves the extent by at most 0.06px in Chromium, 0.1px in Firefox and 1.375px in WebKit. This belongs to `reviewer-1`.
- **The implementer's mutations that I didn't repeat:** S2-14's node row, which doesn't depend on the engine. My own versions of the other witnesses replace the implementer's.

### The behaviour on the clock

Each member of a standard group of three is pressed with a real pointer, held for 100 ms and released. The probe samples each frame for 500 ms, with no seeking. The members' extent at rest is 208.70px.

- **Unmutated, the extent moves by at most 0.031px in Chromium, 0px in Firefox and 0.031px in WebKit.** The member's spring and its neighbours' springs share one start time in each engine. `RD-156` property 5 holds.
- **The probe catches a change of width.** `squeeze-late` moves the extent by up to 3.4px in Chromium, 3.3px in Firefox and 4.3px in WebKit. `squeeze-half` moves it by up to 2.6px in each engine.
- **The group's own box is 1232px in every sample, in every engine, under every mutation.** This is the reading for `reviewer-1`.

### Other checks

- **No compiled button or group sheet has an `:active` rule that sets a corner, a space, a padding or a radius.** The `:active` rules left set colours.
- **No source outside the list item names `--md-button-press-duration`, `--md-button-press-easing`, `--_press-duration`, `group-before-pressed`, `group-after-pressed` or `--_interaction-direction-*`.**
- **The colours keep their time under reduced motion.** `reduced-motion.browser.test.ts` classes every custom property as motion and the colours as keeping their time. It reads `.host`'s six lengths at `0s` and its colours at their duration under the preference.
- **#692 changes no pressed value and no transition that the plan names.** It changes only `ripple.ts`'s comment and the multiplier's mechanism. The plan's stopping condition for #671 doesn't apply.

## Size

The report's Brotli readings, base `1b72af5a6` and head `3e7e8833b`, on one machine:

- **Each button row grows by 1382 B to 1438 B.** That is `Spring` and its solver, which no material-x entry imported before, plus the press module, the registrations and the mixes. The plan expected about 1 kB for `Spring` alone.
- **`complete` grows by 1356 B. `button-group` grows by 1081 B, which is the neighbours' springs. `connected-button-group` grows by 257 B.**
- **The controls:** `card/card` and `list/list` don't move, and `badge/badge` grows by 6 B, which the report doesn't attribute.

CONTRIBUTING.md doesn't fail this growth:

- **§15:** the report measures every affected row by composition, against the base on one build, with control rows.
- **§7:** `Spring` reaches only the entries that press a button, and the press is the feature itself.
- **§0:** the press costs one Web Animation per press and per neighbour. It reads layout in no animation frame.

No row exceeds the plan's bound of 3000 B. `43614f76a` doesn't change what is measured.

## Blocker: the merge with `main`

- **What blocks.** `origin/main` has 7 commits that the branch doesn't. #692 (`525ab4306`, for #671) changes the same hunk of `tests/reduced-motion.browser.test.ts` as this branch. It replaces `RD-149`'s ancestor row, which this branch changed to read `--_rest-outer-corner`, with `RD-153` property 1's row for nested shadow trees. GitHub starts no `pull_request` run while the pull request conflicts, so `verify` has no run on `43614f76a`.
- **What the merge must change.** `main`'s new row reads the `border-radius` transition of the split button's inner `mx-button` and expects at least one. This branch removes that transition. On the merge, with the conflict resolved to `main`'s side, that row fails in Chromium: `expected [] to not deeply equal []`. With the row reading `--_rest-outer-corner`, it passes. The 149 other rows of the three files pass. See [`checks/merge-main.txt`](checks/merge-main.txt).
- **Routing.** The implementer merges `main`, carries `RD-153`'s row onto the resting corner's transition, and records why in the report, as the plan asks for each changed row. A recheck reads `verify` on that head.

## reviewer-1: S2-10's width rows don't read a width

- **Tier:** B. The behaviour holds on the clock, so no consumer sees a difference. But the rows that the repository relies on for `RD-156` property 5 can't fail for a change of width.
- **Current behaviour.**
  - The six rows _should keep the group's width at … ms_ compare `group.getBoundingClientRect().width` with its value at rest.
  - The standard group's host is `display: flex`, a block-level box, so its width is its containing block's: 1232px in every sample, in every engine, under every mutation that I ran.
  - With `squeeze-half`, the neighbours narrow by half of the member's growth, on springs. The members' extent then moves by up to 2.6px, and the six width rows pass in Chromium, Firefox and WebKit. Only the settled rows fail.
  - The width rows fail only through `expect(springs).toHaveLength(3)`, that is, when a spring is missing when they read it. That is how `squeeze-set`, `squeeze-late` and `release-set` fail them, and why `squeeze-next-frame` fails them in Firefox and WebKit and not in Chromium.
  - The rows seek every spring to the same `currentTime`, so they can't see two springs that start at different times either. On the clock, a neighbour that starts a frame late moves the extent by 1.375px in WebKit.
- **Why it is a problem.** The plan's S2-10 says: "Seeked from rest at 50, 139 and 250 ms, and after a release at 100 ms, the group's width is its resting width within 0.5px." It names the witness "Neighbours on states without a spring fail the width row". That witness fails the rows only because no animation exists, and a width that changes on springs passes them. `RD-156` property 5 also says that the springs start in the same task, which is what keeps the width, and no row reads that.
- **Evidence.** [`checks/mutations.txt`](checks/mutations.txt), `squeeze-half`, `squeeze-set`, `squeeze-late` and `squeeze-next-frame`. [`checks/group-live.txt`](checks/group-live.txt): `box` and `boxAfter` are the group's own width, and `rest` and `deviation` are the members' extent.
- **Required property.** S2-10's width rows fail when the members' extent leaves its resting value by 0.5px or more, whatever the number of springs. Each row in the repository that its title says reads a group's width reads a quantity that the members' widths change.

## reviewer-2: S2-11's row doesn't catch a member that reads the button's spring tokens

- **Tier:** B. In the store, the button's and the group's spring tokens both resolve to stiffness 800 and damping 0.6, so no consumer sees a difference today. The row that the plan names for the difference can't see it.
- **Current behaviour.**
  - `button-spring-in-group` removes the standard group's `MEMBER_PATH` declarations of `press.stiffness` and `press.damping`, so a member reads its own button's tokens. Every row of `press.spec` passes, in the three engines.
  - The row _should take a standard group's stiffness for its member's press_ adopts its own sheet into the group's shadow root, `:host ::slotted(*) { --_press-stiffness: 200 }`. That sheet gives the member the stiffness whether or not the group's tokens declare one.
  - No other row reads `--_press-stiffness`, `--_press-damping` or a `motion.spring` token.
- **Why it is a problem.** The plan's S2-11 witness is: "A member that reads the button's token in a standard group fails." `RD-156` property 2 gives a standard group's member the spring of `md.comp.button-group.standard.<size>.pressed.item.width.motion.spring.*`. The plan lists a store update that makes these tokens differ as a stopping condition, and that is the case this row exists for. The implementer's witness forced the button's stiffness over the group's, which isn't the mutation that the plan names.
- **Evidence.** [`checks/mutations.txt`](checks/mutations.txt), `button-spring-in-group`.
- **Required property.** A row fails when a standard group's member takes its press's stiffness or damping from anything but the group's `pressed.item.width.motion.spring` tokens.

## reviewer-3: `button/spec-consistency.md` names a declaration that the size sheet doesn't have

- **Tier:** C. The value is right. The internal record misstates where it comes from.
- **Current behaviour.** The table _Pressed corner radius / shape-morph_ gives XS's compiled declaration as "`:host(:state(xsmall))` → 8px". The compiled `button/styles/size/main.css.ts` has no `--_container-shape-pressed` in `:host(:state(xsmall))`. Only medium, large and xlarge declare one. XS takes the default sheet's `:host` value, 8px. The table on `main` said "(default, not overridden)".
- **Required property.** The table names the declarations that the compiled sheets have.

## reviewer-4: `createScopedDeclarationRenderer`'s JSDoc is now on `pressAtRest`

- **Tier:** C.
- **Current behaviour.** In `button/styles/utils.ts`, `pressAtRest`, `PRESSED_GEOMETRY` and `isPressedGeometry` were inserted between the JSDoc block _Builds a `DeclarationBlockRenderer`…_ and `createScopedDeclarationRenderer`. That block now comes directly before `pressAtRest`'s own JSDoc, and `createScopedDeclarationRenderer` has none.
- **Required property.** Each JSDoc block comes directly before the declaration that it describes.

## Open

- **For the implementer:** the merge with `main` ([Blocker](#blocker-the-merge-with-main)), `reviewer-1` and `reviewer-2`. `reviewer-3` and `reviewer-4` can go into the same pass. Each of these findings can be repaired on this branch, so none needs an issue.
- **For the gate:** `verify` on the head after the merge, with the affected files passing in `firefox` and `webkit`, and the visual rows passing in `chromium`.
- **The recheck:** reads that run and repeats `squeeze-half`, `squeeze-set`, `squeeze-next-frame` and `button-spring-in-group` in the three engines, against the rows as repaired.
