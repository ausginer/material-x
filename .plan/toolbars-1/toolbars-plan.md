# Toolbars: `mx-docked-toolbar` and `mx-floating-toolbar` — plan

**Status: decided as [`repo:RD-198`](../decisions/RD-198.md) and [`repo:RD-199`](../decisions/RD-199.md), and the owner answered its question [Q1](#q1--does-this-unit-hide-the-toolbars-on-scroll) (a) on 2026-12-20: this unit doesn't hide the toolbars on scroll, and a later unit plans hiding on scroll for the toolbars and the flexible app bars together. Nothing below changes. Ready for an implementer, starting with the probe [P-1](#the-probe-that-comes-first).** **Amended 2026-12-20** on the feature proof's `reviewer-3` and `reviewer-4` and the implementer's three flagged points, under [Rulings on the feature proof](#rulings-on-the-feature-proof-2026-12-20). T15 is added, and P-1's item 3 and one witness are corrected. **Amended 2026-12-21** on the recheck's `recheck-1`, under [Ruling on the recheck](#ruling-on-the-recheck-2026-12-21): the floating toolbar's own colour is declared on its host, and the ruling on `reviewer-4` is corrected. Written by the architect on 2026-12-20, on the coordinator's task for #882, on `material-x/toolbars-1` from `main` at `5890ad549`. It is unit N7 of the [navigation report](../navigation-1/navigation-report.md#units-and-order), a member of #481 and of #420. Where the decisions and this plan differ, the decisions govern. Size: large.

The implementation waits for the site's units, which have priority. Nothing in this plan depends on them.

## Readings

- **The page** [`components/toolbars`](https://m3.material.io/components/toolbars/specs), in the spec copy at page release `2026-11-19_06-20-01`, with the store's values at release `2026-12-01_23-50-07`. The figures were read at 2px per dp, ±1dp. The copy leaves out the baseline variant and the bottom app bar.
  - _Overview_: two variants, docked and floating; the vibrant colour for emphasis; buttons, icon buttons and text fields; paired with FABs; _"Don’t show at the same time as a navigation bar"_. _M3 Expressive update_: the docked toolbar replaces the bottom app bar; the floating toolbar is horizontal or vertical, standard or vibrant, and _"Can be paired with FAB"_. _Differences from M2_: _"Elevation: No shadow"_.
  - _Specs_, _Configurations_: colour standard (default) or vibrant; floating layout horizontal (default) or vertical; with FAB, _"Available\*"_, and the note: _"On other platforms, each component needs to be added separately."_
  - _Specs_, _Tokens & specs_: five sets, `md.comp.toolbar.standard`, `.vibrant`, `.docked`, `.floating` and `.floating.fab` ([Tokens](#tokens)).
  - _Specs_, _Anatomy_: a container and placed components, _"a container with several slots"_.
  - _Specs_, _Color_, figures `specs-5` and `specs-6`: the container; a filled button that keeps primary and on-primary in both colour sets; a selected toggle in the set's selected container; standard buttons in the set's icon colour.
  - _Specs_, _Measurements_: _"By default all toolbars are 64dp high, center-aligned, have equal padding between items, and have a minimum outside padding of 16dp."_ Figure `specs-7`: a docked toolbar 64dp tall, 16 | 48 | 32 | 48 | 32 | 48 | 32 | 48 | 32 | 48 | 16, and with three items 16 | 48 | Fill | 48 | Fill | 48 | 16. Figure `specs-10`: a floating toolbar 64dp tall, 8 | 48 | 4 | 48 | 4 | 48 | 4 | 48 | 8, and a 56dp FAB 8dp after it. Figure `specs-11`: 16dp minimum from the window's sides and bottom.
  - _Guidelines_, _Usage_: docked spans the window's width, for global actions; floating floats over the body, for contextual actions; a menu for actions that don't fit; standard for low emphasis, vibrant for high. _Toolbars & navigation bars_: not shown together.
  - _Guidelines_, _Anatomy_: docked with straight corners; 16dp minimum inline padding, 32dp between items by default; _"All elements need a minimum 48x48dp target area"_; the floating toolbar fully on screen, with an overflow menu; elevation by default, removable on a distinct background; any component in a slot; one emphasised action at a time; no square icon buttons in a floating toolbar. _Floating toolbar with FAB_: _"A FAB can be placed next to a floating toolbar"_, figure `guidelines-23`.
  - _Guidelines_, _Position & orientation_: docked only at the window's bottom; floating horizontal 16dp from the edge, vertical 24dp, on larger windows, opposite a navigation rail; no wide icon buttons in a vertical toolbar.
  - _Guidelines_, _Adaptive design_, _Resizing_: docked always 100% of the width; _"In compact breakpoints, elements in the toolbar should be evenly spaced"_ (figure `guidelines-29`); in medium and larger, centred (figure `guidelines-30`) or a key action centred with the others at the edges (figure `guidelines-31`); on the web and large screens, docked can be rounded and can use dividers (figure `guidelines-32`). Floating: only as large as its items, an overflow menu in the trailing slot, no extra space. Vertical toolbars aren't for compact windows. _Right-to-left languages_: mirror, and reverse the order where it matters.
  - _Guidelines_, _Behavior_, _Scrolling_: docked toolbars stay or animate off screen; floating ones stay, animate off screen, or collapse into one action, which the page states for Jetpack Compose; never collapse and move off screen together.
  - _Accessibility_: _"The toolbar has no interactions by default. All interactions are with the elements placed inside."_ _Initial focus_: _"Focus lands on the first interactive element."_ Keyboard: _"Tab or Arrows"_ navigate, _"Space or Enter"_ activate. _Labeling elements_: _"On web, the toolbar container should have the **toolbar** role."_
- **The Authoring Practices' [toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/):** _"the keyboard tab sequence includes one stop for the toolbar"_ and the arrows move among its controls; wrapping, `Home` and `End` optional; _"Avoid including controls whose operation requires the pair of arrow keys used for toolbar navigation"_, and if unavoidable, one such control, last.
- **The store's sets,** none deprecated, with the deprecated tokens that the copy names left out:
  - `md.comp.toolbar.standard` and `.vibrant`, 33 tokens each: `container.color` (`surface-container`, `primary-container`), `container.shape` (`corner.full`), `button.container.color` (the container's colour in each), `icon.color` and `label-text.color` (`on-surface-variant`, `on-primary-container`), `selected.button.container.color` (`secondary-container`, `surface-container`), `selected.icon.color` and `selected.label-text.color` (`on-secondary-container`, `on-surface`), hovered, focused and pressed state-layer colours, opacities and content colours, unselected and selected, and the disabled colours and opacities (`on-surface`, 0.38).
  - `md.comp.toolbar.docked`: `container.height` 64px, `container.leading-space` and `.trailing-space` `space200` (16px), `container.min-spacing` 4px, `container.max-spacing` 32px, `container.shape` `corner.none`.
  - `md.comp.toolbar.floating`: `horizontal.container.height` and `vertical.container.width` 64px, `container.leading-space` and `.trailing-space` `space100` (8px), `container.between-space` `space50` (4px), `horizontal.container.external-space` `space200` (16px), `vertical.container.external-space` `space300` (24px), `container.shape` `corner.full`, `container.elevation` `level3`.
  - `md.comp.toolbar.floating.fab`: `container.width` and `.height` 56px, `container.shape` `corner.large`, `icon.size` 24px, `container.elevation` `level1`; `medium.*` 80px, `corner.large-increased`, 28px, `level2`; `between-space` `space100` (8px); `standard.container.color` `secondary-container` with `on-secondary-container`, `vibrant.container.color` `tertiary-container` with `on-tertiary-container`.
  - **Compared with the button family's and the FAB's sets:** `md.comp.icon-button.standard` has no container, `on-surface-variant` icons and a `primary` selected icon; `md.comp.icon-button.tonal`'s selected container is `secondary`. `md.comp.fab` and `.medium` give the same sizes, shapes and icon sizes as `.floating.fab`, and `level3` where the toolbar gives `level1` or `level2`.
- **material-x at `5890ad549`:**
  - `chip/chip-set.ts`: a host box with the role `toolbar` through `useCore`, `useRovingTabindex` with a guard and `applyTabStop` through the chips' accessor, and `useChildren`.
  - `core/src/controllers/useRovingTabindex.ts`: one slot, a guard, `nested`, the axis, `applyTabStop` (`repo:RD-111`, `RD-116`, `RD-144`, `RD-145`).
  - `button/useGroupMember.ts`: a button's colour, size and shape states from its own attribute or its group's, and `setTabStop` for the members that a connected group roves over (`repo:RD-126`, `RD-194`).
  - `button/styles/`: the colours as private custom properties on the button's `.host`; the button's host is `display: contents`.
  - `fab/fab.ts`: `color` `primary` or `secondary`, tertiary without it, and `tonal`; `size` `medium` or `large`.
  - `core/styles/elevation/`: the elevation as three shadows from private properties.
  - `card/styles/default/main.styles.css`: the forced-colors edge.
  - `site/src/components/elements.ts` and `content/`: the build fails on an element that no component names, and on an available component without a content entry (`repo:RD-169` property 5, `repo:RD-172`).

## What the members of #481 share

#481 asks the architect to plan what its members share first. The [navigation report](../navigation-1/navigation-report.md#what-the-members-share) found the toolbar shares roving focus with tabs, which [`repo:RD-111`](../decisions/RD-111.md) built. This unit adds:

- **Nothing with the bar and the rail.** A toolbar holds no navigation item. A page shows a toolbar or a navigation bar, never both, and puts a vertical floating toolbar opposite a rail. Both are the page's layout, which the documentation says.
- **Hiding on scroll, with the flexible app bars (N8).** Material's docked and floating toolbars may move off screen as the page scrolls, and so may the medium and large flexible app bars. One mechanism serves the three, and it is planned once, for all of them, as a unit of its own: the owner's answer to [Q1](#q1--does-this-unit-hide-the-toolbars-on-scroll), (a), which also accepted that unit as a queue item.
- **The button family's colour from a container,** which [`RD-199`](../decisions/RD-199.md) adds for the toolbars alone.

## The elements

### `mx-docked-toolbar`

|  |  |
| --- | --- |
| Tag, entry | `mx-docked-toolbar`, `toolbar/docked-toolbar` in `files.json`, typed in `react.ts` |
| Category | Host box: the host is the toolbar's surface |
| Attributes | `color`: `standard` (the default) or `vibrant`. `arrangement`: `spaced` (the default) or `centered` |
| Slot | The default slot, for the toolbar's content |
| Role | `toolbar`, through `ElementInternals`. The page names it |
| Parts, events, methods, CSS properties | None |

### `mx-floating-toolbar`

|  |  |
| --- | --- |
| Tag, entry | `mx-floating-toolbar`, `toolbar/floating-toolbar`, typed in `react.ts` |
| Category | Host box: the host lays out the container and the FAB, and draws nothing |
| Attributes | `color`: `standard` (the default) or `vibrant`. `layout`: `horizontal` (the default) or `vertical` |
| Slots | The default slot, in the container, for the toolbar's content. `fab`: one `mx-fab` or `mx-link-fab`, after the container |
| Part | `container`, the toolbar's surface |
| Role | `toolbar`, through `ElementInternals`, with `ariaOrientation` from `layout`. The page names it |
| Events, methods, CSS properties | None |

### The shared code

- **`src/toolbar/ToolbarCore.ts`:** the composed constructor class, and the behaviour that both elements set up: the role, the roving tab stop over the items, and the hold of the items for their tab stop. Each element's template, sheet and attributes are its own, as `NavigationCore` leaves the bar's and the rail's (`repo:RD-99` property 2).
- **The button family's accessor** gives a tab-stop setter to the parent that holds a button, whichever parent it is: a connected group or a toolbar. Each button of the six takes one. The release of a toolbar gives the button back the tab stop that it had.
- **The colour sets** are built once and shared by both toolbars' sheets.

## Decisions

`RD-198` and `RD-199` record each, with their reasons and what they reject. In short:

1. **Two elements and a shared core** (`RD-198` property 1). Both are host boxes with the role `toolbar` (property 2).
2. **One tab stop over the buttons that the toolbar holds** (`RD-198` property 3). Every other control in a toolbar, a connected group, a text field or the FAB among them, keeps its own tab stop and keys.
3. **The toolbar holds its buttons for their tab stop** (`RD-198` property 4), through `RD-126`'s link.
4. **The geometry is the sets'** (`RD-198` properties 5, 6, 11), with the docked toolbar's `arrangement` for the window size classes, and the spaces measured between the 48dp targets (property 8).
5. **No scroll behaviour, no overflow and no position** (`RD-198` properties 5, 6, 9 and 10). Scroll behaviour is a later unit, by the owner's answer to Q1.
6. **A toolbar colours every button in it whose colour neither the button nor its group sets,** and its FAB, through inherited properties (`RD-199`).

## No prototype checkpoint

**This unit doesn't need the [prototype checkpoint](../../.agents/docs/agent-workflow.md#architecture-prototypes).** It adds no architecture. The roving tab stop, the parent's hold of its children through an accessor, the host box with a role, and values that a container gives slotted elements through custom properties each exist, in `mx-chip-set`, `RD-126`'s links and the navigation bar. The two assumptions that could change the design are mechanical, and [the probe that comes first](#the-probe-that-comes-first) reads them before any element is written: that inherited properties reach a nested button's shadow tree in each engine, and that an icon button can take its 48dp of the toolbar's axis in CSS.

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.toolbar.standard`, `.vibrant` | `container.color`; every button token: `button.container.color`, `icon.color`, `label-text.color`, their `selected.*`, `hovered.*`, `focused.*`, `pressed.*` and `disabled.*` forms, and the state-layer opacities | `container.shape`: each variant takes its own set's |
| `.docked` | `container.height`, `.leading-space`, `.trailing-space`, `.min-spacing`, `.max-spacing`, `.shape` | — |
| `.floating` | `horizontal.container.height`, `vertical.container.width`, `container.leading-space`, `.trailing-space`, `.between-space`, `.shape`, `.elevation` | `horizontal.container.external-space`, `vertical.container.external-space`: the page places the toolbar (`RD-198` property 6), and the documentation gives both |
| `.floating.fab` | `between-space`, `container.elevation`, `medium.container.elevation`, `standard.*` and `vibrant.*` colours | the sizes, shapes and icon sizes, which equal the FAB's own |

**Literals,** each with `source`, `reviewed` and `reason` in its row, as the `use-m3-spec` skill says:

- the 48dp slot of an icon button (_Guidelines_, _Anatomy_, _"All elements need a minimum 48x48dp target area"_, and figures `specs-7` and `specs-10`), with the reason that no toolbar token gives it;
- the forced-colors edge, 1px `CanvasText`, the library's.

## The probe that comes first

**P-1,** committed as `probes/toolbar-platform.browser.test.ts.txt` with its output in `checks/toolbar-platform.txt`, in Chromium, Firefox and WebKit, before any element is written. With the current button family and plain custom elements that stand for the toolbars, it reads:

1. A private custom property declared on an element of a container's shadow tree reaches, by inheritance, the shadow tree of an `mx-icon-button` slotted there, of an `mx-switch-icon-button` in an `mx-connected-button-group` slotted there, and of the buttons of an `mx-split-button` slotted there. A `var()` with a fallback in the button's shadow tree reads it when it is declared and the fallback when it isn't.
2. A property declared on the element assigned to a named slot, through `::slotted()`, reaches that element's shadow tree and no element assigned to the other slot.
3. Five small `mx-icon-button`s in a flex container, each given its 48dp in the container's axis in CSS alone, from a property that the container declares and the icon button's own width: the distance between adjacent boxes is the gap plus 48 less the box's size in that axis when the box is under 48dp, and the gap alone when it isn't. That is the gap plus 8 for the default 40dp width in each axis, and horizontally the gap plus 16 for the narrow 32dp width and the gap alone for the wide 52dp one. (**Corrected 2026-12-20 by the architect,** on the implementer's flag that #897's [feature proof](../reviews/toolbars-1/feature-proof-claude.md) read, under [Rulings on the feature proof](#rulings-on-the-feature-proof-2026-12-20). It said _"the distance between adjacent boxes is the gap plus 8, in each axis, with the default, narrow and wide widths"_. `RD-198` property 8 centres a box under 48dp in 48dp of the axis, so the space it adds is 48dp less the box, which is 8 only for the default width. P-1's readings followed property 8.) The way is the implementer's: a margin on the icon button's `.host` from its width's property is one.
4. A host box with the role `toolbar` and `ariaOrientation` through its internals: Chromium's tree has a `toolbar` named by the host's `aria-label`, with its orientation.

The implementer stops on a failure ([Stopping boundary](#stopping-boundary)), and the architect amends `RD-198` property 8 or `RD-199` property 4.

## Required properties and their witnesses

Every spec row compares rendered values with tproc's, as the `test-visual-contract` skill says, or with a literal that cites the official page. Rows name no engine, except the accessibility tree rows, which read Chromium's tree because it is the only one that a row can read, as `repo:RD-99`'s P11 does. Each such property is also held by a row on its mechanism in every engine. Unless a row says otherwise, its items are small `mx-icon-button`s with no `color`, each with an `mx-icon` and an `aria-label`.

| # | Property | Witness |
| --- | --- | --- |
| T1 | **The docked toolbar's box** (`RD-198` properties 5 and 8). As wide as its containing block, `container.height` tall, `container.color` of each colour set, `container.shape`, no `box-shadow`, items centred in the block axis. `spaced`, five items in 412px: the first box `leading-space` + 4 from the inline start, the last `trailing-space` + 4 from the end, equal spaces between boxes. Five items in 240px, which they overflow: `min-spacing` + 8 between boxes. `centered`, five items in 900px: `max-spacing` + 8 between boxes, and equal distances to both edges. Right-to-left text mirrors the order. | A spec row per arrangement and colour set, LTR and RTL. It fails with `space-between` in `centered`, with a fixed gap in `spaced`, or with spaces between boxes and not targets. |
| T2 | **The floating toolbar's container, horizontal** (`RD-198` properties 6 and 8). As wide as its content, `horizontal.container.height` tall; the first box `leading-space` + 4 from the container's start, the last `trailing-space` + 4 from its end, `between-space` + 8 between boxes; `container.shape`; `container.elevation`'s shadow, compared with the library's elevation for that level; `container.color` of each set. | A spec row per colour set, LTR and RTL. It fails without the elevation, with the container stretched to its containing block, or with spaces between boxes. |
| T3 | **The floating toolbar's container, vertical.** The same with the axes exchanged, `vertical.container.width` wide, and items centred in the inline axis. | A spec row. It fails if `layout` doesn't exchange the axes. |
| T4 | **Spaces between targets** (`RD-198` property 8). A narrow, a default and a wide small icon button in a floating toolbar: each box under 48dp in the axis has (48 − its size) / 2 on each side, and the wide one, 52dp, has none. An `mx-button` with a label takes its own box. | A spec row per layout. It fails with no allowance, or with one for every item. |
| T5 | **The FAB's place** (`RD-198` property 11). An `mx-fab` in `fab`: after the container in the axis, `.floating.fab`'s `between-space` from it, centred on it in the other axis, in each layout, LTR and RTL. | A spec row per layout and direction. It fails with the FAB inside the container, or before it in RTL. |
| T6 | **The buttons' colours** (`RD-199` properties 1 and 2), in each colour set. An icon button with no `color`: `button.container.color` and `icon.color`. An `mx-button` with no `color`: `label-text.color`. A checked `mx-switch-icon-button`: the `selected.*` container and icon. A disabled icon button: `disabled.icon.color` at its opacity, and no container. An icon button with `color="filled"`: `md.comp.icon-button.filled`'s. The members of an `mx-button-group color="tonal"` in the toolbar: tonal's. The members of an `mx-connected-button-group` with no `color` in the toolbar, checked and unchecked: the toolbar's. The leading button of an `mx-split-button` with no `color`: the toolbar's. The same markup outside any toolbar: the button family's own colours. | A spec row per case and set, reading each colour from the rendered button and its `mx-icon`. It fails if the toolbar declares no property, if the buttons ignore it, if a button with its own or its group's colour reads it, or if a nested button doesn't reach it. |
| T7 | **The buttons' states** (`RD-199` property 2). An icon button with no `color`, unchecked and checked, hovered with real pointer input, focused with Tab and pressed with the pointer commands: the state layer's colour and opacity and the icon's colour are the set's for that state. An icon button with `color="tonal"`: tonal's. | A spec row per state, selection and set. It fails with the button family's own state colours. |
| T8 | **The FAB's colours and elevation** (`RD-199` property 3). A FAB in `fab` with neither `color` nor `tonal`: `.floating.fab`'s container and icon colours for the toolbar's set; `container.elevation` at rest and hovered; `medium.container.elevation` at `size="medium"`. A FAB with `color="primary"`: its own colours, and the toolbar's elevation. The same FAB outside a toolbar: its own colours and elevation. | A spec row per case. It fails if the FAB keeps level 3, if a FAB with its own colour takes the toolbar's, or if a FAB in the default slot takes the FAB values. |
| T9 | **Role, name and orientation** (`RD-198` property 2). Each toolbar's internals' `role` is `toolbar`, and its host has no `role` attribute. The floating toolbar's internals' `ariaOrientation` follows `layout`, through a change. In Chromium's tree, each is a `toolbar` named by the page's `aria-label`, and a vertical one has the vertical orientation. | Browser rows in every engine for the internals, as `select-a11y.browser.test.ts` reads them, and, under `describe.runIf(server.browser === 'chromium')`, rows on `commands.readAccessibilityTree`. They fail with the role or the orientation not given. |
| T10 | **Keyboard, horizontal** (`RD-198` property 3). Tab from before the toolbar focuses its first item. `ArrowRight` and `ArrowLeft` move to the next and previous items and wrap, mirrored in RTL. `ArrowUp` and `ArrowDown` move nothing. `Home` and `End` move to the first and last. A disabled item and a `hidden` one are skipped. Tab from any item leaves the toolbar, and Shift+Tab back enters at the item that had focus last. Enter and Space fire one `click` on the focused item, and the toolbar changes no `checked`. | Browser rows with real key presses, in each toolbar. They fail with the axis `both`, without the guard, or with every item a tab stop. |
| T11 | **Keyboard, vertical.** `ArrowDown` and `ArrowUp` move and wrap, and `ArrowLeft` and `ArrowRight` move nothing, in LTR and RTL. A change of `layout` changes the keys at the next press. | Browser rows. They fail with the axis fixed. |
| T12 | **Other controls keep their stops and keys** (`RD-198` property 3). A toolbar of icon button, `mx-text-field`, icon button, `mx-connected-button-group` of two, icon button, and an `mx-fab` in `fab`: Tab visits the toolbar's stop, the field, the group's stop and the FAB, in document order. From an icon button, the arrows skip the field and the group. In the field, `ArrowLeft`, `ArrowRight`, `Home` and `End` move the caret, and focus stays in the field. In the group, the arrows are the group's (`repo:RD-111` property 7). | Browser rows. They fail if the guard accepts every element, or if the toolbar handles a key from inside a non-item. |
| T13 | **The hold** (`RD-198` property 4). An icon button added to the toolbar is reached by the arrows. One removed from it, or moved out of it into a page's `div`, is a tab stop of its own again, with its own `tabindex` state as before it joined. One moved into another toolbar is that toolbar's item. Defining the toolbar after its buttons gives the same result. | Browser rows, and the toolbar's links in `parent-child.browser.test.ts` and `parent-child-sequences.browser.test.ts`, as the other parents' are. They fail if the release doesn't give the tab stop back. |
| T14 | **Forced colors** (`RD-198` property 12). The docked toolbar's host and the floating toolbar's container have a 1px `CanvasText` outline, inset by 1px, through the existing emulation command. | A spec row per toolbar. It fails without the rule. |

**Witnesses for the implementer's report, in Chromium:**

- the toolbar's colour properties not declared: T6, T7 and T8 fail;
- the button family reading them under its own or its group's colour state: T6's `filled` and tonal rows fail;
- the properties declared through `::slotted()` instead of inherited: rows of T1 and T6 fail, T6's checked and `color="filled"` rows among them, and its connected-group and split-button rows pass. (**Corrected 2026-12-20 by the architect,** under [Rulings on the feature proof](#rulings-on-the-feature-proof-2026-12-20). It said _"T6's connected-group and split-button rows fail"_. A custom property declared on a slotted item is inherited by what the item holds, so the nested buttons still read the colours. What fails is what the button's own `:host` rules lose to a declaration on the slotted host, which is in an outer context. The mutation is still caught.)
- the FAB's elevation property not declared: T8 fails;
- the guard accepting every assigned element: T12 fails;
- the axis fixed to `horizontal`: T11 fails;
- the internals' role, or the orientation, not given: T9's rows fail;
- the release keeping the toolbar's tab stop: T13 fails;
- the 48dp allowance removed: T1, T2 and T4 fail;
- `arrangement` ignored: T1's `centered` row fails.

**Engines.** Focus and Tab, slotted styles and inheritance through shadow trees, custom element and slot timing, and the accessibility tree differ between engines, so the unit asks for a feature proof. The feature proof reads T9's tree in Firefox's and WebKit's own trees with a probe, as the navigation bar's review read its landmark.

## Visual rows

`tests/toolbar/toolbar.visual.browser.test.ts`, which adds the rows below and changes no existing baseline. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a docked toolbar, standard, `spaced`, 412px wide: four icon buttons with no `color` and a filled square icon button in the middle, after `specs-5`'s first figure.
- **V2:** V1, vibrant and `centered`, 900px wide.
- **V3:** a floating toolbar, standard: four icon buttons, the third a checked `mx-switch-icon-button`, and an `mx-fab` in `fab`, after `guidelines-23`'s second row.
- **V4:** V3, vibrant.
- **V5:** V3 with `layout="vertical"`.
- **V6:** V3 with `dir="rtl"`.
- **V7:** V3 and V1 in forced colors, through the existing emulation command. The checked toggle must stay distinct, through the button's own forced-colors rules. No row asserts it, and the owner reads it.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The toolbars' packages registered from `toolbar/styles/`'s exported signals |
| spec | `tests/toolbar/docked-toolbar.spec.browser.test.ts`, `floating-toolbar.spec.browser.test.ts` | T1 to T8, T14 |
| browser | `tests/toolbar/toolbar.browser.test.ts` | T9 to T13 |
| visual | `tests/toolbar/toolbar.visual.browser.test.ts` | V1 to V7 |
| suites that list elements | `tests/axe.browser.test.ts` (each toolbar named, with icon buttons, a checked toggle and a FAB), `traits-baseline.browser.test.ts`, `private-properties.browser.test.ts`, `parent-child.browser.test.ts`, `parent-child-sequences.browser.test.ts`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The two elements, as each suite lists the others |
| default keywords | `tests/default-keywords.browser.test.ts` | T15 (added 2026-12-20, under [Rulings on the feature proof](#rulings-on-the-feature-proof-2026-12-20)) |
| existing | The button family's, the FAB's and the groups' suites | Unchanged and passing: no button outside a toolbar changes |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

`src/toolbar/` gets `docked-toolbar.mdx` and `floating-toolbar.mdx`, with a `.stories.tsx` each:

- which toolbar is for what: docked for global actions at the window's bottom, floating for contextual ones; neither with a navigation bar on screen;
- placing them: the docked toolbar fixed or sticky at the bottom, full width; the floating toolbar 16px from the window's edges when horizontal, 24px when vertical, opposite a navigation rail on larger windows; vertical toolbars not in compact windows;
- `arrangement`: `spaced` in compact windows, `centered` in medium windows and wider, chosen by the page's own media or container query; a key action in the middle with the others at the edges through the page's CSS;
- `color`, and that a button in a toolbar takes the toolbar's colours unless it or its group has a `color`; emphasising one action with a filled icon button or the FAB, never both;
- the keyboard: one stop for the buttons, the arrows among them, and every other control as its own stop, with a toolbar of buttons as the advice;
- naming the toolbar with `aria-label`, and naming each icon button;
- actions that don't fit: an icon button at the trailing end that opens an `mx-menu`;
- dividers between groups of actions, with the vertical `mx-divider` (`repo:RD-70`);
- no square icon buttons in a floating toolbar, no wide ones in a vertical toolbar;
- styling: the docked toolbar's host rounded on the web, and the floating toolbar's `::part(container)` without its shadow on a distinct background;
- the 48px targets and their spacing, as `repo:RD-95` asks each component page to say.

The button family's and the FAB's element documentation gains the sentence of `RD-199` property 5.

**The site** (`repo:RD-169` property 5, `repo:RD-172`): `'components/toolbars': ['mx-docked-toolbar', 'mx-floating-toolbar']` in `packages/site/src/components/elements.ts`, and a content entry `packages/site/src/components/content/toolbars.ts`: a summary, a preview, a playground whose subject is a floating toolbar with icon buttons and a FAB, the two colour sets' and the docked and floating sets' names, and accessibility notes on the keyboard, the name and the targets. The site's own `/spec/` toolbar stays in its container: moving it to a toolbar is the site's unit (`repo:RD-110` property 3), after this unit merges. The owner accepted that unit as a queue item on 2026-12-20.

## Work

1. P-1, in the three engines, with its output in `checks/`.
2. `src/toolbar/`: `ToolbarCore.ts`, `docked-toolbar.ts`, `floating-toolbar.ts`, their templates, and `styles/`: the colour sets, the docked and floating sets, and each element's sheet.
3. `src/button/` and `src/fab/`: the accessor's tab-stop setter for any parent and its release; the sheets' reads of the toolbar's properties under no colour state, and the icon button's 48dp allowance under a toolbar; the element documentation's sentence.
4. `files.json`, `package.json`'s exports through the usual build, `react.ts` and `preflight-restore.css`.
5. The rows above, the visual rows, the documentation pages, and the site's mapping and content entry.
6. A report in this directory: P-1's readings, the witnesses' failing rows, the size reading, and `verify`'s state on the head.
7. `RD-198`'s and `RD-199`'s status sentences once the pull request has its number.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `toolbar/docked-toolbar`, `toolbar/floating-toolbar`, `complete`, and each button-family and FAB entry before and after, by composition (`CONTRIBUTING.md` §15). `mx-chip-set`, a host box with roving focus and the chips' link, read 3904 B in #868's [reading](../group-own-value-1/checks/size-unit.json), on `main` since `20120038e`. A reading returns to the architect with the composition when a toolbar's entry is above 6 KB, or when a button-family or FAB entry grows by more than 400 B.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- P-1 fails in an engine;
- a row needs an engine condition, other than the Chromium tree rows;
- the 48dp allowance needs script or a layout read;
- the toolbar's tab stop on its buttons needs a change of `@ydinjs/core`'s `useRovingTabindex`, or a second holder in the button's accessor;
- a button reads the toolbar's colours through its own or its group's colour, in any order of definition, connection or attribute change;
- the size reading crosses a limit of [Size](#size).

## The owner's question

### Q1 — Does this unit hide the toolbars on scroll?

Material lets a docked toolbar stay on screen or move off it as the page scrolls, and a floating one stay, move off, or collapse into one action, which the page states for Jetpack Compose (_Behavior_, _Scrolling_). The flexible app bars, unit N8, may also hide as the page scrolls down. `mx-top-app-bar` reads only whether the document is at its start (`repo:RD-54`), and hiding needs the scroll's direction.

- **(a) Not in this unit.** The toolbars stay where the page puts them. A later unit plans hiding on scroll once, for the docked and floating toolbars and the flexible app bars, with one mechanism. A page that needs it before then hides the toolbar with its own script.
- **(b) In this unit,** for the toolbars alone: a boolean attribute that moves the toolbar off its edge of the window while the document scrolls toward its end, and back while it scrolls toward its start, at once with reduced motion. The app bars reuse it or replace it later.
- **(c) (b), and the floating toolbar's collapse into its FAB.**

**Recommendation: (a).** Hiding on scroll is optional in Material, and the same behaviour in three components is one mechanism, as #481 asks the architect to plan first. It needs its own decisions: which scroller, how far a scroll moves before the toolbar moves, and what focus inside a hidden toolbar does. (c) is a Compose behaviour that Material's page doesn't state for the web.

**The owner's answer: (a),** on 2026-12-20. This unit doesn't hide the toolbars on scroll, and `RD-198` property 9 stands as written. The owner accepted two queue items with it: the unit that plans hiding on scroll for the docked and floating toolbars and the flexible app bars together, and the site's unit that moves `/spec/`'s toolbar to a toolbar after this unit merges. The coordinator opens their issues.

## Rulings on the feature proof (2026-12-20)

Written by the architect on the coordinator's task, on `material-x/toolbars-1` at `7403ad6d5`. They rule on `reviewer-3` and `reviewer-4` of #897's [feature proof](../reviews/toolbars-1/feature-proof-claude.md), read at `181811b1e`, and on the three points the implementer flagged, which that review read. `RD-198` and `RD-199` don't change. `reviewer-1` and `reviewer-2` are the implementer's, and nothing here changes them.

### reviewer-3: the toolbars' default keywords

**The unit owes the rows.**

- `RD-198` property 1 makes `standard`, `spaced` and `horizontal` keywords that a page can write. `repo:RD-194` property 2 requires each one to draw what the attribute's absence draws.
- `tests/default-keywords.browser.test.ts` is where #872 witnesses that property for every component outside the button family, and the suite's comment says so. If the toolbars merge without rows there, that comment is false and property 1's keywords have no witness.
- Excluding the toolbars with a sentence in the suite's comment would make them the first exception in a suite that is meant to have none. The suite's case shape already covers the toolbars, and the branch runs `verify` again for `reviewer-1` and `reviewer-2` anyway.

| # | Property | Witness |
| --- | --- | --- |
| T15 | **The default keywords** (`RD-198` property 1, `repo:RD-194` property 2). Each toolbar with the keyword draws as one without the attribute: `mx-docked-toolbar`'s `color="standard"` (the host's background colour, and an item icon button's icon colour) and `arrangement="spaced"` (its items' boxes, in a containing block wide enough for `spaced` and `centered` to place them differently); `mx-floating-toolbar`'s `color="standard"` (the container's background colour, and an item icon button's icon colour) and `layout="horizontal"` (the container's box and its items' boxes). The items are small `mx-icon-button`s with no `color`, as in the other rows. | One case per attribute in `tests/default-keywords.browser.test.ts`, in the suite's own shape. Each case fails when the toolbar's rule for the other keyword matches any value of the attribute, such as `:host([color])` in place of `:host([color='vibrant'])`. The report gives those four mutations in Chromium. |

### reviewer-4: where the floating toolbar declares the buttons' colours

**The code follows `RD-199` property 4, which stands.** The floating toolbar declares the buttons' `--_toolbar-` properties on its `container`, and not on its host. (**Corrected 2026-12-21 by the architect,** under [Ruling on the recheck](#ruling-on-the-recheck-2026-12-21). It said _"The floating toolbar declares its colour set on its `container`: the buttons' `--_toolbar-` properties and the container's colour. It doesn't declare them on its host."_ Property 4 places the buttons' and the FAB's values, and not the container's colour.)

- **Each set is declared where its readers are.** Property 4 puts the buttons' set on the surface that holds the default slot and the FAB's set on the element in the `fab` slot. Declared on the host, the buttons' set also reaches the `fab` slot's subtree, which property 3 gives a set of its own. Nothing there reads it today, but a later FAB sheet that read a `--_toolbar-` name would take the buttons' values.
- **Changing the decision would cost more than changing the code.** Naming the host would change what the decision requires of the code, which is substantive (`.agents/docs/documentation.md` §6). It would mint a decision that supersedes `RD-199`, for a difference that no page can see. Following the property takes only a change to the selectors that `toolbar/styles/floating/tokens.ts` passes to `createColorTokens`.
- **The docked toolbar doesn't change.** Its host is its surface, and property 4 names it.

**No row is owed.** As the review found, no element that the contract allows can observe the difference. The evidence is the source, and T1 to T8 passing in the three engines on the new head.

### The three points the implementer flagged

- **T14's skip in WebKit.** The stopping boundary's _"a row needs an engine condition"_ means a condition that the unit writes. T14's rows inherit the forced-colors suite's existing `describe.skipIf` for WebKit. That condition predates the unit and comes with the emulation command that T14 names, which exists only in Chromium and Firefox. The boundary wasn't crossed, and nothing is owed.
- **The `::slotted()` witness.** The witness list's sentence is corrected in place. The witness stands.
- **P-1's _"gap plus 8"_.** P-1's item 3 is corrected in place. P-1's readings and T1 to T4 already follow `RD-198` property 8.

### The implementer's steps

With `reviewer-1` and `reviewer-2`, on this branch:

1. **T15:** the four cases above, with their mutations' failing rows in the report.
2. **`reviewer-4`:** `toolbar/styles/floating/tokens.ts` renders the standard colour set on the container and the vibrant one on the container under `:host([color='vibrant'])`, and its comment says so. T1 to T8 pass in the three engines. (**Amended 2026-12-21:** the container's colour goes on the host, as the [ruling on the recheck](#ruling-on-the-recheck-2026-12-21) says.)

A recheck reads both, with `reviewer-1` and `reviewer-2`.

## Ruling on the recheck (2026-12-21)

Written by the architect on the coordinator's task, on `material-x/toolbars-1` at `d88ff3890`. It rules on `recheck-1` of #897's [recheck](../reviews/toolbars-1/recheck-claude.md), read at `ab26575f9`. `RD-198` and `RD-199` don't change.

### recheck-1: where the floating toolbar declares its container's colour

**On its host. The floating toolbar meets #217's rule, and the suite records no exception.** The buttons' `--_toolbar-` properties stay on the `container`.

- **The error was in the ruling on `reviewer-4`, not in `RD-199`.** Property 4 names a place for the buttons' values and for the FAB's. It doesn't name one for the container's own colour, and `RD-198` property 7 says only that `container.color` colours the surface. The ruling added the container's colour to the set that moves, which neither decision asks for. It is corrected in place.
- **The two kinds of property have different readers.** `--_container-color` is read by the toolbar's own sheet, so #217's rule applies: the host declares it unconditionally. The `--_toolbar-` properties are read by the buttons' sheets and by none of the toolbar's, so #217 asks nothing of the toolbar for them, and property 4 places them.
- **The host already declares the container's other values,** its height, spaces, shape and elevation. The colour on the host puts nothing new within the `fab` slot's reach: a FAB and a button each declare `--_container-color` on their own hosts.
- **An exception is rejected.** The suite's exceptions are for a property that an element reads from an ancestor on purpose, and this one isn't. Accepting a declaration on an inner element would also make the suite check that the declaration covers every reader, for one element that can meet the rule as it is.

**Required properties.**

1. `mx-floating-toolbar`'s `:host` declares `--_container-color` with the standard set's value, unconditionally, and `:host([color='vibrant'])` declares the vibrant set's.
2. The buttons' `--_toolbar-` properties are declared on the `container`, the vibrant ones under `:host([color='vibrant'])`, and don't reach the `fab` slot.
3. The docked toolbar keeps its whole colour set on its host, which is its surface.
4. The colour packages keep `container.color` and the buttons' tokens in the one state that the visual contracts read, so T1's and T6's rows pass unedited. Only the rendering places them differently.

**Witnesses.**

- **#217's row** for `mx-floating-toolbar` in `tests/private-properties.browser.test.ts`, which exists and fails at `ab26575f9`. No row is added, and the suite's rule and its lists of names don't change.
- **T15's floating `color` case** now covers two vibrant rules. It fails when either one alone matches any value of `color`: `:host([color])` for the container's colour, and `:host([color]) .host` for the buttons'. The report gives both mutations in place of the one that it has.
- **Property 2's reach** has no row, as the ruling on `reviewer-4` says. The recheck's [probe](../reviews/toolbars-1/probes/recheck-fab-slot-reach.browser.test.ts.txt) reads it.

**The ruling was probed** in Chromium, with the split made in the renderer of `toolbar/styles/color/tokens.ts` and then removed. The private-properties, default-keywords and toolbar files and the recheck's probe passed, 249 rows, and each of the two mutations failed T15's floating `color` case alone. A first version put `container.color` in a package state of its own and failed T1's four colour rows, which is why property 4 is stated. The output is in [`checks/recheck-ruling-probe.txt`](checks/recheck-ruling-probe.txt). The way is the implementer's.

### The implementer's steps

On this branch:

1. **The split:** the four required properties, with the comments in `toolbar/styles/floating/tokens.ts` saying which values are on the host and which on the container, and why.
2. **The suite's reason:** the text for `--_toolbar-` in `tests/private-properties.browser.test.ts` says that a toolbar declares its colours _"on its host or on its items"_. It names the floating toolbar's container too. Only that text changes.
3. **The report:** T15's two mutations, #217's row passing, and the corrected description of `reviewer-4`'s change.
4. **The checks:** the private-properties, default-keywords and toolbar files and the forced-colors file in Chromium, then `verify` on the pushed head for the three engines. No visual baseline changes, because nothing is drawn differently.

A recheck then reads `recheck-1` and `verify` on the new head.

## Not read

- The official pages themselves: the copy was read, and the official page wins where they differ.
- The page's videos, for the scrolling motion.
- The baseline bottom app bar, which the copy leaves out and the navigation report's 481-Q3 (a) leaves out of material-x.
- `components/fab-menu`, which a FAB in a toolbar doesn't open in this unit.
- A screen reader's announcement of a toolbar with stops of its own controls. No instrument of the repository reads an announcement.
