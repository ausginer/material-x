# The tooltip's own list on its anchor: the implementation

The repair of #1007 r0, by the implementer in slot h on 2026-12-23, from `9f932ee32`, the head of #991. It implements [`repo:RD-155`](../decisions/RD-155.md) property 7 where the code didn't hold it, and the part of the amendment of [`repo:RD-207`](../decisions/RD-207.md) that takes the text field and the select out of the observer.

**#1007 r1 changed whose list it is,** and [its section](#the-repair-of-r1) has the present state. The sections before it describe `87e4dad69`.

## What changed

- **`useTooltipBehavior.ts`** keeps whether the anchor's list is the tooltip's, and no longer compares `ariaDescribedByElements` with the list that it wrote. Any write of `aria-describedby` that isn't the tooltip's own makes the description the page's. The tooltip takes the observer's record of its own write, so the callback runs only for the page's writes.
- **An anchor that takes the text as a value isn't observed.** One that is defined after the tooltip wrote on it loses the list and the observer.
- **Nine rows** in `rich-tooltip.browser.test.ts`: the six witnesses of property 1, the row of property 2, and two for parts of the source that no witness reads. These are an anchor with the page's description that replaces the first, and a page that writes its description and moves the tooltip in one task.
- **No documentation changes.** The two tooltip pages and `accessibility.md` already say what the code now does.

## Verification

The [readings](checks/mutations.txt) of the rows and the mutations, one engine at a time:

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `rich-tooltip` and `tooltip-description` | 132 passed | 96 passed, 36 skipped | 96 passed, 36 skipped |
| `useTooltipBehavior.ts` as at `9f932ee32` | 5 failed | 5 failed | 5 failed |
| Every empty list is the tooltip's | 6 failed | 6 failed | 6 failed |
| Only the first anchor is observed | 1 failed | 1 failed | 1 failed |
| The records aren't taken before the comparison | 1 failed | 1 failed | 1 failed |
| The record of the tooltip's own write isn't taken | 9 failed | 9 failed | 9 failed |
| A new anchor inherits the former one's ownership | 1 failed | 1 failed | 1 failed |

- **The five rows that fail without the repair** are the first five witnesses of #1007. The sixth fails when every empty list is the tooltip's, and property 2's row when only the first anchor is observed.
- **The architect's [probe](../tooltip-return-1/probes/own-list.browser.test.ts.txt)** gives the 34 lines that he recorded for his form, in each engine.
- **The [probe](../reviews/tooltip-return-1/probes/return-sequences.browser.test.ts.txt) of #991's feature proof** passes: 32 rows in Chromium, and 24 in Firefox and WebKit, where its 8 rows of Chromium's tree are skipped.
- **In Chromium,** `tests/tooltip`, `tests/text-field`, `tests/select`, `split-button.browser.test.ts` and `axe.browser.test.ts`: 1769 passed, 7 skipped. This run came before the last row and one change to a row's text, and the source is the same.
- Format and lint of the changed files, and material-x's typecheck, pass.

Property 3's witness is the source: `describe` observes `described`, which is `undefined` for an element in `descriptionContext`. Safari itself and a screen reader weren't read.

## Size

Brotli bytes. The first column is #991's record, whose source has changed only in comments since.

| Entry                  | #991  | Here        |
| ---------------------- | ----- | ----------- |
| `tooltip/tooltip`      | 3064  | 3048 (−16)  |
| `tooltip/rich-tooltip` | 3764  | 3763 (−1)   |
| `complete`             | 56542 | 56614 (+72) |

The growth of `complete` isn't the sum of the two entries. Its cause wasn't looked for.

## For the architect

`RD-155` property 12 says that in WebKit an empty `aria-describedby` written over the tooltip's list changes nothing and the anchor keeps the text. That holds until the text's element is replaced. The write is the page's by #1007's property 1, so the tooltip doesn't set the list again, and the anchor then has no description, which is what the page asked for. The form that the architect read does the same. The two tooltip pages have the same sentence, and it isn't changed here.

The thirteenth amendment of `RD-155` answers this: the list stays the tooltip's after such a write, and a new text replaces the old one.

## The repair of r1

By the implementer in slot h on 2026-12-23, from `b5d531a36`, on feature-1 to feature-3 of the [feature proof](../reviews/tooltip-own-list-1/feature-proof-claude.md). It implements the thirteenth amendment of [`repo:RD-155`](../decisions/RD-155.md).

- **`useTooltipBehavior.ts`** keeps the list that it set on its anchor. A write of the page's ends the ownership only when the anchor's list has other elements than that one, both in the observer's callback and where `describe` takes the records.
- **Five rows** in `rich-tooltip.browser.test.ts`: the seventh to the tenth witnesses, and one that r1 doesn't name. It holds the comparison where `describe` takes the records, which happens when the page writes and moves the tooltip in one task. No other row fails without that comparison.
- **The two tooltip pages don't change,** as the amendment says.

The [readings](checks/same-list-mutations.txt), one engine at a time. A mutation without a reading in Firefox and WebKit ran in Chromium alone:

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `rich-tooltip` and `tooltip-description` | 137 passed | 101 passed, 36 skipped | 101 passed, 36 skipped |
| `useTooltipBehavior.ts` as at `87e4dad69` | 3 failed | 3 failed | 4 failed |
| The observer stays on a former anchor | 1 failed | 1 failed | 1 failed |
| A record that `describe` takes always ends the ownership | 1 failed | 1 failed | 1 failed |
| A record that the callback gets always ends it | 2 failed | 2 failed | 3 failed |
| The callback doesn't compare | 4 failed |  |  |
| The comparison without the lengths | 4 failed |  |  |
| The comparison without the elements | 1 failed |  |  |
| `describe` takes no records before it writes | 1 failed |  |  |
| Only the first anchor is observed | 1 failed |  |  |
| A new anchor inherits the former one's ownership | 1 failed |  |  |
| An anchor that leaves isn't cleared | 5 failed |  |  |
| `describe` doesn't take the record of its own write | 9 failed, and it runs without end |  |  |

- **At `87e4dad69`,** the seventh and eighth witnesses and the fifth row fail in the three engines, and the ninth in WebKit alone. The tenth holds there, and fails when the observer stays on a former anchor.
- **The architect's and the reviewer's probes** give the architect's readings of his form, line by line, in the three engines.
- **In Chromium,** `tests/tooltip`, `tests/text-field`, `tests/select`, `split-button.browser.test.ts` and `axe.browser.test.ts`: 1775 passed, 7 skipped.
- Format and lint of the changed files, and material-x's typecheck, pass. Safari itself and a screen reader weren't read.

Brotli bytes:

| Entry                  | `87e4dad69` | Here        | Against #991 |
| ---------------------- | ----------- | ----------- | ------------ |
| `tooltip/tooltip`      | 3048        | 3082 (+34)  | +18          |
| `tooltip/rich-tooltip` | 3763        | 3787 (+24)  | +23          |
| `complete`             | 56614       | 56655 (+41) | +113         |
