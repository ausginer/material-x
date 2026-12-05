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
|  | `core/styles/field/field.styles.css` | A disabled field's indicator and text are `GrayText` at opacity 1 |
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

The backplate's pixel rows fail with the mark's `forced-color-adjust: none` removed: both in Chromium, and the checked box in Firefox.

At the head, the file passes in Chromium and Firefox, 254 rows.

## Visual rows

`tests/forced-colors.visual.browser.test.ts`, 20 images, each under forced colors (`RF-133` row 9): the buttons and icon buttons in every color, at rest and disabled; the switch buttons unchecked and checked in every color, at rest and disabled; the connected group and the split button closed and open; the FABs in every color, size and extended form, and disabled; the checkbox in each state; the fields filled and outlined at rest, with error and disabled; the text field and the select filled and outlined, focused and with error and focused; the open select; the open menu; the cards; the list items; the navigation items; the loading indicator; a sortable list in flight. The rows were written and type-checked, and not run: visual rows run in CI, and the recording workflow proposes their baselines. No existing visual row changes (`RF-133` row 1), since no rule applies without the preference.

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
