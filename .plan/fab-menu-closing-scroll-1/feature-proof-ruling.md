# Ruling on the feature proof of #1321, and the work that is left

By the architect, on the coordinator's task, 2026-12-30, on the [feature proof](../reviews/fab-menu-closing-scroll-1/feature-proof-claude.md) at `f411f28ea`. The contract is [#1318](https://github.com/ausginer/material-x/issues/1318), which this ruling amends to revision 2. This file restates none of its properties.

## The rulings

I read the reviewer's probes and their output, and ran the changes of an item, the closings and the openings again in a [probe](probes/anchoring-in-motion.browser.test.ts.txt) of my own ([readings](checks/anchoring-in-motion.txt)).

### reviewer-1: accepted, tier A, and repaired in this unit

**Scroll anchoring is off while the items move, and only then.** The loss comes from the motion, so the repair needs no more than the motion. While the FAB menu is open and rests, the browser keeps the items in place as it does on `main`.

| Reading | Never off | Always off, the unit | Off for the motion |
| --- | --- | --- | --- |
| A longer label out of view, items between their ends, Firefox and WebKit | the last item stays | it moves by 72px | it stays |
| The same with the items at their end, WebKit | it stays | it moves by 72px | it stays |
| The same with the items at their end, Firefox | it moves by 38px | it moves by 72px | it stays |
| Openings that don't end at the items' end, WebKit | 4 of 80 | 0 of 80 | 0 of 80 |
| Closings from between the ends that change the scroll position, WebKit | 6 of 10 | 0 of 10 | 0 of 10 |

- **The closing needs it too,** which neither the report nor the review says. Without the declaration, WebKit's scroll anchoring changes the scroll position by 6 to 14px in a closing that runs in its own time. That breaks property 1 of #1318. The rows on closing step through the motion, and don't show it.
- **In Chromium nothing changes,** in any of the three forms. There the items move when the page changes one above them, and that isn't this unit's.
- **Why the change isn't accepted as it is.** Correct use reaches it: a page may change a label while the FAB menu is open. It is worse than on `main`, a person can press the wrong item, and the repair is a few declarations with no script.
- **`repo:RD-270` agrees.** It rejected the declaration for the rail because nothing was left to repair and the rail's items change. Here there is something to repair, for the time of the motion alone. Neither `RD-270` nor `RD-196` changes.

### reviewer-2: accepted, tier B, and repaired in the contract

**#1318 now names the second cause, and says that no row shows the loss itself.** The reviewer's reason holds: the loss comes in some motions only, so a row that reads the position could pass without the repair. My openings agree, with 0 of 40 lost from a closed FAB menu and 4 of 40 during a closing.

**A row on the computed value is owed.** With the ruling on `reviewer-1` it proves two things in every engine and in every run: the value is `none` during the motion, and `auto` at rest. It fails when the declaration goes, and when it holds for too long. The probes stand for the position.

### Rejected

- **To accept the change and document it.** The cost is the page's and the person's, and the repair is small.
- **A script that switches the value,** or that sets the position again when the motion has ended. The first is more code for the same result, and the second draws a jump.
- **A row that changes a label at rest and reads the last item's place.** In Chromium it fails with every form, and in the other two it would test the browser's scroll anchoring and not the FAB menu. The recheck reads it with the probe.

## The implementer's work

1. **The styles,** in `packages/material-x/src/fab-menu/styles/default/main.styles.css`, for #1318 r2, properties 3 and 4. The probe's form is a CSS animation that holds the value for the opening's time, with `none` as the value of a closing list. It is evidence that styles alone do it, and not a draft.
   - `useOpenPart.ts` waits for the list's animations before it hides the layer, and listens to `animationstart` on the popover, which an animation of the list reaches too. A form that animates the list keeps both right.
   - The comment beside the declaration says that WebKit's scroll anchoring moves the items during the motion, and why it is on at rest.
2. **The row** that properties 3 and 4 name, with its two mutations: without the declaration, and with the declaration at all times.
3. **The runs:** the whole of `fab-menu.browser.test.ts` in Chromium and in WebKit, because the loss that the other new rows show is WebKit's alone.
4. **The [report](fab-menu-closing-scroll-report.md):** the second cause acts in a closing too, what the repair is now, and the new row with its mutations. _"No row shows this one"_ becomes what #1318 r2 says.
5. **The description of #1321:** its paragraph on the second cause, the count of the new rows, and _"Firefox wasn't run"_, which the feature proof has done.

The fallbacks and the 14 rows stay as they are.

## What the recheck covers

- Properties 3 and 4 of #1318 r2, and the row's two mutations, in the three engines.
- The three affected files, unmutated, in the three engines.
- The reviewer's probe on changed items, and the openings and the closings of my probe with the unit's own styles in place of its third form. In Firefox and WebKit the last item stays when the label of the first goes on to more lines. In WebKit every opening ends at the items' end, and no closing changes the scroll position.
- The value under reduced motion, in one engine. I didn't read it.
