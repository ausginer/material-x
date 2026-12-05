# material-x in forced colors — implementer's report

**Written 2026-12-05 by the implementer, on `material-x/forced-colors-1`,** from `30aa3fc9e` merged with `origin/main` at `863c09c7b`, on the coordinator's task for #240 r1 (`repo:RF-133`), decisions at `30aa3fc9e`. It implements [`repo:RD-123`](../decisions/RD-123.md) properties 1 to 10 as the [plan](forced-colors-plan.md) says, except what [What differs from the plan](#what-differs-from-the-plan) names. Property 11 waits: neither `material-x/link-icon-button-1` (#546) nor #525 had merged when this branch took `main`.

## The rules

Every rule is inside `@media (forced-colors: active)` (property 1), in the element's own sheet. Fifteen sheets change, and nothing outside the media queries.

| Property | Sheet | Rule |
| --- | --- | --- |
| 3, containers | `button/styles/default/main.styles.css` | The `.host` of every button form but `text`, `outlined` and `standard` has a 1px `CanvasText` outline at offset `-1px`, except while `:focus-visible`, where the focus indicator replaces it. The edge's color is `--_forced-edge-color`, which the disabled sheet sets to `GrayText`. It reaches `mx-button`, `mx-link-button`, `mx-icon-button`, the switch buttons, and both parts of `mx-split-button` |
|  | `fab/styles/default/main.styles.css` | The same edge on every FAB; `GrayText` and `GrayText` content when disabled |
|  | `card/styles/default/main.styles.css` | The same edge on the filled and the elevated card |
|  | `menu/styles/default/main.styles.css` | The same edge on the menu's surface, so on the open select's list too |
|  | `loading-indicator/styles/default/main.styles.css` | The same edge on the contained indicator |
| 4, selected | `button/styles/default/main.styles.css` | A checked button's `.host` is `Highlight` under `HighlightText`, with its icon, and `forced-color-adjust: none`: see [the backplate](#chromiums-backplate) |
|  | `button/styles/default/disabled.styles.css` | Disabled: content, border and edge `GrayText`; checked and disabled, `GrayText` under `Canvas` |
|  | `list/styles/item/interactive-box.styles.css` | A selected button or link item's `.host` is `Highlight`, its label, overline, support and slotted icons `HighlightText`; disabled, `GrayText` content at opacity 1; both, `GrayText` under `Canvas` |
|  | `navigation/styles/item/main.styles.css` | A selected item's indicator is `Highlight` under a `HighlightText` icon, and label when horizontal |
|  | `select/styles/option/main.styles.css` | A selected option is `Highlight` under `HighlightText`; disabled, `GrayText` under `Canvas` |
|  | `checkbox/styles/default/main.styles.css` | A checked or indeterminate box is `Highlight` under a `HighlightText` mark. Unchecked keeps its `CanvasText` border. Disabled, opacity 1, a `GrayText` border, and `GrayText` under a `Canvas` mark when checked |
| 5, disabled | `menu/styles/item/main.styles.css` | A disabled menu item's, and so a disabled option's, parts are `GrayText` |
|  | `core/styles/field/disabled.styles.css` | A disabled field's indicator and content are `GrayText` at opacity 1. The block is in the disabled sheet, which is adopted after the field sheet: in the field sheet, its `opacity: 1` lost to the disabled sheet's opacities, which have the same specificity. _Corrected 2026-12-05, for the repairs' feature proof's reviewer-1_ |
|  | `core/styles/field/outlined.styles.css` | A disabled outlined field's outline is `GrayText` |
| 6, error | `core/styles/field/field.styles.css`, `outlined.styles.css` | An error field's edge is **dashed**, at the width that focus already gives it: 1px at rest and 3px focused, so rest, focused, disabled, error and error with focus are five forms. No width changes, so no box moves |
|  | `checkbox/styles/default/main.styles.css` | An error box's border is `CanvasText` and dashed, checked or not |
| 7, open select | `select/styles/option/main.styles.css` | The active option has a `CanvasText` outline inside its box, at `--_menu-item-focus-indicator-thickness` (3px). The selected one is property 4's fill, and with both, the fill and the outline |
| 8, drawn parts | `select/styles/default/main.styles.css` | The dropdown arrow is `CanvasText`, `GrayText` at opacity 1 when disabled |
| 9, sortable | `list/styles/sortable/main.styles.css` | The lifted item is `Canvas` with the 1px `CanvasText` edge, and the drop zone has the edge |
| 10 | — | Nothing added: the ripple's own rule hides it, and the state layers draw nothing |

**The error edge's form** is the one choice `RD-123` leaves to the implementer. Dashed at the field's own width changes no box and leaves the four other states solid. The owner sees it in `forced-colors-fields*.png` and `forced-colors-*-focused.png`.

### Chromium's backplate

In forced colors Chromium paints a `Canvas` backplate behind forced text. On a `Highlight` fill it covers the `HighlightText` content: the first survey at the head showed each checked switch button's and selected list item's label as a white rectangle, and the checked, indeterminate and checked-disabled checkboxes as nothing at all, because the mark is an `mx-icon` whose ligature's backplate covers the 18px box. Computed styles don't show the backplate, so the rows read the right colors throughout.

So the parts that the rules draw entirely in system colors take `forced-color-adjust: none`, as `RD-123` property 2 allows:

- the checkbox's mark;
- the selected list item's slots, with avatars and media put back to `auto`;
- the selected navigation item's icon, and its label when horizontal;
- the selected option's slots;
- a checked button's `.host`. Its label is in the button's own line box, because the default slot is `display: contents`, so the slot can't carry it. The rule then draws the border in `CanvasText`, the focus ring in `CanvasText` and no shadow, and the ripple's own forced-colors rule already hides the ripple.

## Rows

`tests/forced-colors.spec.browser.test.ts`, 127 rows, skipped in WebKit, which has no emulation. Each reads a computed value after real forced-colors emulation, with the part's transitions finished.

| `RF-133` row | Rows |
| --- | --- |
| 2 | Each container of property 3, enabled: a 1px solid `CanvasText` outline, and the same box as without the preference. Each disabled container: `GrayText`. Text button, standard icon button, standard switch icon button: no outline |
| 3 | Each checked switch button and switch icon button in every color, the connected group's checked button: `Highlight` under `HighlightText`; the checked switch icon button's icon `HighlightText`, and `Canvas` when disabled; disabled and checked: `GrayText` under `Canvas`. Selected list button and link items, a disabled selected list item, the selected navigation item vertical and horizontal, the checked and indeterminate checkbox, the disabled checked checkbox and the unchecked one's edge. **Two pixel rows**: the checked and indeterminate box paint more than a quarter of their 18px |
| 4 | A disabled menu item and a disabled option: `GrayText` |
| 5 | Each of the six fields: the error edge differs from rest, focused and disabled; error with focus from error and from focused; the error box equals the rest box. The checkbox's error edge differs at rest and focused |
| 6 | The open select: the selected active option filled and outlined at 3px `CanvasText`; with ArrowDown, the selected filled and not outlined, and the active outlined. The open select's and an open menu's surface: the edge |
| 7 | The arrow: `CanvasText`, and `GrayText` at opacity 1 when disabled |
| 8 | A static item lifted by a real pointer: `Canvas` with the edge; the drop zone: the edge |

### Witnesses

The fifteen sheets put back at `9a0357551`, the row file run in Chromium and Firefox ([transcript](checks/rows-at-base.txt)): **174 of 254 fail.** The 80 that pass are, in each engine, the 30 containers' and the 6 fields' box rows, which hold with or without the repair, the 3 no-edge rows, which `RF-133` row 2 says pass at the base, and the unchecked checkbox's edge, which the engines already forced to `CanvasText`. Every row that reads a property of `RD-123` fails at the base in each engine it runs in.

The backplate's pixel rows fail with the mark's `forced-color-adjust: none` removed: both in Chromium, and the checked box in Firefox. _Corrected 2026-12-05:_ the rows now fail in both engines; see [the remediation](#the-feature-proofs-remediation).

At the head, the file passes in Chromium and Firefox, 254 rows.

## Visual rows

`tests/forced-colors.visual.browser.test.ts`, 20 images, each under forced colors (`RF-133` row 9): the buttons and icon buttons in every color, at rest and disabled; the switch buttons unchecked and checked in every color, at rest and disabled; the connected group and the split button closed and open; the FABs in every color, size and extended form, and disabled; the checkbox in each state; the fields filled and outlined at rest, with error and disabled; the text field and the select filled and outlined, focused and with error and focused; the open select; the open menu; the cards; the list items; the navigation items; the loading indicator; a sortable list in flight. The rows were written and type-checked, and not run: visual rows run in CI, and the recording workflow proposes their baselines. No existing visual row changes (`RF-133` row 1), since no rule applies without the preference. _Corrected 2026-12-05, for the feature proof's reviewer-5:_ the file writes 24 images, not 20, and an existing image changes: `navigation-bar-forced-colors-chromium-linux.png`, as `RD-123` property 4 asks, since it is drawn under forced colors.

## The survey at the head

The [probe](probes/survey.mjs.txt) and the [select probe](probes/select.mjs.txt) again at the head ([reading](checks/survey-head.txt); images: [Chromium, light](checks/survey-head-chromium-forced-light.png), [Chromium, dark](checks/survey-head-chromium-forced-dark.png), [Firefox](checks/survey-head-firefox-forced-light.png), [open select](checks/select-open-head.png)). The machine's load average was 34 from other sessions, and the probe's element screenshots timed out three times at Playwright's 30 s, so the head run gave them 120 s and changed nothing else.

In every forced mode of both engines, the only states that still draw identically are the three cards, which _What differs from the plan_ explains. At `9a0357551` the identical groups were the switch buttons' on and off, the error fields and their rest forms, the selected and unselected list items, the contained and plain loading indicator, the connected group's two checked states, and `button filled: rest = square`. Every checked switch button, selected item, checked checkbox and selected option now shows its label or mark on the fill, and the open select reads as property 7 says: the selected option filled, the active one outlined. The menu's surface has its edge ([image](checks/menu-head.png)).

## Sizes

`aube exec just size-reading`, brotli bytes, with the fifteen sheets at `9a0357551` and then at the head, the rest of the tree the same:

| Row                                   | Before | After | Change |
| ------------------------------------- | -----: | ----: | -----: |
| `button/button`                       |   5520 |  5695 |   +175 |
| `button/icon-button`                  |   5759 |  5947 |   +188 |
| `button/link-button`                  |   5473 |  5653 |   +180 |
| `button/switch-button`                |   6077 |  6251 |   +174 |
| `button/switch-icon-button`           |   6474 |  6658 |   +184 |
| `button/split-button`                 |   8577 |  8763 |   +186 |
| `button-group/button-group`           |   3573 |  3757 |   +184 |
| `button-group/connected-button-group` |   4639 |  4807 |   +168 |
| `card/card`                           |   1303 |  1343 |    +40 |
| `checkbox/checkbox`                   |   4698 |  4818 |   +120 |
| `fab/fab`                             |   4580 |  4629 |    +49 |
| `loading-indicator/loading-indicator` |   4174 |  4191 |    +17 |
| `menu/menu`                           |   4492 |  4546 |    +54 |
| `menu/menu-item`                      |   2084 |  2116 |    +32 |
| `navigation/navigation-item`          |   4268 |  4301 |    +33 |
| `list/list-button-item`               |   5452 |  5578 |   +126 |
| `list/list-link-item`                 |   5679 |  5804 |   +125 |
| `list/sortable-list`                  |  10421 | 10465 |    +44 |
| `select/option`                       |   2185 |  2307 |   +122 |
| `select/select`                       |   8931 |  9214 |   +283 |
| `text-field/multiline-text-field`     |   4874 |  4985 |   +111 |
| `text-field/text-field`               |   9230 |  9490 |   +260 |
| complete                              |  41255 | 41888 |   +633 |

Rows whose sheets don't change move by under 20 bytes either way (`badge`, `radio`, the progress indicators, `navigation-bar`, `list-item`): brotli's window over a shared chunk. The button sheet costs most, because every button form carries it.

## Checks

- Chromium, `packages/material-x`'s whole suite: 94 files, 5151 rows pass, 4 skipped. The row file: 127 in Chromium, 254 with Firefox.
- Typecheck clean. Lint: no error; ESLint warns that it has no configuration for CSS files.
- WebKit: no emulation, so no row runs there. A real contrast theme, Windows and Safari weren't read.

## What differs from the plan

- **`forced-color-adjust: none` on five parts,** for Chromium's backplate, which the plan's readings didn't meet because no state was drawn on a fill at `9a0357551`.
- **The cards.** The plan expected filled and elevated to stay identical. With the outlined card's edge also 1px `CanvasText`, all three are identical under forced colors. Material tells them apart by fill, elevation and outline, and forced colors remove the first two.
- **Property 11:** neither `mx-link-icon-button` and `mx-link-fab` (#546) nor the rail (#525) is on `main`, so whichever merges later carries their rows. Both link forms share the button and FAB sheets, so the rules reach them without a change.

## Documentation

[`accessibility-forced-colors.md`](accessibility-forced-colors.md): the section for `accessibility.md`, for its documentation unit (`RD-123` property 12).

## The feature proof's remediation

**Written 2026-12-05 by the implementer, on `material-x/forced-colors-1`,** from `7d2ef0d55` and then the head of this commit, on the coordinator's task. It does the six items of the plan's [rulings on the feature proof](forced-colors-plan.md#rulings-on-the-feature-proof-2026-12-05), with #240 at revision 2 and decisions at `cc97c9fca`. Where this section and the ones above differ, this section is the current state.

### What changed

1. **The rows moved** to `packages/material-x/tests/forced-colors/`: `forced-colors.spec.browser.test.ts` and `forced-colors.visual.browser.test.ts`, with their imports. `baselines.yml`'s pathspec collects that directory's `__screenshots__`. Nothing in `.github/` changes.
2. **`RD-127` properties 1 and 2,** in four sheets, inside the existing forced-colors blocks. On each selected or checked part, an element assigned to its slots is drawn in the fill's content color, and `img` and `video` keep `forced-color-adjust: auto`. Only an important declaration in the shadow tree outranks the author's color on an assigned element, as the architect's probe shows, so the rules are `!important`:
   - `button/styles/default/main.styles.css`: `:host(:state(checked)) ::slotted(*) { color: HighlightText !important }`;
   - `button/styles/default/disabled.styles.css`: `:host(:state(checked):disabled) ::slotted(*), :host(:state(checked):state(disabled)) ::slotted(*) { color: Canvas !important }`, which replaces the rule that colored the icon slot alone;
   - `list/styles/item/interactive-box.styles.css`: `:host(:state(selected)) ::slotted(*) { color: var(--_forced-content-color) !important }`, which is `HighlightText`, or `Canvas` when the item is disabled too; `:host(:state(selected)) ::slotted([data-avatar]) { background: Canvas !important; color: CanvasText !important }`;
   - `navigation/styles/item/main.styles.css`: `:host(:state(selected)) .icon::slotted(*), :host(:state(selected):state(horizontal)) .label::slotted(*) { color: HighlightText !important }`;
   - `select/styles/option/main.styles.css`: `:host(:state(selected)) ::slotted(*) { color: HighlightText !important }` and `:host(:state(selected)[disabled]) ::slotted(*) { color: Canvas !important }`.

   `RD-78` forbids a component's `!important` against a page rule, which it defines as a rule that reaches the component's element or its `::before` or `::after`. An assigned element is the author's own element, so I read these as outside `RD-78`. The architect rules on it.

3. **reviewer-3's rows:** a selected `mx-option`'s label is `HighlightText` on `Highlight`, and a disabled selected one is `Canvas` on `GrayText`.
4. **The pixel rows.** The checked and indeterminate boxes now ask for more than half of the 18px box to be painted, where they asked for a quarter. Without the mark's `none`, Chromium paints none of it and Firefox 72 and 108 pixels, so both fail in both engines. A new row reads a `<div>` assigned to a selected list item: within the text's own box, the white pixels are its glyphs and fewer than half, where Chromium's backplate covers the whole box.
5. **This section, and `RD-127`'s status sentence.**
6. **`accessibility-forced-colors.md`** gains `RD-127` property 3's text.

**Property 11, the rail.** #525 merged into `main` during this remediation, and `main` was merged in at `ae461146e`. The rail's items are `mx-navigation-item`s, so its sheet already reaches them. Three rows read them: a selected item's `Highlight` indicator under a `HighlightText` icon, in a collapsed rail with vertical items and in an expanded rail with horizontal items; the expanded rail's label in `HighlightText`; and `RD-127`'s assigned icon. No visual row adds the rail. #546's link forms aren't on `main` yet.

### Rows

`tests/forced-colors/forced-colors.spec.browser.test.ts`, 156 rows, passing in Chromium and in Firefox, one engine at a time. The 29 new rows:

- `RD-127`, #240's witness 11: an element that the author colors, assigned to the checked switch button, switch icon button and connected group's button, the selected list button and link items, the selected option, the selected navigation item's icon in a bar and in a rail, and the horizontal item's label, is `HighlightText`; to the same elements disabled, `Canvas`; to the unselected or unchecked elements, not the author's color. These last rows pass at `9a0357551` too. An avatar is `Canvas` under `CanvasText`, and an image keeps `auto`;
- the option rows, the list item's pixel row and the rail rows above.

### Witnesses

Each mutation alone, one engine at a time ([transcript](checks/remediation-witnesses.txt)):

| Mutation | Chromium | Firefox |
| --- | --- | --- |
| M1 the list item's assigned color | 4 rows | 4 |
| M2 the option's assigned color | 1 | 1 |
| M3 the disabled selected option's assigned `Canvas` | **0** | **0** |
| M4 the navigation item's assigned color | 2, and the rail's after the merge | 2, and the rail's |
| M5 the checked button's assigned color | 3 | 3 |
| M6 the disabled checked button's assigned `Canvas` | **0** | **0** |
| M7 the avatar's surface | 1 | 1 |
| M8 the image's `auto` | 1 | 1 |
| M9 the selected option's `HighlightText` label | 1 | 1 |
| M10 the disabled selected option's `GrayText` fill | 1 | 1 |
| M11 the checkbox mark's `none` | 2 | 2 |
| M12 the list item slot's `none` | 1 | 0, as `RD-127` says: Firefox paints no backplate |
| M13 the navigation item's `Highlight` indicator | the 2 rail rows | 2 |
| M14 the horizontal label's `HighlightText` | the expanded rail's label row | 1 |

**M3 and M6 survive, and no row can catch them.** In both engines' emulated palette, `Canvas` and `HighlightText` are both `rgb(255, 255, 255)` (the architect's [reading](checks/backplate.txt)). Without the disabled rule, the assigned element takes the selected rule's `HighlightText`, which computes to the same color. A computed color or a pixel can't tell them apart there. The rows assert the disabled color, and they would separate the two in a palette where the colors differ. The same holds for every _"`GrayText` under `Canvas`"_ row since `RD-123`.

### Sizes

`aube exec just size-reading`, brotli, on one tree after the merge of `78e7529b7`. The fifteen sheets are first as at `78e7529b7`, then at the head. Each row that changes:

| Row                                   | Before | After | Change |
| ------------------------------------- | -----: | ----: | -----: |
| `button/button`                       |   5514 |  5715 |   +201 |
| `button/icon-button`                  |   5771 |  5987 |   +216 |
| `button/link-button`                  |   5483 |  5689 |   +206 |
| `button/switch-button`                |   6070 |  6273 |   +203 |
| `button/switch-icon-button`           |   6481 |  6682 |   +201 |
| `button/split-button`                 |   8870 |  9086 |   +216 |
| `button-group/button-group`           |   3576 |  3800 |   +224 |
| `button-group/connected-button-group` |   4918 |  5147 |   +229 |
| `card/card`                           |   1307 |  1346 |    +39 |
| `checkbox/checkbox`                   |   4703 |  4815 |   +112 |
| `fab/fab`                             |   4567 |  4625 |    +58 |
| `loading-indicator/loading-indicator` |   4150 |  4186 |    +36 |
| `menu/menu`                           |   4520 |  4578 |    +58 |
| `menu/menu-item`                      |   2093 |  2122 |    +29 |
| `navigation/navigation-item`          |   4295 |  4374 |    +79 |
| `list/list-item`                      |   3065 |  3091 |    +26 |
| `list/list-button-item`               |   5457 |  5589 |   +132 |
| `list/list-link-item`                 |   5661 |  5824 |   +163 |
| `list/sortable-list`                  |  10426 | 10472 |    +46 |
| `select/option`                       |   2190 |  2351 |   +161 |
| `select/select`                       |   8983 |  9219 |   +236 |
| `text-field/multiline-text-field`     |   4880 |  4976 |    +96 |
| `text-field/text-field`               |   9240 |  9509 |   +269 |
| `complete`                            |  42164 | 42779 |   +615 |

The rows whose sheets don't change move by 36 bytes or less either way, and that is brotli over shared chunks: `badge`, `divider`, `navigation-bar`, `navigation-rail`, the progress indicators, `list`, `radio`, `switch`. The figures in _Sizes_ above were read before two merges, and these replace them.

### Images

`tests/forced-colors/forced-colors.visual.browser.test.ts` writes 24 images, all new under the new directory, and the move adds none. `navigation-bar-forced-colors-chromium-linux.png`, an existing image, changes as `RD-123` property 4 asks. _Corrected 2026-12-05, for the repairs' feature proof's reviewer-4:_ `navigation-rail-forced-colors-chromium-linux.png` changes too. Its selected item gains the `Highlight` indicator under a `HighlightText` icon, as property 4 asks, and its FAB a 1px `CanvasText` edge, as property 3 asks. The images that `RD-127` touches draw the same colors as before for content that the author doesn't color, so none changes because of it. The rows weren't run locally.

### Checks

- Chromium and Firefox, one at a time: the row file, 156 rows each.
- `just typecheck` clean after the merge, with `@ydinjs/core` rebuilt and `aube install` run.
- The handoff's format and lint on each changed file: no error, and ESLint has no configuration for the CSS files. Chromium: the browser and spec files of the list, select, navigation, button, button group, menu and checkbox, 2505 rows pass and 1 is skipped. The whole suite wasn't run, for the load: CI runs it.

## RD-127 Q1 answered

**Written 2026-12-05 by the implementer, on `material-x/forced-colors-1`,** from `26089de4a`, on the coordinator's task. It does the four items of the plan's [section on the answer](forced-colors-plan.md#rd-127-q1-answered-2026-12-05), with #240 at revision 4 and decisions at `26089de4a`. Where this section and [_The feature proof's remediation_](#the-feature-proofs-remediation) differ, this section is the current state.

### What changed

1. **No `!important`.** Of the seven declarations, three stay without it, because a row fails without each, and four go, because no row does:
   - **kept:** the checked button's `:host(:state(checked)) ::slotted(*) { color: HighlightText }`, which draws a slotted `mx-icon` over the button's own `.icon::slotted(*)` color; the disabled checked button's `Canvas`, over its disabled icon rule's `GrayText`; and the avatar's `background: Canvas` and `color: CanvasText`, over the list item's own avatar colors. Each rule is in the same shadow tree as the rule it outranks, and outranks it by specificity or order, so none needs `!important`;
   - **removed:** the selected list item's `::slotted(*)` color, which its `:is(.lead, .trail)::slotted(*)` rule and the label's inheritance already give; the selected navigation item's, which its `.icon` and `.label` give by inheritance; and the selected option's two, which its `--_item-*-color` properties give. Their blocks keep `forced-color-adjust: none` on the part and `auto` on media.

   The comments say that an element the author doesn't color takes the content color, and that what the author colors stays the author's.

2. **Witness 11's rows** read an element that the author doesn't color, assigned to each part of `RD-127` property 1: the label and the icon of a checked switch button, the switch icon button's icon, the connected group's button's label, the selected list button item's label, lead icon and trail icon, the link item's label and lead icon, the option's label and lead icon, and the navigation item's icon in a bar and in a rail and its horizontal label. Each is read selected, and the button, list and option parts disabled and selected too. The avatar row reads an avatar that the author doesn't color. The rows for an author-colored element in the unselected or unchecked element stay, over the same parts.

   **Two changes make the rows able to fail.** In both engines' emulated palette, `HighlightText` and `Canvas` are white, and so is the package's default `on-primary`, which colors a checked button's icon. So a row read in the default theme passes without the declaration. Each row now mounts its fixture in a theme that sets every `--md-sys-color-*` role that these sheets use to green, so the package's own color differs from the system colors. And each row finishes the transitions in the assigned element's slot tree as well as its own: without that, Firefox read a label that inherits from a checked button's `.host` partway through the `.host`'s color transition.

3. **`accessibility-forced-colors.md`** says that an assigned element the page doesn't color is drawn in the content color, the package's own color for it included, and that what the page colors, an assigned element or anything inside one, stays the page's, which the page draws in system colors under `@media (forced-colors: active)`.
4. **This section, and `RD-127`'s status sentence.**

**The stopping boundary wasn't reached.** Each package-colored assigned element that the rows read is drawn in the content color without `!important`.

### Witnesses

Each declaration removed alone, Chromium and then Firefox ([transcript](checks/rd-127-q1-witnesses.txt), [probe](probes/rd-127-q1-witnesses.sh)). The engines agree.

| Declaration removed | Rows that fail, in each engine |
| --- | --- |
| none | none: 38 rows pass |
| the checked button's `HighlightText` | 2: the switch button's and the switch icon button's icon, selected |
| the disabled checked button's `Canvas` | 2: the same icons, disabled and selected |
| the avatar's `background: Canvas` | the avatar row |
| the avatar's `color: CanvasText` | the avatar row |

The four removed declarations have no row by the item's rule. With them still in place and each removed alone, in the green theme, no row failed in either engine. I read that before removing them, and the transcript doesn't hold it: it is of the final tree, whose unmutated run reads those parts' rows without them.

### Sizes

`aube exec just size-reading`, brotli, on one tree: the five sheets as at `26089de4a`, then as at this head. Each row that changes:

| Row                                   | Before | After | Change |
| ------------------------------------- | -----: | ----: | -----: |
| `button/button`                       |   5715 |  5706 |     −9 |
| `button/icon-button`                  |   5987 |  5972 |    −15 |
| `button/link-button`                  |   5689 |  5677 |    −12 |
| `button/switch-button`                |   6273 |  6268 |     −5 |
| `button/switch-icon-button`           |   6682 |  6699 |    +17 |
| `button/split-button`                 |   9086 |  9075 |    −11 |
| `button-group/button-group`           |   3800 |  3787 |    −13 |
| `button-group/connected-button-group` |   5147 |  5139 |     −8 |
| `navigation/navigation-item`          |   4374 |  4366 |     −8 |
| `list/list-button-item`               |   5589 |  5619 |    +30 |
| `list/list-link-item`                 |   5824 |  5818 |     −6 |
| `select/option`                       |   2351 |  2333 |    −18 |
| `select/select`                       |   9219 |  9207 |    −12 |
| `text-field/text-field`               |   9509 |  9458 |    −51 |
| `complete`                            |  42779 | 42722 |    −57 |

The sheets only lose text. The two rows that grow are brotli over shared chunks, not a declaration added.

### Checks

- Chromium, then Firefox: `forced-colors.spec.browser.test.ts`, 171 rows pass in each.
- Chromium: the browser and spec files of `tests/list`, `tests/select`, `tests/navigation` and `tests/button`, 40 files, 2364 rows pass and 1 is skipped.
- `just typecheck` clean. The handoff's format and lint on each changed file: no error. ESLint has no configuration for the CSS files.
- The visual rows weren't run locally. The content in their fixtures isn't colored by the author, and only redundant declarations were removed, so I expect no image to change. A new `record-baselines` run reads that.

## The repairs' feature proof

**Written 2026-12-05 by the implementer, on `material-x/forced-colors-1`,** from `58d1a647b`, on the coordinator's task for reviewer-1, reviewer-2 and reviewer-4 of the [feature proof of the repairs](../reviews/forced-colors-1/feature-proof-repairs-claude.md), with #240 at revision 5 and the plan's [ruling on reviewer-3](forced-colors-plan.md) at `58d1a647b`. Where this section and an earlier one differ, this section is the current state.

### What changed

1. **reviewer-1: a disabled field's content is opaque `GrayText`.** The forced-colors block for `:host(:disabled)` moves from `core/styles/field/field.styles.css` to the end of `core/styles/field/disabled.styles.css`, unchanged. The text field and the select adopt the disabled sheet after the field sheet, and its `opacity: var(--_…-opacity)` rules have the same specificity as the block's `opacity: 1`, so the block now follows them. `mx-text-field`, `mx-multiline-text-field` and `mx-select` adopt both sheets, and nothing else adopts either.
2. **reviewer-2: the images draw their elements' own glyphs and slots.** The visual file's fixtures no longer set `--md-icon-font: Switch Icons`. Their icons draw in the shared subset, which holds `check`, `check_small` and `check_indeterminate_small`, so the indeterminate checkbox draws its dash. The split buttons set `--md-icon-font` to the family of `keyboard-arrow-down.ttf`, which the file loads, as the split button's own row does. Each FAB's `mx-icon` is in `slot="icon"`, and only the extended forms have a label, as the FAB's stories do. So the closed extended FAB draws its icon.
3. **reviewer-3, as the plan rules: three image rows.** The list item's image row becomes a table of four: an `img` assigned to a checked `mx-switch-button`, a selected list button item, a selected `mx-navigation-item`'s icon slot and a selected `mx-option`. Each reads `forced-color-adjust: auto` under forced colors. These rows pass at `9a0357551` too, as #240 r5's witness 11 says.
4. **reviewer-4:** [_Images_](#images) names the rail's image.

### Rows

- `RD-123` properties 2 and 5: a disabled `mx-text-field`, `mx-multiline-text-field` and `mx-select`, filled and outlined, with a lead and a trail icon, a label and supporting text, and a prefix, a suffix and a counter where the field has them. Each shadow part that draws content, `.input`, `.label`, `.prefix`, `.suffix`, `.lead`, `.trail`, `.support` and `.counter`, has `opacity: 1` and `GrayText`. Six rows.
- #240 r5's witness 11: the four image rows above.

### Witnesses

Each rule removed alone, Chromium and then Firefox ([transcript](checks/repairs-2-witnesses.txt), [probe](probes/repairs-2-witnesses.sh)). The engines agree.

| Rule removed | Rows that fail, in each engine |
| --- | --- |
| none | none: 180 rows pass |
| the disabled sheet's forced-colors `opacity: 1` | the 6 disabled-field rows |
| its `color: GrayText` | the 6 disabled-field rows |
| the list item's image `auto` (M8) | the list item's image row |
| the checked button's image `auto` (Mb) | the switch button's image row |
| the navigation item's image `auto` (Mn) | the navigation item's image row |
| the option's image `auto` (Mo) | the option's image row |

With the two field sheets as at `58d1a647b`, the 6 disabled-field rows fail in Chromium, so the rows fail at the defect, not only at the mutation.

### Images

These change from #558's proposal, which this unit replaces:

- `forced-colors-checkboxes`: the indeterminate boxes draw a dash;
- `forced-colors-group-and-split`: each split button's trailing part draws its chevron;
- `forced-colors-fabs`: each FAB draws its icon alone, the open extended FAB its icon and label, and the closed extended FAB its icon;
- `forced-colors-fields` and `forced-colors-fields-outlined`: the disabled column's label and supporting text are opaque `GrayText`;
- the other images that draw an `mx-icon`, which now draws in the shared subset: the buttons, the switch buttons, the list items and the navigation items. The glyph is `check` in either font, and its outline can differ.

I recorded the visual file locally in Chromium and viewed the first five images, then removed the local recordings. A new `record-baselines` run proposes the images.

### Sizes

`aube exec just size-reading`, brotli, on one tree: the two field sheets as at `58d1a647b`, then as at this head. Each row that changes:

| Row                               | Before | After | Change |
| --------------------------------- | -----: | ----: | -----: |
| `select/select`                   |   9207 |  9182 |    −25 |
| `text-field/multiline-text-field` |   4976 |  4986 |    +10 |
| `text-field/text-field`           |   9458 |  9494 |    +36 |
| `complete`                        |  42722 | 42717 |     −5 |

The block moves and its text doesn't change, so the changes are brotli's, by position.

### Checks

- Chromium, then Firefox: `forced-colors.spec.browser.test.ts`, 180 rows pass in each.
- Chromium: the browser and spec files of `tests/forced-colors`, `tests/text-field` and `tests/select`, 8 files, 999 rows pass and 1 is skipped.
- `just typecheck` in `packages/material-x` clean. The handoff's format and lint on each changed file: no error. ESLint has no configuration for the CSS files.
- The visual file in Chromium, recorded locally and not compared with CI's rendering.

## The second repairs' feature proof

**Written 2026-12-05 by the implementer, on `material-x/forced-colors-1`,** from `c96958b17`, on the coordinator's task for the two findings of the [feature proof of the second repairs](../reviews/forced-colors-1/feature-proof-repairs-2-claude.md), with #240 at revision 5. Where this section and an earlier one differ, this section is the current state.

### What changed

1. **reviewer-1: a row reads a disabled field's edge.** The rows read the earlier reviewer-1's _Required property_, a disabled field's content **and edges** in `GrayText`, which `RD-123` property 5 states. #240's witness 4 names only the disabled menu item and option, and these rows add to it as the content rows did. Six rows, a disabled `mx-text-field`, `mx-multiline-text-field` and `mx-select`, filled and outlined, read the edge's `border-bottom-color` under forced colors: the filled field's `.notched-outline`, and each of the outlined field's three outline pieces. Each is `GrayText`. No source changes.
2. **reviewer-2:** `tests/support/fonts/README.md` names the three files that load `keyboard-arrow-down.ttf`, and the family each loads it as.

### Witnesses

The [probe](probes/repairs-2-witnesses.sh) gains F3 and F5 of the reviewer's transcript. Chromium and then Firefox, each rule removed alone ([transcript](checks/repairs-2-witnesses.txt)). The engines agree. The earlier rows' results don't change.

| Rule removed | Rows that fail, in each engine |
| --- | --- |
| none | none: 186 rows pass |
| the disabled sheet's `border-block-end-color: GrayText` (F3) | the 3 filled disabled-field edge rows |
| the outlined sheet's `GrayText` in `--_notched-outline-border` (F5) | the 3 outlined disabled-field edge rows |

### Images

None changes. The repairs change a spec file and a README, and no source or visual fixture.

### Checks

- Chromium, then Firefox: `forced-colors.spec.browser.test.ts`, 186 rows pass in each.
- `just typecheck` in `packages/material-x` clean. The handoff's format and lint on the changed test file: no error. The Markdown files are formatted, and no linter is configured for them.
