# `mx-navigation-rail` — implementation report

**The implementer's report on [`repo:RD-105`](../decisions/RD-105.md) and its [plan](navigation-rail-plan.md),** unit N3 of #521, on `material-x/navigation-rail-1` from `01d6720f0`. It covers the plan's _Work_ items 1 to 4. The implementation is `5f30f2bae`, in pull request #525. N4, the modal rail, isn't in this unit.

## What landed

| Path, under `packages/material-x/` | What |
| --- | --- |
| `src/navigation/navigation-context.ts` | `NAVIGATION_CTX`, whose value is a subscription to the container's computed layout, and `NAVIGATION_ELEMENTS` with the rail |
| `src/navigation/NavigationCore.ts` | `NavigationCore` extends `ControlledElement` and takes a layout source: the attribute's name and a function from its value to horizontal. It gives the role, the shared template and the context |
| `src/navigation/navigation-bar-like.ts`, `navigation-bar.ts` | `NavigationBarLike`, the trait of `layout`, which moved from the core to the bar. The bar composes it over `NavigationCore` |
| `src/navigation/navigation-rail-like.ts`, `navigation-rail.ts`, `navigation-rail.tpl.html` | `NavigationRailLike`, the trait of `expanded`, and `mx-navigation-rail`, whose fragment is the `menu` slot and the `fab` slot |
| `src/navigation/navigation-item.ts` | The item subscribes to the context's layout, and its JSDoc names both containers |
| `src/navigation/styles/item/` | The private properties that only the rail sets, and the badge offsets, which moved from the bar's package to the item's |
| `src/navigation/styles/rail/` | `navigationRailTokens`, `collapsedRailTokens`, `expandedRailTokens`, `railItemTokens`, `verticalItemTokens`, `horizontalItemTokens`, and the rail's sheet |
| `src/navigation/navigation-rail.mdx`, `navigation-rail.stories.tsx`, `navigation-bar.mdx` | The rail's page and stories, and the bar's link to the rail |
| `files.json`, `package.json` (the export), `src/react.ts`, `preflight-restore.css` | The rail's entry, its JSX and CSS-property types, and the restore file's three lists |
| `tests/navigation/` | `createRail`, `widthTransition` and `setExpanded` in the fixtures; the rail's spec, browser, reduced-motion and visual files; R11's moved-item row in `navigation-item.browser.test.ts` |
| `tests/support/visual-contracts.node.ts` and its test | The rail's six packages as contracts, with six node rows |
| `tests/axe.browser.test.ts`, `tests/traits-baseline.browser.test.ts` and its snapshot | Two axe rows, and the two traits |
| `tests/support/fonts/rail-icons.ttf`, its `README.md` | `edit`, `menu` and `menu_open`, for the visual rows' menu button and FAB |

**The context.** The provider's value is one function per container: it calls the item's callback with the current layout, and again on each change, until the returned function is called. The core keeps the layout in a closure, set from the attribute that its layout source names: the bar's `layout`, through `value === 'horizontal'`, and the rail's `expanded`, through `value !== null`. An attribute present at upgrade reaches `attrChanged` before the container connects, so an item that connects reads the current layout, as R11's parsed-attribute row checks. An item that no container answers is vertical, as before. `material-x`'s `useContext` wrapper, which reads the provider's attributes by name, isn't used by the item any more. The bar and the button group still share it.

**The rail's values.** Its packages render on three selectors. Its own values go on `:host`, the expanded set's on `:host([expanded])`. The item values go on `::slotted(mx-navigation-item)`, under `:host(:not([expanded]))` for the vertical set and `:host([expanded])` for the horizontal one. The groupers give the item's sheet its existing names: `item.container.vertical-space` is `container.between-space`, each item set's `icon-label-space` is `active-indicator.icon-label-space`, and the state layers' opacities are renamed as the bar's. The selected label's weight is appended per layout: `label-medium`'s emphasized weight collapsed, `label-large`'s expanded. `md.comp.nav-rail.item.vertical.active-indicator.width` is appended to the collapsed package, so that the host can compute the inset. The rendered CSS is `aube exec just debug src/navigation/styles/rail/main.css.ts`.

**The item's new properties,** each read with the value of a container that doesn't set it:

| Property | Fallback, the bar's | The rail's |
| --- | --- | --- |
| `--_item-container-height`, a vertical item's minimum block size | `auto` | `item.container.height` |
| `--_leading-space`, `--_trailing-space`, a vertical item's inline padding | `0` | the vertical set's |
| `--_indicator-end-track`, a sixth column after a horizontal indicator | `0px` | `minmax(0, 1fr)` |
| `--_indicator-align`, a horizontal indicator's block alignment | `center` | `stretch` |

A horizontal indicator spans columns 1 to 6 and has `min-block-size` in place of `block-size`. Centred, with no content, it is as tall as before. Stretched, it is as tall as the item, which a wrapped label makes taller than the indicator's own height. The `auto` label track takes its max-content before the `fr` track takes the rest, so the indicator hugs the icon and the label at the item's inline start. The expanded item's inline padding is the inset, through the bar's existing `--_padding-inline`.

**The rail's layout.** The host is a block box with `overflow-x: hidden` and `overflow-y: auto`, `top-space` above its content, and an `inline-size` transition. The menu's and the FAB's slots are boxes only while they hold an element, through `:has-slotted` and the package's polyfill, as the top app bar's are. The menu's slot is a grid with one column as wide as the collapsed rail and one 56px row. The FAB's slot starts at the inset. Each takes `header-space-minimum` after it, and the menu takes 4px instead when the FAB follows it. The default slot is a flex column with `collapsed.item.vertical-space` between items, and none while expanded. `::slotted(mx-fab)` sets `--md-fab-level` to level 0, which a page's own value on the FAB overrides.

## Deviations from the plan

- **`NavigationCore` composes no trait.** The plan says that the core still composes the class. `layout` is the bar's alone (`RD-105` property 1), so the bar's and the rail's traits are composed by each element over `NavigationCore`. The flattener composes over a class base, and `traits-baseline.json` shows `layout` and `observedAttributes` moved from the core's prototype to the bar's.
- **The trait `NavigationLike` is renamed `NavigationBarLike`,** and its module is `navigation-bar-like.ts`. It holds only the bar's attribute now. The public type `NavigationLayout` is exported from the bar as before, and `NavigationBarProperties` is the trait's props.
- **The selected label's weight needs no new property of the item.** The item already reads `--_item-active-label-text-weight`, and each of the rail's layout packages appends its own.
- **The badge offsets moved to the item's package,** `--_badge-offset-*`, as the plan allows. The bar's package no longer appends them. `'FILL' 1` stays the item sheet's fallback.
- **R10's rows read the FAB's shadow by its lengths.** At level 0 the FAB still declares a `box-shadow`, with transparent layers and zero offsets, blur and spread. The rows check that every length is 0, and not that the value is `none`.
- **R16 has no row on the document's scroll.** The test page is taller than the window for reasons outside the rail. The rows check the plan's witness: the rail keeps its 400px block size, its `scrollHeight` exceeds its `clientHeight`, and setting `scrollTop` moves the items.
- **R7's and the click row's pointer is 2px from the rail's inline end,** on the item's block centre. A point between the indicator's end and the item's end stays inside an item that is only as wide as its content and its padding, and the third witness didn't fail R7 with it.
- **R14's arrow rows** press each of the four arrow keys on a focused item and check that focus stays on it.
- **The width's transition is named `width` in Chromium's `CSSTransition.transitionProperty`.** `widthTransition()` accepts `inline-size` and `width`.
- **No press-target row,** as for the bar: the rail is a container, and `press-target.fixtures.ts` lists controls.
- **The visual rows load a second font,** `rail-icons.ttf`, for the menu button and the FAB. `navigation-icons.woff2` doesn't have their glyphs, and regenerating it can change the bar's baselines.

## Witnesses

Each mutation was applied to the source, the rail's three row files ran in Chromium (144 rows), and the source was restored, by [`witness-run.py`](checks/witness-run.py) at `5f30f2bae`. Each transcript lists the failing rows.

| Mutation | Rows that fail | Transcript |
| --- | --- | --- |
| The rail's values removed: `main.css.ts` renders no package | 109 of 144. R1: the widths and colours. R2: the minimum and the maximum. R3: all 16 header rows. R4: 21 rows. R5: 13 rows. R6: all 10 selection rows. Also R7's 28 state-layer rows, R8's two rows and R9's 8 rows | [witness-rail-values-removed.txt](checks/witness-rail-values-removed.txt) |
| The context delivers the provider's `layout` attribute again | 16. R11: the expanded rail, the appended item and the parsed attribute. R5: 12 rows. R8's expanded row | [witness-context-delivers-attribute.txt](checks/witness-context-delivers-attribute.txt) |
| The expanded item's box ends with its indicator: `align-items: start` on the expanded default slot | 10. R5: the item's width, at both widths and directions. R7: the hovered and pressed rows past the indicator, and the click past it, in each direction | [witness-expanded-box-ends-with-indicator.txt](checks/witness-expanded-box-ends-with-indicator.txt) |
| The computed inset replaced by 16px | 16. R5's icon-centre row and its inset row, at both widths and directions. R3: the eight rows with a FAB | [witness-inset-16px.txt](checks/witness-inset-16px.txt) |
| The transition removed | 3. R15: the timing row, the tenth row and the row back | [witness-transition-removed.txt](checks/witness-transition-removed.txt) |
| The pair changed to `expressive.fast-spatial` | 1. R15's timing row | [witness-pair-fast-spatial.txt](checks/witness-pair-fast-spatial.txt) |
| The internals' role not given: `useCore` without `role` in `NavigationCore` | 2. R13's two rows | [witness-role-not-given.txt](checks/witness-role-not-given.txt) |
| The FAB's level not set by the rail | 1. R10's level-0 row | [witness-fab-level-not-set.txt](checks/witness-fab-level-not-set.txt) |

Of R1 and R2, the corners, the no-shadow rows, the container colour property and the page's 300px pass with the values removed: both rails' shape is `corner.none`, an unset radius is also `0px`, the rail declares no shadow, and the other two are the page's own values. In one earlier run of the third mutation, before R7's point moved, R15's tenth row and row back also failed. Two later runs of the mutation, three runs of the rail's files and five of its browser file, unmutated, didn't reproduce it.

## Size

Brotli bytes, `aube exec just size` and then `aube exec size-limit --json`, by composition (`CONTRIBUTING.md` §15). No limit applies before the first release (`repo:RD-24`). The base is `138bb965a`'s `src`, `files.json`, `package.json` and restore file in the same tree. [Transcript](checks/size.txt).

| Row                          | `138bb965a` | `5f30f2bae` | Change |
| ---------------------------- | ----------- | ----------- | ------ |
| `navigation/navigation-bar`  | 1459        | 1458        | −1     |
| `navigation/navigation-item` | 3824        | 3806        | −18    |
| `navigation/navigation-rail` | —           | 1959        | new    |
| `complete`                   | 40775       | 41183       | +408   |

The bar's entry doesn't import the item's, and neither does the rail's, so each row holds its own element. The item's module no longer imports material-x's `useContext` wrapper or the trait's converters, and it gains the badge offsets. The reading gives their sum, not each part. The rail's entry carries `NavigationCore`, its own six packages and the has-slotted polyfill.

## Verification

In Chromium, in `packages/material-x`, at `5f30f2bae`.

| Command | Result |
| --- | --- |
| `aube exec just test --project browser --project spec --project node` | 96 files: 5188 passed, 4 skipped |
| `aube exec just test tests/navigation/` | 7 files, 251 passed, before the axe rows and the R7 change |
| The rail's spec, browser and reduced-motion files, three runs | 144 passed each |
| `aube exec just typecheck`, `aube exec just size` (the build) | Pass |
| `fmt`, `lint-fix`, `fmt`, `lint` on every changed file | No error. `lint` names the `.css` and `.tpl.html` files as ignored |

- **Visual rows** weren't run: they run in CI only, and the runner records their four baselines. A scratch render of the four fixtures in Chromium matched the page's figures: the header at 44, 104 and 200, the icons at the 48px column in both rails, and the expanded item's indicator hugging its content.
- **`traits-baseline.json`** was updated with `-u`. Its diff adds the rail, adds `NavigationBarLike` and `NavigationRailLike` and drops `NavigationLike` in every element, and moves `layout` and `observedAttributes` from `NavigationCore` to the bar.
- **The bar's rows** pass unchanged in the full run, and its visual files are unchanged.
- **Engines.** R13's tree row is the one row with an engine condition. The feature proof reads the landmark in Firefox's and WebKit's trees with a probe, and runs the plan's other engine-sensitive mutations there. `verify` runs every row in the three engines.

## Next

`verify` on the pushed head, and the four rail baselines, which the `record-baselines` run proposes and the owner merges into this branch. Then a feature proof of the unit.

## Repair of the feature proof, 2026-12-04

**By the implementer, on `material-x/navigation-rail-1` from `0240da74b`,** on the coordinator's task. It repairs reviewer-1 to reviewer-8 of the [feature proof](../reviews/navigation-rail-1/feature-proof-claude.md), as the plan's _Rulings on the feature proof, 2026-12-04_ say, with `RD-105` properties 5 and 7 as amended. No stopping condition arose: the expanded badge follows the label with the item's one template, and no bar row changed. The sections above are as written at `5f30f2bae`.

| Finding | Repair |
| --- | --- |
| reviewer-1 | `createRail()` lays the rail out once it is connected, so each row toggles a rail whose style has been computed. R15's tenth row and its row back pass in Firefox as well as Chromium |
| reviewer-2 | The same fixture. The reduced-motion row fails without the reduced-motion rule (witness below) |
| reviewer-3 | `max-inline-size: .maximum` is on every rail, not only `[expanded]`. Its variable moved from the expanded package to the collapsed one, which renders on `:host`, so `visual-contracts.node.test.ts` reads `container.width.maximum` from `navigation-rail.collapsed` now. A new R15 row samples the width on each frame of a collapse from a page's 480px, and finds none past 360 |
| reviewer-4 | R16's row scrolls the rail with the wheel over it, through `userEvent.wheel`, polls until the items move, and reads that the document didn't scroll. It fails with `overflow-y: hidden` |
| reviewer-5 | The item's horizontal grid has a badge track after the label's, empty while the badge overlaps the icon. Five private properties of the item's sheet place the badge (table below). The rail sets them on its expanded items. R9's expanded rows read the space after the label, the block centre, and the indicator's end after the badge, for a small badge, `3` and `999+` in each direction. The collapsed rows also take `999+` |
| reviewer-6 | The documentation gives the page's rule that mirrors `menu_open` in a right-to-left page, `mx-navigation-rail[expanded] [slot='menu'] mx-icon:dir(rtl) { scale: -1 1; }`. The story carries the same rule, and V3's fixture sets `scale: -1 1` on its menu icon |
| reviewer-7 | `placementSnippet` puts the rail beside `main` in a flex row on `body`, `position: sticky` and `100dvh` tall. The content then follows the rail's actual width, while it transitions and at `widerSnippet`'s width. The prose says so |
| reviewer-8 | The item's JSDoc wraps at 80 |

**The badge's private properties,** each read with the bar's value where the rail sets none:

| Property | Fallback, the bar's | The expanded rail's |
| --- | --- | --- |
| `--_badge-area`, the slot's grid area | `icon` | `badge` |
| `--_badge-slot-position`, the slot's `position` | `absolute` | `relative` |
| `--_badge-align`, the slot's `align-self` | `auto` | `center` |
| `--_badge-position`, the badge's `position` | `absolute` | `static` |
| `--_badge-space`, the badge's `margin-inline-start` | `0px` | the horizontal set's `icon-label-space` |

`--_badge-align` exists because centring the absolute slot would shrink it from the icon's box, which the bar's offsets are measured from. The space is the badge's margin and not the slot's, since the item has no `:has-slotted` polyfill. A horizontal indicator spans columns 1 to 7 now, the badge's track included.

### Witnesses

[`witness-run.py`](checks/witness-run.py) at this repair's commit ran the plan's eight witnesses again and the rulings' five, in Chromium. Each ran the rail's three row files, 155 rows, except the bar one, which ran the bar's spec and browser files, 86 rows. The transcripts are rewritten.

| Mutation | Rows that fail | Transcript |
| --- | --- | --- |
| The rail's values removed | 120: the rows above with R9's rows as they are now, and R15's new collapse row | [witness-rail-values-removed.txt](checks/witness-rail-values-removed.txt) |
| The context delivers the provider's `layout` attribute again | 28: the 16 above, and R9's 12 expanded rows | [witness-context-delivers-attribute.txt](checks/witness-context-delivers-attribute.txt) |
| The expanded item's box ends with its indicator | 10, as above | [witness-expanded-box-ends-with-indicator.txt](checks/witness-expanded-box-ends-with-indicator.txt) |
| The computed inset replaced by 16px | 16, as above | [witness-inset-16px.txt](checks/witness-inset-16px.txt) |
| The transition removed | 3, as above | [witness-transition-removed.txt](checks/witness-transition-removed.txt) |
| The pair changed to `expressive.fast-spatial` | 1, as above | [witness-pair-fast-spatial.txt](checks/witness-pair-fast-spatial.txt) |
| The internals' role not given | 2, as above | [witness-role-not-given.txt](checks/witness-role-not-given.txt) |
| The FAB's level not set by the rail | 1, as above | [witness-fab-level-not-set.txt](checks/witness-fab-level-not-set.txt) |
| The expanded badge left on the icon's corner: the rail sets none of the badge's properties | 12: R9's expanded rows, the place and the indicator's end, for each badge and direction | [witness-expanded-badge-on-icon.txt](checks/witness-expanded-badge-on-icon.txt) |
| The expanded badge's placement applied to the bar's horizontal items | 4: the bar's horizontal badge rows (R17) | [witness-expanded-badge-on-bar.txt](checks/witness-expanded-badge-on-bar.txt) |
| `max-inline-size` under `[expanded]` only, as at `7dfd4fb90` | 1: R15's collapse row from 480px | [witness-maximum-expanded-only.txt](checks/witness-maximum-expanded-only.txt) |
| The reduced-motion rule removed | 1: the reduced-motion row | [witness-reduced-motion-rule-removed.txt](checks/witness-reduced-motion-rule-removed.txt) |
| `overflow-y: hidden` on the rail | 1: R16's row | [witness-overflow-y-hidden.txt](checks/witness-overflow-y-hidden.txt) |

The rulings' Firefox repeats of the reduced-motion and `overflow-y: hidden` mutations belong to the recheck. Without a mutation, the rail's browser and reduced-motion files pass in Firefox here: 25 passed and R13's Chromium tree row skipped.

### Size

Brotli, against the figures above at `5f30f2bae`. No source changed between `5f30f2bae` and `0240da74b`.

| Row                          | `5f30f2bae` | This repair | Change |
| ---------------------------- | ----------: | ----------: | -----: |
| `navigation/navigation-bar`  |        1458 |        1459 |     +1 |
| `navigation/navigation-item` |        3806 |        3845 |    +39 |
| `navigation/navigation-rail` |        1959 |        1985 |    +26 |
| `complete`                   |       41183 |       41206 |    +23 |

The item pays for the badge's track and its five properties, and the rail for setting them and the maximum on every rail.

### Verification

In Chromium, in `packages/material-x`:

| Command | Result |
| --- | --- |
| `aube exec just test --project browser --project spec --project node` | 96 files: 5199 passed, 4 skipped |
| `tests/navigation`, `tests/support`, axe, traits baseline and preflight restore | 11 files, 406 passed |
| `aube exec just typecheck` | Pass |
| `fmt`, `lint-fix`, `fmt`, `lint` on every changed file | No error |

**Baselines.** V2 and V3 change: the expanded badges follow their labels, and V3's `menu_open` is mirrored. V1 and V4 shouldn't change. #526 isn't merged, and the `record-baselines` label proposes the four again. The bar's visual rows aren't touched.

## Repair of the recheck, 2026-12-05

On the [recheck](../reviews/navigation-rail-1/feature-proof-recheck-claude.md) at `11e4f90e3`, at `abd1cca41`, with #526's baselines merged.

- **recheck-1.** The rail's page says that a badge overlaps its icon's top trailing corner in the collapsed rail and follows the label in the expanded rail. The delta that put the expanded badge on the icon is removed. The item's `badge` slot says that the badge follows the label in an expanded `mx-navigation-rail` and overlaps the icon's corner elsewhere. This is `RD-105` property 7 as amended.
- **recheck-2.** The amendment's status sentence in `RD-105` names #525.

Nothing that the element draws changed. `fmt`, `lint-fix`, `fmt` and `lint` on the item and the page, and `aube exec just typecheck` in `packages/material-x`, pass. `oxfmt` formatted the records.

## RD-142, the collapsed item's label, 2026-12-06

**Implemented by the implementer, on `material-x/rail-label-wrap-1`,** from `d7c9010ae`, on the coordinator's task for #576: [`repo:RD-142`](../decisions/RD-142.md), with the plan's [R4 and R8 as they read from 2026-12-06](navigation-rail-plan.md#rd-142-2026-12-06). The witnesses are in [`checks/rd142-witnesses.txt`](checks/rd142-witnesses.txt).

- **Property 1.** The collapsed rail no longer gives its items the vertical set's `leading-space` and `trailing-space`: `styles/rail/tokens.ts` drops them from the vertical item set, and the item's vertical layout has no inline padding. The label's box is as wide as the item, 96px. _Components_ is on one line.
- **Property 2.** The label has `hyphens: auto` beside `overflow-wrap: anywhere`, in every container and layout, since the bar and the rail share the item's sheet. A label of several words breaks between words. A word wider than the label is hyphenated where the engine hyphenates the content's language, and otherwise breaks between two letters inside the item.
- **Property 3.** #569 merged first, so this unit changes the site's box for an undefined collapsed item in `packages/site/src/styles/chrome.styles.css`: no inline padding, and `hyphens: auto`. The bar's own rule no longer resets the padding that the shared rule no longer sets. The site's G5 passes.
- **The documentation:** the rail's and the bar's pages say that a long label wraps between words, and that a word wider than the item is hyphenated where the browser hyphenates the page's language.
- **R4's rows:** _should give the label the item's whole width_ replaces _should keep the label inside the leading and trailing spaces_, for three and seven items, in both directions. _Should keep a one-word label narrower than the item on one line_ draws _Components_.
- **R8's rows:** _should break a label of several words between words_, _should hyphenate the label_, which reads the label's computed `hyphens`, and _should break the word inside the item, uncut, where the engine hyphenates it and where it does not_, in English and in German. The last one compares the label's line breaks with a reference element of the label's width and type that only hyphenation can break, when that reference breaks.

**Which engines hyphenate.** Of the three Playwright engines on Linux, Chromium and Firefox hyphenate German, and none hyphenates English. WebKit hyphenates neither, by the feature proof's [probe](../reviews/rail-label-wrap-1/checks/hyphenation.txt). So the long-word row's German case reads a hyphenated word in Chromium and Firefox, where it can fail without hyphenation, and its English case reads a word broken between letters in each engine, where it can fail with `overflow-wrap: normal`. The computed `hyphens` row fails without hyphenation in every engine. `safari.yml` runs the Safari projects on macOS outside the gate. Whether Safari hyphenates there wasn't read.

**The feature proof's `reviewer-1`, 2026-12-07.** The long-word row used only English, so its hyphenated branch ran in no engine and it passed without hyphenation ([finding](../reviews/rail-label-wrap-1/feature-proof-claude.md#reviewer-1)). It now runs for _Internationalization_ in `en` and _Donaudampfschifffahrtsgesellschaft_ in `de`. A German case alone wouldn't do: Chromium and Firefox hyphenate that word inside the item, so it passes with `overflow-wrap: normal` there. In Chromium, without `hyphens`, the `hyphens` row and the German case fail. With `overflow-wrap: normal`, the English case fails ([witnesses](checks/rd142-witnesses.txt), _reviewer-1_). Firefox and WebKit are CI's.

**Witnesses,** in Chromium: the item's sheet and the rail's tokens as at `d7c9010ae` fail R4's width rows, the _Components_ row, the several-words row and the `hyphens` row. `hyphens` removed fails the `hyphens` row. `overflow-wrap: normal` fails the long-word row. `white-space: nowrap` fails the wrapping rows. The site's sheet as at `d7c9010ae` fails G5 at 700px on `/components/` and at 1280px on Home.

**Baselines.** No visual row draws a collapsed label wider than 64px: in Chromium, the rail's and the bar's visual rows capture byte-identical images with and without the change. They fail locally at `d7c9010ae` too, against CI's baselines. The pull request has no `record-baselines` label.

**Verification,** in Chromium: `tests/navigation` (279 tests; the 8 visual rows as above), the site's 100 rows, and `just typecheck` in `packages/material-x`. `fmt`, `lint-fix`, `fmt` and `lint` pass on the changed TypeScript and CSS files in material-x. Lint doesn't apply to the site's CSS file, which oxlint doesn't take. Firefox and WebKit are CI's.
