# Unit 1: the visible focus, implemented

**By the implementer, 2026-12-21, on `material-x/owner-review-1`,** after merging `origin/main` at `2e39e163a`. It implements [`repo:RD-203`](../decisions/RD-203.md) as the [plan](owner-review-plan.md#unit-1-the-visible-focus) gives it, and repairs #902 r0. The readings are in [`checks/unit-1.txt`](checks/unit-1.txt).

## What changed

- `src/core/utils/useFocusVisible.ts` sets the state from listeners on the shadow root, `focusin`, `focusout` and `keydown`, and in the host's `disconnected` callback. `useCore` calls it for each root with `delegatesFocus`.
- `ButtonCore` and `mx-input-chip` lose their listeners. The FAB, the navigation item and the search bar no longer register in `nativeElements`, which only the button family fills now, for the standard group.
- `mx-split-button` delegates focus, takes the `FocusForwarding` trait and forwards to its leading button. Its sheet takes pointer events off its group, on the owner's answer below.
- The tooltip tests its anchor with `:is(:focus-visible, :state(focus-visible))`. Its JSDoc and both pages say that every focusable element of the package shows it on focus, and keep the limit for a page's own element of `display: contents`.
- 25 elements have the `@cssstate focus-visible` line.

## Departures from the plan and the decision

- **A focused component that leaves the document.** RD-203 property 1 says that the state holds exactly while the focus is visible. Firefox and WebKit fire no `focusout` at that removal, so the hook reads the state again when the host disconnects.
- **A click beside the split button.** RD-203 property 3 says that the focus that a click gives doesn't change. With `delegatesFocus`, a click on the group's empty space or between the two buttons focuses the leading button in Chromium and WebKit, because the group is as wide as a block container. The owner answered on 2026-12-21: such a click focuses nothing. So the split button's sheet gives pointer events only to its two buttons, and the click reaches the element behind the split button. A page's `click` listener on the split button no longer hears a press on that empty space. The architect may record this in RD-203.

## Read in the unit

**The outlined card's outline.** `card/styles/outlined/main.styles.css` belongs to `mx-card` alone, whose host takes focus itself when a page gives it a `tabindex` and then matches `:focus-visible`. The interactive cards draw their outline in `.outline` from their own sheet. So the condition is not always true, and no finding is proposed.

## Verification

- Chromium: the whole material-x suite before the split button's sheet changed, 182 files with 10164 rows passing and 23 skipped. After that change, the button, button group, toolbar, menu and tooltip folders and `useFocusVisible.browser.test.ts`, 40 files with 1988 rows passing.
- Firefox: `useFocusVisible.browser.test.ts`, `split-button.browser.test.ts` and `tooltip.browser.test.ts`, for the forwarding of `focus()` and the focus that leaves the document. WebKit: `useFocusVisible.browser.test.ts`.
- The mutations in the readings, each failing its rows.
- `just typecheck`, format and lint of every changed file.
