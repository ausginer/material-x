# The answers to the feature proof of #1200

Written 2026-12-28 by the architect, on `material-x/fab-motion-1` at `d9c784b53`, on the [feature proof](../reviews/fab-motion-1/feature-proof-claude.md). #1177 r3 and #1176 r1 hold the contract. This file has the reasons, and the list for the implementer.

## The rulings

| Finding | Ruling |
| --- | --- |
| reviewer-1, the zoom | **Agreed.** #1177 property 4, which revision 2 added, covers it, the padding that stops moving included. Revision 3 has a `zoom` on the FAB itself too, and a witness held at a time when the padding moves |
| reviewer-2, `--md-fab-container-width` | **Agreed, and the unit has the row.** #1177 property 5 |
| reviewer-3, the FAB menu's rows | **Agreed.** The unit that merges second, of #1157 and #1200, changes them. #1176 property 4 |
| The question on the navigation rail | **Level 0 under a press, as the head draws it.** It doesn't hold #1200. The note at the end of [`repo:RD-105`](../decisions/RD-105.md) has the reasons |

- **reviewer-1:** in Firefox, a registered length under a `zoom` has a wrong value at both ends and doesn't move between them. The number of `repo:RD-265` has neither fault. At `zoom: 1.5` its padding has the values of `zoom: 1` at each time that was read ([readings](https://github.com/ausginer/material-x/blob/main/.plan/observations-16/checks/zoom-registered-lengths.txt), part 6).
- **reviewer-2:** the property is public, no row sets it, and the unit changes the declaration that reads it. With the number, no registered length is left to break a percentage, but nothing would show it if one came back. In the form that was tried, a `<length>` draws 24 to 36px in place of 200 ([readings](checks/container-width.txt), [probe](probes/container-width.browser.test.ts.txt)).
- **reviewer-3:** #1176 said that the rows on the FAB menu's motion pass unchanged, and that was wrong. They were written against a FAB that draws neither state.

## What the implementer of #1177 r3 does

1. **The number of `repo:RD-265`** in place of the two registered lengths: #1177 property 1. The [patch](https://github.com/ausginer/material-x/blob/main/.plan/observations-16/probes/fab-number.patch.txt) shows one form that has the properties, and the design is the implementer's.
2. **The six rows** of `fab-extended-transition.browser.test.ts` name the number.
3. **The rows of property 4,** at `zoom: 1.5`, and **those of property 5,** on the width. The rows of properties 1 and 3 stay as they are.
4. **The comments, the report and the pull request's description** say what moves the padding now. The comment in `space.runtime.ts` on a percentage goes with the lengths.
5. **Nothing changes for #1176 or #1186,** the rail included.
6. **When #1157 is on `main` first,** #1176 properties 3 and 4 are this unit's too. Otherwise they are #1157's.

A recheck then covers what changed.

## The answer to the recheck

Added 2026-12-28 by the architect, at `b888b305c`, on reviewer-4 of the [recheck](../reviews/fab-motion-1/recheck-claude.md). #1177 is at r4.

**Agreed, as a limit in the contract, with no change of the code.** #1177 property 1 now says that the inline padding of a drawn FAB may have its new value at once when its `size`, its `--md-fab-container-width` or its `--md-fab-icon-size` changes, open or closed.

- **What is given up:** the way to the new size, and not the size. In each case of the [readings](../reviews/fab-motion-1/checks/recheck.txt), the FAB ends at the right width.
- **The one case that was read outside both ends** is a new `--md-fab-icon-size` on a drawn closed `large` FAB. Its width is 72px at once and then goes back to 96px. A page sets this property once, as a rule, and no page is known that changes it on a drawn FAB.
- **No simple repair is known.** The step comes from the icon's column, which moves by the spring while the padding doesn't. The column is in one `grid-template-columns` with the label's column, whose motion #1186 needs, and a transition of the padding itself brings back WebKit's fault. A second registered number for the icon's size would cost more than the case is worth.

**#1157 merges second,** so #1176 properties 3 and 4 are its debt. Its plan has the rows of property 3 for this order, and at `9c8ee1d3c` it doesn't name property 4.
