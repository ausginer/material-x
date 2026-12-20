# The navigation components — architect's report

**Written 2026-12-03 by the architect, on `material-x/navigation-1` from `origin/main` at `67ec4a685`,** on the coordinator's task for #481, a child of #420. The owner directed the epic (nav-Q1 (a), nav-Q2 (a), relayed by the coordinator). This is a report, not a plan: it says what the members share, proposes the units and their order, and asks the owner four questions. It mints no decision and registers no issue. The plan for the first unit follows the owner's answers, on this branch, and shares its pull request with that unit.

**Answered 2026-12-03:** the owner took (a) for 481-Q1 to 481-Q4 and 481-Q5, which asked for N1 and N2 to be planned, as recorded on #481. N1 is planned on `material-x/badge-1` as `repo:RD-98`. N2 is planned in [`navigation-bar-plan.md`](navigation-bar-plan.md) as [`repo:RD-99`](../decisions/RD-99.md). Under 481-Q1 (a), the bar and the rail share `NavigationCore` and one item element, as that plan says. The report below is as written before the answers.

**Dated 2026-12-04 by the architect:** N3 is planned in [`navigation-rail-plan.md`](../navigation-rail-1/navigation-rail-plan.md) as [`repo:RD-105`](../decisions/RD-105.md), on `material-x/navigation-rail-1`, for #521. It takes Tab without arrows for the rail, which [Selection and keyboard](#selection-and-keyboard) left to its plan.

**Dated 2026-12-04 by the architect, on `core/roving-focus-1`:** N5 is planned in [`roving-focus-plan.md`](../roving-focus-1/roving-focus-plan.md) as [`repo:RD-111`](../decisions/RD-111.md). The plan doesn't keep two of this report's sentences. _"Material advises against looping"_, under _Selection and keyboard_, took the tabs page's sentence about a set that scrolls round to be about arrow keys, and `RD-111` keeps wrapping. N5's _"The connected button group's behaviour doesn't change"_ has one exception, which `RD-111` property 7 states.

**Dated 2026-12-20 by the architect, on `material-x/toolbars-1`:** N7 is planned in [`toolbars-plan.md`](../toolbars-1/toolbars-plan.md) as [`repo:RD-198`](../decisions/RD-198.md) and [`repo:RD-199`](../decisions/RD-199.md), for #882. It keeps the toolbar's colours from reaching its buttons by context, which _Tokens_ below proposed, because `repo:RD-126` dropped context: they reach them through inherited custom properties. Hiding on scroll is its Q1, which the owner answered (a) the same day: a later unit plans it for the toolbars and the flexible app bars together.

## The answer in short

- **The navigation bar and the navigation rail share one item:** an icon that fills when selected, a label, a pill-shaped active indicator, a badge on the icon, and a destination. The bar already uses both of the item's layouts, vertical and horizontal, so **the bar's unit builds the shared item, and the rail reuses it.** No unit with no element of its own comes first.
- **Two other shared pieces come before the members that need them.** First, a badge element, a member of #420 that the bar, the rail and tabs all place on their icons. Second, roving focus that doesn't select on focus, which tabs and toolbars need, and `useRovingTabindex` doesn't give.
- **Tabs and toolbars share little with the bar and rail.** Tabs have their own underline indicator and a tablist model. Toolbars hold other components, buttons and icon buttons above all, and recolour them, as the connected button group does.
- **The app bars beyond `mx-top-app-bar`'s small one** are the medium flexible, large flexible and search app bars, and the small bar's subtitle and centred headline. The medium and large app bars, and the bottom app bar, are no longer recommended.
- **Sheets don't belong in this epic.** They stay #420's members, beside dialogs ([below](#sheets)).
- **Order:** the badge, the navigation bar, the rail (collapsed, then expanded), the modal expanded rail, roving focus, tabs, toolbars, then the app bars. The search app bar waits for Search.

## Inputs

- #481, #420 and #54. The landing plan's component table ([`landing-plan.md`](../landing-1/landing-plan.md)), and the top app bar's plan ([`top-app-bar-plan.md`](../top-app-bar-1/top-app-bar-plan.md)).
- Pages from the spec copy at release `2026-11-19_06-20-01`, read with the `use-m3-spec` skill: `components/navigation-bar`, `navigation-rail`, `toolbars`, `tabs` and `app-bars`, with `bottom-sheets` and `side-sheets` for what they are for, and `foundations/layout/breakpoints`. A spec row cites the official page.
- The store's sets for these components, read with the `use-tokens-db` skill ([below](#tokens)).
- In `packages/core` and `packages/material-x` at `67ec4a685`:
  - `controllers/useRovingTabindex.ts`;
  - `top-app-bar/`;
  - `button-group/`;
  - `list/`;
  - `menu/menu.ts`;
  - `core/styles/`.

## What the members share

### The item: icon, label, active indicator

The navigation bar's and rail's items have the same anatomy. Each has a container, an icon, a label, an active indicator, and an optional small or large badge (_Specs_, _Anatomy_, on both pages).

- **Selection fills the icon, and the indicator expands from the icon's centre,** on one axis (bar: _Guidelines_, _Selection_; rail: _Behavior_, _Selection_).
  - A selected item has a filled icon and a bold label. An unselected one has an outlined icon and a medium label.
  - The page swaps two glyphs, or one variable-font axis. So the item takes the icon from the page, in one or two slots, and the item's plan decides how.
- **Two layouts, one shape.**
  - **Vertical:** the icon above the label, with a 56×32 indicator.
  - **Horizontal:** the icon beside the label, with an indicator that hugs both and has 16px of leading and trailing space. It is 40px tall in the bar and 56px tall in the rail.
  - The bar uses vertical items in compact windows and horizontal ones in medium windows: _"In compact windows, navigation bars use vertical items. In medium windows, navigation bars should use horizontal items."_ (_Specs_, _Configurations_).
  - The collapsed rail uses vertical items, and the expanded rail horizontal ones.
- **The target spans the container's width.** In the bar, items share the width equally. In the rail, the target spans the rail's full width (_States_; _Accessibility_).
- **Tabs have neither the pill nor the icon swap.**
  - The primary tabs' indicator is a 3px underline, inset 2px, at least 24px long, with corners 3, 3, 0, 0. The secondary tabs' is a 2px line.
  - A selected tab changes the colour of its label and icon.
  - So the tabs' indicator is their own, and so is its motion between tabs.

### Badges

The bar, the rail and both tab variants place an optional badge on an item:

- small for an update and large for a count, upper right of the icon, overlapping it;
- next to the label in the expanded rail;
- at most four characters in tabs.

`md.comp.badge` gives a 6px small badge, and a 16px large one with its type and colours. material-x has no badge. Badges are #420's member, and the [first unit](#units-and-order) here (481-Q4).

### Adaptive switching by window size

- **The pages give the choice by window size class** (`foundations/layout/breakpoints`: compact under 600, medium 600–839, expanded 840–1199, large 1200–1599, extra-large 1600 and over):
  - **compact:** a navigation bar or a modal rail (bar: _Adaptive design_, _Resizing_). The rail's _Usage_ says _"Compact windows should always use a navigation bar"_;
  - **medium:** a bar with horizontal items, or a rail;
  - **expanded and wider:** a rail. _"Don’t use navigation bars for desktop layouts."_
- _"Never use the navigation rail and navigation bar simultaneously"_ (rail: _Adaptive design_).
- **Material leaves the switch to the product:** each class allows two choices, by the number of destinations and the space.
- **So material-x states no breakpoint of its own.** A page switches between the bar and the rail with its own media or container query, and the components follow the layout they're given. Whether the bar and the rail are one element or two is 481-Q1.

### Selection and keyboard

- **The navigation bar and rail are a page's main destinations.**
  - **Keyboard:** the bar lists Tab to move between items and Space or Enter to select. The rail lists _"Tab / Arrows"_.
  - **Initial focus:** the first item, or the rail's menu button or FAB.
  - **The pages state no role.**
  - **So the container is a navigation landmark.** Each item is a link with `href` when it has one, and a button otherwise. The selected destination is controlled by the page and exposed as `aria-current="page"`.
  - **Each item is a tab stop,** which is what the pages ask for, so the bar and rail need no roving focus. Arrows in the rail are an addition that its plan may weigh.
- **Tabs move focus with the arrows, and select with Space or Enter.**
  - The page's _Keyboard navigation_ table says that Arrow moves focus to the next destination and Space or Enter activates it, and its _Initial focus_ says: _"Don't use Space/Enter for navigating tabs."_
  - That is the tablist pattern with manual activation: one tab stop for the set, `tab` and `tabpanel` roles, and `aria-selected`. Material advises against looping.
- **Toolbars move with Tab or the arrows,** carry the `toolbar` role on the web (_Accessibility_, _Labeling elements_), and start at the first interactive element. Their items are buttons, icon buttons, button groups and text fields, and none of them is selected by focus.
- **What material-x has:** `useRovingTabindex` (`packages/core/src/controllers/useRovingTabindex.ts`). It handles arrows, Home and End, RTL and disabled or hidden items.
  - It is a radio group's model: focusing an unchecked item emits `input` and `change`, so selection follows focus.
  - It takes only items that are `Checkable`, `Valuable` and `Disableable`.
  - The connected button group is its only user.
- **It fits neither tabs nor toolbars as it stands.**
  - Tabs need it without selection on focus, which Material's manual activation asks for.
  - A toolbar needs it over items that aren't checkable at all.
  - Both are one change to core: roving focus that selection can follow or not, over items that only need to take focus. That is the roving-focus unit, [N5](#units-and-order).

### Tokens

| Member | Sets |
| --- | --- |
| Navigation bar | `md.comp.nav-bar`, `.item.vertical`, `.item.horizontal`. `md.comp.navigation-bar` is the baseline. |
| Navigation rail | `md.comp.nav-rail`, `.collapsed`, `.expanded`, `.item`, `.item.vertical`, `.item.horizontal`. `md.comp.navigation-rail` is the baseline. |
| Tabs | `md.comp.primary-navigation-tab`, `md.comp.secondary-navigation-tab` |
| Toolbars | `md.comp.toolbar.docked`, `.floating`, `.floating.fab`, `.standard`, `.vibrant`. `md.comp.bottom-app-bar` is the baseline. |
| App bars | `md.comp.app-bar`, `.small`, `.medium-flexible`, `.large-flexible`. `.medium` and `.large` are the baseline, and every `md.comp.top-app-bar.*` set is deprecated. Search: `md.comp.search-bar`, `md.comp.search-view`. |
| Badge | `md.comp.badge` |

- **The bar's and the rail's item sets have the same names, with different values.** The horizontal indicator is 40px tall in the bar and 56px in the rail, and the vertical one is 56×32 in both. So the item's token packages are built once over a set prefix, `nav-bar.item` or `nav-rail.item`, and the container passes the prefix to its items, as the button group passes its size.
- **Toolbar colour sets restyle hosted buttons:** `toolbar.standard` and `.vibrant` give selected and unselected buttons' container, icon, label and state-layer colours. A toolbar passes them to its buttons the way the connected group passes `color`.

### What material-x already has that fits

| Piece | Where | Fits |
| --- | --- | --- |
| `useRovingTabindex` | `core/src/controllers/` | Tabs and toolbars once [N5](#units-and-order) generalises it. The bar and rail don't need it. |
| Button, icon button, button group, connected button group, FAB | `button/`, `button-group/`, `fab/` | What toolbars hold. The FAB is also the rail's FAB slot. Toolbar colours reach them by context, as the group's size and colour do. |
| `mx-top-app-bar` | `top-app-bar/` | The small app bar, with a leading slot, a headline and trailing actions, and the `scrolled` state from an `IntersectionObserver` that `repo:RD-54` decided. The flexible app bars' compress on scroll, and hiding toolbars on scroll, read the same scroll position. |
| Context | `core/utils/useContext.ts` | A container passing its layout, set prefix and colours to its items. |
| Elevation, focus, press-target and ripple styles | `core/styles/`, `core/animations/ripple/` | Every item's state layer and focus ring. The floating toolbar's and the modal rail's elevation. |
| List | `list/` | Not the item. A list item's anatomy, with its leading and supporting text, isn't a navigation item's. The expanded rail's items are horizontal navigation items. |
| Menu's popover | `menu/menu.ts` | Not the modal rail. A modal surface needs a scrim, an inert page and Escape, which a native `<dialog>` opened modally gives. Nothing in material-x does that yet: dialogs are #420's. |

## App bars beyond the top app bar

`app-bars` (_Overview_) lists four variants: the **search app bar, small, medium flexible and large flexible**. It renames _top app bar_ to _app bar_, and says that the **medium and large app bars are no longer recommended**. The copy leaves them out as baseline.

- **Small** is `mx-top-app-bar`. Its plan put off the subtitle, the centred headline and the search bar. The page adds an image in place of the headline.
- **Medium flexible and large flexible:**
  - a headline in `headline-medium` and `display-small`, which may wrap to two lines;
  - an optional subtitle, with heights of 136px and 152px when it is present;
  - they compress into the small bar as the page scrolls, and stay small until it is back at its start;
  - they may also hide as the page scrolls down.
- **Search app bar:** a search bar in the app bar that opens the search view. It depends on Search, a member of #420 with its own sets.
- **The bottom app bar** _"is no longer recommended and should be replaced with the docked toolbar"_ (`toolbars`, _M3 Expressive update_). The copy leaves it out as baseline. This report proposes none (481-Q3).

## Units and order

The tier uses `findings.md`'s scale for what a consumer lacks until the unit lands. Each unit is a new public element, or new public surface of core, so each is tier A. The sizes are the queue's.

| # | Unit | Size | Tier | Needs | Notes |
| --- | --- | --- | --- | --- | --- |
| N1 | **Badge**, small and large, placed by a host on an icon or beside a label | small | A | — | #420's member, brought forward (481-Q4) |
| N2 | **Navigation bar,** with the shared navigation item in both layouts | large | A | N1 | The item's icon swap, indicator and its motion, label, badge, link or button, `aria-current`. The layout follows the bar's width or an attribute, by its plan |
| N3 | **Navigation rail, collapsed and standard expanded** | large | A | N2 | Menu button that toggles expanded, FAB that extends, horizontal items across the width, the transition between the two |
| N4 | **Modal expanded rail** | medium | A | N3 | Native modal `<dialog>`, scrim, Escape, focus return. It opens from the app bar's menu icon (`app-bars`, _Leading button_). The first modal surface in material-x: dialogs and sheets reuse or extract it ([below](#sheets)) |
| N5 | **Roving focus that selection may or may not follow,** over items that only need to take focus | medium | A | — | A change to core's public `useRovingTabindex` or a sibling of it. The connected button group's behaviour doesn't change |
| N6 | **Tabs,** primary and secondary, fixed and scrollable | large | A | N1, N5 | Tablist with manual activation, the underline indicator and its motion, panels by `aria-controls` |
| N7 | **Toolbars,** docked and floating, standard and vibrant, horizontal and vertical, with a FAB | large | A | N5 | Colours its buttons by context. Hiding or collapsing on scroll may be a later unit |
| N8 | **Medium and large flexible app bars,** and the small bar's subtitle and centred headline | medium | A | — | Compress on scroll from `mx-top-app-bar`'s scroll state. The element's name is 481-Q2 |
| — | **Search app bar** | — | — | Search (#420) | Waits for Search. It is in neither list until Search is planned |

**Why this order:**

- **The badge first,** because three members place it and it is small.
- **The bar before the rail,** because it is compact windows' navigation, uses both item layouts, and so settles the shared item with the fewer extra parts.
- **The modal rail apart from N3,** because it is the first modal surface in the library and carries its own focus and dismissal rows.
- **N5 before tabs and toolbars,** which both depend on it. It is independent of N1 to N4 and can run beside them in another slot.
- **App bars last,** because the small one exists and the rest are extensions of it. N8 depends on nothing here, so the owner may move it earlier.

**Dated 2026-12-04 by the architect, on `repo/landing-design-1`:** **the site moves N5 and N6 before N4.** [`RD-110`](../decisions/RD-110.md) makes roving focus and tabs two of the units that the landing site waits for, and the site doesn't need the modal rail. If search comes before N4, search builds the first modal surface.

**No base unit comes before the members.** The item is built with the bar, which is the first to need it and has both of its layouts. A unit that builds the item with no container would have nothing to render it in and no row to read it by. The badge and roving focus are units of their own because they have public surface and witnesses of their own.

## Sheets

**Sheets belong with dialogs in #420, not in this epic.**

- **What they are for:**
  - A standard bottom sheet shows supplementary content beside the page, such as a player.
  - A modal bottom sheet is an alternative to a menu or a simple dialog.
  - A side sheet is a supplementary surface on medium and wider windows, and modal on compact ones.
- **Neither page mentions navigation:** the side sheet sits on the right edge, away from _"navigational components on the left edge"_.
- **The drawer's case is the modal expanded rail's:** _"The expanded nav rail is meant to replace the navigation drawer"_ (`navigation-rail`, _M3 Expressive update_). The app bar's menu icon _"opens a modal expanded navigation rail"_.
- **So nothing in this epic needs a sheet.**
- **Whether material-x needs sheets at all** was answered by the owner's ruling of 2026-12-01 that #420 records: each component the spec lists gets an element. They are that list's bottom sheets and side sheets.
- **Their order is the owner's,** with #420's other members.
- **What they share is the modal surface:**
  - with dialogs: the scrim, the inert page, dismissal and focus return;
  - with N4, which builds it first, and is planned so that the dialog unit can take it over.

## Questions for the owner

### 481-Q1 — The bar and the rail: one element or two

- **(a) Two elements, `mx-navigation-bar` and `mx-navigation-rail`, with one shared item element.** A page that switches by window size renders the destinations in the one it shows. Material describes them as two components with two token tables. The rail has a menu button, a FAB and an expanded state that the bar doesn't have.
- **(b) One element whose layout is an attribute,** bar or rail. A page flips the attribute at its breakpoint, and the items, their selection and their focus stay where they are. It has one public surface to learn, and carries both components' styles wherever it is used.

**Recommendation: (a).** Each element carries only its own styles, and each has the anatomy and states of its own page. Duplicate destinations cost a page one loop over its data. Neither option has material-x choose the breakpoints.

### 481-Q2 — The app bar's element and its new variants

- **(a) Keep `mx-top-app-bar`, and add the flexible variants as a `size` attribute,** `small` (the default), `medium-flexible` and `large-flexible`. One element compresses from medium or large to small on scroll, which is what the page describes.
- **(b) Rename the element `mx-app-bar`,** Material's new name, before the first release, with the same `size` attribute.
- **(c) A separate element per variant.**

**Recommendation: (a).** _Top_ tells it apart from the docked toolbar at the window's bottom. The flexible variants are states of one bar, since each becomes the small one. Renaming the element now has a cost and adds nothing that a reader of Material's page would miss.

### 481-Q3 — The bottom app bar

- **(a) material-x provides none.** The docked toolbar replaces it, as Material says, and the copy leaves it out as baseline.
- **(b) Provide it,** because it is still supported.

**Recommendation: (a).** #420's ruling covers components the Expressive spec lists, and it lists the bottom app bar only as replaced.

### 481-Q4 — The badge's place

- **(a) Bring #420's badge into this epic as its first unit, N1.** The bar, rail and tabs place it.
- **(b) Build the navigation members without badges,** and add the badge's slot to each when #420 reaches badges.

**Recommendation: (a).** It is small, and three members place it. Adding it later reopens each member's layout and rows.

## Not read

- The official pages themselves: the copy was read, and the official page wins where they differ.
- `components/search` and `components/badges`, whose planning reads them, and the navigation pages' motion specs beyond the sentences cited.
- The sheets' _Back_ and _Predictive back_ sections.

## Next

The owner answers 481-Q1 to 481-Q4. Then the architect plans N1, or N1 and N2 if the owner takes 481-Q4 (a), on this branch. The coordinator opens the members as planning items once the owner has confirmed the order.
