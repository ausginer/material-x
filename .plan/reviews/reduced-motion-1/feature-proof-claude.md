# #646, reduced motion through the build's multiplier: feature proof

**Files read at `931f3e172`**, the head of `material-x/reduced-motion-1` and of #646, in slot h. The plugin and material-x were rebuilt there first. Diff reviewed: `f0d3f7644...931f3e172`, `f0d3f7644` being the merge base with `origin/main`. #646 merges cleanly with `main`.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #183 r1, decisions at `b9a35c253`. It names [`repo:RD-148`](../../decisions/RD-148.md) properties 1 to 9 and `repo:RD-84` property 4, and both were read at `b9a35c253`. The branch's later text of `RD-148` changes only its status sentence.
- The [plan](../../reduced-motion-1/reduced-motion-plan.md), the implementer's [report](../../reduced-motion-1/reduced-motion-report.md), [`witnesses.sh`](../../reduced-motion-1/witnesses.sh), and its [Chromium transcript](../../reduced-motion-1/checks/witnesses-chromium.txt).

**Verdict: not accepted at `931f3e172`,** because `verify` failed on the head, and because two witnesses don't observe what #183 asks of them. There are five findings: `reviewer-1`, `reviewer-2` and `reviewer-4` (tier B), and `reviewer-3` and `reviewer-5` (tier C).

- **`verify` run [48155563145](https://github.com/ausginer/material-x/actions/runs/48155563145) failed** ([CI](checks/ci.txt)).
  - `static` fails on the format of a record file (`reviewer-3`).
  - In `webkit`, a select row fails: _"should close with its fade and its presence, and no growth"_ (`reviewer-1`). The other affected files passed in that job, the 64 rows of the sweep included.
  - `chromium` and `firefox` passed, and the affected files with them.
- **What holds.**
  - The mechanism meets `RD-148` properties 1, 5, 6, 7, 8 and 9 as the decision states them. It meets properties 2 to 4 for every sheet in the package. `reviewer-4` and `reviewer-5` are forms of CSS that no sheet uses today.
  - Each mutation that removes a mechanism fails its rows in each engine, except the #401 listener, which only WebKit needs, as its comment says ([Mutations](#mutations)).
  - My probe turned the preference on after an animation had run, for a button, a checkbox and a select, in the three engines. It found no motion that takes time. So the WebKit behaviour that two test files describe doesn't appear once the change has had two frames to arrive (`reviewer-1`).
- **Size: no gate needs the owner,** as the implementer says ([Size](#size)).
- **No baselines proposal exists, and none is owed.** The unit changes no screenshot and no visual test file, and #646 carries no `record-baselines` label. `verify`'s engine jobs on the head run no visual project, so the visual rows weren't read; visual stays CI's.

## Scope

- **Read:**
  - `vite-custom-element-assets`: `src/css/motion.ts` whole, the `transform.ts` and `css.ts` changes, and `tests/motion.node.test.ts`.
  - material-x: `host.styles.css`, `useCore.ts`'s #401 listener and `ripple.ts`. Also the removed reduce rules, the JSDoc changes and the built host sheet. The built sheets that carry `--mx-wl`, and the built badge, divider and icon, which carry none.
  - Tests: `tests/reduced-motion.browser.test.ts` whole, `tests/reduced-motion.node.test.ts` and `tests/select/select-motion.browser.test.ts`.
  - CI: `verify`'s jobs on the head, from their logs, and the size report that CI posted on #646.
- **Ran,** in slot h, one engine at a time with nothing else running ([transcript](checks/mutations.txt), [script](probes/mutations.sh)):
  - In Chromium, unmutated: 47 files. These are the sweep, the select's, switch's, navigation's, indicators' and sortable list's rows, `tests/core/animations`, and the menu, select, switch, navigation, checkbox, button, FAB, text field and radio directories. All passed: 1541 tests passed and 1 was skipped. The same set passed in Firefox. In WebKit, one run had the flaky select row of `reviewer-1`.
  - Five mutations in the three engines.
  - `select-motion.browser.test.ts` in WebKit 23 times, and a copy that waits two frames after the change 24 times ([runs](checks/select-webkit-runs.txt)).
  - My probes ([probe](probes/zz-reviewer-probe.browser.test.ts.txt), [checkbox probe](probes/zz-reviewer-checkbox.browser.test.ts.txt), [readings](checks/checkbox-click.txt)). They were removed from `tests/` after they ran.
  - The visitor on edge cases through `transform`, and a scan of every sheet under `packages/material-x/src` ([readings](checks/visitor-probe.txt), [visitor probe](probes/visitor-probe.ts.txt), [scan](probes/sheet-scan.ts.txt)).
- **Read from the implementer's record (Chromium), not repeated:**
  - _base_: `fd91f5e76`'s sources, `transform.ts` and `css.ts`. 16 of 20 visitor rows, 4 of 4 package rows and 54 browser rows fail.
  - _source-name_: the source name in the production build. Only the built package's row fails. It is a node row, and no engine is involved.
- **Not read:** Safari, where the preference can't be emulated (`repo:RD-12` property 5), and a page's own cross-sheet cascade of `transition-property`.

## Properties

### `RD-148` properties 1 to 5: the visitor, the host rule and the production name

- **The host rule.** The built `core/styles/host/host.css.js` is `:host([hidden]…){display:none}@media (prefers-reduced-motion:reduce){:host{--mx-wl:0}}`. That is the only rule that sets the multiplier. The package row checks this.
- **The visitor** reads each style rule's declarations, important ones last, and decides each list's targets by the rule's own cascade. It multiplies each motion item, and writes one item per target where an item covers both classes. The built text field's label carries `transition-duration` with three multiplied items and one plain item, after its `transition-property`.
  - **It fails** on `all`, on a rule that names nothing, on a segment that is one `var()`, on a name list from a `var()`, and on `@keyframes` missing from the sheet.
  - **It is silent on two forms that property 2 or 3 covers:** a transition in nested declarations (`reviewer-4`), and a fade whose keyframes carry an easing (`reviewer-5`). My scan found neither form in the package's sheets.
  - **The one rule that names properties and sets no time** is `elevation.styles.css`'s `:host { transition-property: --_level }`. Every component that adopts it adopts it before its own sheets. The sweep's computed rows cover those components.
- **The production name.** Every built multiplier reads `var(--mx-wl,1)`, and the host rule sets `--mx-wl`. The badge, divider and icon sheets carry no multiplier.
- **Mutation _no-visitor_,** in the three engines: 67 rows fail in each. They are each computed-duration case with motion, each public-duration row, the interaction and resting rows of the button, FAB, text field and sortable list, the select's three rows, and the kept reduce rows of the switch, the navigation item and rail, and the indicators. That is #183 property 1's last sentence. The checkbox's three interaction rows pass (`reviewer-2`).

### `RD-148` property 6: no hand-written reduce rule repeats the multiplier

The menu's, the navigation item's and rail's, the switch's and the select's reduce rules are gone, and so are the progress indicators' `transition: none`. The indicators keep `animation: none` for their infinite motion. The sources row checks this. The switch's, the navigation's and the indicators' reduced-motion rows pass in the three engines, and fail under _no-visitor_.

### `RD-148` property 7: the menu keeps its fade

The menu and the select's popup keep `menu-fade` and the `opacity`, `display` and `overlay` transitions under `reduce`. `scale` goes to `0s`.

- **Mutation _menu-reduce-rule_** puts the menu's old reduce rule back. In each engine it fails the sweep's `mx-menu` and `mx-select` cases and the select's three rows.
- **The select's rows** are flaky in WebKit (`reviewer-1`).

### `RD-148` property 8: the ripple

The preference is read from `REDUCED_MOTION.matches` when a press starts the ripple. The scale and drift take 0, and the exit fade keeps 150 ms. The minimum visible time counts from `performance.now()` at the start.

- **Mutation _ripple-reduce_** (`isReduced = false`) fails 8 rows in each engine. They include the button's and the checkbox's interaction and property 3 rows.
- **Mutation _ripple-minimum_** measures from the scale animation's `currentTime` again. It fails the two rows of the release's own dispatch in each engine, with the preference and without it.

### `RD-148` property 9, and `RD-84` property 4

The row reads `--_drag-duration` and `--_ripple-duration` the same with the preference and without it. The indicators' reduced-motion rows pass in CI's three jobs and locally in Chromium. No mutation was made for property 9: the host rule sets nothing but the multiplier.

### #183 property 1: motion takes no time, colour keeps its time

- **The computed rows** cover each case of the plan's sweep in the three engines. Each case names a property that it finds with a time over `0s` without the preference. The slider and the top app bar name the colour or opacity that is their only transition.
- **The public-duration rows** set each of the six `--md-*-duration` to `1s`.
- **The interaction rows** cover the button, the FAB, the text field and the sortable list. The checkbox's row doesn't check it (`reviewer-2`).

### #183 property 2: the resting appearance

The button's, FAB's, text field's and sortable list's rows compare the motion properties under `reduce` with the finished values without it. They fail under _no-visitor_. The checkbox's row compares `clip-path` on an unchecked box (`reviewer-2`).

### #183 property 3: a change takes effect without a reconnect

- **The rows** press the button and click the checkbox with the preference and then without it. The #401 rows draw an element, remove it, turn the preference on and read a new element.
- **Mutation _no-401-listener_** fails the button's #401 row only in WebKit, together with the sweep's rows and the indicators' #401 rows. It passes in Chromium and Firefox, which the listener's comment explains: #401 is WebKit's.
  - **The checkbox's #401 row passes in WebKit under that mutation.** It sees only the ripple, whose script reads the preference itself (`reviewer-2`).
- **The other direction is outside the rows.** The preference turns on after an animation has run without it. My probe found every case right in the three engines, 5 runs of each.

### Plan step 7, the JSDoc

The button family's, checkbox's, radio's, FAB's, text fields' and select's `--md-*-duration` each say what `reduce` does, and so do the interactive list items' descriptions. The `accessibility.md` line is in #647, outside this review.

## Size

CI's size report on #646 reads head against `f0d3f7644`, and it agrees with the implementer's reading against `fd91f5e76` row for row:

- The largest growth is +53 B (`button-group/connected-button-group`). `complete` grows by +75 B. `menu/menu` shrinks by 14 B, `navigation/navigation-item` by 6 B and `slider/slider` by 3 B.
- `box-quad`, `core` and every `drag` row are unchanged to the byte, and so within their limits.

The plan's budget is 120 B per row and 400 B for `complete`, read against `ac309bf46`, and a reading over it is a stop for the architect. Both readings are under it. material-x has no row limit in force before its first publication. So nothing is re-based, and no ceiling or `§18` control needs a ruling. This agrees with the implementer.

The badge grows by +35 B, while the divider grows by +12 B and the icon by +14 B. The plan expected the three control rows to move by about the same amount. The implementer explains the difference by the renamed private names, which shift by one. I confirmed that the built badge carries no multiplier, and I didn't diff its built sheet against the base.

## Mutations

Repeated in the three engines ([transcript](checks/mutations.txt)):

| Mutation | Removes | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| _no-visitor_ | the visitor in `transform` | 67 fail | 67 fail | 67 fail |
| _ripple-reduce_ | the ripple's reading of the preference | 8 fail | 8 fail | 8 fail |
| _ripple-minimum_ | the minimum counted from the press | 2 fail | 2 fail | 2 fail |
| _no-401-listener_ | `useCore`'s change of the host sheet | 0 fail | 0 fail | 48 fail |
| _menu-reduce-rule_ | the menu's fade under `reduce` | 5 fail | 5 fail | 5 fail |

Read from the implementer's Chromium record: _base_ and _source-name_.

## Findings

### Local reviewer-1: the select's reduced-motion rows fail by chance in WebKit

- **Tier B.** An instrument is unsound: a row fails without a defect, and `verify` fails with it.
- **Current behavior.** `select-motion.browser.test.ts`'s `reduceMotion()` calls `commands.emulateReducedMotion(true)` and doesn't wait for the change to arrive. Its rows then read the menu's durations. In WebKit, the second and third rows sometimes read the growth at `0.348s` under `reduce`.
- **Why it is a problem.** It failed `verify`'s `webkit` job on the head.
  - The file's header says that WebKit keeps a popover animation's duration after the preference changes. The sweep's header makes the same claim about any animation, and orders every row around it. Neither is borne out once the change has two frames to arrive: the sweep's own `setReducedMotion` waits those two frames "the time WebKit takes to deliver it".
  - That claim, if it were true, would describe a failure of #183 property 3, and nothing in the record reads it.
- **Evidence** ([runs](checks/select-webkit-runs.txt)):
  - CI's `webkit` job: `expected [ '0.138s', '0.348s', '0.348s', …(1) ] to deeply equal [ '0.138s', '0s', '0.348s', '0.348s' ]`.
  - Locally, 5 of 23 runs fail, on the second row once and on the third row four times. My unmutated WebKit run of the affected set failed the third row too.
  - A copy that waits two frames after the change passes 24 of 24 runs.
  - My probe turned the preference on after a select, a button and a checkbox had animated, for the same element and for a fresh one, waiting two frames. Every case was right in the three engines: 25 rows each, and 60 more in WebKit.
- **Required property.** The witness of `RD-148` property 7 reads the select's durations once the preference has taken effect. It passes in each engine on every run. A comment that names an engine's behaviour states only a behaviour that a reading in the record shows.

### Local reviewer-2: the checkbox's interaction rows never check it

- **Tier B.** The witness of #183 properties 1, 2 and 3 for the checkbox passes without the mechanism that it witnesses.
- **Current behavior.**
  - The sweep's _"checks a checkbox"_ interaction and _"check of mx-checkbox"_ change both act with `userEvent.click`. `mx-checkbox` is controlled, and its JSDoc says _"Activation doesn't change `checked` or `indeterminate`."_ After the click, `checked` and `:state(checked)` are false, and no `check-reveal` animation runs.
  - The rows see the ripple's script animations and the colour transitions of `::after`'s border. Property 2's checkbox row compares `clip-path` on an unchecked box.
  - The comment _"Unchecks a checked box first, so that each call checks it"_ describes a click that doesn't do that.
- **Why it is a problem.** #183 asks for _"rows that … check a checkbox"_ (property 1), a resting-appearance row for each such change (property 2), and _"an `mx-checkbox` … checked with it, then without it"_ (property 3).
  - These rows observe the ripple alone. A check animation that kept its time under `reduce`, or that rested at its start, would pass them.
  - The computed rows for `mx-checkbox, checked` and `indeterminate` still cover the duration that the sheet gives `check-reveal`. They read no change and no resting value.
- **Evidence:**
  - [The checkbox probe](checks/checkbox-click.txt).
  - Under _no-visitor_ the three interaction rows pass in Chromium, Firefox and WebKit. The implementer's Chromium transcript shows the same.
  - Under _ripple-reduce_ they fail, in the three engines.
  - Under _no-401-listener_ in WebKit, the button's #401 row fails and the checkbox's passes.
- **Required property.** The checkbox's rows for #183 properties 1, 2 and 3 put it in the checked state, by the means its public contract gives. They then read the animations that the change starts and the resting `clip-path`, and they fail when the visitor is left out of `transform`.

### Local reviewer-3: a record file fails `fmt-check`

- **Tier C.** `static` fails on `.plan/reduced-motion-1/checks/size-report.md`: _"Format issues found in above 1 files."_ It reproduces locally with `aube exec oxfmt --check` on that file.
- **Required property.** Every tracked file outside `checks/` transcripts passes the root `fmt-check`.

### Local reviewer-4: a transition in nested declarations is neither multiplied nor refused

- **Tier B.** Property 4's guard, on which `RD-148`'s _Why_ rests ("no component can forget the preference"), lets a form through.
- **Current behavior.** `:host { color: red; @media (width >= 1px) { transition: transform 200ms } }` compiles through `transform` unchanged, in development and in production. The visitor handles only `Rule.style`'s own declaration block, and Lightning CSS gives the inner declarations as a `nested-declarations` rule. `@starting-style` nested in a style rule behaves the same. A nested style rule, `& .a { … }`, is multiplied.
- **Why it is a problem.** `RD-148` property 2 multiplies each motion segment in _"each `transition` … declaration"_ of every sheet that the build compiles, and property 4 fails the build on what it can't classify. A sheet written this way would animate motion under `reduce` with no error. No sheet in the package does today: the scan found none.
- **Evidence:** [readings](checks/visitor-probe.txt), _nestedDecl_ and _startingStyle_.
- **Required property.** Every transition and animation declaration that a compiled sheet holds, at any nesting, is either multiplied by `RD-148` property 2 or fails the build by property 4.

### Local reviewer-5: a fade whose keyframes carry an easing is classed as motion

- **Tier C.** There is no effect in the package: the one sheet whose keyframes carry `animation-timing-function` is the checkbox's `check-reveal`, which animates `clip-path` and is motion anyway.
- **Current behavior.** `collect` classes `@keyframes` by every declaration in them, so `animation-timing-function` counts as an animated motion property. `@keyframes f { from { opacity: 0; animation-timing-function: ease-in } to { opacity: 1 } }` makes `animation: f 200ms` take no time under `reduce`.
- **Why it is a problem.** `RD-148` property 3: _"An animation is motion unless every property that its `@keyframes` set keeps its time."_ A keyframe's easing isn't a property that the animation sets.
- **Evidence:** [readings](checks/visitor-probe.txt), _keyframeEasingFade_.
- **Required property.** An animation's class depends only on the properties that its keyframes animate.

## Next

Remediation by the implementer on this branch for `reviewer-1` to `reviewer-5`, then a recheck. `reviewer-4` and `reviewer-5` may be repaired here or proposed to the architect as findings that outlive the branch. Nothing here needs a decision.
