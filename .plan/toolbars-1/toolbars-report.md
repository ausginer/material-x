# The toolbars' implementation report

**Written 2026-12-20 by the implementer,** on `material-x/toolbars-1`, for #882, from the [plan](toolbars-plan.md) and [`repo:RD-198`](../decisions/RD-198.md) and [`repo:RD-199`](../decisions/RD-199.md). The branch merged `main` at `57a653a31` before its first change. The owner answered Q1 with (a): the toolbars don't hide on scroll.

## P-1

[`probes/toolbar-platform.browser.test.ts.txt`](probes/toolbar-platform.browser.test.ts.txt), with its output in [`checks/toolbar-platform.txt`](checks/toolbar-platform.txt). It passed in Chromium, Firefox and WebKit before any element was written.

- **Inheritance.** A private property declared on a toolbar host reaches an icon button in it, a switch icon button in a connected group in it, and both buttons of a split button in it, through their sheets' `var()`. Outside the toolbar the fallback applies.
- **The FAB slot.** A property that the toolbar declares on `slot[name='fab']::slotted(*)` reaches the FAB in that slot and no button in the default slot.
- **The allowance.** An icon button's box gets `max(0, 48 − its size) / 2` on each side from the toolbar's property and its own size, in CSS alone. With the 4px gap of the probe: a default 40px box is 12 from the next in both axes, a narrow 32px box 20 horizontally and 12 vertically, a wide 52px box 4 horizontally and 12 vertically. This is `RD-198` property 8. The plan's P-1 text says "gap plus 8 with default, narrow and wide widths", which holds for the default width and for the vertical axis only; the readings follow the decision, and the rows T1 to T4 assert the decision.
- **Role and orientation.** In Chromium's tree, a host with the internals' role `toolbar` is a `toolbar` named by its `aria-label`, horizontal without an orientation and vertical with the internals' `ariaOrientation`. Firefox's and WebKit's trees weren't read: the feature proof reads them.

## What changed

- **`src/toolbar/`:** `ToolbarCore.ts`, `docked-toolbar.ts`, `floating-toolbar.ts`, their templates and traits, and `styles/`: the two colour sets in `color/`, shared by both toolbars, and declared on the docked toolbar's host and on the floating toolbar's host and container (see [the ruling on the recheck](#the-ruling-on-the-recheck)); the docked and floating sets, the floating FAB set on the `fab` slot, and each element's sheet.
- **`src/button/`:** `useGroupMember`'s `setTabStop` is required and its release gives the tab stop back for any parent, with `isCheckable` for the connected group. `ButtonCore` gives the default setter. A link button's setter keeps the last tab stop that it is given, and writes it while the link is enabled and when the link is enabled again. The unscoped colour packages of `mx-button` and the icon button read each value through `var(--_toolbar-…, own value)`, and the default sheet resets every `--_toolbar-` colour property on a host with any colour state, so a button's own or its group's colour wins in any order. The icon button's sheet adds the 48px allowance and resets the target properties in a layer.
- **`src/fab/`:** the FAB reads the toolbar's FAB colours under no colour state and the toolbar's elevation at rest and hovered.
- **`@ydinjs/tproc`:** `TokenPackage.render` writes the declarations that a `renderDeclarations` callback returns, not the state's own. Before, a renderer could only choose selectors. A tproc row covers it, and material-x's compiled CSS changed only in the five button sheets that use it.
- **Integration:** `files.json`, `package.json`'s exports and `files`, `react.ts`, `preflight-restore.css`, the button family's and the FAB's element documentation (`RD-199` property 5), the documentation pages and stories, and the site's mapping, content entry and Components page.

## Rows

- **Spec:** `tests/toolbar/docked-toolbar.spec.browser.test.ts` and `floating-toolbar.spec.browser.test.ts` hold T1 to T8, with T6 and T7 shared in `button-colors.ts`. T14 is in `tests/forced-colors/forced-colors.spec.browser.test.ts`, under that suite's existing condition: Playwright emulates forced colors in Chromium and Firefox, not WebKit. The plan's T14 row names "the existing emulation command", which carries that condition, so the row adds none of its own.
- **Browser:** `tests/toolbar/toolbar.browser.test.ts` holds T9 to T13, with Chromium's tree under `describe.runIf`.
- **Visual:** `tests/toolbar/toolbar.visual.browser.test.ts` holds V1 to V7. They weren't run locally, as baselines are recorded only by the workflow. A copy with `toBeVisible()` in place of the screenshots passed in Chromium.
- **Suites that list elements:** axe (a row per toolbar state), traits baseline (snapshot updated with the two elements), private properties (`--_toolbar-` inherited on purpose by the button family and the FAB), parent–child and its sequences (both toolbars' links), and the node suites, which read `files.json`.
- **Contracts:** `tests/support/visual-contracts.node.ts` registers `toolbar.docked`, `toolbar.docked.color.standard`, `toolbar.docked.color.vibrant`, `toolbar.floating`, `toolbar.floating.fab`, `toolbar.floating.color.standard` and `toolbar.floating.color.vibrant`.

Every material-x project passed in Chromium after the listing suites took the toolbars. The site's rows passed against a fresh build.

## Witnesses

Each mutation ran alone in Chromium, and the tree was restored after it. The failing rows are in [`checks/witnesses.txt`](checks/witnesses.txt).

| Mutation | Failing rows |
| --- | --- |
| The colour properties not declared | 44: T6, T7 and T8's colour rows, both toolbars |
| No reset under a button's colour state | 2: T6's `color="filled"` rows. T6's tonal-group rows pass: the tonal package declares each colour itself, so it wins over the toolbar's without the reset |
| `::slotted(*)` in place of the host | 5: T1's vibrant surface, T6's checked and `color="filled"` rows. T6's connected-group and split-button rows pass, against the plan's expectation: a custom property declared on a slotted item is inherited by what the item holds, so nested buttons still reach it |
| The FAB elevation not declared | 3: T8's elevation rows |
| A guard that accepts every element | 4: T12's arrow rows over a text field and a group |
| The axis fixed horizontal | 2: T11's vertical rows |
| The internals' role and orientation not given | 6: T9, Chromium's tree rows included |
| A release that keeps the tab stop | 4: T13's removed-button rows and the parent–child rows |
| The 48dp allowance removed | 13: T1, T2, T3 and T4's spacing rows |
| `arrangement` ignored | 2: T1's `centered` rows |

## Size

Brotli bytes from `just size-reading` at `main`'s `57a653a31` and on this branch: [`checks/size-before.json`](checks/size-before.json) and [`checks/size-after.json`](checks/size-after.json).

| Entry                       | Before | After | Change |
| --------------------------- | -----: | ----: | -----: |
| `toolbar/docked-toolbar`    |      — |  3071 |      — |
| `toolbar/floating-toolbar`  |      — |  3525 |      — |
| `button/button`             |   7667 |  7853 |   +186 |
| `button/link-button`        |   7587 |  7797 |   +210 |
| `button/switch-button`      |   8182 |  8355 |   +173 |
| `button/icon-button`        |   7973 |  8199 |   +226 |
| `button/link-icon-button`   |   7965 |  8217 |   +252 |
| `button/switch-icon-button` |   8569 |  8823 |   +254 |
| `button/split-button`       |  11239 | 11459 |   +220 |
| `fab/fab`                   |   5146 |  5168 |    +22 |
| `fab/link-fab`              |   5170 |  5191 |    +21 |
| `complete`                  |  55448 | 56669 |  +1221 |

No limit is crossed: each toolbar entry is under 6 KB, and the largest growth of a button-family entry is 254 B. A button entry grows by the reset rule of the 32 `--_toolbar-` colour properties under the colour states and the `var()` around each colour value; an icon button also by the allowance. `text-field/text-field` grows by 233 B because it bundles the icon button, and the button groups by 92 and 137 B through the button they read. The other entries moved by up to 60 B with no source change of theirs, as the shared chunks moved.

## Observations

- A toolbar-coloured `mx-button` keeps the filled button's hovered elevation of 1, from the default package. `RD-199` says nothing of it, and the toolbar's sets have no elevation for a button.
- The floating set gives no shadow colour, so the floating toolbar resets `--_shadow-color` on its host and draws the elevation's default.

## Remediation of the feature proof

The [feature proof](../reviews/toolbars-1/feature-proof-claude.md) at `181811b1e` returned `reviewer-1` and `reviewer-2` to the implementer. Both are repaired from `7403ad6d5`. The commands' output is in [`checks/feature-proof-remediation.txt`](checks/feature-proof-remediation.txt).

- **`reviewer-1`, a link button's tab stop after the hold.** `mx-link-button` and `mx-link-icon-button` keep the last tab stop that their parent gives them, also while they are disabled, and the release's `setTabStop(true)` too. The anchor's `tabindex` is written from it while the link is enabled, and again when the link is enabled. Before, enabling wrote back the `tabindex` that `useDisableableLinkable` saved when the link was disabled, `-1` for a link that wasn't the toolbar's tab stop. A link's disabled state is now read from every source that `useButtonBehavior` gives, not from the host's own `disabled` alone. `useDisableableLinkable` is unchanged, because `mx-list-link-item` also uses it.
- **The row.** T13 in `tests/toolbar/toolbar.browser.test.ts` gains a row for each link element in each toolbar: the link is disabled while the toolbar holds it, moved into the page and enabled. Then its anchor has no `tabindex`, and Tab from a button before it focuses it. With the link buttons' sources at `7403ad6d5`, the 4 rows fail in each of Chromium, Firefox and WebKit (`['-1', '-1', false]`), and no other row of the file fails.
- **`reviewer-2`, T7 settled.** `button-colors.ts`'s `enter()` ends with `settleAnimations(button)` in place of one `nextFrame()`, so T7 reads the state layer after its opacity transition ends. The two toolbar spec files and `toolbar.browser.test.ts` pass in Firefox and WebKit: 298 rows, with 6 skipped, which are Chromium's tree. With the toolbar's state-layer tokens not declared, the 24 rows of T7 that use the toolbar's colour sets fail in each engine, 72 in all. The tonal rows pass, as they read the tonal icon button's own colours.
- **Chromium, unmutated:** `tests/toolbar/`, `tests/button/` and both parent–child files, 1104 rows passed.
- **Not measured again:** the size of the two link button entries, which the setter changes. CI's `measurements` job reads it.

## The rulings on the feature proof

The architect's [rulings](toolbars-plan.md#rulings-on-the-feature-proof-2026-12-20) on `reviewer-3` and `reviewer-4` give two steps, both done from `3e86ddec3`. The commands' output is in [`checks/feature-proof-rulings.txt`](checks/feature-proof-rulings.txt).

- **T15, the default keywords.** `tests/default-keywords.browser.test.ts` has four cases in the suite's own shape. `mx-docked-toolbar`'s `color="standard"` reads the host's background colour and an item's icon colour. Its `arrangement="spaced"` reads the items' boxes from the toolbar's corner, in a 600px toolbar. `mx-floating-toolbar`'s `color="standard"` reads the container's background colour and an item's icon colour. Its `layout="horizontal"` reads the container's size and the items' boxes from the toolbar's corner. The items are three `mx-icon-button`s with no `color`.
- **T15's mutations, in Chromium.** Each one makes the rule for the other keyword match any value of the attribute, and each fails its own case and no other row of the suite. The rules are `:host([color])` for the docked colour set, `:host([arrangement])`, and `[layout]` in the floating sheet's three vertical rules. The floating colour set has two rules, whose mutations are under [the ruling on the recheck](#the-ruling-on-the-recheck).
- **`reviewer-4`.** The floating toolbar declares the buttons' `--_toolbar-` properties on its container: the standard set's on `.host` and the vibrant one's on `:host([color='vibrant']) .host`. The change at `65753f7b9` also moved the container's own `--_container-color` there, which `recheck-1` found, and which [the ruling on the recheck](#the-ruling-on-the-recheck) puts back on the host. The readings that follow are of `65753f7b9`. T1 to T13 pass in Chromium, Firefox and WebKit (298 rows in Firefox and WebKit, with 6 skipped, which are Chromium's tree). T14 passes in Chromium. No row is owed, as the ruling says.

## The ruling on the recheck

The architect's [ruling](toolbars-plan.md#ruling-on-the-recheck-2026-12-21) on `recheck-1` is done from `252944c3b`. The commands' output is in [`checks/recheck-ruling.txt`](checks/recheck-ruling.txt).

- **The split.** `createColorTokens` in `toolbar/styles/color/tokens.ts` takes the selector of the element that declares the buttons' colours. The floating toolbar passes `.host`, and the renderer writes two blocks for each set: `--_container-color` on `:host` or `:host([color='vibrant'])`, and the `--_toolbar-` properties on `.host` or `:host([color='vibrant']) .host`. The docked toolbar passes none, and its compiled sheet is identical to the one before. The packages keep `container.color` in the state `default`, so T1's and T6's rows are unedited.
- **#217's row** for `mx-floating-toolbar` passes in Chromium. The suite's reason for `--_toolbar-` names the floating toolbar's container, and nothing else in the suite changes.
- **T15's two mutations, in Chromium.** `:host([color])` for the container's colour alone, and `:host([color]) .host` for the buttons' colours alone, each fail T15's floating `color` case and no other row of the default-keywords, private-properties and toolbar files.
- **The `fab` slot.** The recheck's probe passes in Chromium with both colour sets: the buttons' properties reach a button in the default slot and not the FAB.
- **Unmutated, in Chromium:** the private-properties, default-keywords, toolbar and forced-colors files, 462 rows passed.
- **Not measured again:** the size of `toolbar/floating-toolbar`, whose sheet gains two selectors. CI's `measurements` job reads it.

## Not done here

- Firefox's and WebKit's runs and trees: CI and the feature proof read them.
- The visual baselines: the pull request opens with `record-baselines`.
