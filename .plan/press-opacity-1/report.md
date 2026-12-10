# #675 r0: the buttons draw a pointer press at the pressed opacity

Implemented on `material-x/press-opacity-1`, from `f5b0ee879`, on the coordinator's task for #675 r0. Decisions at `f5b0ee879`. The finding's evidence reads `43733289d`. `src/button/styles` and the ripple's sheet are the same at `f5b0ee879`, so its rows' base is `f5b0ee879` here.

## What changed

- **The press wave takes its own opacity.** `packages/material-x/src/button/styles/default/main.styles.css` draws the ripple's `::after` at `--_press-layer-opacity`, in a rule more specific than the ripple's own. The hover layer, the ripple's `::before`, still takes `--_ripple-opacity` under `:hover`. This is how `mx-radio` and `mx-checkbox` draw their press wave.
- **Each colour set names the value.** The `default` package of `md.comp.button` and of each colour set that names its own pressed state layer (`elevated`, `outlined`, `text`, `tonal`, and each `md.comp.icon-button.<variant>`) gives `press-layer.opacity` its set's `pressed.state-layer.opacity`. Every one of them resolves to 0.1, so the colour packages' inheritance drops the repeated value. The compiled sheets gain one declaration, `--_press-layer-opacity: 0.1` on the default `:host`, and the rule.
- The cause is the one the finding leaves unread: the pressed state extends the resting state, so the `:active` rule doesn't emit the pressed opacity, which equals the resting one, and `:hover`'s 0.08 stands.

Every element that adopts `ButtonCore`'s sheet takes the rule: `mx-button`, `mx-icon-button`, `mx-link-button`, `mx-link-icon-button`, `mx-switch-button`, `mx-switch-icon-button`, and `mx-split-button`'s two buttons.

## Verification

- **Property 1. Witness:** `packages/material-x/tests/button/press-wave.spec.browser.test.ts`, a row for `mx-button` with no colour and each of its four colours, and for `mx-icon-button` with no colour and each of its four colours. Each row holds a real pointer press, checks that the host matches `:hover:active`, and compares the `::after` opacity with the set's `pressed.state-layer.opacity`, which `resolveMaterialTokens` resolves. `press-layer.opacity` is a value that the package names, so the expected value is the Material token and not the package's `effective`. With `src/button` at `f5b0ee879`, all ten fail with `expected 0.08 to be 0.1` ([reading](checks/rows-base.txt)). At the head, all ten pass ([reading](checks/rows-head.txt)).
  - The token a row names: `md.comp.button.pressed…` for `mx-button` with no colour, which the general package names, and `md.comp.icon-button.filled.pressed…` for `mx-icon-button` with no colour, its default variant. An elevated icon button draws `md.comp.button.elevated`'s tokens, because no icon button set is elevated.
- **The other elements that draw the ripple** ([probe](probes/press-all.browser.test.ts.txt)), in each colour, and checked and unchecked for the switch buttons. At `f5b0ee879` ([reading](checks/probe-base.txt)), every element of the button family draws its press wave at 0.08, link, switch and split buttons included. `mx-fab`, `mx-link-fab`, the cards, the list items, `mx-navigation-item` and `mx-search-bar` draw 0.1. At the head ([reading](checks/probe-head.txt)), each draws 0.1. The probe reads values and not tokens. Every button set's pressed opacity resolves to 0.1 in tproc's store.
- **Property 2.** The browser and spec projects pass in Chromium: 125 files, 6796 rows, with 14 skipped. **No visual row's image changes:** the visual project's 470 captures on this machine are byte-identical at `f5b0ee879` and at the head ([reading](checks/visual-captures.txt)). On this machine the same 94 visual rows fail at both, because its renderer doesn't match the baselines' runner, so only the comparison is read. CI's visual job is the authority.
  - At rest and hovered, the `::after` now computes 0.1 where it computed 0.08 for a hovered host. It has no size until a press runs, so it paints nothing, and the captures agree. Under a keyboard press with no hover, the wave drew the resting 0.1 and still does.
  - The hover layer under a pointer press stays at 0.08. The property doesn't name a pointer-pressed host's hover layer, and this unit doesn't change it.
- **Property 3** doesn't apply: `snackbar.spec.browser.test.ts` isn't on `main` at `f5b0ee879`. It holds once #673 merges onto this repair.
- `fmt`, `lint` and material-x's `typecheck` pass. ESLint reports the `.css` file as ignored, because no configuration applies to it.

## Not read

- Firefox and WebKit. CI's `verify` runs them.
- The pressed colour. The press wave still takes `--_ripple-color`, which `:hover` sets. The finding asks only for the opacity.

## Proposed for the architect

- `mx-fab` and `mx-link-fab` draw their hover layer at 0.1 under `:hover`, and so do `mx-list-button-item` and `mx-list-link-item`. The cards, `mx-navigation-item` and `mx-search-bar` draw 0.08 ([reading](checks/probe-base.txt)). `md.comp.fab.<colour>.hovered.state-layer.opacity` exists in the store, and this unit didn't read its value or the list item's. If they resolve to 0.08, a hovered FAB or list item draws its pressed opacity.
