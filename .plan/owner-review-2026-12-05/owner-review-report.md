# The owner's review of 2026-12-05: the report

The implementation of #560, on `material-x/owner-review-2026-12-05`, against the [plan](owner-review-plan.md) at `933799c11` and `repo:RD-128` to `repo:RD-132`. Implemented in slot b from `7462ab606`. The checks are in [`checks/implementation.txt`](checks/implementation.txt).

## Part A

1. **`mx-switch` activates again.** `switch.tpl.html`'s `commandfor` names the activator's `id`, `activator`. 16 of the 22 failing rows need this change.
2. **The switch's host is its focus stop again.** `useHostCheckableCore` no longer adds `delegatesFocus`. The other 6 rows need this change.
3. **`mx-badge`'s `large` state follows text written before the badge connects.** The badge updates the state at each connection with `useConnected`, in place of the constructor's call. New row: _"should be large with text written while it was disconnected"_.
4. **The top app bar's guard keeps its reason.** The comment is back above the guard.
5. **`useIntersectionObserver` is a finished entry of core.** `tests/controllers/useIntersectionObserver.browser.test.ts` has six rows: the host by default, a given target, nothing while the host is disconnected, an intersection change, nothing after the host disconnects, and the returned observer. A README row, and its `files.json` and `exports` entries before `useKeyboard`.
6. **`mx-split-button`'s chevron turns again.** The chevron and its selectors are `.arrow`, and the turn rule is back. New rows: _"should turn the chevron 180° while open"_ and _"should turn the chevron back when it closes"_.
7. **The cores' documentation matches the split.** `useButtonCore`, `useButtonBehavior`, `useHostCheckableCore`, `useHostCheckableBehavior`, `useCheckableCore` and `useCheckableBehavior` each have their own JSDoc. `ButtonCoreResult` and `HostCheckableCoreInit` are deleted.
8. **`FocusForwarding` is listed once per element.** The later entries in `mx-button`, `mx-link-button`, `SwitchCoreTraits` and `IconButtonCoreTraits` are gone. This exposed a defect of `280b59fc6`: `ButtonCoreTraits` reached the button groups and the split button, which have no control to forward focus to, and their `focus()` threw. `ButtonCore.ts` now has `ButtonLikeTraits`, `ButtonLike` and `Disableable`, which the groups and the split button compose, and `ButtonCoreTraits` adds `FocusForwarding` to it. The trait baseline is unchanged.
9. **No dead lint suppressions.** The three `max-params` comments are gone.
10. **Formatting.** `just fmt` over every changed file, and `oxfmt` over `.storybook/preview-frame.css`.
11. **TS 2's sweep.** `mx-select`'s `color` handler uses `setAttribute`.

## Part B

**`RD-128` property 1.** `mx-select` and `mx-menu` have no private member. Their state is the constructor's local variables, and their handlers are closures. `mx-select`'s provider callback is the closure `update`.

**`RD-128` property 2.** `select.ts`'s `root` alias is gone, and `connected-button-group.ts`, `option.ts`, `menu-item.ts` and `circular-progress-indicator.ts` use the root that their core returns. For that, `useButtonGroupCore` returns the root. One place is left: `mx-navigation-rail` reads `this.shadowRoot!`, because `NavigationCore` is a base class whose constructor gives the root and can't return it.

**`RD-128` property 3.** Eight sheets nest their rules under a shared host selector: the navigation item and rail, the linear and circular progress indicators, the radio, the checkbox, the split button, and the interactive card from #547. Every group stays where its first rule was, except `:host(:state(indeterminate))` in the linear indicator, which is where its `.indicator` rule was, so that it doesn't move past `:host(:state(wavy)) .indicator`, which sets `animation` with the same specificity. In the linear indicator's reduced-motion block, `:host(:state(wavy)) .indicator`'s two rules are one. The census lists no sheet, and the computed styles are unchanged (`checks/`).

**`RD-129` property 3.** The templates hold the four helpers' elements:

- `useRipple(host, rippleElement, rippleHost)` takes the `.ripple` element. The templates of the five buttons, the FAB, the checkbox, the radio, the switch (in `.handle`), the navigation item (in `.indicator`), the two interactive list items and the two interactive cards hold it, where the helper appended it.
- `useNotchedOutline(host, label, outline)`. `select.tpl.html`, `text-field.tpl.html` and `multiline-text-field.tpl.html` hold the outline first, where the helper prepended it. `notched-outline.tpl.html` is deleted.
- `useAriaNotifyPolyfill(host, region)`. `mx-sortable-list` has its own template, `sortable-list.tpl.html`, with the slot and the region, and `useListCore` takes the list's template. `aria-notify.tpl.html` is deleted.
- `mx-list-button-item`'s and `mx-list-link-item`'s templates hold the item's parts. `list-item-shared.tpl.html` is `mx-list-item`'s template, `list-item.tpl.html`.

**`RD-129` properties 2 and 5.** Every place that a material-x function other than a constructor read `shadowRoot` or `querySelector` for an element:

| Place | Now |
| --- | --- |
| `useSortable`'s slot | `useSortable(host, slot, region)` |
| `useProgressIndicatorCore`'s drawing | `useProgressIndicatorCore` gives the root, `useProgressIndicatorBehavior(host, drawing)` |
| `useSliderReferences`' label and slot | arguments |
| `useTextFieldARIA`'s slots | a record of the three slots |
| `useListItemCore`'s target, and its `.lead` and `.trail` selectors | `useListItemCore` gives the root, `useListItemBehavior(host, box, lead, trail, slots)`; `useInteractiveListItemCore` and `useInteractiveListItemBehavior` likewise |
| `useNotchedOutline`'s outline, `useAriaNotifyPolyfill`'s region | above |
| `useHasSlottedPolyfill`'s slots | `useHasSlottedPolyfill(host, slots)`, from each of its eight callers |
| `useSwitchCore`'s `.host`, the switch buttons' core | `useSwitchBehavior(host, target, ripple)`; the components call `useButtonCore` |
| `useInteractiveCardCore`'s `.host`, from #547 | `useInteractiveCardCore` gives the root, `useInteractiveCardBehavior(host, target, ripple)` |

A helper reads `host.shadowRoot!` only to adopt its sheet. Two lookups stay, and neither is in the component's own shadow tree: the sortable list's `handleOf` reads the item's light-DOM children, and `mx-connected-button-group` reads each member's `shadowRoot.activeElement`. Both are `repo:RD-125`'s concern, outside this unit.

**`RD-130`.** `@ydinjs/core` has `useFormDisabled` and `useFormReset`, with browser tests, README rows and their entries. `formDisabledCallback` passes `disabled` to each controller. `mx-select`, the switch's core and `TextFieldCore` use them, and `mx-slider` keeps `use` for `disconnected`.

**`RD-131`.** `menu/menu-item-core.ts` is `menu/utils.ts`, `list/reorder-event.ts` is `list/ReorderEvent.ts`, and `list/sortable-item.ts`'s helpers are in `useSortable.ts`, unexported. `accessibility.md`'s path follows them.

**`RD-129` Q2 (d).** The switch's core keeps its names and its structure, apart from Part A and `RD-130`'s controller.

## Rows

New rows, each with its witness in `checks/`: the badge's, the split button's two, `useIntersectionObserver`'s six, `useFormDisabled`'s three and `useFormReset`'s two. The plan's _"neither runs for a form that the element isn't in"_ is `useFormReset`'s row with another form, and `useFormDisabled`'s row with a `<fieldset>` that doesn't contain the element.

Every existing row passes in Chromium unchanged: core 582, material-x 5752. Locally, against baselines recorded at the merged base, 11 visual rows change, each to the drawing of `78e7529b7` that Part A restores: the split button's open chevrons, the switch's keyboard focus ring, and the "3" badge in the navigation bar and rail. No baseline is recorded again. Firefox and WebKit run on CI.

## Size

Brotli bytes, `aube exec just size` in each package. Before is `7462ab606` merged with the same `main` as the head; after is `16262e56a`.

| Entry | Before | After | Change |  |
| --- | --: | --: | --: | --: |
| `badge/badge` | 1306 | 1322 | +16 | +1.23% |
| `button-group/button-group` | 3196 | 3164 | -32 | -1.00% |
| `button-group/connected-button-group` | 4530 | 4511 | -19 | -0.42% |
| `button/button` | 5057 | 5042 | -15 | -0.30% |
| `button/icon-button` | 5332 | 5324 | -8 | -0.15% |
| `button/link-button` | 5013 | 5016 | +3 | +0.06% |
| `button/split-button` | 8293 | 8321 | +28 | +0.34% |
| `button/switch-button` | 5610 | 5597 | -13 | -0.23% |
| `button/switch-icon-button` | 6034 | 6012 | -22 | -0.36% |
| `card/button-card` | 3313 | 3312 | -1 | -0.03% |
| `card/card` | 1307 | 1313 | +6 | +0.46% |
| `card/link-card` | 3413 | 3409 | -4 | -0.12% |
| `checkbox/checkbox` | 4320 | 4308 | -12 | -0.28% |
| `complete` | 41658 | 41596 | -62 | -0.15% |
| `divider/divider` | 965 | 970 | +5 | +0.52% |
| `fab/fab` | 4125 | 4118 | -7 | -0.17% |
| `icon/icon` | 718 | 735 | +17 | +2.37% |
| `list/list` | 591 | 599 | +8 | +1.35% |
| `list/list-button-item` | 4990 | 5000 | +10 | +0.20% |
| `list/list-item` | 2851 | 2839 | -12 | -0.42% |
| `list/list-link-item` | 5191 | 5200 | +9 | +0.17% |
| `list/sortable-list` | 10157 | 10131 | -26 | -0.26% |
| `loading-indicator/loading-indicator` | 3962 | 3972 | +10 | +0.25% |
| `menu/menu` | 4164 | 4130 | -34 | -0.82% |
| `menu/menu-item` | 2093 | 2099 | +6 | +0.29% |
| `navigation/navigation-bar` | 1459 | 1470 | +11 | +0.75% |
| `navigation/navigation-item` | 3845 | 3830 | -15 | -0.39% |
| `navigation/navigation-rail` | 1985 | 1995 | +10 | +0.50% |
| `progress-indicator/circular-progress-indicator` | 3264 | 3254 | -10 | -0.31% |
| `progress-indicator/linear-progress-indicator` | 2679 | 2681 | +2 | +0.07% |
| `radio/radio` | 3880 | 3866 | -14 | -0.36% |
| `select/option` | 2175 | 2172 | -3 | -0.14% |
| `select/select` | 8576 | 8460 | -116 | -1.35% |
| `slider/slider` | 4007 | 4009 | +2 | +0.05% |
| `switch/switch` | 4823 | 4803 | -20 | -0.41% |
| `text-field/multiline-text-field` | 4545 | 4508 | -37 | -0.81% |
| `text-field/text-field` | 8733 | 8755 | +22 | +0.25% |
| `top-app-bar/top-app-bar` | 1432 | 1433 | +1 | +0.07% |

Core's rows: `element` 277 to 280, `emitter` 198 unchanged. Core's size rows don't cover its controllers.

**The entries over 1%:**

- `icon/icon`, +17. Its built files are byte-identical at the two revisions. Its change is core's `element`, +3 raw bytes for `formDisabledCallback`'s argument (`RD-130` property 3), in a bundle of 718 bytes. Every entry carries it; `divider` and `card`, which the unit doesn't touch either, take +5 and +6.
- `list/list`, +8. `useListCore` takes the template from its caller (`RD-129` property 3, for the sortable list's live region), and `element`.
- `badge/badge`, +16. The badge imports `useConnected` for Part A item 3.

`mx-select`, -116, and `mx-menu`, -34, are `RD-128` property 1.

## Not done, and for the owner

- **#559, #546 and #557 hadn't merged** when this report was written. The unit applies its properties to the link icon button's and the link FAB's cores and to the new forced-colours rules when they land, and runs the census and `checks/`'s probes again.
- **`useIconButtonCore`** is named as a core and gives no shadow root: it maps `width` to a state. `CONTRIBUTING.md`'s rule for shared cores doesn't fit it. The plan names no change, so it stays as it is.

## The merge of `main`, 2026-12-05

`f04e4822f` merges `main` at `bc4511953`, with #559, #564 and #557, into `02015f1fc`. The split button's sheet conflicted: `main` keeps a disabled part's press from changing its shape and turning the chevron, and #560 names the parts. The resolution keeps both. `a6f009572` applies the unit's properties to what the merge brought in:

- **`RD-128` property 3.** #557's forced-colors blocks repeated a host selector in three sheets: `mx-button`'s checked rules and its disabled rules, and the navigation item's selected rules. Each block now nests them. No rule moves past another of the same specificity that sets the same property, and the 44 visual rows of the forced colors, the buttons, the button groups and navigation are pixel-identical against baselines recorded at the merge. [`probes/media-groups.mjs.txt`](probes/media-groups.mjs.txt) checks the blocks inside `@media`, and lists nothing after the change.
- **`RD-128` properties 1 and 2, `RD-129`, `RD-131`.** The merge brings no element logic, shadow-root read, lasting element or new module.
- **reviewer-2's ruling.** The rows _"should close the menu when it becomes disabled"_ and _"should close the menu when its fieldset becomes disabled"_ each say that Chromium blurs a select disabled while focused, so its `focusout` handler closes the menu there too, and that only Firefox and WebKit test the close from `useFormDisabled`. They need no new witness.

The rows are in [`checks/implementation.txt`](checks/implementation.txt). #546 hasn't merged, so the link icon button's and the link FAB's cores come with the next merge of `main`.

## The merge of `main`, 2026-12-06

`c1ea4bdff` merges `main` at `21067c2ec`, with #542 (`mx-search-bar`, `mx-search-view`) and #546 (`mx-link-icon-button`, `mx-link-fab`), into `235f41559`. `fab.ts` conflicted: `main` moves its body into `FABCore.ts`, and #560 gives it the ripple's element. The merge applies the unit's properties to what it brings in:

- **`RD-129` property 2.** `FABCore.ts` has `useFABCore`, which gives the shadow root, and `useFABBehavior(host, target, ripple)`, which takes the elements that `mx-fab` and `mx-link-fab` find. `mx-link-icon-button` calls `useButtonCore` and `useButtonBehavior` as `mx-link-button` does, with its `useDisableableLinkable` treatment, and lists `FocusForwarding` once, through `ButtonCoreTraits` (Part A item 8).
- **`RD-129` properties 3 and 5.** The ripple's `.ripple` element is in the templates of `mx-link-fab`, `mx-link-icon-button` and `mx-search-bar`, as the last child of the native element, where `useRipple` appended it on `main`. The search bar and the search view pass their slots to `useHasSlottedPolyfill`. The view's `useRovingTabindex` takes its slot's selector, and core's controllers are outside property 5.
- **`RD-128` property 2.** The search bar and the search view use the root that `useCore` returns, and read no `shadowRoot`.
- **`RD-128` property 1.** `mx-search-view`'s three private fields stay: its `value` accessor, `showModal()` and `close()` read them.
- **`RD-128` property 3.** [`probes/host-groups.mjs.txt`](probes/host-groups.mjs.txt) lists the search view's sheet: two rules under `:host(:not([layout='docked']))` and three under `:host([layout='docked'])`. Each group is now one rule, in place, and the two rules that set the host's own properties keep their selectors. Both probes list nothing after the change. The search and forced-colors visual rows, recorded with `main`'s sheet and run with the nested one in Chromium, are pixel-identical. #546's forced-colors rules are in the icon button's and the FAB's sheets, which `RD-123` property 11 gives them, so they bring no new sheet.
- **`RD-131`.** `search/aria-references.ts` holds `useARIAReferences` and its transformer `withoutReferences`, so it becomes `search/utils.ts`. `button/downloadable.ts` is the `Downloadable` trait's module and keeps its name.

The traits baseline passes unchanged: the runtime shape doesn't change. The rows and sizes are in [`checks/implementation.txt`](checks/implementation.txt). Brotli bytes against `main` at `21067c2ec`, built with the same core: `fab/fab` 4205 to 4199, `fab/link-fab` 4243 to 4233, `button/link-icon-button` 5691 to 5614, `search/search-bar` 3311 to 3284, `search/search-view` 3935 to 3936.

## The ripple's wiring, 2026-12-06

On `recheck-1`, as the plan's _Rows_ and its ruling of 2026-12-06 ask. [`tests/core/animations/ripple-wiring.browser.test.ts`](../../packages/material-x/tests/core/animations/ripple-wiring.browser.test.ts) has a row for each of the 17 elements whose template holds `.ripple`. The row presses the element and reads the ripple's animations in its shadow root: the script animations of an `::after` whose keyframes move only `scale` and `translate`. The press starts at least one, and each one's target is the template's `.ripple`.

**Witnesses,** with [`probes/ripple-wiring-witness.sh`](probes/ripple-wiring-witness.sh), which replaces the constructor's `root.querySelector<HTMLElement>('.ripple')!` and runs that element's row:

- a detached `document.createElement('div')`: the row fails for each of the 17 elements;
- the element's own `.host`: the row fails for each of the 14 elements that have one, which are all of them except `mx-checkbox`, `mx-radio` and `mx-switch`. The failure is the assertion, with the animations on `.host`.

The rows and witnesses are in [`checks/implementation.txt`](checks/implementation.txt). No source file changes.
