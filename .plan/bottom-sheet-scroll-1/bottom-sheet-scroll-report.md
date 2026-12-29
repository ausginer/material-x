# In WebKit, an opening of `mx-bottom-sheet` scrolls the page to a selection that is still below the window (#1230)

Contract: #1230, revision 1. The base is `2fff6f9a6`. **At this reading no source had changed:** each repair that was tried costs another behavior of the opening, so the choice is a [question](#question). The numbers are in the [readings](checks/readings.txt).

## The cause

1. The opening focuses the field while the sheet is at the start of its slide, `translate: 0 100%`, below the window.
2. WebKit restores the field's selection and scrolls to it about two frames later. The sheet has hardly moved by then, so the selection is still below the window's edge.
3. WebKit then scrolls the page towards the selection, although the sheet is fixed to the window. It doesn't do so for a caret, or for a focused button.

- **The slide is what makes the difference.** Without `translate`, without the transition, and with a slide from the side, the page stays at 0 ([probe](probes/cause.browser.test.ts.txt)). `mx-side-sheet` slides from the side.
- **Only WebKit scrolls.** Chromium and Firefox scroll the page in no case of the [three-engine probe](probes/repairs.browser.test.ts.txt).
- **WebKit's source wasn't read.** That it ignores the fixed position for a selected range and not for a caret is an inference from the readings.

## What the issue hadn't read

In WebKit, in both variants unless the table says otherwise ([probe](probes/contents-layouts.browser.test.ts.txt)).

| Case | The page |
| --- | --- |
| `<input value="abcdef">` that nobody touched, which WebKit selects whole at its first focus | Scrolls by 23px |
| `<input>` with `select()`, and a `<textarea>` with a part selected | Scrolls by 23px |
| `mx-text-field` and `mx-multiline-text-field` with a part selected | Scrolls by 35px to 37px |
| A word that a person selected with a double click, then a close and a `showModal()` | Scrolls by 23px |
| A selection in a field at the lower edge of the sheet's content, or below it | Scrolls by 147px to 298px |
| A collapsed caret in an `<input>` or a `<textarea>`, an empty `<input>`, a value that a script set, an untouched `mx-text-field` with a value, a `contenteditable`, a button | Stays |
| The sheet before or after the page's content, in a positioned element, in a scroller, or on a short page, with a selection | Scrolls by 23px. The scroller stays |
| `mx-dialog` in both layouts and the modal `mx-side-sheet`, in windows 1000px and 400px wide, with a selection | Stays |

So the defect is wider than the issue says: an `<input>` with a `value` attribute is enough, and the layout doesn't matter.

## Repairs that were tried

| Repair | The page in WebKit | Cost |
| --- | --- | --- |
| **A.** `focus({ preventScroll: true })`, then `scrollIntoView({ block: 'nearest', inline: 'nearest' })` | Stays | In the three engines, a long field no longer scrolls to its own caret. A field below the fold is at the edge of the sheet's content, and not nearer its middle |
| `preventScroll` alone | Stays | In Chromium and Firefox, a field below the fold gets the focus out of view |
| `preventScroll`, then a second `focus()` | Stays | The same as `preventScroll` alone |
| The focus with the sheet drawn at its place, then the slide | Scrolls | Not a repair |
| **B.** The slide starts two frames after the opening | Stays, in 10 of 10 openings; with one frame it scrolls | The motion starts later, and the repair depends on when WebKit scrolls |

A's first cost, read as the field's own scroll position after the opening: a `<textarea>` of 60 lines with its caret at the end is at 1216px in WebKit, 1044px in Chromium and 926px in Firefox today, and at 0 with A. The caret is then out of sight.

In WebKit, `preventScroll` alone still scrolls the sheet's content to the field. Applied in WebKit only, it would leave Chromium and Firefox as they are, and cost only the field's own scroll in WebKit. That needs a check for the engine.

## Question

**Which cost does the sheet accept?**

- **A, in the three engines.** Recommended. It keeps the page in place with two platform calls and no dependence on timing. A person who opens a sheet with a long draft sees its start until they move to the caret.
- **A's `preventScroll` in WebKit only,** with a check for the engine.
- **B,** which changes the start of the motion.
- **No repair.** The documentation names the scroll in Safari, and a report goes to WebKit.

The repair, its two witness rows and the pull request wait for the answer.

## Not read

Safari itself, a page inside an `<iframe>`, a touch keyboard, and whether typing brings the caret into view after A.

## The repair

The [ruling](bottom-sheet-scroll-ruling.md) and [`repo:RD-273`](../decisions/RD-273.md) answered the question above with A, and widened it to the modal `mx-side-sheet`. The contract is #1230, revision 2.

- **The source:** `focusDialog`, in [`focusDialog.ts`](../../packages/material-x/src/core/utils/focusDialog.ts), has a third parameter, `slidesIn`. With it, the slotted element gets the focus with `preventScroll`, and is then scrolled into view by the least amount. `mx-bottom-sheet` sets it for each opening that moves the focus, and `mx-side-sheet` for its modal one. `mx-dialog` and the standard side sheet keep the browser's own scroll.
- **The documentation:** `bottom-sheet.mdx` says how a page focuses a field itself.

This section up to _After the feature proof_ describes `31c3ea436`. The rows of the button far below and the scroll have changed since.

### Rows and mutations

The rows of the page's position leave the opening's motion running. The fixtures' `open()` ends the motion at once, so WebKit finds the field in the window, and a row that used it would pass with the defect.

| Rows | Mutation | Fails in |
| --- | --- | --- |
| A field with a selection: both variants of `mx-bottom-sheet`, and the modal `mx-side-sheet` | The browser's own `focus()` in both sheets | WebKit: 3 |
| A button far below: `mx-bottom-sheet`, and the modal `mx-side-sheet` | `preventScroll` and no `scrollIntoView()` | Chromium and Firefox: 2 each |
| A long text in `mx-dialog` | `mx-dialog` focuses as the sheets do | The three engines: 1 each |
| `RD-271`'s row of an action below the window's edge | The standard side sheet focuses as the modal one does | Firefox: 1 |

In WebKit, `preventScroll` alone still scrolls the sheet's content, so the rows of the button can't show their mutation there. The failures are in the [readings](checks/repair.txt).

### Suites

The three behavior files, and a set of 29 files with the three elements' directories, `tests/search` and the shared suites that list the elements, pass in Chromium, WebKit and Firefox. The size rows pass. The scan for legacy patterns names two lines of `dialog.browser.test.ts` that this unit doesn't change. Links were checked by hand.

### After the feature proof

The [feature proof](../reviews/bottom-sheet-scroll-1/feature-proof-claude.md) found that an element without a box, such as `mx-button`, and a control in a tall element of the page opened out of view. The [answers](feature-proof-answers.md) and `RD-273` as amended ask for the control itself. The contract is #1230, revision 3.

- **The source:** with `slidesIn`, `focusDialog` scrolls the slotted element into view, and then the focused element of each open shadow tree inside it, down to the control, each by the least amount. The focus is unchanged.
- **The documentation:** `bottom-sheet.mdx` and `side-sheet.mdx` say that the sheet can't reach a control in a closed shadow tree, and how such an element scrolls to its control itself.
- **The rows:** the two rows of the button far below now have an `mx-button` and read that its control is at the lower edge of the content's view. Two rows of `mx-bottom-sheet` are new: a control far below the top of a tall element of the page, and the whole box of a text field far below.

The mutations, on the three behavior files. _Page_ is the three rows of a field with a selection, _edge_ the two rows of the `mx-button`, _tall_ and _field_ the two new rows. The failing rows are in the [readings](checks/repair-in-view.txt).

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| 1. The browser's own `focus()` in both sheets | Edge | Edge | Page, edge, field |
| 2. `preventScroll`, and no `scrollIntoView()` | Edge, tall, field | Edge, tall, field | Edge, field |
| 3. `mx-dialog` focuses as the sheets do | Its long text | Its long text | Its long text |
| 4. The standard side sheet focuses as the modal one does | None | `RD-271`'s action below the window's edge | None |
| 5. `scrollIntoView()` on the slotted element alone | Edge, tall | Edge, tall | Edge, tall |
| 6. `scrollIntoView()` on the focused control alone | Field | Field | Field |
| 7. The same scrolls with `block: 'center'` | Edge | Edge | Edge |
| 8. The same scrolls, and then the control to the middle | Edge | Edge | Edge |
| 9. The browser's own `focus()`, and then the same scrolls | Edge | Edge | Page |

- **Every mutation that #1230 names fails its rows in every engine that the contract expects.** Mutation 4 shows in Firefox alone, and the page's rows in WebKit alone, as #1230 says.
- **The feature proof's [probe](../reviews/bottom-sheet-scroll-1/probes/into-view.browser.test.ts.txt)** reads the control in view in each of its 66 openings, in each engine, and the page never scrolls.
- **Unmutated,** the three behavior files pass in the three engines, and a wider set of 26 files passes in Chromium. The size rows pass. Both changed MDX pages compile with Storybook's loader. The scan for legacy patterns names the same two lines of `dialog.browser.test.ts` as before.
- **Not read:** Safari itself, and the new documentation snippet as it is written. The architect's probe read an element that scrolls itself in the same way.
