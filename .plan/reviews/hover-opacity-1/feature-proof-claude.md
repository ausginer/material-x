# #696's feature proof: the FABs' and interactive list items' hover layer at the hovered opacity

The reviewer's feature proof of pull request #696. It reviews branch `material-x/hover-opacity-1` at **`6df84b1d6`**, from `main` `341501277`, against [#687 r1](https://github.com/ausginer/material-x/issues/687), with decisions read at `341501277`.

**Verdict: accepted at `6df84b1d6`.** `verify` 48572294677 passed on that head.

- Properties 1, 2 and 3 hold.
- The mechanism's mutations fail the rows that they should, in Chromium, Firefox and WebKit.
- No finding.

## Scope

- **Read:**
  - the diff: the FAB's `color/tokens.ts` and `default/main.styles.css`, the list item's `tokens.ts` and `interactive-box.styles.css`, the new `tests/core/hover-layer.spec.browser.test.ts`, and the implementer's [`witnesses.txt`](../../hover-opacity-1/checks/witnesses.txt);
  - the ripple's sheet, every reader of `--_ripple-opacity`, `--_state-layer-opacity` and `--_press-layer-opacity` in `src`, and every element that adopts the two changed sheets;
  - the sortable list's reorder tokens, which set the lifted item's `state-layer.opacity`, and that token in tproc's store.
- **Runs, in slot e at `6df84b1d6`, one engine at a time** ([`checks/runs.txt`](checks/runs.txt), [`checks/mutations.txt`](checks/mutations.txt)):
  - in Chromium, unmutated: the new file, every file of `tests/fab` and `tests/list`, `private-properties`, `press-target` and `reduced-motion`. That is 20 files and 1661 rows passing, with 11 skipped;
  - two mutations, each in the three engines, by [`probes/mutate.sh`](probes/mutate.sh) and [`probes/run.sh`](probes/run.sh).
- **From CI,** `verify` 48572294677 on `6df84b1d6` passed. The new file passed its 70 rows in `chromium` 149243754325, `firefox` 149243754465 and `webkit` 149243754398, and each job's whole run passed. All 23 visual files passed in `chromium`.
- **Not read:** the visual rows locally. They are CI's.
- **Baselines:** no proposal. The pull request has no `record-baselines` label, and no image changed.

## Property 1: a hovered FAB or interactive list item draws its hovered opacity

**The witness.** There are 59 rows:

- `mx-fab` with no colour, `primary` and `secondary`, each tonal or not, in each size, with `extended` absent, open and closed: 54 rows;
- `mx-link-fab`;
- `mx-list-button-item` and `mx-list-link-item`, unselected and selected.

Each row hovers the element's `.host` with a real pointer. It asserts `:hover` and not `:active`, and polls the `::before` opacity until it equals the set's hovered `state-layer.opacity`. `resolveMaterialTokens` resolves that token from Material's store, so the oracle doesn't come from the package's output.

**The rows fail without the mechanism, in each engine.**

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `base`: `src/fab/styles` and `src/list/styles` as at `341501277`, which equal `d235efdb1`'s | 59 hover rows fail, 11 press rows pass | the same | the same |

`base` is #687's _"Each row is expected to fail at `d235efdb1`"_, run in the three engines. #687's amendment says that `src/core`, `src/fab` and `src/list/styles` are the same at `341501277` as at `d235efdb1`.

**What no row can tell apart.** Every hovered token that a row names resolves to 0.08, and every pressed one to 0.1. That covers the FAB's and the extended FAB's sets, and the list item's set selected and not. So a token package that named another set's hovered token would draw the same value, and the rows would pass. That mutation is equivalent today, as it was in #684's feature proof.

## Property 2: a press under the pointer draws the pressed opacity

**The witness.** There are 11 rows: `mx-fab` per colour, tonal or not, `mx-link-fab`, and the four list item cases. Each row presses with a real pointer at the element's centre. It asserts `:hover:active`, and compares the `::after` opacity with the set's `pressed.state-layer.opacity`.

- The rows leave out the FAB's sizes and its extended form. Those change neither the colour package nor the sheet that sets the press wave. #687's witness asks for a row per element, and these 11 rows cover the four elements and every colour package.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `press-hovered`: both new press rules read `--_ripple-opacity` | 11 press rows fail, 59 hover rows pass | the same | the same |

At `base`, the 11 press rows pass in the three engines, as #687 expects at `d235efdb1`.

## Property 3: the other states don't change

- **Only the FABs and the interactive list items change.** The changed sheets are adopted by `FABCore.ts` and `ListInteractiveItemCore.ts` alone. In those elements, `state-layer.opacity` reaches the drawing only through `ripple.opacity`, which the ripple reads in two places:
  - its `::before` under `:host(:hover)`;
  - its `::after`, which the new rule now overrides.

  No focus-layer sheet of these elements reads either property.

- **At rest,** `::before` is 0. `::after` was 0.1 through `--_ripple-opacity` and is 0.1 through `--_press-layer-opacity`.
- **Pressed by the keyboard,** with or without the pointer over the host, the press wave draws 0.1, as before.
- **Disabled,** the ripple's sheet hides `.ripple`.
- **Focused by the keyboard,** nothing that the change touches is drawn.
- **The witness.** In Chromium, every file of `tests/fab` and `tests/list` passes, with `private-properties`, which accepts `--_press-layer-opacity`, `press-target` and `reduced-motion`. In CI, the three engines pass the whole suite. FAB and list have no visual files of their own. The visual files that draw them, `forced-colors` and `search`, passed in `chromium` with no image changed.

**Observation, not a finding: a sortable list's lifted item.** The reorder set sets the lifted item's `state-layer.opacity` from the list's tree, through `::slotted`, and that wins over the item's own `:host`.

- Before, the lifted item's press wave read that value through `--_ripple-opacity`. Now it reads the list item's `press-layer.opacity`.
- Both resolve to 0.1: `md.comp.list.reorder.list-item.state-layer.opacity` references `md.sys.state.pressed.state-layer-opacity`. So nothing that a consumer sees changes today.
- The lifted item's hover layer still reads the reorder set's value.
- #687 leaves the sortable list's items unread, and its property 3 doesn't name this state.
