# #925's feature proof: the architect's ruling

**Ruled 2026-12-22 by the architect,** on the coordinator's task, on the three findings of the [feature proof](../reviews/owner-review-2026-12-21/feature-proof-claude.md) committed at `2e1ad1c53`, which read the code at `cd8ac593c`, and on the two departures in [`unit-1.md`](unit-1.md#departures-from-the-plan-and-the-decision). [`repo:RD-203`](../decisions/RD-203.md) is amended in its title and its properties 1 to 3, and #902 is at revision 1. No decision is minted.

| Subject | Ruling |
| --- | --- |
| `reviewer-1`, tier A | Holds. The split button stops delegating focus, and its pointer rule goes |
| `reviewer-2`, tier B | Holds. #902 r1 property 1 says what the row reads |
| `reviewer-3`, tier C | Holds. The rows are owed |
| The state at a removal | Stands. RD-203 property 1 now says it |
| The click that goes to the element behind the split button | Doesn't stand. The click is the split button's again, as before the unit |
| `mx-list-button-item` with `actions` | A finding of its own, #935, outside this unit |

## `reviewer-1` and the click behind: one cause

**The cause is the delegation, not the empty space.** Before the unit, a click beside the two buttons or between them focused neither of them, with no rule for it. `delegatesFocus` made it focus the leading button in Chromium and WebKit. The pointer rule repaired that effect and brought two others: it overrides the page's `none`, and it sends the click to the element behind.

**The split button doesn't need the delegation.** `FocusForwarding` gives it `focus()` in the three engines, and the state needs only the hook's call. In the [readings](checks/split-button-press.txt), the form that is ruled acts at each press as the split button did at `b284ab5dc`, in each engine, and differs only in what RD-203 asks for: `focus()` and the state. The owner's answer holds in it.

RD-203 has the forms that were rejected and why.

**What the platform does with the split button stays as it was before the unit.** In a native dialog, `autofocus` on it does nothing, and the initial focus skips it in Firefox and WebKit. The unit's first form had changed both in those two engines, which no decision asked for.

**In a list item's `actions`, a click in the gap focuses the item's own button or link,** as before the unit. The item delegates focus, and it takes the focus of a press on anything in `actions` that takes none itself, such as a text or the gap of an `mx-connected-button-group`. The split button focuses nothing there, so the ruling leaves it.

## `reviewer-3`: owed

#902's witness already named the four elements by its list, and the owner's review is about every focusable element. The four take the other branch of the tooltip's selector, a host that matches `:focus-visible` itself. The rows cost only their markup.

## What the implementer owes

1. **The split button,** by RD-203 properties 2 and 3: no `delegatesFocus`, no `pointer-events` in its sheet, `FocusForwarding` as now, and its own call of `useFocusVisible`. The form that the architect read is at the end of the [readings](checks/split-button-press.txt). It isn't a required text.
2. **The split button's rows,** by the [plan](owner-review-plan.md#unit-1-the-visible-focus)'s unit 1: the two on a page's `pointer-events: none`, and the click that a listener on the split button hears beside and between the buttons.
3. **The tooltip's rows,** by #902 r1: the Tab row and the click row for each element that it names, the native button and the four included, and the click row counts `beforetoggle`.
4. **The text that the change makes false:** the JSDoc of `FocusForwarding`, which says that the shadow root of every adopter delegates focus and that the trait goes once Firefox delegates; the JSDoc of `useCore` and `useFocusVisible` where they name only a root that delegates; and the comments and titles of `focusable.fixtures.ts`, `useFocusVisible.browser.test.ts` and the two tooltip files that say that each element delegates focus.
5. **Mutations,** each failing its rows: the split button without its call of the hook, the split button with `delegatesFocus` again, the pointer rule put back, and the tooltip opening on any focus.
6. **The record:** `unit-1.md` and its readings, RD-203's status after its amendment, and #925's title and description, which say that every component whose root delegates focus has the state and name the split button's pointer events.

The size doesn't change: `complete` reads 56608 bytes, against 56610 at `2e1ad1c53`.

A recheck reads the delta, RD-203 as amended and #902 r1.

## Other work

- **Units 2 and 3** are stacked on this branch and take the repair by a merge.
- **#918** changes the FAB's files, and the repair touches none of them.
- **#924** makes the split button as wide as its two buttons. The ruling leaves no rule in the sheet that it has to keep. It removes the space beside the buttons, so its unit changes the part of the row that clicks there.
- **`repo:RF-33` (#354)** plans to remove the forward once Firefox delegates focus from a host without a box. The split button keeps its forward then, because it doesn't delegate.

## For the owner

**No question.** His answer on the empty space holds. One detail that he confirmed changes: the state still has one place that sets it, the hook, but `useCore` is no longer its only caller, because the split button calls it too. Keeping `useCore` as the only caller adds 23 to 121 bytes to every entry.

## Not read

Touch input, Safari and a screen reader. The visual rows and the size rows' limits with the ruled form, which are the implementer's to run.
