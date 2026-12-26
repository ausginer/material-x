# `mx-fab-menu` and `mx-fab-menu-item` — plan

**Planned 2026-12-20 by the architect, on `material-x/fab-menu-1`,** for #883, a member of epic #420, requested by the coordinator. Read at `origin/main` `5890ad549`. The decision is [`repo:RD-196`](../decisions/RD-196.md), proposed on this branch, and this plan restates none of its properties. The labels `FM-…` are local to this plan. The implementation waits for the site's units, and nothing here depends on when it starts, except #872, which has merged (_Dependencies_). **Revised 2026-12-20** on the owner's answers to Q1 and Q2 ([_The owner's answers_](#the-owners-answers)), and `RD-196` with it, and **again on 2026-12-20** on his answer to Q3 and his acceptance of `floating` as the default and of an extended FAB in both layouts, which change none of `RD-196`'s properties. **Amended 2026-12-21** on his evaluation of the prototype P1, and `RD-196` with it: the element is the floating form alone, and the closing animation is owed. **Amended 2026-12-23** against `main` at `be900149d`, and `RD-196` with it: the closing stands in a layer of its own, and the unit starts when unit 7 of the owner's review has merged. **Amended again 2026-12-23** for [#1014](https://github.com/ausginer/material-x/issues/1014), and `RD-196` with it: the FAB menu has the custom state `open`, which a tooltip around it reads. **Amended 2026-12-26** on what the owner decided after he tried the closing, and `RD-196` with it: three changes, which step 3 of the unit makes ([_The third step_](#the-third-step)).

## The answer in short

- **`mx-fab-menu` is the page's expressive FAB menu alone:** a close button in the FAB's place, above pill items, with its own token sets (`RD-196` property 1). It has `size`, `color` and `tonal`, an `icon` slot, and its items. `layout`, `extended` and the `label` slot are gone.
- **The page's web form is `mx-fab` with `mx-menu`,** which the FAB menu's documentation shows as an example with an extended FAB (property 13). No element changes for it.
- **The prototype's motion and other choices are accepted,** except the closing animation, which has to be done (property 11). The prototype has none in Firefox and WebKit, and in Chromium the FAB comes back at once under it.
- **The closing is drawn above the page in every browser** (properties 4 and 11.5), also where the FAB menu is in a container that clips.
- **The production unit moves two rules of `mx-menu` into shared hooks** ([FM-D4](#fm-d4--what-the-unit-takes-from-main)), changes nothing else of `src/menu/` and nothing of `src/fab/`. The FAB menu's slots are ordinary ones. Nothing needs manual slot assignment, a `MutationObserver` of its own or a `ChildContext`.
- **The owner has tried the closing on the unit's branch,** and accepts it with three changes: the close icon stays until the close button fades, the items end at the FAB's bottom edge, and a window too short for the items opens the FAB menu at their end.
- **The unit's third step is left** ([below](#the-third-step)): the three changes first, and then the rows, the documentation and the site's files. It waits for nothing.

## The owner's answers

On 2026-12-20, relayed by the coordinator:

- **Q2 (a):** the prototype comes first.
- **Q1 (c), with a change of the owner's:** one element draws both forms, and the form isn't chosen by the window's width but by an attribute, so that a developer who wants to depart from the spec can choose either form.
- **The owner's reading of the page,** given with the answer for the architect to test: _web_ means the desktop form and the expressive form the mobile one, the page leaning towards Android, and the desktop form is the menu simply unfolded by default, with nothing dynamic about it. Readings 7, 11 and 12 test it: the first two parts hold, with the page drawing the expressive form on desktop windows as well, and the third holds for _nothing dynamic_ and not for _unfolded by default_, if that means open without a press, which Q3 asked.

Later on 2026-12-20, relayed by the coordinator:

- **Q3 (a):** the menu layout opens on a press of the FAB, as the page says, and nothing transforms. `RD-196` property 13 stands as written.
- **The owner accepts** `floating` as the default layout (`RD-196` property 14 and its _Why_) and an extended FAB in both layouts (`RD-196` property 2 and its _Why_).

On 2026-12-21, after P1, relayed by the coordinator:

- **`mx-fab-menu` is the floating form alone,** and `layout="menu"` goes. The web form is `mx-fab` with `mx-menu`, shown as an example in the FAB menu's documentation. This replaces his answer (c) to Q1: he had understood the two forms as two states of the pill items, and not as a real menu.
- **`extended` and the `label` slot go from `mx-fab-menu`.** This replaces his acceptance of an extended FAB in both layouts. The example keeps the extended FAB, as the page's web figures draw it.
- **The story "Web Figure"** becomes that example, with a name that says so.
- **The cost that he accepts:** a page that wants both forms changes its markup, and not an attribute.
- **He likes the rest of the prototype,** its motion and its other choices included, with one exception: the closing animation doesn't work, and it has to be done. He saw it in Firefox and in Brave. In Brave an animation runs, but against the FAB, which comes back at once, wide and with its label. He supposed that the repair of `mx-fab`'s `extended="none"` may solve it. [Reading 17](#readings-of-the-prototype) tests that.

On 2026-12-26, after he tried steps 1 and 2 at `74f0d9452`, written down by Mx Architect Explainer and relayed by the coordinator:

- **The close icon stays until the close button fades.** During closing it neither turns nor fades by itself, and no frame shows an empty button. The opening doesn't change.
- **The items are clipped at the FAB's bottom edge, and not at the close button's.** The close button stays at the FAB's top trailing corner, and at the end of the scrolling the last item is still between-space above it. The area doesn't go to the window's edge, because a page can have a bar below its FAB.
- **In a window too short for the items, the menu opens scrolled to its end,** at each opening. The order of focus stays: `Tab` goes from the close button to the first item, which is then scrolled into view.
- **The rest of what he tried stays:** the focus ring after `Escape`, the items' size under reduced motion, and the 56px close button of a large FAB.

## Inputs

`repo:RD-13`, `RD-20`, `RD-24`, `RD-79`, `RD-81`, `RD-86`, `RD-90`, `RD-91`, `RD-125`, `RD-147`, `RD-148`, `RD-171`, `RD-179`, `RD-194`, `RD-195`; #883 and #420; #872's plan, `.plan/default-keywords-1/default-keywords-plan.md` on `material-x/default-keywords-1` at `806110930`; `architecture.md` §Components; `src/fab/` and `src/menu/` at `5890ad549`; the spec copy's `components/fab-menu` page at its release `2026-11-19_06-20-01`, with its images; the token sets `md.comp.fab-menu` and its six colour sets at the store's release `2026-12-01_23-50-07`. Since the amendment of 2026-12-21: the [report of P1](https://github.com/ausginer/material-x/blob/db42192a4/.plan/fab-menu-1/fab-menu-p1-report.md) and its source on `proto/fab-menu-1` at `db42192a4`; `repo:RD-188`; and `repo:RD-203` to `RD-209` with their [plan](https://github.com/ausginer/material-x/blob/material-x/owner-review-1/.plan/owner-review-2026-12-21/owner-review-plan.md) on `material-x/owner-review-1` at `cc0d55a31`.

Since the amendment of 2026-12-23: `main` at `be900149d`, with `CONTRIBUTING.md` as #970 wrote it; `repo:RD-223`, `RD-226` and `RD-228`; `repo:RD-205` to `RD-207` on `material-x/select-hooks-1` at `d80bf83bd` (#996); unit 7's commits on `material-x/component-hooks-1` at `d80e9e9ce`, which weren't pushed or reviewed yet; and `repo:RD-197` on `material-x/bottom-sheets-1` at `d934c9cbb`.

## Readings

All in the spec copy and its images, unless a reading names another place.

1. **The anatomy is a close button and the items** (Specs, _Anatomy_; Guidelines, _Anatomy_). The FAB isn't part of it: the FAB menu _"opens from a FAB"_ (Overview), and _"The FAB should transform into the close button"_ (Guidelines, _Behavior_, _Appearing_).
2. **The measurements** (Specs, _Measurements_, the size redline): the close button 56 by 56, round, its icon 20; an item 56 high, 24 at each inline end, an icon of 24, 8 between icon and label, the label in _Title Medium_; 4 between items and 8 between the last item and the close button. The items are as wide as their content and aligned on the close button's trailing edge, which the redline, the anatomy figure and the focus-order figure draw. Each value is a token of `md.comp.fab-menu` (the page's token table).
3. **The colours** are six sets: a close button set and a list item set for each of primary, secondary and tertiary. The close button draws the colour (`primary`), and the items its container (`primary-container`). Each state has its elevation: the close button 3 at rest, 4 hovered and 3 focused and pressed; an item 0 at rest by the common set's `menu-item.container.elevation`, 4 hovered and 3 focused and pressed. No set gives a disabled state. _"Use the primary FAB menu color set with the primary or primary container FAB color styles"_, and the same for secondary and tertiary (Guidelines, _Color sets_).
4. **The placement:** the close button and the FAB _"share the top trailing corner as an anchor"_, and a larger FAB places the FAB menu higher, its close button aligned with the FAB's top (Specs, _Measurements_). The FAB menu is aligned to the window's trailing edge, mirrored in a right-to-left language (Guidelines, _Usage_). The 16 and 24 margins are the FAB's place in the window (Specs, _Measurements_; Guidelines, _Adaptive layout_).
5. **Scrolling:** where the window is short, the items scroll, and _"The items should scroll behind the close button"_ (Guidelines, _Behavior_, _Scrolling_). _"The close button should always be easy to access and unobstructed"_ (Accessibility, _Interaction & style_, with a _Do_ and a _Don't_).
6. **Focus and keys** (Accessibility): _"initial focus remains on the close button, which takes the place of the original FAB"_, and then the items from the top, which the focus-order figure numbers 1 to 4 from the close button. The keyboard table has `Tab` to the next interactive element and `Space` or `Enter` to activate. The Android labels make the close button a toggle button with an expanded state and each item a button.
7. **The web form.** _"On web, the FAB menu opens from the FAB, and inherits its states and specs from the baseline menu component. The gap between the FAB and menu can vary, but 4dp is recommended"_ (Specs, _Measurements_), with a figure of an extended FAB over a menu. _"On web, the FAB menu uses a menu component for an experience that's consistent with other desktop apps"_, under _Adaptive layout_, with a figure of a large window beside an Android compact window. The Accessibility tab's _Web_ section: _"a FAB menu is a combination of a FAB and a menu component. The FAB opens the menu."_ The Guidelines' _Usage_ says not to open a FAB menu from an extended FAB, which the web figure does. **The figures** (Specs, `specs-15`; Guidelines, `guidelines-18`): the FAB is an extended FAB at the top, the window's top leading corner in the second, and the menu is below it, 4 from it, its leading edge on the FAB's. The menu is the menu component's: a column of text items, one with a trailing arrow, in the states _Enabled_, _Hovered_ and _Selected_, which are the menu's own. The FAB stays drawn above the open menu, and no close button replaces it. The page gives the web form no motion of its own, and no token set.
8. **Motion:** the FAB transforms into the close button, and the items appear with the enter and exit transition, from the FAB's top trailing corner (Guidelines, _Behavior_, _Appearing_). The page states no duration, easing or order of the items, and the store has no motion token in the FAB menu's sets.
9. **`mx-fab`** at `5890ad549`: its host is `display: contents`, and its native `<button>` is the part `impl`. Its `size`, `color` and `tonal` write custom states. It has no invoker API, by `RD-125` property 3. #872 gives `size` and `color` the keywords `regular` and `tertiary` for their defaults.
10. **The close glyph:** `mx-input-chip`'s remove button draws an inline `<svg>` close glyph (`src/chip/input-chip.tpl.html`). No other element of the package draws a close glyph of its own: `mx-snackbar` takes one in its `close` slot.
11. **The owner's reading, tested against the page.**
    - **_Web_ is the desktop form: holds.** The page names the web form by its platform, _"On web"_ (Specs, _Measurements_; Guidelines, _Adaptive layout_; Accessibility, _Web_), says that it is _"consistent with other desktop apps"_, and draws it in _"large window (left)"_ beside _"an Android compact window (right)"_ (`guidelines-18`).
    - **The page leans towards Android: holds.** The anatomy, the measurements, the six token sets, the behaviour, the motion and the accessibility labels, Android's under their own heading, are the expressive form's. The web form has three sentences and two figures, and inherits the rest from the menu component.
    - **The desktop form has nothing dynamic: holds, as _nothing transforms_.** The FAB stays as it is, no close button takes its place, and the menu is the menu component's, with no motion or state that the FAB menu's page gives it (reading 7).
    - **The desktop form is unfolded by default: doesn't hold, if it means open without a press.** _"On web, the FAB menu opens from the FAB"_ (Specs) and _"The FAB opens the menu"_ (Accessibility, _Web_); the Guidelines' _Usage_ conceals the actions _"when they're not needed"_. The plan reads _unfolded_ as the menu that drops from the FAB when it is pressed, with no transformation, and the owner answered [Q3](#q3--does-the-menu-layout-open-on-a-press) (a).
12. **The expressive form isn't the compact window's alone.** _"The FAB menu works in any window size"_, and _"In large and extra large windows, the FAB and FAB menu margins should increase from 16dp to 24dp"_, with a figure of the expressive form in a large window with 24 margins, captioned _"On desktop, use larger FABs and margins"_ (Guidelines, _Adaptive layout_, `guidelines-17`). So the page's choice of form follows neither the window's width alone nor the platform alone, which the owner's attribute leaves to the page.
13. **`mx-menu`** at `5890ad549`: its keys, focus, typeahead and activation apply to the `mx-menu-item` elements of its flat content alone, which it finds with `instanceof MenuItem` (`menu.ts`, `RD-91` property 7.1). Its place is `position-area: bottom span-right` with fallbacks, and its margin is 0, so a gap is the composing tree's rule (`RD-91` property 7.4). `mx-select` holds one over its slot (`RD-91` property 8). `mx-menu-item` has the slots `lead`, the default and `trail`, and `support`.
14. **`mx-fab`'s `FABLike`** (`src/fab/fab-like.ts`) is the four attributes `size`, `color`, `extended` and `tonal`, which the FAB menu writes on its FAB (`RD-196` property 2). #872 gives `extended` the keyword `none` for its default.

## Readings of the prototype

By the architect on 2026-12-21, in Chromium, Firefox and WebKit, with the prototype's source on `origin/main` at `b23549615`. The [first file](checks/closing-prototype.txt) reads the prototype as delivered. The [second](checks/closing-held.txt) reads it with a [patch](probes/closing-held.patch.txt) that shows that the properties can be met. The probes are in [`probes/`](probes/).

15. **The report's variant 9, _"Closing reverses the same transitions"_, doesn't hold.** Its frames start at the press that opens, so nothing read the closing. In Firefox and WebKit the open part is `display: none` in the frame of the close. There, neither a transition nor a keyframe of `display` keeps a closing popover drawn, and `mx-menu` leaves at once for the same reason (#916). On an element that isn't a popover, WebKit does run a transition of `display`, and Firefox doesn't. _(Corrected 2026-12-21: it said that those engines don't animate `display`.)_
16. **In Chromium the closing runs, and looks wrong.** The FAB is drawn from the first frame of the close, under the close button, so a large FAB has its full outline at once. The close icon has faded by about 130ms, an empty button stays until about 410ms, and the FAB's icon then appears in one frame. With `tonal`, the close button keeps the solid colour until that frame.
17. **The label is a second fault beside it.** With text in the `label` slot and no `extended`, or `extended="none"`, the FAB is 102.6 wide in place of 56, in the three engines. The first story always gave the label, which is the wide FAB that the owner saw. Readings 15 and 16 have no label, so the repair of `extended="none"` doesn't repair them. _(That repair, of #914, is on `main` since #918.)_
18. **A state of the FAB menu's own gives the closing in the three engines.** From the close until the motion has ended, it keeps the open part drawn and the FAB undrawn but focusable. The close button then fades out over the FAB for the last 138ms. The close button's corner stays at the FAB's in every frame, focus is on the FAB from the first frames, and a press on the FAB in the middle opens the FAB menu again. That holds for each way of closing.
19. **Insets that read the anchor place the open part right** where the FAB menu's direction isn't the page's, for the three sizes and the four pairs of directions, in the three engines. The report's variant 3, `position-area`, fails there in Firefox (its A1).
20. **`Tab` leaves an item under the close button.** With six items in a window 360 high, the fifth and the sixth item have focus while they are partly or wholly behind it, in the three engines. A `scroll-padding` as high as the close button and its gap repairs it in Chromium and WebKit. Firefox still leaves the fifth 8 under the close button, because it doesn't scroll to an element of which enough is in view. `core/utils/revealItem.ts` exists for that.
21. **A FAB menu that is removed while it is open stays broken.** Connected again, its popover is closed, but its FAB is still hidden and expanded, in the three engines. The browser fires no `beforetoggle` for a popover that leaves the document.
22. **A root that delegates focus works for the host:** `focus()` focuses the FAB when the FAB menu is closed and the close button when it is open, in the three engines, and the order of `Tab` doesn't change.

### Readings on main

By the architect on 2026-12-23, in Chromium, Firefox and WebKit, with the prototype brought to `main` at `be900149d` by a [patch](probes/layer.patch.txt), its floating form alone. The [readings](checks/layer.txt) and the [probe](probes/layer.browser.test.ts.txt).

23. **With a layer around the popover, the closing is drawn above the page.** In an ancestor that clips and has a transform, under a later fixed element, the closing's items and close button are drawn whole in the three engines ([Firefox](checks/layer-firefox-with.png), [WebKit](checks/layer-webkit-with.png)). Without the layer they are cut and covered ([Firefox](checks/layer-firefox-without.png), [WebKit](checks/layer-webkit-without.png)). A page's popover that opened over the FAB menu stays over it while it closes.
24. **The rest of reading 18 holds with the layer,** for `large` and for each of the close button, `Escape`, an item, a press outside, `Tab` and `Shift+Tab`: the corner is on the FAB's in every frame, no frame draws the FAB beside a close button of another size, and the item furthest from the FAB is never the less transparent. A press on the FAB during closing opens the FAB menu again. A removal, open or closing, leaves it closed with its FAB drawn, which repairs reading 21. Reading 19 holds too, open and closing.
25. **Inside a page's open popover or modal dialog,** opening the FAB menu leaves that one open, and `Escape` closes the FAB menu alone. Playwright's WebKit was read, and not Safari, where #787 is about a menu in a dialog.
26. **A name and a description reach both buttons.** With `useARIAReferences` for the FAB and the close button, the host's `aria-labelledby` and `aria-describedby` and the text of an `mx-tooltip` and an `mx-rich-tooltip` around the FAB menu are on the native button of each, in the three engines, and in Chromium's tree.
27. **A tooltip around the FAB menu** closes when the FAB menu opens, doesn't show on focus while it is open, and shows again when `Escape` returns focus from an item to the FAB. A return from the close button wasn't read. One case is left: when a key opened the FAB menu and the pointer then enters an item, the tooltip shows over the last item, and the first `Escape` closes the tooltip. An `mx-select` on `main` does the same with its options, so the tooltip's part is [#1014](https://github.com/ausginer/material-x/issues/1014)'s, and the FAB menu's part is the state `open` ([FM-D6](#fm-d6--the-state-open-and-a-tooltip-around-the-fab-menu)).
28. **The popover's own `:focus-within` says whether focus is in the open part,** on the close button and in an item, in the three engines. The host's doesn't in Chromium and WebKit.

### Readings after the owner's try

By the architect on 2026-12-26, of the unit at `74f0d9452`, in Chromium, Firefox and WebKit ([readings](checks/owner-try.txt), [probe](probes/owner-try.browser.test.ts.txt)). The probe gives the unit the three changes from outside. The two pictures are Mx Architect Explainer's.

29. **The three changes hold together,** for the three sizes in a window 300 by 260 with six items. The items' area ends at the FAB's bottom edge, the close button's corner is at the FAB's, and each opening starts at the end with the last item 8 above the close button, also after a scroll to the top. `Tab` through the six items and `Shift+Tab` back leave each focused item whole, at least 8 above the close button and 16 below the area's top.
30. **No frame of the closing is without an icon** once the closing's own rule of the close icon is gone ([frames](checks/owner-try-closing.png)). As the unit is, the icons are both invisible for a part of it. The fade of the close button begins in the same frame as before.
31. **`Tab` right after the opening leaves the first item cut in WebKit.** The third change makes this `Tab` scroll, and the first item is still at a scale of 0.6. WebKit scrolls to the box that it draws, and the item then grows to 22 above the area's top edge. The later the `Tab`, the less, and it is 3 from its place at 0.3 s. In Chromium and Firefox the item rests in its place. `core/utils/revealItem.ts` reads the drawn box too, and takes account of a scale of the list and not of the item's own.
32. **A press on the FAB late in the closing** finds the close button at an opacity of 0.1, and has it whole in the next frame, in the three engines. By its styles, the unit does this without the changes too.

## Design

### FM-D1 — The files

- `src/fab-menu/fab-menu.ts` (`mx-fab-menu`) and `src/fab-menu/fab-menu-item.ts` (`mx-fab-menu-item`), each an entry in `files.json`, `react.ts` and `package.json`'s `files`, with their templates, their styles under `src/fab-menu/styles/`, their hooks under `src/fab-menu/hooks/`, one file each, `fab-menu.mdx` and `fab-menu.stories.tsx`.
- **The traits.** `size`, `color` and `tonal` are a trait of the FAB menu's own module (`RD-79`), with `mx-fab`'s types `FABSize` and `FABColor`. `mx-fab`'s `FABLike` isn't reused, because it also has `extended`.
- **`preflight-restore.css`** lists the two tags, which its node row requires.
- **The tokens** are one package of `md.comp.fab-menu`, and one for each colour, scoped by `color`'s custom state, with `tertiary`'s on `:host` as `RD-194` property 2 has a default. The items inherit them through the flat tree. The values that the close button starts from are `md.comp.fab`'s for each `size` and `color`, the `tonal` ones included.

### FM-D2 — What each part draws

- **The host** is a host box (`RD-196` property 2), as large as its FAB, and draws nothing of its own. A page positions it, and FM-T5's rows do.
- **The FAB** is the shadow tree's `mx-fab`, as `mx-fab` draws it, with the FAB menu's `icon` slot in its own. Nothing is in its default slot.
- **The close button** is a native `<button>` of the open part, with the close glyph of reading 10, the tokens of `RD-196` property 10, a state layer, a ripple and the focus indicator, as `mx-fab`'s button has them. The prototype's has no ripple. `useRipple` listens on its host, which here also hears the presses on the FAB and on the items, so the close button is its `pressArea`.
- **The layer** (`RD-196` property 4) is around the open part in the template, and draws nothing.
- **An item** is a native `<button>` in the item's shadow tree, with the `icon` slot and the label's slot in one row, the tokens of `RD-196` property 10, a state layer, a ripple and the focus indicator.

### FM-D3 — What the element does

`RD-196` properties 4 to 8 and 11. These parts of the prototype's mechanism are for the implementer to keep or to replace, as long as the properties hold:

- **The slots are named and default ones.** `icon` goes to the FAB's `icon` slot, and everything else to the open part. The prototype assigned its children by hand only because an item went to one of two places.
- **The FAB menu gives its items nothing from script.** An item draws the opening and the closing from values that it inherits, and its delay from its place among the items alone. An icon written after the items changes no delay.
- **The layer** is shown just before the open part and hidden when the closing state ends. An opening during closing finds it shown.
- **The closing state** is private to the FAB menu's modules, and isn't the state `open`, which is off during closing. What keeps the FAB undrawn during closing therefore can't rest on `open` alone. It starts at the close and ends when the motion has ended, whatever ends it: the last frame, a new opening, or the removal of the FAB menu. The open part is inert in it.
- **A rule that reads the anchor by `anchor()` applies only while the FAB menu is open or closing.** In WebKit, a closed element with one keeps the page from drawing until every image has loaded (#858).
- **The items' area and the close button's place are two things now** (`RD-196` property 5). The open part ends at the FAB's bottom edge, so the close button is as far from the open part's end as the FAB is high, and the items' two paddings at the end leave room for the FAB's height and not the close button's.
- **The scroll to the end** comes at each opening after the open part has a box, because a scroll position can outlive the close.
- **An item that takes focus during the opening** (`RD-196` property 6, reading 31): its place in the layout, which no `scale` or `translate` changes, is the one to scroll to. Whether the FAB menu's hook or `revealItem` reads it is the implementer's choice. If `revealItem` changes, the rows of its other callers pass unchanged.
- **The browser's own sheet gives a popover `height: fit-content`.** With insets at both ends, the open part needs `auto`, or it stands at the window's top.
- **An item's place counts the items alone:** `:nth-child(… of :not([slot]))` and `:nth-last-child(… of :not([slot]))` in `::slotted()` give the two orders in the three engines.

### FM-D4 — What the unit takes from main

The rules are `CONTRIBUTING.md`'s, under _Class encapsulation_, _Component encapsulation_, _Component listeners_, _Parent and child components_ and _Shape_, and `just lint` checks a part of them.

**Two rules of `mx-menu` are the FAB menu's too, and each becomes one hook in `core/utils/`** (`RD-205` properties 4 and 6), which both components call:

- **`Tab` that leaves closes** (`RD-188` properties 1 to 4), which unit 7 has in `menu/hooks/useMenuKeyboard.ts`;
- **an item's `click` that nobody cancelled closes** (`RD-147`), which is in `menu.ts`.

Each takes the host, whose events it hears, and the popover, which it asks for `:focus-within` and `:popover-open` and hides. In `mx-menu` the host is that popover, and in the FAB menu it is the open part (reading 28). The rule on `Tab` was corrected in three reviews, so a second copy of it would have to be corrected again. Nothing that a page can observe of `mx-menu` changes: its rows and the select's pass unchanged.

**What the owner's review changes in the prototype's code:**

| Decision | In the FAB menu |
| --- | --- |
| `RD-203` (on `main`) | The FAB menu's root and the item's delegate focus, so `useCore` gives both the state `focus-visible`, and both document it with `@cssstate`. The FAB menu has it while its FAB, a component itself, has the state, or its close button matches `:focus-visible`, and not while an item has the focus. `mx-split-button` stopped delegating because a click in its empty space focused a button. The FAB menu's host is as large as its FAB, so its only such space is outside the FAB's rounded corners, and while it is open a press there is a press outside |
| `RD-204` (on `main`) | No call of `internals` on another element, and no `ChildContext`, because the FAB menu gives its items no value. `fabMenuItemReceivers` and the change to `menuItemLabels` go. The items are the slot's `mx-fab-menu-item` elements, and any other element there is slotted content |
| `RD-205` (unit 7) | The constructor finds the elements and connects hooks, and calls no `use`. The open part, with its opening, closing, layer and return of focus, is a hook with its own state in `src/fab-menu/hooks/` |
| `RD-206` (unit 7) | The aliases of the prototype's constructor go, an event's fields are destructured in the parameter when nothing else of it is used, and a kept state has its reason |
| `RD-207` (#996) | No `MutationObserver` of the FAB menu's own. `aria-label` is in the class's own `observedAttributes` and goes to the FAB and the close button through `useAttributes`. `aria-labelledby` and `aria-describedby` go to both by `useARIAReferences`, whose observer is one of the decision's exceptions. The prototype forwards only `aria-label` |
| `RD-208` (on `main`) | The ripple's markup comes by `<!--#include "path"-->`, and `withParts` and `$ripple` are gone |
| `RD-209` | `just lint` passes with the rules that are on by then: unit 7 turns on those on `use` and on aliases |

The FAB menu doesn't use `useRovingTabindex`, so unit 8 (`repo:RD-230`) has nothing to move here.

### FM-D5 — The example of the web form

- **The story** is in `fab-menu.stories.tsx` and takes the place of "Web Figure". It is named for what it shows, **FAB with a Menu**.
- **It draws the page's figure:** an extended `mx-fab` at the window's top leading corner that opens an `mx-menu` of four `mx-menu-item` elements, each with an icon in `lead`. The menu is below the FAB, 4 from it, with its leading edge on the FAB's.
- **It opens the menu by `RD-179`'s pattern,** as `menu.mdx` shows it for `mx-button`: a rule on the FAB's part `impl`, the listeners, and a second press that closes. The FAB has `aria-haspopup="menu"`, and the page keeps its `aria-expanded` in step with the menu. The menu has a name.
- **`fab-menu.mdx`** shows it in a section of its own with its markup, and says what `RD-196` property 13 requires. It says that a FAB menu isn't opened from an extended FAB, as the page says.

### FM-D6 — The state `open`, and a tooltip around the FAB menu

`RD-196` property 12 has the state. The FAB menu does nothing else for a tooltip: it reads none, and gives none a value. The tooltip's part, which doesn't show while its anchor has the state, is [#1014](https://github.com/ausginer/material-x/issues/1014)'s repair, by the eleventh amendment of `repo:RD-155` (#1015).

- **The popover's `beforetoggle` is early enough for both changes:** it fires before the popover shows and before the platform returns focus. The popover's `toggle` comes too late, and so does the end of closing. A removal from the document fires neither (reading 21), so the state goes there with the rest of property 7's.
- **The two units can merge in either order,** and neither waits for the other.

|  | The FAB menu merges first | #1014's repair merges first |
| --- | --- | --- |
| What the FAB menu's unit does | The state, its `@cssstate` line and FM-T15 | The same |
| FM-T16, the return of focus | The FAB menu's unit writes it, and it passes | The same |
| FM-T17, the pointer on an item | It would fail, so the FAB menu's unit leaves it out, and its return says so. #1014's repair writes it | The FAB menu's unit writes it, and it passes |
| What a user sees | Until #1014's repair, reading 27's case: the tooltip shows over an item, and takes the first `Escape` | No tooltip over the open items |

The FAB menu's unit looks for the repair on `main` when it merges `main` for the last time before its feature proof: the tooltip's hook in `src/tooltip/` tests its anchor for `:state(open)`.

## The prototype checkpoint

**Done 2026-12-21.** P1 is on `proto/fab-menu-1` at `db42192a4`, with its [report](https://github.com/ausginer/material-x/blob/db42192a4/.plan/fab-menu-1/fab-menu-p1-report.md), and the owner evaluated it ([_The owner's answers_](#the-owners-answers)). `RD-196`'s amendment settles its variants. The rest of this section is the task as it was given, both layouts included.

**A prototype comes before the production design,** as the owner answered [Q2](#q2--does-a-prototype-come-first), and as [Architecture prototypes](../../.agents/docs/agent-workflow.md#architecture-prototypes) says. Four things are new to the package, and the owner judges them by using them:

- **The open part:** a popover in which a second button takes the place of a FAB that stays in the page's layout. No element does that today.
- **The motion:** a transformation from one element to another, across the top layer's boundary, for three FAB sizes. The page states no timing (reading 8).
- **The interaction:** focus that moves to the close button, an order of focus that differs from what the eye reads (the close button is first and lowest), and `Tab` through items that close the FAB menu when focus leaves it.
- **One item element in two layouts:** items that are buttons in the floating layout and `mx-menu`'s items in the menu layout, which `mx-menu` drives today only for `mx-menu-item` (reading 13), and an element whose role, drawing and open part change with an attribute.

If any of the assumptions below fails, `RD-196` properties 4 to 7, 13 or 14 change, and with them the rows. The rows of _Tests by layer_ are written for the design as proposed, and the amendment after the owner's evaluation states the rows that change.

### P1 — the prototype task

**For an implementer,** in an isolated worktree that the coordinator assigns, on a branch of its own, `proto/fab-menu-1` if the owner shelves it. It starts from this branch, which has `origin/main` merged in after #872's merge as `a6e4a4d18`, so that `mx-fab`'s keywords and this plan are both there.

- **Build** `mx-fab-menu` and `mx-fab-menu-item` at the source paths of FM-D1, both layouts, from the store's sets, with two Storybook stories. The first has a page with a scrolling text, the FAB menu fixed at the window's bottom trailing corner with 16 margins, three items with icons, controls for `layout`, `size`, `color`, `extended` with a label, `tonal` and the direction, and a short window. The second is the page's web figure: an extended FAB at the window's top leading corner with `layout="menu"` and four items. The launch command is the package's Storybook recipe.
- **Read each assumption** in Chromium, Firefox and WebKit, and report each reading as an observation with its engine, or as not read:
  - **A1, the anchor:** the close button's top trailing corner is at the FAB's, within 0.5, for `regular`, `medium` and `large`, left to right and right to left, and after the window's size changes while the FAB menu is open.
  - **A2, focus:** a press on the FAB, `Enter` and `Space` move focus to the close button, the press included in WebKit, where a press doesn't focus a button. `Tab` goes through the items from the top and leaves after the last. `Escape`, the close button and an item each close the FAB menu and leave focus on the FAB.
  - **A3, scrolling:** with six items in a window 360 high, the items scroll, an item passes behind the close button, and `document.elementFromPoint` at the close button's centre is the close button while an item is under it.
  - **A4, the press outside and the second press:** a press outside closes the FAB menu once. A press on the close button closes it, and the release opens nothing.
  - **A5, the hidden FAB:** while the FAB menu is open, the FAB isn't in the accessibility tree (Chromium's tree by CDP), takes no press, and the host's box and the page's layout don't move.
  - **A6, the layering:** with the FAB menu in an ancestor that has `overflow: hidden` and below a later sibling with `position: fixed` and a `z-index`, the open part is drawn whole and on top.
  - **A7, the motion:** a candidate for `RD-196` property 11, with the springs and the items' order of entry that it uses, from a regular, a medium, a large and an extended FAB, and under `prefers-reduced-motion: reduce` by `RD-148`. Each engine is either recorded on video or described frame by frame.
  - **A8, the menu layout:** how `mx-menu` takes `mx-fab-menu-item` as its item, by one of `RD-196` property 13's two ways, with the change to `mx-menu` that it needs, if any, and the select's rows (`mx-select`'s files under `tests/`) run against that change. Then, with it: a press on the FAB, `Enter` and `Space` open the menu with focus on the first item, 4 from the FAB's part `impl`, below it or, at the window's bottom corner, on the side that has room. The arrow keys, `Home`, `End` and typeahead move focus through the items, an item's press closes the menu, `Escape` returns focus to the FAB, and a second press on the FAB closes the menu and opens nothing. Each item draws as an `mx-menu-item` with its icon leading. The FAB stays drawn, and in Chromium's tree by CDP it is a button, expanded while the menu is open, with a popup of type `menu`, and each item is a `menuitem`.
  - **A9, the change of layout:** `layout` changed while the FAB menu is open closes it, with focus on the FAB if it was inside. Changed while it is closed, the next press opens the new layout's part, and each item's role in Chromium's tree by CDP, its tab stop and its drawing are the new layout's.
- **Not required:** the spec, visual and accessibility rows, a mutation suite, the documentation, the site's files and the size reading.
- **Stop** after the prototype is pushed, with its commit, its source paths, the launch command and the readings in a report in this directory. Then the owner evaluates it, and the architect amends `RD-196` and this plan: property 4's mechanism, property 11's motion, property 13's way of taking the items, and each row of _Tests by layer_ that a reading changes.

## Stages

1. **P1,** the owner's evaluation and the architect's amendment. Done 2026-12-21.
2. **The production unit** on this branch, after unit 7 of the owner's review. It starts from the design and not from the prototype's files, and may take code from them and from the [patch](probes/layer.patch.txt). One pull request, in three steps, each a commit or more that passes its own rows:
   1. **The two shared hooks** of [FM-D4](#fm-d4--what-the-unit-takes-from-main), taken out of `mx-menu`. The rows of `tests/menu/` and `tests/select/` pass unchanged.
   2. **The two elements,** with their styles, tokens and motion, the first story, the entries of FM-D1 and the rows of `fab-menu.browser.test.ts`. Then the implementer pushes and stops for stage 3. Done with step 1, at `74f0d9452`.
   3. **The three changes and the rest,** after the owner's answer: [_The third step_](#the-third-step).
3. **The owner tries the closing** after step 2, in the unit's Storybook, in Firefox and in a Chromium browser, for each size and with `tonal`, and with the FAB menu in a box that clips, which the story offers. **Done 2026-12-26:** he accepts it with three changes ([_The owner's answers_](#the-owners-answers)), and `RD-196` is amended.

### The third step

**For an implementer,** on this branch, in this order. Steps 1 and 2 are done, at `74f0d9452`.

1. **Merge `main`,** which has #1097's bottom sheets since `46b437bc2`. They touch the same lists as this unit: `files.json`, `package.json`, `preflight-restore.css`, `react.ts` and the package's sweeps.
2. **The owner's three changes** (`RD-196` properties 5, 6, 11.2 and 11.4), with FM-T6 and FM-T10 as amended below. Commit them by themselves.
   - The comments that describe the old closing and the old area follow the code. The one at `fab-held` in `main.styles.css` says that the FAB takes over at once under reduced motion. The FAB is drawn at once there, but the close button covers it until its own fade begins, at about 0.26 s, because the delay of that fade isn't scaled.
   - The JSDoc's paragraph on placement says that in a window too short for the items the FAB menu opens at the items next to it.
3. **The rows that are left:** the accessibility, spec and visual files, and the package's sweeps, as [_Tests by layer_](#tests-by-layer) has them. The spec file needs the FAB menu's token packages in the registry of `tests/support/visual-contracts.node.ts`, and a row for them in its node test, as #1097 did for `bottom-sheet`.
4. **The documentation:** `fab-menu.mdx`, the JSDoc, and the [example of the web form](#fm-d5--the-example-of-the-web-form).
5. **The site's files,** as #1097 did them for its page: `components/fab-menu` in `packages/site/src/components/elements.ts`, the two elements in `components-entry.ts`, `content/fab-menu.ts` with the keywords of `repo:RD-195` property 2, and the number of pages in `tests/rows/components.node.test.ts`, which is 29 on `main`. The page's icon is already in `icons.ts`. `OPENED_BY_SCRIPT` in `pages.ts` doesn't get the FAB menu, because its own FAB opens it.
6. **The pull request** opens at the end, and the feature proof follows. The owner has asked for no second try.

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails. A row's page places the FAB menu at a corner of the window, with `position: fixed`, unless the row says otherwise. FM-T8 and FM-T9 were the menu layout's and are withdrawn. Their numbers aren't used again.

- **`fab-menu/fab-menu.browser.test.ts`**
  - **FM-T1, opening** (properties 2, 4 and 6): a press, `Enter` and `Space` on the FAB each open the FAB menu, with focus on the close button. While it is open, the FAB takes no press, and the host's box is the same as when it is closed. `focus()` on the host focuses the FAB when it is closed, and the close button when it is open. **Witness:** without the focus move, the press row fails.
  - **FM-T2, the order of focus** (property 6): `Tab` from the close button focuses the items from the top, and `Tab` from the last item leaves the FAB menu and closes it. `Shift+Tab` from the close button closes it. A script's move of focus to an element outside leaves it open. An arrow key moves no focus. **Witness:** with the close button after the slot in the shadow tree, the order row fails.
  - **FM-T3, closing** (property 7): a press on the close button, `Escape` and an item's press each close it and leave focus on the FAB. A press outside closes it. An item's `click` cancelled by a listener on the document leaves it open, and one stopped on the item before it reaches the host leaves it open. A press on the close button opens nothing on its release. **Witness:** without the close on an item's `click`, the item row fails.
  - **FM-T4, the attributes** (properties 2 and 3): `size`, `color` and `tonal` on the host are the inner FAB's, both ways, and `color` sets the close button's container colour and an item's. **Witness:** with `color` not written on the FAB, the colour row fails.
  - **FM-T5, placement** (property 5): the close button's top trailing corner is the FAB's for each size, in a left-to-right and a right-to-left page, and in a part of each whose direction is the other. It stays there after the window's size changes while the FAB menu is open. The last item's bottom is the close button's top less `close-button.between-space`, and the items are `menu-item.between-space` apart, each as wide as its content, aligned on the close button's trailing edge. A press beside an item, inside the open part's box, reaches the page under it. **Witness:** without the anchor, the `large` row fails.
  - **FM-T6, scrolling** (properties 5 and 6), with six items in a window too short for them, for `regular` and for `large`. _(Amended 2026-12-26.)_
    - **The area:** its bottom edge is the FAB's. **Witness:** with the area ending at the close button's bottom edge, the `large` row fails.
    - **The start:** after the first opening, and after a new opening that follows a scroll to the top, the items are at the end of their scrolling, with the last item `close-button.between-space` above the close button. **Witness:** without the scroll at an opening, both fail.
    - **The scrolling:** the first item can be scrolled into view. At a scroll position between the two ends, the element at the close button's centre is the close button while an item is under it. A press on an item that is partly behind the close button scrolls nothing. **Witness:** with the items' scroll container ending above the close button, the row that finds an item under the close button fails.
    - **`Tab` through the six,** from the close button: each focused item is whole in the area and clear of the close button. **Witnesses:** without the reveal of the focused item and without the scroll padding at the end, it fails. Without the reveal alone, it fails in Firefox alone, so the implementer runs that witness there. With the close button's height in place of the FAB's in the scroll padding, the `large` row fails.
    - **`Tab` during the opening,** with the motion held at its start: when it has ended, the first item is whole in the area. **Witness:** with the reveal reading the drawn box, it fails in WebKit alone (reading 31), so the implementer runs this row and its witness there.
  - **FM-T7, the layering** (property 4): inside an ancestor with `overflow: hidden` and below a later `position: fixed` sibling with a `z-index`, the element at each item's centre is that item. **Witness:** without `popover` on the open part, the row fails. During closing, the open part takes no press, so `elementFromPoint` can't see it: the row for property 11.5 stops the motion and reads what is painted at the last item, inside the same ancestor and below the same sibling. **Witness:** without the layer, it fails.
  - **FM-T10, the closing animation** (property 11.2 and 11.3), after a press on the close button, `Escape`, an item's press, a press outside and `Tab` out, and for `large` and `tonal`. Read in each frame from the close to the end:
    - at least one frame draws the close button between its own size and the FAB's, with its corner at the FAB's, and one draws an item partly transparent;
    - the FAB isn't drawn in a frame in which the close button hasn't the FAB's size and shape;
    - the item furthest from the FAB is never less transparent than one nearer to it;
    - the close icon has its full opacity and no rotation of its own _(added 2026-12-26)_;
    - at the end the FAB is drawn, with the close button's last colour as its own, and the open part has no box.

    **Witnesses:** without the closing state, the first item fails. With the FAB drawn from the close on, the second fails. With a closing rule that turns or fades the close icon, the fourth fails.

  - **FM-T11, during closing** (properties 7 and 11.4): focus is on the FAB, which is announced as collapsed. The close button and the items take no press and no focus. A press on the FAB opens the FAB menu again, with focus on the close button and the FAB hidden after the motion has ended. **Witness:** with the end of the first closing not checked against the new opening, the last reading fails.
  - **FM-T12, removal** (property 7): a FAB menu that is removed while it is open, and one that is removed while it is closing, is closed when it is connected again, with its FAB drawn and collapsed, and a press opens it. **Witness:** with the state cleared by the popover's events alone, the first row fails.
  - **FM-T13, what opened above stays above** (property 11.5): a page's popover that opens over the open FAB menu, and one that opens during closing, are painted over the closing part. **Witness:** with the layer hidden and shown again at the close, the first row fails.
  - **FM-T14, inside a page's own surface** (properties 4 and 7): in a page's open `auto` popover, opening the FAB menu leaves that popover open, and `Escape` closes the FAB menu alone. **Witness:** without `popover` on the open part, the `Escape` row fails.
  - **FM-T15, the state `open`** (property 12): the host hasn't it before the first opening. It has it in the `focusin` that a press on the FAB gives the close button, and while the FAB menu is open. It hasn't it in the `focusin` that gives the FAB its focus back, after a press on the close button, `Escape` and an item's press, nor in any frame of closing. A press on the FAB during closing gives it again. A FAB menu that is removed while it is open hasn't it out of the document, nor when it is connected again. The row reads the two `focusin` events on the shadow root, because a move of focus between the close button and the FAB doesn't leave it. **Witnesses:** with the state cleared at the end of closing, the reading at the FAB's `focusin` fails. With the state changed by the popover's events alone, the removal fails.
  - **FM-T16, a tooltip after the closing** (property 12): in an `mx-tooltip`, a key opens the FAB menu, `Tab` moves to an item, and `Escape` closes it. The tooltip is closed while the FAB menu is open, and shows on the focus that returns to the FAB. It passes with and without #1014's repair. **Witness:** with the repair on `main`, it fails when the state is cleared at the end of closing. Without the repair, no mutation of the state fails it, and FM-T15 is the state's witness.
  - **FM-T17, a tooltip over the open items** (property 12, and #1014): in an `mx-tooltip`, a key opens the FAB menu, and the pointer enters an item and stays longer than the tooltip's delay. The tooltip is closed, and one `Escape` closes the FAB menu. The unit that merges second writes it ([FM-D6](#fm-d6--the-state-open-and-a-tooltip-around-the-fab-menu)). **Witness:** without the state, it fails.
- **`fab-menu/fab-menu-a11y.browser.test.ts`:** property 8, in Chromium's tree by CDP and in the three engines through the elements' roles and states, as `menu-a11y.browser.test.ts` does. The FAB is a button named by the host's `aria-label`, and in another row by its `aria-labelledby`, collapsed. Open, the close button is a button with the same name, expanded, and the FAB isn't in the tree. Each item is a button named by its label. The host's `aria-describedby`, and in another row the text of a tooltip around the FAB menu, describe the FAB while it is closed and the close button while it is open. **Witness:** without the forwarding of descriptions, both fail.
- **`fab-menu/fab-menu.spec.browser.test.ts`** (`test-visual-contract`): each token of `RD-196` property 10 compares with the drawn value, in each colour set, the states' elevations and state layers included, through the package's `effective` for a selected token. The close glyph's size is the token's. The motion's springs and durations compare with tproc's motion table, by `RD-86` property 2.
- **`fab-menu/fab-menu.visual.browser.test.ts`:** closed, and open with three items, for each colour, in both directions. The owner records the baselines (`RD-13`).
- **The package's sweeps.** Those that read `files.json` take the two elements by themselves: the runtime-shape snapshot of `traits-baseline`, `package-entries` and `preflight-restore`, whose sheet lists the tags. These need an entry, and an implementer looks for others by the tag of a neighbour such as `mx-fab`:
  - `axe.browser.test.ts`, closed and open;
  - `default-keywords.browser.test.ts`, for `size` and `color`;
  - `focusable.fixtures.ts`, for `RD-203`'s rows on the state `focus-visible` and the tooltips' rows;
  - `private-properties.browser.test.ts`;
  - `first-paint.browser.test.ts`, with a closed FAB menu, for FM-D3's item on `anchor()`;
  - `reduced-motion.browser.test.ts`, where the opening and the closing move nothing and still fade (`RD-148`), and the close icon keeps its full opacity through the closing (`RD-196` property 11.2);
  - `forced-colors`.
- **`mx-menu`'s and `mx-select`'s rows** pass unchanged after step 1. Their existing rows on `Tab` and on an item's `click` are the witness of the two shared hooks.
- **The site's rows** for the new component.
- **The example of the web form owes no row.** It is `RD-179`'s pattern, whose rows exist, and the unit's return says that the implementer opened it in the three engines: below the FAB, 4 from it, closed by a second press.

## Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `fab-menu/fab-menu`, `fab-menu/fab-menu-item` and `complete`, by composition (`CONTRIBUTING.md` §15). The prototype's figures are 10.28 kB, 3.85 kB and 57.47 kB, with both layouts and before the owner's review.

## What the unit delivers

On this branch, one pull request, with `Closes #883`, opened with `record-baselines`:

- `packages/material-x/src/fab-menu/`: the two elements, their styles and tokens, the trait module, their JSDoc, the hooks, `fab-menu.mdx` and `fab-menu.stories.tsx`;
- the two hooks in `packages/material-x/src/core/utils/`, and `src/menu/` calling them;
- `files.json`, `react.ts`, `package.json`'s `files`, `preflight-restore.css`;
- the site's files of [the third step](#the-third-step);
- the rows above;
- `RD-196`'s status sentence, and a report in this directory.

## Out of scope

- An item that is a link, and an item that expands into another surface by a container transform (Guidelines, _Behavior_, _Expanding_), which is the page's own motion.
- Any change to `mx-fab`, and any to `mx-menu` beyond the two hooks that move out of it.
- The tooltip's part of reading 27, which is [#1014](https://github.com/ausginer/material-x/issues/1014)'s repair: any change to `src/tooltip/`, to the select or to the FABs' states. The FAB menu's part is in the unit: the state `open` and its rows ([FM-D6](#fm-d6--the-state-open-and-a-tooltip-around-the-fab-menu)).
- A closing animation in Firefox and WebKit for `mx-menu`, which is #916's, and for `mx-dialog`, the snackbar and the tooltips, for which `RD-151`, `RD-152` and `RD-155` accept that they leave at once. _(Corrected 2026-12-21: it said that the three decisions accept it for `mx-menu` too.)_
- `architecture.md`, `accessibility.md` and the README's list: a documentation unit after the merge, with its own pull request, which has [its texts here](#the-project-documents-after-the-merge).

## Dependencies

**None is left** on 2026-12-26: unit 7 (#900), #1014's repair (#1103) and the bottom sheets (#1097) are on `main`, and FM-T17 is in the unit's rows. What follows is as it was planned.

- **Unit 7 of the owner's review** (#900, `material-x/component-hooks-1`) merges first, and unit 6 (#996) before it, as the owner answered its [Q1](../owner-review-2026-12-21/owner-review-plan.md#the-owners-question). Units 1 to 5 are on `main`. The unit then merges `main` into this branch. Production doesn't wait for unit 8.
- **Not #1014.** Its repair can merge before or after this unit, and [FM-D6](#fm-d6--the-state-open-and-a-tooltip-around-the-fab-menu) says what each order owes.
- **Nothing else.** The bottom sheet's branch has the same layer around a dialog (`RD-197`), and neither unit needs the other's code.
- **#872** (pull request #889) merged on 2026-12-20 as `a6e4a4d18`, and gave `mx-fab` the keywords that `RD-196` property 2 takes.
- **The site's units,** which came first by the owner's order, are on `main` (#884 and #896).

## Questions for the owner

### Q1 — Which form is the element?

The page has the expressive FAB menu and a web form (readings 1 and 7), and the epic has the owner confirm a component in the web spec before its implementation.

**Answered 2026-12-20: (c), with the owner's change** that an attribute chooses the form, not the window's width ([_The owner's answers_](#the-owners-answers)). **Replaced 2026-12-21, after P1:** (a). The web form is `mx-fab` with `mx-menu`, and `RD-196` properties 1 and 13 apply it. The options as they were put:

- **(a) The expressive FAB menu as `mx-fab-menu`,** and the web form as `mx-fab` with `mx-menu`, which the FAB menu's page shows. **Recommended:** it is the form that the page specifies, with its anatomy, its measurements and its six token sets, and the one that `repo:RD-90` property 2 makes an element. The web form needs no element: the package already opens an `mx-menu` from a button (`RD-171`, `RD-179`), and the page gives it only a gap of 4.
- **(b) The web form alone:** no new element, and `fab-menu.mdx` with a story of `mx-fab` and `mx-menu`. Nothing draws the FAB menu's token sets, and the epic's item closes with no element, an exception to `RD-90` property 2 that `RD-90` property 4 makes the owner's.
- **(c) One element that draws both forms,** the web form on a large window. Its role, its keys and its focus would change with the window's width, and the page draws the web form from an extended FAB, which its own guidelines rule out.

### Q2 — Does a prototype come first?

**Answered 2026-12-20: (a).** The options as they were put:

- **(a) P1, then the owner's evaluation, then the production unit.** **Recommended,** for [the three reasons above](#the-prototype-checkpoint).
- **(b) The production unit at once,** with P1's readings as the implementer's own checks, and a stop if an assumption fails.

### Q3 — Does the menu layout open on a press?

The owner's reading has the desktop form _"the menu simply unfolded by default, with nothing dynamic about it"_. The page has the FAB open the menu (reading 11), and `RD-196` property 13 follows the page.

**Answered 2026-12-20: (a).** The menu layout is gone since 2026-12-21, and the example of the web form opens on a press in the same way. The options as they were put:

- **(a) The FAB opens the menu on a press, and nothing transforms.** **Recommended:** the page says so twice, its guidelines conceal the actions until they're needed, and it is `mx-menu` from a button, which the package and its users already know. _Nothing dynamic_ holds: the FAB stays, and the menu has only its own entry and exit.
- **(b) The menu is drawn open while the FAB menu is in the page,** with no press, as a list below the FAB. The FAB then opens nothing, a menu that is always open has no closing and no `Escape`, and a page that wants that draws a list or buttons. `RD-196` property 13 would be rewritten, and A8 and FM-T8 with it.

## Record entries

- **[`repo:RD-196`](../decisions/RD-196.md)** — proposed, revised on the owner's answers to Q1 and Q2, and amended on his evaluation of P1. `.scripts/next-id.sh` handed out the number on 2026-12-20.

## Proposed queue items

For the coordinator, in [`work-queue.md`](../../.agents/docs/work-queue.md)'s form:

1. **#883 is blocked by unit 7 of #900,** and by nothing else.
2. **After the merge, a documentation item:** _`architecture.md`, `accessibility.md` and the package's README don't list `mx-fab-menu` and `mx-fab-menu-item`. When done, each has the text of the FAB menu's plan. Size: small._
3. **Done:** the third question of the kinds, by #965.
4. **Done,** as [#1014](https://github.com/ausginer/material-x/issues/1014), whose decision is #1015. If the FAB menu merges first, #1014's repair also owes FM-T17. The item was: _A tooltip around a select shows over the open list. When a key opened the list and the pointer then enters an option, the tooltip shows, and the first Escape closes the tooltip and not the list. An open FAB menu will do the same. Read on `main` at `be900149d` in the three engines ([readings](checks/layer.txt), part I)._

## The third question of the kinds

**Decided on `main`.** [`repo:RD-226`](../decisions/RD-226.md) property 5 has the question, and its check makes `mx-fab-menu` a host box and `mx-fab-menu-item` a native container (#965). This section gave the text for that unit, and nothing of it is left to do.

## The project documents, after the merge

For the documentation unit of the second queue item. The texts are for `main` at `be900149d`, and this branch doesn't change the documents.

**`.agents/docs/architecture.md`, §Components:**

- **_Native container_,** the list after _"Today these are"_: `mx-fab-menu-item` after `mx-link-fab`.
- **_Host box_,** the list after _"Today these are"_: `mx-fab-menu` after `mx-connected-button-group`. After the sentence on `mx-tabs`:

  > `mx-fab-menu`'s host takes no focus: its parts and its items do. Its shadow root delegates focus, so `focus()` on the host reaches the FAB while the FAB menu is closed and the close button while it is open ([`repo:RD-196`](../decisions/RD-196.md) property 2).

- **_Every component is controlled_,** point 3: `mx-fab-menu` after `mx-menu` in the list of the components that open a surface, and _"[`repo:RD-196`](../decisions/RD-196.md) property 12"_ in the list of records.
- **The sentence on what the package contains:** _"FAB menus"_ after _"FABs"_.

The links above are relative to this plan. In `architecture.md` they are `../../.plan/decisions/RD-196.md`.

**`packages/material-x/README.md`,** the list of elements: `mx-fab-menu` and `mx-fab-menu-item` after `mx-link-fab`.

**`.agents/docs/accessibility.md`,** a section after _FAB_:

> ## FAB menu
>
> ### Fulfilled requirements
>
> - The FAB is a button with `aria-expanded="false"`, and the close button that takes its place a button with `aria-expanded="true"`. One of them is in the accessibility tree at a time. Both take the host's `aria-label`, `aria-labelledby` and `aria-describedby`, and a tooltip's text.
> - Each `mx-fab-menu-item` renders a native `<button>` as `.host`, named by its label.
> - Opening focuses the close button. Tab then goes through the items from the top, and an item that takes focus is scrolled clear of the close button. No arrow key moves focus.
> - The close button, Escape, a press outside, Tab out of the FAB menu and an item's activation close it. Focus that was in it returns to the FAB at once, and nothing of the closing part takes focus or is in the tree.
> - Under `prefers-reduced-motion: reduce`, the opening and the closing fade and move nothing.
>
> ### Missing requirements
>
> - **The page names the FAB menu,** with `aria-label` or `aria-labelledby`. `[Docs]`

The documentation unit adds the source and the test files that each item cites, as the document's other sections have them.

## Revisions

- **2026-12-20** — written.
- **2026-12-20** — revised on the owner's answers to Q1, (c) with the form chosen by an attribute, and Q2, (a), with `RD-196`: _The answer in short_, _The owner's answers_, readings 7 and 11 to 14, FM-D1 to FM-D3, the prototype checkpoint and P1's build and readings A7 to A9, the stages, FM-T4, FM-T8, FM-T9 and the accessibility, spec and visual rows, _Out of scope_, _Dependencies_, the answers under Q1 and Q2, and Q3.
- **2026-12-20** — on the owner's answer to Q3, (a), and his acceptance of `floating` as the default and of an extended FAB in both layouts: the header, _The answer in short_, _The owner's answers_, reading 11, P1's starting point, _Dependencies_, the proposed queue items and the answer under Q3. `RD-196` gained a paragraph, and none of its properties changed.
- **2026-12-21** — amended on the owner's evaluation of P1, with `RD-196`: the header, _The answer in short_, _The owner's answers_, _Inputs_, the _Readings of the prototype_, FM-D1 to FM-D5, a note on the prototype checkpoint, the stages, all of _Tests by layer_, _Size_, _Out of scope_, _Dependencies_, the notes under Q1 and Q3, and the first queue item. **What went:** the `layout` trait and `FABLike` as the FAB menu's trait; the FAB's `label` slot; the menu layout's part, drawing and listeners; the writing of each item's role and drawing by the FAB menu, which FM-D3 had; `extended` and `label` in FM-T4; FM-T8, the menu layout, and FM-T9, the change of layout; the menu layout in the accessibility, spec and visual rows; and from _Out of scope_ a selected item in the menu layout and a layout chosen from the window's size. The text before it is this file at `6cce59887`.
- **2026-12-22** — for `recheck-1` of #960, with a paragraph and a reason in `RD-196`: the second and third queue items, and _The third question of the kinds_. No property, row or stage changed.
- **2026-12-23** — checked against `main` at `be900149d` for the start of production, with `RD-196`: the header, _The answer in short_, _Inputs_, reading 17's note, readings 23 to 28, FM-D1 to FM-D4, the stages, FM-T7, FM-T13, FM-T14, the accessibility row, the sweeps, the rows of `mx-menu` and `mx-select`, _What the unit delivers_, _Out of scope_, _Dependencies_, the queue items, and _The project documents, after the merge_. _The third question of the kinds_ points to `RD-226` in place of its text. **What went:** the plan's statement that the unit doesn't touch `src/menu/`. The text before it is this file at `449ba2965`.
- **2026-12-23** — for #1014, with `RD-196` property 12: the header, reading 27, the closing state in FM-D3, FM-D6, FM-T15 to FM-T17, _Out of scope_, _Dependencies_ and the fourth queue item. Reading 27 said that the tooltip shows again when a key's closing returns focus to the FAB, which was read from an item alone. **What went:** from _Out of scope_, _"A tooltip that shows over an open FAB menu (reading 27), which `mx-select` has too."_ The text before it is this file at `8d0a3b5eb`.
- **2026-12-26** — amended on what the owner decided after his try, with `RD-196`: the header, _The answer in short_, _The owner's answers_, readings 29 to 32, three items of FM-D3, the stages, _The third step_, FM-T6, FM-T10, the reduced-motion row, _What the unit delivers_ and _Dependencies_. **What went:** the list of step 3 in the stages, which _The third step_ replaces, and from FM-T6 its one size, _regular_. The text before it is this file at `74f0d9452`.
