# Focus after the removal of a chip, and from a snackbar after the window lost focus (#1207, #1191)

Contracts: #1207, revision 1, with `repo:RD-154` property 10 as amended a fourth time, and #1191, revision 3, with `repo:RD-152` property 6 as amended a fifth time. The base is `cf6f1be4d`, on `main` at `a3782fd28`.

## The repairs

- **The chip set.** [`useRemovedFocus`](../../packages/material-x/src/chip/hooks/useRemovedFocus.ts) keeps two facts apart: which chips have asked to be removed, and which chip has focus now. It used to keep one record from the `remove` event, which ended when focus left the chip.
  - It follows focus by the `focusin` and `focusout` that reach the set's host, so focus that comes back to a chip counts again.
  - The place is found at the read that no longer has the chip: after the last chip before it that is left. So it is right after an earlier removal, and when one read finds several chips removed.
  - The search ends at the first chip that gets a `focus` event, which the set hears before the chip's own listeners. Where the listener then moves focus doesn't matter.
  - The set reads `:focus` on its own chips, and nothing of the document (`repo:RD-125`).
- **The snackbar.** In [`useFocusReturn`](../../packages/material-x/src/snackbar/hooks/useFocusReturn.ts), focus without a `relatedTarget` enters the snackbar only at another element than the one that it left last.
- **The pages** of `mx-chip-set` and `mx-input-chip` say what the author does with a dialog and with an `<iframe>` (#1207, property 1).

## Beyond the contract's witnesses

- **A chip that the page moves within the set.** Firefox and WebKit fire no `focusout` when a move takes a chip's focus. On `main`, a later removal of that chip takes focus from the page's element. Property 10 rules it out, so the set reads the chip's `:focus` at each read of its slot, and a row holds it.
- **A chip that had focus before the set was created,** as when a page's own element creates the set around it. The set reads `:focus` at the `remove` event. On `main` it reads `:focus-within`, which Chromium stops matching when the chip's slot changes, so focus is lost there.

## A departure from the witnesses

#1207 describes two rows by time: a removal 200 ms after each `remove`, and one 300 ms after Delete. The rows keep the removals and run them after the last key instead. The order is the same, and a slow run can't change it.

## Rows and mutations

There are 16 new rows of the set and 3 of the snackbar. With the hooks of `a3782fd28`, 13 of the 19 fail in each engine. The others hold what already worked. The [readings](checks/mutations.txt) name the rows that fail.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The hooks as at `a3782fd28` | 13 | 13 | 13 |
| S1: focus from no element always enters the snackbar | 2 | 2 | 2 |
| S2: focus from no element never enters it | 1 | 1 | 1 |
| S3: it enters unless the element matched `:focus` at its `focusout` | 1 | 1 | 1 |
| C1: focus that comes back to a chip isn't followed | 5 | 5 | 5 |
| C2: the place is the one at the `remove` event | 3 | 3 | 3 |
| C3: the place is the index in the last read | 1 | 1 | 1 |
| C4: a chip took focus only at `focusin` | 3 | 3 | 3 |
| C5: a move between chips before the removal ends the search | 7 | 7 | 7 |
| C6: a chip that stays isn't read for focus | 0 | 1 | 1 |
| C7: the `remove` event doesn't read focus | 1 | 1 | 1 |
| C8: the `remove` event reads `:focus-within` | 1 | 0 | 0 |
| C9: another element that took focus doesn't end it | 3 | 3 | 3 |
| C10: focus that comes back doesn't stop the timer | 2 | 1 | 1 |
| C11: focus lost to no element never ends it | 1 | 1 | 1 |
| C12: a chip that fired no `remove` counts | 1 | 1 | 1 |
| C13: focus lost to no element ends it at once | 26 | 1 | 1 |

The zeros have a cause in the engine: Chromium fires the `focusout` that C6 stands in for, and only Chromium stops matching `:focus-within`, which C8 reads.

## Suites

- The two changed test files pass in Chromium (105), and in Firefox and WebKit (100, with 5 rows for Chromium alone).
- The 13 other behavior and spec files that name a chip set or a snackbar pass in Chromium: 1140 rows, one skipped.
- The format, the lint of the changed files and material-x's typecheck pass. The scan for legacy patterns has one result, in a test, where the listener is the native dialog's own `close()`: skipped.

## Not read

- A real change of the window with this code. The condition of the snackbar is the one that the architect's [readings](checks/window-focus-return.txt) tried as form `a`.
- Safari itself, a screen reader, and the two pages in Storybook.
- The change in size, which `verify` reads.
