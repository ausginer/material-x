# Components find what a page's own element passes on: the recheck of the repairs

**Files read at `3a0e1bc2a`,** the head of `material-x/forwarded-parts-2` (#1175), in slot m. The repairs are `d5218890e` and `3a0e1bc2a`, over `df9954dcf`. Written by the reviewer of the [feature proof](feature-proof-claude.md) on 2026-12-28, on the coordinator's task.

**Contract:** [#1142](https://github.com/ausginer/material-x/issues/1142) r5, with `repo:RD-116`, `repo:RD-126`, `repo:RD-146`, `repo:RD-155` and `repo:RD-207` as the branch amends them, and the [plan](../../forwarded-parts-2/forwarded-parts-plan.md)'s section on the repairs.

**Verdict: not accepted yet.** The four findings are repaired, and so are the snackbar and the slot that is hidden later, but for one case in WebKit: `recheck-1`. Tab then skips a whole wrapped component that it reaches on `main`. The architect decides whether this unit repairs it or records the limit. The two other new findings don't hold the unit.

| Finding | Tier | State |
| --- | --- | --- |
| `reviewer-1`: an `<svg data-handle>` | A | repaired |
| `reviewer-2`: forwarded plain text describes the button | A | repaired |
| `reviewer-3`: a hidden slot of a wrapper | A | repaired, but for `recheck-1` |
| `reviewer-4`: a child that is defined later in a closed wrapper | C | repaired |
| The snackbar with a slot inside an element of the wrapper | A | repaired |
| `recheck-1`: in WebKit, Tab skips a wrapped component whose hidden slot is shown while the component isn't drawn | A | new, holds the unit, for the architect |
| `recheck-2`: a chip set loses focus when the chip after the removed one is in a hidden slot | A | new, no worse than `main`, for the architect |
| `recheck-3`: no row has a document's own `<slot>` as a tooltip's text | C | new |

## The repairs

- **`reviewer-1`.** An `<svg>`, a `<math>` and a `<span>` with `data-handle` are handles in `lead`, `trail` and `actions` of a static item, and in `actions` alone of an interactive one, directly and through a closed wrapper. ArrowDown on each fires `reorder` ([readings](checks/recheck-readings.txt), section 6).
- **`reviewer-2`.** I compared the lists of 780 random contents with an oracle of my own, written from `repo:RD-155` property 7: one and two wrappers, open and closed, built earlier or not, three kinds of anchor in three places, fallback content, comments and white space. None differs in any engine. In Chromium's tree, 330 descriptions are the text that the tooltip shows (section 5).
- **`reviewer-3`, and the slot that is hidden later.** I made the same random changes to a wrapped component and to one without a wrapper, among them `hidden` on each of the wrapper's slots, also while focus is inside. Seven kinds of parent, six kinds of wrapper, 6722 readings of the tab stop, focus and the keys in each engine. None differs in Chromium and Firefox. In WebKit 32 differ, all in the search view while it is closed, which led to `recheck-1` (sections 1 and 2). While the component is drawn, the repair holds in the three engines. A `display: none` on the slot is followed by the keys at once, with open and closed roots.
- **`reviewer-4`.** The new row fails in the three engines when `useChildren` finds the child by its `assignedSlot`.
- **The snackbar.** By random steps of focus, blur, close and show in six shapes of its content, 480 closes in each engine gave focus to the element that had it before, whenever there was one. The same holds with Tab (section 6).

## New findings

### In WebKit, Tab skips a wrapped component whose slot is shown while the component isn't drawn: `recheck-1`, tier A

- **Current behavior.** A wrapper passes its buttons on to `mx-docked-toolbar` through a `<slot hidden>`, in a section with `display: none`. The wrapper removes `hidden`, and the section is shown two frames later. In WebKit no button is a tab stop, and Tab goes past the toolbar. It is the same for `mx-tabs`, `mx-chip-set` and `mx-connected-button-group`, and for `mx-search-view` when the slot is shown while the view is closed, with open and closed roots ([readings](checks/recheck-readings.txt), section 8).
- **When it happens.** At least one frame passes between the two changes; with both in one task it is right (section 9). It takes a component whose children were all hidden. With a visible child beside them, Tab reaches that one. Chromium and Firefox are right in every case.
- **On `main`** Tab reaches the wrapped component in all these cases, because each child is a tab stop there.
- **It isn't what a child's own `hidden` does.** A button with `hidden` from the start, shown in the same way without a wrapper, is the tab stop in WebKit too. That is what `RD-126` property 2 asks for: a hidden slot counts "as by a `hidden` attribute of its own", and the parent chooses its tab stop again when `hidden` is removed.
- **Cause, by the source.** `useRovingTabindex` reads the computed `display` of the item and of each element on the way, and WebKit keeps the former `none` in a subtree that isn't rendered. The comment there knows such old values for an element that becomes hidden, and not for one that is shown.
- **A part of it is on `main`,** without a wrapper: a child that is hidden while the component is drawn, and shown while it isn't, and a hidden `mx-list` in the search view. That part isn't this unit's. I propose an issue for it, unless one repair covers both.
- **Required property.** When a wrapper shows a slot again, Tab reaches the component once it is drawn, in the three engines. Otherwise `RD-126` property 12 has the limit. Safari itself wasn't read.

### A chip set loses focus when the next chip is in a hidden slot: `recheck-2`, tier A

- **Current behavior.** A wrapper passes three input chips on to `mx-chip-set`, the second through a slot with `hidden`. Delete on the first chip, which the page then removes, leaves focus on `body`, in the three engines. With `hidden` on the second chip itself, the third chip takes focus (section 3).
- **Cause.** `useRemovedFocus.ts` has its own check of what can take focus, which reads the chip's `hidden` and nothing around the chip. A chip that a style alone hides loses focus in the same way without a wrapper, also on `main`.
- **On `main`** a wrapped chip set loses focus at every removal, also without a hidden slot. So the unit makes this better, and not worse.
- **What it touches.** `repo:RD-154` property 10 moves focus to the chip that took the removed one's place. `RD-126` property 2 hides the child "for the parent's tab stop and keys", and doesn't name this move. Its property 12 has a limit for the connected group's ends, and none for this.
- **Required property.** The architect decides: focus goes to the next chip that can take it, or property 12 has the limit.

### No row has a document's own `<slot>` as a tooltip's text: `recheck-3`, tier C

- **Current behavior.** The code is right: an empty `<slot>` that the page writes in `supporting-text` outside any shadow tree is in the list as any element is, in the three engines.
- **What is missing.** Without the check of the shadow tree in `getDescribing`, such an empty slot is left out, and none of the 142 rows fails. #1142's introduction to the properties names this case. Core's own check of it has a row.
- **Required property.** A row fails when a `<slot>` outside a shadow tree is taken for a forwarded one in the tooltip's text.

## What ran

- **Chromium, unmutated:** `verify`'s [run](https://github.com/ausginer/material-x/actions/runs/52196980369) passed on this head, with the visual rows and the site's. Locally, the unit's two files and core's roving file, 359 rows.
- **Firefox and WebKit, unmutated, locally:** core's roving file, 217 rows, and 86 affected files of material-x. 5496 rows pass in Firefox and 5244 in WebKit, and none fails (section 7). `verify` skipped both engines on this head.
- **Mutations repeated in the three engines:** 22, on the unit's files ([list](checks/recheck-mutations.txt)). They are the 7 that the plan owes, the report's others of the repairs but for the next item, and two of mine. Every one fails a row in each engine, except for `recheck-3`'s. The lower counts of the tooltip's in Firefox and WebKit are the rows that read Chromium's tree.
- **Mutations read from the implementer's record:** the call of `followForwardedSlots` in the toolbars, the tabs, the chip set and the connected group, each alone. With the observation removed for all, 12 rows fail in each engine, which is the sum of the four.
- **The report's counts** that I repeated agree, but for two of core's code: the walk without the forwarded slots, 15 and 19 where the report has 13 and 17, and a slot that passes nothing on, 24 where it has 20. In core, the report's runs were made before five rows were added. In material-x, my mutation can differ from the report's, whose text it doesn't have.
- **Images:** the unit has no baselines proposal and needs none, because the visual rows pass.
- **Documentation:** both tooltip pages have the sentence that property 8 asks for, and the report has the limit for `accessibility.md`.
- **Not read:** a screen reader, Safari itself, the description in the trees of Firefox and WebKit, a drag by an `<svg>` handle with a pointer, and the sizes again. The snackbar and a window that loses focus is with an architect, and I left it out. Other sessions used the machine at the same time.
