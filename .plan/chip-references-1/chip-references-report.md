# The chips pass the page's references and a tooltip's text on to their buttons — report

**Implemented 2026-12-23 by the architect, on `material-x/chip-references-1`,** for #950 r1, by the [plan](chip-references-plan.md). The code is as its design says.

## What a user hears

- **A chip that the page names by another element** has that name on its button. Before, the button kept its label's name.
- **A chip that the page describes by another element, or that has a tooltip around it,** has that description on its button. Before, the button had none.
- **An input chip with `removeonly`** has the description on its remove button, the one that takes focus. Its name is `removelabel`, as before.
- **Nothing is drawn differently,** and an `aria-label` on a chip does what it did.

## Rows

61 rows are new, in `tests/core/utils/useARIAReferences.browser.test.ts` and `tests/chip/chip.browser.test.ts`. 42 fail at `46a493889` ([readings](checks/rows-before-repair.txt)), and all pass with the repair in Chromium. So do the other browser rows of `tests/chip`, `tests/core` and `tests/tooltip`, the axe rows and the traits baseline, 1481 in all. CI runs Firefox and WebKit. The rows of property 3 read Chromium's tree, the only one that a row can read.

**After the merge of `main` at `461620058`,** which has #974, the rows of `tests/chip`, `tests/core/utils` and `tests/tooltip`, the axe rows and the traits baseline pass in Chromium. The axe file needed a longer hook timeout there: its setup imports every element, and took more than its 30 s under the load of other sessions. The conflicts were between this unit's own lines and #974's squashed copy.

## Mutations

[Each](checks/mutations.txt) ran alone in Chromium.

| Mutation                                              | Rows that fail |
| ----------------------------------------------------- | -------------- |
| Core: no `useARIAReferences`                          | 27             |
| Core: `useARIA` without `withoutReferences`           | 0, survives    |
| Hook: both buttons described                          | 5              |
| Hook: a change of `removeonly` doesn't write the list | 6              |
| Hook: the old button keeps the description            | 2              |
| Hook: no update after the list is written             | 1              |
| Hook: `useARIA` without `withoutReferences`           | 4              |
| Hook: both buttons named by the host                  | 3              |
| Hook: no `aria-label` for the primary button          | 2              |

**The one that survives changes no result.** The core's `useARIAReferences` writes the elements over the copied text in the same microtask. It survived in the three engines for the other native containers too, as M4 of #693's [feature proof](../reviews/aria-relations-1/feature-proof-claude.md). The chips keep the transformer, as every other caller does, because it saves the write. In the input chip it matters, because nothing writes over the copy on the primary button with `removeonly`.

## Size

Each chip alone grows by 163 to 204 B of Brotli, because it now brings `useARIAReferences`. `complete`, which already had it, goes from 56,671 B to 56,648 B ([readings](checks/size.txt)).

## Limits

- The trees of Firefox and WebKit, Safari itself and a screen reader weren't read.
- **The host's other `aria-*` attributes stay on the primary button with `removeonly`,** such as `aria-description`, where nothing reads them. #950 asks for the two references only.

## Property 5

[`accessibility.md`](../../.agents/docs/accessibility.md) still says that the chips are an exception. Its new text is [`accessibility-text.md`](accessibility-text.md), for a pull request of project documents that the owner merges after this unit's. #950 is complete when both are on `main`, so this unit's pull request says `Refs #950` and the documents' says `Closes #950`.
