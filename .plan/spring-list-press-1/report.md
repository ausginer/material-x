# Spring list press: implementation report

**#686, `repo:RD-164`,** on `material-x/spring-list-press-1`, from the [plan](spring-list-press-plan.md). The base for the readings is the plan's commit 89ffa2891. Witnesses and size readings are from Chromium. The affected suites ran in all three engines.

## What was built

- **The press module moved** to `src/core/animations/press/press.ts`, beside the ripple, with no change to its behaviour. Its JSDoc now names a button or an interactive list item. Its runtime module, `press.runtime.ts` beside it, registers `--_press`. `src/button/press.runtime.ts` keeps the eight names that only the button family uses. `ButtonCore.ts` imports from the new path, and `button-group.ts` imports neither module.
- **The list items' press.** `useInteractiveListItemBehavior` attaches the press to the native element with the item's `disabled`, and its `disabled` callback ends the press. The interactive sheet declares `--_press: 0` on the host. The item's token package gives `--_press-stiffness` and `--_press-damping` from `md.sys.motion.spring.fast.spatial`.
- **The registrations.** `src/list/press.runtime.ts` registers `--_rest-container-shape` and `--_pressed-container-shape` as `<length>`s that inherit, with whole string literals for names.
- **The tokens.** `groupListItemTokens` groups each selection's pressed `container.expressive.shape` into the selection's resting path as `container.expressive.shape.pressed`, and the allowed tokens include that name. The main sheet then has no `:active` corner, and the selected block of the interactive sheet declares the selected pressed corner. `press.duration` and `press.easing` are now `corner.duration` and `corner.easing`, from the table's `expressive.fast-spatial` row.
- **The sheet.** `.host`, and the host with `actions`, declare the two corners as typed values, with `--md-list-item-container-shape` giving both when it is set. Each corner is `rest + (pressed − rest) × press`. The transition list has the two corners on the fast spatial row, and none of `border-radius`. The `@layer` block unsets the two corners, as `repo:RD-156`'s button sheet does, so `private-properties` passes with no new exception.
- **The public surface.** `--md-list-item-press-duration` and `--md-list-item-press-easing` are gone from `ListInteractiveItemCoreCSSProperties`, and so from the published types and `custom-elements.json`. The elements' sentence on reduced motion stays.

## Rows

| # | File | Rows |
| --- | --- | --- |
| L-1 | `list-item-press.spec` | 16: each item, with and without `actions`, unselected and selected. |
| L-2 | `list-item-press.spec` | 12: at 50, 139 and 250 ms. |
| L-3 | `list-item-press.spec` | 1, on `mx-list-button-item`: the oracle at 5, 20 and 60 ms after the release, the corner continuous. |
| L-4 | `list-item-press.browser` | 2: `mx-list-button-item` with and without `actions`. See [L-4](#l-4-covers-the-button-item-only). |
| L-5 | `list-item-press.browser` | 5: `Space` held and released; a loss of focus while held; `Enter`; the link's `Space` and `Enter`; a disabled button's `Space`. |
| L-6 | `list-item-press.browser` | 3: the press at 150 ms and not at 149 ms; a touch released before the delay; a touch cancelled during it. |
| L-7 | `list-item-press.browser` | 12: per item and `actions`, a pointer on a disabled item, an item disabled while pressed, and an item removed while pressed and connected again. The _disabled pointer input_ rows pass. |
| L-8 | `list-item-press.browser` | 2: the press on the action, and the press on the item. |
| L-9 | `list-item-press.browser` | 1, skipped where the provider can't emulate forced colours, as #656's rule says. |
| L-10 | `list-item-press.spec` | 4. |
| L-11 | `list-item-press.spec` | 2: 348 ms; a stiffness of 200 given in an adopted sheet, against an `mx-button` given the same sheet. |
| L-12 | `list-item-press.spec` | 4: at 0 ms, at 139 ms (1.0948) and at the end (1). |
| L-13 | `list-item-press.spec` | 4. |
| L-14 | `list-item-press.browser`, `reduced-motion.browser` | 1, and the case _mx-list-button-item, pressed_. |
| L-15 | `list-item-press.browser` | 1. See [L-15](#l-15-and-firefoxs-hover). |
| L-16 | `press.node`, `press-registration.browser` | 2 node rows, and 1 browser row in a file that imports the list items alone. |
| L-17 | `list-item-press.browser` | 4: none at construction; capture listeners from a press to its release; their removal at a disconnection; none for `Space`. |
| L-18 | `press.node` | 1: neither name in `custom-elements.json` or a `.d.ts`. |

## Witnesses

Each witness is a change to the source, applied alone to the head. [`probes/mutate.py`](probes/mutate.py) holds the changes and [`probes/run-witnesses.sh`](probes/run-witnesses.sh) runs them over the four list files that they touch. The output is [`checks/witnesses-chromium.txt`](checks/witnesses-chromium.txt).

| Witness | Change | Rows that fail |
| --- | --- | --- |
| L-1 | `.host`'s pressed corner reads the resting token | L-1, unselected: 4 |
| L-2, L-10 | `border-radius`'s transition kept beside the two values | L-10: 4, L-13: 4, L-1: 2 |
| L-3 | release by `spring.set(0)` | L-3 |
| L-4 | the press ends at `pointerleave` | L-4: 2 |
| L-5 | no keyboard source | L-5: 2, L-17's `Space` row |
| L-5 | a source on `Enter` | L-5's `Enter` row |
| L-6 | a touch starts the press at `pointerdown` | L-6: 2 |
| L-7 | `disabled` ignored | L-7: 8, L-5's disabled row, and both _disabled pointer input_ rows: 11 |
| L-8 | the press attached to the host | L-8's first half, L-5: 2, L-17's `Space` row |
| L-9 | the press stops under forced colours | L-9 |
| L-11 | the default spatial spring's stiffness | L-11's 348 ms row, L-2: 12, L-3 |
| L-12 | the pressed value doesn't read the public shape | L-12: 4 |
| L-13 | the old `border-radius` transition | L-13: 4, L-10: 4, L-1: 2 |
| L-14 | `Spring` ignores the preference, by `false &&` in the built `@ydinjs/core/utils/spring.js` | L-14, and the button's reduced-motion rows: 6 |
| L-14 | the build doesn't multiply the corner at rest, by `isMotion` in `vite-custom-element-assets` returning `false` for it | _mx-list-button-item, pressed_, and the sortable lift's rows by pointer and by key: 3 |
| L-15 | the unselected pressed corner keyed on `:active` again | L-15, L-1: 4, L-2: 4, L-10: 4: 13 |
| L-16 | a second registration of `--_press` in the list's runtime module | every file that imports a list item fails to import: 4 |
| L-16 node | the corner at rest's name built from a template | _should register in `src/list/press.runtime.ts` the names that the built sheets use_ |
| L-16 node | a second registration of `--_press`, built | _should register each name in one runtime module of the built package_ |
| L-17 | the listeners left after the press | L-17: 2 |
| L-17 | the listeners added at construction | L-17's construction row |

The build doesn't allow a transition that skips the multiplier to be written in the sheet. A duration in `var()` that it can't classify fails the build, and a literal duration in a longhand is multiplied too. The second L-14 witness therefore changes the build's classification. Both builds were restored after each witness, and the restored output multiplies the corner again.

## Size

Brotli, from `size-limit --json` on the head and on the base, on the same machine. The readings are [`checks/size-head.json`](checks/size-head.json) and [`checks/size-base.json`](checks/size-base.json).

| Row                                   | Base  | Head  | Change |
| ------------------------------------- | ----- | ----- | ------ |
| `list/list-button-item`               | 6100  | 7366  | +1266  |
| `list/list-link-item`                 | 6322  | 7633  | +1311  |
| `list/sortable-list`                  | 10628 | 10631 | +3     |
| `list/list-item`                      | 3219  | 3241  | +22    |
| `button/button`                       | 7435  | 7444  | +9     |
| `button/icon-button`                  | 7686  | 7703  | +17    |
| `button/link-button`                  | 7429  | 7417  | −12    |
| `button/link-icon-button`             | 7835  | 7821  | −14    |
| `button/switch-button`                | 7989  | 7969  | −20    |
| `button/switch-icon-button`           | 8413  | 8428  | +15    |
| `button/split-button`                 | 11083 | 11072 | −11    |
| `button-group/button-group`           | 5261  | 5274  | +13    |
| `button-group/connected-button-group` | 5812  | 5819  | +7     |
| `complete`                            | 50994 | 51030 | +36    |
| `badge/badge` (control)               | 1532  | 1535  | +3     |
| `card/card` (control)                 | 1560  | 1563  | +3     |
| `list/list` (control)                 | 803   | 801   | −2     |

Every row is inside the plan's bounds: list rows ≤ +2500 B, `complete` ≤ +600 B, button rows and `button-group/button-group` ≤ +100 B. The list items gain about what a button row gained in #698. The button rows move by up to 20 B either way, as the module's new path changes the chunk's layout. The control rows move by up to 3 B, as in #698.

## Existing rows whose expectations changed

- **`list-item.spec.browser.test.ts`'s _press transition contract_** is removed. It read `border-radius`'s transition on `--md-list-item-press-duration`'s row, and L-13 replaces it.
- **`reduced-motion.browser.test.ts`.** The case _mx-list-button-item, pressed_ expects `--_rest-container-shape`, the motion that a press starts now. The public duration row for `--md-list-item-press-duration` goes with the property.
- **`tests/button/press.node.test.ts`** expects 8 names in the button family's runtime module, not 9: `--_press` moved to the shared module.

## Notes on the rows

### L-4 covers the button item only

A pointer that moves off a pressed link with its button held starts the browser's drag of the link. Chromium and Firefox then send `pointercancel`, which ends the press, as `RD-164` property 3 says a cancellation does. L-4's property, a press that continues off the item, therefore holds only for `mx-list-button-item`, and the row covers it with and without `actions`. The plan's L-4 says "for each item". The narrower row is a reading of the engines, not a change of the decision.

### L-15 and Firefox's hover

Firefox keeps `:hover` on an element that is pressed while the pointer moves off it with the button held. L-15 compares the static item's corners with the resting value in the state that the item is in: hovered where `item.matches(':hover')`, and default otherwise. The comparison is the same in every engine. It is not an engine condition.

### Visual baselines

The visual rows that draw a list item, in `divider.visual`, `search.visual` and `forced-colors.visual`, pass on the head against images recorded on the base, in Chromium: 34 of 34. No baseline changes.

## Findings for the architect

1. **A pressed link dragged off the element in WebKit stays pressed** until the next mouse release anywhere in the document. WebKit sends `dragstart` and then neither `pointercancel` nor `pointerup`. The press module's document listeners therefore never end the press. The same holds for #698's `mx-link-button`, which shares the module. Ending a press at `dragstart` would change `RD-164` property 3's sources, so this unit doesn't do it.
2. **An item with `actions` in a sortable list has no `--_level` transition.** The main sheet's `:host` transitions `--_level` for the lift. The interactive sheet's `:host:has(.actions:has-slotted)` sets `transition`, and its selector is more specific, so the lift's transition is lost. At the base the rule transitioned `border-radius` and lost it the same way, and at the head it transitions the two corners. A probe on the head reads `--_level` for an item without `actions`, and `--_rest-container-shape, --_pressed-container-shape` for one with them. The sortable rows pass, and they don't cover an item with `actions`. This unit neither causes the loss nor fixes it.

## Engines

The affected suites, in each engine on the head:

- `tests/list/`, `tests/button/`, `tests/button-group/` and `tests/fab/`;
- `reduced-motion`, `reduced-motion-document`, `private-properties`, `custom-states-collected`, `press-target`, `axe` and `traits-baseline`;
- `tests/core/`.

| Engine   | Passed | Skipped | Failed |
| -------- | ------ | ------- | ------ |
| Chromium | 4054   | 11      | 0      |
| Firefox  | 3851   | 213     | 0      |
| WebKit   | 3852   | 213     | 0      |

Firefox's count includes one expected fail, which predates this unit. The node rows pass after a build.

## `verify`

Not yet run on the head when this report was written. The closing message gives its state.

## Remediation of the feature proof

On [#721's feature proof](../reviews/spring-list-press-1/feature-proof-claude.md) of `49256110c`, `reviewer-1`, and the plan's [rulings](spring-list-press-plan.md#feature-proofs-rulings), which implement [`repo:RD-167`](../decisions/RD-167.md) for `reviewer-2`. Read at `2b4291cc6`.

### `reviewer-1`: L-2 and L-3 read the corners with the two values apart

- **The change.** L-2 and L-3 press with `pressHeld`, as L-1 and L-10 do: the pointer stays on the item, the focus moves away, and the transitions that those changes start finish. For an unselected item, the resting corner is then the hovered 12px and the pressed one 16px. Each row also asserts that the two values are at least 1px apart, so it fails if a setup brings them together again.
- **W2, `border-radius`'s transition kept** ([`checks/remediation-witnesses.txt`](checks/remediation-witnesses.txt)):
  - Chromium: L-2 at 50, 139 and 250 ms for the two items without `actions` (6 rows), L-1 (2), L-10 (4) and L-13 (4).
  - WebKit: L-2 (6), L-1 (2) and L-13 (4).
  - Firefox: L-13 (4) only.
- **Where W2 can't be shown by a corner, and why.** With `actions`, the corner is the host's own `border-radius`, and the press value is an animation on the same host. Without `actions`, the corner is on `.host`, which inherits the press value from the host's animation. A change that an animation makes on the element itself starts no CSS transition in any of the three engines. Firefox also starts none from a value that the element inherits from an animation, as #698 read. In those cases, keeping `border-radius`'s transition changes no corner that the rows read at any time that they seek, so no row that reads the course can fail. L-13 reads the declared transition list and fails in each engine for each item. L-10 is different: its selection change sets a new resting value, so under W2 each engine starts the four `border-*-radius` longhand transitions, for each item. L-10 reads them by their longhand names and fails W2 for each of the four items in each engine; see [_Remediation of the recheck_](#remediation-of-the-recheck).
- **W15, the unselected pressed corner keyed on `:active` again,** fails L-2 at 139 ms, L-1 and L-10 for each of the four items in each engine (12 rows).
- **L-3** reads its continuity with the values apart. W15 and W2 don't fail it, because a corner mixed from the same two values is continuous under either mutation. Its own witness, a release by `spring.set(0)`, is unchanged.

### `reviewer-2`: `repo:RD-167`

- **`src/list/press.runtime.ts`** registers `--_rest-container-shape` and `--_pressed-container-shape` with the syntax `<length-percentage>`, and its comment says why.
- **Row L-19,** _"should draw a --md-list-item-container-shape of 50% at every press value"_, under `repo:RD-167` property 2, beside L-12, for L-12's four item cases. With `--md-list-item-container-shape: 50%`, each of the container's four corners computes to `50%` with the press seeked to 0 ms, 139 ms (1.0948) and its end (1). It is in `list-item-press.spec.browser.test.ts`, because L-12 is there. The ruling names `list-item-press.browser.test.ts`, which doesn't hold L-12.
- **L-19's witness:** with the syntax back at `<length>`, the four L-19 rows fail in each engine and the file's other rows pass ([`checks/remediation-witnesses.txt`](checks/remediation-witnesses.txt)). No size reading is owed.

### Runs

- The button press files and `tests/list/`, in the `browser` and `spec` projects, one engine at a time: Chromium 1384 passed; Firefox and WebKit 1366 passed and 18 skipped ([`checks/remediation-suites-chromium.txt`](checks/remediation-suites-chromium.txt), [`-firefox`](checks/remediation-suites-firefox.txt), [`-webkit`](checks/remediation-suites-webkit.txt)). The list's and button's `press.node` rows pass.
- `just fmt`, `just lint` and `just typecheck` in `packages/material-x`: clean. `oxfmt --check` on the changed files: clean.

## Remediation of the recheck

On [#721's recheck](../reviews/spring-list-press-1/recheck-claude.md) of `8544a03b6`, `recheck-1`. Read at `f4129c82b`.

- **The change.** L-10 looks for a transition of each of the four corner longhands, `border-top-left-radius` to `border-bottom-left-radius`, where it looked for one of the `border-radius` shorthand. An engine reports a transition of `border-radius` as one per corner, so the shorthand's check couldn't fail.
- **L-10, unmutated and under W2,** in each engine ([script](probes/recheck-l10.sh), [output](checks/recheck-l10.txt)). Unmutated, the file's 39 rows pass in Chromium, Firefox and WebKit. Under W2, L-10 fails for each of the four items in each engine: Chromium 16 rows and WebKit 16 (L-1, L-2 without `actions`, L-10 and L-13), Firefox 8 (L-10 and L-13). These match the recheck's `L10-longhand-W2` counts.
