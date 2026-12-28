# The keyboard scrolls a long text in `mx-dialog` and `mx-search-view`, and a focused dialog has its ring in forced colors (#1051, #1052)

Contracts: #1051, revision 1, and #1052, revision 2. The base is `afc77c186`. The form is `mx-bottom-sheet`'s, by [`repo:RD-197`](../decisions/RD-197.md) properties 8 and 11.

## The repairs

- **The scroller (#1051).** The content of `mx-dialog` and the results of `mx-search-view` scroll in a `<div>` around the slot, which keeps the slot's class and, in the dialog, its id. Neither has a `tabindex`. [`useResultsKeyboard`](../../packages/material-x/src/search/hooks/useResultsKeyboard.ts) takes the scroller and the slot, because it scrolls the one and reads the items of the other.
- **The documentation (#1051).** [`dialog.mdx`](../../packages/material-x/src/dialog/dialog.mdx), [`search.mdx`](../../packages/material-x/src/search/search.mdx) and the comments of the two elements say that a long text in which nothing takes focus gets `tabindex="0"`, with an example. The dialog's say when the opening focuses that text: an element before it that takes focus, such as a close button, comes first.
- **The ring (#1052).** In [the dialog's styles](../../packages/material-x/src/dialog/styles/main.styles.css), the forced-colors edge is on the basic dialog alone, and only while `:focus-visible` doesn't match it. The rule `outline: none` of the full-screen dialog is gone, because the edge no longer reaches it.

The shared layer hook isn't touched.

## Rows

- **#1051:** six in [`dialog.browser.test.ts`](../../packages/material-x/tests/dialog/dialog.browser.test.ts), three per layout, and four in [`search-view.browser.test.ts`](../../packages/material-x/tests/search/search-view.browser.test.ts), two per layout. The docked view is read too, which the issue didn't read.
- **#1052:** two in [`dialog.spec.browser.test.ts`](../../packages/material-x/tests/dialog/dialog.spec.browser.test.ts), one per layout.
- **A shared fixture:** [`scroller.fixtures.ts`](../../packages/material-x/tests/scroller.fixtures.ts) has the long text and the reading of whether the browser stops at a plain scroller. They were `mx-bottom-sheet`'s, whose rows now take them from there and assert the same.
- **One older row is adapted:** _should lay out the slotted content in the results, in order_ reads `assignedElements()` of the slot in the results, because the results' element is no longer the slot. Its expectation is the same. No other row of the two elements changed.

## Mutations

In Chromium, except the last but one, which is in Firefox.

| Source | Rows that fail |
| --- | --- |
| As at `afc77c186` | 6: Tab to the scroller, in each layout of each element, and the two of #1052 |
| The dialog's slot is the scroller again | 2: Tab to the content, in each layout |
| The view's slot is the scroller again | 2: Tab to the results, in each layout |
| The basic dialog's edge stays under the focus | 1: the basic row of #1052 |
| The full-screen dialog has `outline: none` | 1: the full-screen row of #1052 |
| The full-screen dialog has the edge without the focus | 1: the full-screen row of #1052 |
| An arrow key reveals an item in the slot, and not in the scroller | 1: the row of #780 on each ArrowDown and ArrowUp |
| The dialog's scroller has `tabindex="0"` | 2: Tab and Shift+Tab through the parts |

The other rows of #1051 pass at the base. They hold what the documentation says of `tabindex="0"`, and that an opening still focuses the first action while the content scrolls.

## Suites

The behavior rows are the 22 files that name one of the two elements or use a fixture that does, and the spec rows are the four such files.

| Engine   | Behavior               | Spec                |
| -------- | ---------------------- | ------------------- |
| Chromium | 2209 pass, 15 skipped  | 233 pass            |
| Firefox  | 1963 pass, 261 skipped | 233 pass            |
| WebKit   | 1954 pass, 270 skipped | 226 pass, 7 skipped |

- After these runs, the two rows of #1052 stopped reading `outline-offset`, at the architect's request, because #1195's repair can change it. Their file then passed again in Chromium and Firefox.
- WebKit skips the two rows of #1052, because Playwright doesn't emulate forced colors there, and the four rows on Tab to the scroller, because it makes no scroller a Tab stop.
- The 607 rows of the node project pass.

## What is drawn

No visual baseline is expected to change. The visual rows of the two elements ran on this machine with the unit's source and with the base's. Nine of their images differ from the baselines, which GitHub's runner records, and those nine are the same bytes with both sources. The others match their baselines.

What a press in the text focuses didn't change in any engine, for either element.

## What the unit leaves to #1195

**A full-screen dialog's ring is mostly outside the window,** with and without forced colors, although its computed style is `auto`. These are the pixels that the ring draws in a window of 1280px by 720px:

| The focused element                    | Chromium | Firefox | WebKit      |
| -------------------------------------- | -------- | ------- | ----------- |
| The basic dialog                       | 5375     | 5338    | 3620        |
| The full-screen dialog                 | 2612     | 0       | 6           |
| The scroller of the full-screen dialog | 3896     | 0       | no Tab stop |
| The results of the full-screen view    | 6424     | 3840    | no Tab stop |

So with #1052 repaired, a person in Firefox still doesn't see the focus on a full-screen dialog in high contrast. The architect ruled on 2026-12-28 that #1195 repairs it in every color mode, and that this unit doesn't.

Chromium's stop at the scroller of the full-screen dialog is new with this unit. #1195's table was read before it and says that Tab doesn't stop there. The ring there is one pixel wide.

## Size

Bytes of Brotli, by size-limit, one reading of each source. No other row of the 59 differs.

| Row                  | Base  | Unit  | Difference |
| -------------------- | ----- | ----- | ---------- |
| `dialog/dialog`      | 3888  | 3890  | +2         |
| `search/search-view` | 5677  | 5717  | +40        |
| `complete`           | 59929 | 59853 | -76        |

## Texts for `.agents/docs/accessibility.md`

They go into a pull request of their own.

- Under `mx-dialog`, in the current behavior: _In forced colors, the basic dialog has an edge, which gives way to the browser's focus ring while the dialog has the keyboard's focus (`src/dialog/styles/main.styles.css`; `tests/dialog/dialog.spec.browser.test.ts`)._
- Under `mx-dialog` and under `mx-search-view`, in the missing requirements: _**A long text in which nothing takes focus needs `tabindex="0"`,** which the page sets. Tab doesn't stop at a scroller in Safari's engine, so the keyboard doesn't reach the text there without it. `[Docs]`_

## Not read

- Safari itself, a Windows contrast theme and a screen reader.
- The Storybook pages of the two documents, in a browser.
