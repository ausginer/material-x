# `mx-checkbox` and `mx-radio` on one `CheckableCore` (#577): feature proof

**Files were read at:** `7ef192269`, the head of `material-x/checkable-core-1` and of PR #577, in slot e, clean and equal to `origin`. The implementation is `f342e5bf2`. `d4aff9f69` and `7ef192269` change records only. The packages were built in slot e with `aube exec just build` in `packages/core` and `packages/material-x`.

**Governing records:** the [plan](../checkable-core-plan.md): C1 to C5, rows N1 to N9, _Changed rows_, the witnesses, _Size_ and _Stopping boundary_. [`repo:RD-133`](../../decisions/RD-133.md), with its amendment of 2026-12-06. [`repo:RD-93`](../../decisions/RD-93.md) properties 2 to 5. The implementer's [report](../checkable-core-report.md) and [checks](../checks/implementation.txt).

**Lens:** feature proof, under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted.** `verify` run 47695247149 on `7ef192269` fails: CI's `chromium` job fails two visual rows, the keyboard-focused checkbox and the keyboard-focused radio. On keyboard focus, both hosts now draw the browser's own focus ring around them, besides Material's focus indicator, in Chromium, Firefox and WebKit (finding `reviewer-1`). That breaks `RD-133` property 6, which says the focus indicator and the focus layer _"draw what they draw today"_. It also crosses the plan's stopping boundary, _"a visual row draws differently"_. Everything else holds:

- C1 to C5, and N1 to N9 in each engine where they run;
- each plan witness and four reviewer mutations, which fail their rows in the three engines;
- the plan's three probes, run again on the moved elements as the plan asks, in the three engines;
- the sizes that the report states.

## Scope

**Covered.**

- Every source, template, sheet and document that `f342e5bf2` changes, against C1 to C5 and `RD-133` properties 1 to 7. Every new and changed test file, against N1 to N9 and _Changed rows_.
- **Unmutated, Chromium, slot e:** material-x's whole suite without the visual project, `Test Files 114 passed (114)`, `Tests 6812 passed | 13 skipped (6825)`. This matches the report. Sessions in other slots were running their own browsers at the same time, which can affect only timing.
- **14 mutations, in Chromium, Firefox and WebKit,** one engine at a time ([`checks/mutations.txt`](checks/mutations.txt), [below](#mutations)).
- **The plan's three probes, run again** on the moved elements without the role override, in the three engines ([`checks/probes.txt`](checks/probes.txt), [`probes/`](probes/)):
  - `host-model.ts` reads the trees of each engine. It now targets `mx-checkbox` and `mx-radio` themselves, with their states, a disabled fieldset and `indeterminate`.
  - `enter.ts` is unchanged.
  - `arrows.ts` reads the checked state on the host.
- **The reviewer's probe** `outline.ts`: the computed outline of each keyboard-focused host, in the three engines.
- **Sizes,** `aube exec just size`: `checkbox/checkbox` 5.14 kB, `radio/radio` 4.59 kB, `switch/switch` 5.31 kB, Brotli. These are the report's figures.
- **CI:** `verify` run 47695247149, a `pull_request` run on `7ef192269` ([CI on the head](#ci-on-the-head)).

**Not covered.**

- **The visual rows locally.** Their baselines are CI runner's. In slot e, all 9 checkbox and radio visual rows differ from them, including the 7 that pass on the runner. So CI's images and the probe are the evidence for `reviewer-1`, not a local visual run.
- **A Firefox or WebKit tree inside the host.** N2 reads Chromium's tree. The probe reads each engine's node for the host and the activator, not their descendants.
- **Real assistive technology,** and mobile tap highlighting.

## CI on the head

Run 47695247149 on `7ef192269` concluded `failure`. `static`, `docs`, `measurements`, `firefox` and `webkit` pass.

- **`chromium` fails:** `Test Files 2 failed | 286 passed (288)`, `Tests 2 failed | 10032 passed | 25 skipped (10059)`. The two failures are `checkbox.visual`'s _"should match the keyboard-focused checkbox"_, at 375 pixels, ratio 0.08, and `radio.visual`'s _"should match the keyboard-focused radio"_, at 370 pixels, ratio 0.08 ([`reviewer-1`](#reviewer-1)). Every other affected file passes, among them the checkbox's and the radio's other visual rows, the switch's visual rows, and `forced-colors.visual`.
- **`webkit` passes:** `Test Files 204 passed | 2 skipped (206)`. The affected files all pass: `CheckableCore` 112, `CheckableCore-a11y` 31 with 19 skipped (the Chromium-only tree rows), the checkbox's 16, the radio's 3, the switch's three browser files, `validatable`, `ripple`, `ripple-wiring`, `press-target`, `preflight-restore`, `focus-layer.spec` and the three elements' spec files. - **`firefox` passes:** `Test Files 205 passed | 1 skipped (206)`. The same affected files pass there, among them `CheckableCore` 112, `CheckableCore-a11y` 31 with 19 skipped, the checkbox's 16 and the radio's 3. The implementer's two late test-only edits therefore pass in all three engines.

The job lists and the pixel comparison are in [`checks/ci.txt`](checks/ci.txt).

## Findings

### `reviewer-1`

**Tier A. A keyboard-focused `mx-checkbox` or `mx-radio` draws the browser's focus ring around its host, besides Material's indicator. CI's two focused visual rows fail, and `verify` fails.**

- **Contract.** `RD-133` property 6: _"The focus indicator and the focus layer follow `:host(:focus-visible)`, and they draw what they draw today."_ The plan's C4 says the same. Its _Stopping boundary_ returns to the architect if _"a visual row draws differently, or a baseline would have to be recorded again"_.
- **Current behaviour.** Before the move, focus was on the inner `<input>`, which had `all: unset`, so the browser drew no ring of its own. Now the host takes focus. Neither element's `:host` sets an `outline`, so the user agent's `:focus-visible` outline applies to the host. `mx-switch`, on the same core, sets `outline: none` on its `:host` and draws its own indicator on `:host(:focus-visible)`.
- **Evidence.**
  - **CI's images.** Along the fixture's middle row, the reference and the actual image agree except at x = 16, the host's left edge. There the reference is `233,233,232` and the actual `16,16,15`. In each image, 382 and 372 pixels differ from the reference ([`checks/ci.txt`](checks/ci.txt)). The actual images show a dark ring along the host's 40×40 edge, where Material draws none. The checkbox's indicator lies just outside that edge, and the radio's is around its icon.
  - **The probe,** after `Tab` ([`checks/probes.txt`](checks/probes.txt), _outline_):

    | Engine | `mx-checkbox` and `mx-radio`'s host | `mx-switch`'s host |
    | --- | --- | --- |
    | Chromium | `auto 1px rgb(16, 16, 16)` | `solid 3px` Material's colour |
    | Firefox | `auto 1px rgb(0, 0, 0)` | `solid 3px` Material's colour |
    | WebKit | `auto 3px rgb(0, 0, 0)` | `solid 3px` Material's colour |

    Chromium's `rgb(16, 16, 16)` is the colour of the ring in CI's actual image.

- **Why it is a problem.** Each keyboard-focused checkbox and radio draws a second focus ring, which Material doesn't draw and which differs by engine. `verify` fails on the head, and nothing is accepted until it passes (`repo:RD-15`). No non-visual row reads the host's outline. `focus-layer.spec` reads the focus layer and the indicator, and it passes. The visual project runs in Chromium only, so Firefox's and WebKit's rings have no row.
- **Required property.** A keyboard-focused `mx-checkbox` or `mx-radio` draws what it drew before the move, Material's focus indicator and focus layer and nothing else, in each engine. The two visual rows pass against their recorded baselines, and `verify` passes on the head.

## The implementer's three points

1. **`content: '' / ''` on the checkbox's `:host::after`.** The reviewer's mutation `after-content` restores `content: ''`, and N2's _"should have no node inside the checkbox"_ fails in Chromium. So the empty alternative text is what keeps that node out of Chromium's tree. In CI, the checkbox's selection, disabled, error and hovered visual rows pass, so the box draws as before. Alternative text for `content` is within the package's Baseline (`CONTRIBUTING.md` §1). The focused row fails for `reviewer-1`'s reason, not this one: its diff is at the host's edge, and the hovered row draws the same box and passes.
2. **The key rows' scroll settle.** It changes only the test. The arrow keys, `Home` and `End` scroll the page from the focused host, as they did from the inner `<input>`. Every N7 row passes in CI's `webkit` job, and the arrow mutation fails N7 in the three engines.
3. **Sizes.** `just size` gives the report's figures. The switch's 60 B, +1.1%, has the reason that the report gives: the shared activator sheet and the `firesWhenChecked` branch. The plan's _Stopping boundary_ asks for a reason, not a limit.

## Observations that aren't findings

- **The probes agree with the plan's readings** ([`checks/probes.txt`](checks/probes.txt)):
  - **Trees.** In each engine, each moved element is one node of its role, named by each of the four names. The activator is ignored in Chromium and WebKit, and has no accessible object in Firefox. `mixed` reads as it does on a native checkbox with `indeterminate`, with `checked` set and unset. Chromium and WebKit read disabled, from the element's own `disabled` and from a disabled fieldset, and invalid. Firefox and WebKit read `required`. Each engine's reader reports what the plan says it does.
  - **Keys.** `Enter` fires nothing and submits nothing from either element in any engine, beside a native control that submits. No arrow key, `Home` or `End` fires anything on either element in any engine. Firefox's arrow activation of today's radio is gone, as the amended property 6 says.
- **N1, N2 and N4's tree reading run in Chromium only,** as the plan says. The probe stands for Firefox and WebKit, as the plan asks of the feature proof. Firefox's and WebKit's mutation counts for the a11y file are lower for that reason.
- **N9's row excludes `aria-hidden` subtrees** when it looks for focusable elements. The activator is a `<button tabindex="-1" aria-hidden="true">` that a press focuses for a moment before the core moves focus to the host. This is RD-93 property 3's mechanism, which the switch has, and `no-focus-move` fails N5 in the three engines.

## Mutations

Each mutation was applied alone, the row's file run with `-t`, one engine at a time, and the sources restored ([`checks/mutations.txt`](checks/mutations.txt), [`probes/mutate.mjs.txt`](probes/mutate.mjs.txt), [`probes/run-mutations.sh.txt`](probes/run-mutations.sh.txt)).

**Repeated in the three engines:** each plan witness, because each removes a required property's mechanism in focus, keys, the accessibility tree or custom element timing. Four reviewer mutations join them: three where engines differ (arrow keys, the focus move on a press, and `Space` from elsewhere), and one that the implementer raised (`after-content`, Chromium only, because only Chromium's tree has the node).

| Mutation | Row | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| role-checkbox: no `role` in the checkbox's `aria` | N1, N2, N3 | fails 11 | fails 1 † | fails 1 † |
| role-radio: no `role` in the radio's `aria` | N1, N2, N3 | fails 10 | fails 1 † | fails 1 † |
| activator-visible: no `aria-hidden` on the checkbox's activator | N2, N9 | fails 2 | fails 1 † | fails 1 † |
| mixed-branch: `ariaChecked` follows `checked` alone | N4 | fails 2 | fails 2 | fails 2 |
| handler-order: the checkbox's handlers before the core's | N4 | fails 1 | fails 1 | fails 1 |
| delegates-focus: `delegatesFocus: true` | N5 | fails 12 | fails 12 | fails 12 |
| enter-checkbox: `'Enter'` in the checkbox's keys | N7 | fails 1 | fails 1 | fails 1 |
| enter-radio: `'Enter'` in the radio's keys | N7 | fails 1 | fails 1 | fails 1 |
| radio-fires: the radio's flag `true` | N8 | fails 1 | fails 1 | fails 1 |
| part-impl: `part="impl"` on the checkbox's activator | N9 | fails 1 | fails 1 | fails 1 |
| arrow-radio (reviewer's): `'ArrowDown'` in the radio's keys | N7 | fails 1 | fails 1 | fails 1 |
| no-focus-move (reviewer's): the activator's `focusin` doesn't move focus to the host | N5 | fails 3 | fails 3 | fails 3 |
| space-guard (reviewer's): `keyup` activates without its `keydown` | N6 | fails 6 | fails 6 | fails 6 |
| after-content (reviewer's): `content: ''` on the checkbox's box | N2 | fails 1 | — | — |

† N1, N2 and the tree's states read Chromium's tree and are skipped in Firefox and WebKit. There, N3's role row or N9's row fails.

**Read from the implementer's Chromium record:** none. Every witness in the plan is in the table.

**A mutation that a row catches in one engine and not another:** none, apart from the Chromium-only tree rows that the plan names.

## Routing

- **Implementer:** `reviewer-1`. `verify` passes on the head before anything is accepted.
- **Architect:** none, unless the repair changes what a visual row draws. Then the plan's _Stopping boundary_ applies.
- **No finding outlives the branch.** The owner merges #577, because it changes `.agents/docs/`.
