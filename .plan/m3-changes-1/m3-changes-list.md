# What Material's changes of 2026-12-17 mean for the components

**Written 2026-12-30 by the architect, for the owner,** on `repo/m3-changes-1`, for [#1290](https://github.com/ausginer/material-x/issues/1290). It compares the package with Material's 14 pages that changed since the copy before. It is a list to decide by: it changes no code and no decision. The evidence is in [the readings](checks/readings.md).

Sizes are _small_, _medium_ and _large_, as on the work queue. They are estimates. `@ydinjs/material-x` isn't released yet, so a break costs its users nothing today.

**The owner answered yes to all four [questions](#questions-for-the-owner) on 2026-12-30,** relayed by the coordinator. The recommendations of points 1 to 6 are adopted. The text below stays as he read it.

## In short

| # | Change | What a user sees | Breaks the API | Size | Recommendation |
| --- | --- | --- | --- | --- | --- |
| 1 | Text fields get the Expressive look | Much | No | Large | Adopt, after the token store's update (#1287) |
| 2 | The select, which looks like a text field | Much | No | Part of 1 | Change it together with 1 |
| 3 | Filter and input chips get the Expressive look | Clearly visible | No | Medium | Adopt now, it waits for nothing |
| 4 | Assist and suggestion chips are no longer recommended | Two elements go | **Yes** | Medium | Remove both before the first release |
| 5 | The bottom sheet's handle has less space | Content starts 12px higher | No | Small | Adopt |
| 6 | The line under the tabs has its own pixel | One pixel | No | Small | Adopt with 5 |
| 7 | New abilities of fields and chips | Nothing until built | No | Several | Later, each on its own |
| 8 | The other ten pages | Nothing | No | None | No work |

## 1. Text fields: the Expressive look

Material rewrote the page. Its new style replaces the old one for both the filled and the outlined field.

**What a user of the package sees:**

- **Shape:** all four corners are 12px. Now a filled field has 4px at the top and square corners at the bottom, and an outlined one has 4px.
- **The filled field loses the line at its bottom,** and its fill becomes lighter.
- **The outlined field's label stays inside the field.** Now it moves up onto the outline, which opens a gap for it. The outline also gets lighter.
- **Focus** is a 3px ring inside the field's edge, for both. Material's tokens give the ring, though its figures don't draw it. The label no longer turns to the primary color.
- **Error:** a filled field gets a light red fill, and an outlined one a red outline.
- **Hover** also shades an outlined field. Now it only darkens its outline and label.
- **Smaller text:** the raised label and the supporting text are 11px instead of 12px. The supporting text is 2px under the field instead of 4px, and the space beside an icon is 16px instead of 12px.

**What breaks in the API:** nothing. Every attribute, slot, part and CSS property keeps its meaning, and some defaults change. The gap in the outline goes, and with it the defect in Safari's engine that #823 reports, once the select has changed too.

**Two things to know:**

- **The page contradicts itself about the corners.** Its text says _fully-round_, a figure's label says 16, and Material's tokens say 12px. The figures draw about 12px. I recommend 12px.
- **At rest, a field stands out less from the page.** In the light default colors, the outline's contrast with the page falls from 4.3:1 to 1.6:1. The filled field loses its dark bottom line, and its fill has 1.1:1. Material asks for contrast only of the label (4.5:1) and the icons (3:1), and the new look keeps both. The label is always visible and the focus ring has 5.6:1 on the fill, so I recommend Material's colors. This is question 1.

**Size:** large. The shared style of the fields, its tokens, both text field elements, their tests and documentation change. It needs the token store's update first ([below](#where-the-list-depends-on-the-token-store)).

**Recommendation:** adopt it. It is the biggest visible difference from Material that the package would have at its release.

## 2. The select

`mx-select` shares the text field's styles. Material's text field page still shows a field with a dropdown arrow, but Material published no new tokens for a select: its two sets still have the old look.

- **What a user sees:** if only the text fields change, a form with a text field and a select shows two different styles side by side. If both change, they match as they do now.
- **What breaks:** nothing.
- **Size:** part of point 1. It adds the select's own tests and images.
- **Recommendation:** draw the select from the text fields' new tokens, in the same unit. This is question 2, because it goes ahead of Material's own select tokens.

## 3. Filter and input chips: the Expressive look

**What a user of the package sees:**

- **Shape:** an unselected chip has 12px corners instead of 8px, and a selected one is fully round. While pressed, the corners shrink to 8px, with a short spring motion. An input chip with a person's picture is always fully round.
- **Color:** the icons of an unselected chip become gray instead of the primary color.
- **Space:** 4px between the icon and the label instead of 8px, so chips get a little narrower.

**What breaks in the API:** nothing. `selected`, `elevated`, `removelabel`, `removeonly` and the events stay.

**Size:** medium. The chips' styles, tests, documentation and most of their 11 reference images change.

**Recommendation:** adopt it now. You decided on 2026-12-10 to wait until Material's page showed the new chip tokens. It shows them now, and the token store already has them, so this doesn't wait for #1287.

Material's page no longer describes chips that can only be removed, which `removeonly` makes. It doesn't forbid them either, so I recommend keeping the attribute.

## 4. Assist and suggestion chips: no longer recommended

Material says that both _"are no longer recommended, and should be replaced with extra-small buttons"_, square, and outlined or elevated. It gives them no new look. One section of the page still advises both chips, which looks like a leftover.

The package already has that button: `<mx-button size="xsmall" shape="square" color="outlined">`, or `color="elevated"`. It is 32px tall as a chip is, and has 12px corners.

| Option | What it means |
| --- | --- |
| **(a) Remove both elements** | One way to do each thing, and the same as Material. A page uses the button |
| (b) Keep both as they are | Their 8px corners and colored icons stand beside the new chips of point 3, and Material will not update them |

- **What a user sees with (a):** `mx-assist-chip` and `mx-suggestion-chip` don't exist. The buttons look a little different: other paddings and a 20px icon instead of 18px.
- **What breaks with (a):** both elements go. A chip set moves the arrow keys only between chips, so buttons that replace them are separate stops of the Tab key.
- **Size:** medium, mostly tests, documentation and the site's chips page, whose example is an assist chip. It fits in one unit with point 3.
- **Recommendation:** (a), before the first release. Afterwards the removal would break users. It also makes #685 unnecessary, the link forms of these two chips, because `mx-link-button` exists. This is question 3.

## 5. Bottom sheet: the drag handle

- **What a user sees:** the space above and below the handle is 16px instead of 22px. The handle moves 6px up, and the sheet's content starts 12px higher.
- **What breaks:** nothing.
- **To keep:** Material still asks that the top 48px of the sheet react to a press or a drag. The handle's area is then only 36px tall, so its press area must reach 12px over the content. A control at the very top of the content loses those 12px of its own area.
- **Size:** small.
- **Recommendation:** adopt it, and keep the 48px press area.

## 6. Tabs: the line at the bottom

The new heights, 47 and 63px, don't make the tabs smaller. The figure still shows 48 and 64px in all: the line under the tabs now has its own pixel at the bottom, and the tab is above it. In the package, the selected tab's indicator covers that line.

- **What a user sees:** the labels and the indicator are up to one pixel higher, and the thin line runs on under the indicator.
- **What breaks:** nothing.
- **Size:** small.
- **Recommendation:** adopt it in one unit with point 5. It has the lowest value of the list, so it can also wait. Material's tokens still say 48 and 64.

## 7. New abilities, for later

Material describes these, and the package doesn't have them. Each can come later without a break, so none has to be in the first release.

| Ability | What it gives | Size |
| --- | --- | --- |
| A clear button in the text field | A button that empties the field, which Material now includes by default. Today a page puts its own into the field | Medium |
| Connected text fields | Up to three fields in a group, 2px apart, with 4px inner corners. Material leaves the grouping to each page, but the package has no public property for a field's corners | Small for a corner property, medium for a group element |
| A selected input chip | A chip that shows a check while selected | Medium |
| A second icon in a filter chip | An arrow that opens a menu, or a cross that removes the chip | Medium |
| One choice in a chip set | Chips that act as radio buttons | Medium |

**Recommendation:** open an issue for each when you want it. I would take the clear button first, after point 1.

## 8. The pages that need no work

- **Buttons:** only the name changed, from _Filled tonal button_ to _Tonal button_. The package already says `tonal`.
- **Tooltips:** the plain tooltip's 24px height became a minimum, which it already is in the package.
- **Divider:** clearer words for the same margins.
- **Search:** the variant table has one more column, for the older style.
- **Floating action button:** new images only.
- **Breakpoints, grids and spacing, and the three color pages:** edited text, and videos in place of images.

## Where the list depends on the token store

The project's token store is from 2026-12-01. Material's release of 2026-12-17 adds one set to it, _Text fields_, with 50 tokens, and changes nothing else. I read that release with the project's converter, without changing the store.

| Point | Needs the update (#1287) |
| --- | --- |
| 1 and 2, text fields and select | **Yes.** The values above are read from the new set, so they are known. The code can use them only from the store |
| 3, chips | No. The set is in the store |
| 4, 5, 6 | No. The button's set is in the store, and the other two are measurements of the pages |

## The order that I recommend

1. **Points 3 and 4,** the chips, in one unit. It can start at once.
2. **The token store's update,** #1287. The converter accepts the release without a conflict.
3. **Points 1 and 2,** the fields, in one unit after it.
4. **Points 5 and 6,** in one small unit, at any time.
5. **Point 7,** when you want it.

## Questions for the owner

1. **Do the text fields take Material's new look, with its lighter edges at rest?** I recommend yes, with 12px corners and the focus ring. **Answered 2026-12-30: yes.** [#1300](https://github.com/ausginer/material-x/issues/1300) does it.
2. **Does the select change together with them, before Material publishes tokens for it?** I recommend yes. **Answered 2026-12-30: yes.** #1300 does it, in the same unit.
3. **Are the assist and the suggestion chip removed before the first release?** I recommend yes. **Answered 2026-12-30: yes.** [`repo:RD-287`](../decisions/RD-287.md) decides it, and [#1299](https://github.com/ausginer/material-x/issues/1299) does it.
4. **Do the filter and input chips, the bottom sheet's handle and the tabs follow Material as in points 3, 5 and 6?** I recommend yes. **Answered 2026-12-30: yes.** The chips are `RD-287` and #1299, and the sheet's handle and the tabs are [#1301](https://github.com/ausginer/material-x/issues/1301).
