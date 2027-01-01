# PR #1244, a sheet that slides in leaves the page where it is: feature proof

**Files were read at:** `31c3ea436`, the head of `material-x/bottom-sheet-scroll-1` and of PR #1244, against its base `2fff6f9a6`. Each mutation was reverted.

**Contract:** #1230 r2, with [`repo:RD-273`](../../decisions/RD-273.md) properties 1 to 5, and the dated notes in [`RD-197`](../../decisions/RD-197.md), [`RD-221`](../../decisions/RD-221.md) and [`RD-271`](../../decisions/RD-271.md), read at `31c3ea436`. The [ruling](../../bottom-sheet-scroll-1/bottom-sheet-scroll-ruling.md) was read too, and the [report](../../bottom-sheet-scroll-1/bottom-sheet-scroll-report.md) as a claim.

**Verdict: `31c3ea436` isn't accepted, because of `proof-1`.** The defect of #1230 is repaired: the page stays where it is in WebKit, in every case that was read. But in Chromium and Firefox, a sheet whose first focusable element is an `mx-button` below the content's view now opens with the focus out of view. The base showed the button. `proof-2` needs the architect's ruling.

## Findings

### In Chromium and Firefox, an `mx-button` below the content's view gets the focus and stays out of view

**proof-1, tier A.** New in this unit. It breaks `RD-273` property 2.

- **Current behavior:** the sheet's content is a long text and then an `mx-button`, such as terms and _Accept_. The opening focuses the button, and the content doesn't scroll. The focused button is far below the content's view.
- **Evidence:** the place of the focused control once the sheet has opened, in a window of 1000px by 600px, after a text of 1200px ([probe](probes/into-view.browser.test.ts.txt), [readings](checks/readings.txt)). Both variants of `mx-bottom-sheet` read the same.

| First element that takes focus | Base, the three engines | Head, Chromium and Firefox | Head, WebKit |
| --- | --- | --- | --- |
| `mx-button` in `mx-bottom-sheet` | In view | **Out of view:** at 1500px, the view ends at 600px | In view |
| `mx-button` in the modal `mx-side-sheet` | In view | **Out of view:** at 1224px, the view ends at 600px | In view |
| `mx-icon-button`, `mx-switch-button`, `mx-split-button`, `mx-assist-chip`, `mx-fab`, in both sheets | In view | **Out of view** | In view |
| An `mx-button` with `autofocus`, after a `<button>` in view, in both sheets | In view | **Out of view** | In view |
| `<button>`, `mx-switch`, `mx-list-button-item`, in both sheets | In view | In view | In view |

- **The cause:** the host of these elements is `display: contents`, so it has no box, and `scrollIntoView()` on it scrolls nothing. `preventScroll` has already taken the browser's own scroll away. In WebKit, `preventScroll` still scrolls the sheet's content, which hides the fault there.
- **More elements have such a host** by their styles, and weren't read here: the filter and suggestion chips, `mx-search-bar`, `mx-navigation-item` and the tabs.
- **Why it is a problem:** a person who uses the keyboard sees no focus after the opening, and Enter presses a button that isn't on the screen. The package's own buttons are the usual content of its sheets.
- **Why the rows pass:** both rows of property 2 use a native `<button>`, which has a box.
- **Required property:** `RD-273` property 2 holds also for a slotted element whose host has no box, with a row that shows it.
- **It is a finding on the plan too.** The decision's approach names `scrollIntoView()` on the slotted element, and the code does that. The approach doesn't give property 2 for these elements.

### A page's tall element that passes its focus on opens with the focused control out of view

**proof-2, tier A, for the architect.** New in this unit, in the three engines.

- **Current behavior:** the slotted element is the page's own, with `delegatesFocus`, and is taller than the content's view. Its first control is 900px below its top. The opening focuses that control, and the content shows the element's top. The control is out of view.
- **Evidence:** the case _page element, tall_ of the same probe. At the base the control is in view in the three engines. At the head it is in view in none, in both sheets.
- **What the contract says:** property 2 promises that _the element that gets the focus_ is in view, and that a taller one is in view as far as it fits. For an element that passes its focus on, the text doesn't say whether that is the slotted element or the control in it. By the first reading the code is right, and by the second it isn't. The decision's _Its cost is small_ doesn't name this cost.
- **Required property:** the architect says which of the two has to be in view.

### No row reads "by the least amount"

**proof-3, tier C.**

- **Current behavior:** property 2 says that the content scrolls by the least amount. With `block: 'center'` in place of `'nearest'`, every row passes in the three engines.
- **Required property:** a row fails when the content scrolls further than it has to, or the contract says that this part owes no row.

### Two witnesses fail in some engines only, and neither the rows nor the contract say so

**proof-4, tier C,** a finding on the contract.

- **The rows of the button far below:** #1230 says that both fail when the button is focused with `preventScroll` and nothing else. They fail in Chromium and Firefox, and pass in WebKit, because WebKit scrolls the content anyway.
- **The standard side sheet, property 5:** #1230 leaves it to the rows of `RD-271`. When that sheet focuses as the modal one does, one row fails in Firefox, and none in Chromium or WebKit.
- The implementer's report says both. A later reader of the rows or of #1230 doesn't learn it there.
- **Required property:** the contract or the rows name the engines that show each mutation.

## The properties

| Property | State | How |
| --- | --- | --- |
| 1: the page keeps its scroll position | Holds in the three engines | The rows, and the probes: a selection in an `<input>` and an `mx-text-field`, at the top and far below, the page at its start and at 300px, 500px, a page with `scroll-behavior: smooth`, a reopening during the closing, and a main thread that is busy for 80ms. The base scrolls by up to 299px in WebKit in the same cases |
| 2: the focused element is in view | **Broken,** `proof-1` | Holds for an element with a box |
| 3: the scroll position in a field isn't promised | Owes nothing | — |
| 4: the documentation | Holds | The text says what the property asks. Its snippet keeps the page in place in WebKit and brings the field into view in the three engines, for an `<input>` and an `mx-text-field` in a form. A plain `focus()` there scrolls the page by 22px to 290px in WebKit |
| 5: every other opening stays | Holds | The next section |

## The dialogs and the standard side sheet

**They open as before.** `mx-dialog`, and `mx-side-sheet` with `show()`, read the same at the base and at the head, in each engine, with a button and an `mx-button` far below, a selected field at the top and far below, a long text with its caret at the end, and a text alone. So does `show({ initial: true })` ([probe](probes/unchanged-openings.browser.test.ts.txt), [readings](checks/readings.txt)). The reading is the page's scroll position, the focused element, its place, and the scroll positions of the content and of the field. A change of variant returns before the changed call, and its rows pass.

## Runs

**The affected files, unmutated,** one engine at a time ([counts](checks/mutations.txt)). The three behavior files are `bottom-sheet`, `side-sheet` and `dialog`. The eleven others are these elements' motion, drag, change and spec files, `useDialogLayer`, `forwarded-slots` and `reduced-motion`.

| Engine | Three files: passed, skipped by a condition, failed | Eleven files: passed, skipped by a condition, failed |
| --- | --- | --- |
| Chromium | 286, 0, 0 | 652, 1, 0 |
| Firefox | 273, 13, 0 | 643, 10, 0 |
| WebKit | 268, 18, 0 | 621, 32, 0 |

**The mutations,** all repeated in the three engines on the three behavior files ([rows](checks/mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows, and those of the first four are the implementer's.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The browser's own `focus()` in both sheets | 0 | 0 | 3 |
| `preventScroll`, and no `scrollIntoView()` | 2 | 2 | 0 |
| `mx-dialog` focuses as the sheets do | 1 | 1 | 1 |
| The standard side sheet focuses as the modal one does | 0 | 1 | 0 |
| The browser's own `focus()`, then `scrollIntoView()` | 0 | 0 | 3 |
| `scrollIntoView()` with `block: 'center'` | 0 | 0 | 0 |

- **The first and the fifth** can fail in WebKit alone, because only WebKit has the defect, and #1230 says so.
- **The first** is also the reading that #1230 asks for at `c2b249bb6`: the three rows of property 1 fail in WebKit without the repair.

**`verify`** passes on `31c3ea436` ([run 52408093973](https://github.com/ausginer/material-x/actions/runs/52408093973)), with its Chromium job. It skipped Firefox and WebKit, so their passes are the local runs above. The unit has no baselines proposal, and its images are expected to stay.

**Not read:** what `RD-273` lists as not read, a page in an `<iframe>`, right-to-left, the visual rows, and the whole package in Firefox and WebKit, which the merge queue runs. Other sessions could run on the same machine during these runs.
