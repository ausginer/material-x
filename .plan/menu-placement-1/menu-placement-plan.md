# Where `mx-menu` and the select's menu open: the plan

**Planned 2026-12-15 by the architect, on `material-x/menu-placement-1`,** on the coordinator's task, from `origin/main` at `5e41003bf`. One unit, one branch and one pull request repair #768, #769, #775, #776 and #365. The findings have the properties and the witnesses, [`repo:RD-178`](../decisions/RD-178.md) has the places and their order, and [`repo:RD-180`](../decisions/RD-180.md) has the widths. This plan has the design, its readings and the order of the work. **The implementation starts after #777 merges.** No question is open.

**Outside the unit:** #780, the item that the keys focus, whose cause and files are others; #770, the search view's window; #771, #774 and #428, the documentation of how a page anchors a menu.

## What changes for a user

- **A menu near the window's inline end,** such as an app bar's overflow menu, opens toward the other side with its labels whole. Today it is squeezed beside its button, and its labels are cut. The same holds for a select with long options.
- **A long menu low in the window** opens above its button and scrolls. Today it is a strip of 40px below the button.
- **A long select low in the window, in Chromium,** stays off its field and inside the window, and its last option can be reached.
- **A left-to-right menu or select in a right-to-left page** opens toward its own side, outside Firefox.
- **In WebKit, a long list keeps its scroll position.** A select opens with its selected option in view.
- **What a user can see get worse:** a menu that fits whole only above, and has room for three items below, opens below and scrolls (`RD-178` Q1, accepted by the owner). A menu with a very long supporting text can open at the inline end, to keep the text on one line (`RD-180`).

## The design

The [patch](probes/placement.patch.txt) is the reading's form, not the implementation. It changes two stylesheets and no script:

| File | Change |
| --- | --- |
| `src/menu/styles/default/main.styles.css` | The base place is physical for both directions. The host has its content's width, a largest width that is the room on the roomier side, and a largest height that is the larger of the room and three items, and never more than 1px over the room ([ruling](#the-ruling-on-a-window-where-no-side-has-room-for-three-items)). The list of five fallbacks stays |
| `src/select/styles/default/main.styles.css` | The list is the menu's five. The largest height is the menu's, under the page's bound. `--shrunk` goes. So does the right-to-left rule, because the menu's own covers it |

**How the sizes choose the place.** The browser tries the next place when the menu overflows the one it is in. Each largest size on the base place lets the menu overflow a place that is too small, and stops it at the room of a place that isn't. The last two entries bound the height to the room below, for a window with no side high enough. They take at most 1px off the base place's height. The largest width is the same in all of them, so some inline edge fits at each.

**In a place,** `100%` is the room there. The room at the other inline edge is `100vw - 100% + anchor-size(width)`. The menu's largest width is the larger of `100%` and that, less 20px (`RD-180`). `anchor-size()` needs its fallback of `0px`, because a menu that `showPopover()` opens with no button has no anchor, and the whole declaration would be invalid there.

**Each comment in the two sheets that names the places, `--shrunk` or the logical area changes with its rule.** The comment on the largest width says why it subtracts 20px.

## Readings

All at `5e41003bf`, in Chromium, Firefox and WebKit unless the line says otherwise.

- **[Places](checks/places.txt)** ([probe](probes/places.browser.test.ts.txt)): 68 places, as shipped and with the patch, for both elements and both directions. The engines agree in each, except in a part whose direction isn't the page's, where Firefox has the fault that #769 records.
- **The open case,** a label wider than the room at both edges with room for three items only above: the menu opens above, on the side with more room and as wide as it, with 14 whole items in a 1280x720 window.
- **[Witnesses](checks/witnesses.txt)** ([probe](probes/witnesses.browser.test.ts.txt)): the rows that #768 and #769 ask for, and #775's changed row. Each fails as shipped in the engines that its finding names, and passes with the patch, Firefox's mixed directions apart. The plain form of the width's repair, with the bound in the shrunk places alone, fails those of the open case.
- **[A page with a scrollbar](checks/scrollbar.txt)** ([probe](probes/scrollbar.node.ts.txt)), in Chromium: why the width subtracts 20px.
- **[The rows that exist](checks/rows.txt):** the menu's and the select's rows pass with the patch, #365's among them in WebKit with their skips and expected failures removed. #773's witnesses of #776, #775 and #365 pass too.
- **The visual rows draw the same images** with the patch as without, so the unit owes no baseline.

## The ruling on a window where no side has room for three items

**Ruled 2026-12-16 by the architect,** on the implementer's stop, which the [report](menu-placement-report.md) describes. The loss isn't accepted as a limit, because a change in CSS alone removes it in the three engines.

**The rule:** the largest height on the base place, flipped or not, is the larger of the room and three items' height, and at most 1px more than the room. The select's has the page's bound as well. `--fit` stays as it is. The [patch](probes/small-room.patch.txt) has the form that was read: `min(max(100%, three items), 100% + 1px)`.

- **Why it works.** Three items' height on the base place has one purpose, to make a menu overflow a side without room for three, so that the browser tries the next place. An overflow of 1px does the same. WebKit cuts the position by the difference between the base place's height and `--fit`'s, which was 32px or 40px and is now 1px.
- **What was read** ([readings](checks/small-room.txt), probes of the [position](probes/small-room.browser.test.ts.txt) and of the [sides](probes/small-room-sides.browser.test.ts.txt)). In WebKit the list stays within 1px of its end and the last item is whole, in each run. Chromium and Firefox keep the whole position. The menu's side and height are the same as before in the three engines, with the room below at 135.5px, 135.9px and 136px too. The menu's and the select's rows pass in the three engines.
- **Why 1px and not less.** With 0.1px WebKit lost nothing in the same runs, but that depends on how each engine rounds a fraction of a pixel. The container's own padding is 2px, so the last item is whole with 1px lost.
- **Rejected: the inset of the [first repair](probes/equal-heights.patch.txt),** which fails 11 rows in Firefox. **A margin of 1px** in its place wasn't read: a page's reset of `margin` stands over the menu's own, and the menu would then open in the strip below again.

**What the report says differs from the plan's patch:**

- **The select has no fallback list and no `--fit` of its own: accepted.** The menu's `--fit` applies only where the page's bound is higher than the room, so `RD-178` property 3 holds with it. It holds with the new height too.
- **The three kinds of rows that no finding asks for stay.** Each reads something that the unit's rules give and that no other row reads: `RD-178` property 3, the `0px` of `anchor-size()`, and the physical area of a right-to-left menu. No finding changes for them.

**The work that is left:**

1. Change the rows first, as #365 property 6 and #775 say, and see both fail in WebKit on `91a9b024e`'s stylesheets.
2. Change the largest height in both sheets, with their comments, which say why it is at most 1px over the room.
3. Read the mutation: with the 1px bound removed alone, both rows fail in WebKit.
4. Run the rows of `tests/menu/` and `tests/select/` in Chromium, and the two rows 20 times in a row in WebKit. CI's run gives the other engines.
5. Bring the report, its sizes and the pull request's description up to date. Neither page changes.

## What the unit expects from #777

Read at #777's `b4ac1d715`. It moves `anchor-name: --field` from the select's sheet to the notched outline's, changes the comment above `.menu`, and adds rows at the end of `select.browser.test.ts` and an import at its top. It changes none of the placement's rules.

- **The patch applies on top of it,** and the select's and the menu's rows pass with both in the three engines ([rows](checks/rows.txt)).
- **`--field` still names the field's box without its supporting text,** which the select's least width and its largest one read. If the merged #777 names another box or drops the name, stop and report it.

## The work, in order

1. **Merge `origin/main`** into this branch once #777 is in it.
2. **Write the rows first,** and see each fail in the engines that its finding names:

   | Rows in                               | From                              |
   | ------------------------------------- | --------------------------------- |
   | `tests/menu/menu.browser.test.ts`     | #776, #768, #769, #365 property 5 |
   | `tests/select/select.browser.test.ts` | #775, #768, #769                  |

   The rows in other window sizes restore the size after them. #365 property 5 says when its row presses the keys, and the file's `open` doesn't fit it.

3. **Change the menu's sheet, and then the select's.**
4. **Remove #365's limits:** the expected failures and the skips in the select's rows, with `itFailsInWebKit` and `itSkippedInWebKit`, and the limit's paragraph in `select.mdx`. Run the two rows that were skipped 20 times in a row in WebKit.
5. **Change the pages,** `menu.mdx` and `select.mdx`, as #775, #776, #768 and #769 say. The unit of #428, #771 and #774 changes `menu.mdx`'s section _Opening and placement_ too, so the second of the two to merge reads the section whole.
6. **Run the checks** of [`handoff.md`](../../.agents/docs/handoff.md), and the rows of `tests/menu/` and `tests/select/` in Chromium. The rows of this unit that fail in Firefox or WebKit alone today are also run there before the pull request opens, because CI can't show that they failed before.
7. **Open the pull request** with `Closes` for the five. Then a commit adds **Implemented** to the status of `RD-178` and `RD-180`. It needs no `record-baselines` label while the visual rows' images don't change.
8. **Report** in this directory: what differs from the patch, the rows with the engines in which each failed before, and the size of `menu/menu` and `select/select` before and after.

**Size: medium.** Two stylesheets, about 15 lines added and 20 removed, their comments apart, no script, two pages and about 20 rows, most of them one row over a table of places. It isn't worth splitting: the two sheets share each rule, and the rows of the select run through the menu's.

## Stop and ask

- A witness that passes before the change in an engine that its finding says fails, or one that fails after it.
- An engine that needs a rule of its own, a script, or a fallback after the fifth.
- A row of `tests/menu/` or `tests/select/` that has to change and that no finding names.

## Not read

Safari. A vertical writing mode. A pinch zoom. An anchor that is partly outside the window at an inline edge. A classic scrollbar in Firefox and WebKit.
