# mx-radio's press wave draws its pressed tokens — implementer's report

**Implements** `repo:RF-158`, by #339 at revision 1, on `material-x/radio-press-1` from `origin/main` at `25ffc8752`. Requested by the coordinator on 2026-11-29. The checked keyboard row runs in Firefox only, as Mx Architect B's [ruling](https://github.com/ausginer/material-x/issues/339#issuecomment-7258082308) says, which is #339's property 3.

## What changed

The radio takes the checkbox's mechanism from `repo:RF-157` (#338), unchanged:

- `defaultTokens` (`packages/material-x/src/radio/styles/default/tokens.ts`) appends `press-layer.color` and `press-layer.opacity` to `unselected.default` from `unselected.pressed.state-layer.*`, and to `selected.default` from `selected.pressed.state-layer.*`.
- `main.styles.css` draws the ripple's `::after`, the press wave, with `--_press-layer-color` and `--_press-layer-opacity`, in a rule more specific than the ripple's own. The ripple's fade has no first keyframe, so it starts from this opacity.
- So the wave depends only on the host's selection, and not on `:hover`, `:focus-within` or `:active`. The shared ripple, its `::before`, the extension graph and `allowedTokensSelector` don't change.

## The compiled sheet (property 4)

The sheet gains three declarations in two blocks and one rule, and loses nothing ([diff](checks/sheet.diff), against `origin/main`, whose radio styles are `29f5597d6`'s):

- `:host` sets `--_press-layer-color: primary` and `--_press-layer-opacity: 0.1`, and `:host(:state(checked))` sets `--_press-layer-color: on-surface`.
- `:host .ripple::after` reads them. At rest the ripple's `::after` is 0 by 0, so the rule draws only while a press runs the wave.
- No other declaration changes, so every state other than a press draws what it draws at `29f5597d6`.

## Rows

`packages/material-x/tests/radio/radio.spec.browser.test.ts`, a new file, which `repo:RF-88` names. Each row is against `radio.default`'s effective pressed state, as a pair of colour and opacity, read from the ripple's `::after`:

- **Property 1:** after Space on a focused unselected radio, the wave runs and draws `unselected.pressed`. All three engines.
- **Property 2:** under a pointer press, unselected and checked, the wave draws that selection's pressed state layer. All three engines.
- **Property 3:** after Space on a focused checked radio, the wave runs and draws `selected.pressed`. Firefox only. The row's comment says that Chromium and WebKit fire no `click` and run no wave.

Every row also asserts that the wave's animation runs, because the rule sets the `::after` style whether or not a wave runs. An `afterEach` releases the pointer, as the checkbox's spec does, so the next row and the next file start with no button down.

**Remediation of the [feature proof](../reviews/radio-press-1/feature-proof-claude.md)** at `d5e4a7d50`:

- **`reviewer-1`:** the pointer rows assert `waveRuns` too. Under the proof's `pointer-no-wave` mutation, in which the ripple's non-touch `pointerdown` starts no wave, both pointer rows fail in each engine on `runs: false` ([reading](checks/pointer-no-wave.txt), [script](probes/pointer-no-wave.sh)). The keyboard rows pass under it.
- **`reviewer-2`:** the file releases the pointer in `afterEach`. Run before the proof's next-file probe, in one sequential run, the next file's first `pointermove` reads `buttons: 0` in each engine, as the probe's control does alone ([reading](checks/next-file.txt)).

## The probe

[Probe](probes/activation.spec.browser.test.ts.txt), run by [witness.sh](probes/witness.sh), which also runs the rows. In each engine, with the change ([reading](checks/change.txt)) and with `29f5597d6`'s styles ([reading](checks/witness.txt)):

- Space on a focused unselected radio fires one `click` and runs the wave. The radio stays unselected, because it is controlled.
- Space on a focused checked radio fires one `click` and runs the wave in Firefox. In Chromium and WebKit it fires none and runs no wave. WebKit runs only the focus layer's `::before`.
- A pointer press runs the wave in each selection.

## Witness

With `29f5597d6`'s radio styles ([reading](checks/witness.txt)), each row fails in each engine that runs it:

| Row | Chromium | Firefox | WebKit | Drawn at `29f5597d6` |
| --- | --- | --- | --- | --- |
| Space, unselected | fails | fails | fails | `on-surface` 0.1 for `primary` 0.1 |
| Space, checked | skipped | fails | skipped | `primary` 0.1 for `on-surface` 0.1 |
| Pointer, unselected | fails | fails | fails | `primary` 0.08 for `primary` 0.1 |
| Pointer, checked | fails | fails | fails | `primary` 0.08 for `on-surface` 0.1 |

With the change, the rows pass: 3 and 1 skipped in Chromium and WebKit, and 4 in Firefox ([reading](checks/change.txt)).

After the remediation, the witness is run again at `29f5597d6`'s styles ([reading](checks/witness-2.txt)). Each row still fails in each engine that runs it, on the drawn values while its wave runs.

## Checks

- material-x's suite in Chromium: 54 files, 2,984 passed, 2 expected failures, 1 skipped (the Firefox row).
- The new rows in Firefox and WebKit, above.
- Format, lint and typecheck in material-x are clean.

## Sizes

Brotli bytes from `size-limit --json`, against `origin/main`'s radio styles, with the same build otherwise. All 24 rows pass their budgets.

- `radio/radio`: 3,820 → 3,852 (+32). `complete`: 27,300 → 27,348 (+48).
- The other rows move by −16 to +50 bytes. The build mangles every private custom property through one list shared by every component, so two new names change other components' mangled names. Two builds of the head give identical figures.

## Baselines

No radio visual row draws a press: the hovered and focused rows don't run the wave, and at rest the `::after` is 0 by 0. So no baseline is expected to change.

## What is left

Nothing in the unit. The pull request is #367, and acceptance waits for `verify` on its head.
