# Tabs: `mx-tabs`, `mx-tab`, `mx-tab-panel`, `mx-link-tabs` and `mx-link-tab` — plan

**Status: decided as [`repo:RD-160`](../decisions/RD-160.md), and the owner answered its question [531-Q1](../decisions/RD-160.md#531-q1--do-link-tabs-take-one-tab-stop-with-the-arrows-or-is-each-link-a-tab-stop) (a) on 2026-12-11: link tabs take one tab stop with the arrows, as `mx-tabs`. Ready for an implementer, starting with the probe P-1.** Written by the architect on 2026-12-11, on the coordinator's task for #531, on `material-x/tabs-1` from `origin/main` at `dd0da909a`. It is unit W4 of [`repo:RD-110`](../decisions/RD-110.md), and the landing site's S3 and S4 wait for it ([`repo:RD-140`](../decisions/RD-140.md)). Where `RD-160` and this plan differ, the decision governs. Size: _large_. The plan and its implementation share this branch.

## Inputs

- **The task:** #531's body; `RD-110` property 4 and the [landing design plan](../landing-design-1/landing-design-plan.md#the-components-the-site-needs)'s list of what each unit owes the site; `RD-140`; the [navigation report](../navigation-1/navigation-report.md)'s N6 and _Selection and keyboard_.
- **Records:** `RD-81`; `RD-159` on `repo/native-containers-doc-1` at `99cb842c3` (#703, open), which replaces `RD-81` property 2; `RD-111`, `RD-116`, `RD-117`, `RD-144` and `RD-145`, roving focus; `RD-120`, `RD-122` and `RD-124`, the link forms; `RD-129`, the shared cores; `RD-148` and `RD-153`, reduced motion; `architecture.md` §Components, _Every component is controlled_; `CONTRIBUTING.md` Part I, _Component encapsulation_, _Parent and child components_ and _Shadow tree structure_.
- **The spec copy** `m3-spec/pages/components/tabs.md`, page release `2026-12-01_23-50-07`, and its images `specs-1` to `specs-8`, read with `just m3-spec-images components/tabs`.
- **The store,** read with the `use-tokens-db` skill: `md.comp.primary-navigation-tab` (48 tokens), `md.comp.secondary-navigation-tab` (35) and `md.comp.divider` (2).
- **The board,** in the main checkout's git-ignored `.coordinator/landing-screenshots/sketch-3/`, read and not copied: `get-started.png`, `component-page-buttons.png` and `states-hover-focus-pressed-dark.png`.
- **Code at `dd0da909a`:** `packages/material-x/src/navigation/` (`navigation-item.ts`, `NavigationCore.ts`, the item's `styles/item/tokens.ts`), `button-group/connected-button-group.ts`, `packages/core/src/controllers/useRovingTabindex.ts` and `useARIA.ts`, and the list of `tests/`.

## Readings

### Material's page

- **Two variants,** primary and secondary. _Choosing the tab variant_: _"Secondary tabs are necessary when a screen requires more than one level of tabs. These tabs use a simpler style of indicator, but their function is identical to primary tabs."_ _Placement_: secondary tabs go below primary ones.
- **Anatomy:** the container, an optional icon, an optional badge, the label, the divider and the active indicator. _Container_: _"The container is defined by a divider on the bottom edge"_. _Measurements_: _"Tabs are divided into equal sections ... The divider is included in the height, placed inside the container."_
- **Measurements table:** the container is 48dp tall with a label only and 64dp with an icon and a label; the icon 24dp; the divider 1dp; the primary indicator 3dp tall and the secondary 2dp; the indicator's shape `3, 3, 0, 0` and its minimum length 24dp; 8dp between an inline icon and the label; 4dp between an inline label and the badge; a badge overlaps a stacked icon by 6dp. _"Primary tab active indicators are inset 2dp on each side, have a fully rounded corner radius, and a minimum length of 24dp."_
- **Figure `specs-7`:** a primary tab with an icon stacks it above the label in a 64dp container. A secondary tab with an icon places it before the label in a 48dp container. The secondary indicator spans its tab's whole section. Each active tab is marked _16_ at the trailing end of its content, which is the tab's inline padding. **Figure `specs-8`:** the primary indicator under _Flights_ and its badge spans both, and under _All_ it is 24dp.
- **Label:** _"Tab labels appear in a single row. Labels can use a second line if needed, with truncated text. Alternatively, scrollable tabs can allow room for longer titles."_ Scrollable tabs: _"The width of each tab is defined by the length of its text label"_, and the first visible tab _"should be offset by 52dp"_ from the leading edge, which is a _Do_.
- **Behaviour:** fixed tabs show every tab at once. Scrollable tabs scroll along the row when they don't fit. A swipe in the content and tabs that scroll off with the page are layouts of the page.
- **Accessibility, _Keyboard navigation_:** _"Arrow — Focus lands on the next available navigation destination"_, _"Space / Enter — Activates the focused navigation destination"_. _Initial focus_: _"Don't use Space/Enter for navigating tabs. Space/Enter is only used for completing actions."_ _Scrollable_: _"It's **not recommended** to loop a tab set where it scrolls infinitely"_, which `RD-111` read as being about a set that scrolls round, not about the arrows.
- **No disabled state.** Neither set has a disabled token, and the page draws no disabled tab.

### The store

- **Both sets are current.** Each has two deprecated tokens, `divider.height` and `divider.color`, whose message is _"Use standalone divider component instead of nested tokens."_ `md.comp.divider.color` is `md.sys.color.outline-variant`, which is the colour role that figures `specs-2` and `specs-5` name for the divider, and `md.comp.divider.thickness` is 1dp.
- **`active-indicator.shape`** of the primary set is 3dp on the top corners and 0 on the bottom ones. The secondary set has no indicator shape.
- **The focus indicator** is `md.sys.state.focus-indicator.thickness` in `md.sys.color.secondary`, with `focus.indicator.outline.offset` at `md.sys.state.focus-indicator.inner-offset`, −3dp: inside the tab. The tab's `container.shape` is `md.sys.shape.corner.none`.
- **No motion token** names a tab. `mx-navigation-item` moves its indicator on `motion-effects`' `expressive.fast-spatial` and its duration.

### The board

- **Get started's code tabs** (steps 1 and 5) are primary tabs as wide as their labels, starting at the card's leading padding, on the card header's own surface colour, with the selected label in primary and a rounded indicator under it. The code block below them is the panel, with its own copy button.
- **A component's page's section bar** (_Playground_, _Colours, sizes and shapes_, _Tokens_, _Accessibility_) is the same: primary, as wide as each label, a divider across the whole width, on the page's colour.
- **The States board** draws the code tab and the page tab with a rectangular state layer and a rectangular focus ring outside the tab, 3px in secondary with a 2px offset.

### The code

- **`mx-navigation-item`** is a native container whose `<a class="host" part="impl">` holds the slots `icon`, the default one and `badge`. `selected` gives the anchor `aria-current="page"` through `setOwnARIA`, so a host `aria-current` stands. The item never changes `selected` itself.
- **`mx-connected-button-group`** is the pattern for a parent that holds its items and roves over them: `useRovingTabindex` with `isItem`, `getCurrent` and `applyTabStop`, applied only to members that the group holds; its selection is the page's `value`, and it tells the controller when `value` changes.
- **`useARIA`** mirrors a host's `aria-*` to a target, and `useARIAReferences` gives the target the elements of the host's `ariaLabelledByElements` and `ariaDescribedByElements`.

## What `RD-110` asks of this unit

The landing design plan lists what W4 owes the site:

- **A tab list whose tabs show panels, with manual activation:** met by `mx-tabs` (`RD-160` properties 1, 4 and 6). The panel follows its tab's `selected`, and the arrows only move focus.
- **Tabs that are links to a fragment, which the page selects as `mx-navigation-item` is selected, so the section bar can mark the section in view:** met by `mx-link-tabs` and `mx-link-tab`, with `selected` and `aria-current` as on `mx-navigation-item` (property 3). A link to a section of the same page isn't the current page: the documentation tells the page to set `aria-current="true"` on such a tab's host, which then stands.
- **Watching the scroll is the site's:** met. A scrollable bar brings the item that the page selects into view (property 9), so the site only sets `selected`.
- **Whether link tabs are an attribute or a second element:** a second element, and a second container (`RD-160` _Why_).
- **F4's third fix, the tab's focus ring follows its own shape:** met. The tab's shape is `corner.none`, so its ring is a rectangle drawn 3dp inside the tab, as the tokens give it. The board draws it outside the tab. The tokens govern, and the owner judges it in V1 and V5.
- **What the board needs beyond the page:** `--md-tabs-container-color`, for the code card's header (property 1).

## The elements

| Element | Entry | Category | Shadow tree | Surface |
| --- | --- | --- | --- | --- |
| `mx-tabs` | `tabs/tabs` | Host box, no role | `<div part="bar" role="tablist">` holding the default slot, then `<slot name="panel">` | `variant`, `layout`, `--md-tabs-container-color`, part `bar`, slots default and `panel` |
| `mx-link-tabs` | `tabs/link-tabs` | Host box, role `navigation` | `<div part="bar">` holding the default slot | `variant`, `layout`, `--md-tabs-container-color`, part `bar`, default slot |
| `mx-tab` | `tabs/tab` | Native container | `<button type="button" role="tab" class="host" part="impl">` holding the indicator, the slots `icon`, default and `badge` | `selected`, part `impl`, slots `icon`, default, `badge` |
| `mx-link-tab` | `tabs/link-tab` | Native container | `<a class="host" part="impl">`, as `mx-tab`'s button | `selected`, `href`, `target`, part `impl`, slots `icon`, default, `badge` |
| `mx-tab-panel` | `tabs/tab-panel` | Host box, role `tabpanel` | the default slot | default slot |

Each is typed in `react.ts`. A page writes:

```html
<mx-tabs id="tabs" aria-label="Package manager">
  <mx-tab selected>npm</mx-tab>
  <mx-tab>pnpm</mx-tab>
  <mx-tab-panel slot="panel"><pre tabindex="0">npm add …</pre></mx-tab-panel>
  <mx-tab-panel slot="panel"><pre tabindex="0">pnpm add …</pre></mx-tab-panel>
</mx-tabs>
<script>
  tabs.addEventListener('click', (event) => {
    const tab = event.target.closest('mx-tab');
    if (tab) {
      for (const each of tabs.querySelectorAll(':scope > mx-tab')) {
        each.selected = each === tab;
      }
    }
  });
</script>

<mx-link-tabs layout="scrollable" aria-label="Sections">
  <mx-link-tab href="#playground" aria-current="true" selected
    >Playground</mx-link-tab
  >
  <mx-link-tab href="#tokens">Tokens</mx-link-tab>
</mx-link-tabs>
```

**Shared code** follows `RD-129`: a core that gives each container its shadow root and one that takes its bar and slots, shared by the two containers; the same for the two tabs. The parent's link with its items and panels is `CONTRIBUTING.md`'s _Parent and child components_: the container joins its own items, gives each its variant and layout as custom states or through its accessor, applies the tab stop through it, and pairs each `mx-tab` with an `mx-tab-panel`. How the tabs learn the variant and layout is the implementer's, within those rules.

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.primary-navigation-tab` | `container.color`, `.height`, `.shape`, `.elevation` (level 0: no shadow); `with-icon-and-label-text.container.height`; `with-label-text.label-text.*`; the label's and the icon's colours, `active.` and `inactive.`, at rest, `hover.`, `focus.` and `pressed.`; `with-icon.icon.size`; `active.` and `inactive.` `hover.`, `focus.` and `pressed.state-layer.color` and `.opacity`; `active-indicator.color`, `.height`, `.shape`; `focus.indicator.color`, `.thickness`, `.outline.offset` | `divider.color`, `divider.height` (deprecated) |
| `md.comp.secondary-navigation-tab` | `container.color`, `.height`, `.shape`, `.elevation`; `label-text.*`; `active.` and `inactive.label-text.color`, and `hover.`, `focus.`, `pressed.label-text.color`; `with-icon.active.`, `.inactive.`, `.hover.`, `.focus.`, `.pressed.icon.color`, `with-icon.icon.size`; `hover.`, `focus.`, `pressed.state-layer.color` and `.opacity`; `active-indicator.color`, `.height`; `focus.indicator.*` | `container.shadow-color` (no shadow at level 0); `divider.color`, `divider.height` (deprecated) |
| `md.comp.divider` | `color`, `thickness` | — |
| `motion-effects` | `expressive.fast-spatial` and its duration, as `mx-navigation-item` | — |

**Literals,** each with `source`, `reviewed` and `reason` in its row, citing `https://m3.material.io/components/tabs/specs`:

- the tab's inline padding, 16px (figure `specs-7`'s _16_ at each active tab's content);
- the primary indicator's inset, 2px at each end, and its minimum length, 24px (_Measurements_, its sentence and the table's _Active indicator minimum length_ row);
- 8px between an inline icon and the label, 4px between an inline label and the badge, and the badge's 6px overlap of a stacked icon (the table's rows of those names).

## The probe that comes first

**P-1,** committed as `probes/tabs-platform.browser.test.ts.txt` with its output in `checks/tabs-platform.txt`, in Chromium, Firefox and WebKit, before any element is written. It reads, with plain custom elements that stand for the five:

1. A `<button role="tab">` in the shadow tree of a `display: contents` host, slotted into a `<div role="tablist">` in another element's shadow tree. Chromium's tree has the `tab` under the `tablist`, named by the button's content. axe reports no `aria-required-children` and no `aria-required-parent` violation in each engine.
2. The button's `ariaControlsElements` set to a light-tree child of the container that has the role `tabpanel` through its internals. The getter returns it in each engine, and Chromium's tree has the relation.
3. The panel's `ElementInternals.ariaLabelledByElements` set to the tab's host. The getter returns it in each engine, and Chromium's tree names the panel by the tab's label.
4. Four such tabs, whose buttons are flex items with `flex: 1 1 0` under `display: contents` hosts, in an 800px bar: each button is 200px wide in each engine, with a short and with a long label.

The implementer stops on a failure (_Stopping boundary_), and the architect amends `RD-160` property 4 or 7.

## Required properties and their witnesses

Every spec row compares rendered values with tproc's, as the `test-visual-contract` skill says, or with a literal that cites the official page. Rows name no engine, except the accessibility tree rows, which read Chromium's tree because it is the only one a row can read, as `repo:RD-99`'s P11 does. Each such property is also held by a row on its mechanism in every engine.

| # | Property (`RD-160`) | Witness |
| --- | --- | --- |
| T1 | **Surface** (1). Each element is defined by its entry, with the attributes, slots, parts and CSS property that property 1 lists, and no other. | The manifest and the entries' node suites list the five elements and their surface. |
| T2 | **The tab list** (2, 4, 5). The part `bar` has the role `tablist`, named by a host `aria-label`, and by a host `aria-labelledby` that references a heading of the page. Each tab's button has the role `tab`, its name from the label, and `aria-selected`. Each panel has the role `tabpanel` and is named by its tab. Each tab's button controls its panel. | In Chromium's tree, roles, names, selected states and the controls relation. In each engine, a mechanism row: the button's `role` and `aria-selected`, its `ariaControlsElements` and the bar's role. axe reports no violation, with each panel shown in turn. |
| T3 | **Link tabs** (2, 3, 5). The host is a `navigation` landmark that a host `aria-label` names. Each anchor is a link to its `href`, with `target`. The selected one has `aria-current="page"`, and a host `aria-current="true"` gives it `"true"`. Enter follows the link and fires one `click`; Space doesn't follow it. | Browser rows with real keys: the location's fragment after Enter, and none after Space. In Chromium's tree, the landmark's role and name and the links' current state. |
| T4 | **Selection is the page's** (3). A click, Enter or Space on an unselected `mx-tab` fires one `click` at the host's listeners, and changes no tab's `selected`, no `aria-selected` and no panel. Setting `selected` on another tab and removing it from the former moves `aria-selected` and the shown panel. A click on an `mx-link-tab` changes no `selected`. | Browser rows with real input. It fails if a tab or a container changes `selected`. |
| T5 | **Panels** (4). With three tabs and three panels, only the selected tab's panel has a box and is in the tree. With three tabs and two panels, the third tab controls nothing. With two tabs and three panels, the third panel is never rendered. Reordering, adding and removing tabs or panels pairs them again by order. A panel takes no tab stop, and Tab from the selected tab reaches a panel whose page gave it `tabindex="0"`. | Browser rows on each panel's box and the buttons' `ariaControlsElements`, and Chromium's tree. |
| T6 | **Keys** (6). One tab stop per container, the selected item while focus is outside. ArrowRight and ArrowLeft move focus and wrap, mirrored in right-to-left text; Home and End reach the ends; a tab with `hidden` is skipped. Focus that moves changes no `selected`. Tab leaves the set. The same for `mx-link-tabs` (531-Q1, answered (a)). | Browser rows with real keys, as `useRovingTabindex`'s rows are, in both directions. It fails if selection follows focus, or if the tab stop stays on the last focused tab. **The rows of `mx-link-tabs` wait for 531-Q1.** |
| T7 | **Primary drawing** (7). With a label only, the tab is `container.height` tall; with an icon and a label, `with-icon-and-label-text.container.height`, the icon above the label. The label's type and colour and the icon's size and colour are the set's, selected and not. The indicator is `active-indicator.height` tall at the bar's bottom, in its colour, with `active-indicator.shape`'s top corners, as wide as the content less 2px at each end and at least 24px, and centred on it. The divider is `md.comp.divider.thickness` in `md.comp.divider.color`, across the whole bar, inside its height, under the indicator. The bar is `container.color`, with no `box-shadow`. | A spec row per configuration, with a long and a one-letter label, LTR and RTL. It fails with the indicator as wide as the tab, or without its minimum. |
| T8 | **Secondary drawing** (7). The icon precedes the label, 8px apart, in a `container.height` tab. The indicator is `active-indicator.height` tall and as wide as the tab. Colours are the set's. | A spec row per configuration, LTR and RTL. |
| T9 | **States** (7). Hovered with real pointer input and pressed with the pointer commands, selected and not: the state layer's colour and opacity are the set's, over the whole tab, and the label and icon take the state's colours. Focused with Tab: the focus indicator has the set's thickness, colour and offset, inside the tab, rectangular. Focused by a click: no indicator. | A spec row per state and variant. |
| T10 | **Badges** (7). On a primary tab with an icon, the badge's bottom leading corner overlaps the icon's top trailing corner by 6px. Otherwise it is 4px after the label. The tab's name reads the badge after the label. | A spec row per placement, LTR and RTL; Chromium's tree for the name. |
| T11 | **Layouts** (7). Fixed: four tabs in an 800px bar are 200px each, and a label too long for its tab takes two lines and ends with an ellipsis. Scrollable: each tab is its content plus 16px at each end, labels take one line, the bar scrolls along its inline axis when the tabs are wider and draws no scrollbar, and the first tab starts at the bar's leading edge. | Spec rows per layout, LTR and RTL. It fails with a scrollbar that takes block size. |
| T12 | **Indicator motion** (8). After the page moves `selected`, the new indicator's position and width, sampled during the motion, lie between the former's and the new one's, and the motion takes `expressive.fast-spatial`'s duration. Under reduced motion it takes none. The first selection draws in place. | Browser rows with the motion paused at a sampled time, and with the preference emulated, as the reduced-motion suites do. It fails with a script animation that the multiplier doesn't reach. |
| T13 | **Scroll into view** (9). In a scrollable bar 300px wide whose fifth tab is out of view, selecting it scrolls the bar until the tab is wholly in view, and the window's and an outer scroll container's scroll positions don't change. | A browser row, LTR and RTL. It fails with `scrollIntoView` that scrolls the page. |
| T14 | **Forced colors** (10). The selected indicator and the divider are drawn in system colours, and the focus indicator is drawn. | A row under forced colors through the existing emulation command, on the indicator's and the divider's computed colours, which aren't transparent. |
| T15 | **Container colour** (1). `--md-tabs-container-color` on a container colours its bar. | A spec row. |
| T16 | **Items' ARIA** (5). A host `aria-label` names a tab that shows only an icon, on both kinds. | Browser rows on the native element, and Chromium's tree. |
| T17 | **Parent and child** (2, 6). A tab moved from one `mx-tabs` to another in one task takes the second's variant, layout and tab stop, and a panel moved with it pairs by the second's order. A tab that leaves a container keeps no state of it. | Rows in `parent-child.browser.test.ts` and `parent-child-sequences.browser.test.ts`, as those suites hold the other parents. |

**Witnesses for the implementer's report, in Chromium:**

- `aria-controls` not set: T2's controls row fails;
- the tab sets its own `selected` on a click: T4 fails;
- `onKeyFocus` selecting the focused tab: T6 fails;
- the indicator moved with `element.animate()`: T12's reduced-motion row fails;
- the bar brought into view with `scrollIntoView()` with no other option: T13 fails;
- the indicator as a background with no forced-colors rule: T14 fails;
- the primary indicator as wide as the tab: T7 fails.

## Visual rows

`tests/tabs/tabs.visual.browser.test.ts`, which adds baselines and changes none. The pull request opens with `record-baselines` once the rows are in.

- **V1:** primary fixed tabs, 412px wide, four tabs with icons and labels, the second selected, the first with a large badge, as figure `specs-7`'s first row.
- **V2:** primary fixed tabs of labels only, 600px wide, with secondary fixed tabs below them, as _Placement_ draws them.
- **V3:** secondary fixed tabs with inline icons, one with a badge.
- **V4:** scrollable primary `mx-tabs` on `surface-container`, with a panel holding a code sample, as the board's Get started step 1.
- **V5:** scrollable primary `mx-link-tabs`, the second of four selected, with a divider across 1000px, as the board's section bar, focused with Tab.
- **V6:** V1 and V5 with `dir="rtl"`.
- **V7 and V8:** V2 and V5 in forced colors, through the existing emulation command.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The tab sets' and the divider's packages registered from their `styles/*/tokens.ts` |
| spec | `tests/tabs/tabs.spec.browser.test.ts`, `link-tabs.spec.browser.test.ts` | T7 to T11, T15 |
| browser | `tests/tabs/tabs.browser.test.ts`, `link-tabs.browser.test.ts`, `tabs-reduced-motion.browser.test.ts` | T2 to T6, T12 to T14, T16 |
| visual | `tests/tabs/tabs.visual.browser.test.ts` | V1 to V8 |
| suites that list elements | `tests/axe.browser.test.ts`, `parent-child*.test.ts`, `link-form-parity.ts` for `mx-link-tab` beside `mx-tab`, `press-target`, `preflight-restore`, `private-properties`, `custom-states-collected`, `core/hidden.browser.test.ts`, `reduced-motion*.test.ts`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The five elements, as each suite lists the others (T1, T17) |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

**`src/tabs/tabs.mdx`** and **`tabs.stories.tsx`,** one page for both sets, as Material's one page:

- the two sets, and when each serves: tabs that show panels, and tabs that lead to destinations;
- selecting a tab in a `click` handler, since the page owns `selected`, with the snippet above;
- the panels in the slot `panel`, paired by order, and `tabindex="0"` on a panel that holds nothing that takes focus;
- link tabs for sections of one page, with `aria-current="true"` on the tab's host, and the page's own watch of the scroll that sets `selected`;
- `variant`, with secondary tabs below primary ones; `layout`, and the 52dp offset as padding on the part `bar`;
- `aria-label` on the container, and on a tab that shows only an icon;
- `--md-tabs-container-color`;
- what isn't built: disabled and vertical tabs, a swipe in the content, scroll buttons, tabs that hide on scroll.

## Work

1. **P-1** ([above](#the-probe-that-comes-first)), committed with its output. Stop on a failure.
2. `src/tabs/`: the five elements, their templates, the two shared cores, and `styles/` with `tokens.ts` and the sheets for the bar and the tab.
3. `files.json`, `package.json`'s exports through the usual build, and `react.ts`.
4. The rows above.
5. The visual rows, and `record-baselines` on the pull request.
6. The documentation pages.
7. A report in this directory, `tabs-report.md`: P-1's readings, the witnesses' failing rows, the size reading, and `verify`'s state on the head.
8. `RD-160`'s status sentence once the pull request has its number.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for each of the five entries and `complete`, by composition (`CONTRIBUTING.md` §15).

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- P-1 fails in an engine;
- a row needs an engine condition, other than the Chromium tree rows and a forced-colors row in WebKit, which Playwright doesn't emulate there;
- the indicator's motion can't be drawn in CSS from the former item's place, or needs the parent to write a style on a child;
- the bar can't bring a tab into view without moving another scroll container;
- a panel can't be removed from the accessibility tree while its tab isn't selected without a write on the page's element;
- the forced-colors indicator needs a decision that `repo:RF-133` (#240) reserves for the package;
- `RD-159` changes on #703 in a way that moves either tab out of the native container category.

## Not read

- The page's videos, and the dark passes and Home of the board. Home's code card is the same part as Get started's.
- Other libraries' tabs. `RD-160`'s rejection of panels that the page links rests on `CONTRIBUTING.md`, not on them.
- Firefox's and WebKit's accessibility trees, which P-1 reads only through the reflection getters and axe.

## The host's name in the tree

**Ruled 2026-12-11 by the architect, on `material-x/tabs-1` at `0f1f69614` (#713's head),** on the coordinator's task, from the [report](tabs-report.md#for-the-architect)'s proposal of a finding: keep a host's name out of the tree once it has reached the native element. **No finding is registered, and `RD-160` isn't amended. One line of `axe.browser.test.ts` changes on #713 before its review.**

**What was read,** in Chromium, with a probe on #713's head ([probe](probes/host-name.browser.test.ts.txt), [reading](checks/host-name.txt)). Each host has the attribute in the second column:

| Element, and its container | Host attribute | The host's node | The native element's node | axe |
| --- | --- | --- | --- | --- |
| `mx-tabs` | `aria-label` | `generic`, named | `tablist`, named | nothing |
| `mx-tab` in `mx-tabs`, icon only | `aria-label` | `generic`, named | `tab`, named | `aria-required-children` on the bar |
| `mx-tab` in `mx-tabs` | `aria-description` | `generic` | `tab` | `aria-required-children` on the bar |
| `mx-tab` in `mx-tabs` | none | `generic`, unnamed | `tab` | nothing |
| `mx-link-tabs` | `aria-label` | `navigation`, named: the host is the landmark | none | nothing |
| `mx-link-tab` in `mx-link-tabs`, icon only | `aria-label` | `generic`, named | `link`, named | nothing |
| `mx-button`, `mx-icon-button` | `aria-label` | `generic`, named | `button`, named | nothing |
| `mx-navigation-item` in `mx-navigation-bar` | `aria-label` | `generic`, named | `link`, named | nothing |
| `mx-list-button-item` in `mx-list` | `aria-label` | `listitem`, named | `button`, named | nothing |

**The named host node isn't new, and `repo:RF-94` (#148) owns it.** `RF-94`'s `FV-F2` is this node: `useARIA` copies the host's `aria-*` to the native element and leaves them on the host, and every element that calls it has a second node with the name. Its note of 2026-11-23 read the same rows for the buttons, the FAB, the text fields and the list items. Its required property is that a host's `aria-*` reaches the accessibility tree on the control only. `mx-tab` and `mx-link-tab` call `useARIA` as the other native containers do, and `mx-tabs` calls it for its bar, so the three elements join the elements that `RF-94`'s repair covers, as `mx-slider` did by `RD-55`'s answer. `RF-94`'s contract doesn't change, so #148 isn't amended. `mx-link-tabs` has no second node, because its host has the role and nothing is copied.

**The axe violation is specific to `mx-tab`.** It is the only native container whose host is a child of a role that requires owned elements: the tab list requires tabs. axe reports the bar when the host has `aria-label` or `aria-description`, the two attributes read, and doesn't when the host has none. A menu item, an option and a list item have their role on the host, and a navigation item's container is a landmark, which requires no children. In every row, Chromium's tree has each tab, named, inside the tab list.

**`RD-160` property 5 holds.** The label names the tab list on `mx-tabs`, the landmark on `mx-link-tabs`, and the tab on an icon-only tab, which is what the property requires. The second node comes from the copy that the property names as the other native containers', and is `RF-94`'s defect, not `RD-160`'s.

**The axe line is accepted for #713, with `RF-94` as its owner.** `axe.browser.test.ts` lists a violation with the address of the record entry that owns it, and that line is removed by the repair. The violation goes away when `RF-94` is repaired and not when `RD-160` changes. So on #713, the line for the row _icon only, named by aria-label_ has `owner: 'repo:RF-94'` in place of `'repo:RD-160 property 5'`, and its comment stays. With that change, the line doesn't block #713's acceptance.

**The unnamed `generic` of a tab's host** has no name, no attribute and no axe report, and the navigation item's host has the same node. It is outside the proposal, and no action is taken here.
