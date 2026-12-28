# Focus after the removal of a chip, and from a snackbar after the window lost focus (#1207, #1215, #1191)

Contracts: #1207, revision 3, and #1215, revision 1, with `repo:RD-154` properties 10 and 17 as amended a sixth time and the seventh exception of `repo:RD-125` property 2. #1191, revision 3, with `repo:RD-152` property 6 as amended a fifth time. The base is `cf6f1be4d`, on `main` at `a3782fd28`.

The chip set's part was rewritten after the [feature proof](../reviews/focus-return-1/feature-proof-claude.md), by the architect's [list](document-focus-answers.md#what-the-implementer-does). The snackbar's part is as the feature proof read it.

## The repairs

- **The chip set.** [`useRemovedFocus`](../../packages/material-x/src/chip/hooks/useRemovedFocus.ts) decides once, in a microtask, when the page's script that removed the chip has run.
  - Before each chip that it gives focus to, it reads whether an element other than `body` is the document's `activeElement`, and stops when one is. It uses nothing else of that element.
  - It counts the place from the chips as they were before the script's first change. New chips stand for the earlier ones that left without a `remove`.
  - It follows focus by `focusin`. After a `focusout`, in the next task, it asks the chip whether it still has focus, and it asks the same at the chip's `remove`. The chip answers from its own shadow root, by a new action of the chips' link, `hasFocus`.
  - It notes the chip that it gave focus to itself, because Chromium and Firefox fire no `focusin` while another window has focus. Without it, focus is lost when two chips have asked and the page removes both, one after the other, in that time.
- **The snackbar.** In [`useFocusReturn`](../../packages/material-x/src/snackbar/hooks/useFocusReturn.ts), focus without a `relatedTarget` enters the snackbar only at another element than the one that it left last.
- **The pages** of `mx-chip-set` and `mx-input-chip` say what the author does with a dialog and with an element of the page's own (#1207, property 1). They ask for no later task.

## Removed

These parts of the first repair are gone, as the list says: the `relatedTarget` of a `focusout`, the check of a chip that the page moved in the set, and the `focus` listener that ended the search. The search over several slot reads was never committed.

## Rows and mutations

**The chip set.** The rows cover the witnesses of #1207 and #1215 but for the ones that need a real window or a page around an `<iframe>`. With the hook as at `4187411f6`, 17 of the file's 81 rows fail in each engine. The [readings](checks/chip-document-mutations.txt) name the rows that fail.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| H: the hook as at 4187411f6 | 17 | 17 | 17 |
| D1: the set does not read whether an element has focus, and ends at the first chip that keeps it | 9 | 10 | 10 |
| D2: it reads that once, before the first chip | 2 | 2 | 2 |
| D3: it moves focus at the read, and does not wait for the script | 5 | 5 | 5 |
| D4: it does not note a chip that took focus without a focusin | 1 | 1 | 1 |
| P1: no chip counts for the place but one that stays | 10 | 10 | 10 |
| P2: each earlier chip that left counts | 2 | 2 | 2 |
| P3: a chip that was there before does not end the count | 1 | 1 | 1 |
| P4: the place is the old index | 4 | 4 | 4 |
| P5: the place is counted from the last read | 8 | 8 | 8 |
| C1: focusin is not followed | 3 | 3 | 3 |
| C2: a removed chip that asked nothing counts | 1 | 1 | 1 |
| C3: the remove event does not ask the chip | 1 | 1 | 1 |
| C4: the remove event asks the chip by :focus-within | 1 | 0 | 0 |
| C5: a focusout never ends it | 1 | 1 | 1 |
| C6: a focusout ends it without asking the chip | 3 | 2 | 2 |
| C7: a focusout ends it at once | 42 | 2 | 2 |

The zeros of C4 have a cause in the engine: only Chromium stops matching `:focus-within` on a chip whose slot changes.

**The snackbar.** Its three rows and the mutations S1 to S3 are unchanged, in the [first readings](checks/mutations.txt). The chip set's mutations there are of the code before the rewrite.

## A real change of the window

The architect's [page](probes/chip-document-window.ts.txt) ran with the final code in Chromium, Mozilla's own Firefox and WebKit ([readings](checks/chip-window-final.txt)).

- **A removal while another window has focus:** focus is on the chip in the place in each engine, also for the last chip, for two removals and for chips drawn again from HTML text.
- **An element of the page that gets focus in that time** keeps it.
- **A set in an `<iframe>`:** when the page around it focuses its text field, the field keeps focus after the removal, and Backspace fires no `remove`. In WebKit, this is read for the same origin only.
- **The snackbar** returns focus to the page's button in each engine.

## Suites

- The 20 behavior and spec files that name a chip, a chip set or a snackbar pass, one engine at a time: Chromium 1949 passed and 1 skipped, Firefox 1751 passed and 199 skipped, WebKit 1726 passed and 224 skipped. That is after the merge of `main` at `d9f161b2d`. The mutations and the window were read before it, with the same chip and snackbar code.
- The format, the lint of the changed files and material-x's typecheck pass.

## Not read

- Safari itself, a screen reader, and the two pages in Storybook.
- A chip in another site's `<iframe>` in WebKit, where the probe couldn't give it focus.
- Focus that the page's script gives to a chip while another window has focus, when that chip's `remove` came before. No event tells the set of it in Chromium and Firefox, so by the source its removal then moves nothing.
- The change in size, which `verify` reads.
