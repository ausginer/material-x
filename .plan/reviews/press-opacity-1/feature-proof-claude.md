# #684's feature proof: the button family's press wave at the pressed opacity

The reviewer's feature proof of pull request #684. It reviews branch `material-x/press-opacity-1` at **`6971d873f`**, from `main` `f5b0ee879`, against [#675 r0](https://github.com/ausginer/material-x/issues/675). Decisions are read at `f5b0ee879`, where property 1 names `repo:RD-20`'s floor.

**Verdict: accepted at `6971d873f`.** `verify` 48541018056 passed on that head, and it ran the visual rows with no image changed.

- Properties 1 and 2 hold. Property 3 doesn't apply yet, as the implementer says.
- No finding in this unit's scope.
- One candidate finding is outside the unit, and it doesn't block: `reviewer-1`, tier A. The FAB and the list items draw their hover layer at 0.1, where Material's hovered tokens give 0.08. It is proposed to the architect.

## Scope

- **Read:**
  - the diff: `src/button/styles/default/main.styles.css`, the six `tokens.ts` files, and `tests/button/press-wave.spec.browser.test.ts`;
  - the ripple's sheet and `ripple.ts`, whose fade has no first keyframe and so starts from the opacity in effect;
  - the implementer's [report](../../press-opacity-1/report.md), its readings and its [probe](../../press-opacity-1/probes/press-all.browser.test.ts.txt).
- **Runs, in slot e at `6971d873f`, one engine at a time:**
  - the 10 new rows, unmutated, in Chromium, Firefox and WebKit ([`checks/rows.txt`](checks/rows.txt));
  - two mutations, each in the three engines ([`checks/mutations.txt`](checks/mutations.txt));
  - every non-visual file of `tests/button` and `tests/button-group` in Chromium, 25 files and 1091 rows, all passing ([`checks/button-family-chromium.txt`](checks/button-family-chromium.txt));
  - the implementer's probe of every element that draws the ripple, in Chromium ([`checks/probe-head-rerun.txt`](checks/probe-head-rerun.txt));
  - the hovered and pressed `state-layer.opacity` tokens of `md.comp.fab`, `md.comp.extended-fab` and `md.comp.list`, in tproc's store.
- **From CI,** `verify` 48541018056 on `6971d873f` passed:
  - `chromium` 149133199871: 335 files passed; 11156 rows passed and 27 were skipped. `press-wave.spec.browser.test.ts` passed its 10 rows. The `visual/material-x` project ran there: its 23 files passed, `button`, `split-button` and `button-group` among them, and the pull request has no `record-baselines` label, so no image changed;
  - `firefox` 149133199792: 234 files passed and 1 was skipped; 8690 rows passed, 1 is an expected fail and 383 were skipped. `press-wave.spec.browser.test.ts` passed its 10 rows;
  - `webkit` 149133199800: 233 files passed and 2 were skipped; 8456 rows passed, 3 are expected fails and 615 were skipped. `press-wave.spec.browser.test.ts` passed its 10 rows.
- **Not read:** the visual rows locally. They are CI's.
- **Baselines:** no proposal. The unit means to change no image.

## Property 1: a press under the pointer draws the pressed opacity

**The witness holds in each engine.** Each of the 10 rows holds a real pointer press on one button and colour. It asserts `:hover:active`, and compares the `::after` opacity with that set's `pressed.state-layer.opacity`. `resolveMaterialTokens` resolves that token from Material's store, not from the package's output, so the oracle is independent of the change. The rows cover each documented colour: `mx-button` with no colour and with `outlined`, `elevated`, `text` and `tonal`; `mx-icon-button` with no colour and with `outlined`, `elevated`, `tonal` and `standard`. All 10 pass in Chromium, Firefox and WebKit ([`checks/rows.txt`](checks/rows.txt)).

**The rows fail without the mechanism, in each engine** ([`checks/mutations.txt`](checks/mutations.txt)):

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| A: the new `:host .ripple::after` rule removed | 10 fail, 0.08 against 0.1 | the same | the same |
| B: `press-layer.opacity` removed from the general set's tokens | `mx-button` fails, 1 against 0.1 | the same | the same |

- Mutation A leaves the sources' rendering as it is at `43733289d`, which #675 names. `src/button` and the ripple are the same at `43733289d` and at `f5b0ee879`. So A is #675's _"each row is expected to fail at `43733289d`"_, run in the three engines. The implementer's reading of `src/button` as at `f5b0ee879` in Chromium agrees ([`rows-base.txt`](../../press-opacity-1/checks/rows-base.txt)).
- Under B, the other 9 rows pass. Each colour package and each icon-button variant then declares its own `--_press-layer-opacity`, which it drops only when the default `:host` already declares an equal value. So each colour's entry is live, not dead code.
- **What no row can tell apart:** every pressed opacity in the button sets resolves to 0.1. A colour package that named another set's pressed token would draw the same value, and the rows would pass. That mutation is equivalent today. It becomes visible only when a token value changes.

**The other elements of the button family** take the same rule, because they adopt `ButtonCore`'s sheet: `mx-link-button`, `mx-link-icon-button`, `mx-switch-button`, `mx-switch-icon-button` checked and unchecked, and `mx-split-button`'s buttons. In Chromium, my rerun of the implementer's probe gives each one's `::after` at 0.1 when pressed, line for line as the implementer's [head reading](../../press-opacity-1/checks/probe-head.txt). It differs in two lines, both for `mx-fab`'s `::before`, which this unit doesn't change. The probe reads one frame after the hover, inside the 15 ms opacity transition of `::before` ([`checks/probe-head-rerun.txt`](checks/probe-head-rerun.txt)).

## Property 2: the other states don't change

- **Witness:** in `verify` 48541018056, the buttons' spec rows pass in the three engines, and their visual rows pass in `chromium`, where the visual project runs, with no baseline changed. Locally in Chromium, every non-visual file of `tests/button` and `tests/button-group` passes ([`checks/button-family-chromium.txt`](checks/button-family-chromium.txt)).
- **At rest and hovered,** the `::after` now computes 0.1 where a hovered host computed 0.08. It has no size until a press runs, so it paints nothing. The hover layer, `::before`, still takes `--_ripple-opacity` under `:host(:hover)`, and the probe reads 0.08 on hover, as at the base.
- **Disabled:** the ripple's sheet hides `.ripple` with `display: none`, so the new rule has nothing to draw.
- **Pressed by the keyboard,** with no pointer over the host: the wave drew the resting `--_ripple-opacity`, 0.1, and now draws `--_press-layer-opacity`, 0.1.
- **The fade after a release** starts from the opacity in effect, 0.1, where a hovered host's fade started from 0.08.

**Observation, not a finding.** A keyboard press while the pointer hovers the host drew 0.08 and now draws 0.1. Property 2 names keyboard presses and hover as separate states, and not this combination. The change gives that press its pressed opacity, which is what #675's description asks of a press.

## Property 3: the snackbar reads the opacity

**Doesn't apply at this base.** `packages/material-x/tests/snackbar/snackbar.spec.browser.test.ts` isn't on `main` at `f5b0ee879`. #675 says that the property holds once that file is on the repair's base.

## reviewer-1, proposed to the architect: the FAB and the list items draw their hover layer at the pressed opacity

This is outside #675 and this unit, and it doesn't block.

- **Tier:** A. A consumer sees a hovered FAB or list item drawn at 0.1, where Material's tokens give 0.08.
- **Current behaviour.** In the implementer's probe, at `f5b0ee879` and at `6971d873f` alike, a hovered `mx-fab` in each colour reads `::before` at 0.1, with `--_ripple-opacity` 0.1. So do `mx-link-fab`, `mx-list-button-item` and `mx-list-link-item` ([`probe-base.txt`](../../press-opacity-1/checks/probe-base.txt), [`checks/probe-head-rerun.txt`](checks/probe-head-rerun.txt)).
- **Why it is a problem.** In tproc's store, read at `6971d873f`, the hovered tokens resolve to 0.08 and the pressed ones to 0.1:
  - `md.comp.fab.{primary,secondary,tertiary}.hovered.state-layer.opacity` and `md.comp.fab.{primary,secondary,tertiary}-container.hovered.state-layer.opacity` resolve to 0.08, and the matching `pressed` tokens to 0.1. `md.comp.extended-fab.*` is the same;
  - `md.comp.list.list-item.hover.state-layer.opacity` and `md.comp.list.list-item.selected.hover.state-layer.opacity` resolve to 0.08, and `md.comp.list.list-item.pressed.state-layer.opacity` to 0.1.

  `src/fab/styles/*/tokens.ts` names no hovered state-layer token. The FAB names only `hovered.container.elevation`.

- **Not read:** why each element draws the pressed value on hover; a hovered `mx-fab` with `surface` or `branded`, whose hovered tokens the store doesn't list; Firefox and WebKit.
- **Required property.** A hovered FAB, link FAB and interactive list item each draw their hover layer at their set's hovered `state-layer.opacity`.
