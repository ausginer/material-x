# `mx-fab-menu` and `mx-fab-menu-item` — plan

**Planned 2026-12-20 by the architect, on `material-x/fab-menu-1`,** for #883, a member of epic #420, requested by the coordinator. Read at `origin/main` `5890ad549`. The decision is [`repo:RD-196`](../decisions/RD-196.md), proposed on this branch, and this plan restates none of its properties. The labels `FM-…` are local to this plan. The implementation waits for the site's units, and nothing here depends on when it starts, except #872, which has merged (_Dependencies_). **Revised 2026-12-20** on the owner's answers to Q1 and Q2 ([_The owner's answers_](#the-owners-answers)), and `RD-196` with it, and **again on 2026-12-20** on his answer to Q3 and his acceptance of `floating` as the default and of an extended FAB in both layouts, which change none of `RD-196`'s properties. **Amended 2026-12-21** on his evaluation of the prototype P1, and `RD-196` with it: the element is the floating form alone, and the closing animation is owed. **Amended 2026-12-23** against `main` at `be900149d`, and `RD-196` with it: the closing stands in a layer of its own, and the unit starts when unit 7 of the owner's review has merged. **Amended again 2026-12-23** for [#1014](https://github.com/ausginer/material-x/issues/1014), and `RD-196` with it: the FAB menu has the custom state `open`, which a tooltip around it reads. **Amended 2026-12-26** on what the owner decided after he tried the closing, and `RD-196` with it: three changes, which step 3 of the unit makes ([_The third step_](#the-third-step)). **Amended again 2026-12-26** on his decision after he tried the closing of the implemented unit, and `RD-196` with it: one button in place of two, which step 4 of the unit makes ([_The fourth step_](#the-fourth-step)). **Amended a third time 2026-12-26** on two questions of the implementer, and `RD-196` with it: what `mx-fab` draws counts for the close button, and the button's size doesn't jump in WebKit while its elevation moves. **Corrected 2026-12-28** on a reading of the implementer: what the `first-paint` row shows of FM-D3's rule on `anchor()`. **Amended 2026-12-28** on the second feature proof, and `RD-196` with it: one registered number moves the button's size and corners, and step 5 of the unit is left ([_The fifth step_](#the-fifth-step)). **Amended again 2026-12-28** for what the merge of #1200 leaves to this unit, and `RD-196` with it: the close button draws the focused state layer and the pressed elevation, and an item that a page's own element shows by itself takes a press. Step 6 of the unit is left ([_The sixth step_](#the-sixth-step)). **Amended a third time 2026-12-28,** and `RD-196` with it: no key but `Escape` acts at the FAB while it has the focus only for an item's `click`, which step 6 makes too. **Amended a fourth time 2026-12-28** on the fourth feature proof: FM-T24 has a row for each part of that rule. `RD-196` doesn't change. Step 7 of the unit is left ([_The seventh step_](#the-seventh-step)).

## The answer in short

- **`mx-fab-menu` is the page's expressive FAB menu alone:** a FAB that turns into the close button, below pill items (`RD-196` property 1). It has `size`, `color` and `tonal`, an `icon` slot, and its items. `layout`, `extended` and the `label` slot are gone.
- **One button, closed and open** (`RD-196` property 4, by the rule of [`repo:RD-259`](../decisions/RD-259.md)). The `mx-fab` moves between its own size and the close button's circle, and its two icons change into each other. The second button, its colors and the takeover at the end of closing go.
- **The page's web form is `mx-fab` with `mx-menu`,** which the FAB menu's documentation shows as an example with an extended FAB (property 13). No element changes for it.
- **The prototype's motion and other choices are accepted,** except the closing animation. Two closings with a second button didn't satisfy the owner, and the design with one button is his (property 11).
- **The closing is drawn above the page in every browser** (properties 4 and 11.5), also where the FAB menu is in a container that clips.
- **The production unit moves two rules of `mx-menu` into shared hooks** ([FM-D4](#fm-d4--what-the-unit-takes-from-main)), changes nothing else of `src/menu/` and nothing of `src/fab/`. The FAB menu's slots are ordinary ones. Nothing needs manual slot assignment, a `MutationObserver` of its own or a `ChildContext`.
- **The unit's fourth step is left** ([below](#the-fourth-step)): the one button first, then **the owner tries the closing again in Storybook**, and then the rest. The pull request merges after his answer, and he merges it himself. _(2026-12-28: he accepted the closing. [The fifth step](#the-fifth-step), on the second feature proof, is done, and the third proof has no finding. [The sixth step](#the-sixth-step) is done too, and the fourth proof accepts it with its images. [The seventh step](#the-seventh-step) is left: the merge of `main`, and rows.)_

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

Later on 2026-12-26, after he tried the closing of the implemented unit, written down by Mx Architect Explainer and relayed by the coordinator:

- **He doesn't accept the closing.** The close icon stays on a finished button and then changes within two or three frames, and with a pointer on it the button goes darker and then lighter.
- **One button in place of two.** The `mx-fab` is the button in both states. It moves between the FAB's size and shape and the 56px circle with its top trailing corner in place. Both icons are in it and change into each other while it moves. Focus stays on it when the FAB menu opens by it, a press on it closes the open FAB menu, and the items scroll behind it.
- **What stays:** the items end at the FAB's bottom edge, and an opening starts at the items next to the FAB.
- **The time and the turn of the icons are the unit's.** He likes the probe that he saw, which turns both icons and cross-fades them in 0.2 s.
- **The rule** that one part of a component is always the same element, in `CONTRIBUTING.md`, by this pull request ([`repo:RD-259`](../decisions/RD-259.md)).
- **He sees the closing again before the merge,** and merges #1157 himself.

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

### Readings of one button

By the architect on 2026-12-26, in Chromium, Firefox and WebKit, of the unit at `26d7295e5` with a [patch](probes/one-button.patch.txt) that has one button. The [readings](checks/one-button.txt) name the part of each. The probes are `probes/one-button-*.browser.test.ts.txt`.

33. **The structure works.** The FAB is in the items' popover, and that popover and the layer have `display: contents` while they are closed. For each size, with and without `tonal` and in both directions, the button's corner is the closed FAB's in every frame, the host's box doesn't change, the last item is 8 above the button, and the items' area ends at the FAB's bottom edge (part _one_, A).
34. **No frame of the closing jumps.** A `large` FAB grows from 56 to 96 with no step at the end, with an overshoot of 0.6 that is the spring's own. The icons cross while it moves, and a `tonal` FAB's color goes with it (A). In a box that clips, under a later element, and below a page's popover, the drawing is whole ([Chromium](checks/one-button-closing-chromium.png), [Firefox](checks/one-button-closing-firefox.png), [WebKit](checks/one-button-closing-webkit.png)).
35. **Presses, keys and focus** (B, C, D): a press opens, a second closes, one during closing opens again from what is drawn, and one during opening closes. Focus stays on the FAB. `Tab` goes from the FAB to the items from the top and out, and `Shift+Tab` back to the FAB and out. In a window 300 by 260, every item that `Tab` focuses is at least 8 above the button, for the three sizes ([picture](checks/one-button-short-window-chromium.png)).
36. **The hover layer stays** at 0.08 through each opening, closing and `Escape`, with a pointer that rests on the button (part _hover_).
37. **A tooltip around the FAB menu** closes at the opening, stays closed while the pointer is on an item, and one `Escape` closes the FAB menu. It shows when `Escape` returns focus from an item, and not after a press (E).
38. **Around and above** (part _two_): `Escape` closes the FAB menu alone in a page's popover and in a modal dialog. A FAB menu in a dialog that closes and opens again is closed and works. A removal, open or during closing, leaves it closed. A page's `--md-fab-container-width` and `-height` and its own `anchor-name` on the host change nothing else.
39. **A dialog that opens over it closes it** in the three engines, by `showModal()`, by `show()` and from a script without an item (part _three_, S). The patch sees WebKit's silent close by an animation of 1ms that starts when the open part stops matching `:popover-open`. The unit's animation takes 0s, and its `animationstart` fires too.
40. **Focus after a dialog** (Q): without a repair, a dialog from an item's `click` leaves focus on `<body>` in the three engines, also when it opens in a `setTimeout` of 0. An `mx-menu` does the same. With the FAB focused before the page's listeners, focus returns to the FAB in every case. A `click` that is cancelled or stopped leaves the FAB menu open and focus on its item (Y).
41. **A long label** wraps, whole, and starts 16 from the window's edge at 320 ([picture](checks/one-button-label-webkit.png)). With the FAB at the window's leading edge, the items still run out of the window, by 118 at most (L).
42. **`zoom`** of 0.75 and 1.5: each focused item is clear of the button by at least 8 of its own pixels (Z). The patch scales the offset in `useRevealedFocus`.
43. **Reduced motion:** nothing moves, the icons and the items fade, and no frame is without an icon (M).
44. **Chromium's tree** has one button, collapsed and then expanded, with the page's name and description, and no item while it closes (T).
45. **An `<svg>` in `mx-fab`'s `icon` slot is white on white in Chromium's forced colors,** and so the close glyph is, which was in a native button of its own before. A `fill` with a system color repairs the glyph. The same is true of a page's `<svg>` in `mx-fab` and `mx-icon-button` (part _four_, F2). It is an emulation, and wasn't read in Windows.
46. **The press wave keeps the size that the button had at the press** (part _four_, W). When a press closes a `medium` or a `large` FAB menu, the wave doesn't reach the grown FAB's far corner, and its edge shows, at an opacity of 0.1 or less, until it has faded at about 0.38 s ([picture](checks/one-button-wave-chromium.png)). The probe that the owner saw uses the same `mx-fab`, so it should have the same wave, which wasn't read.
47. **WebKit's `mx-select` stays open by its state** when a dialog opens from a script over its open list: the list is gone, and `:state(open)` stays, also after the dialog has closed. Chromium and Firefox clear it (Q). It is the cause of reading 39 in another component.

**Not read:** Safari, a screen reader, a touch screen, the size, and the package's own rows on the patch.

### Readings of the FAB's states, and of the size while the elevation moves

By the architect on 2026-12-26, in Playwright's Chromium, Firefox and WebKit, of the unit at `1e6a905ef`.

48. **`mx-fab` departs from its own sets in two states** ([readings](checks/fab-states.txt), [probe](probes/fab-states.browser.test.ts.txt)). Focused by the keyboard, it draws no state layer, and the sets have 0.1. Pressed by a mouse, it keeps level 4, and the sets have level 3. It is the same in the three engines, in each color, with `tonal`, extended and as a link. `mx-button`, `mx-button-card` and `mx-assist-chip` draw both.
49. **In WebKit, the open button's size jumps when its elevation moves** ([readings](checks/size-and-elevation.txt), part two, [probe](probes/fab-menu-size-and-elevation.browser.test.ts.txt)). When the pointer arrives and the press follows at once, a `large` button is 56 wide from the first frame. When the pointer leaves soon after the press, it goes from 96 to 56, or back, within one frame. The corners of `regular` jump in the same way. With a pointer that rests, nothing jumps. Chromium and Firefox have no jump.
50. **The cause is WebKit's** (the same readings, part one, [probe](probes/size-and-elevation.browser.test.ts.txt)). While a registered custom property of an element moves, some of its other moving properties take their end values. A `padding` of which one side moves shows it on a page of one button. A `padding` computed from a registered length that moves itself doesn't.
51. **Two forms remove the jump** (part two). With no transition of the elevation, the shadow steps in every engine. With the two paddings and the corner radius as registered lengths that move, the elevation keeps its motion, and the size and the corners move by their springs in the three engines. _(Under a `zoom` the second form is wrong in Firefox: reading 52.)_

**Not read:** Safari, a press by touch, and a Mac.

### Readings under a `zoom`, and of focus around a script's dialog

By the architect on 2026-12-28, in the three engines, of the unit at `c7ecfb885` ([readings](checks/number-and-zoom.txt)).

52. **In Firefox a `zoom` applies twice to a registered length** (part 1, [probe](probes/number-and-zoom.browser.test.ts.txt)), so the button's size and corners are wrong closed and open, and the opening and the closing have their end size from the first frame. The host, the items and an `mx-fab` beside it are right.
53. **One registered number in place of the three lengths is right** at `zoom` 0.75, 1, 1.5 and 2, for each size, closed, open and in motion (part 2, [patch](probes/open-number.patch.txt)). At `zoom: 1` each held size and corner is the one of the three lengths, also while the elevation moves in WebKit. In `tests/fab-menu`, three rows fail on it, which name or count the registered properties (part 4).
54. **`focus()` on the host does nothing in Chromium and Firefox while an item has focus,** and focuses the FAB in WebKit (part 3, [probe](probes/focus-of-the-host.browser.test.ts.txt)).
55. **After a dialog that a script opened while an item had focus,** `focus()` on the host in the dialog's `close` event focuses the FAB in the three engines, after `showModal()` and after `show()` (part 3).

### Readings with #1200 and #1175

By the architect on 2026-12-28, in the three engines, of the unit at `a43577f55` merged with `main` at `764018422` ([readings](checks/after-1200.txt), [probe](probes/after-1200.browser.test.ts.txt)).

56. **The close button draws the focused state layer and the pressed elevation with no change of the FAB menu's code** (part 1). The spec file passes in the three engines with the two states added to the close button's.
57. **Three present rows of motion fail, and no other row that was run** (part 1): the one on the state layer by the keyboard, in Chromium and WebKit, and the two on opening where the pointer arrives and the press follows, in WebKit. They are the rows of [#1176](https://github.com/ausginer/material-x/issues/1176) property 4. Part 1 names the files that weren't run.
58. **What a person sees of it** (part 2): by the keyboard, the state layer is at 0.1 from the first or second frame to the end, with a pointer on the button or without one. A button under the pointer that is held down goes from elevation level 4 to 3, and back to 4 while it moves after the release. Its size has no jump in either case. By a mouse alone, the layer stays at 0.08. When `Escape` closes a FAB menu that a mouse opened, with the pointer still on the button, the layer goes to 0.1 in Chromium and WebKit, which then show the keyboard's focus, and stays in Firefox.
59. **Items that a page's own element passes on work as the page's own do** (part 3): their order in the motion, `Tab`, focus for a dialog, the close and a cancelled `click`, with an open and a closed shadow root. **Items that are the fallback content of its slot take no press,** and don't move. A press goes through them and closes the FAB menu. With the press given by the item's own sheet, and a default for its place in the order, both are repaired.

### Readings of a key at an item's `click`

By the architect on 2026-12-28, in the three engines ([readings](checks/click-keys.txt)).

60. **A key that comes while the FAB has the focus for an item's `click` presses the FAB,** of the unit at `9c8ee1d3c` (part 1, [probe](probes/click-keys.browser.test.ts.txt)). <kbd>Enter</kbd> held on an item with a listener of 50 ms that cancels presses it 9 to 14 times in 16. One <kbd>Enter</kbd> does it when a page's `keydown` listener clicks the item. <kbd>Space</kbd> held on an item doesn't, because a button clicks at its release. With the [form](probes/click-keys.patch.txt), no such key presses the FAB, focus is on the FAB after a dialog, and the rows of `tests/fab-menu` pass.
61. **With `main` and the change of reading 59, the same holds** for items of the page, items that a wrapper passes on, and items of a wrapper's fallback content, with an open and a closed shadow root (part 2, [probe](probes/click-keys-items.browser.test.ts.txt)). A press on an item whose listener cancels, with one <kbd>Enter</kbd> or <kbd>Space</kbd> while the listener runs, closes the FAB menu without the form, and leaves it open with it. The form changes no result of `tests/fab-menu`: the rows of reading 57 fail with it and without it.
62. **The FAB matches `:focus-visible` for about a frame** at a canceled `click` by the keyboard, and its state layer can reach 0.1 there, with the form and without it (part 2, G5). The move of focus is property 7.2's and isn't new.

## Design

### FM-D1 — The files

- `src/fab-menu/fab-menu.ts` (`mx-fab-menu`) and `src/fab-menu/fab-menu-item.ts` (`mx-fab-menu-item`), each an entry in `files.json`, `react.ts` and `package.json`'s `files`, with their templates, their styles under `src/fab-menu/styles/`, their hooks under `src/fab-menu/hooks/`, one file each, `fab-menu.mdx` and `fab-menu.stories.tsx`.
- **The traits.** `size`, `color` and `tonal` are a trait of the FAB menu's own module (`RD-79`), with `mx-fab`'s types `FABSize` and `FABColor`. `mx-fab`'s `FABLike` isn't reused, because it also has `extended`.
- **`preflight-restore.css`** lists the two tags, which its node row requires.
- **The tokens** are one package of `md.comp.fab-menu`, and one for each colour, scoped by `color`'s custom state, with `tertiary`'s on `:host` as `RD-194` property 2 has a default. The items inherit them through the flat tree. _(Amended 2026-12-26: the close button's color sets and the FAB's start values go, because the FAB draws its own.)_

### FM-D2 — What each part draws

- **The host** is a host box (`RD-196` property 2), as large as its FAB, and draws nothing of its own. A page positions it, and FM-T5's rows do.
- **The FAB** is the shadow tree's `mx-fab`, in the open part, before the items. Its `icon` slot has two elements: the FAB menu's `icon` slot and the close glyph of reading 10. Nothing is in its default slot. Its state layer, ripple, elevation and focus indicator are `mx-fab`'s own, closed and open. _(Amended 2026-12-26.)_
- **The close button** is that FAB while the FAB menu is open. Three things of it change, each by a public way of `mx-fab`: its size by `--md-fab-container-width` and `--md-fab-container-height`, its shape by the part `impl`, and its color by leaving out `tonal`. _(Amended 2026-12-26.)_
- **The layer** (`RD-196` property 4) is around the open part in the template, and draws nothing.
- **An item** is a native `<button>` in the item's shadow tree, with the `icon` slot and the label's slot in one row, the tokens of `RD-196` property 10, a state layer, a ripple and the focus indicator.

### FM-D3 — What the element does

`RD-196` properties 4 to 8 and 11. These parts of the mechanism are for the implementer to keep or to replace, as long as the properties hold:

- **The slots are named and default ones.** `icon` goes to the FAB's `icon` slot, and everything else to the open part. The prototype assigned its children by hand only because an item went to one of two places.
- **The FAB menu gives its items nothing from script.** An item draws the opening and the closing from values that it inherits, and its delay from its place among the items alone. An icon written after the items changes no delay.
- **The layer** is shown just before the open part and hidden when the closing has ended. An opening during closing finds it shown.
- **The FAB's place is a box of the host's own,** of the closed FAB's size with a page's overrides of it, which the open part is anchored to. The FAB is out of the host's layout while the layer is shown. The size that the FAB has while it is open must not change that box. _(Added 2026-12-26.)_
- **The end of closing** comes when the motion of the button, of its icons and of the items has ended, under reduced motion too. A new opening and a removal end it as well. The items are inert from the close on. _(Amended 2026-12-26.)_
- **The transitions of the FAB's part** apply only while the layer is shown. The FAB menu's rule takes the place of `mx-fab`'s own list of transitions there, so it has to hold the elevation too, or the shadow jumps. _(Added 2026-12-26.)_
- **The size and the shape while the elevation moves** (`RD-196` property 11.3, readings 49 to 51): no `padding` and no `border-radius` of the FAB's part is in that list beside the elevation, or WebKit throws them to their end values. The size and the corners are computed from one registered number, 0 closed and 1 open, which moves on the spatial spring (`repo:RD-265`, reading 53). No registered length moves them, because of reading 52. The elevation keeps its transition. _(Amended 2026-12-28.)_
- **The order of an opening:** the layer and the open part are shown, then the script reads the FAB's style once, then the state `open` and what follows from it are set, all in the `click`. Without the read, WebKit has no opening motion, because an element whose ancestor enters the top layer has no earlier style there. With a read before both are shown, WebKit loses the items' scroll position. _(Added 2026-12-26.)_
- **A close without an event** (reading 39): the open part's own `:popover-open` is what counts, and a listener for the popover's events alone misses it. It works under reduced motion too. The unit has an animation of 0s on a closed open part whose layer is shown, and closes at its `animationstart`. _(Added 2026-12-26.)_
- **Focus for a dialog** (reading 40): the FAB has focus before a page's first `click` listener on the item runs. An item whose `click` leaves the FAB menu open gets its focus back, if it had it. _(Added 2026-12-26.)_ Until then, the FAB menu cancels each key event but `Escape`'s that goes to the FAB. _(Added 2026-12-28.)_
- **A rule that reads the anchor by `anchor()` applies only while the FAB menu is open or closing.** In WebKit, an element with one that has `display: none` keeps the page from drawing until every image has loaded (#858). The closed open part has `display: contents`, and WebKit doesn't hold the page for it ([readings](checks/first-paint-anchor.txt)), so the `first-paint` row can't show a breach of this rule there. The rule stays: a closed open part has no box to place, and with `display: none` in place of `display: contents` the same insets hold the page again. _(Corrected 2026-12-28.)_
- **The items' area and the close button's place are two things** (`RD-196` property 5). The open part ends at the closed FAB's bottom edge, and the items' two paddings at the end leave room for the closed FAB's height and not the close button's.
- **A long label** (`RD-196` property 5): the item's height token becomes its least height, and the label wraps. _(Added 2026-12-26.)_
- **The close glyph in forced colors** (reading 45) needs a system color of its own. _(Added 2026-12-26.)_
- **The scroll to the end** comes at each opening after the open part has a box, because a scroll position can outlive the close.
- **An item that takes focus during the opening** (`RD-196` property 6, reading 31): its place in the layout, which no `scale` or `translate` changes, is the one to scroll to. Whether the FAB menu's hook or `revealItem` reads it is the implementer's choice. If `revealItem` changes, the rows of its other callers pass unchanged.
- **The browser's own sheet gives a popover `height: fit-content`.** With insets at both ends, the open part needs `auto`, or it stands at the window's top.
- **What an item needs to work is in the item's own sheet,** and not in a `::slotted()` rule of the FAB menu, which doesn't reach the fallback content of a page's forwarded slot (`RD-196` property 15, reading 59). That is its press, and a delay for an item that has no place in the order. _(Added 2026-12-28.)_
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
| `RD-203` (on `main`) | The FAB menu's root and the item's delegate focus, so `useCore` gives both the state `focus-visible`, and both document it with `@cssstate`. The FAB menu has it while its FAB, a component itself, has the state, and not while an item has the focus. `mx-split-button` stopped delegating because a click in its empty space focused a button. The FAB menu's host is as large as its FAB, so its only such space is outside the FAB's rounded corners, and while it is open a press there is a press outside |
| `RD-204` (on `main`) | No call of `internals` on another element, and no `ChildContext`, because the FAB menu gives its items no value. `fabMenuItemReceivers` and the change to `menuItemLabels` go. The items are the slot's `mx-fab-menu-item` elements, and any other element there is slotted content |
| `RD-205` (unit 7) | The constructor finds the elements and connects hooks, and calls no `use`. The open part, with its opening, closing, layer and return of focus, is a hook with its own state in `src/fab-menu/hooks/` |
| `RD-206` (unit 7) | The aliases of the prototype's constructor go, an event's fields are destructured in the parameter when nothing else of it is used, and a kept state has its reason |
| `RD-207` (#996) | No `MutationObserver` of the FAB menu's own. `aria-label` is in the class's own `observedAttributes` and goes to the FAB through `useAttributes`. `aria-labelledby` and `aria-describedby` go to it by `useARIAReferences`, whose observer is one of the decision's exceptions. The prototype forwards only `aria-label` |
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

- **On closing, the popover's `beforetoggle` is early enough:** it fires before the platform returns focus. The popover's `toggle` comes too late, and so does the end of closing.
- **On opening, the state comes just after the popover is shown,** in the same `click` and before anything is drawn, because WebKit needs the order that FM-D3 has. `repo:RD-155` property 18 asks for the state _before the surface shows_. What it protects is a tooltip that would show over the open surface, and no frame is drawn between the two. _(Corrected 2026-12-26: this list said that `beforetoggle` serves both changes.)_
- **A removal from the document** fires neither event (reading 21), so the state goes there with the rest of property 7's.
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
2. **The production unit** on this branch, after unit 7 of the owner's review. It starts from the design and not from the prototype's files, and may take code from them and from the [patch](probes/layer.patch.txt). One pull request, in four steps, each a commit or more that passes its own rows:
   1. **The two shared hooks** of [FM-D4](#fm-d4--what-the-unit-takes-from-main), taken out of `mx-menu`. The rows of `tests/menu/` and `tests/select/` pass unchanged.
   2. **The two elements,** with their styles, tokens and motion, the first story, the entries of FM-D1 and the rows of `fab-menu.browser.test.ts`. Then the implementer pushes and stops for stage 3. Done with step 1, at `74f0d9452`.
   3. **The three changes and the rest,** after the owner's answer: [_The third step_](#the-third-step). Done, at `f1a6a4bae`.
   4. **One button,** with the owner's second try inside the step: [_The fourth step_](#the-fourth-step).
3. **The owner tries the closing** after step 2, in the unit's Storybook, in Firefox and in a Chromium browser, for each size and with `tonal`, and with the FAB menu in a box that clips, which the story offers. **Done 2026-12-26:** he accepts it with three changes ([_The owner's answers_](#the-owners-answers)), and `RD-196` is amended.
4. **The owner tries the closing again,** in the middle of step 4, and accepts it or changes it. Then the rest of step 4, the feature proof, and his merge of #1157.

### The third step

**For an implementer,** on this branch, in this order. Steps 1 and 2 are done, at `74f0d9452`.

1. **Merge `main`,** which has #1097's bottom sheets since `46b437bc2`. They touch the same lists as this unit: `files.json`, `package.json`, `preflight-restore.css`, `react.ts` and the package's sweeps.
2. **The owner's three changes** (`RD-196` properties 5, 6, 11.2 and 11.4), with FM-T6 and FM-T10 as amended below. Commit them by themselves.
   - The comments that describe the old closing and the old area follow the code. The one at `fab-held` in `main.styles.css` says that the FAB takes over at once under reduced motion. The FAB is drawn at once there, but the close button covers it until its own fade begins, at about 0.26 s, because the delay of that fade isn't scaled.
   - The JSDoc's paragraph on placement says that in a window too short for the items the FAB menu opens at the items next to it.
3. **The rows that are left:** the accessibility, spec and visual files, and the package's sweeps, as [_Tests by layer_](#tests-by-layer) has them. The spec file needs the FAB menu's token packages in the registry of `tests/support/visual-contracts.node.ts`, and a row for them in its node test, as #1097 did for `bottom-sheet`.
4. **The documentation:** `fab-menu.mdx`, the JSDoc, and the [example of the web form](#fm-d5--the-example-of-the-web-form).
5. **The site's files,** as #1097 did them for its page: `components/fab-menu` in `packages/site/src/components/elements.ts`, the two elements in `components-entry.ts`, `content/fab-menu.ts` with the keywords of `repo:RD-195` property 2, and the number of pages in `tests/rows/components.node.test.ts`, which is 29 on `main`. The page's icon is already in `icons.ts`. `OPENED_BY_SCRIPT` in `pages.ts` doesn't get the FAB menu, because its own FAB opens it.
6. **The pull request** opens at the end, and the feature proof follows. The owner has asked for no second try. _(He tried it again all the same, and the feature proof was stopped: the fourth step.)_

### The fourth step

**For an implementer,** on this branch from the commit of this amendment, in this order. The [patch](probes/one-button.patch.txt) shows one form that works. The code is the unit's own, and may take from it.

1. **One button** (`RD-196` properties 2 to 8 and 10 to 12), as FM-D2 and FM-D3 have it, with the rows of `fab-menu.browser.test.ts` below.
   - **What goes from the source:** the second button with its styles, its ripple, its hover rule and its takeover; the color sets of the close button, and the FAB's sizes and colors that it started from; the private closing state that hid the FAB, if nothing else needs it; and each comment and JSDoc sentence on a close button of its own. The JSDoc says that the FAB turns into the close button, that focus stays on it, and that `focus()` on the host focuses it, open or closed.
   - **What stays unchanged:** `src/fab/`, `src/menu/`, the two shared hooks and the ripple.
   - **The repairs of the feature proof** that touch the element: a close that the browser doesn't report, focus after a dialog, the long label, and `zoom`.
2. **The checkpoint: the owner tries the closing again.** The implementer commits, pushes, opens the FAB menu's story in Firefox and in Chromium first, and stops with the launch command and the story's address. The story has what the owner needs: each `size`, `tonal`, a direction, and the box that clips. He looks at:
   - **the closing** with a press on the button, with the pointer still on it, in Firefox and in a Chromium browser, for `large` and `large` with `tonal`: the icons' change, the colors, and the end;
   - **the time and the turn of the icons,** which are his to change: 212ms, and a quarter turn of each;
   - **the press wave,** whose edge shows for a moment on a `medium` and a `large` FAB that grows back (reading 46). The wave is the package's, so a change of it would be a unit of its own;
   - **a quick second press,** during the opening and during the closing.

   Nothing after this point starts before his answer, but for the merge of `main` and item 3. A change that he asks for within `RD-196` is the implementer's. Another one comes back to the architect.

3. **No jump while the elevation moves** (`RD-196` property 11.3), as FM-D3 has it, with FM-T10's item on it, in a commit of its own. _(Added 2026-12-26.)_ It may come before the owner's answer, if he isn't trying the closing from this branch at that moment. It changes what WebKit draws. In Firefox and Chromium the size and the corners move as before, so his try there stays valid.
4. **The rows that are left:** the accessibility and spec files, and the package's sweeps, as [_Tests by layer_](#tests-by-layer) has them now. The six spec rows on the focused state layer and the pressed elevation go.
5. **The visual rows and their images.** All nine images of #1158 are obsolete, and the coordinator closes that proposal. The unit has no recorded image of its own yet, so nothing is deleted on the branch. The rows are recorded again by `record-baselines`, which the pull request has.
6. **The documentation:** `fab-menu.mdx`, the site's page and the stories, as [below](#the-documentation-of-one-button).
7. **The pull request's description** follows the design with one button and says that it adds a rule to `CONTRIBUTING.md`. The implementer's report gets a section on this step, with the witness of each row that the design keeps from steps 1 and 2.

Then a new feature proof, on the whole unit. The owner merges #1157, and nobody arms it.

### The fifth step

**For an implementer,** on this branch from the commit of this amendment. The architect's rulings on the second feature proof are [below](#the-findings-of-the-second-proof). The code is the unit's own, and the [patch](probes/open-number.patch.txt) shows one form that works.

1. **One registered number moves the button's size and corners** (`RD-196` property 4, FM-D3). The three registered lengths and their comments go. The new comment gives both engines' reasons: WebKit's, why the padding and the radius have no transition themselves, and Firefox's, why no length is registered.
   - **FM-T22** is new.
   - **Three present rows change,** because they name what is registered: the two of the motion contract in `fab-menu.spec.browser.test.ts` and the one on the registered names in `fab-menu.node.test.ts`. No other row changes for this item.
2. **`reviewer-2`, `-3` and `-5` to `-8`,** as the review's required properties have them.
3. **Two sentences of documentation,** in the JSDoc of `fab-menu.ts` and in `fab-menu.mdx`:
   - where they say that `focus()` focuses the FAB: while focus is in an item, Chromium and Firefox leave it there. `fab-menu.mdx` says nothing of `focus()` today and needs the second sentence alone;
   - where they say that focus returns to the FAB after an item's dialog: a page that opens a dialog by itself, without an item's `click`, while the FAB menu is open calls `focus()` on the FAB menu at the dialog's `close` event.
4. **`main` is merged** once #1202 is on it, which has `repo:RD-265`. This pull request brings that decision's rule in `CONTRIBUTING.md`, and #1202 doesn't have it. The unit doesn't wait for #1202 to start.
5. **The six open images are recorded again,** after `reviewer-2`'s repair.
6. **The report** gets a section on this step, with the witnesses of FM-T22 and of the rows that `reviewer-3`, `-5` and `-6` change or add. Its statement that the repair of the jump changes nothing in Firefox is corrected: that was read without a `zoom`. `RD-196`'s last status sentence names #1157.

Then a feature proof of what this step changes. **The owner doesn't have to try the closing again:** at `zoom: 1` each size and corner of it is the same (reading 53).

**With #1200:** it merged first, on 2026-12-28, and [the sixth step](#the-sixth-step) has what this unit owes for it.

### The sixth step

**For an implementer,** on this branch from the commit of this amendment. Steps 1 to 5 are done.

1. **Merge `main`,** at `764018422` or later, and build `@ydinjs/core` again, which #1175 changed.
   - At `764018422`, `CONTRIBUTING.md` alone conflicts, where each side adds a row to the list of changes. Both sides' texts stay.
   - **The rule on registered properties** says there that the button family, the list items and the switch don't follow it yet. When [#1204](https://github.com/ausginer/material-x/pull/1204) is on `main`, that sentence goes. When this unit merges first, #1204 takes it out.
   - **The registered number keeps its name.** It is `--_fab-menu-button-open`, and `mx-fab` registers `--_unfolded`.
2. **The rows of [#1176](https://github.com/ausginer/material-x/issues/1176) r1, properties 3 and 4,** as FM-T10, FM-T21 and the spec rows below have them now. The issue is closed, and its two properties are this unit's. The FAB menu's source doesn't change for them (reading 56).
   - The comment on the parts in `fab-menu.spec.browser.test.ts` says that the open button draws the focused state layer and the pressed elevation of its set, as `mx-fab` does.
   - Another way to hold the motion in FM-T10's row is the implementer's to find. #1176 says what the row still has to read and what it has to fail on.
3. **An item of a page's own element** (`RD-196` property 15, FM-D3), with FM-T23. No other part of #1175 is owed: the FAB menu has no tab stop to choose, so it doesn't use `followForwardedSlots` and has no row in `roving-children.browser.test.ts`.
4. **The keys at an item's `click`** (the last rule of `RD-196` property 7.2, readings 60 and 61), with FM-T24. The [form](probes/click-keys.patch.txt) is one that works, not a draft of the code.
   - In `hooks/useItemClickFocus.ts`, from the `click` that moves the focus to the FAB until its two tasks have run, cancel each `keydown`, `keypress` and `keyup` at the FAB, but not `Escape`'s. Nothing at the item changes, and no condition asks which key it is, which item it is or how it was clicked.
   - The hook's JSDoc says the rule and its reason. `fab-menu.mdx` and the element's JSDoc don't change for it, and no present row does.
5. **The link to the menu's page** in `fab-menu.mdx` has `kind="Selection/Menu"`, because #1180 is on `main`. The site's rows run with its six categories.
6. **The runs,** after the merge: `tests/fab`, `tests/fab-menu`, `forwarded-children` and the package's sweeps in Chromium, the site's rows, and in WebKit the two rows of FM-T10 on the elevation with their witness.
7. **The images** are recorded again by `record-baselines` on the new head. A difference from #1194's is reported, because none is expected: no image has a focused or a pressed button.
8. **The report** gets a section on this step with the witnesses, and the status sentences of `RD-196`'s last two amendments name #1157.
9. **The description of #1157,** as [below](#the-description-of-1157).

Then a feature proof of what this step changes, with the images.

#### The description of #1157

- **The paragraph that starts _"What `mx-fab` doesn't draw, the open button doesn't either"_** is replaced by:

  > **The button draws the states of `mx-fab`** (#1176, repaired by #1200): a tint while it has the keyboard's focus, and a lower shadow while it is pressed. It does so closed, open and while it moves. Both came after the owner's try.

- **In the paragraph on the owner's try,** the sentences from _"After his try"_ to the end are replaced by:

  > After his try, four things changed. In WebKit, the button no longer jumps to its end size when the pointer reaches it just before the press or leaves it just after. The button has a tint and a lower shadow in two states, as the paragraph on the states of `mx-fab` says. When a page changes `size` while the button moves, the button has the new size at once. And a key that comes while an item's `click` listener still runs no longer presses the button, which closed the FAB menu.

- **In _Verification_, the item on the nine visual rows** is replaced by:

  > - **The nine visual rows** have no baselines on the branch yet. The images that #1194 proposes were recorded after the open rows began to wait for the end of the press wave, so they show a button at rest. The review reads them before the merge.

- **Also out of date there:** the item on the second feature proof, because the [third](../reviews/fab-menu-1/feature-proof-3-claude.md) found nothing against the change, the sizes, and what was run and not run. The implementer writes them from the runs of this step.

### The seventh step

**For an implementer,** on this branch from the commit of this amendment, in one pass and in this order. No source file of `src/fab-menu/` changes. Whether #1194 has merged into the branch by then doesn't matter: fetch first, and take it with the branch.

1. **Merge `main`,** at `ba8bee4a8` or later, which has #1164 and #1204.
   - At `ba8bee4a8` two files conflict: `visual-contracts.node.test.ts` and `visual-contracts.node.ts` in `tests/support/`. In each place this branch adds the FAB menu's entry and `main` the side sheet's. Both stay. In `visual-contracts.node.ts` the list of names and the list of imports keep one order, because the names are taken from the imports by position.
   - `tests/registered-lengths.node.test.ts` comes with #1204 and reads each registration in `src/`. `--_fab-menu-button-open` is a `<number>` in a form that its pattern reads, so nothing changes for it.
2. **The rule on registered properties** in `CONTRIBUTING.md`, Part I, _CSS_, loses its sentence _"The button family, the interactive list items and `mx-switch` don't follow the rule yet (#1201)."_ With #1204 they do. Nothing else of the rule changes, and the list of changes gets no row, because `main` never had the sentence.
3. **The rows that FM-T24 has gained,** in `fab-menu.browser.test.ts`, with a witness for each. The architect read that such rows pass, and that each witness fails its row, in the three engines ([readings](checks/click-keys-rows.txt), [probe](probes/click-keys-rows.browser.test.ts.txt)). The probe shows that the rows can be written and isn't a draft of them.
4. **The runs,** in Chromium: `tests/fab-menu`, `tests/fab`, the files directly in `tests/` and `tests/support`, the site's rows on its components, and the witnesses of item 3.
5. **The images aren't recorded again,** because the step changes nothing that a visual row draws. A FAB menu's visual row that fails in `verify` with #1194's images on the branch is reported.
6. **The report** gets a section on this step, and its witnesses a file in `checks/`.
7. **The description of #1157,** in _Verification_: the runs of this step; the fourth feature proof in place of the third, which accepts the element and its nine images; and in place of the item on the nine visual rows, that #1194 has their images.

Then a recheck of the merge's two resolutions and of the new rows, with their witnesses in the three engines.

### The documentation of one button

- **The FAB is one button.** Wherever `fab-menu.mdx`, the JSDoc and the site's page have a close button beside the FAB, they have the FAB that turns into the close button. In _Activation_, the FAB alone fires a `click` at the FAB menu itself. In _Accessibility_, the name and the description are the FAB's, and it is one button that is collapsed or expanded. Opening keeps focus on it. In _Anatomy_, the FAB has two icons, the page's and the element's own close icon.
- **The room that the items need:** above the FAB, and beside it toward the window's leading edge, because the items are aligned on the FAB's trailing edge and never move to another side. So the FAB menu belongs at the window's trailing edge. This is `reviewer-5`.
- **A long label** goes on to more lines.
- **A dialog from an item:** a page can open it in the item's `click`, and focus returns to the FAB when it closes.
- **The story's title is `Actions/FAB/Menu`,** with no space around `/`, by property 3 of `repo:RD-258` on `repo/site-categories-1` (#1163).
- **The link to the menu's page** has `kind="Selection/Menu"`, since #1163's repair (#1180) is on `main`. A `LinkTo` always has a `story`. _(Amended 2026-12-28.)_

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails. A row's page places the FAB menu at a corner of the window, with `position: fixed`, unless the row says otherwise. FM-T8 and FM-T9 were the menu layout's and are withdrawn. Their numbers aren't used again. The rows follow the design with one button since the second amendment of 2026-12-26, and _the button_ in them is the `mx-fab` in either state.

- **`fab-menu/fab-menu.browser.test.ts`**
  - **FM-T1, opening** (properties 2 and 4): a press, `Enter` and `Space` on the FAB each open the FAB menu, with focus on the FAB. The native button that has focus and takes the press is the same node closed, open and closed again. The host's box is the same as when it is closed. `focus()` on the host focuses the FAB in both states. A script's `click()` on the FAB, while another element of the page has focus, opens it too, with focus on the FAB. **Witness:** without the focus that the FAB menu gives its FAB, the row on the script's `click()` fails. _(Corrected 2026-12-26: the witness was the press row in WebKit. Playwright's WebKit gives a pressed button focus, so that row can't fail there.)_
  - **FM-T2, the order of focus** (property 6): `Tab` from the FAB focuses the items from the top, and `Tab` from the last item leaves the FAB menu and closes it. `Shift+Tab` from the first item focuses the FAB and leaves the FAB menu open, and `Shift+Tab` from the FAB closes it. A script's move of focus to an element outside leaves it open. An arrow key moves no focus. **Witness:** with the FAB after the slot in the shadow tree, the order row fails.
  - **FM-T3, closing** (property 7): a press on the button, `Escape` and an item's press each close it and leave focus on the FAB. A press outside closes it. An item's `click` cancelled by a listener on the document leaves it open with focus on the item, and so does one stopped on the item before it reaches the host. A press on the button opens nothing on its release. **Witnesses:** without the close on an item's `click`, the item row fails. Without the return of focus to an item, the cancelled row fails.
  - **FM-T4, the attributes** (properties 2 and 3): `size`, `color` and `tonal` on the host are the inner FAB's, both ways, and `color` sets the button's container colour, open and closed, and an item's. An open FAB menu with `tonal` draws the button as one without it, and a closed one draws the FAB with it. A change of `tonal` while it is open shows at the close. **Witnesses:** with `color` not written on the FAB, the colour row fails. With `tonal` left on the open FAB, the `tonal` row fails.
  - **FM-T5, placement** (property 5): the open button's top trailing corner is the closed FAB's for each size, in a left-to-right and a right-to-left page, and in a part of each whose direction is the other. It stays there after the window's size changes while the FAB menu is open. The last item's bottom is the close button's top less `close-button.between-space`, and the items are `menu-item.between-space` apart, each as wide as its content, aligned on the close button's trailing edge. A press beside an item, inside the open part's box, reaches the page under it. **Witnesses:** without the anchor, the row fails. With the open button at the area's end by its own height, the `medium` and `large` rows fail.
  - **FM-T6, scrolling** (properties 5 and 6), with six items in a window too short for them, for `regular` and for `large`. _(Amended 2026-12-26.)_
    - **The area:** its bottom edge is the FAB's. **Witness:** with the area ending at the close button's bottom edge, the `large` row fails.
    - **The start:** after the first opening, and after a new opening that follows a scroll to the top, the items are at the end of their scrolling, with the last item `close-button.between-space` above the close button. **Witness:** without the scroll at an opening, both fail.
    - **The scrolling:** the first item can be scrolled into view. At a scroll position between the two ends, the element at the button's centre is the button while an item is under it. A press on an item that is partly behind the close button scrolls nothing. **Witness:** with the items' scroll container ending above the close button, the row that finds an item under the close button fails.
    - **`Tab` through the six,** from the close button: each focused item is whole in the area and clear of the close button. **Witnesses:** without the reveal of the focused item and without the scroll padding at the end, it fails. Without the reveal alone, it fails in Firefox alone, so the implementer runs that witness there. With the close button's height in place of the FAB's in the scroll padding, the `large` row fails.
    - **`Tab` with `zoom`** _(added 2026-12-26)_: the row on the six items also with `zoom: 1.5` on an ancestor. **Witness:** with the offsets of the reveal not scaled, it fails in Firefox alone, so the implementer runs it and its witness there.
    - **`Tab` during the opening,** with the motion held at its start: when it has ended, the first item is whole in the area. **Witness:** with the reveal reading the drawn box, it fails in WebKit alone (reading 31), so the implementer runs this row and its witness there.
  - **FM-T7, the layering** (property 4): inside an ancestor with `overflow: hidden` and below a later `position: fixed` sibling with a `z-index`, the element at each item's centre is that item. **Witness:** without `popover` on the open part, the row fails. During closing, the open part takes no press, so `elementFromPoint` can't see it: the row for property 11.5 stops the motion and reads what is painted at the last item, inside the same ancestor and below the same sibling. **Witness:** without the layer, it fails.
  - **FM-T10, the motion** (property 11.1 to 11.3), on opening, and on closing after a press on the button, `Escape`, an item's press, a press outside and `Tab` out, for `large` and `large` with `tonal`. Read in each frame from the start to the end:
    - at least one frame draws the button between the two sizes, with its corner at the closed FAB's, and one draws an item partly transparent;
    - no frame has a step in size, shape or color that the motion's springs don't have, and the frame at the end of closing is the closed FAB's. The motion is held and stepped for this item, because a slow machine leaves frames out;
    - the opacities of the two icons add up to 1 in every frame, within 0.1, and at least one frame has both between 0 and 1;
    - the items move in their order: at a held time in the motion, an item's opacity is less than that of the one that started before it, and no two are equal while both move;
    - at the end the layer has no box;
    - **while the elevation moves** _(added 2026-12-26)_: the pointer arrives and the press follows at once, and in another row the pointer leaves soon after the press, on opening and on closing. The width of `large` and the corner radius of `regular` have no step that their springs don't have, and the elevation is between two levels in at least one of the readings. The motion is held and stepped here too. **On opening, where the press follows the arrival,** the press ends the rise of the elevation, so the row reads it as [#1176](https://github.com/ausginer/material-x/issues/1176) property 4 says. _(Amended 2026-12-28.)_

    **Witnesses:** without the transitions of the button, the first and the second item fail. With the layer hidden at the close, the first fails on closing. With the elevation left out of the transitions, the row on the shadow fails. With the FAB menu's icon hidden at once in place of its fade, the third fails. **With every item's delay at 0, the fourth fails** (`reviewer-6`). With `padding` and `border-radius` themselves in the transitions beside the elevation, the sixth fails in WebKit alone, so the implementer runs it and its witness there. Once it passes, no row needs a pointer that rests before the press for WebKit's sake (`pressAtRest`).

  - **FM-T11, an opening during closing, and a close during opening** (properties 7 and 11.4): during closing, focus is on the FAB, which is announced as collapsed, and the items take no press and no focus. A press on the button then opens the FAB menu again from the size that it has, with the items at the end of their scrolling, and it stays open after the first motion's time. A press during the opening closes it from the size that it has. **Witness:** with the end of the first closing not checked against the new opening, the reading after the motion fails.
  - **FM-T12, removal** (property 7): a FAB menu that is removed while it is open, and one that is removed while it is closing, is closed when it is connected again, with the closed FAB's size and icon and collapsed, and a press opens it. **Witness:** with the state cleared by the popover's events alone, the first row fails.
  - **FM-T13, what opened above stays above** (property 11.5): a page's popover that opens over the open FAB menu, and one that opens during closing, are painted over the closing part. **Witness:** with the layer hidden and shown again at the close, the first row fails.
  - **FM-T14, inside a page's own surface** (properties 4 and 7): in a page's open `auto` popover and in a modal dialog, opening the FAB menu leaves that one open, and `Escape` closes the FAB menu alone. **Witness:** without `popover` on the open part, the `Escape` row fails.
  - **FM-T15, the state `open`** (property 12): the host hasn't it before the first opening. It has it while the FAB menu is open. It hasn't it in the `focusin` that gives the FAB its focus back after `Escape` in an item, nor in any frame of closing, after each way of closing. A press on the FAB during closing gives it again. A FAB menu that is removed while it is open hasn't it out of the document, nor when it is connected again. The row reads the `focusin` on the shadow root. **Witnesses:** with the state cleared at the end of closing, the reading at the FAB's `focusin` fails. With the state changed by the popover's events alone, the removal fails.
  - **FM-T16, a tooltip after the closing** (property 12): in an `mx-tooltip`, a key opens the FAB menu, `Tab` moves to an item, and `Escape` closes it. The tooltip is closed while the FAB menu is open, and shows on the focus that returns to the FAB. It passes with and without #1014's repair. **Witness:** with the repair on `main`, it fails when the state is cleared at the end of closing. Without the repair, no mutation of the state fails it, and FM-T15 is the state's witness.
  - **FM-T17, a tooltip over the open items** (property 12, and #1014): in an `mx-tooltip`, a key opens the FAB menu, and the pointer enters an item and stays longer than the tooltip's delay. The tooltip is closed, and one `Escape` closes the FAB menu. The unit that merges second writes it ([FM-D6](#fm-d6--the-state-open-and-a-tooltip-around-the-fab-menu)). **Witness:** without the state, it fails.
  - **FM-T18, a dialog over the open FAB menu** (properties 7.1 and 12) _(added 2026-12-26)_: an item's `click` listener opens a dialog, with `showModal()` and in another row with `show()`, and a third row opens one from a script while no item was pressed. The FAB menu is closed under the dialog and after it: collapsed, without the state `open`, with the closed FAB's size and icon and with no item drawn. The next press opens it. The same holds for a FAB menu in a modal dialog that closes while the FAB menu is open and opens again. A row of these runs under reduced motion too. **Witness:** with the state changed by the popover's events alone, they fail in WebKit alone, so the implementer runs these rows and this witness there.
  - **FM-T19, focus after a dialog** (property 7.2) _(added 2026-12-26)_: an item activated by `Enter`, and in another row by a press, opens a modal dialog in its `click` listener. When `Escape` closes the dialog, focus is on the FAB. **Witness:** without the focus that goes to the FAB before the listener, it fails.
  - **FM-T20, a long label** (property 5) _(added 2026-12-26)_: in a window 320 wide, an item with a label wider than the window starts 16 from the window's leading edge, has no content outside its box, and is higher than the item beside it. An item with a short label is as wide as its content, and an item with one line has the token's height. **Witness:** with `white-space: nowrap` on the item, the first fails.
  - **FM-T21, the hover layer** (property 11.3) _(added 2026-12-26)_: with a pointer that rests on the button, the state layer has the same opacity in every frame of an opening and of a closing by a press. By the keyboard, it has the opacities that [#1176](https://github.com/ausginer/material-x/issues/1176) property 4 gives. _(Amended 2026-12-28.)_ **Witness:** with the button taking no pointer during closing, it fails.
  - **FM-T22, a `zoom`** (property 4) _(added 2026-12-28)_: with `zoom: 1.5` on an ancestor, for each size, the closed button has the size and the corner of an `mx-fab` of that size beside the FAB menu. The open one has the close button's size, multiplied by the `zoom`, and its corner. Its top trailing corner is where the closed one's was. For `large`, an opening and a closing held at a time have a size between the two. **Witness:** with the size and the corners by registered lengths, as at `c7ecfb885`, each fails in Firefox alone, so the implementer runs it and its witness there.
  - **FM-T24, the keys while the FAB has the focus for a `click`** (property 7.2) _(added 2026-12-28)_: the timers are faked, so that no task of the `click` runs. <kbd>Enter</kbd> on an item whose `click` a listener cancels, and in another row stops, is followed by a repeat of the key, and in another row by a second <kbd>Enter</kbd>. The FAB menu stays open. In one more row <kbd>Escape</kbd> follows and closes it. With real timers, a `keydown` listener of the page clicks the item at <kbd>Enter</kbd> and cancels nothing, and the item's `click` is canceled: the FAB menu is open, and the item has the focus. **Witness:** without the rule, each but the row of <kbd>Escape</kbd> fails, because the FAB menu closes. That one fails when <kbd>Escape</kbd> is canceled too.

    **Each part of the rule has a row too** _(added 2026-12-28, on the fourth proof)_:
    - **The end:** after the tasks of an item's `click`, <kbd>Enter</kbd> and, in another row, <kbd>Space</kbd> act at the FAB. After a `click` that is canceled, the item has the focus back, and the key at the FAB closes the FAB menu. After an ordinary one, the FAB menu is closed with the focus on the FAB, and the key opens it. **Witness:** when the time never ends, the four fail.
    - **Not before the second task:** with only the first of the two tasks run after a canceled `click`, the FAB has the focus, and <kbd>Enter</kbd> leaves the FAB menu open. **Witness:** when the time ends in the first task, it fails.
    - **`keydown`:** with no task run after a canceled `click`, the key that moves focus to every control leaves the focus on the FAB. **Witness:** with `keydown` not canceled, it fails.
    - **`keyup`:** a `keydown` listener on the document clicks the item at <kbd>Space</kbd> and stops the event, and the `click` is canceled. <kbd>Space</kbd> is held for at least one repeat and released, with no task run, and the FAB menu stays open. **Witness:** with `keyup` not canceled, it fails. Without the repeat it passes, so the row needs one.

- **FM-T23, the items of a page's own element** (property 15) _(added 2026-12-28)_, in `forwarded-children.browser.test.ts`, with its helpers. For a FAB menu with items of its own and for one with items that a wrapper passes on, a press on an item fires its `click`, closes the FAB menu and leaves focus on the FAB. In another row the items are the fallback content of the wrapper's slot, and a press does the same. In a third, an item of a fallback content is partly transparent at a held time of the opening. **Witnesses:** with the items found among the slot's own elements alone, without those that a slot passes on, the first fails for the wrapper after a press on an item. With the press given by the FAB menu's `::slotted()` rule, the second fails. Without a delay for an item that has no place in the order, the third fails.
- **`fab-menu/fab-menu-a11y.browser.test.ts`:** property 8, in Chromium's tree by CDP and in the three engines through the elements' roles and states, as `menu-a11y.browser.test.ts` does. The FAB is a button named by the host's `aria-label`, and in another row by its `aria-labelledby`, collapsed. Open, the tree has that one button, with the same name and expanded, and the items. During closing it has the button, collapsed, and no item. Each item is a button named by its label. The host's `aria-describedby`, and in another row the text of a tooltip around the FAB menu, describe the FAB in both states. **Witness:** without the forwarding of descriptions, both fail.
- **`fab-menu/fab-menu.spec.browser.test.ts`** (`test-visual-contract`): each token of `RD-196` property 10 compares with the drawn value, in each colour set, the states' elevations and state layers included, through the package's `effective` for a selected token. The open button's color, icon, shadow, state layers and elevations compare with the close button's own sets, and not with the FAB's that draw them, so that a store release in which the two differ fails. The focused state layer and the pressed elevation have rows here for the close button too, in each color, by [#1176](https://github.com/ausginer/material-x/issues/1176) property 3 (reading 56). _(Amended 2026-12-28.)_ The close glyph's size is the token's. The motion's springs and durations compare with tproc's motion table, by `RD-86` property 2, the two icons' `expressive.default-effects` included.
- **`fab-menu/fab-menu.visual.browser.test.ts`:** closed, and open with three items, for each colour, in both directions, and open in forced colors. **All nine images of #1158 go:** the closed ones draw what they drew, but each is recorded again from the new source. A row's title says what its frame draws: the closed row draws `regular`, and `medium` with `tonal`, in each color, and no `large` (`reviewer-8`). The owner records the baselines (`RD-13`).
- **The package's sweeps.** Those that read `files.json` take the two elements by themselves: the runtime-shape snapshot of `traits-baseline`, `package-entries` and `preflight-restore`, whose sheet lists the tags. These need an entry, and an implementer looks for others by the tag of a neighbour such as `mx-fab`:
  - `axe.browser.test.ts`, closed and open;
  - `default-keywords.browser.test.ts`, for `size` and `color`;
  - `focusable.fixtures.ts`, for `RD-203`'s rows on the state `focus-visible` and the tooltips' rows;
  - `private-properties.browser.test.ts`;
  - `first-paint.browser.test.ts`, with a closed FAB menu, for FM-D3's item on `anchor()`. **Witness,** in WebKit: `position: fixed`, `position-anchor` and an inset by `anchor()` on the closed list, which has `display: none`. The same on the closed open part doesn't fail the row _(corrected 2026-12-28)_;
  - `reduced-motion.browser.test.ts`, where the opening and the closing move nothing and still fade (`RD-148`), and no frame is without an icon (`RD-196` property 11.3);
  - `forced-colors`: the button's edge open and closed, an item's, and the close glyph in the FAB's text color. **Witness:** without a color of its own, the glyph's row fails in Chromium alone (reading 45).
- **`mx-menu`'s and `mx-select`'s rows** pass unchanged after step 1. Their existing rows on `Tab` and on an item's `click` are the witness of the two shared hooks.
- **The site's rows** for the new component.
- **The example of the web form owes no row.** It is `RD-179`'s pattern, whose rows exist, and the unit's return says that the implementer opened it in the three engines: below the FAB, 4 from it, closed by a second press.

## The findings of the interrupted proof

The architect's rulings on the eight findings of the [feature proof](../reviews/fab-menu-1/feature-proof-claude.md), 2026-12-26. That review has no verdict, and the next one is a new one.

| Finding | Ruling | Where |
| --- | --- | --- |
| `reviewer-1`, a dialog leaves the FAB menu open in WebKit | **The unit repairs it.** One button doesn't settle it. `mx-select` keeps its state `open` for the same cause (reading 47), which is a finding of its own | `RD-196` property 7.1, FM-T18 |
| `reviewer-2`, focus is lost after such a dialog | **The unit repairs it for the FAB menu,** where property 7 promised the focus and the repair works in the three engines (reading 40). `mx-menu` has it too, with a page's button in place of the FAB, which is a finding of its own | `RD-196` property 7.2, FM-T19 |
| `reviewer-3`, a label wider than the window | **The unit repairs it.** The label goes on to more lines. `mx-menu` doesn't have it | `RD-196` property 5, FM-T20 |
| `reviewer-4`, `zoom` in Firefox | **The unit repairs it.** The cause is `useRevealedFocus`, which is the FAB menu's own | `RD-196` property 6, FM-T6 |
| `reviewer-5`, the room beside the FAB | **The unit repairs it,** in the documentation. The items don't move to another side | [The documentation](#the-documentation-of-one-button) |
| `reviewer-6`, no row on the items' order | **The unit repairs it.** The order stays | FM-T10, its fourth item |
| `reviewer-7`, the witnesses of steps 1 and 2 | **The unit repairs it** for the rows that the new design keeps. Those on the second button have nothing left to witness | The report |
| `reviewer-8`, a visual row's title | **The unit repairs it,** with the new images | The visual rows |

## The note of the third proof

The [third feature proof](../reviews/fab-menu-1/feature-proof-3-claude.md) has no finding. Its first note, on a `size` that changes during the motion, is **ruled: the button has the new size at once,** and `RD-196` property 11.3 says so. No row and no documentation is owed, because `repo:RD-265` property 2 has it for every length that moves by such a number. Its second note, on a comment that isn't exact for WebKit, is the implementer's to correct in the sixth step.

## The findings of the second proof

The architect's rulings on the eight findings of the [second feature proof](../reviews/fab-menu-1/feature-proof-2-claude.md), 2026-12-28.

| Finding | Ruling | Where |
| --- | --- | --- |
| `reviewer-1`, a `zoom` in Firefox | **The unit repairs it.** The same fault in the button family, the list items and the switch is [#1201](https://github.com/ausginer/material-x/issues/1201), and in #1200 it is #1177's | `RD-196` property 4, `repo:RD-265`, FM-T22 |
| `reviewer-4`, focus after a script's dialog | **No repair.** The property says that this focus is the page's, and the documentation says what the page does | `RD-196` property 7.2 |
| `reviewer-2`, `-3`, `-5`, `-6`, `-7`, `-8` | **The unit repairs them** as the review's required properties say. None changes the contract | [_The fifth step_](#the-fifth-step) |

## The finding of the fourth proof

The architect's ruling on the one finding of the [fourth feature proof](../reviews/fab-menu-1/feature-proof-4-claude.md), 2026-12-28.

| Finding | Ruling | Where |
| --- | --- | --- |
| `reviewer-1`, tier C: parts of the rule on the keys can go, and every row passes | **Accepted, and the unit adds the rows before the merge.** The gap is the plan's: FM-T24 asked for <kbd>Enter</kbd> and <kbd>Escape</kbd> alone, and its witness removed the whole rule at once. The code and `RD-196` property 7.2 don't change | FM-T24, [_The seventh step_](#the-seventh-step) |

**Why before the merge.** The rule is new in this unit, and without the rows a later change can take <kbd>Enter</kbd> and <kbd>Space</kbd> from the FAB after the first `click` on an item, with every check green. The rows also cost no round of their own: the merge of `main` conflicts, so the implementer has a pass and the review a recheck in any case. An issue for later would cost a second branch and a second review for rows alone.

**The `keyup` has a narrow case,** a page's listener that takes <kbd>Space</kbd> from the document and clicks an item. Without the canceled `keyup` that page's FAB menu closes at the release, so the listener stays, and it gets its row.

## Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `fab-menu/fab-menu`, `fab-menu/fab-menu-item` and `complete`, by composition (`CONTRIBUTING.md` §15). The prototype's figures are 10.28 kB, 3.85 kB and 57.47 kB, with both layouts and before the owner's review.

## What the unit delivers

On this branch, one pull request, with `Closes #883`, opened with `record-baselines`:

- `packages/material-x/src/fab-menu/`: the two elements, their styles and tokens, the trait module, their JSDoc, the hooks, `fab-menu.mdx` and `fab-menu.stories.tsx`;
- the two hooks in `packages/material-x/src/core/utils/`, and `src/menu/` calling them;
- `files.json`, `react.ts`, `package.json`'s `files`, `preflight-restore.css`;
- the site's files of [the third step](#the-third-step), and [the fourth](#the-fourth-step)'s changes of them;
- the rule in `CONTRIBUTING.md` and [`repo:RD-259`](../decisions/RD-259.md), which are on the branch with this amendment, by the owner's wish;
- the rows above;
- `RD-196`'s status sentence, and a report in this directory.

## Out of scope

- An item that is a link, and an item that expands into another surface by a container transform (Guidelines, _Behavior_, _Expanding_), which is the page's own motion.
- Any change to `mx-fab`, and any to `mx-menu` beyond the two hooks that move out of it.
- The tooltip's part of reading 27, which is [#1014](https://github.com/ausginer/material-x/issues/1014)'s repair: any change to `src/tooltip/`, to the select or to the FABs' states. The FAB menu's part is in the unit: the state `open` and its rows ([FM-D6](#fm-d6--the-state-open-and-a-tooltip-around-the-fab-menu)).
- A closing animation in Firefox and WebKit for `mx-menu`, which is #916's, and for `mx-dialog`, the snackbar and the tooltips, for which `RD-151`, `RD-152` and `RD-155` accept that they leave at once. _(Corrected 2026-12-21: it said that the three decisions accept it for `mx-menu` too.)_
- `architecture.md`, `accessibility.md` and the README's list: a documentation unit after the merge, with its own pull request, which has [its texts here](#the-project-documents-after-the-merge).

- **The press wave on a button that grows** (reading 46), which is the package's ripple, unless the owner asks for it after his try.
- **The findings of other components** that the readings confirmed ([_Proposed findings_](#proposed-findings)).

## Dependencies

**None is left** on 2026-12-28: unit 7 (#900), #1014's repair (#1103), the bottom sheets (#1097), #1163's categories (#1180), #1175 and #1200 are on `main`, and FM-T17 is in the unit's rows. #1204 is on `main` too, and [_The seventh step_](#the-seventh-step) merges it. What follows is as it was planned.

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

- **[`repo:RD-196`](../decisions/RD-196.md)** — proposed, revised on the owner's answers to Q1 and Q2, and amended on his evaluation of P1. `.scripts/next-id.sh` handed out the number on 2026-12-20. Amended on the owner's decision of one button.
- **[`repo:RD-259`](../decisions/RD-259.md)** — one part of a component is always the same element. `.scripts/next-id.sh` handed out the number on 2026-12-26.

## Proposed queue items

For the coordinator, in [`work-queue.md`](../../.agents/docs/work-queue.md)'s form:

1. **#883 is blocked by unit 7 of #900,** and by nothing else.
2. **After the merge, a documentation item:** _`architecture.md`, `accessibility.md` and the package's README don't list `mx-fab-menu` and `mx-fab-menu-item`. When done, each has the text of the FAB menu's plan. Size: small._
3. **Done:** the third question of the kinds, by #965.
4. **Done,** as [#1014](https://github.com/ausginer/material-x/issues/1014), whose decision is #1015. If the FAB menu merges first, #1014's repair also owes FM-T17. The item was: _A tooltip around a select shows over the open list. When a key opened the list and the pointer then enters an option, the tooltip shows, and the first Escape closes the tooltip and not the list. An open FAB menu will do the same. Read on `main` at `be900149d` in the three engines ([readings](checks/layer.txt), part I)._

## Proposed findings

Confirmed on 2026-12-26 in Playwright's engines ([readings](checks/one-button.txt)), for findings of their own. None widens this unit. The first three are registered as [#1169](https://github.com/ausginer/material-x/issues/1169), [#1170](https://github.com/ausginer/material-x/issues/1170) and [#1171](https://github.com/ausginer/material-x/issues/1171), in this order.

1. **`mx-select` keeps its state `open` in WebKit** when a script opens a dialog over its open list. The list is gone, and the state stays, also after the dialog has closed (part _three_, Q, `select`). Whether the next press opens the list wasn't read.
2. **`mx-menu` loses focus** when an item's `click` opens a modal dialog, in the three engines: after the dialog, focus is on `<body>` and not on the button that opened the menu (part _three_, Q, `mx-menu`). The FAB menu's repair may do there too, with the menu's own way of returning focus.
3. **An `<svg>` icon in `mx-fab` and `mx-icon-button` is white on white in Chromium's forced colors** (part _four_, F2). An `mx-icon` isn't, because it is text. Read in emulation alone.
4. **`mx-fab` draws no focused state layer and keeps the hovered elevation when it is pressed** (reading 48): [#1176](https://github.com/ausginer/material-x/issues/1176). #1200 repaired it, and this unit has the FAB menu's rows and texts ([_The sixth step_](#the-sixth-step)).
5. **A `large` extended `mx-fab` steps by 4px in WebKit** when the pointer reaches it while it opens or closes ([readings](checks/size-and-elevation.txt), part one): [#1177](https://github.com/ausginer/material-x/issues/1177). The FAB menu's own jump is this unit's.

**No component breaks [`repo:RD-259`](../decisions/RD-259.md),** which names the nearest cases, so the rule has no finding.

## The third question of the kinds

**Decided on `main`.** [`repo:RD-226`](../decisions/RD-226.md) property 5 has the question, and its check makes `mx-fab-menu` a host box and `mx-fab-menu-item` a native container (#965). This section gave the text for that unit, and nothing of it is left to do.

## The project documents, after the merge

For the documentation unit of the second queue item. The texts are for `main` at `be900149d`, and this branch doesn't change these documents. They follow the design with one button since the second amendment of 2026-12-26.

**`.agents/docs/architecture.md`, §Components:**

- **_Native container_,** the list after _"Today these are"_: `mx-fab-menu-item` after `mx-link-fab`.
- **_Host box_,** the list after _"Today these are"_: `mx-fab-menu` after `mx-connected-button-group`. After the sentence on `mx-tabs`:

  > `mx-fab-menu`'s host takes no focus: its parts and its items do. Its shadow root delegates focus, so `focus()` on the host reaches its FAB, open or closed, unless focus is in an item ([`repo:RD-196`](../decisions/RD-196.md) property 2).

- **_Every component is controlled_,** point 3: `mx-fab-menu` after `mx-menu` in the list of the components that open a surface, and _"[`repo:RD-196`](../decisions/RD-196.md) property 12"_ in the list of records.
- **The sentence on what the package contains:** _"FAB menus"_ after _"FABs"_.

The links above are relative to this plan. In `architecture.md` they are `../../.plan/decisions/RD-196.md`.

**`packages/material-x/README.md`,** the list of elements: `mx-fab-menu` and `mx-fab-menu-item` after `mx-link-fab`.

**`.agents/docs/accessibility.md`,** a section after _FAB_:

> ## FAB menu
>
> ### Fulfilled requirements
>
> - The FAB is one button, which turns into the close button while the FAB menu is open. Its `aria-expanded` says whether it is. It takes the host's `aria-label`, `aria-labelledby` and `aria-describedby`, and a tooltip's text.
> - Each `mx-fab-menu-item` renders a native `<button>` as `.host`, named by its label.
> - Opening keeps focus on the FAB. Tab then goes through the items from the top, and an item that takes focus is scrolled clear of the button. No arrow key moves focus.
> - A press on the FAB, Escape, a press outside, Tab out of the FAB menu and an item's activation close it. Focus that was in an item returns to the FAB at once, and no closing item takes focus or is in the tree. When an item opens a modal dialog, focus returns to the FAB after it.
> - Under `prefers-reduced-motion: reduce`, the opening and the closing fade and move nothing.
>
> ### Missing requirements
>
> - **The page names the FAB menu,** with `aria-label` or `aria-labelledby`. `[Docs]`
> - **A page that opens a dialog by itself while the FAB menu is open** gives the focus back to the FAB menu when the dialog closes. After a dialog that an item's `click` opened, focus returns by itself. `[Docs]`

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
- **2026-12-26** — amended again on the owner's decision of one button, with `RD-196`, and with `repo:RD-259`, which this branch adds: the header, _The answer in short_, _The owner's answers_, readings 33 to 47, FM-D1 to FM-D4, the stages, _The fourth step_, _The documentation of one button_, FM-T1 to FM-T6, FM-T10 to FM-T12, FM-T14, FM-T15, FM-T18 to FM-T21, the accessibility, spec and visual rows and three of the sweeps, _The findings of the interrupted proof_, _What the unit delivers_, _Out of scope_, _Dependencies_, _Record entries_, _Proposed findings_ and _The project documents, after the merge_. **What went:** the second button and its ripple, hover rule and color sets; the takeover at the end of closing with its item of FM-T10; the row that a hidden FAB takes no press, from FM-T1; and the close icon that keeps its full opacity. The text before it is this file at `26d7295e5`.
- **2026-12-26** — amended a third time, on two questions of the implementer about the unit at `1e6a905ef`, with `RD-196` properties 10 and 11.3: the header, a note in reading 39, readings 48 to 51, two new items of FM-D3 and its item on a close without an event, the first items of FM-D6, _The fourth step_, FM-T1's row and witness, the last item of FM-T10, the spec rows and _Proposed findings_. **What went:** the spec rows on the focused state layer and the pressed elevation, and FM-T1's witness in WebKit. The text before it is this file at `1e6a905ef`.
- **2026-12-28** — corrected on the implementer's reading that `anchor()` on the closed open part doesn't fail the `first-paint` row in WebKit, which the architect read again: the header, FM-D3's item on `anchor()` and the `first-paint` sweep's witness. The rule itself didn't change. `RD-196` gained a paragraph and a rejection on a field in the default slot, and none of its properties changed. **What went:** from FM-D3, _"In WebKit, a closed element with one keeps the page from drawing until every image has loaded (#858). The closed open part is now drawn, as `display: contents`, so nothing around it hides such a rule, and the `first-paint` row holds this one again."_, and from the sweep, _"The closed open part is drawn now, so the implementer runs this row and its witness, `anchor()` on the closed open part, in WebKit;"_
- **2026-12-28** — amended on the second feature proof, with `RD-196` properties 2, 4 and 7.2: the header, _The answer in short_, a note in reading 51, readings 52 to 55, FM-D3's item on the size while the elevation moves, _The fifth step_, FM-T22, _The findings of the second proof_ and _The project documents, after the merge_. **What went:** from FM-D3, _"One form that works has registered lengths that move, from which the part's padding and corners are computed, as the button family has for its spaces (`repo:RD-156` properties 5 and 6). The closed FAB needs their values too, or the opening starts from 0."_ The text before it is this file at `c7ecfb885`.
- **2026-12-28** — amended again for what the merge of #1200 leaves to this unit ([#1176](https://github.com/ausginer/material-x/issues/1176) r1, properties 3 and 4), for #1175 and #1180, and for the note of the third feature proof, with `RD-196` properties 10, 11.3 and 15: the header, _The answer in short_, readings 56 to 59, an item of FM-D3, _With #1200_, _The sixth step_, the link in _The documentation of one button_, FM-T10, FM-T21, FM-T23, the spec rows, _The note of the third proof_, _Dependencies_ and _Proposed findings_. **What went:** from the spec rows, that the focused state layer and the pressed elevation have no row; from FM-T21, one opacity by `Escape` too; and _With #1200_, that whichever merges second runs the rows of both. The text before it is this file at `a43577f55`.
- **2026-12-28** — amended a third time, with `RD-196` property 7.2: the header, readings 60 to 62, FM-D3's item on the focus for a dialog, item 4 of _The sixth step_, the text for #1157's description, and FM-T24. The later items of _The sixth step_ moved by one. **What went:** from _The sixth step_, _"Whether a held key at an item needs a repair, as [#1170](https://github.com/ausginer/material-x/issues/1170) has it for `mx-menu`, is read elsewhere and comes to the implementer by itself."_ The text before it is this file at `db12ab4ed`.
- **2026-12-28** — amended a fourth time, on the fourth feature proof: the header, _The answer in short_, _The seventh step_, FM-T24, _The finding of the fourth proof_ and _Dependencies_. No property of `RD-196` changed. **What went:** from _Dependencies_, _"#1204 can merge before or after this unit"_. The text before it is this file at `2266444cd`.
