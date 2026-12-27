# A press on an element in a list item's actions, and the focus: the plan

**By the architect, 2026-12-23, on `material-x/item-press-focus-1`, from `material-x/press-across-1` at `46a493889`,** for #989 and #1004. The decision is [`repo:RD-234`](../decisions/RD-234.md), and the witnesses are in the two issues. One branch and one pull request, which closes both.

## The base

- **The branch is stacked on #974,** because the repair and both issues are about its code and its rows. It builds on `repo:RD-227` property 2 and on `repo:RD-220` as #974 amends it.
- **The implementer can start now, on this branch.** The pull request opens against `main` after #974 has merged and `main` is merged into this branch. #974 is accepted, so nothing of it is expected to change.
- **#1009 gives this unit nothing and needs nothing from it.** At `b7b5e810b` it changes `ListItemCore.ts`, `sortable-list.ts` and the place of `useSortable.ts` in `src/list`, and no row of `tests/list`. It doesn't touch `ListInteractiveItemCore.ts`, where this repair is. Neither waits for the other.

## The work

1. **The focus,** in `useInteractiveListItemBehavior` in `src/list/ListInteractiveItemCore.ts`. That function is the hook that has the item's presses, and `repo:RD-205` asks for no other file. A form that meets RD-234's properties in the three engines is at the end of the [readings](checks/form.txt). It isn't a required text. Its points that matter:
   - **Both listeners are in the capture phase,** so that a page's listener that stops the event at its own element doesn't hide it.
   - **`mousedown`:** on the space, it is cancelled as today. On anything else inside the `actions` slot, the native element is `inert` until the next task. The browser moves the focus right after the event, in the same task, with a touch too.
   - **`pointerdown`:** it is cancelled when an element between the target and the `actions` slot matches `:disabled`. A `<fieldset>` doesn't count, because it can hold a link that takes focus. The elements outside the slot don't count either: the item's own native element and what is around the list.
   - **An item without an element in `actions`** isn't affected. A press on the page's own padding there still focuses the native element, as RD-220 has it.
2. **The JSDoc of that function** says what RD-234 properties 1, 3 and 4 say, and has the limit of property 6. `list.mdx` and the JSDoc of the two elements stay true as they are.
3. **The rows** of #989 and #1004, in `tests/list/list-item-actions.browser.test.ts`. The present rows pass unedited: in the form, those of the lists, the chips, the buttons and the tooltips pass in Chromium.
4. **Mutations,** each alone, each failing a row: a disabled control's `pointerdown` not cancelled; every `pointerdown` in `actions` cancelled; the `<fieldset>` not left out; the native element not made `inert`; the native element left `inert`; each of the two listeners not in the capture phase; and #1004's, the item gives away a component's click whatever its target is.
5. **The record:** a report in this directory, and the status sentence of RD-234 with the pull request's number.

## The work after the feature proof

**By the architect, 2026-12-23,** on the [feature proof](../reviews/item-press-focus-1/feature-proof-claude.md) at `83cd254fd` and RD-234 as amended. Where it differs from _The work_, this section applies.

1. **The `pointerdown` listener.** When something between the target and the `actions` slot is disabled, a `<fieldset>` aside, the item looks in the same part of the path for an element of RD-234 property 2's list that isn't disabled. Without one, the `pointerdown` is cancelled as today. With one, it isn't, and the native element is `inert` until the next task, as after a `mousedown`. A form is at the end of the [readings](checks/ruling.txt). It isn't a required text. Its points that matter:
   - **An `mx-input-chip` isn't form-associated,** so it never matches `:disabled`, and its root delegates focus. Its `disabled` attribute says that it takes none.
   - **`:read-write`** finds an editable element and leaves out one with `contenteditable="false"`.
   - **A disabled `<fieldset>` still isn't something disabled here.** A press on a text in it would otherwise leave the focus where it was, against property 4.
   - **The `inert` moment stays in this branch too,** for an element that the test finds and the browser doesn't focus.
2. **The JSDoc of the function** says properties 2 and 3 as amended, has the three cases of property 6, and says that `focus()` on the item does nothing in a `mousedown` listener on an element in `actions`.
3. **The rows** that #989 has gained. The present ones pass unedited: with the form, those of the lists, the chips, the buttons and the tooltips pass in Chromium.
4. **Mutations,** each alone, each failing a row, beside those of _The work_: the `pointerdown` cancelled whatever takes focus there; each kind of property 2's list left out of the test; the `disabled` attribute not read; the native element not made `inert` in this branch; the native element made `inert` for every press; and a disabled element looked for in the whole path, not only inside the slot. The one of _The work_ that doesn't leave out the `<fieldset>` no longer fails the row of the link, which the new test finds. It fails the row of the text in a disabled `<fieldset>`.
5. **The report** in this directory gains the amendment's part. The status sentence of the amendment gets the pull request's number, like the decision's.

About 20 lines in the same function, and about fifteen rows. Nothing here draws.

## The work after the recheck

**By the architect, 2026-12-24,** on the [recheck](../reviews/item-press-focus-1/feature-proof-recheck-claude.md) at `6cf5f6d39` and RD-234 as amended on that day. Where it differs from the sections above, this section applies.

**The approach holds.** The three findings are of one kind: the test for what takes focus asks an element's `disabled` attribute, which is neither necessary nor sufficient. The two listeners, the cancelled `pointerdown`, the `inert` moment and the order of properties 2 and 3 stay. No other way that RD-234 rejects became better: each still needs this test for a touch.

1. **What takes focus.** The test reads no `disabled` attribute of an element. An element that `:disabled` matches takes none, a `<fieldset>` aside. An element whose open root delegates focus takes it when something in that root does, by the same test, so also through another such root. This replaces the first point of _The work after the feature proof_, on the `mx-input-chip`: the buttons in its root say that it is disabled.
2. **What is disabled.** Beside what `:disabled` matches, a `<fieldset>` aside, an `<a>` with `aria-disabled="true"`. One with an `href` or a `tabindex` still gets its focus, because the test of 1 finds it.
3. **The JSDoc of the function** says properties 2 and 3 as amended, with a button that its group disables and a disabled link, and the wider second case of property 6.
4. **The rows** that #989 has gained. The present ones pass unedited with the approach, in Chromium.
5. **Mutations,** each alone, each failing a row: a `disabled` attribute counted as disabled again; an element whose root delegates focus counted whatever is in that root; another such root in it not looked into; the disabled link not something disabled; and a disabled `<fieldset>` that has a `tabindex` counted as taking no focus. The mutation _the `disabled` attribute not read_ of the section above is gone. The others of both sections are run again, because the code that they change is in the same listener.
6. **The report** in this directory gains the second amendment's part, and the amendment's status sentence gets the pull request's number.

**The readings** are in [checks/ruling-2.txt](checks/ruling-2.txt), by [this probe](probes/ruling-2.browser.test.ts.txt), in the three engines and with a tap in Chromium. They also have the earlier probes with the approach: only the lines of the three findings change. They show one case that the recheck doesn't name: a disabled `mx-split-button` is `recheck-1` too, because its inner group disables its buttons.

About 15 lines in the same function and about six rows. Nothing here draws.

## The rulings on the second recheck

**By the architect, 2026-12-24,** on the [second recheck](../reviews/item-press-focus-1/feature-proof-recheck-2-claude.md), which accepts `190586723`. Neither ruling changes the code or a row of this unit.

- **`recheck-4` is right, and is #1069.** The code is correct in both cases, #989 asks for neither witness, and nobody sees a difference today. So this unit's repair, which people do see, doesn't wait for two rows, and a new row here would need another full `verify` and another recheck. The rows are still owed: each change is a few characters that look like a simplification, and RD-234 excludes both. #1069 is small and can go with another unit that touches these rows.
- **`recheck-5` is right that the figure was wrong, and RD-234's costs are corrected,** the two items' too. For the whole package neither 10 nor 45 is a fact about the code: CI reads 6 bytes fewer where the slot reads 45 more, for the same sources ([readings](checks/closure.txt)). The cost played no part in the amendment, so nothing else in the decision changes.

## Baselines

None is expected to change: nothing here draws.

## Size of the work

About 30 lines in one function, its JSDoc, and about seventeen rows.

## Not read

A pen, a touch in Firefox and WebKit, a screen reader, and Safari itself.
