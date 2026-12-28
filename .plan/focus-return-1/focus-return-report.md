# Focus after the removal of a chip, and from a snackbar after the window lost focus (#1207, #1215, #1191)

Contracts: #1207, revision 5, and #1215, revision 1, with `repo:RD-154` property 10 as amended a seventh time, its property 17 as amended a sixth time, and the seventh exception of `repo:RD-125` property 2. #1191, revision 3, with `repo:RD-152` property 6 as amended a fifth time. The base is `cf6f1be4d`, on `main` at `a3782fd28`.

The chip set's part was rewritten after the [feature proof](../reviews/focus-return-1/feature-proof-claude.md), by the architect's [list](document-focus-answers.md#what-the-implementer-does). The count of the place was rewritten after the [recheck](../reviews/focus-return-1/recheck-claude.md), by the architect's second [list](recheck-answers.md#what-the-implementer-does). The snackbar's part is as the feature proof read it.

## The repairs

- **The chip set.** [`useRemovedFocus`](../../packages/material-x/src/chip/hooks/useRemovedFocus.ts) decides once, in a microtask, when the page's script that removed the chip has run.
  - Before each chip that it gives focus to, it reads whether an element other than `body` is the document's `activeElement`, and stops when one is. It uses nothing else of that element.
  - It counts the place from the chips as they were before the script's first change. Between the last earlier chip that stays and the next one that stays, the page removed as many chips as left, less the new ones. The removed chip is one of them, and the others are earlier chips that had fired `remove`, up to that number. The new chips stand for the other earlier ones. So a chip that fired `remove` and that the page kept counts for the place when the page draws it again.
  - It follows focus by `focusin`. After a `focusout`, in the next task, it asks the chip whether it still has focus, and it asks the same at the chip's `remove`. The chip answers from its own shadow root, by a new action of the chips' link, `hasFocus`.
  - It notes the chip that it gave focus to itself, because Chromium and Firefox fire no `focusin` while another window has focus. Without it, focus is lost when two chips have asked and the page removes both, one after the other, in that time.
- **The snackbar.** In [`useFocusReturn`](../../packages/material-x/src/snackbar/hooks/useFocusReturn.ts), focus without a `relatedTarget` enters the snackbar only at another element than the one that it left last.
- **The pages** of `mx-chip-set` and `mx-input-chip` say what the author does with a dialog and with an element of the page's own (#1207, property 1). A page closes its dialog when the person answers, and removes the chip after that, also later. They ask for no later task.

## Removed

These parts of the first repair are gone, as the list says: the `relatedTarget` of a `focusout`, the check of a chip that the page moved in the set, and the `focus` listener that ended the search. The search over several slot reads was never committed.

## Rows and mutations

**The chip set.** The rows cover the witnesses of #1207 and #1215 but for the ones that need a real window or a page around an `<iframe>`. With the hook as at `4187411f6`, 23 of the file's 87 rows fail in each engine. The [readings](checks/place-count-mutations.txt) name the rows that fail. The [ones](checks/chip-document-mutations.txt) before the recheck are of the earlier count.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| H: the hook as at 4187411f6 | 23 | 23 | 23 |
| D1: the set does not read whether an element has focus, and ends at the first chip that keeps it | 9 | 10 | 10 |
| D2: it reads that once, before the first chip | 2 | 2 | 2 |
| D3: it moves focus at the read, and does not wait for the script | 8 | 8 | 8 |
| D4: it does not note a chip that took focus without a focusin | 1 | 1 | 1 |
| P1: no chip counts for the place but one that stays | 16 | 16 | 16 |
| P2: each earlier chip that left counts | 2 | 2 | 2 |
| P3: a chip that was there before does not end the count | 1 | 1 | 1 |
| P4: the place is the old index | 4 | 4 | 4 |
| P5: the place is counted from the last read | 12 | 12 | 12 |
| P6: each earlier chip that fired remove and left counts as removed (the sixth amendment's rule) | 4 | 4 | 4 |
| P7: an earlier chip counts as removed also when it fired no remove | 2 | 2 | 2 |
| P8: the number of other removals may be negative | 0 | 0 | 0 |
| C1: focusin is not followed | 3 | 3 | 3 |
| C2: a removed chip that asked nothing counts | 1 | 1 | 1 |
| C3: the remove event does not ask the chip | 1 | 1 | 1 |
| C4: the remove event asks the chip by :focus-within | 1 | 0 | 0 |
| C5: a focusout never ends it | 1 | 1 | 1 |
| C6: a focusout ends it without asking the chip | 3 | 2 | 2 |
| C7: a focusout ends it at once | 48 | 1 | 1 |

The six rows since the recheck are three cases, each from `createElement()` and from HTML text: the two of #1207's witness on a chip that was kept, and one where the page removes the chip and a later one that had asked. P6 is the rule that the recheck found wrong, and it fails the four rows of that witness. P7 fails the other two.

P8 fails no row. It changes only a run that removes a chip and adds others in the same script, whose place property 10 doesn't promise. The code keeps the limit because, by the source, focus would otherwise go one chip too far when the page adds a chip at the end.

C7 asks the chip whether it still has focus at once, in the `focusout` event itself, and P5 is a new form of the earlier one, so their counts aren't comparable with the earlier readings.

The zeros of C4 have a cause in the engine: only Chromium stops matching `:focus-within` on a chip whose slot changes.

**The snackbar.** Its three rows and the mutations S1 to S3 are unchanged, in the [first readings](checks/mutations.txt). The chip set's mutations there are of the code before the rewrite.

## The place, when one count fits two runs

The recheck's probe and the architect's ran with the final code in the three engines ([readings](checks/place-count-final.txt)). Each case of `recheck-1` ends on the chip in the place.

The code takes the earlier chips that fired `remove` as removed first, where the architect's trial takes the later ones. It is less code. So G3 ends on the chip in the place and G2 doesn't, and in the trial it is the other way round. Property 10 promises neither: the page removed one of two chips that had asked, and the set can't tell which.

## A real change of the window

The architect's [page](probes/chip-document-window.ts.txt) ran with the code from before the recheck in Chromium, Mozilla's own Firefox and WebKit ([readings](checks/chip-window-final.txt)). Only the count of the place has changed since, which the rows read, so it wasn't run again.

- **A removal while another window has focus:** focus is on the chip in the place in each engine, also for the last chip, for two removals and for chips drawn again from HTML text.
- **An element of the page that gets focus in that time** keeps it.
- **A set in an `<iframe>`:** when the page around it focuses its text field, the field keeps focus after the removal, and Backspace fires no `remove`. In WebKit, this is read for the same origin only.
- **The snackbar** returns focus to the page's button in each engine.

## Suites

- The 23 behavior and spec files that name a chip, a chip set or a snackbar pass, one engine at a time: Chromium 2179 passed and 1 skipped, Firefox 1981 passed and 199 skipped, WebKit 1952 passed and 228 skipped. That is with the final code, after the merge of `main` at `169812a68`, as the mutations are. The window was read before it.
- The format, the lint of the changed files and material-x's typecheck pass.

## Not promised

A chip that gets its focus back while another window has focus, after it lost it to another element: when the page closes a dialog that took it, or focuses the chip by script. No event tells the set of it in Chromium and Firefox, so its removal then moves nothing. Property 10 says so, and the owner's answer to `repo:RD-154` Q5 is that the set reads nothing more.

## Not read

- Safari itself, a screen reader, and the two pages in Storybook.
- A chip in another site's `<iframe>` in WebKit, where the probe couldn't give it focus.
- The change in size, which `verify` reads.
