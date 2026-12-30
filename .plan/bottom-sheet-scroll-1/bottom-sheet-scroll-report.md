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

The [feature proof](../reviews/bottom-sheet-scroll-1/feature-proof-claude.md) found that an element without a box, such as `mx-button`, and a control in a tall element of the page opened out of view. The [answers](feature-proof-answers.md) and `RD-273` as amended ask for the control itself. The contract is #1230, revision 3. This section describes `4ccf864ba`: the scroll and two of the rows have changed since.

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

### After the recheck

The [recheck](../reviews/bottom-sheet-scroll-1/recheck-claude.md) found that an opening scrolled a sheet's heading out of view above an element whose control was in view already, that the documentation's snippet left an `mx-button` out of view, and that no row read a control in a tree inside the slotted element's tree. The [answers](recheck-answers.md) and `RD-273` as amended a second time let the control decide. The contract is #1230, revision 4. This section describes `d186eee72`: the scroll and some of the rows have changed since.

- **The source:** `focusDialog` takes the content's scroller, `content`, in place of `slidesIn`, because it has to know the view. After the focus it scrolls to the control. Only when that moved the content does it scroll to each element around the control that fits in the view, from the slotted element inward, and to the control last. A control that is larger than the view and partly in it moves nothing.
- **Why it reads whether the content moved,** and doesn't compare the control's box with the view: a control can be out of view in a scroller of its own element, which then scrolls, while the content needn't.
- **The documentation:** the snippet for a closed tree, in both pages, scrolls to `event.composedPath()[0]`. The text before it says when the sheet scrolls to the element with that tree.
- **The rows,** in `bottom-sheet.browser.test.ts`: a new row of three cases for a control that is in view, below a block of 100px that stands for the heading, and a new form of the row of the tall element, with an `mx-button` that is read at the edge. The three cases also read that the element isn't wholly in view, so a change of the window's size can't make them pass for nothing.

The mutations, on the rows of the three behavior files that name #1230, `RD-271` or `RD-273`. _Page_, _edge_ and _field_ are the rows of the table above, _tall_ is the row of the tall element in its new form, and _open_, _closed_ and _fits_ are the three cases of a control in view. The failing rows are in the [readings](checks/repair-control-in-view.txt).

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| 0. The source at `4ccf864ba` | Open, closed, fits, tall | The same | The same |
| 1. The browser's own `focus()` in both sheets | Edge, tall | Edge, tall | Page, edge, tall, field |
| 2. `preventScroll`, and no `scrollIntoView()` | Edge, tall, field | The same | The same |
| 3. `mx-dialog` focuses as the sheets do | Its long text | The same | The same |
| 4. The standard side sheet focuses as the modal one does | None | `RD-271`'s action below the window's edge | None |
| 5. `scrollIntoView()` on the slotted element alone | Edge, open, closed, fits, tall | The same | The same |
| 6. `scrollIntoView()` on the control alone | Field | Field | Field |
| 7. The same scrolls with `block: 'center'` | Edge, tall | Edge, tall | Edge, tall |
| 8. The same scrolls, and then the control to the middle | Edge, tall | Edge, tall | Edge, tall |
| 9. The browser's own `focus()`, and then the same scrolls | Edge, tall | Edge, tall | Page |
| 10. No scroll below the first open tree | Tall | Tall | Tall |
| 11. A scroll to each element that fits, also when the control is in view | Fits | Fits | Fits |
| 12. A scroll also to a control larger than the view that is partly in it | Closed | Closed | Closed |
| 13. A scroll also to an element that doesn't fit, when the control is out of view | Tall | Tall | Tall |

- **Every mutation that #1230 names fails its rows,** in the engines that it names.
- **The architect's [probe](probes/control-in-view.browser.test.ts.txt)** reads the same with this source as with its own rule, in its 52 cases in each engine. One case differs by 1px in WebKit, where the browser itself scrolls: the old snippet with an `mx-button`.
- **The recheck's [probe](../reviews/bottom-sheet-scroll-1/probes/recheck-scroll.browser.test.ts.txt),** with the snippet taken from the MDX page: the page never scrolls in its 69 openings, in each engine, and each control is in view, with two exceptions that the base has too. A text of 1200px that takes the focus is larger than the view, and WebKit scrolls to its top by itself, so the heading is gone there. In Firefox, an element without a box and with a closed tree takes no focus.
- **Unmutated,** the three behavior files pass in the three engines, and a wider set of 28 files passes in Chromium. The size rows were built and run without an error. Both changed MDX pages compile with Storybook's loader. The scan for legacy patterns finds nothing.
- **Not read:** Safari itself, a sheet that opens again after its content was scrolled, right-to-left, and the visual rows, which run in `verify`.

### After the second recheck

The [second recheck](../reviews/bottom-sheet-scroll-1/recheck-2-claude.md) found that a sheet that opens again after its content was scrolled hid the heading above its first control, and that a control cut off by 1px moved the content by 61px. The [answers](recheck-2-answers.md) and `RD-273` as amended a third time put a control that is out of view in the middle, where the browsers put it. The contract is #1230, revision 5. This section describes `f113d3580`: the scroll, its rows and the documentation have changed since.

- **The source:** `focusDialog` scrolls to the control alone, by the least amount. When the control was wholly above or below the view and that scroll moved the content, a second scroll puts it in the middle. A control that is taller than the view and partly in it moves nothing, and one that is wholly out of view gets the least scroll alone. Only the heights are measured. The loop over the elements around the control is gone.
- **The rows:** the two rows of an `mx-button` far below and the row of the tall element read the middle of the view. Three rows of `mx-bottom-sheet` are new: a sheet that opens again, a control that the lower edge cuts off by 15px, and a control that only its element's own scroller hides. The row of the text field is gone. No fixture became unused.
- **The documentation** is unchanged.

The mutations, on the rows that name #1230, `RD-271` or `RD-273`. _Middle_ is the two rows of the `mx-button`, _tall_ the row of the tall element, _again_, _edge_ and _scroller_ the three new rows, _open_, _closed_ and _fits_ the three cases of a control in view, and _page_ the three rows of a field with a selection. The failing rows are in the [readings](checks/repair-control-in-middle.txt).

| Mutation | Engine | Fails |
| --- | --- | --- |
| 0. The source at `d186eee72` | Chromium | Middle, tall, again, edge |
| 0b. The source at `4ccf864ba` | Chromium | Middle, tall, again, edge, open, closed, fits |
| 1. The browser's own `focus()` in both sheets | Chromium | None |
| The same | WebKit | Page |
| 2. `preventScroll`, and no `scrollIntoView()` | Chromium | Middle, tall, again, edge |
| 3. `mx-dialog` focuses as the sheets do | Chromium | Its long text |
| 4. The standard side sheet focuses as the modal one does | Chromium | None |
| The same | Firefox | `RD-271`'s action below the window's edge |
| 5. `scrollIntoView()` on the slotted element alone, whatever its size and wherever the control is | Chromium | Middle, tall, again, edge, open, closed, fits |
| 6. The least scroll to the control alone | Chromium | Middle, tall, again |
| 7. A scroll to the slotted element when it fits, also when the control is in view | Chromium | Fits, again, edge |
| 8. A scroll also to a control taller than the view that is partly in it | Chromium | Closed |
| 9. No scroll below the first open shadow tree | Chromium | Tall |
| 10. A control that the edge cuts off goes to the middle | Chromium | Edge |
| 11. The middle for each control that was out of view, without asking whether the content had to move | Chromium | Scroller |

- **Every mutation that #1230 names fails its rows.** Mutation 1 shows in WebKit alone, and mutation 4 in Firefox alone, as #1230 says.
- **In Chromium, the architect's [probe](probes/control-in-middle.browser.test.ts.txt)** reads the same with this source as with its own rule, in its 112 cases. The page never scrolls, and no case shows less of the heading than the browser's own `focus()`.
- **Unmutated,** the three behavior files pass in Chromium, the files of the two sheets in WebKit, and the side sheet's in Firefox. A wider set of 28 files passes in Chromium. The size rows were built and run without an error. The scan for legacy patterns finds nothing.
- **Not read:** the new rows in Firefox, `mx-dialog`'s file in Firefox and WebKit, the mutations other than 1 and 4 outside Chromium, the probe with this source in Firefox and WebKit, a control in a closed tree with the documentation's listener, Safari itself, and the visual rows, which run in `verify`.

### After the third recheck

The [third recheck](../reviews/bottom-sheet-scroll-1/recheck-3-claude.md) found that an opening hid a heading above a large text area in Chromium, and above a control that the upper edge cuts off in Firefox. The [answers](recheck-3-answers.md) and `RD-273` as amended a fourth time leave the scroll of the content to the browser. The contract is #1230, revision 6. The branch has `main` at `cef71505a`, with #1259's change of the dialog hook.

- **The source:** `focusDialog` has the parameter `slidesIn` again, in place of the content's scroller. With it, and when `navigator.vendor` is `Apple Computer, Inc.`, the focus gets `preventScroll`. Every other focus gets no option, as on `main`. The function that scrolled is gone, and so are the two sheets' fields for the scroller. A comment at the check says what WebKit does, why only these sheets need it, and when the check can go.
- **The documentation:** the bullet and the snippet for a closed shadow tree are gone from both pages, so `side-sheet.mdx` is as on `main`. The bullet on a field that the page focuses itself stays.
- **The rows:** seven. The three of a field with a selection and `mx-dialog`'s long text stay. The two of an `mx-button` far below read that its control is wholly in view. A long text in `mx-bottom-sheet` is new, in Chromium and Firefox. The rows of the sheet's own scroll are gone, with the fixtures that only they used.

The mutations, on the rows that name #1230, `RD-271` or `RD-273`. _Page_ is the three rows of a field with a selection, _button_ the two of the `mx-button`, _text_ the long text in `mx-bottom-sheet`, and _dialog_ the one in `mx-dialog`. The failing rows are in the [readings](checks/repair-webkit-alone.txt).

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| 0. The source at `f113d3580` | Text | Text | Not run |
| 1. The browser's own `focus()` in both sheets | None | None | Page |
| 2. `preventScroll` in every browser, in both sheets | Button, text | Button, text | Not run |
| 3. `mx-dialog` focuses as the sheets do | None | None | Dialog |
| 4. `mx-dialog` focuses with `preventScroll` whatever the browser is | Dialog | Dialog | Dialog |

- **Every mutation that #1230 names fails its rows in the engines that it names,** and mutations 1 and 3 show in WebKit alone, as it says. Mutation 2 changes nothing in WebKit, so it wasn't run there.
- **The architect's [probe](probes/webkit-alone.browser.test.ts.txt)** in WebKit: the page never moves with this source, in its 81 cases. "Head" reads as "alone" does, but for 1px or 2px in the place of the control in two cases. It shows less than the base in two cases, both a `contenteditable` of 700px far below, which `RD-273` names as a cost.
- **Unmutated,** the three behavior files pass in the three engines, and a wider set of 22 behavior files passes in Chromium. The size rows were built and run without an error. Both MDX pages compile with Storybook's loader. The scan for legacy patterns names two lines of `dialog.browser.test.ts` that this unit doesn't change.
- **Not read:** Safari itself, the review's own probes with this source, the visual-contract rows, and the visual rows, which run in `verify`.
