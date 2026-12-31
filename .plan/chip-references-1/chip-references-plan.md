# The chips pass the page's references and a tooltip's text on to their buttons — plan

**Planned 2026-12-23 by the architect, on `material-x/chip-references-1`,** for #950 r1, requested by the coordinator. Read at `46a493889`, the head of #974, which changes the input chip and merges first. The finding's body is the contract, with [`repo:RD-155`](../decisions/RD-155.md) property 16. No decision is minted: that property settles the three chips with one button, and the body's properties 1 to 5 settle the input chip.

One session decides, implements and documents this unit. An independent reviewer does its feature proof, and another architect accepts its closure.

## Readings

1. **The cause is one missing step in two places.** `useChipBehavior` in `ChipCore.ts` and the constructor of `input-chip.ts` call `useARIA` with no transformer, so the two attributes are copied as text, and neither calls `useARIAReferences`. The finding's [readings](../elements-record-1/checks/chip-references.txt) show the result in the three engines, with `mx-button` as the control.
2. **The tooltip needs no change.** It sets the list on the chip's host, and `useARIAReferences` takes a host's list from the page or from a tooltip alike.
3. **No chip has a description of its own,** so [`repo:RD-223`](../decisions/RD-223.md) property 3, the link through which a text field takes a tooltip's text, isn't for the chips.

## Design

1. **`ChipCore.ts` does what `ButtonCore.ts` does:** `useARIA` with `withoutReferences`, then `useARIAReferences` with the button as the named and the described element. That covers the assist, the suggestion and the filter chip.
2. **The input chip's ARIA is a hook, `chip/hooks/useButtonARIA.ts`,** which the constructor calls with the two buttons in place of `useARIA`. It has state of its own, the button that is described, so [`CONTRIBUTING.md`](../../CONTRIBUTING.md) makes it a hook. The host's `aria-*` attributes and its `aria-labelledby` elements go to the primary button in every state. The description goes to the primary button, or to the remove button with `removeonly`.
3. **`useARIAReferences` reads its list of described elements at each update,** and its documentation says so. The hook keeps that list, and a change of `removeonly` takes the description from the button that had it, writes the other into the list and runs the returned function. The helper's code doesn't change, and no other caller does.

**The name stays on the primary button with `removeonly`,** where nothing reads it, because the button is `inert`. Property 2 says that `removelabel` alone names the remove button, and property 4 keeps an `aria-label` where it is.

**Not adopted:**

- **Both buttons described at all times.** A screen reader would read one text in two Tab stops, and property 1 excludes it. `RD-223` rejects the same for the split button.
- **A second `useARIAReferences` for the remove button.** It observes the host a second time, and needs a condition for each of the two.
- **A function in place of the list,** as the helper's `fallback` is. Every other caller would pass a function that always returns the same element.

## Rows and witnesses

Each fails at `46a493889`, except the rows of property 4, those that say so and [those of the amendment](#amendments).

- **`RD-155` property 16, and property 1 for the primary button:** the rows of `tests/core/utils/useARIAReferences.browser.test.ts`, for the four chips. The input chip's native element there is its primary button.
- **Property 1, the remove button:** it has neither attribute while the host has both, set by the attribute and by the property. It passes before the repair, and its mutation is a description on both buttons.
- **Property 2,** in `tests/chip/chip.browser.test.ts`, for `removeonly` from the start: the remove button has the described elements, by the attribute and by the property, and has no attribute once the host has none. It has no `aria-labelledby` while the host has one.
- **Property 2, the change:** the description moves to the remove button when `removeonly` is set, and back when it is removed, and the other button then has no attribute. A description that the page changes after the change of `removeonly` reaches the button that takes focus, and only it.
- **Property 3:** a row for each of the four chips and for a remove-only input chip in an `mx-tooltip`, in Chromium's tree, which reads every button of the chip with its name and its description.
- **Property 4:** a row for each chip, and one for the remove-only input chip.

**Mutations,** each run once in Chromium and recorded: without `useARIAReferences` in the core; without `withoutReferences` in the core; both buttons described; a list that a change of `removeonly` doesn't write; the old button's description not taken away; the list written with no update after it.

## Work list

1. The code of the design.
2. The rows, and the mutations.
3. The pages of the four chips, in their _Accessibility_ sections, and the JSDoc of `mx-input-chip`, which says which button has the name and the description.
4. The sizes of the chips' rows and of `complete`, before and after.

**Not in this unit's pull request: property 5.** [`accessibility.md`](../../.agents/docs/accessibility.md) is project documentation, which has a pull request of its own ([rule](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)). Its text is [`accessibility-text.md`](accessibility-text.md), written with the implementation. This pull request completes properties 1 to 4 and says `Refs #950`. The documents' pull request merges after it and completes the finding.

## Merge order

- **#974 first.** This branch starts from its head. After its merge, this branch merges `main`.
- **#1009,** unit 7 of the owner's review, moves the rest of the input chip's constructor into hooks of the same folder, and keeps the line `useARIA(this, primary)`. Whichever merges second replaces that line with the hook's call.
- **#991 and #1007** change which list a tooltip takes for its own. A chip reads only the list on its host, so the order doesn't matter.

## Amendments

- **2026-12-23, after the code.** _Rows and witnesses_ said that only the rows of property 4 and of the remove button fail to show the defect. The run at `46a493889` found three more kinds that pass there, because they read that something is absent: the eight rows of `useARIAReferences.browser.test.ts` in which the host loses its list, the row in which a remove-only chip's host loses its description, and the row that a remove-only chip's remove button has no `aria-labelledby`. They guard the repair. The mutation without `withoutReferences` in the core also changes no result, as [the report](chip-references-report.md#mutations) says. The design didn't change.
