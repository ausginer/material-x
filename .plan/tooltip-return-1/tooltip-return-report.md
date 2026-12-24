# A tooltip's text describes its anchor again: the implementation

The repair of #981 r1 and #982 r1, by the implementer in slot h on 2026-12-23, from `186742d09`. It implements the tenth amendment of [`repo:RD-155`](../decisions/RD-155.md), and the witnesses of [`repo:RD-223`](../decisions/RD-223.md) properties 1 and 4 for a text field that leaves the document and returns.

## What changed

- **`useTooltipBehavior.ts`** observes `aria-describedby` on its anchor with one `MutationObserver`, and describes the anchor again when the attribute is gone. The observer leaves an element that isn't the anchor any more. The tooltip gives `useChildren` no `append`. `useChildren` keeps the option, which `mx-connected-button-group` uses.
- **`tooltip.mdx` and `rich-tooltip.mdx`** say in _Accessibility_ that the text comes back, that an empty `ariaDescribedByElements` keeps the anchor without a description, and WebKit's limit with an empty `aria-describedby`. The JSDoc of the two elements agrees with them. `accessibility.md` follows in a pull request of its own.
- **Nine rows:** seven in `rich-tooltip.browser.test.ts` for #981, and one for each text field in `tooltip-description.browser.test.ts` for #982.

## Verification

Playwright's Chromium alone. Firefox and WebKit are left to CI, and Safari and a screen reader weren't read.

- `tests/tooltip`, `tests/text-field`, `tests/select` and `tests/button/split-button.browser.test.ts`: 815 passed, 7 skipped.
- `tests/axe.browser.test.ts`, `tests/slotted-content.browser.test.ts`, `tests/core/utils` and `tests/tooltip`: 723 passed, 2 skipped.
- Format and lint of the changed files, and material-x's typecheck, pass.

Each mutation ran `rich-tooltip`, `tooltip-description` and `text-field.browser.test.ts`, 397 rows:

| Mutation | New rows that fail | Other rows that fail |
| --- | --- | --- |
| `useTooltipBehavior.ts` as at `186742d09` | The two removals of the page's description, the removal of the tooltip's list, and the split button | None |
| An empty description counts as none | The empty attribute in the markup, and the empty list | 2 |
| The observer stays on a former anchor and writes on the element that it observed | The button moved out of the tooltip | 7 |
| `TextFieldCore.ts` doesn't describe the field on connection | The text field and the multiline text field, removed and inserted again | 2 |

**The row of the button moved out fails only when the observer also writes on the element that it observed.** The observer's callback describes the default slot's first element, so an observer that merely stayed on a former anchor would write nothing on it, and no row would fail.

## Size

`just size`, Brotli bytes, from `186742d09`. The other 55 rows have the same size.

| Row                    | Before | After       |
| ---------------------- | ------ | ----------- |
| `tooltip/tooltip`      | 3021   | 3064 (+43)  |
| `tooltip/rich-tooltip` | 3733   | 3764 (+31)  |
| `complete`             | 56559  | 56542 (−17) |

## The repair of feature-1

The [feature proof](../reviews/tooltip-return-1/feature-proof-claude.md) read `902b4f708`. Its feature-1 is repaired after a merge of `origin/main` at `be900149d`. The row _"should add nothing to an anchor with an empty aria-describedby in its markup"_ now takes null and an empty list as the same answer, because Firefox gives null for an empty attribute. No source file changed.

`rich-tooltip.browser.test.ts` ran in each engine, one at a time. The mutation is the feature proof's third, that an empty description counts as none:

| Engine   | Unmutated            | With the mutation            |
| -------- | -------------------- | ---------------------------- |
| Chromium | 75 passed            | 3 failed, the row among them |
| Firefox  | 67 passed, 8 skipped | 3 failed, the row among them |
| WebKit   | 67 passed, 8 skipped | 3 failed, the row among them |

With the mutation, the row fails in each engine because the anchor's list has the tooltip's text element. The 8 skipped rows run only in Chromium.
