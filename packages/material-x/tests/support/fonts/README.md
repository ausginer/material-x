# Vendored test fonts

## `material-symbols-subset.ttf`

A subset of **Material Symbols Outlined** holding only the glyphs Material X renders internally through `mx-icon`. Vendored so visual baselines are deterministic and offline: `mx-icon` renders glyphs as ligatures of their names, so without the real font the ligature never forms and the icon paints its raw name in whatever last-resort font the machine provides — wrong, and different per machine.

Registered document-wide in `test/support/browser-setup.ts`; component shadow roots cannot see a fixture-scoped `@font-face`.

- **Upstream:** Material Symbols Outlined, the same family `.storybook/preview-frame.css` loads from the Google Fonts CDN.
- **License:** Apache-2.0 (Google Material Symbols).
- **Retrieved:** 2026-07-15.
- **Axes:** `opsz,wght,FILL,GRAD@24,400,0,0` (the static default instance).
- **Glyphs:** `check`, `check_small`, `check_indeterminate_small`, `radio_button_checked`, `radio_button_unchecked`.

### Regenerating

Google Fonts subsets server-side via `icon_names`, so no local tooling is needed. Add any newly required glyph to the list, then re-download:

```sh
curl -sH 'User-Agent: Mozilla/5.0 Chrome/120' \
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=check,check_indeterminate_small,check_small,radio_button_checked,radio_button_unchecked&display=block'
# then fetch the url(...) from the returned @font-face into this directory
```

## `keyboard-arrow-down.ttf`

The one glyph `keyboard_arrow_down` of the same family and axes, under the same license, retrieved on 2026-11-25 as above with `icon_names=keyboard_arrow_down`. Three files load it for the split button's icon: `tests/axe.browser.test.ts` and `tests/forced-colors/forced-colors.visual.browser.test.ts` as the family `Keyboard Arrow Down`, and `tests/button/split-button.visual.browser.test.ts` as `Split Arrow`. Without the glyph the icon renders its name as text, and in `axe.browser` axe reports that the button's accessible name doesn't contain that text. The shared subset doesn't hold the glyph, because regenerating the subset can change the outlines that other tests and baselines render.

## `menu-icons.ttf`

The glyphs `chevron_right`, `content_copy`, `content_cut`, `content_paste` and `delete` of the same family and axes, under the same license. Retrieved on 2026-12-02 as above, with `icon_names=chevron_right,content_copy,content_cut,content_paste,delete`. Only `tests/menu/menu.visual.browser.test.ts` loads it, as the family `Menu Icons`, for the icons of its menu. The shared subset doesn't hold these glyphs, for the reason given for `keyboard-arrow-down.ttf`.

## `switch-icons.ttf`

The glyphs `check` and `close` of the same family and axes, under the same license. Retrieved on 2026-12-02 as above, with `icon_names=check,close`. Only `tests/switch/switch.visual.browser.test.ts` loads it, as the family `Switch Icons`, for the icons of the switch's handle. The shared subset doesn't hold `close`, for the reason given for `keyboard-arrow-down.ttf`.

## `navigation-icons.woff2`

The glyphs `favorite`, `home`, `inbox` and `settings` of the same family, with a variable `FILL` axis from 0 to 1 and the other axes at their defaults, under the same license. Retrieved on 2026-12-04 from `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&icon_names=favorite,home,inbox,settings&display=block`, with a Chrome user agent, which serves WOFF2. `tests/navigation/navigation-bar.visual.browser.test.ts` and `navigation-rail.visual.browser.test.ts` load it, as the family `Navigation Icons`, so that a selected item's icon renders filled. `tests/tooltip/tooltip.visual.browser.test.ts` loads it under the same family for the `settings` icon of its icon button, `tests/toolbar/toolbar.visual.browser.test.ts` for the icons of its buttons and its FAB, `tests/bottom-sheet/bottom-sheet.visual.browser.test.ts` for the icons of its lists, and `tests/fab-menu/fab-menu.visual.browser.test.ts` for the icons of its FAB and its items. The shared subset is the static instance with no fill axis, for the reason given for `keyboard-arrow-down.ttf`.

## `rail-icons.ttf`

The glyphs `edit`, `menu` and `menu_open` of the shared subset's family and axes, under the same license. Retrieved on 2026-12-04 as above, with `icon_names=edit,menu,menu_open`. Only `tests/navigation/navigation-rail.visual.browser.test.ts` loads it, as the family `Rail Icons`, for the icons of the rail's menu button and FAB. `navigation-icons.woff2` doesn't hold these glyphs, and regenerating it can change the outlines that the bar's baselines render.

## `date-picker-icons.ttf`

The glyphs `arrow_drop_down`, `calendar_today`, `chevron_left`, `chevron_right` and `edit` of the shared subset's family and axes, under the same license. Retrieved on 2026-12-26 as above, with `icon_names=arrow_drop_down,calendar_today,chevron_left,chevron_right,edit`. `tests/date-picker/modal-date-picker.visual.browser.test.ts` and `tests/axe.browser.test.ts` load it, as the family `Date Picker Icons`, for the icons that the dialog draws itself. Without it, axe reports in `axe.browser` that the names of the dialog's icon buttons don't contain the icons' names, as it does for the split button's. The shared subset doesn't hold these glyphs, for the reason given for `keyboard-arrow-down.ttf`.

## `time-picker-icons.ttf`

The glyphs `keyboard`, `schedule` and `swipe_vertical` of the shared subset's family and axes, under the same license. Retrieved on 2027-01-02 as above, with `icon_names=keyboard,schedule,swipe_vertical`. `tests/axe.browser.test.ts` loads it, as the family `Time Picker Icons`, for the icon of the button that switches the picker's mode, and so do `tests/time-picker/time-picker.visual.browser.test.ts` and `modal-time-picker.visual.browser.test.ts`. Without it, axe reports that the button's name doesn't contain the icon's name, as it does for the split button's. The shared subset doesn't hold these glyphs, for the reason given for `keyboard-arrow-down.ttf`.

## Missing glyphs

A component whose glyph is missing from the subset renders its ligature name as text, which is visible in review as stray letters instead of an icon. Add the glyph and regenerate rather than accepting such a baseline.

## `search-icons.ttf`

The glyphs `arrow_back`, `close`, `dark_mode`, `more_vert` and `search` of the same family and axes as the shared subset, under the same license. Retrieved on 2026-12-05 as above, with `icon_names=arrow_back,close,dark_mode,more_vert,search`. `tests/search/search.visual.browser.test.ts` loads it, as the family `Search Icons`, for the icons of the search bar, the search view and the top app bar around them, and `tests/side-sheet/side-sheet.visual.browser.test.ts` for the back and the close buttons of its sheets. The shared subset doesn't hold these glyphs, for the reason given for `keyboard-arrow-down.ttf`.
